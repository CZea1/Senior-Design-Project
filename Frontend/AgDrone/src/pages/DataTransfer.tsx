import React, { useState, createContext, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  DataManager,
  Drive,
  FlightConfig,
  GlobalConfig,
  Location,
  LogType,
} from "../functions/data.ts";
import { ErrorBox } from "../elements/ErrorBox.tsx";
import { EditField, ToggleField } from "../elements/EditField.tsx";
import "../css/pages/DataTransfer.css";
import api from "../functions/APIRequests";
import FieldsShowAndSchedule from "../FieldsShowAndSchedule.tsx";
import { FieldObject } from "../types/FieldObject.ts";


const DataManagerContext = createContext<DataManager | null>(null);

export const DataManagerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const dataManager = new DataManager();
  return (
    <DataManagerContext.Provider value={dataManager}>
      {children}
    </DataManagerContext.Provider>
  );
};

export function useDataManager(): DataManager {
  const context = useContext(DataManagerContext);
  if (!context) {
    throw new Error("needs to be in a DataManagerProvider");
  }
  return context;
}

enum Mode {
  SelectingDrive,
  InvalidDrive,
  DownloadingLogs,
  DroneConfig,
  FlightConfig,
  ReadyToFly,
}

type FlightInfo = {
  id: number,
  duration: number,
  images: number,
};

