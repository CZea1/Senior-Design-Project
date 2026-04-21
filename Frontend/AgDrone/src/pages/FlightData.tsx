import '../css/pages/FlightData.css';
import { useEffect, useState } from 'react';
import APIRequests from '../functions/APIRequests';
import FieldsShowAndSchedule from '../FieldsShowAndSchedule';
import type { FlightObject } from '../types/FlightObject';
import type { FlightDataObject } from '../types/FlightDataObject';

export function FlightData() {
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null);
  const [flights, setFlights] = useState<FlightObject[]>([]);
  const [flightDataByFlight, setFlightDataByFlight] = useState<Record<number, FlightDataObject[]>>({});
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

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

  const loadAllFlights = async () => {
    if (!selectedFieldId) {
      setError('Select a field first.');
      return;
    }

    setError(null);
    setLoadingFlights(true);

    try {
      const data = await APIRequests.GET_FlightEntry(selectedFieldId);
      setFlights(data);
      setFlightDataByFlight({});
    } catch (fetchError) {
      console.error('Error fetching flights:', fetchError);
      setError('Unable to load flights for selected field. Please try again.');
    } finally {
      setLoadingFlights(false);
    }
  };

  useEffect(() => {
    setFlights([]);
    setFlightDataByFlight({});
    setError(null);
  }, [selectedFieldId]);

  const loadFlightEntries = async (flightId: number) => {
    if (loadingEntries[flightId] || flightDataByFlight[flightId]) {
      return;
    }

    setLoadingEntries((previous) => ({ ...previous, [flightId]: true }));

    try {
      const flightDataEntry = await APIRequests.GET_FlightData(flightId);

      setFlightDataByFlight((previous) => ({
        ...previous,
        [flightId]: [flightDataEntry]
      }));
    } catch (entryError) {
      console.error(`Error fetching flight entries for flight ${flightId}:`, entryError);
      setError(`Unable to load flight data entries for flight ${flightId}.`);
    } finally {
      setLoadingEntries((previous) => ({ ...previous, [flightId]: false }));
    }
  };

  return (
    <>
      <h1>Flight Data Page</h1>
      <FieldsShowAndSchedule onSelectedFieldIdChange={setSelectedFieldId} />

      {selectedFieldId && (
      <div className="flight-data-container">
        <h2>View Flight Information</h2>
        <p>Selected Field: {selectedFieldId}</p>
        <button type="button" onClick={loadAllFlights} disabled={loadingFlights}>
          {loadingFlights ? 'Loading Flights...' : 'Load Flights For Selected Field'}
        </button>

        {error && <p className="flight-error">{error}</p>}

        {!loadingFlights && flights.length === 0 && (
          <p>Click "Load Flights For Selected Field" to view flight records for this field.</p>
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

                    {!isLoadingEntries && entries?.map((entry, index) => (
                      <details key={`${entry.flightId}-${entry.flightStartTime}-${entry.flightEndTime}-${index}`} className="flight-data-accordion flight-data-entry">
                        <summary>Flight Data Entry #{index + 1}</summary>
                        <div className="flight-data-values">
                          {Object.entries(entry).map(([key, value]) => {
                            if (key === 'intersections' && Array.isArray(value)) {
                              return (
                                <details key={key} className="flight-data-accordion flight-data-locations">
                                  <summary>{key} ({value.length})</summary>
                                  <div className="flight-data-values">
                                    {value.length === 0 && <p>No intersection points available.</p>}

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
      )}
    </>
  );
}