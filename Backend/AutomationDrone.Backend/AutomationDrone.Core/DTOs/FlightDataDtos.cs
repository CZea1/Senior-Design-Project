namespace AutomationDrone.Core.DTOs;

public class FlightDataDtos
{
    public record FlightDataCreateDto(int StartBattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);
    public record FlightDataUpdateDto(int? StartBattery, int? EndBattery, TimeOnly? FlightStartTime, TimeOnly? FlightEndTime);
}