using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using static AutomationDrone.Infrastructure.Utils;

namespace AutomationDrone.Infrastructure.Services
{

    public class FlightService : IFlightService
    {
        private readonly DroneDbContext _db;
        private readonly IUserOwnershipService _ownership;
        private readonly string _baseImagePath;
        public FlightService(DroneDbContext db, IUserOwnershipService ownership, IConfiguration config)
        {
            _db = db;
            _ownership = ownership;
            _baseImagePath = config["ImageStorage:BasePath"]!;

        }
        // Flights

        /*
         * Function: 
         *          - Creating a new flight entry for a user
         *          - If user is not present in AppUser table, create entry
         *          - If user exists, increment flight count
         *          - return created flight entity
         * Parameters: 
         *          - userId - The ID of the user creating the flight
         *          - flightCreateDto - DTO containing flight creation data
         */
        public async Task<Flight> CreateFlightAsync(string userId, FlightCreateDto flightCreateDto, CancellationToken ct = default)
        {
            var user = await _db.AppUsers.FindAsync(userId);

            if(user == null)
            {
                // Create user entry if app db does not contain user
                user = new AppUser{ UserId = userId, FlightCount = 1 };
                _db.AppUsers.Add(user);
            }
            else
            {
                // Increment flight count for existing user
                user.FlightCount++;
            }

            var flight = new Flight 
            { 
                FlightDateAndTime = flightCreateDto.FlightDateAndTime, 
                UserId = user.UserId 
            };

            _db.Flights.Add(flight);
            await _db.SaveChangesAsync(ct);
            return flight;
        }

        /*
         * Function:
         *          - Null if flight does not belong to user
         *          - Retrieve a flight by its ID
         * Parameters:
         *          - userId - The ID of the user requesting the flight
         *          - flightId - The ID of the flight to retrieve
         */
        public async Task<Flight?> GetFlightAsync(string userId, long flightId, bool IncludeChildren = true, CancellationToken ct = default)
        {
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (!flightOwnershipStatus) return null;

            IQueryable<Flight> query = _db.Flights.AsNoTracking();
            if (IncludeChildren)
            {
                query = query.Include(f => f.FlightData)
                    .ThenInclude(fd => fd.Locations);
            }
            return await query.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
        }

        /*
         * Function:
         *          - List all flights for a user
         * Parameters:
         *          - userId - The ID of the user requesting the flight list
         */
        public async Task<IReadOnlyList<Flight>> ListFlightsAsync(string userId, CancellationToken ct = default)
        {
            return await _db.Flights.AsNoTracking()
                .Where(f => f.UserId == userId)
                .OrderByDescending(f => f.FlightDateAndTime).ToListAsync(ct);
        }

        /*
         * Function:
         *          - Update flight details
         *          - Return false if flight not found
         *          - Return null if flight does not belong to user
         * Parameters:
         *          - userId - The ID of the user requesting the update
         *          - flightId - The ID of the flight to update
         *          - flightUpdateDto - DTO containing updated flight 
         */
        public async Task<bool> UpdateFlightAsync(string userId, long flightId, FlightUpdateDto flightUpdateDto, CancellationToken ct = default)
        {
            var flight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (flight is null || !flightOwnershipStatus) return false;
            
            flight.FlightDateAndTime = flightUpdateDto.FlightDateAndTime;
            
            await _db.SaveChangesAsync(ct);
            return true;
        }

        /*
         * Function:
         *          - Delete a flight by its ID
         *          - Return false if flight not found
         *          - Return null if flight does not belong to user
         * Parameters:
         *          - userId - The ID of the user requesting the deletion
         *          - flightId - The ID of the flight to delete
         */
        public async Task<bool> DeleteFlightAsync(string userId, long flightId, CancellationToken ct = default)
        {
            var flight = await _db.Flights.FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (flight is null || !flightOwnershipStatus) return false;

            _db.Flights.Remove(flight);
            await _db.SaveChangesAsync(ct);
            return true;
        }

        // Flight Data

        /*
         * Function:
         *          - Create new flight data entry for a specific flight
         *          - Return null if flight not found
         *          - Return null if flight does not belong to user
         * Parameters:
         *          - userId - The ID of the user creating the flight data
         *          - flightId - The ID of the flight to associate the data with
         *          - flightDataCreateDto - DTO containing flight data creation information
         */
        public async Task<FlightData?> CreateFlightDataAsync(string userId, long flightId, FlightDataCreateDto flightDataCreateDto, CancellationToken ct = default)
        {
            var flight = await _db.Flights.AsNoTracking().FirstOrDefaultAsync(f => f.FlightId == flightId, cancellationToken: ct);
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if (flight is null || !flightOwnershipStatus) return null;

            var flightData = new FlightData
            { FlightId = flightId,
              StartBattery = flightDataCreateDto.StartBattery,
              EndBattery = flightDataCreateDto.EndBattery,
              FlightStartTime = flightDataCreateDto.FlightStartTime,
              FlightEndTime = flightDataCreateDto.FlightEndTime,
              UserId = userId
            };

            _db.FlightData.Add(flightData);
            await _db.SaveChangesAsync(ct);
            return flightData;
        }

