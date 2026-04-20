import axios from 'axios';

// auth functions
import currentSession from './getJWToken.ts';

//types
import { FlightDataObject } from '../types/FlightData.ts';
const api = "http://sdmay26-20.ece.iastate.edu:5083/api";

async function GETRequest(): Promise<FlightDataObject> {
  let accessToken = await currentSession();
  console.log("Access Token:", accessToken);
  try {
    const response = await axios.get<FlightDataObject>(`${api}/flights`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function GET_FlightEntry(flightID: number): Promise<FlightDataObject["flightData"]> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightDataObject["flightData"]>(`${api}/flights/${flightID}`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_FlightDataEntry(flightID: number, flightDataID: number): Promise<FlightDataObject["flightData"]> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightDataObject["flightData"]>(`${api}/flights/${flightID}/flightData/${flightDataID}`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_FlightDataEntryList(flightID: number): Promise<FlightDataObject["flightData"][]> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightDataObject["flightData"][]>(`${api}/flights/${flightID}/flightData`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_FlightLocationData(flightID: number, flightDataID: number, locationID: number): Promise<FlightDataObject["locations"]> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightDataObject["locations"]>(`${api}/flights/${flightID}/flightData/${flightDataID}/locations/${locationID}`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

//INCOMPLETE
//update with correct pomise type
async function GET_FlightImageData(flightID: number, flightDataID: number, locationID: number): Promise<any> {
  let accessToken = await currentSession();
  try {
    //update with correct promise type and endpoint
    const response = await axios.get<any>(`${api}/flights/${flightID}/flightData/${flightDataID}/locations/${locationID}/images`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function POST_CreateNewFlight(flightDateAndTime: string): Promise<FlightDataObject> {
  let accessToken = await currentSession();
  try {
    const response = await axios.post<FlightDataObject>(`${api}/flights`, { flightDateAndTime }, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function POST_CreateNewFlightData(flightID: number, flightData: FlightDataObject["flightData"]): Promise<FlightDataObject["flightData"]> {
  let accessToken = await currentSession();
  try {
    const response = await axios.post<FlightDataObject["flightData"]>(`${api}/flights/${flightID}/flightData`, {
      "startBattery": flightData.startBattery,
      "endBattery": flightData.endBattery,
      "flightStartTime": flightData.flightStartTime,
      "flightEndTime": flightData.flightEndTime
    }, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {    
    return Promise.reject(error);
  }
}

async function POST_CreateNewLocationData(flightID: number, flightDataID: number, locationData: FlightDataObject["locations"]): Promise<any> {
  let accessToken = await currentSession();
  try {
    const response = await axios.post<FlightDataObject["locations"]>(`${api}/flights/${flightID}/flightData/${flightDataID}/locations`, [{
      "locations": locationData
      }], {
      headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

//INCOMPLETE
//update with correct promise type
async function POST_BatchImages(flightID: number, flightDataID: number, locationID: number, images: any): Promise<any> {
  let accessToken = await currentSession();
  try {
    //update with correct promise type and endpoint
    const response = await axios.post<any>(`${api}/flights/${flightID}/flightData/${flightDataID}/locations/${locationID}/images`, [{
      "images": images
    }], {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

//INCOMPLETE
//update with correct promise type
async function POST_SingleImage(flightID: number, flightDataID: number, locationID: number, image: any): Promise<any> {
  let accessToken = await currentSession();
  try {
    //update with correct promise type and endpoint
    const response = await axios.post<any>(`${api}/flights/${flightID}/flightData/${flightDataID}/locations/${locationID}/images`, image, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function PUT_UpdateScheduleFlight(flightID: number, payload: FlightDataObject) {
  let accessToken = await currentSession();
  try {
    await axios.put<null>(`${api}/flights/${flightID}`, payload, {
      headers: {
        "Authorization": "Bearer " + accessToken
      },
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function PUT_UpdateFlightDataEntry(flightID: number, flightData: FlightDataObject["flightData"]) {
  let accessToken = await currentSession();
  try {
    await axios.put<null>(`${api}/flights/${flightID}/flightData/${flightData.flightDataId}`, flightData, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  }
  catch (error: any) {
    return Promise.reject(error);
  }
}

async function DELETE_Flight(flightID: number) {
  let accessToken = await currentSession();
  try {
    await axios.delete<null>(`${api}/flights/${flightID}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function DELETE_FlightData(flightID: number, flightDataID: number) {
  let accessToken = await currentSession();
  try {
    await axios.delete<null>(`${api}/flights/${flightID}/flightData/${flightDataID}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

export default {
  GETRequest, GET_FlightEntry, GET_FlightDataEntry, GET_FlightDataEntryList, GET_FlightLocationData, GET_FlightImageData,
  POST_CreateNewFlight, POST_CreateNewFlightData, POST_CreateNewLocationData, POST_BatchImages, POST_SingleImage,
  PUT_UpdateScheduleFlight, PUT_UpdateFlightDataEntry,
  DELETE_Flight, DELETE_FlightData
};