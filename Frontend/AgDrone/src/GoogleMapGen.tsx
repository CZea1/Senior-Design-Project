import React, { useCallback, useState, useMemo, useRef } from "react";
import { GoogleMap, LoadScriptNext, Marker } from "@react-google-maps/api";
import "./css/MapGenStyling.css";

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
          setMapCenter({lat: location.lat(), lng:location.lng()});
          setShowAddressModal(false);
          setAddressError(false);
          console.log("Geocoded successfully", address, mapCenter);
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
    //Google Maps has a built in LatLngBounds class that we can use to easily get the bounding box of the field polygon. 
    const bounds = new window.google.maps.LatLngBounds();
    //Go through all the edges and extend the bounds to include them. This will give us the smallest rectangle that contains
    //the entire polygon, which we can use to generate our grid lines.
    edges.forEach(edge => {
      bounds.extend(new window.google.maps.LatLng(edge.lat, edge.lng));
    });
    return bounds;
  };
  //This function generates a grid of lines spaced [gridSpacingMeters] meters apart within the bounding box of the field polygon, 
  //then clips those lines to the polygon boundary. It uses the Google Maps Geometry library to check if points are inside the polygon and to compute distances and offsets for generating the grid.
  const generateAndClipGrid = (mapInstance: google.maps.Map, fieldPolygon: google.maps.Polygon, edges: Coordinate[]) => {
    //instance variables
    const bounds = getFieldBounds(edges);
    const gridLines: google.maps.Polyline[] = [];
    const gridSpacingMeters = 50;

    const spherical = window.google.maps.geometry.spherical;
    const poly = window.google.maps.geometry.poly;
    //This function takes a line (defined by an array of LatLng points) and clips it to the polygon boundary.
    //It does this by checking points along the line at regular intervals and creating new line segments whenever the line crosses the polygon boundary.
    const clipAndDrawLine = (path: google.maps.LatLng[]) => {
      let currentPath: google.maps.LatLng[] = [];
      let drawing = false;
      //Go through each segment of the line and check points along it to see if they are inside the polygon.
      // If we are inside the polygon, we add points to the current path.
      for (let i = 0; i < path.length - 1; i++) {
        const start = path[i];
        const end = path[i + 1];

        const segmentLength = spherical.computeDistanceBetween(start, end);
        const numSubSegments = Math.ceil(segmentLength / 5);
        const subPath = [];
        //checks how many sub-segments we need to create based on the length of the line segment and a fixed interval 
        //which is 5 meters right now, then generates points along the line at those intervals.
        for (let j = 0; j <= numSubSegments; j++) {
          subPath.push(spherical.interpolate(start, end, j / numSubSegments));
        }
        //this is the real check for if a line is inside polygon or not
        for (let j = 0; j < subPath.length; j++) {
          const point = subPath[j];
          const isInside = poly.containsLocation(point, fieldPolygon);
          //If the point is inside the polygon and we are not currently drawing a line, we start a new line.
          if (isInside && !drawing) {
            currentPath = [point];
            drawing = true;
            //If the point is inside and we are already drawing, we just add it to the current path.
          } else if (isInside && drawing) {
            currentPath.push(point);
            //If the point is outside and we are currently drawing, we finish the current line and start a new one.
          } else if (!isInside && drawing) {
            currentPath.push(point);
            //we push this cause it's a finished line at this point, added to map as Polyline
            gridLines.push(new window.google.maps.Polyline({
              path: currentPath,
              strokeColor: '#00FF00',
              strokeWeight: 1,
              map: mapInstance,
            }));
            //resetting variables
            drawing = false;
            currentPath = [];
          }
        }
      }
      //After processing all segments, if we are still drawing a line, we need to finish it by adding it to the map.
      //Basically just an insurance check to make sure we finish what we start.
      if (drawing && currentPath.length > 0) {
        gridLines.push(new window.google.maps.Polyline({
          path: currentPath,
          strokeColor: '#00FF00',
          strokeWeight: 1,
          map: mapInstance,
        }));
      }
    };
    //These next two pieces of code generate the grid itself and apply it to the map.
    //It uses the clipAndDrawLine function to ensure that grid lines are generated within the polygon only.
    //Also uses the googleMaps bounds & geometry libaries to calculate offset and bounds.
    //vertical lines
    let lng = bounds.getSouthWest().lng();
    while (lng < bounds.getNorthEast().lng()) {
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
    }
    //see above
    //horizontal lines
    let lat = bounds.getSouthWest().lat();
    while (lat < bounds.getNorthEast().lat()) {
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
          
            <div className="modal-content">
              <h3>Step 1: Enter Field Address</h3>
              <h4>Enter your Address, City, State, then ZipCode</h4>
              <p>Format like this: 123 Main St, Springfield IL, 62701</p>
              {addressError && (
                <div className="error-message">
                  {'Address not found. Please try again.'}
                </div>
              )}
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your field's approximate address..."
                className="address-input"
                onKeyPress={(e) => e.key === 'Enter' && handleAddressSubmit()}
              />
              <div>
                <button
                  onClick={handleAddressSubmit}
                  disabled={loading || !address.trim()}
                  className="btn-primary"
                >
                  {loading ? 'Loading...' : 'Submit'}
                </button>
              </div>
            </div>
          
        )}

        {/*Map with Drawing and Grid */}
        {!showAddressModal && (
          <>
            {/*integrated polygon confirmation */}
            <div className="control-panel">
              
            {/*address Confirmation Section - always visible for easy restart*/}
              <div className="address-section">
                <p className="address-info">
                  <strong>Current Location:</strong> {address || 'Default Location'} 
                  <span className="address-coordinates">
                    (Lat: {mapCenter.lat.toFixed(6)}, Lng: {mapCenter.lng.toFixed(6)})
                  </span>
                </p>
                <button
                  onClick={handleAddressChange}
                  className="btn-warning"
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
                  <p className="instruction-text">
                    The polygon defines your field boundary. The flight grid will be generated within this area.
                  </p>
                  <div>
                    <button
                      onClick={handlePolygonConfirmation}
                      className="btn-success"
                    >
                      ✓ Yes, Keep This Polygon
                    </button>
                    <button
                      onClick={handlePolygonRejection}
                      className="btn-danger"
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
                      className="btn-success"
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
                      className="btn-secondary"
                    >
                      Redraw Polygon
                    </button>
                    {showGrid && (
                      <span className="success-message">
                        ✓ Grid Generated! ({gridLines.length} flight lines)
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>

            <GoogleMap
              mapContainerStyle={{
                width: "100%",
                height: "500px",
              }}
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