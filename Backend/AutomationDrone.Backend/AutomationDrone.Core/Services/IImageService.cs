using AutomationDrone.Core.DTOs;

namespace AutomationDrone.Core.Services;

public interface IImageService
{
    // Image Transfer Methods
    Task<bool> AddImagesForFlightAsync(string userId, long flightId, IEnumerable<CreateLocationImageDto> dtoArray, CancellationToken ct = default);
    Task<bool> ForwardImageToServiceAsync(long flightId, CancellationToken ct = default);
}