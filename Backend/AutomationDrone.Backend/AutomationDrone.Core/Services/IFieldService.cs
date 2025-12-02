using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.Services;

public interface IFieldService
{
    // User Created Fields Service
    Task<Field> GetFieldAsync(string userId, CancellationToken ct = default);
    Task<IEnumerable<Field>> GetFieldsAsync(string userId, CancellationToken ct = default);
    Task<Field> AddFieldAsync(FieldDto dto, CancellationToken ct = default);
    Task<bool> UpdateFieldAsync(FieldDto dto, CancellationToken ct = default);
    Task<bool> DeleteFieldAsync(string userId, CancellationToken ct = default);
}