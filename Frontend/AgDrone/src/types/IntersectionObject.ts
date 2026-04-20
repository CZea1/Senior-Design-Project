export type IntersectionObject = {
    intersectionId: number;
    flightDataId: number;
    timestamp: string;
    latitude: number;
    longitude: number;
    altitudeInMeters: number;

    originalImagePath: string;
    isProcessed: boolean;
    processedImagePath: string | null;
    analysisResult: string | null;
    processedTimestamp: string | null;
}