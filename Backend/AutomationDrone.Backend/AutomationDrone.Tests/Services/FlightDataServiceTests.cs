using AutomationDrone.Core.DTOs;
using AutomationDrone.Infrastructure.Services;
using AutomationDrone.Tests.Base;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ServiceTestBase = AutomationDrone.Tests.Base.ServiceTestBase;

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
    }
}
