// Changed Link to NavLink, removed useLocation
import { Link, NavLink } from 'react-router-dom';
import '@aws-amplify/ui-react/styles.css';
import { useEffect, useState } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';

// CSS files
import './css/App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  //Sync auth state so that we can hide the nav bar when unauthenticated, and show when authenticated
  //runs on app load and whenever the auth state changes (log in or sign out)
  useEffect(() => {
    //doing it this way looks weird, but async/await doesn't work without a function
    async function syncAuthState() {
      try {
        await getCurrentUser();
        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
      }
    }

    syncAuthState();

    //listen for auth events and update state accordingly
    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn') {
        setIsAuthenticated(true);
      }

      if (payload.event === 'signedOut') {
        setIsAuthenticated(false);
      }
    });

    //return the cleanup function
    return () => unsubscribe();
  }, []);

  //if unauthenticated, don't show nav bar
  if (!isAuthenticated) {
    return null;
  }
  
  return (
    <div className='routing'>
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-container">
          {/* Logo/Brand - Updated to /homePage */}
          <Link to="/home" className="navbar-brand">
            <div className="navbar-logo"></div>
            <span className="navbar-brand-text">AI-IADSSCHHM</span>
          </Link>

          {/* Navigation Links - Unrolled and using NavLink */}
          <div className="navbar-links">
            <NavLink to="/home" className="navbar-link">Home</NavLink>
            <NavLink to="/flightPath" className="navbar-link">Flight Path</NavLink>
            <NavLink to="/cropHealth" className="navbar-link">Crop Health</NavLink>
            <NavLink to="/APITesting" className="navbar-link">API Testing</NavLink>
            <NavLink to="/flightData" className="navbar-link">Flight Data</NavLink>
            <NavLink to="/cropPictures" className="navbar-link">Crop Pictures</NavLink>
            <NavLink to="/dataTransfer" className="navbar-link">Data Transfer</NavLink>
          </div>

          {/* User Account / Login - Updated to / */}
          <NavLink to="/account" className="navbar-account">
            Account
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

export default App;
