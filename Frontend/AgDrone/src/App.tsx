import { Link, Outlet, RouterProvider, useLocation } from 'react-router';
import { router } from './routes';
import './css/App.css';

export function Root() {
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

  return ( // merge only nav bar so far
    <div className="w-full min-h-auto flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-50 w-full">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          {/* Logo/Brand */}
          <Link to="/" className="flex items-center gap-3 no-underline group">
            <div className="w-8 h-8 bg-green-600 rounded-md"></div>
            <span className="font-semibold text-gray-900 text-lg">AgriDrone</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-8">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`
                  no-underline transition-colors duration-150 text-sm font-medium
                  ${isActive(to)
                    ? 'text-green-600'
                    : 'text-gray-600 hover:text-gray-900'
                  }
                `}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* User Account */}
          <Link
            to="/login"
            className={`
              px-4 py-2 rounded-md no-underline transition-all duration-150 text-sm font-medium
              ${isActive('/login')
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }
            `}
          >
            Account
          </Link>
        </div>
      </nav>
      <Outlet />
    </div>
  );
}

function App() {
  return <RouterProvider router={router} />;
}

export default App;