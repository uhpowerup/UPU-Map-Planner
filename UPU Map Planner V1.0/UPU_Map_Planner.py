#!/usr/bin/env python3
"""Offline, loopback-only map planner. Python 3.9+; standard library only."""
import argparse, gzip, io, json, math, mimetypes, os, re, secrets, sqlite3, threading, webbrowser, zlib
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs, unquote

ROOT = Path(__file__).resolve().parent
for directory in ('maps', 'Map Pins', 'Projects', 'Projects/backups'):
    (ROOT / directory).mkdir(parents=True, exist_ok=True)
SETTINGS = ROOT / 'settings.json'
DEFAULT = {'map_folder':'maps', 'pin_folder':'Map Pins', 'map_file':''}
LOCK = threading.RLock()
TOKEN = secrets.token_urlsafe(24)
MAX_BODY = 64 * 1024 * 1024

def config():
    try:
        return {**DEFAULT, **json.loads(SETTINGS.read_text(encoding='utf-8'))}
    except (OSError, ValueError):
        return DEFAULT.copy()

def atomic(path, value):
    temp = path.with_name(path.name + '.' + secrets.token_hex(4) + '.tmp')
    try:
        temp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding='utf-8')
        os.replace(temp, path)
    finally:
        if temp.exists(): temp.unlink()

def resolve(path):
    p = Path(path).expanduser()
    return (p if p.is_absolute() else ROOT / p).resolve()

def selected(c, key):
    value = c[key]
    if not value: raise ValueError('No file selected.')
    p = Path(value).expanduser()
    if not p.is_absolute(): p = resolve(c['map_folder']) / p
    return p.resolve()

def db_connect(path):
    return sqlite3.connect(path.as_uri() + '?mode=ro', uri=True, timeout=3)

def map_info(c):
    p = selected(c, 'map_file')
    if p.suffix.lower() != '.mbtiles': raise ValueError('Select a raster or vector .mbtiles file. Raw .osm.pbf files need preprocessing.')
    with db_connect(p) as db:
        meta = dict(db.execute('SELECT name,value FROM metadata'))
        low, high = db.execute('SELECT min(zoom_level),max(zoom_level) FROM tiles').fetchone()
        if low is None: raise ValueError('This MBTiles file contains no tiles.')
        sample = db.execute('SELECT tile_data FROM tiles LIMIT 1').fetchone()[0]
        kind='raster' if image_mime(sample) else 'vector'
        if kind=='vector':
            if meta.get('format','').lower() not in ('pbf','mvt','protobuf',''):
                raise ValueError('Unsupported MBTiles format. Use PNG, JPEG, WebP or MVT/PBF vector tiles.')
            raw=vector_bytes(sample)
            if raw and not valid_mvt(raw):
                raise ValueError('The selected database does not contain recognised Mapbox vector tiles.')
        scheme=meta.get('scheme','tms').lower()
        bounds=meta.get('bounds','')
        if not bounds:
            x1,x2,r1,r2=db.execute('SELECT min(tile_column),max(tile_column),min(tile_row),max(tile_row) FROM tiles WHERE zoom_level=?',(low,)).fetchone()
            n=2**low
            y1,y2=(r1,r2) if scheme=='xyz' else (n-1-r2,n-1-r1)
            lat=lambda y: math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n))))
            bounds=','.join(str(v) for v in (x1/n*360-180,lat(y2+1),(x2+1)/n*360-180,lat(y1)))
    return {'name':meta.get('name',p.stem),'min':low,'max':high,'bounds':bounds,'center':meta.get('center',''),'attribution':meta.get('attribution',''),'scheme':scheme,'kind':kind,'format':meta.get('format','')}

def image_mime(data):
    if data.startswith(b'\x89PNG\r\n\x1a\n'): return 'image/png'
    if data.startswith(b'\xff\xd8'): return 'image/jpeg'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP': return 'image/webp'
    return None

MAX_VECTOR_BYTES=24*1024*1024

def vector_bytes(data):
    if len(data)>MAX_VECTOR_BYTES:
        raise ValueError('Vector tile is too large.')
    try:
        if data.startswith(b'\x1f\x8b'):
            with gzip.GzipFile(fileobj=io.BytesIO(data)) as stream:
                data=stream.read(MAX_VECTOR_BYTES+1)
        elif len(data)>=2 and data[0]&15==8 and (data[0]*256+data[1])%31==0:
            dec=zlib.decompressobj()
            data=dec.decompress(data,MAX_VECTOR_BYTES+1)
            if not dec.eof: raise ValueError('Invalid or oversized compressed vector tile.')
    except (OSError, EOFError, zlib.error) as exc:
        raise ValueError('Invalid compressed vector tile.') from exc
    if len(data)>MAX_VECTOR_BYTES:
        raise ValueError('Vector tile is too large.')
    return data

def valid_mvt(data):
    # MVT tile is a protobuf message with length-delimited field 3 (layers).
    # Empty tiles are legitimate; the browser checks the individual fields.
    if not data: return True
    return data[0]==0x1a

def safe_file(name):
    if not isinstance(name, str) or not re.fullmatch(r'[\w .()-]{1,100}\.json', name, re.UNICODE) or name.startswith('.'):
        raise ValueError('Invalid project filename.')
    return name

