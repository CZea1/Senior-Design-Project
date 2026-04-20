import { useState } from 'react';
// Changed Link to NavLink, removed useLocation
import { Link, NavLink } from 'react-router-dom';
import type { WithAuthenticatorProps } from '@aws-amplify/ui-react';
import { withAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';

// CSS files
import './css/App.css'

// Image assets
import cropHealth from './assets/cropHealth.jpg'
import flightData from './assets/flightData.jpg'
import cropPicture1 from './assets/cropPicture1.jpg'
import androidLogo from './assets/android.webp'

// API functions
import api from './functions/APIRequests.ts';

//tools
import Carousel from './fancy_animations/carousel.tsx';
import MapInstance from './GoogleMapGen.tsx';
import { FlightDataObject } from './types/FlightDataObject.ts';
import { FlightObject } from './types/FlightObject.ts';
import { IntersectionObject } from './types/IntersectionObject.ts';
import { FieldObject } from './types/FieldObject.ts';
import { cloneTestFlight, cloneTestFlightDataEntry, cloneTestFieldDataEntry } from './functions/apiTestDataFunctions.ts';
import { useDataManager } from './pages/DataTransfer.tsx';
import FieldsShowAndSchedule from './FieldsShowAndSchedule.tsx';


export function App() {
  return (
    <div className='routing'>
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo/Brand - Updated to /homePage */}
          <Link to="/homePage" className="navbar-brand">
            <div className="navbar-logo"></div>
            <span className="navbar-brand-text">AI-IADSSCHHM</span>
          </Link>

          {/* Navigation Links - Unrolled and using NavLink */}
          <div className="navbar-links">
            <NavLink to="/homePage" className="navbar-link">Home</NavLink>
            <NavLink to="/flightPath" className="navbar-link">Flight Path</NavLink>
            <NavLink to="/cropHealth" className="navbar-link">Crop Health</NavLink>
            <NavLink to="/flightData" className="navbar-link">Flight Data</NavLink>
            <NavLink to="/cropPictures" className="navbar-link">Crop Pictures</NavLink>
            <NavLink to="/dataTransfer" className="navbar-link">Data Transfer</NavLink>
          </div>

          {/* User Account / Login - Updated to / */}
          <NavLink to="/" className="navbar-account">
            Login
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

export function HomePage() {
  return (
    <>
    <img src={androidLogo} className="androidLogo" alt="Android logo" />

    <h2>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h2>

    <h1> <strong>AI-IADSSCHHM Control Panel </strong></h1>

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

  return (
    <>
    <h1>Field and Flight information</h1>
    <MapInstance> 

    </MapInstance>
    </>
  );
}

export function CropHealth() {
  return (
    <>
    <h1>Crop Health Page</h1>
    </>
  );
}

export function FlightData() {
  const dataManager = useDataManager();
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

  const defaultFieldId = 1;
  const defaultFlightId = 1;
  const defaultFlightDataId = 1;
  const defaultIntersectionId = 1;

  const [selectedFieldId, setSelectedFieldId] = useState<string>(defaultFieldId.toString());
  const [selectedFlightId, setSelectedFlightId] = useState<string>(defaultFlightId.toString());
  const [selectedFlightDataId, setSelectedFlightDataId] = useState<string>(defaultFlightDataId.toString());
  const [selectedIntersectionId, setSelectedIntersectionId] = useState<string>(defaultIntersectionId.toString());

  const parsedFieldId = Number.parseInt(selectedFieldId, 10);
  const activeFieldId = Number.isNaN(parsedFieldId) ? defaultFieldId : parsedFieldId;

  const parsedFlightId = Number.parseInt(selectedFlightId, 10);
  const activeFlightId = Number.isNaN(parsedFlightId) ? defaultFlightId : parsedFlightId;
  const parsedFlightDataId = Number.parseInt(selectedFlightDataId, 10);
  const activeFlightDataId = Number.isNaN(parsedFlightDataId) ? defaultFlightDataId : parsedFlightDataId;
  const parsedIntersectionId = Number.parseInt(selectedIntersectionId, 10);
  const activeIntersectionId = Number.isNaN(parsedIntersectionId) ? defaultIntersectionId : parsedIntersectionId;

  return (
  <>
    <div>
       <FieldsShowAndSchedule />
    </div>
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
          const data = await api.GET_FieldById(activeFieldId);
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
          const imageUrl = await api.GET_FieldThumbnail(activeFieldId);
          setFieldThumbnailUrl(imageUrl);
          updateResponsePreview({ fieldId: activeFieldId, thumbnailUrl: imageUrl });
          console.log("GET Field Thumbnail Response:", imageUrl);
        } catch (err) {
          console.error("Error fetching field thumbnail:", err);
        }
      }}>GET Field Thumbnail by ID</button></p>

      <p><button onClick={async () => {
        try {
          const file = await getTestImageFile();
          await api.PUT_UpdateField({ ...fieldDataEntry, fieldId: activeFieldId }, file);
          console.log("PUT Update Field Response: success");

          const updatedField = await api.GET_FieldById(activeFieldId);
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
          await api.DELETE_Field(activeFieldId);
          console.log("DELETE Field Response: success");
          setFieldEntries((prev) => prev.filter((entry) => entry.fieldId !== activeFieldId));
          setFlightDataState(null);
          updateResponsePreview({ success: true, action: "DELETE_Field", fieldId: activeFieldId });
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
              <button onClick={() => {
                setFieldDataEntry(entry);
                setSelectedFieldId(entry.fieldId.toString());
              }}>Use This Field</button>
            </div>
          ))}
        </div>
      )}
    </div>

    <div className='flightData'>
      <h2>Flight {activeFlightId}</h2>
      <p>
        <label htmlFor="field-id-input">Select Field Number: </label>
        <input
          id="field-id-input"
          type="number"
          min={1}
          value={selectedFieldId}
          onChange={(event) => setSelectedFieldId(event.target.value)}
        />
      </p>
      <p>
        <label htmlFor="flight-id-input">Select Flight Number: </label>
        <input
          id="flight-id-input"
          type="number"
          min={1}
          value={selectedFlightId}
          onChange={(event) => setSelectedFlightId(event.target.value)}
        />
      </p>
      <p>
        <label htmlFor="flight-data-id-input">Select Flight Data ID: </label>
        <input
          id="flight-data-id-input"
          type="number"
          min={1}
          value={selectedFlightDataId}
          onChange={(event) => setSelectedFlightDataId(event.target.value)}
        />
      </p>
      <p>
        <label htmlFor="intersection-id-input">Select Intersection ID: </label>
        <input
          id="intersection-id-input"
          type="number"
          min={1}
          value={selectedIntersectionId}
          onChange={(event) => setSelectedIntersectionId(event.target.value)}
        />
      </p>
      <button onClick={ async () => { 
        try {
          const data = await api.GETRequest();
          setFlightDataState(data);
          updateResponsePreview(data);
        } catch (err) {
          console.error("Error fetching flight data:", err);
        }
      }}>List All Flights</button>

      <button onClick={ async () => { 
        try {
          setFlightDataState(await api.GET_FlightEntry(activeFlightId));
        } catch (err) {
          console.error("Error fetching flight " + activeFlightId + " flight data:", err);
        }
      }}>GET specific flights entry</button>

      <p><button onClick={async () => { 
        const flightId = activeFlightId

        try {
          const data = await api.GET_FlightDataEntry(flightId, activeFlightDataId);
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
          const data = await api.GET_FlightData(activeFlightId);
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
          const testFlightPayload = { ...cloneTestFlight(), fieldId: activeFieldId };
          const data = await api.POST_CreateNewFlight(activeFieldId, testFlightPayload);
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
          const data = await api.POST_CreateNewFlightData(activeFlightId, testFlightDataPayload);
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
          await api.PUT_UpdateScheduleFlight(activeFlightId, { ...newFlight, flightId: activeFlightId, fieldId: activeFieldId });
          console.log("PUT Update Schedule Flight Response: success");
          setFlightDataState(newFlight);
          updateResponsePreview(newFlight);
        } catch (err) {
          console.error("Error PUTting schedule flight:", err);
        }
      }}>PUT Update Scheduled Flight using test data</button></p>

      <p><button onClick={async () => { 
        try {
          await api.PUT_UpdateFlightDataEntry(activeFlightId, { ...flightDataEntry, flightId: activeFlightId, flightDataId: activeFlightDataId });
          console.log("PUT Update Flight Data Response: success");
          setFlightDataState(flightDataEntry);
          updateResponsePreview(flightDataEntry);
        } catch (err) {
          console.error("Error PUTting flight data:", err);
        }
      }}>PUT Flight Data using test data</button></p>

      <p><button onClick={async () => {
        const testIntersections = getTestIntersectionPayload(activeFlightDataId);

        try {
          const images = await Promise.all(
            testIntersections.map(async () => getTestImageFile())
          );
          const data = await api.POST_CreateNewIntersectionWithImages(
            activeFlightDataId,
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
          await api.DELETE_FlightData(activeFlightId, activeFlightDataId);
          setFlightDataState(null);
          updateResponsePreview({ success: true, action: "DELETE_FlightData", flightId: activeFlightId, flightDataId: activeFlightDataId });
          console.log("DELETE Flight Data Response: success");
        } catch (err) {
          console.error("Error deleting flight data:", err);
        }
      }}>DELETE Test Flight Data</button></p>

      <p><button onClick={async () => { 
        const flightIdToDelete = activeFlightId
        try {
          const data = await api.DELETE_Flight(flightIdToDelete);
          console.log("DELETE Flight Response:", data);
          updateResponsePreview({ success: true, action: "DELETE_Flight", flightId: flightIdToDelete });
        } catch (err) {
          console.error("Error deleting flight:", err);
        }
      }}>DELETE Test Flight</button></p>
      <br></br>
      <p>DRONE -&gt; FRONTEND HERE</p>
      <p><button onClick={async () => {
        const imageFiles: File[] = [];
        const intersectionLocations: IntersectionObject[] = [];
        try {
          const droneLogs = await dataManager.getLogs(activeFlightId);

          //iterate over all of the logs, and check if we have an image taken in that log. If so, find that image data, and add it to
          //the array of all image data for this flight (this will probably be too long, but can work for testing purposes).
          for (let i = 0; i < droneLogs.length; i++) {
            if (droneLogs[i].image_captured != undefined) {
              intersectionLocations.push({
                intersectionId: i,
                flightDataId: activeFlightDataId,
                timestamp: droneLogs[i].time.toString(),
                latitude: droneLogs[i].drone_status?.location.latitude!,
                longitude: droneLogs[i].drone_status?.location.longitude!,
                altitudeInMeters: droneLogs[i].drone_status?.location.altitude!
              });

              const imageBytes = await dataManager.imageBytesFor(activeFlightId, droneLogs[i].image_captured!.id);
              const imageByteArray = Uint8Array.from(imageBytes);
              const imageBlob = new Blob([imageByteArray], { type: 'image/jpeg' });
              const imagePath = dataManager.imagePathFor(activeFlightId, droneLogs[i].image_captured!.id);
              const originalFileName = imagePath.split(/[\\/]/).pop()!;
              const imageFile = new File([imageBlob], originalFileName, { type: 'image/jpg' });
              imageFiles.push(imageFile);
              
              await api.POST_CreateNewIntersectionWithImages(activeFlightDataId, intersectionLocations, imageFiles);
            }
          }
        } catch (err) {
          console.error("Error getting picture from drone:", err);
        }
      }}>upload flight images</button></p>
      <br></br>
      <p>FRONTEND -&gt; BACKEND HERE</p>
    </div>

    <div className='flightData'>
      <h2>Location Buttons</h2>
      <p><button onClick={async () => {
        const flightId = activeFlightId;
        const flightDataId = activeFlightDataId;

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
          const intersections = await api.GET_FlightDataIntersections(activeFlightDataId);
          setFlightDataEntry((prev) => ({ ...prev, intersections }));
          setFlightDataState(intersections);
          updateResponsePreview(intersections);
        } catch (err) {
          console.error("Error fetching flight data intersections by flightDataId:", err);
        }
      }}>GET Intersections by Flight Data ID</button></p>

      <p><button onClick={async () => {
        try {
          const imageUrl = await api.GET_IntersectionImage(activeIntersectionId, false);
          setIntersectionImageUrl(imageUrl);
          updateResponsePreview({ intersectionId: activeIntersectionId, processed: false, imageUrl });
          console.log("GET Raw Intersection Image Response:", imageUrl);
        } catch (err) {
          console.error("Error fetching raw intersection image:", err);
        }
      }}>GET Raw Intersection Image</button></p>

      <p><button onClick={async () => {
        try {
          const imageUrl = await api.GET_IntersectionImage(activeIntersectionId, true);
          setIntersectionImageUrl(imageUrl);
          updateResponsePreview({ intersectionId: activeIntersectionId, processed: true, imageUrl });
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
