# UPU Map Planner V1.0

**Offline map planning for amateur radio, outdoor events and field operations.**

UPU Map Planner is a lightweight, browser-based desktop application. It allows users to organise locations, waypoints, map pins and notes using locally stored maps or custom map images.

The application runs on Windows and Linux using Python. It opens in your default web browser and works offline without an external server, subscription or internet connection.

## Features

- Offline raster and vector MBTiles maps.
- Custom map images (PNG, JPEG and WebP).
- Named waypoints with manually bendable connecting lines.
- Distance between waypoints and total planned distance.
- Custom PNG map pins and independent labelled points of interest (POIs).
- Move, resize, rename and delete map markers.
- Adjustable waypoint line colour, thickness and visibility.
- Undo and redo for map annotations.
- Map notes displayed in the bottom-right corner.
- Separate rich-text notes page with headings, lists and images.
- Latitude and longitude display and coordinate search on geographic maps.
- Manual project saving, previous-version backups and automatic recovery backups.
- Print the map and notes separately or together, or save to PDF using the browser.
- Configurable map and custom pin folders.

## Example uses

- Amateur radio field days and temporary station layouts.
- Radio club events and field exercises.
- Outdoor event and campsite planning.
- Mapping control stations, entrances, assembly points and facilities.
- Planning walks or site visits with manually drawn waypoint connections.

## Requirements

- Windows or Linux.
- Python 3.9 or newer.
- A modern web browser with JavaScript enabled.
- A compatible offline MBTiles file or a map image.

No additional Python packages, Docker, QGIS or external map server are required to run the application or load compatible ready-made MBTiles.

## Getting started

1. Download and extract the application ZIP.
2. Keep the entire application together in one folder.
3. Add your offline maps to the `maps/` folder.
4. Optionally add your custom PNG icons to the `Map Pins/` folder.
5. Start the application and select your map through **Settings**.

### Windows

Double-click `Start_Windows.bat`, or open Command Prompt in the application folder and run:

```cmd
py -3 UPU_Map_Planner.py
```

If the Python launcher is unavailable:

```cmd
python UPU_Map_Planner.py
```

### Linux

Open a terminal in the application folder and run:

```bash
python3 UPU_Map_Planner.py
```

Alternatively:

```bash
bash Start_Linux.sh
```

Your default browser should open automatically. If it does not, copy the local address displayed in the terminal into your browser.

Keep the terminal open while using the planner. Save your project before stopping the application with Ctrl+C.

## Supported map formats

| Format | Supported | Notes |
| --- | --- | --- |
| Raster MBTiles | Yes | PNG, JPEG or WebP map tiles |
| Vector MBTiles | Yes | Mapbox Vector Tiles (MVT/PBF) with a built-in map style |
| PNG, JPEG, WebP map image | Yes | Up to 12 MB, optional geographic calibration |
| Raw OpenStreetMap `.osm.pbf` extract | No | Requires preprocessing into a compatible MBTiles database |

Map data is not bundled with the application. Obtain ready-made MBTiles from an authorised map provider and check its licensing and attribution requirements. Do not bulk-download tiles from public tile servers.

To load an MBTiles map:

1. Copy the file into the `maps/` folder.
2. Open **Settings → Select Offline Map File**.
3. Choose your MBTiles file and click **Apply**.

The app automatically detects supported raster and vector tiles. Vector maps use an included general street-map style; map detail depends on the layers supplied in the dataset.

To use a custom map image, select **Settings → Upload Map image**. This is useful for park layouts, event plans, site plans and fictional demonstration maps.

Map image calibration is optional. If you know the geographic bounds of a roughly north-up image, enter them to enable approximate coordinates and distances. Leave the fields blank to work with the image without geographic measurements.

## Using the planner

### Waypoints and bendable lines

1. Open the **Menu (+)** and select **Add Waypoint**.
2. Enter a name and click the desired position on the map.
3. Add further waypoints to create connected lines.
4. Select **Bend lines** in the upper-right corner to reshape the connections.
5. Drag a line or click it to insert a movable bend point. Add further bends as required.
6. Click a bend point and select **Delete bend** to remove it.
7. Select **Bend lines** again or press Escape to finish editing.

The displayed distance follows the manually drawn line, including its bends. Bends are saved with the project and included when printing.

This is manual map planning, not automatic road or footpath routing.

### Custom map pins and POIs

Place custom transparent PNG icons in the `Map Pins/` folder. Use **Menu → Add Map Pin** to select an icon and place it on the map.

Select a marker to access its editing options. Pins and POIs remain independent of waypoint connections. A different custom pin folder can be selected in Settings.

### Map notes and project notes

