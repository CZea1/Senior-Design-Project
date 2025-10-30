using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Core.DTOs;

public record FlightCreateDto(DateTime FlightDateAndTime);
public record FlightUpdateDto(DateTime FlightDateAndTime);

public record FlightDataCreateDto(int Startbattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);
public record FlightDataUpdateRecord(int Startbattery, int EndBattery, TimeOnly FlightStartTime, TimeOnly FlightEndTime);

public record LocationDto(decimal Latitude, decimal Longitude, double? AltitudeInMeters, DateTime Timestamp);
