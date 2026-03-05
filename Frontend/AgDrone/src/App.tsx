import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router';
import {signIn} from './functions/authentication.ts';

//CSS files
import './css/App.css'

// Image assets
import flightPath from './assets/flightPath.jpg'
import cropHealth from './assets/cropHealth.jpg'
import flightData from './assets/flightData.jpg'
import cropPicture1 from './assets/cropPicture1.jpg'
import androidLogo from './assets/android.webp'

// API functions
import api from './functions/APIRequests.ts';
import Carousel from './fancy_animations/carousel.tsx';

function App() {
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

export default App;

export function HomePage() {
  return (
    <>
    <img src={androidLogo} className="androidLogo" alt="Android logo" />

    <h2>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h2>

    <h1> <strong>AgDrone Control Panel </strong></h1>

    <span className="frontPageDataContainer">
      <Link to="/flightPath">
        <img src={flightPath} className="flightPath" alt="Flight Path" />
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
    <h1>Flight Path Page</h1>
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
