using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace AutomationDrone.API.Controllers
{
    [Authorize(AuthenticationSchemes = "Bearer")]
    [ApiController]
    [Route("api/[controller]")]
    public class FlightsController : ControllerBase
    {
        private readonly IFlightService _flightService;
        private readonly IFlightDataService _flightDataService;
        public FlightsController(IFlightService flightService, IFlightDataService flightDataService)
        {
            _flightService = flightService;
            _flightDataService = flightDataService;
        }

        // Get the current authenticated user's UserId from the JWT token
        private string CurrentUserId
        {
            get
            {
                var userId = User.FindFirst("sub")?.Value
                     ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    throw new Exception("User ID not found in token.");
                }
                return userId;
            }
        }

        //* Flight Endpoints *//
        
        // POST api/flights/field/{fieldId}
        [HttpPost("field/{fieldId:long}")]
        public async Task<ActionResult<Flight>> CreateFlight([FromBody] FlightCreateDto flightCreateDto, long fieldId, CancellationToken ct)
        {
            var flight = await _flightService.CreateFlightAsync(CurrentUserId, fieldId, flightCreateDto, ct);
            
            return CreatedAtAction(nameof(GetFlight), new { flightId = flight.FlightId }, flight);
        }
        
        // GET api/flights/field/{fieldId}
        [HttpGet("field/{fieldId:long}")]
        public async Task<ActionResult<IEnumerable<Flight>>> ListFlights(long fieldId, CancellationToken ct)
        {
            var flights = await _flightService.ListFlightsByFieldAsync(CurrentUserId, fieldId, ct);
            
            return Ok(flights);
        }

        // GET api/flights/{flightId}
        [HttpGet("{flightId:long}")]
        public async Task<ActionResult<Flight>> GetFlight(long flightId, CancellationToken ct)
        {
            var flight = await _flightService.GetFlightAsync(CurrentUserId, flightId, IncludeChildren: true, ct);
            
            if(flight is null) return Unauthorized();
            
            return Ok(flight);
        }
        
        // GET api/flights
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Flight>>> ListFlightsByUser(CancellationToken ct)
        {
            var flights = await _flightService.ListFlightsByUserAsync(CurrentUserId, ct);
            
            return Ok(flights);
        }

        // PUT api/flights/{flightId}
        [HttpPut("{flightId:long}")]
        public async Task<ActionResult> UpdateFlightAsync(long flightId, [FromBody] FlightUpdateDto flightUpdateDto, CancellationToken ct)
        {
            return await _flightService.UpdateFlightAsync(CurrentUserId, flightId, flightUpdateDto, ct) 
                ? NoContent() 
                : NotFound();
        }

        // DELETE api/flights/{flightId}
        [HttpDelete("{flightId:long}")]
        public async Task<ActionResult> DeleteFlight(long flightId, CancellationToken ct)
        {
            return await _flightService.DeleteFlightAsync(CurrentUserId, flightId, ct)
                ? NoContent()
                : NotFound();
        }

        //* Flight Data Endpoints *//
        
        // POST api/flights/{flightId}/flightData
        [HttpPost("{flightId:long}/flightData")]
        public async Task<ActionResult<FlightData>> CreateFlightData(long flightId, [FromBody] FlightDataDtos.FlightDataCreateDto flightDataCreateDrto, CancellationToken ct)
        {
            var flightData = await _flightDataService.CreateFlightDataAsync(CurrentUserId, flightId, flightDataCreateDrto, ct);
            
            if (flightData is null) return NotFound("Flight not found");
            
            return CreatedAtAction(nameof(GetFlightData), new { flightId, flightDataId = flightData.FlightDataId }, flightData);
        }
        
        // GET api/flights/{flightId}/flightData/{flightDataId}
        [HttpGet("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult<FlightData>> GetFlightData(long flightId, long flightDataId, CancellationToken ct)
        {
            var flightData = await _flightDataService.GetFlightDataAsync(CurrentUserId, flightId, flightDataId, ct);
            
            return flightData is null ? NotFound() : Ok(flightData);
        }
        
        // GET api/flights/{flightId}/flightData/{flightDataId}
        [HttpGet("{flightId:long}/flightData/Intersections/{flightDataId:long}")]
        public async Task<ActionResult<FlightData>> GetFlightDataAndIntersections(long flightId, long flightDataId, CancellationToken ct)
        {
            var flightData = await _flightDataService.GetFlightDataWithIntersectionsAsync(CurrentUserId, flightId, flightDataId, ct);
            
            return flightData is null 
                ? NotFound() 
                : Ok(flightData);
        }

        // PUT api/flights/{flightId}/flightData/{flightDataId}
        [HttpPut("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult> UpdateFlightData(long flightId, long flightDataId, [FromBody] FlightDataDtos.FlightDataUpdateDto flightDataUpdateDto, CancellationToken ct)
        {
            return await _flightDataService.UpdateFlightDataAsync(CurrentUserId, flightId, flightDataId, flightDataUpdateDto, ct)
                ? NoContent()
                : NotFound();
        }

        // DELETE api/flights/{flightId}/flightData/{flightDataId}
        [HttpDelete("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult> DeleteFlightData(long flightId, long flightDataId, CancellationToken ct)
        {
            return await _flightDataService.DeleteFlightDataAsync(CurrentUserId, flightId, flightDataId, ct)
                ? NoContent()
                : NotFound();
        }

        //* Intersection Endpoints *//
        
        // POST api/flights/{flightId}/flightData/{flightDataId}/locations
        [HttpPost("{flightId:long}/flightData/{flightDataId:long}/locations")]
        public async Task<ActionResult> AddLocation(long flightId, long flightDataId, [FromBody] IEnumerable<LocationDto> locations, CancellationToken ct)
        {
            return await _flightService.AddLocationsAsync(CurrentUserId, flightId, flightDataId, locations, ct)
                ? NoContent()
                : NotFound();
        }

        // GET api/flights/{flightId}/flightData/{flightDataId}/locations/{locationId}
        [HttpGet("{flightId:long}/flightData/{flightDataId:long}/locations/{locationId:long}")]
        public async Task<ActionResult<Intersection>> GetLocation(long flightId, long flightDataId, long locationId, CancellationToken ct)
        {
            var location = await _flightService.GetLocationAsync(CurrentUserId, flightId, flightDataId, locationId, ct);
            return location is null ? NotFound() : Ok(location);
        }

        
    }
}
