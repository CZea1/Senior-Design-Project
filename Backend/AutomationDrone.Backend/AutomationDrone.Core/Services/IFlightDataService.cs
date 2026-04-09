using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services;

public interface IFlightDataService
{
    // Flight Data Methods
    Task<FlightData?> CreateFlightDataAsync(string userId, long flightId, FlightDataDtos.FlightDataCreateDto dto, CancellationToken ct = default);
    Task<FlightData?> GetFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);
    Task<FlightData?> GetFlightDataWithIntersectionsAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);
    Task<bool> UpdateFlightDataAsync(string userId, long flightId, long flightDataId, FlightDataDtos.FlightDataUpdateDto dto, CancellationToken ct = default);
    Task<bool> DeleteFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);
}