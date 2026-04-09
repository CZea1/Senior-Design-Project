using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services
{
    public interface IFlightService
    {
        // Flight Methods
        Task<Flight> CreateFlightAsync(string userId, long fieldId, FlightCreateDto flightCreateDto, CancellationToken ct = default);
        Task<Flight?> GetFlightAsync(string userId, long flightId, bool IncludeChildren = true, CancellationToken ct = default);
        Task<IReadOnlyList<Flight>> ListFlightsByFieldAsync(string userId, long fieldId, CancellationToken ct = default);
        Task<IReadOnlyList<Flight>> ListFlightsByUserAsync(string userId, CancellationToken ct = default);
        Task<bool> UpdateFlightAsync(string userId, long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default);
        Task<bool> DeleteFlightAsync(string userId, long flightId, CancellationToken ct = default);

        // Location Methods
        Task<bool> AddLocationsAsync(string userId, long flightId, long flightDataid, IEnumerable<LocationDto> points, CancellationToken ct = default);
        Task<Intersection?> GetLocationAsync(string userId, long flightId, long flightDataId, long locationId, CancellationToken ct = default);
    }
}