        /*
         * Function:
         *          - Retrieve flight data by its ID
         *          - Return null if flight data not found
         * Parameters:
         *          - userId - The ID of the user requesting the flight data
         *          - flightId - The ID of the flight associated with the data
         *          - flightDataId - The ID of the flight data to retrieve
         */
        public async Task<FlightData?> GetFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default)
        {
            var flightDataOwnershipStatus = await _ownership.FlightDataBelongsToUser(userId, flightDataId, ct);
            if(!flightDataOwnershipStatus) return null;

            return await _db.FlightData.AsNoTracking()
                .Include(fd => fd.Locations)
                .FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId && fd.FlightId == flightId, ct);
        }

        /*
         * Function:
         *          - List all flight data entries for a specific flight
         * Parameters:
         *          - userId - The ID of the user requesting the flight data list
         *          - flightId - The ID of the flight associated with the data
         */
        public async Task<IReadOnlyList<FlightData>> ListFlightDataAsync(string userId, long flightId, CancellationToken ct = default)
        {
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if(!flightOwnershipStatus) return Array.Empty<FlightData>();

            return await _db.FlightData.AsNoTracking()
                .Where(fd => fd.FlightId == flightId)
                .OrderBy(fd => fd.FlightStartTime)
                .ToListAsync(ct);
        }

        /*
         * Function:
         *          - Update flight data details
         *          - Return false if flight data not found
         *          - Return null if flight data does not belong to user
         * Parameters:
         *          - userId - The ID of the user requesting the update
         *          - flightId - The ID of the flight associated with the data
         *          - flightDataId - The ID of the flight data to update
         */
        public async Task<bool> UpdateFlightDataAsync(string userId, long flightId, long flightDataId, FlightDataUpdateDto flightDataToUpdateDto, CancellationToken ct = default)
        {
            var flightData = await _db.FlightData.FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId && fd.FlightId == flightId, ct);
            var flightDataOwnershipStatus = await _ownership.FlightDataBelongsToUser(userId, flightDataId, ct);
            if (flightData is null || !flightDataOwnershipStatus) return false;

            flightData.StartBattery = flightDataToUpdateDto.StartBattery;
            flightData.EndBattery = flightDataToUpdateDto.EndBattery;
            flightData.FlightStartTime = flightDataToUpdateDto.FlightStartTime;
            flightData.FlightEndTime = flightDataToUpdateDto.FlightEndTime;

            await _db.SaveChangesAsync(ct);
            return true;
        }

        /*
         * Function:
         *          - Delete flight data by its ID
         *          - Return false if flight data not found
         *          - Return null if flight data does not belong to user
         * Parameters:
         *          - userId - The ID of the user requesting the deletion
         *          - flightId - The ID of the flight associated with the data
         *          - flightDataId - The ID of the flight data to delete
         */
        public async Task<bool> DeleteFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default)
        {
            var flightData = await _db.FlightData.FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId && fd.FlightId == flightId, ct);
            var flightDataOwnershipStatus = await _ownership.FlightDataBelongsToUser(userId, flightDataId, ct);
            if (flightData is null || !flightDataOwnershipStatus) return false;

            _db.FlightData.Remove(flightData);
            await _db.SaveChangesAsync(ct);
            return true;
        }

        // Locations

        /*
         * Function:
         *          - Add multiple location points to a specific flight data entry
         *          - Return false if flight data not found
         *          - Return null if flight data does not belong to user
         * Parameters:
         *          - userId - The ID of the user adding the location points
         *          - flightId - The ID of the flight associated with the data
         *          - flightDataId - The ID of the flight data to add locations to
         *          - loc - Collection of LocationDto representing the location points to add
         */
        public async Task<bool> AddLocationsAsync(string userId, long flightId, long flightDataid, IEnumerable<LocationDto> loc, CancellationToken ct = default)
        {
            var flightData = await _db.FlightData.AsNoTracking()
                .FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataid && fd.FlightId == flightId, ct);
            var flightOwnershipStatus = await _ownership.FlightDataBelongsToUser(userId, flightDataid,  ct);
            if (flightData is null || !flightOwnershipStatus) return false;

            var locations = loc.Select(p => new Location
            {
                Latitude = p.Latitude,
                Longitude = p.Longitude,
                AltitudeInMeters = p.AltitudeInMeters,
                Timestamp = p.Timestamp,
                UserId = userId,
                FlightDataId = flightDataid
            }).ToList();
            
            _db.Locations.AddRange(locations);
            await _db.SaveChangesAsync(ct);
            return true;
        }

        /*
         * Function:
         *          - List all location points for a specific flight data entry
         * Parameters:
         *          - userId - The ID of the user requesting the location points
         *          - flightId - The ID of the flight associated with the data
         *          - flightDataId - The ID of the flight data to retrieve locations from
         */
        public async Task<Location?> GetLocationAsync(string userId, long flightId, long flightDataId, long locationId, CancellationToken ct = default)
        {
            var flightOwnershipStatus = await _ownership.FlightBelongsToUser(userId, flightId, ct);
            if(!flightOwnershipStatus) return null;

            return await _db.Locations.FirstOrDefaultAsync(l => l.LocationId == locationId && l.FlightDataId == flightDataId, ct);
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
}
