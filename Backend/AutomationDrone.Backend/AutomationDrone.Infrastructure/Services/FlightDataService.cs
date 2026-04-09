using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;

namespace AutomationDrone.Infrastructure.Services;

public class FlightDataService : IFlightDataService
{
    private readonly DroneDbContext _db;
    
    public FlightDataService(DroneDbContext db)
    {
        _db = db;
    }


    public Task<FlightData?> CreateFlightDataAsync(string userId, long flightId, FlightDataCreateDto dto, CancellationToken ct = default)
    {
        throw new NotImplementedException();
    }

    public Task<IReadOnlyList<FlightData>> ListFlightDataAsync(string userId, long flightId, CancellationToken ct = default)
    {
        throw new NotImplementedException();
    }

    public Task<FlightData?> GetFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default)
    {
        throw new NotImplementedException();
    }

    public Task<bool> UpdateFlightDataAsync(string userId, long flightId, long flightDataId, FlightDataUpdateDto dto,
        CancellationToken ct = default)
    {
        throw new NotImplementedException();
    }

    public Task<bool> DeleteFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default)
    {
        throw new NotImplementedException();
    }
}