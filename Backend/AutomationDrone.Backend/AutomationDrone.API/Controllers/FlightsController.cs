using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Text.Json;

namespace AutomationDrone.API.Controllers
{
    [Authorize(AuthenticationSchemes = "Bearer")]
    [ApiController]
    [Route("api/[controller]")]
    public class FlightsController : ControllerBase
    {
        private readonly IFlightService _flightService;
        private readonly IFlightDataService _flightDataService;
        private readonly IIntersectionService _intersectionService;
        public FlightsController(IFlightService flightService, IFlightDataService flightDataService, IIntersectionService intersectionService)
        {
            _flightService = flightService;
            _flightDataService = flightDataService;
            _intersectionService = intersectionService;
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

        // Get the current authenticated client's scope from the JWT token
        private string CurrentScope
        {
            get
            {
                var scope = User.FindFirst("scope")?.Value;
                if (string.IsNullOrEmpty(scope))
                {
                    throw new Exception("Scope not found in token.");
                }
                return scope;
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
        public async Task<ActionResult<FlightData>> CreateFlightData(long flightId, [FromBody] FlightDataDtos.FlightDataCreateDto flightDataCreateDto, CancellationToken ct)
        {
            var flightData = await _flightDataService.CreateFlightDataAsync(CurrentUserId, flightId, flightDataCreateDto, ct);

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
        [HttpGet("{flightId:long}/flightData/{flightDataId:long}/Intersections")]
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

        // POST api/flights/flightData/{flightDataId}/intersections
        [HttpPost("flightData/{flightDataId:long}/intersections")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult> AddLocation(
            long flightDataId,
            [FromForm] string intersectionData,
            [FromForm] IFormFile[] images,
            CancellationToken ct)
        {
            var dto = JsonSerializer.Deserialize<List<IntersectionCreateDto>>(intersectionData);
            if(dto is null) return BadRequest("Invalid intersection data");

            var streams = images.Select(i => i.OpenReadStream()).ToList();
            var fileNames = images.Select(i => i.FileName).ToList();

            try
            {
                return await _intersectionService.AddIntersectionsAsync(CurrentUserId, flightDataId, dto, streams, fileNames, ct)
                    ? NoContent()
                    : NotFound();
            }
            finally
            {
                streams.ForEach(stream => stream.Dispose());
            }
        }

        // GET api/flights/flightData/{flightDataId}/intersections
        [HttpGet("flightData/{flightDataId:long}/intersections")]
        public async Task<ActionResult<Intersection>> GetLocation(long flightDataId, CancellationToken ct)
        {
            var intersections = await _intersectionService.GetIntersectionsAsync(CurrentUserId, flightDataId, ct);
            return Ok(intersections);
        }

        // GET api/flights/intersections/images/{processed}
        [HttpGet("intersections/{intersectionId:long}/image/{processed:bool}")]
        public async Task<ActionResult<Stream>> GetIntersectionImage(long intersectionId, bool processed,
            CancellationToken ct)
        {
            var imageStream =
                await _intersectionService.GetIntersectionImageAsync(CurrentUserId, intersectionId, processed, ct);
            if (imageStream is null) return NotFound("Intersection image not found");

            return Ok(imageStream);
        }

        // GET api/flights/intersection_queue *** Used by AI service, not frontend ***
        // Gets the next pending intersection
        // Requires AI service scope
        [Authorize(AuthenticationSchemes = "Bearer", Policy = "AIWorkerScope")]
        [HttpGet("intersection_queue")]
        public async Task<ActionResult<Intersection>> GetNextPendingIntersection(CancellationToken ct)
        {
            var intersection = await _intersectionService.GetNextPendingIntersectionAsync(ct);
            if (intersection is null) return NotFound();
            return Ok(intersection);
        }



        // GET api/flights/intersection_queue/{intersectionId}
        // Gets the image for an intersection in the queue.
        // This is the same as api/flights/intersections/images/{processed},
        // but authenticates under the AIWorkerScope.
        [Authorize(AuthenticationSchemes = "Bearer", Policy = "AIWorkerScope")]
        [HttpGet("intersection_queue/{intersectionId:long}")]
        public async Task<ActionResult<Stream>> GetIntersectionImageWorker(long intersectionId, bool processed,
            CancellationToken ct)
        {
            var imageStream =
                await _intersectionService.GetIntersectionImageAsync(intersectionId, processed, ct);
            if (imageStream is null) return NotFound("Intersection image not found");

            return Ok(imageStream);
        }

        // DELETE api/flights/intersection_queue/{intersectionId:long}
        // Removes an intersection from the queue. This will be called by the AI service
        // when it begins processing an intersection (so if we have multiple workers,
        // others won't work on it).
        [Authorize(AuthenticationSchemes = "Bearer", Policy = "AIWorkerScope")]
        [HttpDelete("intersection_queue/{intersectionId:long}")]
        public async Task<ActionResult> RemoveIntersectionFromQueue(
            long intersectionId,
            CancellationToken ct)
        {
            var result = await _intersectionService.UpdateIntersectionStatusAsync(intersectionId, IntersectionProcessStatus.Pending, IntersectionProcessStatus.Processing, ct);
            if (!result) return BadRequest();
            return Ok();
        }

        // PUT api/flights/flightData/{flightDataId} *** This is probably to be used for AI, not client ***
        [Authorize(AuthenticationSchemes = "Bearer", Policy = "AIWorkerScope")]
        [HttpPut("flightData/{flightDataId:long}/intersections")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<bool>> ProcessIntersectionData(
            long flightDataId,
            [FromForm] string intersectionData,
            [FromForm] IFormFile[] images,
            CancellationToken ct)
        {
            var intersections = JsonSerializer.Deserialize<List<IntersectionUpdateDto>>(intersectionData);
            if (intersections is null) return BadRequest("Invalid intersection data");

            var streams = images.Select(i => i.OpenReadStream()).ToList();
            var fileNames = images.Select(i => i.FileName).ToList();

            try
            {
                return await _intersectionService.ProcessIntersectionsAsync(flightDataId, intersections,
                    streams, fileNames, ct)
                    ? NoContent()
                    : NotFound();
            }
            finally
            {
                streams.ForEach(stream => stream.Dispose());
            }


        }

    }
}
