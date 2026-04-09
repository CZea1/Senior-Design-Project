
namespace AutomationDrone.Core.DTOs;

public record FlightCreateDto(DateTime FlightDateAndTime, string? FlightName);
public record FlightUpdateDto(DateTime? FlightDateAndTime, string? FlightName);

public record LocationDto(double Latitude, double Longitude, double? AltitudeInMeters, DateTime Timestamp);
