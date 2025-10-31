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
        Task<IReadOnlyList<Flight>> GetAllFlightsAsync(CancellationToken ct = default);
        Task<bool> UpdateFlightAsync(long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default);
        Task<bool> DeleteFlightAsync(long flightId, CancellationToken ct = default);

        Task<bool> AddLocationsAsync(long flightId, long flightDataid, IEnumerable<LocationDto> points, CancellationToken ct = default);
    }
}
