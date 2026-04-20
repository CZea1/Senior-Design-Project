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
import { FlightDataObject } from './types/FlightData.ts';
import { useDataManager } from './pages/DataTransfer.tsx';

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
    <MapInstance />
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
  const [flightDataState, setFlightDataState] = useState<FlightDataObject | FlightDataObject[] | FlightDataObject["flightData"] | FlightDataObject["locations"] | null>(null);
  const [selectedFlightId, setSelectedFlightId] = useState<string>('');
  const [selectedFlightDataId, setSelectedFlightDataId] = useState<string>('');
  const [selectedIntersectionId, setSelectedIntersectionId] = useState<string>('');
  const defaultFlightId = 141;
  const defaultFlightDataId = 8;
  const defaultIntersectionId = 1;

  let newFlight: FlightDataObject = {
      flightId: 141,
      flightDateAndTime: new Date().toISOString(),
      flightData: {
          flightDataId: 8,
          startBattery: 0,
          endBattery: 0,
          flightStartTime: "00:00:43.880",
          flightEndTime: "00:00:43.880"
      },
      locations: [{
        locationId: 4,
        latitude: 40.7128,
        longitude: -74.0060,
        altitudeInMeters: 100,
        timestamp: "00:00:43.880",
      }]
    }

  const parsedFlightId = Number.parseInt(selectedFlightId, 10);
  const activeFlightId = Number.isNaN(parsedFlightId) ? defaultFlightId : parsedFlightId;
  const parsedFlightDataId = Number.parseInt(selectedFlightDataId, 10);
  const activeFlightDataId = Number.isNaN(parsedFlightDataId) ? defaultFlightDataId : parsedFlightDataId;
  const parsedIntersectionId = Number.parseInt(selectedIntersectionId, 10);
  const activeIntersectionId = Number.isNaN(parsedIntersectionId) ? defaultIntersectionId : parsedIntersectionId;

  return (
  <>
    <h1>Flight Data Page</h1>

    <div className='flightData'>
      <h2>Flight {activeFlightId}</h2>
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
          setFlightDataState(await api.GETRequest());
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
        const flightDataId = activeFlightDataId

        try {
          setFlightDataState(await api.GET_FlightDataEntry(flightId, flightDataId));
        } catch (err) {
          console.error("Error fetching flight data entry:", err);
        }
      }}>GET Flight Data</button></p>

      <p><button onClick={async () => {
        const flightId = activeFlightId
        const flightDataId = activeFlightDataId
        const locationId = activeIntersectionId

        try {
          setFlightDataState(await api.GET_FlightLocationData(flightId, flightDataId, locationId));
        } catch (err) {
          console.error("Error fetching flight location data:", err);
        }
      }}>GET Location Data</button></p>


      <p> {
        JSON.stringify(flightDataState).replace("},{", "},\n{").replace("[", "\n[")
      }
      </p>
    </div>

    <div className='flightData'>
      <h2>Create A Test Flight</h2>
      <button onClick={async () => { 
        try {
          const data = await api.POST_CreateNewFlight(newFlight.flightDateAndTime);
          console.log("POST New Flight Response:", data);
          setSelectedFlightId(String(data.flightId));
          console.log("New Flight ID:", data.flightId);
        } catch (err) {
          console.error("Error POSTing new flight:", err);
        }
      }}>POST New Flight using internal test data</button>

      <p><button onClick={async () => { 
        try {
          const data = await api.POST_CreateNewFlightData(activeFlightId, newFlight.flightData);
          console.log("POST New Flight Data Response:", data);
        } catch (err) {
          console.error("Error POSTing new flight data:", err);
        }
      }}>POST New Flight Data using internal test data</button></p>

      <p><button onClick={async () => {
        try {
          await api.PUT_UpdateScheduleFlight(activeFlightId, newFlight);
          console.log("PUT Update Schedule Flight Response: success");
        } catch (err) {
          console.error("Error PUTting schedule flight:", err);
        }
      }}>PUT Update Scheduled Flight using test data</button></p>

      <p><button onClick={async () => { 
        try {
          await api.PUT_UpdateFlightDataEntry(activeFlightId, newFlight.flightData);
          console.log("PUT Update Flight Data Response: success");
        } catch (err) {
          console.error("Error PUTting flight data:", err);
        }
      }}>PUT Flight Data using test data</button></p>

      <p><button onClick={async () => { 
        try {
          const data = await api.POST_CreateNewLocationData(activeFlightId, activeFlightDataId, newFlight.locations);
          console.log("POST New Location Data Response:", data);
        } catch (err) {
          console.error("Error POSTing new location data:", err);
        }
      }}>POST New Location Data using test data</button></p>

      <p><button onClick={async () => { 
        const flightIdToDelete = activeFlightId
        try {
          const data = await api.DELETE_Flight(flightIdToDelete);
          console.log("DELETE Flight Response:", data);
        } catch (err) {
          console.error("Error deleting flight:", err);
        }
      }}>DELETE Test Flight</button></p>
      <br></br>
      <p>DRONE -&gt; FRONTEND HERE</p>
      <p><button onClick={async () => {
        const dataManager = useDataManager();
        const imagePaths = [];
        const intersectionLocations = [];
        try {
          const droneLogs = await dataManager.getLogs(activeFlightId);

          //iterate over all of the logs, and check if we have an image taken in that log. If so, find that image data, and add it to
          //the array of all image data for this flight (this will probably be too long, but can work for testing purposes).
          for (let i = 0; i < droneLogs.length; i++) {
            if (droneLogs[i].image_captured != undefined) {
              intersectionLocations.push({
                intersectionId: i,
                flightDataId: activeFlightDataId,
                timestamp: droneLogs[i].time,
                latitude: droneLogs[i].drone_status?.location.latitude!,
                longitude: droneLogs[i].drone_status?.location.longitude!,
                altitudeInMeters: droneLogs[i].drone_status?.location.altitude,
                originalImagePath: dataManager.imagePathFor(activeFlightId, droneLogs[i].image_captured!.id),
                isProcessed: false,
              });

              imagePaths.push(dataManager.imageBytesFor(activeFlightId, droneLogs[i].image_captured!.id));
              await POST_CreateNewIntersectionWithImages(activeFlightDataId, intersectionLocations, imagePaths)
            }
          }
        } catch (err) {
          console.error("Error getting picture from drone:", err);
        }
      }}>upload flight images</button></p>
      <br></br>
      <p>FRONTEND -&gt; BACKEND HERE</p>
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
