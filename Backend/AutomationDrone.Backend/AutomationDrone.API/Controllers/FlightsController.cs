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

        //* Flight Endpoints *//
        // GET api/flights
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Flight>>> ListFlights(CancellationToken ct)
        {
            var flights = await _flightService.ListFlightsAsync(ct);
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
        [HttpPut("{flightId:long}")]
        public async Task<ActionResult> UpdateFlightAsync(long flightId, [FromBody] FlightUpdateDto flightUpdateDto, CancellationToken ct)
        {
            return await _flightService.UpdateFlightAsync(flightId, flightUpdateDto, ct) 
                ? NoContent() 
                : NotFound();
        }

        // DELETE api/flights/{flightId}
        [HttpDelete("{flightId:long}")]
        public async Task<ActionResult> DeleteFlight(long flightId, CancellationToken ct)
        {
            return await _flightService.DeleteFlightAsync(flightId, ct)
                ? NoContent()
                : NotFound();
        }

        //* Flight Data Endpoints *//
        // GET api/flights/{flightId}/flightData/{flightDataId}
        [HttpGet("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult<FlightData>> GetFlightData(long flightId, long flightDataId, CancellationToken ct)
        {
            var flightData = await _flightService.GetFlightDataAsync(flightId, flightDataId, ct);
            return flightData is null ? NotFound() : Ok(flightData);
        }

        // GET api/flights/{flightId}/flightData
        [HttpGet("{flightId:long}/flightData")]
        public async Task<ActionResult<IEnumerable<FlightData>>> GetAllFlightData(long flightId, CancellationToken ct)
        {
            var flightDataList = await _flightService.ListFlightDataAsync(flightId, ct);
            return Ok(flightDataList);
        }

        // POST api/flights/{flightId}/flightData
        [HttpPost("{flightId:long}/flightData")]
        public async Task<ActionResult<FlightData>> CreateFlightData(long flightId, [FromBody] FlightDataCreateDto flightDataCreateDrto, CancellationToken ct)
        {
            var flightData = await _flightService.CreateFlightDataAsync(flightId, flightDataCreateDrto, ct);
            if (flightData is null) return NotFound("Flight not found");
            return CreatedAtAction(nameof(GetFlightData), new { flightId, flightDataId = flightData.FlightDataId }, flightData);
        }

        // PUT api/flights/{flightId}/flightData/{flightDataId}
        [HttpPut("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult> UpdateFlightData(long flightId, long flightDataId, [FromBody] FlightDataUpdateDto flightDataUpdateDto, CancellationToken ct)
        {
            return await _flightService.UpdateFlightDataAsync(flightId, flightDataId, flightDataUpdateDto, ct)
                ? NoContent()
                : NotFound();
        }

        // DELETE api/flights/{flightId}/flightData/{flightDataId}
        [HttpDelete("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult> DeleteFlightData(long flightId, long flightDataId, CancellationToken ct)
        {
            return await _flightService.DeleteFlightDataAsync(flightId, flightDataId, ct)
                ? NoContent()
                : NotFound();
        }

        //* Location Endpoints *//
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
