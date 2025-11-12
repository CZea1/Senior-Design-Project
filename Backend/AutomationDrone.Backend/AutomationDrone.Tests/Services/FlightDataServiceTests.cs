using AutomationDrone.Core.DTOs;
using AutomationDrone.Infrastructure.Services;
using AutomationDrone.Tests.Base;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ServiceTestBase = AutomationDrone.Tests.Base.ServiceTestBase;
using static AutomationDrone.Tests.TestUtils.TestDataFactory;

namespace AutomationDrone.Tests.Services
{
    public class FlightDataServiceTests : ServiceTestBase
    {
        FlightService Service => CreateFlightService();

        // Flight Data Tests
        [Fact]
        public async Task CreateFlightData_ReturnsNull()
        {
            var flightDataDto = new FlightDataCreateDto
            (
                StartBattery: 100,
                EndBattery: 80,
                FlightStartTime: new TimeOnly(10, 0, 0),
                FlightEndTime: new TimeOnly(10, 30, 0)
            );

            var createdFlightData = await Service.CreateFlightDataAsync(9999, flightDataDto); // Non-existing FlightId
            Assert.Null(createdFlightData);
        }

        [Fact]
        public async Task CreateFlightData_Persists()
        {
            var flight = await Service.CreateFlightAsync(TestFlight());
            var flightData = await Service.CreateFlightDataAsync(flight.FlightId, TestFlightData());

            Assert.NotNull(flightData);
            Assert.True(flightData?.FlightDataId > 0);
        }

        [Fact]
        public async Task AddLocation_ReturnsFalse()
        {
            var locationDto = TestLocationList();
            var createdLocation = await Service.AddLocationsAsync(9999, 9999, locationDto); // Non-existing FlightDataId
            Assert.False(createdLocation);
        }

        [Fact]
        public async Task AddLocation_ReturnsTrue()
        {
            var flight = await Service.CreateFlightAsync(TestFlight());
            var flightData = await Service.CreateFlightDataAsync(flight.FlightId, TestFlightData());
            
            var locationDto = TestLocationList();
            var createdLocation = await Service.AddLocationsAsync(flight.FlightId, flightData!.FlightDataId, locationDto);
            Assert.True(createdLocation);

            var count = _db.Locations.Count(l => l.FlightDataId == flightData!.FlightDataId);
            Assert.Equal(2, count);
        }
    }
}
