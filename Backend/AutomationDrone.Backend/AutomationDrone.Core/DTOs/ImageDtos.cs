namespace AutomationDrone.Core.DTOs;

public record CreateLocationImageDto(long FlightDataId, long LocationId, byte[] ImageBytes, string ContentType);

public record LocationImageResponseDto(
    long LocationImageId,
    long FlightId,
    long FlightDataId,
    long LocationId,
    string Base64ImageData,
    string ContentType,
    string? AnalysisResult,
    DateTime CreatedTimestamp,
    DateTime? ProcessedTimestamp);