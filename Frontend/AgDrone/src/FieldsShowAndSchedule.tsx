import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import APIRequests from "./functions/APIRequests";
import type { FieldObject } from "./types/FieldObject";
import type { FlightObject } from "./types/FlightObject";
import "./css/FieldsShowAndSchedule.css";



type FieldWithThumbnail = FieldObject & {
  thumbnailUrl: string | null;
};

const createFieldRoute = "/flightPath"; // Route that currently shows GoogleMapGen.tsx functionality

const getFieldId = (field: FieldObject): number => {
  const f = field as any;
  return Number(f.fieldId);
};

const getFieldName = (field: FieldObject): string => {
  const f = field as any;
  return f.fieldName ?? "Unnamed Field";
};

const FieldsSchedulerPage: React.FC<{ onSelectedFieldIdChange?: (fieldId: number | null) => void }> = ({ onSelectedFieldIdChange }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [notification, setNotification] = useState<string>("");

  useEffect(() => {
    if (location.state && location.state.successMessage) {
      setNotification(location.state.successMessage);

      const timer = setTimeout(() => {
        setNotification("");
      }, 3000);

      return () => clearTimeout(timer);
    }
      }, [location]);


  const [fields, setFields] = useState<FieldWithThumbnail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null);
  const [flightDateAndTime, setFlightDateAndTime] = useState<string>("");
  const [flightName, setFlightName] = useState<string>("");
  const [scheduling, setScheduling] = useState<boolean>(false);
  const [scheduleMessage, setScheduleMessage] = useState<string>("");
  const [deletingFieldId, setDeletingFieldId] = useState<number | null>(null);

  useEffect(() => {

    let mounted = true;
    const objectUrls: string[] = [];

    const loadFields = async () => {
      setLoading(true);
      setErrorMessage("");

      

      try {
        const fieldList = await APIRequests.GET_Fields();

        const withThumbs = await Promise.all(
          fieldList.map(async (field) => {
            try {
              const url = await APIRequests.GET_FieldThumbnail(getFieldId(field));
              if (url) objectUrls.push(url);
              return { ...field, thumbnailUrl: url } as FieldWithThumbnail;
            } catch {
              return { ...field, thumbnailUrl: null } as FieldWithThumbnail;
            }
          })
        );

        if (!mounted) return;
        setFields(withThumbs);
      } catch (err: any) {
        if (!mounted) return;
        setErrorMessage(err?.message ?? "Failed to load fields.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadFields();

    return () => {
      mounted = false;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const selectedField = useMemo(
    () => fields.find((f) => getFieldId(f) === selectedFieldId) ?? null,
    [fields, selectedFieldId]
  );

  const handleDeleteField = async (field: FieldWithThumbnail) => {
    const fieldId = getFieldId(field);
    setScheduleMessage("");
    setDeletingFieldId(fieldId);

    try {
      await APIRequests.DELETE_Field(fieldId);

      if (field.thumbnailUrl) {
        URL.revokeObjectURL(field.thumbnailUrl);
      }

      setFields((prev) => prev.filter((f) => getFieldId(f) !== fieldId));
      if (selectedFieldId === fieldId) {
        setSelectedFieldId(null);
        onSelectedFieldIdChange?.(null);
      }
    } catch (err: any) {
      setScheduleMessage(err?.message ?? "Failed to delete field.");
    } finally {
      setDeletingFieldId(null);
    }
  };

  const handleScheduleFlight = async () => {
    if (!selectedFieldId) {
      setScheduleMessage("Select a field first.");
      return;
    }

    if (!flightDateAndTime) {
      setScheduleMessage("Select a flight date and time.");
      return;
    }

    setScheduling(true);
    setScheduleMessage("");

    try {
      const payload: { flightDateAndTime: string } & Partial<FlightObject> = {
        flightDateAndTime: new Date(flightDateAndTime).toISOString(),
        flightName: flightName.trim() || undefined,
      };

      try{
        await APIRequests.POST_CreateNewFlight(selectedFieldId, payload);
      }
      catch (err) {
        console.error("Error scheduling flight:", err);
        throw err;
      }
      finally {
        setScheduleMessage("Flight scheduled successfully.");
      }
      
    


      setFlightName("");
      setFlightDateAndTime("");
    } catch (err: any) {
      setScheduleMessage(err?.message ?? "Failed to schedule flight.");
    } finally {
      setScheduling(false);
    }
  };

  return (
  <div className="fss-page">
    <h1 className="fss-title">My Fields</h1>

    <div className="fss-topbar">
      <button onClick={() => navigate(createFieldRoute)}>Create New Field</button>
    </div>

    <div className="fss-notification-wrap"> 
        {/* Show the temporary success banner if it exists */}
      {notification && (
        <div className="fss-notification-banner">
          {notification}
        </div>
      )}
    </div>

    <div className="fss-layout">
      <section className="fss-panel fss-panel--left">
        <h2 className="fss-panel-title">Fields</h2>

        {loading && <p className="fss-message">Loading fields...</p>}
        {!loading && errorMessage && <p className="fss-message fss-message--error">{errorMessage}</p>}

        {!loading && !errorMessage && fields.length === 0 && (
          <p className="fss-message">You do not have any fields yet. Create one to get started.</p>
        )}

        {!loading && !errorMessage && fields.length > 0 && (
          <div className="fss-field-list">
            {fields.map((field) => {
              const id = getFieldId(field);
              const isSelected = selectedFieldId === id;
              const isDeleting = deletingFieldId === id;

              return (
                <div
                  key={id}
                  className={`fss-field-card ${isSelected ? "fss-field-card--selected" : ""}`}
                >
                  <button
                    onClick={() => handleDeleteField(field)}
                    disabled={isDeleting}
                    aria-label={`Delete ${getFieldName(field)}`}
                    title="Delete field"
                    className="fss-delete-btn"
                  >
                    {isDeleting ? (
                      "…"
                    ) : (
                      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    )}
                  </button>

                  <button onClick={() => {
                    setSelectedFieldId(id);
                    onSelectedFieldIdChange?.(id);
                  }} className="fss-field-select-btn">
                    <div className="fss-field-content">
                      <div className="fss-thumb">
                        {field.thumbnailUrl ? (
                          <img src={field.thumbnailUrl} alt={`${getFieldName(field)} thumbnail`} />
                        ) : (
                          <div className="fss-no-image">No Image</div>
                        )}
                      </div>

                      <div>
                        <h3 className="fss-field-name">{getFieldName(field)}</h3>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </section>

      <section className="fss-panel fss-panel--right">
        <h2 className="fss-panel-title">Schedule Flight</h2>

        <div className="fss-schedule-content">
          {!selectedField ? (
            <p className="fss-message">Select a field on the left to schedule a flight.</p>
          ) : (
            <>
              <p className="fss-selected-field">
                Selected field: <strong>{getFieldName(selectedField)}</strong>
              </p>

              <div className="fss-form">
                <label htmlFor="flightName">Flight Name (optional)</label>
                <input
                  id="flightName"
                  type="text"
                  value={flightName}
                  onChange={(e) => setFlightName(e.target.value)}
                  placeholder="Morning mission"
                />

                <label htmlFor="flightDateTime">Flight Date & Time</label>
                <input
                  id="flightDateTime"
                  type="datetime-local"
                  value={flightDateAndTime}
                  onChange={(e) => setFlightDateAndTime(e.target.value)}
                />

                <button onClick={handleScheduleFlight} disabled={scheduling}>
                  {scheduling ? "Scheduling..." : "Schedule Flight"}
                </button>
              </div>
            </>
          )}
          {scheduleMessage && <p className="fss-message">{scheduleMessage}</p>}
        </div>

        {selectedField && (
          <p className="fss-message fss-right-bottom-hint">scroll down to view data for this field</p>
        )}
      </section>
    </div>
  </div>
);
};

export default FieldsSchedulerPage;