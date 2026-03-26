namespace AutomationDrone.Core.DTOs;

public record CreateLocationImageDto(long FlightDataId, long LocationId, byte[] ImageBytes, string ContentType);

public record LocationImageResponseDto(
    long LocationImageId,
    long FlightDataId,
    long LocationId,
    string OriginalImagePath,
    string? ProcessedImagePath,
    string? AnalysisResult,
    DateTime CreatedTimestamp,
    DateTime ProcessedTimestamp
    );