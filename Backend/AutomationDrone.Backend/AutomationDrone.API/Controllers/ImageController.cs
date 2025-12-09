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

        public class ImageUploadRequest
        {
            public IFormFile[] Files {get; set;} = [];
            public long[] FlightDataId { get; set; } = [];
            public long[] LocationId { get; set; } = [];
        }
        
        //* Image Transfer Endpoints *//
        [HttpPost("{flightId:long}/images")]
        public async Task<IActionResult> AddImagesForFlightAsync(
            long flightId,
            [FromForm] ImageUploadRequest uploadRequest,
            CancellationToken ct)
        {
            
            var files =  uploadRequest.Files;
            var flightDataId = uploadRequest.FlightDataId;
            var locationId = uploadRequest.LocationId;
            
            if(files.Length != flightDataId.Length || files.Length != locationId.Length)
            {
                return BadRequest("Files, FlightDataId, and LocationId arrays must have the same length.");
            }

            var dtoList = new List<CreateLocationImageDto>();

            // Loop through each file and create corresponding DTO
            for (int i = 0; i < files.Length; i++)
            {
                // Read file into byte array
                using var ms = new MemoryStream();
                await files[i].CopyToAsync(ms, ct);
                var fileBytes = ms.ToArray();

                // Create DTO
                var dto = new CreateLocationImageDto(
                    flightDataId[i],
                    locationId[i],
                    fileBytes,
                    files[i].ContentType
                );

                dtoList.Add(dto);
            }

            var success = await _imageService.AddImagesForFlightAsync(
                CurrentUserId, 
                flightId, 
                dtoList, 
                ct);

            return success ? Ok() : BadRequest("Failed to create images.");
        }
    }
}