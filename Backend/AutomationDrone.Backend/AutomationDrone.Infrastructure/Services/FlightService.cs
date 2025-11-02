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
        public FlightService(DroneDbContext db)
        {
            _db = db;
        }

        // Flights
        public async Task<Flight> CreateFlightAsync(FlightCreateDto flightCreateDto, CancellationToken ct = default)
        {
            var flight = new Flight { FlightDateAndTime = flightCreateDto.FlightDateAndTime};
            _db.Flights.Add(flight);
            await _db.SaveChangesAsync(ct);
            return flight;
        }

        public async Task<Flight?> GetFlightAsync(long flightId, bool IncludeChildren = true, CancellationToken ct = default)
        {
            IQueryable<Flight> query = _db.Flights.AsNoTracking();
            if (IncludeChildren)
            {
                query = query.Include(f => f.FlightData)
                    .ThenInclude(fd => fd.Locations);
            }
            return await query.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
        }

        public async Task<IReadOnlyList<Flight>> ListFlightsAsync(CancellationToken ct = default)
        {
            return await _db.Flights.AsNoTracking().OrderByDescending(f => f.FlightDateAndTime).ToListAsync(ct);
        }

        public async Task<bool> UpdateFlightAsync(long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default)
        {
            var flight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
            if (flight is null) return false;
            flight.FlightDateAndTime = flightUpdateDto.FlightDateAndTime;
            await _db.SaveChangesAsync(ct);
            return true;
        }

        public async Task<bool> DeleteFlightAsync(long flightId, CancellationToken ct = default)
        {
            var flight = _db.Flights.FirstOrDefault(f => f.FlightId == flightId);
            if (flight is null) return false;
            _db.Flights.Remove(flight);
            await _db.SaveChangesAsync(ct);
            return true;
        }

        // Flight Data
        public async Task<FlightData?> CreateFlightDataAsync(long flightId, FlightDataCreateDto flightDataCreateDto, CancellationToken ct = default)
        {
            var flight = await _db.Flights.AsNoTracking().FirstOrDefaultAsync(f => f.FlightId == flightId);
            if (flight is null) return null;

            var flightData = new FlightData
            { FlightId = flightId,
              StartBattery = flightDataCreateDto.Startbattery,
              EndBattery = flightDataCreateDto.EndBattery,
              FlightStartTime = flightDataCreateDto.FlightStartTime,
              FlightEndTime = flightDataCreateDto.FlightEndTime,
              Flight = flight
            };

            _db.FlightData.Add(flightData);
            await _db.SaveChangesAsync(ct);
            return flightData;
        }

        public async Task<FlightData?> GetFlightDataAsync(long flightId, long flightDataId, CancellationToken ct = default)
        {
            return await _db.FlightData.AsNoTracking()
                .Include(fd => fd.Locations)
                .FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId && fd.FlightId == flightId, ct);
        }

        public async Task<IReadOnlyList<FlightData>> ListFlightDataAsync(long flightId, CancellationToken ct = default)
        {
            return await _db.FlightData.AsNoTracking()
                .Where(fd => fd.FlightId == flightId)
                .OrderBy(fd => fd.FlightStartTime)
                .ToListAsync(ct);

        }

        public async Task<bool> UpdateFlightDataAsync(long flightId, long flightDataId, FlightDataUpdateDto flightDataToUpdateDto, CancellationToken ct = default)
        {
            var flightData = await _db.FlightData.FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId && fd.FlightId == flightId, ct);
            if (flightData is null) return false;

            flightData.StartBattery = flightDataToUpdateDto.Startbattery;
            flightData.EndBattery = flightDataToUpdateDto.EndBattery;
            flightData.FlightStartTime = flightDataToUpdateDto.FlightStartTime;
            flightData.FlightEndTime = flightDataToUpdateDto.FlightEndTime;

            await _db.SaveChangesAsync(ct);
            return true;
        }

        public async Task<bool> DeleteFlightDataAsync(long flightId, long flightDataId, CancellationToken ct = default)
        {
            var flightData = await _db.FlightData.FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId && fd.FlightId == flightId, ct);
            if (flightData is null) return false;

            _db.FlightData.Remove(flightData);
            await _db.SaveChangesAsync(ct);
            return true;
        }

        // Locations
        public async Task<bool> AddLocationsAsync(long flightId, long flightDataid, IEnumerable<LocationDto> loc, CancellationToken ct = default)
        {
            var flightData = await _db.FlightData.AsNoTracking()
                .FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataid && fd.FlightId == flightId, ct);
            if (flightData is null) return false;

            var locations = loc.Select(p => new Location
            {
                Latitude = p.Latitude,
                Longitude = p.Longitude,
                AltitudeInMeters = p.AltitudeInMeters,
                Timestamp = p.Timestamp,
                FlightDataId = flightDataid,
                FlightData = flightData
            }).ToList();
            
            _db.Locations.AddRange(locations);
            await _db.SaveChangesAsync(ct);
            return true;
        }
    }
}
