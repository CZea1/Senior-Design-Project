import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/electron-vite.animate.svg'
import androidLogo from './assets/android.webp'
import './css/App.css'
import Button from './Button'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <a href="https://www.android.com/" target="_blank">
      <img src={androidLogo} className="androidLogo" alt="Android logo" />
    </a>
    <div>
      <h1>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h1>
    </div>
    <div>
      <h2>AgDrone Android Control Panel</h2>
    </div>
      <div>
        <a href="https://electron-vite.github.io" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h3>Vite + React</h3>
      <div>
        <Button size="small" onClick={() => {}}>
          START
        </Button>
      </div>
       <div className="card">
        <Button size="large" onClick={() => setCount((count) => count + 1)}>
          {/* count is {count} */}
          START
        </Button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p> 
    </>
  )
}

export default App
