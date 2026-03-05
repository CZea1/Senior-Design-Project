export type FlightDataObject = {
    flightId: number;
    flightDateAndTime: string;
    flightData: {
        flightDataID: number;
        startBattery: number;
        endBattery: number;
        flightStartTime: string;
        flightEndTime: string;
    };
    locations: {
        locationId: number;
        latitude: number; 
        longitude: number;
        altitudeInMeters: number;
        timestamp: string;
    }[];
};