using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Tests.TestUtils
{
    /*
     * Utils class for creating test data to be used across 
     * various test classes
     */
    /*internal class TestDataFactory
    {

        //
        public static AppUser TestUser1(
            string userId = "test-user-1")
            => new() { UserId = userId };

        public static AppUser TestUser2(
            string userId = "test-user-2")
            => new() { UserId = userId };

        public static FlightCreateDto TestFlight(DateTime? dateAndTime = null)
            => new(dateAndTime ?? DateTime.UtcNow);

        public static FlightDataCreateDto TestFlightData(
            int batteryStart = 100,
            int batteryEnd = 80,
            TimeOnly? startTime = null,
            TimeOnly? endTime = null)
            =>
            new(
                StartBattery: batteryStart,
                EndBattery: batteryEnd,
                FlightStartTime: startTime ?? new TimeOnly(10, 0, 0),
                FlightEndTime: endTime ?? new TimeOnly(10, 30, 0)
            );

        public static LocationDto TestLocation1(
            double lat = 37.7749,
            double lon = -122.4194,
            double? altitude = 15.0,
            DateTime? timestamp = null)
            =>
            new(
                Latitude: lat,
                Longitude: lon,
                AltitudeInMeters: altitude,
                Timestamp: timestamp ?? DateTime.UtcNow
            );

        public static LocationDto TestLocation2(
            double lat = 39.2248,
            double lon = -111.3324,
            double? altitude = 12.0,
            DateTime? timestamp = null)
            =>
            new(
                Latitude: lat,
                Longitude: lon,
                AltitudeInMeters: altitude,
                Timestamp: timestamp ?? DateTime.UtcNow
            );

        public static IEnumerable<LocationDto> TestLocationList()
            =>
            [
                TestLocation1(),
                TestLocation2()
            ];
            
}*/
}
