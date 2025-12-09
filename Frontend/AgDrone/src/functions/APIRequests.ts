import axios from 'axios';

type FlightData = {
    flightID: string;
    flightDateTime: string;
    flightData: {
        flightDataID: string;
        startBattery: string;
        endBattery: string;
        flightStartTime: string;
        flightEndTime: string;
        flight: string;
    };
    locations: { 
        locationID: string;
        latitude: string; 
        longitude: string;
        altitudeMeters: string;
        timestamp: string;
    };
};

const api = "http://sdmay26-20.ece.iastate.edu:5083/api";

async function GETRequest(userID: number): Promise<FlightData> {
  try {
    const response = await axios.get<FlightData>(`${api}/flights`, {
      params: {
        userID: userID
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function GETRequestNoID(): Promise<FlightData> {
    try {
        const response = await axios.get<FlightData>(`${api}/flights`);
        return response.data;
    } catch (error: any) {
        return Promise.reject(error);
    }
}

async function GETTestEntry(): Promise<any> {
    try {
        const response = await axios.get<any>(`${api}/flights`);
        return response.data;
    } catch (error: any) {
        return Promise.reject(error);
    }
}

async function POSTRequest(userID: number, payload: unknown): Promise<any> {
  try {
    const response = await axios.post(`${api}/flights`, payload, {
      params: { userID }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function SignUpUser(username: string, hashedPassword: string): Promise<any> {
  try {
    //TODO: this literally doesn't exist yet, so wait for the endpoint
    const response = await axios.post(`${api}/signup`, { username, hashedPassword });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

export default { GETRequest, GETRequestNoID, POSTRequest, GETTestEntry, SignUpUser };
