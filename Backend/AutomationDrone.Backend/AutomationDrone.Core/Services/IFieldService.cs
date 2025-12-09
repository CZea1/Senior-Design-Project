using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services;

public interface IFieldService
{
    // User Created Fields Service
    Task<Field?> GetFieldAsync(string userId, long fieldId, CancellationToken ct = default);
    Task<IReadOnlyList<Field>> GetFieldsAsync(string userId, CancellationToken ct = default);
    Task<Field> AddFieldAsync(string userId, FieldCreateDto dto, CancellationToken ct = default);
    Task<bool> UpdateFieldAsync(string userId, long fieldId, FieldUpdateDto dto, CancellationToken ct = default);
    Task<bool> DeleteFieldAsync(string userId, long fieldId, CancellationToken ct = default);
}