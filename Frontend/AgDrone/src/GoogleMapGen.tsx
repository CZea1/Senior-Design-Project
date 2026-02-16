import React, { useCallback, useState, useMemo, useRef } from "react";
import { GoogleMap, LoadScriptNext, Marker } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "500px",
};

const defaultCenter = {
  lat: 42.098475,
  lng: -93.7352817,
};

type Coordinate = {
  lat: number;
  lng: number;
};

const MapInstance: React.FC = () => {
  //These go in the rough order of the steps of the process.
  //Address input state
  const [showAddressModal, setShowAddressModal] = useState(true);
  const [address, setAddress] = useState("");
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [loading, setLoading] = useState(false);
  const [addressError, setAddressError] = useState(false);

  //Drawing state
  const [drawnPolygon, setDrawnPolygon] = useState<google.maps.Polygon | null>(null);
  const [polygonCoordinates, setPolygonCoordinates] = useState<Coordinate[]>([]);
  const [showGrid, setShowGrid] = useState(false);

  //Polygon confirmation
  const [showPolygonConfirmation, setShowPolygonConfirmation] = useState(false);
  const [tempPolygon, setTempPolygon] = useState<google.maps.Polygon | null>(null);
  const [tempCoordinates, setTempCoordinates] = useState<Coordinate[]>([]);

  //Grid state and generation
  const [gridLines, setGridLines] = useState<google.maps.Polyline[]>([]);

  const drawingManagerRef = useRef<google.maps.drawing.DrawingManager | null>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  //Address geocoding function
  const handleAddressSubmit = async () => {
    if(!address.trim()) return;
    setLoading(true);
    setAddressError(false);
    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: address }, (results, status) => {
        if (status === 'OK' && results != null) {
          console.log("Geocoding results:", results);
          const location = results[0].geometry.location;
          const newCenter = {
            lat: location.lat(),
            lng: location.lng()
          };
          setMapCenter(newCenter);
          setShowAddressModal(false);
          setAddressError(false);
          console.log("Geocoded successfully", address, newCenter);
        } else {
          console.error('Geocode was not successful for the following reason: ' + status);
          console.log("Geocoding results:", results);
          setAddressError(true);
        }
        setLoading(false);
      }); 
    } catch (error) {
      console.error("Error during geocoding:", error);
      setAddressError(true);
      setLoading(false);
    }
  };

  // check to ask if user entered/got shown correct address on Google Maps
  const handleAddressChange = () => {
    //reset variables
    if(drawingManagerRef.current) {
        drawingManagerRef.current.setMap(null);
        drawingManagerRef.current = null;
    }
    setAddress("");

    if (drawnPolygon) {
        drawnPolygon.setMap(null);
    }
    if (tempPolygon) {
        tempPolygon.setMap(null);
    }

    //still resetting
    setDrawnPolygon(null);
    setPolygonCoordinates([]);
    setTempPolygon(null);
    setTempCoordinates([]);
    setShowPolygonConfirmation(false);

    setShowGrid(false);
    gridLines.forEach(line => line.setMap(null));
    setGridLines([]);

    setMapCenter(defaultCenter);
    mapInstanceRef.current = null;

    setShowAddressModal(true);

    console.log('Returning to address input');
  };

  //grid generation functions (from MapView)
  const getFieldBounds = (edges: Coordinate[]): google.maps.LatLngBounds => {
    const bounds = new window.google.maps.LatLngBounds();
    edges.forEach(edge => {
      bounds.extend(new window.google.maps.LatLng(edge.lat, edge.lng));
    });
    return bounds;
  };

  const generateAndClipGrid = (mapInstance: google.maps.Map, fieldPolygon: google.maps.Polygon, edges: Coordinate[]) => {
    const bounds = getFieldBounds(edges);
    const gridLines: google.maps.Polyline[] = [];
    const gridSpacingMeters = 50;

    const spherical = window.google.maps.geometry.spherical;
    const poly = window.google.maps.geometry.poly;

    const clipAndDrawLine = (path: google.maps.LatLng[]) => {
      let currentPath: google.maps.LatLng[] = [];
      let drawing = false;

      for (let i = 0; i < path.length - 1; i++) {
        const start = path[i];
        const end = path[i + 1];

        const segmentLength = spherical.computeDistanceBetween(start, end);
        const numSubSegments = Math.ceil(segmentLength / 5);
        const subPath = [];
        for (let j = 0; j <= numSubSegments; j++) {
          subPath.push(spherical.interpolate(start, end, j / numSubSegments));
        }

        for (let j = 0; j < subPath.length; j++) {
          const point = subPath[j];
          const isInside = poly.containsLocation(point, fieldPolygon);

          if (isInside && !drawing) {
            currentPath = [point];
            drawing = true;
          } else if (isInside && drawing) {
            currentPath.push(point);
          } else if (!isInside && drawing) {
            currentPath.push(point);
            gridLines.push(new window.google.maps.Polyline({
              path: currentPath,
              strokeColor: '#00FF00',
              strokeWeight: 1,
              map: mapInstance,
            }));
            drawing = false;
            currentPath = [];
          }
        }
      }
      if (drawing && currentPath.length > 0) {
        gridLines.push(new window.google.maps.Polyline({
          path: currentPath,
          strokeColor: '#00FF00',
          strokeWeight: 1,
          map: mapInstance,
        }));
      }
    };

    //vertical lines
    let lng = bounds.getSouthWest().lng();
    let lineCount = 0;
    while (lng < bounds.getNorthEast().lng() && lineCount < 100) {
      const path = [
        new window.google.maps.LatLng(bounds.getNorthEast().lat(), lng),
        new window.google.maps.LatLng(bounds.getSouthWest().lat(), lng),
      ];
      clipAndDrawLine(path);
      lng = spherical.computeOffset(
        new window.google.maps.LatLng(bounds.getCenter().lat(), lng),
        gridSpacingMeters,
        90
      ).lng();
      lineCount++;
    }

    //horizontal lines
    let lat = bounds.getSouthWest().lat();
    lineCount = 0;
    while (lat < bounds.getNorthEast().lat() && lineCount < 100) {
      const path = [
        new window.google.maps.LatLng(lat, bounds.getNorthEast().lng()),
        new window.google.maps.LatLng(lat, bounds.getSouthWest().lng()),
      ];
      clipAndDrawLine(path);
      lat = spherical.computeOffset(
        new window.google.maps.LatLng(lat, bounds.getCenter().lng()),
        gridSpacingMeters,
        0
      ).lat();
      lineCount++;
    }

    return gridLines;
  };

  //Generate grid button handler
  const handleGenerateGrid = () => {
    if (drawnPolygon && mapInstanceRef.current && polygonCoordinates.length > 0) {
      // Clear existing grid lines
      gridLines.forEach(line => line.setMap(null));
      
      // Generate new grid
      const newGridLines = generateAndClipGrid(mapInstanceRef.current, drawnPolygon, polygonCoordinates);
      setGridLines(newGridLines);
      setShowGrid(true);
      
      console.log('Grid generated with', newGridLines.length, 'lines');
    }
  };
  //This is for when a polygon is confirmed by the user
  const handlePolygonConfirmation = () => {
    //should always be true but just in case
    if (tempPolygon && tempCoordinates.length > 0) {
        //remove previous polygon if exists
        if(drawnPolygon) {
            drawnPolygon.setMap(null);
        }

        //set new polygon
        setDrawnPolygon(tempPolygon);
        setPolygonCoordinates(tempCoordinates);

        //clear temp states
        setTempPolygon(null);
        setTempCoordinates([]);
        
        //remove modal
        setShowPolygonConfirmation(false);

        //reset grid state MIGHT REMOVE OR CHANGE THIS
        setShowGrid(false);
        gridLines.forEach(line => line.setMap(null));
        setGridLines([]);

        console.log('Polygon confirmed:', tempCoordinates);
    }
  };

  //Another function to handle if a polygon isn't accepted
  const handlePolygonRejection = () => {
    if(tempPolygon) {
        //remove temp polygon from the map
        tempPolygon.setMap(null);

        //clear temp states
        setTempPolygon(null);
        setTempCoordinates([]);

        //remove modal
        setShowPolygonConfirmation(false);

        console.log('Polygon rejected');
    }
  };

  //map load callback with drawing manager
  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    if(drawingManagerRef.current) {
      return;
    }
    
    mapInstanceRef.current = mapInstance;
    
    const drawingManager = new window.google.maps.drawing.DrawingManager({
      drawingMode: window.google.maps.drawing.OverlayType.POLYGON,
      drawingControl: true,
      drawingControlOptions: {
        position: window.google.maps.ControlPosition.TOP_RIGHT,
        drawingModes: [
          window.google.maps.drawing.OverlayType.POLYGON,
        ],
      },
      polygonOptions: {
        fillColor: '#0000FF',
        fillOpacity: 0.35,
        strokeColor: '#FF0000',
        strokeOpacity: 0.8,
        strokeWeight: 2,
        clickable: false,
        editable: true,
        zIndex: 1,
      },
    });

    drawingManager.setMap(mapInstance);
    drawingManagerRef.current = drawingManager;

    //Handle polygon completion
    drawingManager.addListener('overlaycomplete', (event: any) => {
      console.log('Shape drawn:', event.type, event.overlay);
      
      if (event.type === 'polygon') {
        // Remove previous polygon if it exists
        if (drawnPolygon) {
          drawnPolygon.setMap(null);
        }
        
        const polygon = event.overlay as google.maps.Polygon;
        const path = polygon.getPath();
        const coordinates = path.getArray().map(point => ({
          lat: point.lat(),
          lng: point.lng()
        }));
        

        //this is temp polygon logic
        setTempPolygon(polygon);
        setTempCoordinates(coordinates);
        setShowPolygonConfirmation(true);
        
        console.log('Polygon created:', coordinates);
      }
    });
  }, []);

  const libraries: ("drawing" | "geometry")[] = useMemo(() => ['drawing', 'geometry'], []);

  const mapOptions: google.maps.MapOptions = useMemo(() => ({
    mapTypeId: "satellite",
    mapTypeControl: false,
    streetViewControl: false,
  }), []);

  return (
    <LoadScriptNext 
      googleMapsApiKey="AIzaSyANr7MDydW8wWQI-uM_kqQqcW4J3jsjtRc"
      libraries={libraries}
    >
      <>
        {/*Address Input Modal */}
        {showAddressModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '8px',
              minWidth: '300px',
              maxWidth: '500px',
            }}>
              <h3>Step 1: Enter Field Address</h3>
              <h4>Enter your Address, City, State, then ZipCode</h4>
              <p>Format like this: 123 Main St, Springfield IL, 62701</p>
              {addressError && (
                <div style={{
                  backgroundColor: '#f8d7da',
                  color: '#721c24',
                  padding: '12px',
                  marginBottom: '15px',
                  borderRadius: '4px',
                  border: '1px solid #f5c6cb'
                }}>
                  {'Address not found. Please try again.'}
                </div>
              )}
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your field's approximate address..."
                style={{
                  width: '80%',
                  padding: '10px',
                  marginBottom: '10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleAddressSubmit()}
              />
              <div>
                <button
                  onClick={handleAddressSubmit}
                  disabled={loading || !address.trim()}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    marginRight: '10px',
                    cursor: loading ? 'wait' : 'pointer'
                  }}
                >
                  {loading ? 'Loading...' : 'Submit'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/*Map with Drawing and Grid */}
        {!showAddressModal && (
          <>
            {/*integrated polygon confirmation */}
            <div style={{ padding: '15px', backgroundColor: '#f8f9fa', marginBottom: '10px', borderRadius: '5px' }}>
              
            {/*address Confirmation Section - ALWAYS VISIBLE for easy restart*/}
              <div style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px solid #ddd' }}>
                <p style={{ margin: '5px 0', fontSize: '14px' }}>
                  <strong>Current Location:</strong> {address || 'Default Location'} 
                  <span style={{ color: '#666', marginLeft: '10px' }}>
                    (Lat: {mapCenter.lat.toFixed(6)}, Lng: {mapCenter.lng.toFixed(6)})
                  </span>
                </p>
                <button
                  onClick={handleAddressChange}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#ffc107',
                    color: '#000',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 'bold'
                  }}
                >
                  📍 Change Address
                </button>
              </div>

              
              {/*Drawing Polygon */}
              {!drawnPolygon && !showPolygonConfirmation && (
                <>
                  <h4>Step 2: Draw Your Field Boundary</h4>
                  <p>Use the polygon tool in the top-right to draw your field boundary. Click points to create the polygon.</p>
                </>
              )}

              {/*Polygon Confirmation */}
              {showPolygonConfirmation && (
                <>
                  <h4>Step 3: Confirm Your Field Boundary</h4>
                  <p><strong>Are you satisfied with the polygon you just drew?</strong></p>
                  <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
                    The polygon defines your field boundary. The flight grid will be generated within this area.
                  </p>
                  <div>
                    <button
                      onClick={handlePolygonConfirmation}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        marginRight: '15px',
                        fontSize: '16px',
                        fontWeight: 'bold'
                      }}
                    >
                      ✓ Yes, Keep This Polygon
                    </button>
                    <button
                      onClick={handlePolygonRejection}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: 'bold'
                      }}
                    >
                      ✗ No, Redraw Polygon
                    </button>
                  </div>
                </>
              )}

              {/*Grid Generation */}
              {drawnPolygon && !showPolygonConfirmation && (
                <>
                  <h4>Step 4: Generate Flight Grid</h4>
                  <p>Your field boundary is confirmed! Now generate the flight grid.</p>
                  <div>
                    <button
                      onClick={handleGenerateGrid}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        marginRight: '15px',
                        fontSize: '16px',
                        fontWeight: 'bold'
                      }}
                    >
                      Generate Flight Grid
                    </button>
                    <button
                      onClick={() => {
                        // Allow user to redraw polygon
                        if (drawnPolygon) {
                          drawnPolygon.setMap(null);
                        }
                        setDrawnPolygon(null);
                        setPolygonCoordinates([]);
                        setShowGrid(false);
                        gridLines.forEach(line => line.setMap(null));
                        setGridLines([]);
                      }}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '16px'
                      }}
                    >
                      Redraw Polygon
                    </button>
                    {showGrid && (
                      <span style={{ 
                        color: '#28a745', 
                        fontWeight: 'bold', 
                        marginLeft: '15px',
                        fontSize: '16px'
                      }}>
                        ✓ Grid Generated! ({gridLines.length} flight lines)
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>

            <GoogleMap
              mapContainerStyle={containerStyle}
              center={mapCenter}
              zoom={16}
              options={mapOptions}
              onLoad={onLoad}
            >
              <Marker position={mapCenter} title="Field Location" />
            </GoogleMap>
          </>
        )}
      </>
    </LoadScriptNext>
  );
};

export default React.memo(MapInstance);