import React from 'react'
import ReactDOM from 'react-dom/client'
import App, { HomePage, Login, FlightPath, CropHealth, FlightData, CropPictures } from './App.tsx'
import './css/index.css'
import './functions/displaySizeVars'
import { BrowserRouter, Route, Routes } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
      <BrowserRouter>
        <App />
        {/* Nav routes */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/flightPath" element={<FlightPath />} />
          <Route path="/cropHealth" element={<CropHealth />} />
          <Route path="/flightData" element={<FlightData />} />
          <Route path="/cropPictures" element={<CropPictures />} />
        </Routes>
      </BrowserRouter>
  </React.StrictMode>
)

// Use contextBridge
window.ipcRenderer.on('main-process-message', (_event, message) => {
  console.log(message)
})