import { createBrowserRouter } from "react-router";
import { Root } from "./App";
import { Dashboard } from "./pages/Dashboard";
import { LoginPage } from "./pages/LoginPage";
import { FlightPathPage } from "./pages/FlightPathPage";
import { CropHealthPage } from "./pages/CropHealthPage";
import { FlightDataPage } from "./pages/FlightDataPage";
import { CropPicturesPage } from "./pages/CropPicturesPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: "login", Component: LoginPage },
      { path: "flightPath", Component: FlightPathPage },
      { path: "cropHealth", Component: CropHealthPage },
      { path: "flightData", Component: FlightDataPage },
      { path: "cropPictures", Component: CropPicturesPage },
    ],
  },
]);
