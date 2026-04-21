import React from 'react'
import ReactDOM from 'react-dom/client'
import { Amplify } from 'aws-amplify'
import { AuthProvider } from "react-oidc-context";
import App from './App.tsx'
import BlankPage from './pages/BlankPage.tsx';
import { DataTransfer, DataManagerProvider } from './pages/DataTransfer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { FlightPath } from './pages/FlightPath.tsx';
import { CropHealth } from './pages/CropHealth.tsx';
import { FlightData } from './pages/FlightData.tsx';
import { APITesting } from './pages/temp_APITesting.tsx';
import { CropPictures } from './pages/CropPictures.tsx';
import Login from './pages/LogIn.tsx';
import './css/index.css'


import './functions/displaySizeVars'

// page routing
import { BrowserRouter, Route, Routes } from 'react-router-dom';

//AWS Amplify
import { sessionStorage } from 'aws-amplify/utils';
import { cognitoUserPoolsTokenProvider } from 'aws-amplify/auth/cognito';

Amplify.configure({
  Auth: {
    Cognito: {
      //  Amazon Cognito User Pool ID
      userPoolId: 'us-east-2_TXL9A3S9b',
      // OPTIONAL - Amazon Cognito Web Client ID (26-char alphanumeric string)
      userPoolClientId: '3qk5sbuh97v9ok8429uqc52o58',
      // REQUIRED only for Federated Authentication - Amazon Cognito Identity Pool ID
      identityPoolId: 'us-east-2:cb2e69e5-bbda-4461-a86d-38011b83822f',
      // OPTIONAL - Set to true to use your identity pool's unauthenticated role when user is not logged in
      allowGuestAccess: true,
      // OPTIONAL - This is used when autoSignIn is enabled for Auth.signUp
      // 'code' is used for Auth.confirmSignUp, 'link' is used for email link verification
      signUpVerificationMethod: 'code', // 'code' | 'link'
      
      //defines what fields the users use to signup and login with. By default it shows whatever field is first as the login field.
      loginWith: {
      username: true,
      email: true,
      }
    }
  }
});

// You can get the current config object
const currentConfig = Amplify.getConfig();

//set token storage to local storage
cognitoUserPoolsTokenProvider.setKeyValueStorage(sessionStorage);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
      <AuthProvider {...currentConfig}>
      <BrowserRouter>
      <DataManagerProvider>
        <App />
        {/* Nav routes */}
        <Routes>
          <Route path="/" element={<BlankPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/account" element={<Login />} />
          <Route path="/flightPath" element={<FlightPath />} />
          <Route path="/cropHealth" element={<CropHealth />} />
          <Route path="/APITesting" element={<APITesting />} />
          <Route path="/flightData" element={<FlightData />} />
          <Route path="/cropPictures" element={<CropPictures />} />
          <Route path="/dataTransfer" element={<DataTransfer />} />
        </Routes>
      </DataManagerProvider>
      </BrowserRouter>
      </AuthProvider>
  </React.StrictMode>
)

// Use contextBridge
window.ipcRenderer.on('main-process-message', (_event, message) => {
  console.log(message)
})