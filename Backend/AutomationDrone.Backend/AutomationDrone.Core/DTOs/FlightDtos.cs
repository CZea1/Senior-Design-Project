using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Core.DTOs;

public record FlightCreateDto(DateTime FlightDateAndTime);
public record FlightUpdateDto(DateTime FlightDateAndTime);

public record FlightDataCreateDto(int StartBattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);
public record FlightDataUpdateDto(int StartBattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);

public record LocationDto(double Latitude, double Longitude, double? AltitudeInMeters, DateTime Timestamp);

public record CreateLocationImageDto(long FlightDataId, long LocationId, byte[] ImageBytes, string ContentType);
