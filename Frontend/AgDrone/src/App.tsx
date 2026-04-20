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