- **Add Map Notes:** Show editable notes in the bottom-right corner of the map.
- **Add Notes (separate page):** Create formatted project notes with headings, lists and images.

### Save and restore

Select **Menu → Save** or press Ctrl+S. Projects are stored as JSON files in the `Projects/` folder.

Previous saves and automatic recovery backups are stored in `Projects/backups/`. Unsaved changes are backed up periodically, approximately every 60 seconds. Use **Settings → Open Project** to reopen saved projects or backups.

Map images, custom marker images and notes images used in a project are embedded in the project file. External MBTiles files must remain available separately.

### Printing

Select **Menu → Print** and choose:

- Map only
- Notes only
- Map and notes

A4 and A3 paper sizes and portrait or landscape orientations are available. The printed map uses the current map viewport. Wait for map tiles to finish loading, then check the browser's print preview before printing or saving to PDF.

## Folder structure

```text
UPU Map Planner V1.0/
├── UPU_Map_Planner.py
├── Start_Windows.bat
├── Start_Linux.sh
├── README.txt
├── settings.json
├── assets/
├── maps/
├── Map Pins/
└── Projects/
    └── backups/
```

Keep these files and folders together. To move the application to another computer, copy the entire folder, including your maps and projects. If you configured absolute folder paths, update them in Settings after moving the application.

## Offline operation and privacy

The Python server binds to the local loopback address (`127.0.0.1`). The application is designed for access from the same computer only, not for sharing over a local network or the internet.

Maps, notes, settings and saved projects are stored locally. An internet connection is not required during normal operation.

## Limitations

- No live GPS tracking, automatic routing, online maps or address geocoding.
- Vector MBTiles styling is built in; external map styles, sprites and glyph servers are not imported. Some tile schemas may display less detail.
- Map images are not automatically georeferenced. Geographic distances are unavailable for uncalibrated images.
- Manually drawn distances and map image calibration are approximate.
- Switching between image and geographic map modes clears existing markers after confirmation.
- The project request size limit is 64 MB; large embedded images can increase file sizes.
- Designed for one active browser tab at a time.

## Map pin gallery

The optional complete map pin pack includes 59 transparent PNG icons designed for UPU Map Planner. Extract the pack into the application folder and include its `Map Pins/` folder inside the `UPU Map Planner V1.0/` application folder in the GitHub repository to display the gallery.

The pins are custom planning pictograms, not certified ISO 7010 safety signage or official APRS icons. Some pictograms use Lucide and incorporated Feather icons; retain the supplied `LUCIDE_LICENSE.txt` when redistributing the pack.

### Amateur radio and communications

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Portable_Ham_Radio.png" width="64" alt="Portable Ham Radio"><br>Portable Ham Radio | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Static_Ham_Radio.png" width="64" alt="Static Ham Radio"><br>Static Ham Radio | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Mobile_Radio_Station.png" width="64" alt="Mobile Radio Station"><br>Mobile Radio Station | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Control Station.png" width="64" alt="Control Station"><br>Control Station |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Amateur_Radio_Club.png" width="64" alt="Amateur Radio Club"><br>Amateur Radio Club | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Field_Day_Station.png" width="64" alt="Field Day Station"><br>Field Day Station | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Antenna_Location.png" width="64" alt="Antenna Location"><br>Antenna Location | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Radio_Repeater.png" width="64" alt="Radio Repeater"><br>Radio Repeater |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/APRS_Digipeater.png" width="64" alt="APRS Digipeater"><br>APRS Digipeater | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/APRS_iGate.png" width="64" alt="APRS iGate"><br>APRS iGate | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/MeshCore_Meshtastic_Node.png" width="64" alt="MeshCore / Meshtastic node"><br>MeshCore / Meshtastic node | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Radio_Direction_Finding.png" width="64" alt="Radio Direction Finding"><br>Radio Direction Finding |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Satellite_Ground_Station.png" width="64" alt="Satellite Ground Station"><br>Satellite Ground Station | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Shortwave_Listening_Station.png" width="64" alt="Shortwave Listening Station"><br>Shortwave Listening Station | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/POTA_Activation.png" width="64" alt="POTA Activation"><br>POTA Activation | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/SOTA_Activation.png" width="64" alt="SOTA Activation"><br>SOTA Activation |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Weather_Station.png" width="64" alt="Weather Station"><br>Weather Station |  |  |  |

