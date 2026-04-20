import { useState } from 'react'
import { Link } from 'react-router-dom';
import type { WithAuthenticatorProps } from '@aws-amplify/ui-react';
import { withAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

// CSS files
import './css/App.css'

// Image assets
//import flightPath from './assets/flightPath.jpg'
import cropHealth from './assets/cropHealth.jpg'
import flightData from './assets/flightData.jpg'
import cropPicture1 from './assets/cropPicture1.jpg'
import androidLogo from './assets/android.webp'

// API functions
import api from './functions/APIRequests.ts';
import Carousel from './fancy_animations/carousel.tsx';

import MapInstance from './GoogleMapGen.tsx';
import { FlightDataObject } from './types/FlightDataObject.ts';
import { FlightObject } from './types/FlightObject.ts';
import { ImageDataObject } from './types/ImageDataObject.ts';
import { IntersectionObject } from './types/IntersectionObject.ts';
import { FieldObject } from './types/FieldObject.ts';

import { cloneTestFlight, cloneTestFlightDataEntry, cloneTestFieldDataEntry } from './functions/apiTestDataFunctions.ts';

import FieldsShowAndSchedule from './FieldsShowAndSchedule.tsx';


export function App() {
  return (
    <div className='routing'>
          {/* Nav bar */}
          <nav>
            <Link to="/homePage">Home</Link> |{" "}
            <Link to="/flightPath">Flight Path</Link> |{" "}
            <Link to="/cropHealth">Crop Health</Link> |{" "}
            <Link to="/flightData">Flight Data</Link> |{" "}
            <Link to="/cropPictures">Crop Pictures</Link> |{" "}
            <Link to="/dataTransfer">Data Transfer</Link>
            <br />
            <Link to="/">Login</Link>
          </nav>
    </div>
  );
}

export function HomePage() {
  return (
    <>
    <img src={androidLogo} className="androidLogo" alt="Android logo" />

    <h2>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h2>

    <h1> <strong>AgDrone Control Panel </strong></h1>

    <span className="frontPageDataContainer">
      <Link to="/flightPath">
      </Link>

      <Link to="/cropHealth">
        <img src={cropHealth} className="cropHealth" alt="Crop Health Warnings" />
      </Link>
    </span>

    <span className="frontPageDataContainer">
      <Link to="/cropPictures">
        <img src={cropPicture1} id="cropPicture" alt="Crop Pictures" />
      </Link>

      <Link to="/flightData">
        <img src={flightData} className="flightData" alt="Flight Data" />
      </Link>
    </span>

    <div style={{marginBottom: "40px"}}></div>
    </>
  );
}

export function Login({ signOut, user }: WithAuthenticatorProps) {
  return (
    <>
    <h1>Login page</h1>
        <h1>Welcome, {user?.username}</h1>
        <button onClick={signOut}>Sign Out</button>
    </>
  );
};

export default withAuthenticator(Login);

export function FlightPath() {
 // const fieldsStorageKey = 'agdrone.savedFields';
 // const selectedFieldStorageKey = 'agdrone.selectedFieldId';

  const [isCreatingField, setIsCreatingField] = useState<boolean>(false);
  /*const [savedFields, setSavedFields] = useState<SavedField[]>(() => {
    try {
      const raw = window.localStorage.getItem(fieldsStorageKey);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw) as SavedField[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(() => {
    const raw = window.localStorage.getItem(selectedFieldStorageKey);
    return raw ?? null;
  });

  const persistFields = (fields: SavedField[]) => {
    setSavedFields(fields);
    window.localStorage.setItem(fieldsStorageKey, JSON.stringify(fields));
  };

  const handleSaveField = (field: SavedField) => {
    const nextFields = [...savedFields, field];
    persistFields(nextFields);
    setSelectedFieldId(field.id);
    window.localStorage.setItem(selectedFieldStorageKey, field.id);
    setIsCreatingField(false);
  };

  const handleDeleteField = (fieldId: string) => {
    const nextFields = savedFields.filter((field) => field.id !== fieldId);
    persistFields(nextFields);

    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
      window.localStorage.removeItem(selectedFieldStorageKey);
    }
  };

  const handleSelectField = (fieldId: string) => {
    setSelectedFieldId(fieldId);
    window.localStorage.setItem(selectedFieldStorageKey, fieldId);
  };

  const selectedField = savedFields.find((field) => field.id === selectedFieldId) ?? null;
   {!isCreatingField && (
      <div className="field-dashboard">
        <div className="field-dashboard-actions">
          <button
            className="btn-primary"
            onClick={() => setIsCreatingField(true)}
          >
            Create New Field
          </button>
        </div>

        {savedFields.length === 0 ? (
          <p className="instruction-text">No saved fields yet. Create one to get started.</p>
        ) : (
          <div className="field-list">
            {savedFields.map((field) => {
            //  const isSelected = field.id === selectedFieldId;

              return (
                <div
                  key={field.id}
                  className={`field-item ${isSelected ? 'field-item-selected' : ''}`}
                >
                  <div>
                    <p className="field-name">{field.name}</p>
                    <p className="instruction-text">{field.address}</p>
                    <p className="instruction-text">{field.gridLineCount} flight lines</p>
                  </div>
                  <div className="field-item-actions">
                    <button
                      className="btn-success"
                     // onClick={() => handleSelectField(field.id)}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </button>
                    <button
                      className="btn-danger"
                     // onClick={() => handleDeleteField(field.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedField && (
          <div className="selected-field-summary">
            <h4>Selected Field</h4>
            <p><strong>Name:</strong> {selectedField.name}</p>
            <p><strong>Address:</strong> {selectedField.address}</p>
            <p>
              <strong>Center:</strong> {selectedField.center.lat.toFixed(6)}, {selectedField.center.lng.toFixed(6)}
            </p>
            <p><strong>Grid Lines:</strong> {selectedField.gridLineCount}</p>
          </div>
        )}
      </div>
    )}

    {isCreatingField && (
      <MapInstance
        onSaveField={handleSaveField}
        onCancel={() => setIsCreatingField(false)}
      />
    )}
      
*/



  return (
    <>
    <h1>Field and Flight information</h1>
    <MapInstance> 

    </MapInstance>
    </>
  );
}

export function CropHealth() {
   const [, setFlightDataState] = useState<FlightObject | FlightDataObject | FieldObject | FlightObject[] | FlightDataObject[] | FieldObject[] | IntersectionObject[] | null>(null);
  const [apiResponsePreview, setApiResponsePreview] = useState<unknown>(null);
  const [fieldEntries, setFieldEntries] = useState<FieldObject[]>([]);
  const [fieldThumbnailUrl, setFieldThumbnailUrl] = useState<string | null>(null);
  const [intersectionImageUrl, setIntersectionImageUrl] = useState<string | null>(null);

  const [newFlight, setNewFlight] = useState<FlightObject>(() => cloneTestFlight());

  const [flightDataEntry, setFlightDataEntry] = useState<FlightDataObject>(() => cloneTestFlightDataEntry());

  const [fieldDataEntry, setFieldDataEntry] = useState<FieldObject>(() => cloneTestFieldDataEntry());

  const getTestImageFile = async () => {
    const fetchImage = await fetch("./assets/cropPicture1.jpg");
    const imageBlob = await fetchImage.blob();
    return new File([imageBlob], "cropPicture1.jpg", { type: imageBlob.type });
  };

  const getTestIntersectionPayload = (flightDataId: number): IntersectionObject[] => {
    const testEntry = cloneTestFlightDataEntry();
    return testEntry.intersections.map((intersection) => ({
      ...intersection,
      flightDataId
    }));
  };

  const updateResponsePreview = (response: unknown) => {
    setApiResponsePreview(response);
  };

  return (
  <>
    <div>
      <div><h1>Flight Data Page</h1>
      <p><button onClick={() => {
        setNewFlight(cloneTestFlight());
        setFlightDataEntry(cloneTestFlightDataEntry());
        setFieldDataEntry(cloneTestFieldDataEntry());
        setFlightDataState(null);
        setApiResponsePreview(null);
        setFieldThumbnailUrl(null);
        setIntersectionImageUrl(null);
        console.log("All test data reset.");
      }}>Reset All Test State</button></p>

      <h2>Field Buttons</h2>
      <p><button onClick={() => {
        setFieldDataEntry(cloneTestFieldDataEntry());
        setFieldEntries([]);
        setApiResponsePreview(null);
        setFieldThumbnailUrl(null);
        console.log("Field test data reset.");
      }}>Reset Field test data</button></p>

      <p><button onClick={async () => {
        try {
          const file = await getTestImageFile();
          const testFieldPayload = cloneTestFieldDataEntry();
          const data = await api.POST_CreateNewField(testFieldPayload, file);
          console.log("POST New Field Response:", data);
          setFieldDataEntry(data);
          setFieldEntries((prev) => [data, ...prev.filter((entry) => entry.fieldId !== data.fieldId)]);
          setFlightDataState(data);
          updateResponsePreview(data);
          console.log("New Field:", data);
        } catch (err) {
          console.error("Error POSTing new field:", err);
        }
      }}>POST New Field using internal test data</button></p>

      <p><button onClick={async () => {
        try {
          const data = await api.GET_Fields();
          setFieldEntries(data);
          setFlightDataState(data);
          updateResponsePreview(data);
        } catch (err) {
          console.error("Error fetching fields:", err);
        }
      }}>GET All Fields</button></p>

      <p><button onClick={async () => {
        try {
          const data = await api.GET_FieldById(fieldDataEntry.fieldId);
          setFieldDataEntry(data);
          setFieldEntries((prev) => [data, ...prev.filter((entry) => entry.fieldId !== data.fieldId)]);
          setFlightDataState(data);
          updateResponsePreview(data);
          console.log("GET Field By ID Response:", data);
        } catch (err) {
          console.error("Error fetching field by ID:", err);
        }
      }}>GET Field Data by ID</button></p>

      <p><button onClick={async () => {
        try {
          const imageUrl = await api.GET_FieldThumbnail(fieldDataEntry.fieldId);
          setFieldThumbnailUrl(imageUrl);
          updateResponsePreview({ fieldId: fieldDataEntry.fieldId, thumbnailUrl: imageUrl });
          console.log("GET Field Thumbnail Response:", imageUrl);
        } catch (err) {
          console.error("Error fetching field thumbnail:", err);
        }
      }}>GET Field Thumbnail by ID</button></p>

      <p><button onClick={async () => {
        try {
          const file = await getTestImageFile();
          await api.PUT_UpdateField(fieldDataEntry, file);
          console.log("PUT Update Field Response: success");

          const updatedField = await api.GET_FieldById(fieldDataEntry.fieldId);
          setFieldDataEntry(updatedField);
          setFieldEntries((prev) => [updatedField, ...prev.filter((entry) => entry.fieldId !== updatedField.fieldId)]);
          setFlightDataState(updatedField);
          updateResponsePreview(updatedField);
        } catch (err) {
          console.error("Error updating field:", err);
        }
      }}>PUT Update Field</button></p>

      <p><button onClick={async () => {
        try {
          await api.DELETE_Field(fieldDataEntry.fieldId);
          console.log("DELETE Field Response: success");
          setFieldEntries((prev) => prev.filter((entry) => entry.fieldId !== fieldDataEntry.fieldId));
          setFlightDataState(null);
          updateResponsePreview({ success: true, action: "DELETE_Field", fieldId: fieldDataEntry.fieldId });
        } catch (err) {
          console.error("Error deleting field:", err);
        }
      }}>DELETE Test Field</button></p>

      {fieldThumbnailUrl && (
        <div>
          <h3>Field Thumbnail Preview</h3>
          <img src={fieldThumbnailUrl} alt="Field thumbnail" style={{ maxWidth: "320px", borderRadius: "8px" }} />
        </div>
      )}

      {fieldEntries.length > 0 && (
        <div>
          <h3>Field Entries</h3>
          {fieldEntries.map((entry) => (
            <div key={entry.fieldId} style={{ marginBottom: "12px", padding: "8px", border: "1px solid #ccc", borderRadius: "6px" }}>
              <p><strong>ID:</strong> {entry.fieldId}</p>
              <p><strong>Name:</strong> {entry.fieldName}</p>
              <p><strong>Boundary Points:</strong> {entry.fieldBoundaries.length}</p>
              <p><strong>Intersections:</strong> {entry.fieldIntersections.length}</p>
              <button onClick={() => setFieldDataEntry(entry)}>Use This Field</button>
            </div>
          ))}
        </div>
      )}
    </div>

    <div className='flightData'>
      <h2>Flight Buttons</h2>
      <button onClick={ async () => { 
        try {
          const data = await api.GETRequest();
         // setFlightDataState(data);
          updateResponsePreview(data);
        } catch (err) {
          console.error("Error fetching flight data:", err);
        }
      }}>List All Flights</button>

      <button onClick={ async () => { 
        try {
          const data = await api.GET_FlightEntry(newFlight.flightId);
          setFlightDataState(data);
          updateResponsePreview(data);
          if (data.length > 0) {
            setNewFlight(data[0]);
          }
        } catch (err) {
          console.error("Error fetching flight " + newFlight.flightId + " flight data:", err);
        }
      }}>GET specific flights entry</button>

      <p><button onClick={async () => { 
        const flightId = newFlight.flightId

        try {
          const data = await api.GET_FlightDataEntry(flightId, flightDataEntry.flightDataId);
          setFlightDataState(data);
          updateResponsePreview(data);
          setFlightDataEntry({
            flightId: data.flightId,
            flightDataId: data.flightDataId,
            startBattery: data.startBattery,
            endBattery: data.endBattery,
            flightStartTime: data.flightStartTime,
            flightEndTime: data.flightEndTime,
            intersections: data.intersections
          });
        } catch (err) {
          console.error("Error fetching flight data entry:", err);
        }
      }}>GET Flight Data</button></p>

      <p><button onClick={async () => {
        try {
          const data = await api.GET_FlightData(newFlight.flightId);
          setFlightDataState(data);
          updateResponsePreview(data);
          setNewFlight({
            flightId: data.flightId,
            fieldId: data.fieldId,
            flightDateAndTime: data.flightDateAndTime,
            flightName: data.flightName
          });
          setFlightDataEntry({
            flightDataId: data.flightDataId,
            flightId: data.flightId,
            startBattery: data.startBattery,
            endBattery: data.endBattery,
            flightStartTime: data.flightStartTime,
            flightEndTime: data.flightEndTime,
            intersections: data.intersections
          });
        } catch (err) {
          console.error("Error fetching combined flight and flight data:", err);
        }
      }}>GET Flight + Flight Data</button></p>

      <p> {
        JSON.stringify(apiResponsePreview).replace("},{", "},\n{").replace("[", "\n[")
      }
      </p>
    </div></div>

    <div className='flightData'>
      <h2>Test Flight Buttons</h2>
      <p><button onClick={() => {
        setNewFlight(cloneTestFlight());
        setFlightDataEntry(cloneTestFlightDataEntry());
        setApiResponsePreview(null);
        setIntersectionImageUrl(null);
        console.log("Flight and FlightData test data reset.");
      }}>Reset Flight test data</button></p>

      <p><button onClick={async () => { 
        try {
          const testFlightPayload = cloneTestFlight();
          const data = await api.POST_CreateNewFlight(testFlightPayload.fieldId, testFlightPayload);
          console.log("POST New Flight Response:", data);
          setNewFlight(data);
          setFlightDataState(data);
          updateResponsePreview(data);
          console.log("New Flight ID:", data.flightId);
        } catch (err) {
          console.error("Error POSTing new flight:", err);
        }
      }}>POST New Flight using internal test data</button></p>

      <p><button onClick={async () => { 
        try {
          const testFlightDataPayload = cloneTestFlightDataEntry();
          const data = await api.POST_CreateNewFlightData(newFlight.flightId, testFlightDataPayload);
          console.log("POST New Flight Data Response:", data);
          setFlightDataEntry(data);
          setFlightDataState(data);
          updateResponsePreview(data);
        } catch (err) {
          console.error("Error POSTing new flight data:", err);
        }
      }}>POST New Flight Data using internal test data</button></p>

      <p><button onClick={async () => {
        try {
          await api.PUT_UpdateScheduleFlight(newFlight.flightId, newFlight);
          console.log("PUT Update Schedule Flight Response: success");
          setFlightDataState(newFlight);
          updateResponsePreview(newFlight);
        } catch (err) {
          console.error("Error PUTting schedule flight:", err);
        }
      }}>PUT Update Scheduled Flight using test data</button></p>

      <p><button onClick={async () => { 
        try {
          await api.PUT_UpdateFlightDataEntry(newFlight.flightId, flightDataEntry);
          console.log("PUT Update Flight Data Response: success");
          setFlightDataState(flightDataEntry);
          updateResponsePreview(flightDataEntry);
        } catch (err) {
          console.error("Error PUTting flight data:", err);
        }
      }}>PUT Flight Data using test data</button></p>

      <p><button onClick={async () => {
        const testIntersections = getTestIntersectionPayload(flightDataEntry.flightDataId);

        try {
          const images = await Promise.all(
            testIntersections.map(async () => getTestImageFile())
          );
          const data = await api.POST_CreateNewIntersectionWithImages(
            flightDataEntry.flightDataId,
            testIntersections,
            images
          );

          const intersections = data as IntersectionObject[];
          setFlightDataEntry((prev) => ({ ...prev, intersections }));
          setFlightDataState(intersections);
          updateResponsePreview(intersections);
          console.log("POST Create New Intersections With Images Response:", data);
        } catch (err) {
          console.error("Error POSTing intersections with images:", err);
        }
      }}>POST Intersections with Images using test data</button></p>

      <p><button onClick={async () => {
        try {
          await api.DELETE_FlightData(newFlight.flightId, flightDataEntry.flightDataId);
          setFlightDataState(null);
          updateResponsePreview({ success: true, action: "DELETE_FlightData", flightId: newFlight.flightId, flightDataId: flightDataEntry.flightDataId });
          console.log("DELETE Flight Data Response: success");
        } catch (err) {
          console.error("Error deleting flight data:", err);
        }
      }}>DELETE Test Flight Data</button></p>

      <p><button onClick={async () => { 
        let flightIdToDelete = 141
        try {
          const data = await api.DELETE_Flight(flightIdToDelete);
          console.log("DELETE Flight Response:", data);
          updateResponsePreview({ success: true, action: "DELETE_Flight", flightId: flightIdToDelete });
        } catch (err) {
          console.error("Error deleting flight:", err);
        }
      }}>DELETE Test Flight</button></p>
      <p></p>
    </div>

    <div className='flightData'>
      <h2>Location Buttons</h2>
      <p><button onClick={async () => {
        const flightId = newFlight.flightId;
        const flightDataId = flightDataEntry.flightDataId;

        try {
          const data = await api.GET_FlightIntersectionData(flightId, flightDataId);
          setFlightDataEntry(data);
          setFlightDataState(data);
          updateResponsePreview(data);
        } catch (err) {
          console.error("Error fetching flight intersection data:", err);
        }
      }}>GET Location Data</button></p>

      <p><button onClick={async () => {
        try {
          const intersections = await api.GET_FlightDataIntersections(flightDataEntry.flightDataId);
          setFlightDataEntry((prev) => ({ ...prev, intersections }));
          setFlightDataState(intersections);
          updateResponsePreview(intersections);
        } catch (err) {
          console.error("Error fetching flight data intersections by flightDataId:", err);
        }
      }}>GET Intersections by Flight Data ID</button></p>

      <p><button onClick={async () => {
        const firstIntersectionId = flightDataEntry.intersections[0]?.intersectionId;
        if (!firstIntersectionId) {
          console.error("No intersection available in state. Fetch location data first.");
          return;
        }

        try {
          const imageUrl = await api.GET_IntersectionImage(firstIntersectionId, false);
          setIntersectionImageUrl(imageUrl);
          updateResponsePreview({ intersectionId: firstIntersectionId, processed: false, imageUrl });
          console.log("GET Raw Intersection Image Response:", imageUrl);
        } catch (err) {
          console.error("Error fetching raw intersection image:", err);
        }
      }}>GET Raw Intersection Image</button></p>

      <p><button onClick={async () => {
        const firstIntersectionId = flightDataEntry.intersections[0]?.intersectionId;
        if (!firstIntersectionId) {
          console.error("No intersection available in state. Fetch location data first.");
          return;
        }

        try {
          const imageUrl = await api.GET_IntersectionImage(firstIntersectionId, true);
          setIntersectionImageUrl(imageUrl);
          updateResponsePreview({ intersectionId: firstIntersectionId, processed: true, imageUrl });
          console.log("GET Processed Intersection Image Response:", imageUrl);
        } catch (err) {
          console.error("Error fetching processed intersection image:", err);
        }
      }}>GET Processed Intersection Image</button></p>

      {intersectionImageUrl && (
        <div>
          <h3>Intersection Image Preview</h3>
          <img src={intersectionImageUrl} alt="Intersection" style={{ maxWidth: "320px", borderRadius: "8px" }} />
        </div>
      )}
    </div>
    </>
  );
}

export function FlightData() {

  return ( 
    <FieldsShowAndSchedule />
  );
}

export function CropPictures() {
  return (
    <>
    <h1>Crop Pictures Page</h1>

    <div style={{ height: '600px', position: 'relative' }}>
      <Carousel
        baseWidth={900}
        autoplay={false}
        autoplayDelay={0}
        pauseOnHover={true}
        loop={false}
        round={false}
      />
    </div>

    </>
  );
}