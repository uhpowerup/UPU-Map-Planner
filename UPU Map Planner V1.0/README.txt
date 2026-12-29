UPU Map Planner V1.0
App by UHPOWERUP (2E0UMR) — uhpowerup.com

BEFORE STARTING
Keep this entire application in one folder. Extract the ZIP before running.
Do not run the Python script from inside the ZIP. Python 3.9 or newer is
required. No pip packages, Docker, server account or internet connection
are required. The application starts a local HTTP server bound to 127.0.0.1.
Your default browser opens automatically. Keep the terminal window open.

WINDOWS
Double-click Start_Windows.bat (Python must be installed), or open Command
Prompt in this folder and run:
    py -3 UPU_Map_Planner.py
If the Python launcher is unavailable, run:
    python UPU_Map_Planner.py

LINUX
Open a terminal in the folder and run:
    python3 UPU_Map_Planner.py
Alternatively, run: bash Start_Linux.sh
If no browser opens, copy the printed local address into your browser.
Ctrl+C in the terminal stops the application.

FOLDER STRUCTURE
UPU_Map_Planner.py    Local server
assets/               Local HTML, CSS, JavaScript and map fonts
maps/                 Put your raster or vector MBTiles maps here
Map Pins/             Put transparent custom PNG icons here
Projects/             Saved projects as JSON
Projects/backups/     Previous saves and automatic recovery files
settings.json         Automatically maintained local preferences

MAPS
Supply your own raster MBTiles (PNG, JPEG or WebP tiles) or a vector
MBTiles database containing Mapbox Vector Tiles (MVT/PBF). Gzip, zlib and
uncompressed MVT tiles are supported, as are TMS and XYZ tile row schemes.
The map type is detected automatically. No QGIS, MapTiler Server, Docker
or conversion is needed for a compatible ready-made MBTiles file.
Place the file in maps/, open Settings > Select Offline Map File, choose it
from the list, and click Apply. The vector renderer, built-in map style,
local DejaVu fonts and simple POI symbols are included.

GETTING READY-MADE MAPS
For example, see MapTiler's regional OpenStreetMap vector datasets:
https://www.maptiler.com/on-prem-datasets/europe/great-britain/england/greater-london/
Select an OpenStreetMap vector MBTiles dataset; check the provider's terms,
account requirements and permitted use before downloading. Other compatible
MVT MBTiles datasets can be used. No map data are bundled. Use an authorised
offline map export, not bulk downloading from a public tile server.
A raw .osm.pbf extract is NOT a vector MBTiles database; it needs preprocessing
and is not supported directly in this version.

MAP CONTROLS
You may use a different folder or give an
absolute path. If changing folders, apply the new folder, then reopen the
menu to see its files. Relative paths are recommended for portability.
Pan by dragging the map; zoom with the mouse wheel or +/− controls.
The home button fits map coverage from the MBTiles metadata. Grey areas
indicate missing tiles. Coordinate search uses decimal latitude/longitude.

MAP IMAGE
Settings > Upload Map image accepts PNG, JPEG or WebP (up to 12 MB).
An optional calibration dialog accepts the north, south, west and east
coordinates of the image edges. Use only a roughly north-up map image.
Leave all fields blank for image-coordinate mode; geographic distances and
coordinates will be unavailable until calibrated. Calibration is approximate,
not a substitute for a georeferenced GIS map. Use Settings > Calibrate Map
image to adjust it later. Switching between map image and geographic
maps clears existing markers after confirmation. Map images are embedded
in the project file along with any custom PNG marker images and notes images.

PLANNING
Use the Menu (+) to name the project, add named waypoints, custom PNG map
pins (from Map Pins/), and independent named points of interest (POIs).
Choose a name, then click the map. Only waypoints are connected.
Click a marker to rename, move, resize or delete it. Drag markers directly
to reposition them. For waypoints, Earlier/Later changes their order.
The bottom-left distance panel shows the total and distance for each leg.
Click Bend lines (top-right) to edit connections between waypoints.
Drag any line to create a bend, or click a line to insert a bend and drag
the diamond handle. Add more bends to follow a road or path manually.
Click an existing diamond and choose Delete bend to remove it. Click
Bend lines again or press Escape to finish editing. Bends are saved in
the project, included in the printed line, and supported by Undo/Redo.
The distance is measured along the drawn line, including its bends.
Waypoint Line Options lets you hide lines, modify colour and thickness,
or remove all bends. Uncalibrated map images cannot show real distances.
No automatic road or footpath routing is included.
Undo/redo covers map annotations and waypoint options, not rich text editing.
Use the browser's editing undo within notes.

NOTES
Add Map Notes from the Menu (+) to show a separate text box at the bottom
right of the map; click the box to edit it.
Notes Page provides rich text: headings, paragraphs, bold, italic, underline,
numbered and bulleted lists, and embedded PNG/JPEG/WebP images (12 MB each).
Pasting from other applications is plain text for safety.

SAVING
Use + > Save or Ctrl+S. Saved JSON files are in Projects/.
A previous saved version is copied into Projects/backups/ before overwriting.
Unsaved changes are backed up automatically every 60 seconds; open recovery
files using Settings > Open Project (Backup entries). Please save manually
before closing the browser. The total project request limit is 64 MB.
Copy the entire folder, including map files, to move between computers.
The application remembers locally selected folders; change an absolute
path in Settings if moving the app to another machine. One active browser
tab is recommended to avoid concurrent changes.

PRINTING
+ > Print offers map, notes, or both, with A4/A3 and portrait/landscape.
The printed map captures the current viewport, including annotations.
Wait for tiles to finish loading before printing. Browser print preview
allows choosing a printer or Save as PDF; paper settings may depend on
browser and printer capabilities. Check preview before printing.

LIMITATIONS
Vector tiles use a built-in general street-map style, designed around
common OpenMapTiles and Shortbread-style layer names. Other tile schemas
may show less detail; provider-specific MapLibre style JSON, external
sprites and glyph servers are not imported. Raw .osm.pbf files are not
supported. Map labels and POIs depend on the data supplied with the tiles.
Map image calibration and manually drawn distances are approximate.
No online maps, geocoding or automatic routing.
Map data and imagery remain subject to their own licensing terms; preserve
OpenStreetMap attribution and any additional supplier attribution.
This is a personal planning tool, not a navigation or safety-critical device.

Map font: DejaVu Sans (see assets/fonts/LICENSE.txt).

Credits: App by UHPOWERUP
