// src/MapView.tsx
import React from "react";
import { GoogleMap, LoadScriptNext, Marker } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "500px", // adjust height as needed
};

const center = {
  lat: 42.098475,
  lng: -93.7352817,
};

// Cast the imported components to a compatible React component type so they can be used in JSX
const GoogleMapWrapper = GoogleMap as unknown as React.ComponentType<any>;
const LoadScriptNextWrapper = LoadScriptNext as unknown as React.ComponentType<any>;
const MarkerWrapper = Marker as unknown as React.ComponentType<any>;

const MapView: React.FC = () => {
  return (
    <LoadScriptNextWrapper googleMapsApiKey="AIzaSyANr7MDydW8wWQI-uM_kqQqcW4J3jsjtRc">
      <GoogleMapWrapper
        mapContainerStyle={containerStyle}
        center={center}
        zoom={16}
        mapTypeId="satellite" // matches your static map
      >
        <MarkerWrapper position={center} title="Drone Launch Site" />
      </GoogleMapWrapper>
    </LoadScriptNextWrapper>
  );
};

export default React.memo(MapView);