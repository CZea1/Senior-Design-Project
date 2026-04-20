import '../css/pages/FlightData.css';
import { FlightDataObject } from '../types/FlightData';
import { FlightEntryList } from '../types/FlightEntryList';
import { useState } from 'react';
import APIRequests from '../functions/APIRequests';

type FlightDataEntry = FlightDataObject['flightData'];
type FlightSummary = FlightEntryList[number];
type FlightDataEntryWithLocations = FlightDataEntry & {
  locations?: FlightDataObject['locations'];
  [key: string]: unknown;
};

export function FlightData() {
  const [flights, setFlights] = useState<FlightSummary[]>([]);
  const [flightDataByFlight, setFlightDataByFlight] = useState<Record<number, FlightDataEntryWithLocations[]>>({});
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const toEntryArray = (entryOrEntries: FlightDataEntryWithLocations | FlightDataEntryWithLocations[]): FlightDataEntryWithLocations[] => {
    return Array.isArray(entryOrEntries) ? entryOrEntries : [entryOrEntries];
  };

  const renderValue = (value: unknown) => {
    if (value == null) {
      return 'N/A';
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  };

  const formatDateTimeValue = (key: string, value: unknown) => {
    if (typeof value !== 'string') {
      return renderValue(value);
    }

    const dateTimeKeys = ['flightDateAndTime', 'flightStartTime', 'flightEndTime', 'timestamp'];
    const shouldTryFormatting = dateTimeKeys.includes(key) || /date|time/i.test(key);

    if (!shouldTryFormatting) {
      return value;
    }

    const parsedDate = new Date(value);
    if (!Number.isNaN(parsedDate.getTime())) {
      return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'medium'
      }).format(parsedDate);
    }

    return value;
  };

  const fetchDetailedEntry = async (flightId: number, entry: FlightDataEntryWithLocations): Promise<FlightDataEntryWithLocations> => {
    try {
      const detailedEntry = await APIRequests.GET_FlightDataEntry(flightId, entry.flightDataId);
      return detailedEntry as FlightDataEntryWithLocations;
    } catch (detailError) {
      console.warn(`Falling back to summary entry for flightData ${entry.flightDataId}:`, detailError);
      return entry;
    }
  };

  const fetchDetailedEntries = async (flightId: number, entries: FlightDataEntryWithLocations[]) => {
    const detailedEntries = await Promise.all(entries.map((entry) => fetchDetailedEntry(flightId, entry)));
    return detailedEntries;
  };

  const loadAllFlights = async () => {
    setError(null);
    setLoadingFlights(true);

    try {
      const data = await APIRequests.GETRequest();
      setFlights(data as unknown as FlightSummary[]);
      setFlightDataByFlight({});
    } catch (fetchError) {
      console.error('Error fetching flights:', fetchError);
      setError('Unable to load flights. Please try again.');
    } finally {
      setLoadingFlights(false);
    }
  };

  const loadFlightEntries = async (flightId: number) => {
    if (loadingEntries[flightId] || flightDataByFlight[flightId]) {
      return;
    }

    setLoadingEntries((previous) => ({ ...previous, [flightId]: true }));

    try {
      const entries = toEntryArray(await APIRequests.GET_FlightDataEntryList(flightId));
      const detailedEntries = await fetchDetailedEntries(flightId, entries);

      setFlightDataByFlight((previous) => ({
        ...previous,
        [flightId]: detailedEntries
      }));
    } catch (listError) {
      try {
        const singleEntry = await APIRequests.GET_FlightEntry(flightId);
        const detailedSingleEntry = await fetchDetailedEntry(flightId, singleEntry as FlightDataEntryWithLocations);

        setFlightDataByFlight((previous) => ({
          ...previous,
          [flightId]: [detailedSingleEntry]
        }));
      } catch (entryError) {
        console.error(`Error fetching flight entries for flight ${flightId}:`, entryError);
        setError(`Unable to load flight data entries for flight ${flightId}.`);
      }
    } finally {
      setLoadingEntries((previous) => ({ ...previous, [flightId]: false }));
    }
  };

  return (
    <>
      <h1>Flight Data Page</h1>
      <div className="flight-data-container">
        <h2>View Flight Information</h2>
        <button type="button" onClick={loadAllFlights} disabled={loadingFlights}>
          {loadingFlights ? 'Loading Flights...' : 'Load All Flights'}
        </button>

        {error && <p className="flight-error">{error}</p>}

        {!loadingFlights && flights.length === 0 && (
          <p>Click "Load All Flights" to view your flight records.</p>
        )}

        {flights.length > 0 && (
          <div className="flight-list">
            {flights.map((flight) => {
              const entries = flightDataByFlight[flight.flightId];
              const isLoadingEntries = Boolean(loadingEntries[flight.flightId]);

              return (
                <details
                  key={flight.flightId}
                  className="flight-accordion"
                  onToggle={(event) => {
                    const detailsElement = event.currentTarget as HTMLDetailsElement;
                    if (detailsElement.open) {
                      void loadFlightEntries(flight.flightId);
                    }
                  }}
                >
                  <summary>
                    Flight #{flight.flightId} {flight.flightDateAndTime ? `- ${formatDateTimeValue('flightDateAndTime', flight.flightDateAndTime)}` : ''}
                  </summary>

                  <div className="flight-accordion-body">
                    {isLoadingEntries && <p>Loading flight data entries...</p>}

                    {!isLoadingEntries && entries?.length === 0 && <p>No flightData entries found for this flight.</p>}

                    {!isLoadingEntries && entries?.map((entry) => (
                      <details key={entry.flightDataId} className="flight-data-accordion flight-data-entry">
                        <summary>FlightData #{entry.flightDataId}</summary>
                        <div className="flight-data-values">
                          {Object.entries(entry).map(([key, value]) => {
                            if (key === 'locations' && Array.isArray(value)) {
                              return (
                                <details key={key} className="flight-data-accordion flight-data-locations">
                                  <summary>locations ({value.length})</summary>
                                  <div className="flight-data-values">
                                    {value.length === 0 && <p>No location points available.</p>}

                                    {value.map((location, index) => (
                                      <details key={index} className="flight-data-accordion flight-data-location">
                                        <summary>Location #{index + 1}</summary>
                                        <div className="flight-data-values">
                                          {typeof location === 'object' && location !== null ? (
                                            Object.entries(location).map(([locationKey, locationValue]) => (
                                              <div key={locationKey} className="flight-data-value-row">
                                                <span className="flight-data-key">{locationKey}</span>
                                                <span className="flight-data-value">{renderValue(locationValue)}</span>
                                              </div>
                                            ))
                                          ) : (
                                            <div className="flight-data-value-row">
                                              <span className="flight-data-key">value</span>
                                              <span className="flight-data-value">{renderValue(location)}</span>
                                            </div>
                                          )}
                                        </div>
                                      </details>
                                    ))}
                                  </div>
                                </details>
                              );
                            }

                            return (
                              <div key={key} className="flight-data-value-row">
                                <span className="flight-data-key">{key}</span>
                                <span className="flight-data-value">{formatDateTimeValue(key, value)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </details>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}