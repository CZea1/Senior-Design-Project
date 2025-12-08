using System.Security.Claims;
using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AutomationDrone.API.Controllers
{
    [Authorize(AuthenticationSchemes = "Bearer")]
    [ApiController]
    [Route("api/[controller]")]
    public class ImageController : ControllerBase
    {
        private readonly IImageService _imageService;

        public ImageController(IImageService imageService)
        {
            _imageService = imageService;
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

            var success = await _imageService.AddImagesForFlightAsync(
                CurrentUserId, 
                flightId, 
                dtoList, 
                ct);

            return success ? Ok() : Unauthorized();
        }
    }
}