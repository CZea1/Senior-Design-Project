using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.Extensions.Configuration;
using static AutomationDrone.Infrastructure.Utils;

namespace AutomationDrone.Infrastructure.Services;

public class ImageService :  IImageService
{

    private readonly DroneDbContext _db;
    private readonly IUserOwnershipService _ownership;
    private readonly string _baseImagePath;

    public ImageService(DroneDbContext db, IUserOwnershipService ownership, IConfiguration config)
    {
        _db = db;
        _ownership = ownership;
        _baseImagePath = config["ImageStorage:BasePath"]!;
    }
    
    /*
         * Function:
         *          - Receive images for a specific flight based on FlightId
         *          - Match images to locations using LocationId
         *          - Store images in file system and save paths in database
         *          - Forward unprocessed images to AI service for analysis
         * Parameters:
         *          - userId -The ID of the user uploading the images
         *          TODO: Complete Parameters
         *          
         * Example folder location: /srv/drone-images/flights/{flightId}/{flightDataId}/{locationId}/original.jpg
         *                          /srv/drone-images/flights/{flightId}/{flightDataId}/{locationId}/processed.jpg
         */
        public async Task<bool> AddImagesForFlightAsync(string userId, long flightId, IEnumerable<CreateLocationImageDto> dtoArray, CancellationToken ct = default)
        {
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if(!flightOwnershipStatus) return false;
            
            foreach (var imageDto in dtoArray)
            {

                // Construct folder path
                // *drone-images/flights/{flightId}/{flightDataId}/{locationId}*
                var folder = Path.Combine(
                    _baseImagePath,
                    "flights", 
                    flightId.ToString(), 
                    imageDto.FlightDataId.ToString(), 
                    imageDto.LocationId.ToString());

                // Create directory if it doesn't exist
                Directory.CreateDirectory(folder);

                // Construct file path for original image
                var filePath = Path.Combine(
                    folder,
                    "original" + GetFileExtension(imageDto.ContentType));

                // Write image to disk
                await File.WriteAllBytesAsync(filePath, imageDto.ImageBytes, ct);

                // Create LocationImage entity
                var locationImage = new LocationImage
                {
                    OriginalImagePath = filePath,
                    UserId = userId,
                    LocationId = imageDto.LocationId,
                    FlightDataId = imageDto.FlightDataId
                };

                _db.LocationImages.Add(locationImage);
            }

            await _db.SaveChangesAsync(ct);
            return true;
        }
}