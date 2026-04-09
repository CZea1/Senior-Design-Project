using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services;

public interface IFlightDataService
{
    // Flight Data Methods
    Task<FlightData?> CreateFlightDataAsync(string userId, long flightId, FlightDataCreateDto dto, CancellationToken ct = default);
    Task<IReadOnlyList<FlightData>> ListFlightDataAsync(string userId, long flightId, CancellationToken ct = default);
    Task<FlightData?> GetFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);
    Task<bool> UpdateFlightDataAsync(string userId, long flightId, long flightDataId, FlightDataUpdateDto dto, CancellationToken ct = default);
    Task<bool> DeleteFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);
}