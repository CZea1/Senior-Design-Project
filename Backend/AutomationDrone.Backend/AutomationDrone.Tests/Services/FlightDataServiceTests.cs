using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Infrastructure.Services;
using AutomationDrone.Tests.Base;
using AutomationDrone.Tests.TestUtils;
using Microsoft.VisualStudio.TestPlatform.Utilities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Xunit.Abstractions;
//using static AutomationDrone.Tests.TestUtils.TestDataFactory;

namespace AutomationDrone.Tests.Services
{
    public class FlightDataServiceTests : ServiceTestBase
    {
        FlightService Service => CreateFlightService();

        // Logging utility
        private const string _className = nameof(FlightDataServiceTests);
        private readonly TestLogger _logger;
        private static int _testCounter = 0;

        public FlightDataServiceTests(ITestOutputHelper output)
        {
            _logger = new TestLogger(output, _className);
        }

        //private readonly AppUser user = TestUser1();

        // Flight Data Tests

        /* #1
         * Tests that creating FlightData with a non-existing FlightId returns null.
         */
        /*[Fact]
        public async Task CreateFlightData_ReturnsNull()
        {
            _logger.LogTestStart(++_testCounter, nameof(CreateFlightData_ReturnsNull));

            var flightDataDto = new FlightDataCreateDto
            (
                StartBattery: 100,
                EndBattery: 80,
                FlightStartTime: new TimeOnly(10, 0, 0),
                FlightEndTime: new TimeOnly(10, 30, 0)
            );

            var createdFlightData = await Service.CreateFlightDataAsync(user.UserId, 9999, flightDataDto); // Non-existing FlightId
            Assert.Null(createdFlightData);

            _logger.LogTestEnd(_testCounter, nameof(CreateFlightData_ReturnsNull));
        }

        /* #2
         * Tests that creating FlightData with a valid FlightId persists correctly.
         */
        /*[Fact]
        public async Task CreateFlightData_Persists()
        {
            _logger.LogTestStart(++_testCounter, nameof(CreateFlightData_Persists));

            var flight = await Service.CreateFlightAsync(user.UserId, TestFlight());
            var flightData = await Service.CreateFlightDataAsync(user.UserId, flight.FlightId, TestFlightData());

            Assert.NotNull(flightData);
            Assert.True(flightData?.FlightDataId > 0);

            _logger.LogTestEnd(_testCounter, nameof(CreateFlightData_Persists));
        }

        /* #3
         * Tests that adding Locations with a non-existing FlightDataId returns false.
         */
        /*[Fact]
        public async Task AddLocation_ReturnsFalse()
        {
            _logger.LogTestStart(++_testCounter, nameof(AddLocation_ReturnsFalse));

            var locationDto = TestLocationList();
            var createdLocation = await Service.AddLocationsAsync(user.UserId, 9999, 9999, locationDto); // Non-existing FlightDataId
            Assert.False(createdLocation);

            _logger.LogTestEnd(_testCounter, nameof(AddLocation_ReturnsFalse));
        }

        /* #4
         * Tests that adding Locations with a valid FlightDataId persists correctly.
         */
        /*[Fact]
        public async Task AddLocation_ReturnsTrue()
        {
            _logger.LogTestStart(++_testCounter, nameof(AddLocation_ReturnsTrue));

            var flight = await Service.CreateFlightAsync(user.UserId, TestFlight());
            var flightData = await Service.CreateFlightDataAsync(user.UserId, flight.FlightId, TestFlightData());

            var locationDto = TestLocationList();
            var createdLocation = await Service.AddLocationsAsync(user.UserId, flight.FlightId, flightData!.FlightDataId, locationDto);
            Assert.True(createdLocation);

            var count = _db.Locations.Count(l => l.FlightDataId == flightData!.FlightDataId);
            Assert.Equal(2, count);

            _logger.LogTestEnd(_testCounter, nameof(AddLocation_ReturnsTrue));
        }
        */

    }
}
