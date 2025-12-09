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

        /*
         * Function:
         *          - adds a field entity based on userId
         *          - persists in database
         * Parameters:
         *          - userId - ID of user making request
         *          - dto - data object containing data to assign new field
         */
        public async Task<Field> AddFieldAsync(string userId, FieldCreateDto dto, CancellationToken ct = default)
        {
            var user = await _db.AppUsers.FirstOrDefaultAsync(u => u.UserId == userId, ct);

            if (user is null)
            {
                user = new AppUser{UserId = userId};
                _db.AppUsers.Add(user);
                Console.WriteLine($"Added user entry, User ID: {user.UserId}");
            }

            var field = new Field
            {
                UserId = userId,
                FieldName = dto.FieldName,
                FieldLocations = dto.FieldLocations?
                    .Select(f => new FieldLocation
                    {
                        Latitude = f.Latitude,
                        Longitude = f.Longitude
                    })
                    .ToList() ?? []
            };
            
            Console.WriteLine($"Adding field {field.FieldId}");
            _db.Fields.Add(field);
            await _db.SaveChangesAsync(ct);
            Console.WriteLine("Field added");
            return field;
        }

        /*
         * Function:
         *          - updates field data parameters
         *          - returns false if not found
         * Parameters:
         *          - userId - ID of user making request
         *          - fieldId - ID of field to update
         *          - dto - data object containing data to update entity params
         */
        public async Task<bool> UpdateFieldAsync(string userId, long fieldId, FieldUpdateDto dto, CancellationToken ct = default)
        {
            var field = await _db.Fields.FirstOrDefaultAsync(f => f.FieldId == fieldId, ct);
            if (field is null)
            {
                Console.WriteLine($"Field not found with ID: {fieldId}");
                return false;
            }

            field.FieldName = dto.FieldName;
            
            // Only update location data if not empty
            if (dto.FieldLocations is not null)
            {
                field.FieldLocations = dto.FieldLocations
                    .Select(f => new FieldLocation
                    {
                        Latitude = f.Latitude,
                        Longitude = f.Longitude
                    })
                    .ToList();
                Console.WriteLine($"Updating field locations, Field ID: {field.FieldId}");
            }
            
            Console.WriteLine($"Updating field, ID: {field.FieldId}");
            await _db.SaveChangesAsync(ct);
            Console.WriteLine("Field updated");
            return true;
        }

        /*
         * Function:
         *          - delete field based on ID
         *          - return false if not found
         * Parameters:
         *          - userId - ID of user making request
         *          - fieldId - ID of field to delete
         */
        public async Task<bool> DeleteFieldAsync(string userId, long fieldId, CancellationToken ct = default)
        {
            var field = await _db.Fields.FirstOrDefaultAsync(f => f.FieldId == fieldId, ct);
            if (field is null)
            {
                Console.WriteLine($"Field not found with id {fieldId}");
                return false;
            }
            
            Console.WriteLine($"Deleting field {field.FieldId}");
            _db.Fields.Remove(field);
            await _db.SaveChangesAsync(ct);
            
            Console.WriteLine("Field deleted");
            return true;
        }
    }
}