export function DataTransfer() {
  const navigate = useNavigate();
  const dataManager = useDataManager();
  const [mode, setMode] = useState<Mode>(Mode.SelectingDrive);
  const [drives, setDrives] = useState<Drive[]>([]);
  const [drive, setDrive] = useState<Drive | null>(null);
  const [inProgress, setInProgress] = useState<boolean>(false);
  const [fields, setFields] = useState<FieldObject[]>([]);
  const [selectedField, setSelectedField] = useState<number | null>(null);
  
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig | null>(null);
  const [configuredFlightIds, setConfiguredFlightIds] = useState<
    number[] | null
  >(null);
  const [logDownloadStatus, setLogDownloadStatus] = useState<string | null>(
    null
  );
  const [logsToUpload, setLogsToUpload] = useState<FlightInfo[]>(
    []
  );
  const [logsDownloaded, setLogsDownloaded] = useState<boolean>(false);
  const [flightConfig, setFlightConfig] = useState<FlightConfig | null>(null);

  useEffect(() => {
    const init = async () => {
      setMode(Mode.SelectingDrive);
      setGlobalConfig(null);
      setConfiguredFlightIds(null);
      setLogDownloadStatus("Waiting...");
      setLogsDownloaded(false);
      setFlightConfig(null);
      setDrives(await dataManager.fetchDrives());
    };
    init();
  }, []);

  const saveNextFlight = async (newFlightId: string) => {
    if (!globalConfig) return;
    const newId = parseInt(newFlightId);
    if (isNaN(newId) || newId < 0) {
      return;
    }
    const newConfig = {
      ...globalConfig,
      next_flight: newId,
    };
    await dataManager.setGlobalConfig(newConfig);
    setGlobalConfig(await dataManager.getGlobalConfig()); // get synced value in case that fails
  };

  const saveReturnBattery = async (newReturnBattery: string) => {
    if (!globalConfig) return;
    let battery = parseInt(newReturnBattery);
    if (isNaN(battery) || battery < 0 || battery > 100) {
      return;
    }
    const newConfig = {
      ...globalConfig,
      return_battery: battery,
    };
    await dataManager.setGlobalConfig(newConfig);
    setGlobalConfig(await dataManager.getGlobalConfig());
  };

  const saveSamples = async (newSamples: string) => {
    if (!globalConfig) return;
    let samples = parseInt(newSamples);
    if (isNaN(samples) || samples < 1) {
      return;
    }
    const newConfig = {
      ...globalConfig,
      samples: samples,
    };
    await dataManager.setGlobalConfig(newConfig);
    setGlobalConfig(await dataManager.getGlobalConfig());
  };

  const setNightMode = async (newMode: string) => {
    if (!flightConfig) return;
    const newConfig = {
      ...flightConfig,
      night: newMode === "On",
    };
    setFlightConfig(newConfig);
  };

  useEffect(() => {
    download();
  }, [drive]);

  let download = async () => {
    if (!drive) {
      return;
    }
    dataManager.selectDrive(drive);
    try {
      setGlobalConfig(await dataManager.getGlobalConfig());
    } catch (e) {
      setMode(Mode.InvalidDrive);
      return;
    }
    setConfiguredFlightIds(await dataManager.listConfiguredFlights());
    setMode(Mode.DownloadingLogs);
    const completedFlightIds = await dataManager.listCompletedFlights();
    const flightInfos: FlightInfo[] = [];
    for (const flightId of completedFlightIds) {
      setLogDownloadStatus(`Downloading ${flightId}...`);
      const logs = await dataManager.getLogs(flightId);
      let images = 0;
      let lastTime = 0;
      for (const log of logs) {
        lastTime = log.time;
        if (log.type == LogType.IMAGE_CAPTURED) {
          images++;
        }
      }
      flightInfos.push({
        id: flightId,
        images: images,
        duration: lastTime,
      });
    }
    setFields(await api.GET_Fields());
    setLogsToUpload(flightInfos);
    setLogsDownloaded(true);
  };

  const uploadAll = async () => {
    if (!globalConfig) return;
    setInProgress(true);
    const completedFlightIds = await dataManager.listCompletedFlights();
    for (const flightId of completedFlightIds) {
      setLogDownloadStatus(`Uploading flight ${flightId}...`);
      const logs = await dataManager.getLogs(flightId);
      let last_location: Location | null = null;
      for (const log of logs) {
        if (log.type == LogType.DRONE_STATUS) {
          last_location = log.drone_status!.location;
        }
        if (log.type == LogType.IMAGE_CAPTURED) {
          if (last_location == null) {
            console.error("no drone status before image capture");
            continue;
          }
          const location = {
            intersectionId: 0, // API does not ask for this
            flightDataId: 0, // API does not ask for this
            timestamp: log.time.toString(),
            latitude: last_location.latitude!,
            longitude: last_location.longitude!,
            altitudeInMeters: last_location.altitude!
          }

          const imageBytes = await dataManager.imageBytesFor(flightId, log.image_captured!.id);
          const imageByteArray = Uint8Array.from(imageBytes);
          const imageBlob = new Blob([imageByteArray], { type: 'image/jpeg' });
          const imagePath = dataManager.imagePathFor(flightId, log.image_captured!.id);
          const originalFileName = imagePath.split(/[\\/]/).pop()!;
          const imageFile = new File([imageBlob], originalFileName, { type: 'image/jpg' });
          
          await api.POST_CreateNewIntersectionWithImages(flightId, [location], [imageFile]);
        }
      }
    }
    setLogDownloadStatus("Uploaded flights!");
    window.setTimeout(() => {
      setInProgress(false);
      setMode(Mode.DroneConfig);
    }, 3000);
  };

  const fly = async (fieldId: number | null) => {
    if (!fieldId) {
      console.log("no fieldId");
      return;
    }
    let field: FieldObject | null = null;
    for (const targetField of fields) {
      if (targetField.fieldId === fieldId) {
        field = targetField;
        break;
      }
    }
    if (!field) {
      console.log("no field");
      return;
    }
    const waypoints = [];
    const fieldObj = await api.GET_FieldById(fieldId);
    console.log(fieldObj);
    for (const waypoint of fieldObj.fieldIntersections) {
      waypoints.push({
        latitude: waypoint.latitude,
        longitude: waypoint.longitude,
        altitude: 0
      });
    }
    const flight = await api.POST_CreateNewFlight(
      fieldId,
      {
        flightDateAndTime: new Date().toISOString(),
      }
    )
    const newFlightConfig = {
      flight_id: flight.flightId,
      waypoints: waypoints,
      home: waypoints[0],
      night: false
    };
    setFlightConfig(newFlightConfig);
    console.log(newFlightConfig);
    setConfiguredFlightIds(await dataManager.listConfiguredFlights());
    setMode(Mode.FlightConfig);
  }

  return (
    <>
      <h1>Data Transfer</h1>
      {mode === Mode.SelectingDrive ? (
        <>
          <h2>Select a drive</h2>
          <div className="driveList">
            {drives.map((drive) => (
              <div className="driveItem" key={drive.mountpoint}>
                <h3>
                  {drive.name} ({drive.size})
                </h3>
                <pre>{drive.mountpoint}</pre>
                <button
                  onClick={() => {
                    setDrive(drive);
                  }}
                >
                  Select
                </button>
              </div>
            ))}
          </div>
        </>
      ) : null}
      {mode === Mode.InvalidDrive ? (
        <>
          <ErrorBox
            title="Error reading drive"
            description="This drive isn't set up for use with the AI-IADSSCHHM (tm). You'll need to turn on the drone with it plugged in first."
          />
          <br />
          <button onClick={() => setMode(Mode.SelectingDrive)}>Back</button>
        </>
      ) : null}
      {mode === Mode.DownloadingLogs ? (
        <>
          <h2>Upload flights</h2>
          <p>{!logsDownloaded && "Reading flights..."}</p>
          <p>
            {logsDownloaded && logsToUpload.length > 0 ? "You have some flights available to upload. Upload them below, or skip this time." : "Up to date! No flights to upload."}
          </p>
          <div className="driveList">
            {logsToUpload.map((flightInfo) => (
              <div className="driveItem" key={flightInfo.id}>
                <h3>
                  Flight {flightInfo.id}
                </h3>
                <p>{flightInfo.duration.toFixed(1)} seconds, {flightInfo.images} images</p>
              </div>
            ))}
          </div>
          <hr />
          <p>
            {inProgress && logDownloadStatus}
          </p>
          <button disabled={!logsDownloaded || inProgress} onClick={() => navigate("/")}>
            Home
          </button>
          <button
            style={{ backgroundColor: "darkgreen", color: "white" }}
            disabled={!logsDownloaded || inProgress}
            onClick={uploadAll}
          >
            Upload
          </button>
          <button
            disabled={!logsDownloaded || inProgress}
            onClick={() => setMode(Mode.DroneConfig)}
          >
            Skip
          </button>
        </>
      ) : null}
      {mode === Mode.DroneConfig ? (
        <>
          {globalConfig != null && (
            <>
              <h2>Flight settings</h2>
              <EditField
                key="next"
                label="Next flight"
                value={globalConfig.next_flight?.toString() || ""}
                changeCallback={saveNextFlight}
              />
              <EditField
                key="bat"
                label="Return to home battery %"
                value={globalConfig.return_battery.toString()}
                changeCallback={saveReturnBattery}
              />
              <EditField
                key="samp"
                label="Samples per waypoint"
                value={globalConfig.samples.toString()}
                changeCallback={saveSamples}
              />
              <hr />
              <h2>Select Next Flight</h2>
              <FieldsShowAndSchedule onSelectedFieldIdChange={fly} />
            </>
          )}
        </>
      ) : null}
      {mode === Mode.FlightConfig ? (
        <>
          <h2>Flight Config</h2>
          <p>Editing flight <code>{flightConfig?.flight_id}</code></p>

          <h3>Settings</h3>
          <ToggleField
            key="night"
            label="Night mode"
            value={flightConfig?.night ? "On" : "Off"}
            options={["Off", "On"]}
            changeCallback={setNightMode}
          />

          <h3>Home</h3>
          <EditField
            key="homeLat"
            label="Home Latitude"
            value={flightConfig!.home.latitude.toString()!}
            changeCallback={newVal => {
              const lat = parseFloat(newVal);
              if (isNaN(lat)) return;
              setFlightConfig({
                ...flightConfig!,
                home: {
                  ...flightConfig!.home,
                  latitude: lat,
                },
              });
            }}
          />
          <EditField
            key="homeLong"
            label="Home Longitude"
            value={flightConfig!.home.longitude.toString()!}
            changeCallback={newVal => {
              const long = parseFloat(newVal);
              if (isNaN(long)) return;
              setFlightConfig({
                ...flightConfig!,
                home: {
                  ...flightConfig!.home,
                  longitude: long,
                },
              });
            }}
          />
          <EditField
            key="homeAlt"
            label="Home Altitude (m)"
            value={flightConfig!.home.altitude.toString()!}
            changeCallback={newVal => {
              const alt = parseFloat(newVal);
              if (isNaN(alt)) return;
              setFlightConfig({
                ...flightConfig!,
                home: {
                  ...flightConfig!.home,
                  altitude: alt,
                },
              });
            }}
          />

          <h3>Waypoints</h3>
          {flightConfig?.waypoints.map((wp, i) => (
            <div key={i} style={{ border: "1px solid gray", padding: "0.5rem", marginBottom: "0.5rem" }}>
              <h4>Waypoint {i + 1}</h4>
              <button onClick={() => {
                const newWaypoints = flightConfig!.waypoints.filter((_, j) => j !== i);
                setFlightConfig({
                  ...flightConfig!,
                  waypoints: newWaypoints,
                });
              }}>Delete</button>

              <EditField
                key={`w${i}Lat`}
                label="Latitude"
                value={wp.latitude.toString()!}
                changeCallback={newVal => {
                  const lat = parseFloat(newVal);
                  if (isNaN(lat)) return;
                  const waypoint = {
                    ...flightConfig!.waypoints[i],
                    latitude: lat,
                  }
                  const newWaypoints = [...flightConfig!.waypoints];
                  newWaypoints[i] = waypoint;
                  setFlightConfig({
                    ...flightConfig!,
                    waypoints: newWaypoints,
                  });
                }}
              />
              <EditField
                key={`w${i}Long`}
                label="Longitude"
                value={wp.longitude.toString()!}
                changeCallback={newVal => {
                  const long = parseFloat(newVal);
                  if (isNaN(long)) return;
                  const waypoint = {
                    ...flightConfig!.waypoints[i],
                    longitude: long,
                  }
                  const newWaypoints = [...flightConfig!.waypoints];
                  newWaypoints[i] = waypoint;
                  setFlightConfig({
                    ...flightConfig!,
                    waypoints: newWaypoints,
                  });
                }}
              />
              <EditField
                key={`w${i}Alt`}
                label="Altitude (m)"
                value={wp.altitude.toString()!}
                changeCallback={newVal => {
                  const alt = parseFloat(newVal);
                  if (isNaN(alt)) return;
                  const waypoint = {
                    ...flightConfig!.waypoints[i],
                    altitude: alt,
                  }
                  const newWaypoints = [...flightConfig!.waypoints];
                  newWaypoints[i] = waypoint;
                  setFlightConfig({
                    ...flightConfig!,
                    waypoints: newWaypoints,
                  });
                }}
              />
            </div>))}

          <button onClick={() => {
            const newWaypoint = {
              latitude: 0,
              longitude: 0,
              altitude: 0,
            };
            setFlightConfig({
              ...flightConfig!,
              waypoints: [...flightConfig!.waypoints, newWaypoint],
            });
          }}>Add Waypoint</button>
          <hr />

          <div style={{ display: "flex", flexDirection: "row", gap: "1rem" }}>
            <button onClick={() => {
              setFlightConfig(null);
              setMode(Mode.DroneConfig);
            }}>Cancel</button>
            <button style={{ backgroundColor: "darkblue", color: "white" }} onClick={async () => {
              await dataManager.setFlightConfig(flightConfig!);
              setFlightConfig(null);
              setMode(Mode.DroneConfig);
            }}>Save</button>
            <button style={{ backgroundColor: "darkgreen", color: "white" }} onClick={async () => {
              await dataManager.setFlightConfig(flightConfig!);
              const newGlobalConfig = {
                ...globalConfig!,
                next_flight: flightConfig!.flight_id,
              }
              await dataManager.setGlobalConfig(newGlobalConfig);
              setGlobalConfig(await dataManager.getGlobalConfig());
              setFlightConfig(null);
              setMode(Mode.ReadyToFly);
            }}>Fly</button>
          </div>
        </>
      ) : null}
      {mode === Mode.ReadyToFly ? (
        <>
          <h2>Ready to Fly!</h2>
          <p>
            The SD card is set up for flight <code>{globalConfig?.next_flight}</code>.
            <br />
            You can eject it and plug it into the drone.
          </p>
          <button onClick={() => navigate("/")}>Home</button>
        </>
      ) : null}
    </>
  );
}
