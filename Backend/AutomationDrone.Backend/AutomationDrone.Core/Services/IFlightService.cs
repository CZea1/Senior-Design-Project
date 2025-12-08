using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services
{
    public interface IFlightService
    {
        // Flight Methods
        Task<Flight> CreateFlightAsync(string userId, FlightCreateDto flightCreateDto, CancellationToken ct = default);
        Task<Flight?> GetFlightAsync(string userId, long flightId, bool IncludeChildren = true, CancellationToken ct = default);
        Task<IReadOnlyList<Flight>> ListFlightsAsync(string userId, CancellationToken ct = default);
        Task<bool> UpdateFlightAsync(string userId, long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default);
        Task<bool> DeleteFlightAsync(string userId, long flightId, CancellationToken ct = default);

        // Flight Data Methods
        Task<FlightData?> CreateFlightDataAsync(string userId, long flightId, FlightDataCreateDto dto, CancellationToken ct = default);
        Task<IReadOnlyList<FlightData>> ListFlightDataAsync(string userId, long flightId, CancellationToken ct = default);
        Task<FlightData?> GetFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);
        Task<bool> UpdateFlightDataAsync(string userId, long flightId, long flightDataId, FlightDataUpdateDto dto, CancellationToken ct = default);
        Task<bool> DeleteFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default);

        // Location Methods
        Task<bool> AddLocationsAsync(string userId, long flightId, long flightDataid, IEnumerable<LocationDto> points, CancellationToken ct = default);
        Task<Location?> GetLocationAsync(string userId, long flightId, long flightDataId, long locationId, CancellationToken ct = default);

        // Image Transfer Methods
        Task<bool> AddImagesForFlightAsync(string userId, long flightId, IEnumerable<CreateLocationImageDto> dtoArray, CancellationToken ct = default);

    }
}