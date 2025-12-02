using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AutomationDrone.Infrastructure.Services
{
    public class FieldService : IFieldService
    {
        private readonly DroneDbContext _db;
        private readonly IUserOwnershipService _ownership;

        public FieldService(DroneDbContext db, IUserOwnershipService ownership)
        {
            _db = db;
            _ownership = ownership;
        }

        /*
         * Function:
         *          - return specific field based on field ID
         * Parameters:
         *          - userId - ID of user requesting field data
         *          - fieldId - ID of field user is requesting
         */
        public async Task<Field?> GetFieldAsync(string userId, long fieldId, CancellationToken ct = default)
        {
            return await _db.Fields.AsNoTracking()
                .FirstOrDefaultAsync(f => f.FieldId == fieldId, ct);
        }

        /*
         * Function:
         *          - returns list of fields based on user ID
         * Parameters:
         *          - userId - ID of user requesting the fields
         */
        public async Task<IReadOnlyList<Field>> GetFieldsAsync(string userId, CancellationToken ct = default)
        {
            return await _db.Fields.AsNoTracking()
                .Where(f => f.UserId == userId)
                .ToListAsync(ct);
        }

        public async Task<Field> AddFieldAsync(FieldDto dto, CancellationToken ct = default)
        {
            throw new NotImplementedException();
        }

        public async Task<bool> UpdateFieldAsync(FieldDto dto, CancellationToken ct = default)
        {
            throw new NotImplementedException();
        }

        public async Task<bool> DeleteFieldAsync(string userId, CancellationToken ct = default)
        {
            throw new NotImplementedException();
        }
    }
}