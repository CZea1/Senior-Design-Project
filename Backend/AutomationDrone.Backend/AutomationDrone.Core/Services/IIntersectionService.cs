using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
namespace AutomationDrone.Core.Services;

public interface IIntersectionService
{
    // Intersection Methods
    Task<bool> AddIntersectionsAsync(
        string userId,
        long flightDataId,
        IList<IntersectionCreateDto> intersectionsDto,
        IList<Stream> imageStreams,
        IList<string> fileNames,
        CancellationToken ct = default
        );

    Task<bool> ProcessIntersectionsAsync(
        long flightDataId,
        IList<IntersectionUpdateDto> dto,
        IList<Stream> imageStreams,
        IList<string> fileNames,
        CancellationToken ct = default
        );

    // If requiredStatus is non-null, then this will return false and not update
    // anything if the current status doesn't match it
    Task<bool> UpdateIntersectionStatusAsync(
        long intersectionId,
        IntersectionProcessStatus? requiredStatus,
        IntersectionProcessStatus status,
        CancellationToken ct = default
        );

    Task<IReadOnlyList<Intersection>> GetIntersectionsAsync(
        string userId,
        long flightDataId,
        CancellationToken ct = default
        );

    Task<Intersection?> GetNextPendingIntersectionAsync(
        CancellationToken ct = default
        );

    Task<Stream?> GetIntersectionImageAsync(
        long intersectionId,
        bool processed,
        CancellationToken ct = default
    );

    Task<Stream?> GetIntersectionImageAsync(
        string userId,
        long intersectionId,
        bool processed,
        CancellationToken ct = default
    );

    Task ForwardIntersectionProcessingAsync(long flightDataId,
        CancellationToken ct = default);
}
