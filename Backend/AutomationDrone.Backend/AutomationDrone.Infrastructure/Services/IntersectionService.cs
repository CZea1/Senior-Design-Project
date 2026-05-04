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
                Path.Combine(_baseImagePath, flightDataId.ToString(), intersection.IntersectionId.ToString()),
                "raw",
                imageStreams[i],
                fileNames[i]);

            await _db.SaveChangesAsync(ct);
        }

        await ForwardIntersectionProcessingAsync(flightDataId, ct);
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

            var intersection = await _db.Intersections.FirstOrDefaultAsync(i =>  i.IntersectionId == dto.IntersectionId, ct);
            if (intersection is null) return false;

            if (dto.Status == IntersectionProcessStatus.Completed) {
                // The AI service can return the FAILED status things didn't work
                // In that case, we won't have a real image stream.
                //
                // The way this is done would be weird in practice if the AI service
                // uploaded more than one intersection at a time, which it won't.
                // In that case, to make sure there are enough images for all the intersection
                // data objects, we'd need to send a dummy image stream for each failed
                // intersection so imageStreams doesn't read out of bounds
                //
                // We could keep a separate index for imageStreams so that we'd only send
                // successful images as files, but I feel like that'd be more confusing since
                // the lists won't match up

                var imagePath = await SaveImageAsync(
                    Path.Combine(_baseImagePath, flightDataId.ToString(), dto.IntersectionId.ToString()),
                    "processed",
                    imageStreams[i],
                    fileNames[i]);
                intersection.ProcessedImagePath = imagePath;
            }

            intersection.AnalysisResult = dto.AnalysisResult;
            intersection.ProcessedTimestamp = dto.ProcessedTimestamp;
            intersection.ProcessStatus = IntersectionProcessStatus.Completed;
        }

        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> UpdateIntersectionStatusAsync(long intersectionId, IntersectionProcessStatus? requiredStatus, IntersectionProcessStatus status, CancellationToken ct = default)
    {
        var intersection = await _db.Intersections.FirstOrDefaultAsync(i => i.IntersectionId == intersectionId, ct);
        if (intersection is null) return false;

        if (requiredStatus is not null && intersection.ProcessStatus != requiredStatus) return false;

        intersection.ProcessStatus = status;
        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IReadOnlyList<Intersection>> GetIntersectionsAsync(string userId, long flightDataId, CancellationToken ct = default)
    {
        var flightData = await _db.FlightData
            .FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId, ct);
        if (flightData is null)
        {
            Console.WriteLine($"Flight  data with id {flightDataId} not found");
            return [];
        }

        return await _db.Intersections
            .AsNoTracking()
            .Where(i => i.FlightDataId == flightDataId)
            .OrderBy(i => i.IntersectionId)
            .ToListAsync(ct);
    }

    public async Task<Intersection?> GetNextPendingIntersectionAsync(CancellationToken ct = default)
    {
        return await _db.Intersections
            .AsNoTracking()
            .Where(i => i.ProcessStatus == IntersectionProcessStatus.Pending)
            .OrderBy(i => i.IntersectionId)
            .FirstOrDefaultAsync(ct);
    }

    public async Task<Stream?> GetIntersectionImageAsync(long intersectionId, bool processed, CancellationToken ct = default)
    {
        var intersection = await _db.Intersections.FirstOrDefaultAsync(i => i.IntersectionId == intersectionId, ct);
        if (intersection is null) return null;

        var path = processed ? intersection.ProcessedImagePath : intersection.OriginalImagePath;
        return path is null ? null : GetIntersectionImage(path);
    }

    public async Task<Stream?> GetIntersectionImageAsync(string userId, long intersectionId, bool processed, CancellationToken ct = default)
    {
        var intersection = await _db.Intersections.FirstOrDefaultAsync(i => i.IntersectionId == intersectionId && i.UserId == userId, ct);
        if (intersection is null) return null;

        var path = processed ? intersection.ProcessedImagePath : intersection.OriginalImagePath;
        return path is null ? null : GetIntersectionImage(path);
    }

    public async Task ForwardIntersectionProcessingAsync(long flightDataId, CancellationToken ct = default)
    {
        Console.WriteLine("Forward images to AI service placeholder.");

        var flightData = await _db.FlightData
            .AsNoTracking()
            .Include(fd => fd.Intersections)
            .FirstOrDefaultAsync(fd => fd.FlightDataId == flightDataId, ct);

        var intersections = flightData!.Intersections;

        foreach (var intersection in intersections)
        {
            var imagePath = intersection.OriginalImagePath;
            Console.WriteLine($"Sending raw image for intersection {intersection.IntersectionId}");
            Console.WriteLine($"Sent image path: {imagePath}");
        }

        Console.WriteLine("Completed image transfer/path sending.");
    }
}
