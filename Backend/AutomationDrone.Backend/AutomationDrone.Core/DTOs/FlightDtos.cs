
namespace AutomationDrone.Core.DTOs;

public record FlightCreateDto(DateTime FlightDateAndTime, string? FlightName);
public record FlightUpdateDto(DateTime? FlightDateAndTime, string? FlightName);

public record FlightDataCreateDto(int StartBattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);
public record FlightDataUpdateDto(int StartBattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);

public record LocationDto(double Latitude, double Longitude, double? AltitudeInMeters, DateTime Timestamp);
