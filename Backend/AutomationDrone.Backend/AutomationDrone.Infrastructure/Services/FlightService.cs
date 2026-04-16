using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AutomationDrone.Infrastructure.Services
{

    public class FlightService : IFlightService
    {
        private readonly DroneDbContext _db;
        private readonly IUserOwnershipService _ownership;
        public FlightService(DroneDbContext db, IUserOwnershipService ownership)
        {
            _db = db;
            _ownership = ownership;
        }
        // Flights

        /*
         * Function: 
         *          - Creating a new flight entry for a user
         *          - If user is not present in AppUser table, create entry
         *          - If user exists, increment flight count
         *          - return created flight entity
         * Parameters: 
         *          - userId - The ID of the user creating the flight
         *          - flightCreateDto - DTO containing flight creation data
         */
        public async Task<Flight> CreateFlightAsync(string userId, long fieldId, FlightCreateDto flightCreateDto, CancellationToken ct = default)
        {
            var user = await _db.AppUsers.FindAsync(userId, ct);
            if(user is null) throw new Exception($"User {userId} not found");
            
            var flight = new Flight 
            { 
                FieldId = fieldId,
                UserId = user.UserId,
                FlightDateAndTime = flightCreateDto.FlightDateAndTime, 
                FlightName = string.IsNullOrEmpty(flightCreateDto.FlightName)
                    ? $"flight_{user.FlightCount}"
                    : flightCreateDto.FlightName
            };
            
            _db.Flights.Add(flight);
            
            // Increment flight count for existing user
            user.FlightCount++;
            
            await _db.SaveChangesAsync(ct);
            Console.WriteLine($"Added flight {flight.FlightId}");
                
            return flight;
        }

        /*
         * Function:
         *          - Null if flight does not belong to user
         *          - Retrieve a flight by its ID
         * Parameters:
         *          - userId - The ID of the user requesting the flight
         *          - flightId - The ID of the flight to retrieve
         */
        public async Task<Flight?> GetFlightAsync(string userId, long flightId, bool includeChildren = true, CancellationToken ct = default)
        {
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (!flightOwnershipStatus) return null;
            
            return await _db.Flights.AsNoTracking()
                .FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
        }

        /*
         * Function:
         *          - List all flights for field
         * Parameters:
         *          -
         *          -
         */
        public async Task<IReadOnlyList<Flight>> ListFlightsByFieldAsync(string userId, long fieldId, CancellationToken ct = default)
        {
            
            return await _db.Flights.AsNoTracking()
                .Where(f => f.FieldId == fieldId)
                .OrderByDescending(f => f.FlightDateAndTime)
                .ToListAsync(ct);
        }

        /*
         * Function:
         *          - List all flights for a user
         * Parameters:
         *          - userId - The ID of the user requesting the flight list
         */
        public async Task<IReadOnlyList<Flight>> ListFlightsByUserAsync(string userId, CancellationToken ct = default)
        {
            return await _db.Flights.AsNoTracking()
                .Where(f => f.UserId == userId)
                .OrderByDescending(f => f.FlightDateAndTime)
                .ToListAsync(ct);
        }

        /*
         * Function:
         *          - Update flight details
         *          - Return false if flight not found
         *          - Return null if flight does not belong to user
         * Parameters:
         *          - userId - The ID of the user requesting the update
         *          - flightId - The ID of the flight to update
         *          - flightUpdateDto - DTO containing updated flight 
         */
        public async Task<bool> UpdateFlightAsync(string userId, long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default)
        {
            var flight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (flight is null || !flightOwnershipStatus) return false;
            
            if(flightUpdateDto.FlightName is not null) flight.FlightName = flightUpdateDto.FlightName;
            if(flightUpdateDto.FlightDateAndTime is not null) flight.FlightDateAndTime = flightUpdateDto.FlightDateAndTime.Value;
            
            await _db.SaveChangesAsync(ct);
            return true;
        }

        /*
         * Function:
         *          - Delete a flight by its ID
         *          - Return false if flight not found
         *          - Return null if flight does not belong to user
         * Parameters:
         *          - userId - The ID of the user requesting the deletion
         *          - flightId - The ID of the flight to delete
         */
        public async Task<bool> DeleteFlightAsync(string userId, long flightId, CancellationToken ct = default)
        {
            var flight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (flight is null || !flightOwnershipStatus) return false;

            _db.Flights.Remove(flight);
            await _db.SaveChangesAsync(ct);
            return true;
        }
    }
}
