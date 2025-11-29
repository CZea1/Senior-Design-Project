using AutomationDrone.Infrastructure.Services;
using AutomationDrone.Tests.Base;
using Xunit.Abstractions;
using static AutomationDrone.Tests.TestUtils.TestDataFactory;

namespace AutomationDrone.Tests.Services
{
    public class UserDataAndOwnershipTests : ServiceTestBase
    {
        FlightService Services => CreateFlightService();

        private const string ClassName = "UserDataAndOwnershipTests";
        private readonly ITestOutputHelper _output;

        public UserDataAndOwnershipTests(ITestOutputHelper output)
        {
            _output = output;
        }

        /* #1
         * Tests if user data has correct number of flights 
         * after creation. Expected 2 flights.
         */
        [Fact]
        public async Task CreateFlightsForUser_Persists()
        {
            _output.WriteLine($"{ClassName}: [Test #1] CreateFlightsForUser_Persists started.");
            // Single user
            var user = TestUser1();
            var flightDto1 = TestFlight();
            var flightDto2 = TestFlight(DateTime.UtcNow.AddDays(1));

            // Create 2 flights for the user
            await Services.CreateFlightAsync(user.UserId, flightDto1);
            await Services.CreateFlightAsync(user.UserId, flightDto2);

            // List flights for the user and verify count
            var flights = await Services.ListFlightsAsync(user.UserId);
            Assert.Equal(2, flights.Count);
        }

        /* #2
         * Tests that a user cannot access another user's flight.
         * Expected result is null.
         */
        [Fact]
        public async Task UserCannotAccesFlight()
        {
            _output.WriteLine($"{ClassName}: [Test #2] UserCannotAccesFlight started.");
            // 2 users
            var user1 = TestUser1();
            var user2 = TestUser2();

            // User 1 creates a flight
            var flightDto = TestFlight();
            var flight = await Services.CreateFlightAsync(user1.UserId, flightDto);

            // User 2 attempts to access User 1's flight
            var accessedFlight = await Services.GetFlightAsync(user2.UserId, flight.FlightId);

            Assert.Null(accessedFlight);
        }

        /* #3
         * Tests that user cannot add flight data to another user's flight.
         * Expected result is null.
         */
        [Fact]
        public async Task UserCannotCreateFlightData()
        {
            _output.WriteLine($"{ClassName}: [Test #3] UserCannotCreateFlightData started.");
            // 2 users
            var user1 = TestUser1();
            var user2 = TestUser2();

            // User 1 creates a flight
            var flightDto = TestFlight();
            var flight = await Services.CreateFlightAsync(user1.UserId, flightDto);

            // User 2 attempts to add flight data to User 1's flight
            var flightDataDto = TestFlightData();
            var createdFlightData = await Services.CreateFlightDataAsync(user2.UserId, flight.FlightId, flightDataDto);

            Assert.Null(createdFlightData);
        }

        /* #4
         * Tests that user cannot add locations to another user's flight data.
         * Expected result is false.
         */
        [Fact]
        public async Task UserCannotCreateLocations()
        {
            _output.WriteLine($"{ClassName}: [Test #4] UserCannotCreateLocations started.");
            // 2 users
            var user1 = TestUser1();
            var user2 = TestUser2();

            // User 1 creates a flight\
            var flightDto = TestFlight();
            var flight = await Services.CreateFlightAsync(user1.UserId, flightDto);

            // User 1 adds flight data
            var flightDataDto = TestFlightData();
            var flightData = await Services.CreateFlightDataAsync(user1.UserId, flight.FlightId, flightDataDto);

            // User 2 attempts to add locations to User 1's flight data
            var locationDto = TestLocationList();
            var createdLocation = await Services.AddLocationsAsync(user2.UserId, flight.FlightId, flightData!.FlightDataId, locationDto);

            Assert.False(createdLocation, "Location should not belong to user");
        }

        /* #5
         * Verify integrity of user data creations
         * and ownership.
         * Checks:
         *          - Flight creation
         *          - Flight data creation
         *          - Location addition
         *          - Ownership verification
         */
        [Fact]
        public async Task UserDataIntegrity()
        {
            _output.WriteLine($"{ClassName}: [Test #5] UserDataIntegrity started.");
            // Create single user
            var user = TestUser1();

            // Create flight
            var flightDto = TestFlight();
            var flight = await Services.CreateFlightAsync(user.UserId, flightDto);
            Assert.NotNull(flight);

            // Create flight data
            var flightDataDto = TestFlightData();
            var flightData = await Services.CreateFlightDataAsync(user.UserId, flight.FlightId, flightDataDto);
            Assert.NotNull(flightData);

            // Add locations
            var locationDto = TestLocationList();
            var createdLocation = await Services.AddLocationsAsync(user.UserId, flight.FlightId, flightData!.FlightDataId, locationDto);
            Assert.True(createdLocation);

            // Verify ownership using UserOwnershipService
            var ownFlight = await Ownership.FlightBelongsToUser(user.UserId, flight.FlightId);
            var ownFlightData = await Ownership.FlightDataBelongsToUser(user.UserId, flightData.FlightDataId);
            var ownLocation = await Ownership.LocationBelongsToUser(user.UserId, 1);

            Assert.True(ownFlight, "Flight should belong to user");
            Assert.True(ownFlightData, "Flight Data should belong to user");
            Assert.True(ownLocation, "Location should belong to user");
        }
    }
}
