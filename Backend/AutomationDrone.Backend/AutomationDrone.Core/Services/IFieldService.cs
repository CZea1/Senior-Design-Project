using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services;

public interface IFieldService
{
    // User Created Fields Service
    Task<Field> AddFieldAsync(string userId, FieldCreateDto dto, Stream imageStream, string fileName, CancellationToken ct = default);
    Task<Field?> GetFieldAsync(string userId, long fieldId, CancellationToken ct = default);
    Task<IReadOnlyList<Field>> GetFieldsAsync(string userId, CancellationToken ct = default);
    Task<bool> UpdateFieldAsync(string userId, long fieldId, FieldUpdateDto dto, Stream imageStream, string fileName, CancellationToken ct = default);
    Task<bool> DeleteFieldAsync(string userId, long fieldId, CancellationToken ct = default);
}