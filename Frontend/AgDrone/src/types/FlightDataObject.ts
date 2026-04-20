import { IntersectionObject } from "./IntersectionObject";

export type FlightDataObject = {
    flightDataId: number;
    flightId: number;
    flightStartTime: string;
    flightEndTime: string;
    startBattery: number;
    endBattery: number;
    
    intersections: IntersectionObject[];
};