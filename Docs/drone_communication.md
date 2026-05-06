[Back to docs](README.md)

---

## Drone Communication
- [Incoming Data](#incoming-data)
- [Outgoing Data](#outgoing-data)
- [Data Structures](#data-structures)

The drone and frontend communicate with each other, at this time, over the Pi's microSD drive, which has a partition that's automatically created for data transfer. (We have future plans for WiFi communication if we have time left.)

Data is stored on that partition in the `/data` folder. Within that are `in` and `out` folders, where `in` is data sent to the drone from the frontend, and `out` is flight logs and pictures.

Full file structure:
```
/
  ↳ data/
    ↳ in/
      ↳ config.json
      ↳ flights/
        ↳ <flight_id>.json
    ↳ out/
      ↳ <flight_id>/
        ↳ log.jsonl
        ↳ images/
          ↳ <image_id>.jpg
```


### Incoming Data
Data in `in/` is sent from the frontend to the drone and indicates the flights the drone should take.

#### `data/in/config.json`
Sent from the frontend to set global configuration items for the drone to follow.

Schema:
- optional long `next_flight`
    - The flight ID of the flight the drone should take next. If unset, the drone shouldn't do anything.
- int `return_battery`
    - The battery percentage (0-100) at which point the drone should stop navigating and return back home.
- int `samples`
    - The number of images that should be taken at each waypoint.

#### `data/in/flights/<flight_id>.json`
Individual configuration for a flight.

Schema:
- long `flight_id`
    - The same flight ID in the path.
- [Location](#location)[] `waypoints`
    - The list of waypoints where the drone should take pictures at.
    - Ordered in the order that the drone will take them.
- [Location](#location) `home`
    - Where the drone should go when out of battery or done collecting data before it lands.
- bool `night`
    - If `true`, enables night mode (toggles IR-cut on the camera).

### Outgoing Data
`out/` has all the data from the drone to the frontend, so flight logs and images.

#### `data/out/<flight_id>/log.jsonl`
Stored in JSON Lines format (each line is individually parsed as its own JSON object).

Per-line schema:
- [LogType](#logtype) `type`
    - Type of this log message
- float `time`
    -  Timestamp in seconds since the last `START` log was sent when this log was collected
- optional [DroneStatusLog](#dronestatuslog) `drone_status`
    - Set if type = `DRONE_STATUS`
- optional [WaypointReachedLog](#waypointreachedlog) `waypoint_reached`
    - Set if type = `WAYPOINT_REACHED`
- optional [ImageCapturedLog](#imagecapturedlog) `image_captured`
    - Set if type = `IMAGE_CAPTURED`
- optional [PauseLog](#pauselog) `pause`
    - Set if type = `PAUSE`
- optional [ResumeLog](#resumelog) `resume`
    - Set if type = `RESUME`


### Data Structures

#### `Location`
- `latitude` (double): GPS latitude
- `longitude` (double): GPS longitude
- `altitude` (double): Altitude (meters) **_relative to where the drone powered on_**.

#### `LogType`
- String, one of:
    - `START`
        - Indicates the drone is starting up. Used as a reference for `time` fields (the latest `START` message is time `0`).
    - `STOP`
        - Indicates the drone has landed and is shutting off.
    - `DRONE_STATUS`
        - Misc drone status data from the drone's FC. 
    - `WAYPOINT_REACHED`
        - Indicates the drone has reached one of the configured waypoints.
    - `IMAGE_CAPTURED`
        - Indicates the drone has taken a picture (associated with the previous `WAYPOINT_REACHED` log's location).
    - `PAUSE`
        - Indicates the drone is stopping collection partway through data collection, used if it's running out of battery or cancelled.
    - `RESUME`
        - Indicates the drone is resuming from where it left off at the last `PAUSE`.
    - `DONE`
        - Indicates that the drone has collected all waypoints and is returning home.

#### `DroneStatusLog`
- float `battery`
    - Battery as a percentage, 0 to 100
- [Location](#location) `location`
    - Current location

#### `WaypointReachedLog`
- int `waypoint_i`
    - Index in the waypoint list that has been reached

#### `ImageCapturedLog`
- long `id`
    - The ID of the image that was captured.

#### `PauseLog`
- str `reason`
    - Why the drone is pausing
- int `waypoint_i`
    - Index in the waypoint list that would have been next

#### `ResumeLog`
- int `waypoint_i`
    - Index in the waypoint list where the drone's going now
