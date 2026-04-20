import { FlightDataObject } from '../types/FlightDataObject.ts';
import { FlightObject } from '../types/FlightObject.ts';
import { FieldObject } from '../types/FieldObject.ts';

export const TEST_NEW_FLIGHT: FlightObject = {
  flightName: "Test Flight",
  flightId: 1,
  fieldId: 1,
  flightDateAndTime: "1970-01-01T00:00:00.000Z",
};

export const TEST_FLIGHT_DATA_ENTRY: FlightDataObject = {
  flightId: 1,
  flightDataId: 1,
  startBattery: 0,
  endBattery: 0,
  flightStartTime: "00:00:43.880",
  flightEndTime: "00:00:43.880",
  intersections: [{
    intersectionId: 1,
    flightDataId: 1,
    timestamp: "00:00:43.880",
    latitude: 40.7128,
    longitude: -74.0060,
    altitudeInMeters: 100,
    originalImagePath: "",
    isProcessed: false,
    processedImagePath: null,
    analysisResult: null,
    processedTimestamp: null
  }]
};

export const TEST_FIELD_DATA_ENTRY: FieldObject = {
  fieldId: 5,
  fieldName: "Test Field",
  fieldBoundaries: [
    {
      Latitude: 40.7128,
      Longitude: -74.0060
    }
  ],
  fieldIntersections: [
    {
      Latitude: 40.7128,
      Longitude: -74.0060
    }
  ],
  imagePath: "./assets/cropPicture1.jpg"
};

export function cloneTestFlight(): FlightObject {
  return {
    ...TEST_NEW_FLIGHT,
    flightDateAndTime: new Date().toISOString()
  };
}

export function cloneTestFlightDataEntry(): FlightDataObject {
  return {
    ...TEST_FLIGHT_DATA_ENTRY,
    intersections: TEST_FLIGHT_DATA_ENTRY.intersections.map((intersection) => ({ ...intersection }))
  };
}

export function cloneTestFieldDataEntry(): FieldObject {
  return {
    ...TEST_FIELD_DATA_ENTRY,
    fieldBoundaries: TEST_FIELD_DATA_ENTRY.fieldBoundaries.map((point) => ({ ...point })),
    fieldIntersections: TEST_FIELD_DATA_ENTRY.fieldIntersections.map((point) => ({ ...point }))
  };
}
 