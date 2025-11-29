using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Infrastructure.Services;
using AutomationDrone.Tests.Base;
using Microsoft.VisualStudio.TestPlatform.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Xunit.Abstractions;
using static AutomationDrone.Tests.TestUtils.TestDataFactory;
using ServiceTestBase = AutomationDrone.Tests.Base.ServiceTestBase;

namespace AutomationDrone.Tests.Services
{
    public class FlightDataServiceTests : ServiceTestBase
    {
        FlightService Service => CreateFlightService();
        private readonly ITestOutputHelper _output;
        private const string ClassName = "FlightDataServiceTests";
        public FlightDataServiceTests(ITestOutputHelper output)
        {
            _output = output;
        }

        private readonly AppUser user = TestUser1();

        // Flight Data Tests

        /* #1
         * Tests that creating FlightData with a non-existing FlightId returns null.
         */
        [Fact]
        public async Task CreateFlightData_ReturnsNull()
        {
            _output.WriteLine($"{ClassName}: [Test #1] CreateFlightData_ReturnsNull started.");
            var flightDataDto = new FlightDataCreateDto
            (
                StartBattery: 100,
                EndBattery: 80,
                FlightStartTime: new TimeOnly(10, 0, 0),
                FlightEndTime: new TimeOnly(10, 30, 0)
            );

            var createdFlightData = await Service.CreateFlightDataAsync(user.UserId, 9999, flightDataDto); // Non-existing FlightId
            Assert.Null(createdFlightData);
        }

        /* #2
         * Tests that creating FlightData with a valid FlightId persists correctly.
         */
        [Fact]
        public async Task CreateFlightData_Persists()
        {
            _output.WriteLine($"{ClassName}: [Test #2] CreateFlightData_Persists started.");
            var flight = await Service.CreateFlightAsync(user.UserId, TestFlight());
            var flightData = await Service.CreateFlightDataAsync(user.UserId, flight.FlightId, TestFlightData());

            Assert.NotNull(flightData);
            Assert.True(flightData?.FlightDataId > 0);
        }

        /* #3
         * Tests that adding Locations with a non-existing FlightDataId returns false.
         */
        [Fact]
        public async Task AddLocation_ReturnsFalse()
        {
            _output.WriteLine($"{ClassName}: [Test #3] AddLocation_ReturnsFalse started.");
            var locationDto = TestLocationList();
            var createdLocation = await Service.AddLocationsAsync(user.UserId, 9999, 9999, locationDto); // Non-existing FlightDataId
            Assert.False(createdLocation);
        }

        /* #4
         * Tests that adding Locations with a valid FlightDataId persists correctly.
         */
        [Fact]
        public async Task AddLocation_ReturnsTrue()
        {
            _output.WriteLine($"{ClassName}: [Test #4] AddLocation_ReturnsTrue started.");
            var flight = await Service.CreateFlightAsync(user.UserId, TestFlight());
            var flightData = await Service.CreateFlightDataAsync(user.UserId, flight.FlightId, TestFlightData());
            
            var locationDto = TestLocationList();
            var createdLocation = await Service.AddLocationsAsync(user.UserId, flight.FlightId, flightData!.FlightDataId, locationDto);
            Assert.True(createdLocation);

            var count = _db.Locations.Count(l => l.FlightDataId == flightData!.FlightDataId);
            Assert.Equal(2, count);
        }
    }
}
