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
        
        //* POST: api/image/{flightId}/images *//
        [HttpPost("{flightId:long}/images}")]
        public async Task<IActionResult> AddImageForFlightAsyc(
            long flightId,
            [FromForm] IFormFile file,
            [FromForm] long flightDataId,
            [FromForm] long locationId,
            CancellationToken ct)
        {
            if(file == null ||  file.Length == 0)
                return BadRequest("No file provided.");
            
            using var ms = new MemoryStream();
            await file.CopyToAsync(ms, ct);
            
            var dto = new CreateLocationImageDto(
                flightDataId,
                locationId,
                ms.ToArray(),
                file.ContentType);

            var success = await _imageService.AddImagesForFlightAsync(
                CurrentUserId,
                flightId,
                dto,
                ct);
            
            return success ? Created() : BadRequest("Failed to upload _imageService. Verify data.");
        }

        //* GET: api/image/{flightId}/images *//
        [HttpGet("{flightId:long}/images")]
        public async Task<IActionResult> GetImagesForFlightAsync(long flightId, CancellationToken ct)
        {
            var images = await _imageService.GetImagesForFlightAsync(CurrentUserId, flightId, ct);
            return Ok(images);
        }
    }
}