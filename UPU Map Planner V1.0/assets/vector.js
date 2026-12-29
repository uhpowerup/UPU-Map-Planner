/* UPU Map Planner: self-contained MVT protobuf decoder and canvas map style.
   No remote fonts, sprites, workers or third-party runtime dependencies. */
'use strict';
window.UPUVector=(()=>{
 class Reader{
  constructor(bytes){this.b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);this.p=0;this.end=this.b.length}
  varint(){let n=0,m=1;for(let i=0;i<10;i++){if(this.p>=this.end)throw Error('Truncated protobuf');let b=this.b[this.p++];n+=(b&127)*m;if(!(b&128))return n;m*=128}throw Error('Invalid protobuf integer')}
  take(n){if(!Number.isSafeInteger(n)||n<0||this.p+n>this.end)throw Error('Invalid protobuf length');let a=this.b.subarray(this.p,this.p+n);this.p+=n;return a}
  bytes(){return this.take(this.varint())}
  text(){return new TextDecoder().decode(this.bytes())}
  skip(wire){if(wire===0)this.varint();else if(wire===1)this.take(8);else if(wire===2)this.bytes();else if(wire===5)this.take(4);else throw Error('Unsupported protobuf field')}
  tags(fn){while(this.p<this.end){let tag=this.varint(),id=Math.floor(tag/8),wire=tag%8;if(!id)throw Error('Invalid protobuf tag');fn(id,wire)}}
  packed(){let r=new Reader(this.bytes()),a=[];while(r.p<r.end)a.push(r.varint());return a}
 }
 const zig=n=>n%2?-(n+1)/2:n/2;
 function val(bytes){let r=new Reader(bytes),v=null;r.tags((i,w)=>{if(i===1&&w===2)v=r.text();else if(i===2&&w===5){let b=r.take(4);v=new DataView(b.buffer,b.byteOffset,4).getFloat32(0,true)}else if(i===3&&w===1){let b=r.take(8);v=new DataView(b.buffer,b.byteOffset,8).getFloat64(0,true)}else if(i>=4&&i<=7&&w===0){let n=r.varint();v=i===6?zig(n):i===7?!!n:n}else r.skip(w)});return v}
 function geometry(commands,type){let x=0,y=0,i=0,paths=[],path=null,outline=new Path2D();while(i<commands.length){let cmd=commands[i++],id=cmd%8,count=Math.floor(cmd/8);if(!count||count>commands.length+1)throw Error('Invalid MVT geometry');if(id===1||id===2){if(i+2*count>commands.length)throw Error('Truncated MVT geometry');for(let j=0;j<count;j++){x+=zig(commands[i++]);y+=zig(commands[i++]);if(id===1){path=[[x,y]];paths.push(path);outline.moveTo(x,y)}else{if(!path)throw Error('Invalid line command');path.push([x,y]);outline.lineTo(x,y)}}}else if(id===7){if(path&&type===3)outline.closePath()}else throw Error('Unknown MVT geometry command')}
  return {paths,outline};
 }
 function feature(bytes,keys,values){let r=new Reader(bytes),type=0,tags=[],geom=[];r.tags((i,w)=>{if(i===2&&w===2)r.packed().forEach(v=>tags.push(v));else if(i===2&&w===0)tags.push(r.varint());else if(i===3&&w===0)type=r.varint();else if(i===4&&w===2){let a=r.packed();for(let v of a)geom.push(v)}else if(i===4&&w===0)geom.push(r.varint());else r.skip(w)});if(type<1||type>3||!geom.length)return null;let props=Object.create(null);for(let j=0;j+1<tags.length;j+=2)if(keys[tags[j]]!==undefined)props[keys[tags[j]]]=values[tags[j+1]];return {type,props,...geometry(geom,type)}}
 function decode(data){let r=new Reader(data),layers=[];r.tags((i,w)=>{if(i!==3||w!==2){r.skip(w);return}let a=new Reader(r.bytes()),name='',extent=4096,keys=[],values=[],raw=[];a.tags((k,t)=>{if(k===1&&t===2)name=a.text();else if(k===2&&t===2)raw.push(a.bytes());else if(k===3&&t===2)keys.push(a.text());else if(k===4&&t===2)values.push(val(a.bytes()));else if(k===5&&t===0)extent=a.varint();else a.skip(t)});if(!name||extent<=0||extent>2**24)return;let features=[];for(let item of raw){try{let f=feature(item,keys,values);if(f){f.style=classify(name,f);features.push(f)}}catch{/* a malformed feature must not hide the other layers */}}layers.push({name,extent,features})});return layers}
 const s=v=>String(v??'').toLowerCase(), has=(value,words)=>words.some(w=>value.includes(w));
 function classify(name,f){let n=s(name),p=f.props,c=s(p.class??p.kind??p.type??p.landuse??p.natural??p.highway??p.fclass),sub=s(p.subclass??p.subtype??p.service),combined=c+' '+sub, t=f.type;
  if(t===1)return {kind:'point',rank:100};
  if(has(n,['label','_name','housenumber','address']))return {kind:'label',rank:100};
  if(has(n,['building']))return {kind:'building',rank:32,fill:'#d7c9bb',stroke:'#bdb0a4'};
  if(has(n,['water','river','ocean','lake'])||has(combined,['water','river','lake','ocean','reservoir','canal','stream']))return t===3?{kind:'area',rank:27,fill:'#a8cde1'}:{kind:'waterline',rank:36,stroke:'#88b9d4'};
  if(has(n,['boundary','admin']))return {kind:'boundary',rank:38,stroke:'#ad94b8'};
  if(t===3){
   if(has(n,['transport','street','road','aeroway'])||has(combined,['parking','pedestrian','runway','taxiway']))return {kind:'area',rank:30,fill:'#e1ded6'};
   if(has(n,['park','landcover','landuse','land_use','land','natural','forest','grass'])){let colour=has(combined,['wood','forest','scrub'])?'#bad5af':has(combined,['residential','industrial','commercial','retail'])?'#e6e0d9':has(combined,['sand','bare','beach'])?'#efe6cb':has(combined,['farm','crop','orchard'])?'#e2e5c9':has(combined,['cemetery','park','grass','garden','recreation','meadow','pitch','green','nature','protected'])?'#cde4bb':'#e5e9d7';return {kind:'area',rank:n==='land'?1:15,fill:colour}}
   return {kind:'area',rank:12,fill:'#e7e4db'};
  }
  if(has(n,['rail'])||has(combined,['rail','tram','subway','light_rail']))return {kind:'rail',rank:50,stroke:'#969ba1'};
  if(has(n,['transport','street','road','highway','aeroway','bridge','tunnel'])||has(combined,['motorway','trunk','primary','secondary','tertiary','residential','service','path','track','footway','cycleway','unclassified','street','road','living_street'])){
   let level=has(combined,['motorway','trunk'])?5:has(combined,['primary'])?4:has(combined,['secondary'])?3:has(combined,['tertiary'])?2:has(combined,['path','footway','cycleway','steps','track','bridleway','pedestrian'])?0:1;
   return {kind:'road',level,rank:60+level,stroke:['#a59b87','#fffefa','#fffefa','#fff3ce','#ffdda5','#fac48b'][level],casing:['#a59b87','#c8c2b7','#c8c2b7','#c7b899','#cba984','#c09d75'][level]};
  }
  return {kind:'line',rank:40,stroke:'#b6b9b6'};
 }
 function width(style,zoom,p){let f=Math.max(.45,Math.min(1.8,2**((zoom-14)/4)));if(style.kind==='road'){let w=[1,2.5,3.5,4.5,5.8,7.5][style.level]*f;if(s(p.brunnel)==='tunnel')w*=.85;return w}if(style.kind==='waterline')return Math.max(1,2*f);if(style.kind==='boundary')return 1.2;if(style.kind==='rail')return 1.5*f;return .8}
 function paintTile(ctx,layers,x,y,side,zoom){ctx.save();ctx.beginPath();ctx.rect(x,y,side+.2,side+.2);ctx.clip();ctx.fillStyle='#f1efe9';ctx.fillRect(x,y,side+.2,side+.2);
  let all=layers.drawOrder;if(!all){all=[];for(let l of layers)for(let f of l.features){let k=f.style.kind;if(k!=='point'&&k!=='label')all.push({f,e:l.extent})}all.sort((a,b)=>a.f.style.rank-b.f.style.rank);layers.drawOrder=all}
  for(let {f,e} of all){let st=f.style;if(st.kind==='road')continue;let factor=side/e;ctx.save();ctx.translate(x,y);ctx.scale(factor,factor);if(f.type===3){if(st.kind!=='boundary'){ctx.fillStyle=st.fill||'#e7e4db';ctx.fill(f.outline,'evenodd')}else{ctx.strokeStyle=st.stroke;ctx.lineWidth=1.2/factor;ctx.setLineDash([4/factor,3/factor]);ctx.stroke(f.outline)}if(st.kind==='building'&&zoom>=15){ctx.strokeStyle=st.stroke;ctx.lineWidth=.5/factor;ctx.stroke(f.outline)}}else{ctx.strokeStyle=st.stroke||'#b6b9b6';ctx.lineWidth=width(st,zoom,f.props)/factor;ctx.lineCap='round';ctx.lineJoin='round';if(st.kind==='boundary'||st.kind==='rail')ctx.setLineDash([4/factor,3/factor]);ctx.stroke(f.outline);ctx.setLineDash([])}ctx.restore()}
  // Paint road casings and interiors by hierarchy, so major roads cross minor roads.
  for(let level=0;level<=5;level++){let roads=all.filter(a=>a.f.style.kind==='road'&&a.f.style.level===level);for(let pass=0;pass<2;pass++)for(let {f,e} of roads){let st=f.style,factor=side/e,w=width(st,zoom,f.props);if(level===0&&pass===0)continue;ctx.save();ctx.translate(x,y);ctx.scale(factor,factor);ctx.strokeStyle=pass===0?st.casing:st.stroke;ctx.lineWidth=(w+(pass===0?1.5:0))/factor;ctx.lineJoin='round';ctx.lineCap='round';if(level===0||s(f.props.brunnel)==='tunnel')ctx.setLineDash([3/factor,3/factor]);ctx.stroke(f.outline);ctx.restore()}}
  ctx.restore();
 }
 function textName(p){let v=p['name:en']??p.name_en??p['name:latin']??p.name??p.name_int??p.ref??p.housenumber??p['addr:housenumber'];return typeof v==='string'||typeof v==='number'?String(v).slice(0,80):''}
 function centre(f){let points=f.paths[0];if(!points?.length)return null;if(f.type===1)return points[0];if(f.type===2){let best=-1,pos=points[0];for(let path of f.paths)for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],d=(a[0]-b[0])**2+(a[1]-b[1])**2;if(d>best){best=d;pos=[(a[0]+b[0])/2,(a[1]+b[1])/2]}}return pos}
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(let [x,y] of points){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}return [(minX+maxX)/2,(minY+maxY)/2]}
 function collectLabels(layers,x,y,side,zoom,labels){for(let l of layers)for(let f of l.features){let n=s(l.name),p=f.props,c=s(p.class??p.kind??p.type??p.place),text=textName(p),st=f.style;if(!text)continue;let place=has(n,['place','settlement','locality']),road=has(n,['transportation_name','street_label','road_label','street_name'])||st.kind==='road',water=has(n,['water','river','lake']),poi=has(n,['poi','point_of_interest','amenity']),address=has(n,['housenumber','address']);if(!place&&!road&&!water&&!poi&&!address&&!has(n,['park','label','_name']))continue;if(address&&zoom<17||poi&&zoom<14||road&&zoom<12||!place&&!road&&!water&&!poi&&!address&&zoom<11)continue;
   let point=centre(f);if(!point)continue;let [px,py]=point;if(px<0||py<0||px>=l.extent||py>=l.extent)continue;
   let major=place&&has(c,['city','town','capital','country','state','region']),rank=Number(p.rank??p.importance),priority=major?100:place?85:water?65:road?45:poi?35:address?15:50;
   if(Number.isFinite(rank))priority-=Math.min(20,Math.max(0,rank));
   labels.push({x:x+px/l.extent*side,y:y+py/l.extent*side,text,size:major?15:place?13:address?10:11,priority,kind:water?'water':poi?'poi':place?'place':'normal'});}}
 function paintLabels(ctx,labels,w,h){labels.sort((a,b)=>b.priority-a.priority);let bins=new Map(),repeats=new Map(),size=64;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';for(let l of labels){if(l.x<0||l.y<0||l.x>w||l.y>h)continue;ctx.font=(l.kind==='place'?'600 ':'')+l.size+'px UPUMap, system-ui, Arial, sans-serif';let tw=ctx.measureText(l.text).width,box=[l.x-tw/2-4,l.y-l.size/2-4,l.x+tw/2+4,l.y+l.size/2+4];if(box[0]<0||box[2]>w||box[1]<0||box[3]>h)continue;let recent=repeats.get(l.text)||[];if(recent.some(a=>Math.hypot(a.x-l.x,a.y-l.y)<110))continue;let keys=[];for(let i=Math.floor(box[0]/size);i<=Math.floor(box[2]/size);i++)for(let j=Math.floor(box[1]/size);j<=Math.floor(box[3]/size);j++)keys.push(i+','+j);if(keys.some(k=>(bins.get(k)||[]).some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1])))continue;for(let k of keys){if(!bins.has(k))bins.set(k,[]);bins.get(k).push(box)}recent.push(l);repeats.set(l.text,recent);ctx.strokeStyle='#fffffff0';ctx.lineWidth=3;ctx.strokeText(l.text,l.x,l.y);ctx.fillStyle=l.kind==='water'?'#3e7493':l.kind==='poi'?'#596b52':'#41474b';ctx.fillText(l.text,l.x,l.y);if(l.kind==='poi'){ctx.beginPath();ctx.arc(l.x,l.y-l.size*.85,2.4,0,Math.PI*2);ctx.fillStyle='#52765a';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke()}}ctx.restore()}
 return {decode,paintTile,collectLabels,paintLabels};
})();
