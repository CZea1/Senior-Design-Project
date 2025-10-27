import { FormEvent, useState } from 'react'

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

    <div className="frontPageDataContainer">
      {/* TODO: Correct this to the right page link when made */}
      <Link to="/login">
        <FrontPageData onClick={() => {}}>
          <img src={flightPath} className="flightPath" alt="Flight Path" />
        </FrontPageData>
      </Link>

      <Link to="/login">
        {/* TODO: Correct this to the right page link when made */}
        <FrontPageData onClick={() => {}}>
          <img src={flightPath} className="cropHealth" alt="Crop Health Warnings" />
        </FrontPageData>
      </Link>
    </div>

    <div className="frontPageDataContainer2">
      <Link to="/login">
        {/* TODO: Correct this to the right page link when made */}
        <FrontPageData onClick={() => {}}>
          <img src={flightPath} className="somethingElse" alt="SOMETHING HERE" />
        </FrontPageData>
      </Link>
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