### Access, facilities and transport

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Entrance.png" width="64" alt="Entrance"><br>Entrance | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Exit.png" width="64" alt="Exit"><br>Exit | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Parking.png" width="64" alt="Parking"><br>Parking | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Vehicle.png" width="64" alt="Vehicle"><br>Vehicle |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Information_Point.png" width="64" alt="Information Point"><br>Information Point | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Shelter.png" width="64" alt="Shelter"><br>Shelter | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Power_Supply.png" width="64" alt="Power Supply"><br>Power Supply | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Power_Socket.png" width="64" alt="Power Socket"><br>Power Socket |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Mobile_Charging_Point.png" width="64" alt="Mobile Charging Point"><br>Mobile Charging Point |  |  |  |

### First aid and emergency facilities

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/First Aid.png" width="64" alt="First Aid"><br>First Aid | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/AED_Defibrillator.png" width="64" alt="AED / Defibrillator"><br>AED / Defibrillator | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Assembly_Point.png" width="64" alt="Assembly Point"><br>Assembly Point | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Emergency_Exit.png" width="64" alt="Emergency Exit"><br>Emergency Exit |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Emergency_Telephone.png" width="64" alt="Emergency Telephone"><br>Emergency Telephone | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Emergency_Eyewash.png" width="64" alt="Emergency Eyewash"><br>Emergency Eyewash | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Emergency_Shower.png" width="64" alt="Emergency Shower"><br>Emergency Shower | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Emergency_Stretcher.png" width="64" alt="Emergency Stretcher"><br>Emergency Stretcher |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Refuge_Point.png" width="64" alt="Refuge Point"><br>Refuge Point | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Lifebuoy.png" width="64" alt="Lifebuoy"><br>Lifebuoy |  |  |

### Fire safety and prohibitions

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Fire_Extinguisher.png" width="64" alt="Fire Extinguisher"><br>Fire Extinguisher | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Fire_Alarm.png" width="64" alt="Fire Alarm"><br>Fire Alarm | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Fire_Blanket.png" width="64" alt="Fire Blanket"><br>Fire Blanket | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Fire_Hose_Reel.png" width="64" alt="Fire Hose Reel"><br>Fire Hose Reel |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Fire_Emergency_Telephone.png" width="64" alt="Fire Emergency Telephone"><br>Fire Emergency Telephone | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/No_Entry.png" width="64" alt="No Entry"><br>No Entry | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/No_Smoking.png" width="64" alt="No Smoking"><br>No Smoking |  |

### Hazards

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Hazard.png" width="64" alt="Hazard"><br>Hazard | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Electrical_Hazard.png" width="64" alt="Electrical Hazard"><br>Electrical Hazard | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Biological_Hazard.png" width="64" alt="Biological Hazard"><br>Biological Hazard | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Flammable_Materials.png" width="64" alt="Flammable Materials"><br>Flammable Materials |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Hot_Surface.png" width="64" alt="Hot Surface"><br>Hot Surface | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/RF_Radiation_Hazard.png" width="64" alt="RF radiation hazard"><br>RF radiation hazard | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Radiation_Hazard.png" width="64" alt="Radiation Hazard"><br>Radiation Hazard | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Strong_Magnetic_Field.png" width="64" alt="Strong Magnetic Field"><br>Strong Magnetic Field |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Toxic_Materials.png" width="64" alt="Toxic Materials"><br>Toxic Materials | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Trip_Hazard.png" width="64" alt="Trip Hazard"><br>Trip Hazard |  |  |

### Personal protective equipment

| | | | |
| :---: | :---: | :---: | :---: |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Eye_Protection.png" width="64" alt="Eye Protection"><br>Eye Protection | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Hearing_Protection.png" width="64" alt="Hearing Protection"><br>Hearing Protection | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/High_Visibility_Clothing.png" width="64" alt="High Visibility Clothing"><br>High Visibility Clothing | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Protective_Gloves.png" width="64" alt="Protective Gloves"><br>Protective Gloves |
| <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Safety_Footwear.png" width="64" alt="Safety Footwear"><br>Safety Footwear | <img src="./UPU%20Map%20Planner%20V1.0/Map%20Pins/Safety_Helmet.png" width="64" alt="Safety Helmet"><br>Safety Helmet |  |  |

## Map attribution and third-party assets

Map datasets and images remain subject to their respective licences. Preserve all applicable source and provider attribution, including [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) when using OpenStreetMap data.

The included DejaVu Sans fonts have their own licence, available in `assets/fonts/LICENSE.txt`.

## Disclaimer

UPU Map Planner is intended for general planning and demonstration purposes. It is not a navigation system, surveying tool or safety-critical application. Maps, distances and annotations should be verified before use in the field. Do not rely on the planner as a substitute for official maps, emergency procedures or professional safety assessments.

## Credits

**App by UHPOWERUP**

- Website: [uhpowerup.com](https://uhpowerup.com/)

**Version: V1.0**
