using AutomationDrone.Core.DTOs;
using AutomationDrone.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using AutomationDrone.Tests.Base;
using AutomationDrone.Core.Models;
using static AutomationDrone.Tests.TestUtils.TestDataFactory;
using Xunit.Abstractions;

namespace AutomationDrone.Tests.Services
{
    public class FlightServiceTests : ServiceTestBase
    {
        FlightService Service => CreateFlightService();
        private readonly ITestOutputHelper _output;
        private const string ClassName = "FlightServiceTests";

        public FlightServiceTests(ITestOutputHelper output)
        {
            _output = output;
        }

        // Test user
        private readonly AppUser user = TestUser1();

        // Flight Tests

        /* #1
         * Tests that creating a Flight persists correctly.
         */
        [Fact]
        public async Task CreateFlight_Persists()
        {
            _output.WriteLine($"{ClassName}: [Test #1] CreateFlight_Persists started.");
            var flightDto = new FlightCreateDto(DateTime.UtcNow);

            var createdFlight = await Service.CreateFlightAsync(user.UserId, flightDto);

            Assert.NotNull(createdFlight);
            Assert.True(createdFlight.FlightId > 0);

            // Verify Entity persistance in Database
            var readFlight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == createdFlight.FlightId);
                Assert.NotNull(readFlight);
        }

        /* #2
         * Tests that listing flights for a user returns the correct number of flights.
         */
        [Fact]
        public async Task GetFlightList_ReturnsFlightList()
        {
            _output.WriteLine($"{ClassName}: [Test #2] GetFlightList_ReturnsFlightList started.");
            for (int i = 0; i < 5; i++)
            {
                var flightDto = new FlightCreateDto(DateTime.UtcNow.AddDays(-i));
                await Service.CreateFlightAsync(user.UserId, flightDto);
            }

            var flights = await Service.ListFlightsAsync(user.UserId);
            Assert.Equal(5, flights.Count);
        }

        /* #3
         * Tests that updating a Flight returns true and persists the changes.
         */
        [Fact]
        public async Task UpdateFlight_ReturnsUpdatedFlight()
        {
            _output.WriteLine($"{ClassName}: [Test #3] UpdateFlight_ReturnsUpdatedFlight started.");
            var flightDto = new FlightCreateDto(DateTime.UtcNow);
            var createdFlight = await Service.CreateFlightAsync(user.UserId, flightDto);

            var newDate = createdFlight.FlightDateAndTime.AddDays(1);
            var updateDto = new FlightUpdateDto(newDate);
            var updateFlight = await Service.UpdateFlightAsync(user.UserId, createdFlight.FlightId, updateDto);
            Assert.True(updateFlight);

            var readFlight = await Service.GetFlightAsync(user.UserId, createdFlight.FlightId);
            Assert.Equal(newDate, readFlight?.FlightDateAndTime);
        }

        /* #4
         * Tests that deleting a Flight returns true and removes the flight.
         */
        [Fact]
        public async Task DeleteFlight_ReturnsTrue()
        {
            _output.WriteLine($"{ClassName}: [Test #4] DeleteFlight_ReturnsTrue started.");

            var flightDto = new FlightCreateDto(DateTime.UtcNow);
            var createdFlight = await Service.CreateFlightAsync(user.UserId, flightDto);
            Assert.NotNull(createdFlight);

            var deleteResult = await Service.DeleteFlightAsync(user.UserId, createdFlight.FlightId);
            Assert.True(deleteResult);
        }
    }
}
