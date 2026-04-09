import {  useState } from 'react'
import { useLocation } from 'react-router';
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
import { FlightDataObject } from './types/FlightData.ts';
export function App() {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const navLinks = [
    { to: '/', label: 'Dashboard' },
    { to: '/flightPath', label: 'Flight Path' },
    { to: '/cropHealth', label: 'Crop Health' },
    { to: '/flightData', label: 'Flight Data' },
    { to: '/cropPictures', label: 'Pictures' },
  ] as const;

  return (
    <div className='routing'>
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo/Brand */}
          <Link to="/" className="navbar-brand">
            <div className="navbar-logo"></div>
            <span className="navbar-brand-text">AgriDrone</span>
          </Link>

          {/* Navigation Links */}
          <div className="navbar-links">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`navbar-link ${isActive(to) ? 'navbar-link-active' : ''}`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* User Account */}
          <Link
            to="/login"
            className={`navbar-account ${isActive('/login') ? 'navbar-account-active' : ''}`}
          >
            Account
          </Link>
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

  return (
  <>
    <h1>Flight Data Page</h1>

    <div className='flightData'>
      <h2>Flight 1</h2>
      <button onClick={ async () => { 
        try {
          setFlightDataState(await api.GETRequest());
        } catch (err) {
          console.error("Error fetching flight data:", err);
        }
      }}>List All Flights</button>

      <button onClick={ async () => { 
        try {
          setFlightDataState(await api.GET_FlightEntry(newFlight.flightId));
        } catch (err) {
          console.error("Error fetching flight " + newFlight.flightId + " flight data:", err);
        }
      }}>GET specific flights entry</button>

      <p><button onClick={async () => { 
        const flightId = newFlight.flightId
        const flightDataId = newFlight.flightData.flightDataId

        try {
          setFlightDataState(await api.GET_FlightDataEntry(flightId, flightDataId));
        } catch (err) {
          console.error("Error fetching flight data entry:", err);
        }
      }}>GET Flight Data</button></p>

      <p><button onClick={async () => {
        const flightId = newFlight.flightId
        const flightDataId = newFlight.flightData.flightDataId
        const locationId = newFlight.locations[0].locationId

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
          newFlight.flightId = data.flightId
          console.log("New Flight ID:", newFlight.flightId);
        } catch (err) {
          console.error("Error POSTing new flight:", err);
        }
      }}>POST New Flight using internal test data</button>

      <p><button onClick={async () => { 
        try {
          const data = await api.POST_CreateNewFlightData(newFlight.flightId, newFlight.flightData);
          console.log("POST New Flight Data Response:", data);
        } catch (err) {
          console.error("Error POSTing new flight data:", err);
        }
      }}>POST New Flight Data using internal test data</button></p>

      <p><button onClick={async () => {
        try {
          await api.PUT_UpdateScheduleFlight(newFlight.flightId, newFlight);
          console.log("PUT Update Schedule Flight Response: success");
        } catch (err) {
          console.error("Error PUTting schedule flight:", err);
        }
      }}>PUT Update Scheduled Flight using test data</button></p>

      <p><button onClick={async () => { 
        try {
          await api.PUT_UpdateFlightDataEntry(newFlight.flightId, newFlight.flightData);
          console.log("PUT Update Flight Data Response: success");
        } catch (err) {
          console.error("Error PUTting flight data:", err);
        }
      }}>PUT Flight Data using test data</button></p>

      <p><button onClick={async () => { 
        try {
          const data = await api.POST_CreateNewLocationData(newFlight.flightId, newFlight.flightData.flightDataId, newFlight.locations);
          console.log("POST New Location Data Response:", data);
        } catch (err) {
          console.error("Error POSTing new location data:", err);
        }
      }}>POST New Location Data using test data</button></p>

      <p><button onClick={async () => { 
        let flightIdToDelete = 141
        try {
          const data = await api.DELETE_Flight(flightIdToDelete);
          console.log("DELETE Flight Response:", data);
        } catch (err) {
          console.error("Error deleting flight:", err);
        }
      }}>DELETE Test Flight</button></p>
      <p></p>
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
