import axios from 'axios';

// auth functions
import currentSession from './getJWToken.ts';

//types
import { FlightDataObject } from '../types/FlightDataObject.ts';
import { FieldObject } from '../types/FieldObject.ts';
import { FlightObject } from '../types/FlightObject.ts';
import { FlightEntryList } from '../types/FlightEntryList.ts';
import { IntersectionObject } from '../types/IntersectionObject.ts';
const api = "http://sdmay26-20.ece.iastate.edu:5083/api";

async function GET_Fields(): Promise<FieldObject[]> {
  let accessToken = await currentSession();
  try {
    const response = await axios.get<FieldObject[]>(`${api}/field`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function GET_FieldById(fieldId: number): Promise<FieldObject> {
  let accessToken = await currentSession();
  try {
    const response = await axios.get<FieldObject>(`${api}/field/${fieldId}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function GET_FieldThumbnail(fieldId: number): Promise<string> {
  let accessToken = await currentSession();
  try {
    const response = await axios.get(`${api}/field/${fieldId}/image`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      },
      responseType: 'blob'
    });
    const imageUrl = URL.createObjectURL(response.data);
    return imageUrl;
  } catch (error: any) {
    return Promise.reject(error);
  }
}


async function GETRequest(): Promise<FlightEntryList[]> {
  let accessToken = await currentSession();
  console.log("Access Token:", accessToken);
  try {
    const response = await axios.get<FlightEntryList[]>(`${api}/flights`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function GET_FlightEntry(flightId: number): Promise<FlightObject[]> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightObject[]>(`${api}/flights/field/${flightId}`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_FlightData(flightId: number): Promise<FlightObject & FlightDataObject> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightObject & FlightDataObject>(`${api}/flights/${flightId}`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_FlightDataEntry(flightId: number, flightDataId: number): Promise<FlightDataObject> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightDataObject>(`${api}/flights/${flightId}/flightData/${flightDataId}`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

/*async function GET_FlightDataEntryList(flightID: number): Promise<FlightDataObject["flightData"][]> {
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
}*/


async function GET_FlightIntersectionData(flightId: number, flightDataId: number): Promise<FlightDataObject> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<FlightDataObject>(`${api}/flights/${flightId}/flightData/${flightDataId}/intersections`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_FlightDataIntersections(flightDataId: number): Promise<IntersectionObject[]> {
  let accessToken = await currentSession();
  try {
      const response = await axios.get<IntersectionObject[]>(`${api}/flights/flightData/${flightDataId}/intersections`, {
        headers: {
          "Authorization": "Bearer " + accessToken
        }
      });
      return response.data;
  } catch (error: any) {
      return Promise.reject(error);
  }
}

async function GET_IntersectionImage(intersectionId: number, processed: boolean): Promise<string> {
  //processed = true gives back AI processed image, false gives back raw image
  //TODO: I DON'T KNOW IF AN "Image stream" WILL RETURN AS A STRING OR SOMETHING ELSE
  let accessToken = await currentSession();
  try {
    const response = await axios.get<string>(`${api}/flights/intersections/${intersectionId}/image/${processed}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function POST_CreateNewField(field: FieldObject, image: File): Promise<FieldObject> {
  let accessToken = await currentSession();
  try {
    const formData = new FormData();
    formData.append("fieldData", JSON.stringify({
      "FieldName": field.fieldName,
      "FieldBoundaries": field.fieldBoundaries,
      "FieldIntersections": field.fieldIntersections
    }));
    formData.append("image", image);

    const response = await axios.post<FieldObject>(`${api}/field`, formData, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function POST_CreateNewFlight(fieldId: number, flight: { flightDateAndTime: string } & Partial<FlightObject>): Promise<FlightObject> {
  let accessToken = await currentSession();
  try {
    const response = await axios.post<FlightObject>(`${api}/flights/field/${fieldId}`, { 
      flightDateAndTime: flight.flightDateAndTime,
      flightName: flight.flightName ?? null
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

async function POST_CreateNewFlightData(flightId: number, flightData: FlightDataObject): Promise<FlightDataObject> {
  let accessToken = await currentSession();
  try {
    const response = await axios.post<FlightDataObject>(`${api}/flights/${flightId}/flightData`, {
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

async function POST_CreateNewIntersectionWithImages(flightDataId: number, intersectionData: IntersectionObject[], images: File[]) {
  let accessToken = await currentSession();
  try {
    const formData = new FormData();
    formData.append("intersectionData", JSON.stringify(intersectionData));
    images.forEach((image) => {
      formData.append("images", image);
    });

    const response = await axios.post(`${api}/flights/flightData/${flightDataId}/intersections`, formData, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
    return response.data;
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function PUT_UpdateField(field: { fieldId: number } & Partial<FieldObject>, image?: File): Promise<any> {
  //presumably, at least one of these needs updating. All should not be null
  let accessToken = await currentSession();
  try {
    const formData = new FormData();

      formData.append("fieldData", JSON.stringify({
        "FieldName": field.fieldName ?? null,
        "FieldBoundaries": field.fieldBoundaries ?? null,
        "FieldIntersections": field.fieldIntersections ?? null
      }));
    //add image if needs updating
    if (image) {
      formData.append("image", image);
    }

    await axios.put<null>(`${api}/field/${field.fieldId}`, formData, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function PUT_UpdateScheduleFlight(flightId: number, flightObject: Partial<FlightObject>): Promise<any> {
  let accessToken = await currentSession();
  try {
    await axios.put<null>(`${api}/flights/${flightId}`, {
      "flightDateAndTime": flightObject.flightDateAndTime ?? null,
      "flightName": flightObject.flightName ?? null
    }, {
      headers: {
        "Authorization": "Bearer " + accessToken
      },
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function PUT_UpdateFlightDataEntry(flightId: number, flightData: { flightDataId: number } & Partial<FlightDataObject>) {
  let accessToken = await currentSession();
  try {
    await axios.put<null>(`${api}/flights/${flightId}/flightData/${flightData.flightDataId}`, {
      "startBattery": flightData.startBattery ?? null,
      "endBattery": flightData.endBattery ?? null,
      "flightStartTime": flightData.flightStartTime ?? null,
      "flightEndTime": flightData.flightEndTime ?? null
    }, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  }
  catch (error: any) {
    return Promise.reject(error);
  }
}

async function DELETE_Field(fieldId: number) {
  let accessToken = await currentSession();
  try {
    await axios.delete<null>(`${api}/field/${fieldId}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function DELETE_Flight(flightId: number) {
  let accessToken = await currentSession();
  try {
    await axios.delete<null>(`${api}/flights/${flightId}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

async function DELETE_FlightData(flightId: number, flightDataId: number) {
  let accessToken = await currentSession();
  try {
    await axios.delete<null>(`${api}/flights/${flightId}/flightData/${flightDataId}`, {
      headers: {
        "Authorization": "Bearer " + accessToken
      }
    });
  } catch (error: any) {
    return Promise.reject(error);
  }
}

export default {
  GET_Fields, GET_FieldById, GET_FieldThumbnail, POST_CreateNewField, PUT_UpdateField, DELETE_Field,
  GET_FlightData, GET_FlightDataEntry, POST_CreateNewFlightData, PUT_UpdateFlightDataEntry, DELETE_FlightData,
  GETRequest, GET_FlightEntry, POST_CreateNewFlight, PUT_UpdateScheduleFlight, DELETE_Flight,
  GET_FlightIntersectionData, GET_FlightDataIntersections, GET_IntersectionImage, POST_CreateNewIntersectionWithImages
}