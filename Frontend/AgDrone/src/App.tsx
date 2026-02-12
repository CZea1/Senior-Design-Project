import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import {signIn} from './functions/authentication.ts';

//CSS files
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

function App() {
  return (
    <div className='routing'>
          {/* Nav bar */}
          <nav>
            <Link to="/">Home</Link> |{" "}
            <Link to="/flightPath">Flight Path</Link> |{" "}
            <Link to="/cropHealth">Crop Health</Link> |{" "}
            <Link to="/flightData">Flight Data</Link> |{" "}
            <Link to="/cropPictures">Crop Pictures</Link> |{" "}
            <Link to="/dataTransfer">Data Transfer</Link>
            <br />
            <Link to="/login">Login</Link>
          </nav>
    </div>
  );
}

export default App;

export function HomePage() {
  return (
    <>
    <img src={androidLogo} className="androidLogo" alt="Android logo" />

    <h2>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h2>

    <h1> <strong>AgDrone Android Control Panel </strong></h1>

    <span className="frontPageDataContainer">
      <Link to="/flightPath">
       
        <img src="https://maps.googleapis.com/maps/api/staticmap?center=42.098475,-93.7352817&zoom=16&size=600x300&maptype=satellite&key=AIzaSyANr7MDydW8wWQI-uM_kqQqcW4J3jsjtRc"/>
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

export function Login() {
  let username: Buffer<ArrayBufferLike>;
  let password: Buffer<ArrayBufferLike>;

  const onSubmit = async () => {
    console.log(Electron.safeStorage.decryptString(username), Electron.safeStorage.decryptString(password));
    signIn(Electron.safeStorage.decryptString(username), Electron.safeStorage.decryptString(password));
  };

  return (
    <>
    <h1>Login page</h1>
    <form method="POST" onSubmit={onSubmit}>
      <div className="usernamePassword" style={{marginBottom: "4px"}}>
      <label>
        <input name="username/email" placeholder="Username/Email" onChange={e => (username = Electron.safeStorage.encryptString(e.target.value))} />
        <br></br>
        <input type="password" name="password" placeholder="Password" onChange={e => (password = Electron.safeStorage.encryptString(e.target.value))} />
        <br></br>
      </label>
      </div>

      <button type="submit">
        Submit
      </button>

    </form>
    </>
  );
}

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
  const [flightDataState, setFlightDataState] = useState<any>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    api.GETTestEntry()
      .then((data) => {
        if (mounted) setFlightDataState(data);
      })
      .catch((err) => {
        if (mounted) setError(String(err));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);
  return (
  <>
    <h1>Flight Data Page</h1>

    <div className='flightData'>
      <h2>Flight 1</h2>
      {loading && <p>Loading...</p>}
      {!loading && error && <p>Error: {error}</p>}
      {!loading && !error && flightDataState && <pre>{ JSON.stringify(flightDataState, null, 2) }</pre>}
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