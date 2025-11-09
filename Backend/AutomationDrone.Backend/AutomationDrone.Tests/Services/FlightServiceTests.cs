using AutomationDrone.Core.DTOs;
using AutomationDrone.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

using ServiceTestBase = AutomationDrone.Tests.Base.ServiceTestBase;

namespace AutomationDrone.Tests.Services
{
    public class FlightServiceTests : ServiceTestBase
    {
        FlightService Service => CreateFlightService();

        // Flight Tests
        [Fact]
        public async Task CreateFlight_ReturnsFlight()
        {
            var flightDto = new FlightCreateDto(DateTime.UtcNow);

            var createdFlight = await Service.CreateFlightAsync(flightDto);

            Assert.NotNull(createdFlight);
            Assert.True(createdFlight.FlightId > 0);

            // Verify Entity persistance in Database
            var readFlight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == createdFlight.FlightId);
                Assert.NotNull(readFlight);
        }

        [Fact]
        public async Task GetFlightList_ReturnsFlightList()
        {
            for(int i = 0; i < 5; i++)
            {
                var flightDto = new FlightCreateDto(DateTime.UtcNow.AddDays(-i));
                await Service.CreateFlightAsync(flightDto);
            }

            var flights = await Service.ListFlightsAsync();
            Assert.Equal(5, flights.Count);
        }

        [Fact]
        public async Task UpdateFlight_ReturnsUpdatedFlight()
        {
            var flightDto = new FlightCreateDto(DateTime.UtcNow);
            var createdFlight = await Service.CreateFlightAsync(flightDto);

            var newDate = createdFlight.FlightDateAndTime.AddDays(1);
            var updateDto = new FlightUpdateDto(newDate);
            var updateFlight = await Service.UpdateFlightAsync(createdFlight.FlightId, updateDto);
            Assert.True(updateFlight);

            var readFlight = await Service.GetFlightAsync(createdFlight.FlightId);
            Assert.Equal(newDate, readFlight?.FlightDateAndTime);
        }

        [Fact]
        public async Task DeleteFlight_ReturnsTrue()
        {
            var flightDto = new FlightCreateDto(DateTime.UtcNow);
            var createdFlight = await Service.CreateFlightAsync(flightDto);
            Assert.NotNull(createdFlight);

            var deleteResult = await Service.DeleteFlightAsync(createdFlight.FlightId);
            Assert.True(deleteResult);
        }
    }
}
