namespace AutomationDrone.Core.DTOs;

using AutomationDrone.Core.Models;

public record IntersectionCreateDto(
    double Latitude,
    double Longitude,
    DateTime Timestamp,
    double? AltitudeInMeters
    );

public record IntersectionUpdateDto(
    long IntersectionId,
    IntersectionProcessStatus Status,
    string? AnalysisResult,
    DateTime? ProcessedTimestamp
    );
