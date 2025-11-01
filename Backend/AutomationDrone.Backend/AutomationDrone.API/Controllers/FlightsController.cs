using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using Microsoft.AspNetCore.Mvc;

namespace AutomationDrone.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FlightsController : ControllerBase
    {
        private readonly IFlightService _flightService;
        public FlightsController(IFlightService flightService)
        {
            _flightService = flightService;
        }

        // GET api/flights
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Flight>>> ListFlights(CancellationToken ct)
        {
            var flights = await _flightService.GetAllFlightsAsync(ct);
            return Ok(flights);
        }

        // GET api/flights/{id}
        [HttpGet("{id:long}")]
        public async Task<ActionResult<Flight>> GetFlight(long id, CancellationToken ct)
        {
            var flight = await _flightService.GetFlightAsync(id, IncludeChildren: true, ct);
            if(flight is null) return NotFound();
            return Ok(flight);
        }

        // POST api/flights
        [HttpPost]
        public async Task<ActionResult<Flight>> CreateFlight([FromBody] FlightCreateDto flightCreateDto, CancellationToken ct)
        {
            var flight = await _flightService.CreateFlightAsync(flightCreateDto, ct);
            return CreatedAtAction(nameof(GetFlight), new { id = flight.FlightId }, flight);
        }

        // PUT api/flights/{id}
        [HttpPut("{id:long}")]
        public async Task<ActionResult> UpdateFlightAsync(long flightId, [FromBody] FlightUpdateDto flightUpdateDto, CancellationToken ct)
        {
            return await _flightService.UpdateFlightAsync(flightId, flightUpdateDto, ct) 
                ? NoContent() 
                : NotFound();
        }

        // DELETE api/flights/{id}
        [HttpDelete("{id:long}")]
        public async Task<ActionResult> DeleteFlight(long flightId, CancellationToken ct)
        {
            return await _flightService.DeleteFlightAsync(flightId, ct)
                ? NoContent()
                : NotFound();
        }

        // POST api/flights/{flightId}/flightData/{flightDataId}/locations
        [HttpPost("{flightId:long}/flightData/{flightDataId:long}/locations")]
        public async Task<ActionResult> AddLocation(long flightId, long flightDataId, [FromBody] IEnumerable<LocationDto> locations, CancellationToken ct)
        {
            return await _flightService.AddLocationsAsync(flightId, flightDataId, locations, ct)
                ? NoContent()
                : NotFound();
        }
    }
}
