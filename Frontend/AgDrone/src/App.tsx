import { FormEvent, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

//CSS files
import './css/App.css'

//custom HTML types
import Button from './Button'

// Image assets
//import flightPath from './assets/flightPath.jpg'
import cropHealth from './assets/cropHealth.jpg'
import flightData from './assets/flightData.jpg'
import cropPicture1 from './assets/cropPicture1.jpg'
import androidLogo from './assets/android.webp'

// API functions
import api from './functions/APIRequests.ts';

import MapView from "./MapView.tsx";

function App() {
  return (
    <div className='routing'>
    <BrowserRouter> {
    <>
    {/* Nav bar */}
    <nav>
      <Link to="/">Home</Link> |{" "}
      <Link to="/login">Login</Link> |{" "}
      <Link to="/flightPath">Flight Path</Link> |{" "}
      <Link to="/cropHealth">Crop Health</Link> |{" "}
      <Link to="/flightData">Flight Data</Link> |{" "}
      <Link to="/cropPictures">Crop Pictures</Link>
    </nav>

    {/* Nav routes */}
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/flightPath" element={<FlightPath />} />
      <Route path="/cropHealth" element={<CropHealth />} />
      <Route path="/flightData" element={<FlightData />} />
      <Route path="/cropPictures" element={<CropPictures />} />
    </Routes>
    </>
    } </BrowserRouter>
    </div>
  );
}

export default App;

function HomePage() {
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

function Login() {
  return (
    <>
    <h1>Login page</h1>
    <form method="POST" onSubmit={submitUsernamePassword}>
      <div className="usernamePassword" style={{marginBottom: "4px"}}>
      <label>
        <input name="username" placeholder="Username" />
        <br></br>
        <input type="password" name="password" placeholder="Password" />
        <br></br>
      </label>
      </div>

      <Button size="medium" onClick={() => {}}>
        Submit
      </Button>

    </form>
    </>
  );

  function submitUsernamePassword(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
  }
}

function FlightPath() {
  return (
    <>
    <h1>Flight Path Page, Google Maps implementation here?</h1>
    <MapView />
    </>
  );
}

function CropHealth() {
  return (
    <>
    <h1>Crop Health Page</h1>
    </>
  );
}

function FlightData() {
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
      {!loading && !error && flightDataState && <p>{ flightDataState }</p>}
    </div>
    </>
  );
}

function CropPictures() {
  return (
    <>
    <h1>Crop Pictures Page</h1>
    </>
  );
}