// import { FlightObject } from "./FlightObject";

export type FieldObject = {
    fieldId: number;
    fieldName: string;
    fieldBoundaries: {
        Longitude: number;
        Latitude: number;
    }[]
    fieldIntersections: {
        Longitude: number;
        Latitude: number;
    }[]
    imagePath: string;
}