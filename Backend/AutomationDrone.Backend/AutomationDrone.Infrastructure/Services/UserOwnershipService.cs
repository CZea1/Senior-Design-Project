using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AutomationDrone.Infrastructure.Services
{
    public class UserOwnershipService : IUserOwnershipService
    {
        private readonly DroneDbContext _db;
        public UserOwnershipService(DroneDbContext db)
        {
            _db = db;
        }
        public async Task<bool> FlightBelongsToUser(string userId, long flightId, CancellationToken ct = default)
        {
            return await _db.Flights.AnyAsync(f => f.FlightId == flightId && f.UserId == userId, ct);
        }

        public async Task<bool> FlightDataBelongsToUser(string userId, long flightDataId, CancellationToken ct = default)
        {
            return await _db.FlightData.AnyAsync(fd => fd.FlightDataId == flightDataId && fd.UserId == userId, ct);
        }

        public async Task<bool> LocationBelongsToUser(string userId, long intersectionId, CancellationToken ct = default)
        {
            return await _db.Intersections.AnyAsync(l => l.IntersectionId == intersectionId && l.UserId == userId, ct);
        }
    }
}
