import { useState } from 'react'

//Webpage routing
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

//CSS files
import './css/App.css'

//custom HTML types
import Button from './Button'
import FrontPageData from './FrontPageData'

// Image assets
import flightPath from './assets/flightPath.jpg'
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
      <Link to="/login">Login</Link>
    </nav>

    {/* Nav routes */}
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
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

    <div /*class=image style="background-image: url({flightPath});"> */>
      <FrontPageData onClick={() => {}}>
        <img src={flightPath} className="flightPath" alt="Flight Path" />
      </FrontPageData>
    </div>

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
      <h1>Login Page</h1>
    </>
  );
}