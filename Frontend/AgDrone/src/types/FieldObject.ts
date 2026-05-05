// import { FlightObject } from "./FlightObject";

export type FieldObject = {
    fieldId: number;
    fieldName: string;
    fieldBoundaries: {
      longitude: number;
      latitude: number;
    }[]
    fieldIntersections: {
      longitude: number;
      latitude: number;
    }[]
}
