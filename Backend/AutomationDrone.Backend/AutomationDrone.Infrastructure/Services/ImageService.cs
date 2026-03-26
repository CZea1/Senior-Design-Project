using System.Reflection.Metadata.Ecma335;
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
        if (string.IsNullOrEmpty(_baseImagePath))
            throw new InvalidOperationException("ImageStorage:BasePath is not configured");
    }
    
    /*
         * Function:
         *          - Receive images for a specific flight based on FlightId
         *          - Match images to locations using LocationId
         *          - Store images in file system and save paths in database
         *          - Forward unprocessed images to AI service for analysis
         * Parameters:
         *          - userId - The ID of the user uploading the images
         *          - flightId - ID of flight whose images are being sent from client
         *          - dtoArray - Array of Dto's that contain image data
         *   
         * Example folder location: /drone-images/flights/{flightId}/{flightDataId}/{locationId}/original.jpg
         *                          /drone-images/flights/{flightId}/{flightDataId}/{locationId}/processed.jpg
         */
        public async Task<bool> AddImagesForFlightAsync(string userId, long flightId, CreateLocationImageDto dtoArray, CancellationToken ct = default)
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
                    FlightId = flightId,
                    LocationId = imageDto.LocationId,
                    FlightDataId = imageDto.FlightDataId
                };

                _db.LocationImages.Add(locationImage);
            }

            await _db.SaveChangesAsync(ct);
            return true;
        }

        /*
         * Function:
         *          - Locate saved images in filesystem
         *          - Forward image array to AI service
         * Parameters:
         *          - FlightId - ID for flight images that need processed
         */
        public async Task<bool> ForwardImageToServiceAsync(long flightId, CancellationToken ct = default)
        {
            // Build file path based on flightId
            var rawImages = _db.LocationImages
                .Where(i => i.FlightId == flightId)
                .ToList();

            if (rawImages.Count == 0)
            {
                Console.WriteLine("Images not found, check file path configuration");
                return false;
            }

            foreach (var image in rawImages)
            {
                var fullPath = Path.Combine(_baseImagePath, image.OriginalImagePath);
                if(!File.Exists(fullPath))
                {
                    Console.WriteLine($"Image {fullPath} not found");
                    continue;
                }
                await using var fileStream = new FileStream(fullPath, FileMode.Open, FileAccess.Read);
                // TODO: Send images to AI service code goes here
            }
            return true;
        }

        // TODO: Comlete Implementation (including return value) 
        public async Task<IEnumerable<LocationImageResponseDto>> GetImagesForFlightAsync(string userId, long flightId, CancellationToken ct = default)
        {
            return null;
        }
}