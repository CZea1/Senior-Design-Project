// Image assets
import cropHealth from '../assets/cropHealth.jpg'
import flightData from '../assets/flightData.jpg'
import flightPath from '../assets/flightPath.jpg'
import cropPicture1 from '../assets/cropPicture1.jpg'

import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <>
    <h1> <strong>AgDrone Control Panel </strong></h1>

    <span className="frontPageDataContainer">
      <Link to="/flightPath">
        <img src={flightPath} className="homePageImage" alt="Flight Path" />
      </Link>

      <Link to="/cropHealth">
        <img src={cropHealth} className="homePageImage" alt="Crop Health Warnings" />
      </Link>
    </span>

    <span className="frontPageDataContainer">
      <Link to="/cropPictures">
        <img src={cropPicture1} className="homePageImage" alt="Crop Pictures" />
      </Link>

      <Link to="/flightData">
        <img src={flightData} className="homePageImage" alt="Flight Data" />
      </Link>
    </span>

    <div style={{marginBottom: "40px"}}></div>
    </>
  );
}