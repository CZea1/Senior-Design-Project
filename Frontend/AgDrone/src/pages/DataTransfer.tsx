import React, { useState, createContext, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  DataManager,
  Drive,
  FlightConfig,
  GlobalConfig,
} from "../functions/data.ts";
import { ErrorBox } from "../elements/ErrorBox.tsx";
import { EditField, ToggleField } from "../elements/EditField.tsx";
import "../css/pages/DataTransfer.css";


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

export function DataTransfer() {
  const navigate = useNavigate();
  const dataManager = useDataManager();
  const [mode, setMode] = useState<Mode>(Mode.SelectingDrive);
  const [drives, setDrives] = useState<Drive[]>([]);
  const [drive, setDrive] = useState<Drive | null>(null);

  const [globalConfig, setGlobalConfig] = useState<GlobalConfig | null>(null);
  const [configuredFlightIds, setConfiguredFlightIds] = useState<
    number[] | null
  >(null);
  const [logDownloadStatus, setLogDownloadStatus] = useState<string | null>(
    null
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
    let overallLogs = "";
    const completedFlightIds = await dataManager.listCompletedFlights();
    for (const flightId of completedFlightIds) {
      setLogDownloadStatus(`Downloading ${flightId}...`);
      const logs = await dataManager.getLogs(flightId);
      overallLogs += `Flight ${flightId}:\n`;
      for (const log of logs) {
        overallLogs += "  " + JSON.stringify(log) + "\n";
      }
    }
    setLogDownloadStatus(overallLogs);
    setLogsDownloaded(true);
  };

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
          <h2>{logsDownloaded ? "Flights downloaded!" : "Downloading flights..."}</h2>
          <p>
            Normally we'd upload these to the API, which would take a while, but that doesn't exist yet.
            This also doesn't deal with images since that isn't implemented in the pilot software.
          </p>
          <p>For now, here's the raw JSON of each flight log:</p>
          <pre style={{ textAlign: "left" }}>{logDownloadStatus}</pre>
          <button disabled={!logsDownloaded} onClick={() => navigate("/")}>
            Home
          </button>
          <button
            style={{ backgroundColor: "darkgreen", color: "white" }}
            disabled={!logsDownloaded}
            onClick={() => setMode(Mode.DroneConfig)}
          >
            Fly
          </button>
        </>
      ) : null}
      {mode === Mode.DroneConfig ? (
        <>
          {globalConfig != null && (
            <>
              <h2>Flight settings</h2>
              <p>The user-friendly flow here will eventually be to list the user's
                available flights from the API, then let them select one, view the
                details, then adjust drone settings and send it to the drone.
              </p>
              <p>
                We don't seem to have authentication working so this is all manual
                for now. Won't take much to fix that later though.
              </p>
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
              <h2>Flights</h2>
              <p>We'll have nice API names for these that the user can set,
                but the drone never gets those (it only needs the flight ID),
                so that's all we're showing now.
              </p>
              <div className="flightList">
                {configuredFlightIds && configuredFlightIds.length > 0 ? (
                  configuredFlightIds.map((flightId) => (
                    <div className="flightItem" key={flightId}>
                      <h3>Unnamed Flight</h3>
                      <pre>{flightId}</pre>
                      <button
                        onClick={async () => {
                          const config = await dataManager.getFlightConfig(
                            flightId,
                          );
                          setFlightConfig(config);
                          setMode(Mode.FlightConfig);
                        }}
                      >
                        Select
                      </button>
                    </div>
                  ))
                ) : (
                  <p>No configured flights found on the drive.</p>
                )}
                <button onClick={async () => {
                  setFlightConfig({
                    flight_id: Math.floor(Date.now() * 1e6),
                    waypoints: [],
                    home: { latitude: 0, longitude: 0, altitude: 0 },
                    night: false
                  });
                  setConfiguredFlightIds(await dataManager.listConfiguredFlights());
                  setMode(Mode.FlightConfig);
                }}>New</button>
              </div>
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
            value={flightConfig?.home.latitude.toString()!}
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
            value={flightConfig?.home.longitude.toString()!}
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
            value={flightConfig?.home.altitude.toString()!}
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
