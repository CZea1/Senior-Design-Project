using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using static AutomationDrone.Infrastructure.Utils;

namespace AutomationDrone.Infrastructure.Services;

public class IntersectionService : IIntersectionService
{
    private readonly DroneDbContext _db;
    private readonly string _baseImagePath;

    public IntersectionService(DroneDbContext db, IConfiguration config)
    {
        _db = db;
        _baseImagePath = config["FlightImageStorage:BasePath"]!;
    }

    public async Task<bool> AddIntersectionsAsync(string userId, long flightDataId,
        IList<IntersectionCreateDto> intersectionsDto, IList<Stream> imageStreams, IList<string> fileNames,
        CancellationToken ct = default)
    {
        var user = await _db.AppUsers.FirstOrDefaultAsync(u => u.UserId == userId, ct);
        if (user is null) return false;

        var flightData = await _db.FlightData.FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId, ct);
        if (flightData is null) return false;

        for (int i = 0; i < intersectionsDto.Count; i++)
        {
            var dto = intersectionsDto[i];

            var intersection = new Intersection
            {
                UserId = userId,
                FlightDataId = flightDataId,
                Timestamp = dto.Timestamp,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                AltitudeInMeters = dto.AltitudeInMeters,
                OriginalImagePath = "temp"
            };

            _db.Intersections.Add(intersection);
            await _db.SaveChangesAsync(ct);

            intersection.OriginalImagePath = await SaveImageAsync(
                Path.Combine(_baseImagePath, flightDataId.ToString(), intersection.IntersectionId.ToString(), "raw"),
                i.ToString(),
                imageStreams[i],
                fileNames[i]);

            await _db.SaveChangesAsync(ct);
        }
        
        return true;
    }

    public async Task<bool> ProcessIntersectionsAsync(long flightDataId, IList<IntersectionUpdateDto> intersectionUpdateDto, IList<Stream> imageStreams,
        IList<string> fileNames, CancellationToken ct = default)
    {
        var flightData = await _db.FlightData.FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId, ct);
        if (flightData is null) return false;

        for (int i = 0; i < intersectionUpdateDto.Count; i++)
        {
            var dto = intersectionUpdateDto[i];
            
            var imagePath = await SaveImageAsync(
                Path.Combine(_baseImagePath, flightDataId.ToString(), dto.IntersectionId.ToString(), "processed"),
                i.ToString(),
                imageStreams[i],
                fileNames[i]);
            
            var intersection = await _db.Intersections.FirstOrDefaultAsync(i =>  i.IntersectionId == dto.IntersectionId, ct);
            if (intersection is null) return false;
            
            intersection.ProcessedImagePath = imagePath;
            intersection.AnalysisResult = dto.AnalysisResult;
            intersection.ProcessedTimestamp = dto.ProcessedTimestamp;
            intersection.IsProcessed = true;
        }
        
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IEnumerable<Intersection>> GetIntersectionsAsync(string userId, long flightDataId, CancellationToken ct = default)
    {
        throw new NotImplementedException();
    }
}