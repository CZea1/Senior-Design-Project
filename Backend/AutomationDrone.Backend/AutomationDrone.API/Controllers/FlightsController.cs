using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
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
        public FlightsController(IFlightService flightService)
        {
            _flightService = flightService;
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
        // GET api/flights
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Flight>>> ListFlights(CancellationToken ct)
        {
            var flights = await _flightService.ListFlightsAsync(CurrentUserId, ct);
            return Ok(flights);
        }

        // GET api/flights/{id}
        [HttpGet("{id:long}")]
        public async Task<ActionResult<Flight>> GetFlight(long id, CancellationToken ct)
        {
            var flight = await _flightService.GetFlightAsync(CurrentUserId, id, IncludeChildren: true, ct);
            if(flight is null) return Unauthorized();
            return Ok(flight);
        }

        // POST api/flights
        [HttpPost]
        public async Task<ActionResult<Flight>> CreateFlight([FromBody] FlightCreateDto flightCreateDto, CancellationToken ct)
        {
            var flight = await _flightService.CreateFlightAsync(CurrentUserId, flightCreateDto, ct);
            return CreatedAtAction(nameof(GetFlight), new { id = flight.FlightId }, flight);
        }

        // PUT api/flights/{id}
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
        // GET api/flights/{flightId}/flightData/{flightDataId}
        [HttpGet("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult<FlightData>> GetFlightData(long flightId, long flightDataId, CancellationToken ct)
        {
            var flightData = await _flightService.GetFlightDataAsync(CurrentUserId, flightId, flightDataId, ct);
            return flightData is null ? NotFound() : Ok(flightData);
        }

        // GET api/flights/{flightId}/flightData
        [HttpGet("{flightId:long}/flightData")]
        public async Task<ActionResult<IEnumerable<FlightData>>> GetAllFlightData(long flightId, CancellationToken ct)
        {
            var flightDataList = await _flightService.ListFlightDataAsync(CurrentUserId, flightId, ct);
            return Ok(flightDataList);
        }

        // POST api/flights/{flightId}/flightData
        [HttpPost("{flightId:long}/flightData")]
        public async Task<ActionResult<FlightData>> CreateFlightData(long flightId, [FromBody] FlightDataCreateDto flightDataCreateDrto, CancellationToken ct)
        {
            var flightData = await _flightService.CreateFlightDataAsync(CurrentUserId, flightId, flightDataCreateDrto, ct);
            if (flightData is null) return NotFound("Flight not found");
            return CreatedAtAction(nameof(GetFlightData), new { flightId, flightDataId = flightData.FlightDataId }, flightData);
        }

        // PUT api/flights/{flightId}/flightData/{flightDataId}
        [HttpPut("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult> UpdateFlightData(long flightId, long flightDataId, [FromBody] FlightDataUpdateDto flightDataUpdateDto, CancellationToken ct)
        {
            return await _flightService.UpdateFlightDataAsync(CurrentUserId, flightId, flightDataId, flightDataUpdateDto, ct)
                ? NoContent()
                : NotFound();
        }

        // DELETE api/flights/{flightId}/flightData/{flightDataId}
        [HttpDelete("{flightId:long}/flightData/{flightDataId:long}")]
        public async Task<ActionResult> DeleteFlightData(long flightId, long flightDataId, CancellationToken ct)
        {
            return await _flightService.DeleteFlightDataAsync(CurrentUserId, flightId, flightDataId, ct)
                ? NoContent()
                : NotFound();
        }

        //* Location Endpoints *//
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
        public async Task<ActionResult<Location>> GetLocation(long flightId, long flightDataId, long locationId, CancellationToken ct)
        {
            var location = await _flightService.GetLocationAsync(CurrentUserId, flightId, flightDataId, locationId, ct);
            return location is null ? NotFound() : Ok(location);
        }

        //* Image Transfer Endpoints *//
        [HttpPost("{flightId:long}/images")]
        public async Task<IActionResult> AddImagesForFlightAsync(
            long flightId,
            [FromForm] IFormFile[] Files,
            [FromForm] long[] FlightDataId,
            [FromForm] long[] LocationId,
            CancellationToken ct)
        {
            if(Files.Length != FlightDataId.Length || Files.Length != LocationId.Length)
            {
                return BadRequest("Files, FlightDataId, and LocationId arrays must have the same length.");
            }

            var dtoList = new List<CreateLocationImageDto>();

            // Loop through each file and create corresponding DTO
            for (int i = 0; i < Files.Length; i++)
            {
                // Read file into byte array
                using var ms = new MemoryStream();
                await Files[i].CopyToAsync(ms, ct);
                var fileBytes = ms.ToArray();

                // Create DTO
                var dto = new CreateLocationImageDto(
                    FlightDataId[i],
                    LocationId[i],
                    fileBytes,
                    Files[i].ContentType
                );

                dtoList.Add(dto);
            }

            var success = await _flightService.AddImagesForFlightAsync(
                CurrentUserId, 
                flightId, 
                dtoList, 
                ct);

            return success ? Ok() : Unauthorized();
        }
    }
}
