using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Core.Services
{
    public interface IFlightService
    {
        // Flight Methods
        Task<Flight> CreateFlightAsync(FlightCreateDto flightCreateDto, CancellationToken ct = default);
        Task<Flight?> GetFlightAsync(long flightId, bool IncludeChildren = true, CancellationToken ct = default);
        Task<IReadOnlyList<Flight>> ListFlightsAsync(CancellationToken ct = default);
        Task<bool> UpdateFlightAsync(long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default);
        Task<bool> DeleteFlightAsync(long flightId, CancellationToken ct = default);

        // Flight Data Methods
        Task<FlightData?> CreateFlightDataAsync(long flightId, FlightDataCreateDto dto, CancellationToken ct = default);
        Task<IReadOnlyList<FlightData>> ListFlightDataAsync(long flightId, CancellationToken ct = default);
        Task<FlightData?> GetFlightDataAsync(long flightId, long flightDataId, CancellationToken ct = default);
        Task<bool> UpdateFlightDataAsync(long flightId, long flightDataId, FlightDataUpdateDto dto, CancellationToken ct = default);
        Task<bool> DeleteFlightDataAsync(long flightId, long flightDataId, CancellationToken ct = default);

        // Location Methods
        Task<bool> AddLocationsAsync(long flightId, long flightDataid, IEnumerable<LocationDto> points, CancellationToken ct = default);
    }
}