def project_list():
    def listing(folder):
        return sorted((x.name for x in folder.glob('*.json') if x.is_file()),key=str.casefold)
    return {'projects':listing(ROOT/'Projects'),'backups':listing(ROOT/'Projects/backups')}

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,code,data,mime='application/json'):
        if not isinstance(data,bytes): data=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(code); self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
        self.end_headers()
        try: self.wfile.write(data)
        except (BrokenPipeError,ConnectionResetError): pass
    def valid_host(self):
        return self.headers.get('Host') in (f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}')
    def do_GET(self):
        if not self.valid_host(): return self.reply(403,{'error':'Invalid host'})
        u=urlparse(self.path); path=u.path; q=parse_qs(u.query); c=config()
        try:
            if path in ('/','/assets/app.js','/assets/style.css','/assets/vector.js'):
                p=ROOT/'assets'/('index.html' if path=='/' else path.rsplit('/',1)[1])
                return self.reply(200,p.read_bytes(),mimetypes.guess_type(p.name)[0]+'; charset=utf-8')
            if path in ('/assets/fonts/DejaVuSans.ttf','/assets/fonts/DejaVuSans-Bold.ttf'):
                return self.reply(200,(ROOT/'assets'/'fonts'/path.rsplit('/',1)[1]).read_bytes(),'font/ttf')
            if path=='/api/init':
                return self.reply(200,{'token':TOKEN,'settings':c,**project_list()})
            if path=='/api/files':
                folder=resolve(c['map_folder']); pins=resolve(c['pin_folder'])
                return self.reply(200,{'maps':sorted(x.name for x in folder.iterdir() if x.is_file() and x.suffix.lower()=='.mbtiles'),'pins':sorted(x.name for x in pins.glob('*.png')),**project_list()})
            if path=='/api/map':
                return self.reply(200,map_info(c))
            if path.startswith('/tiles/'):
                z,x,y=map(int,path.split('/')[2:])
                if not (0<=z<=24 and 0<=x<2**z and 0<=y<2**z): raise ValueError('Invalid tile.')
                p=selected(c,'map_file')
                with db_connect(p) as db:
                    scheme=db.execute("SELECT value FROM metadata WHERE name='scheme'").fetchone()
                    row=y if scheme and scheme[0].lower()=='xyz' else 2**z-1-y
                    result=db.execute('SELECT tile_data FROM tiles WHERE zoom_level=? AND tile_column=? AND tile_row=?',(z,x,row)).fetchone()
                if result:
                    data=result[0]
                    mime=image_mime(data)
                    if mime: return self.reply(200,data,mime)
                    raw=vector_bytes(data)
                    if valid_mvt(raw): return self.reply(200,raw,'application/vnd.mapbox-vector-tile')
                    return self.reply(400,{'error':'Invalid vector tile'})
                return self.reply(404,{'error':'Tile unavailable'})
            if path=='/api/pin':
                name=q['name'][0]; p=resolve(c['pin_folder'])/name
                if Path(name).name!=name or p.suffix.lower()!='.png': raise ValueError('Invalid pin.')
                data=p.read_bytes()
                if image_mime(data)!='image/png' or len(data)>8*1024*1024: raise ValueError('Pin must be a PNG under 8 MB.')
                return self.reply(200,data,'image/png')
            if path=='/api/project':
                name=safe_file(q['name'][0]); folder=ROOT/'Projects'
                if q.get('backup')==['1']: folder/='backups'
                return self.reply(200,json.loads((folder/name).read_text(encoding='utf-8')))
            return self.reply(404,{'error':'Not found'})
        except (ValueError,OSError,sqlite3.Error,KeyError) as e: self.reply(400,{'error':str(e)})
    def do_POST(self):
        if not self.valid_host() or self.headers.get('X-UPU-Token')!=TOKEN:
            return self.reply(403,{'error':'Invalid request'})
        origin=self.headers.get('Origin')
        if origin and origin!=f'http://{self.headers["Host"]}': return self.reply(403,{'error':'Invalid origin'})
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=MAX_BODY: raise ValueError('Request exceeds 64 MB.')
            d=json.loads(self.rfile.read(size))
            if self.path=='/api/settings':
                with LOCK:
                    c=config()
                    for k in DEFAULT:
                        if k in d and isinstance(d[k],str): c[k]=d[k]
                    for k in ('map_folder','pin_folder'):
                        if not resolve(c[k]).is_dir(): raise ValueError(f'Folder not found: {c[k]}')
                    info=map_info(c) if c['map_file'] else None
                    atomic(SETTINGS,c)
                return self.reply(200,{'settings':c,'map':info})
            if self.path in ('/api/save','/api/backup'):
                name=safe_file(d['filename']); project=d['project']
                if not isinstance(project,dict) or project.get('version')!=1: raise ValueError('Invalid project.')
                with LOCK:
                    p=ROOT/'Projects'/name; backups=ROOT/'Projects/backups'
                    if self.path=='/api/backup':
                        atomic(backups/(p.stem+' - autosave.json'),project)
                    else:
                        if p.exists():
                            old=json.loads(p.read_text(encoding='utf-8'))
                            atomic(backups/(p.stem+' - '+datetime.now().strftime('%Y%m%d-%H%M%S-%f')+'.json'),old)
                        atomic(p,project)
                return self.reply(200,{'ok':True,'filename':name})
            return self.reply(404,{'error':'Not found'})
        except (ValueError,OSError,sqlite3.Error,KeyError,TypeError,OverflowError) as e: self.reply(400,{'error':str(e)})

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port',type=int,default=0)
    parser.add_argument('--no-browser',action='store_true')
    args=parser.parse_args()
    server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    url=f'http://127.0.0.1:{server.server_port}/'
    print('UPU Map Planner V1.0 — App by UHPOWERUP\n'+url+'\nKeep this window open. Press Ctrl+C to stop.',flush=True)
    if not args.no_browser: threading.Timer(.4,lambda:webbrowser.open(url)).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()

if __name__=='__main__': main()
