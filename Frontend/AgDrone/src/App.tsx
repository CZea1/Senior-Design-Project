import React, {FormEvent, useState} from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';


//CSS files
import './css/App.css'

//custom HTML types
import Button from './Button'
import FrontPageData from './frontPageData'

// Image assets
import flightPath from './assets/flightPath.jpg'
import cropHealth from './assets/cropHealth.jpg'
import flightData from './assets/flightData.jpg'
import cropPicture1 from './assets/cropPicture1.jpg'
import androidLogo from './assets/android.webp'
import reactLogo from './assets/react.svg'
import viteLogo from '/electron-vite.animate.svg'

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
  const [count, setCount] = useState(0)

  return (
    <>
    <img src={androidLogo} className="androidLogo" alt="Android logo" />

    <h1>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h1>

    <h2>AgDrone Android Control Panel</h2>

    <a href="https://electron-vite.github.io" target="_blank">
      <img src={viteLogo} className="logo" alt="Vite logo" />
    </a>
    <a href="https://react.dev" target="_blank">
      <img src={reactLogo} className="logo react" alt="React logo" />
    </a>

    <h3>Vite + React</h3>

    <span className="frontPageDataContainer">
      <Link to="/flightPath">
        <img src={flightPath} className="flightPath" alt="Flight Path" />
      </Link>

      <Link to="/cropHealth">
        <img src={cropHealth} className="cropHealth" alt="Crop Health Warnings" />
      </Link>
    </span>

    <span className="frontPageDataContainer2">
      <Link to="/cropPictures">
        <img style={{ width: 400, height: 400 }} src={cropPicture1} className="cropPicture" alt="Crop Pictures" />
      </Link>

      <Link to="/flightData">
        <img src={flightData} className="flightData" alt="Flight Data" />
      </Link>
    </span>

    <div className="card">
    <Button size="large" onClick={() => setCount((count) => count + 1)}>
      count is {count}
    </Button>
    <p>
      Edit <code>src/HomePage.tsx</code> and save to test HMR
    </p>
    </div>
      
    <p className="read-the-docs">
      Click on the Vite and React logos to learn more
    </p>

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
    <h1>Flight Path Page</h1>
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
  return (
    <>
    <h1>Flight Data Page</h1>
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