namespace AutomationDrone.Core.DTOs;

public record CreateLocationImageDto(long FlightDataId, long LocationId, byte[] ImageBytes, string ContentType);