import { Link, Outlet, RouterProvider } from 'react-router';
import { router } from './routes';
import "./css/app.css";

function App() {
  return <RouterProvider router={router} />;
}

export default App;

export function Root() {
  return (
    <div className="w-full min-h-auto flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-gray-100 px-8 py-4 border-b border-gray-300 sticky top-0 z-50 w-full">
        <Link to="/" className="mx-2 no-underline text-gray-700 font-medium hover:text-green-600">Home</Link> |{" "}
        <Link to="/flightPath" className="mx-2 no-underline text-gray-700 font-medium hover:text-green-600">Flight Path</Link> |{" "}
        <Link to="/cropHealth" className="mx-2 no-underline text-gray-700 font-medium hover:text-green-600">Crop Health</Link> |{" "}
        <Link to="/flightData" className="mx-2 no-underline text-gray-700 font-medium hover:text-green-600">Flight Data</Link> |{" "}
        <Link to="/cropPictures" className="mx-2 no-underline text-gray-700 font-medium hover:text-green-600">Crop Pictures</Link>
        <br />
        <Link to="/login" className="mx-2 no-underline text-gray-700 font-medium hover:text-green-600">Login</Link>
      </nav>
      <Outlet />
    </div>
  );
}
