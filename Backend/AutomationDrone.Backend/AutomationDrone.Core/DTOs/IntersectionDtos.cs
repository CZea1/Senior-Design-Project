namespace AutomationDrone.Core.DTOs;


public record IntersectionCreateDto(
    double Latitude, 
    double Longitude,
    DateTime Timestamp,
    double? AltitudeInMeters
    );
    
public record IntersectionUpdateDto(
    long IntersectionId,
    string AnalysisResult,
    DateTime ProcessedTimestamp
    );