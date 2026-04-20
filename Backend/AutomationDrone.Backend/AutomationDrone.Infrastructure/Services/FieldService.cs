using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using static AutomationDrone.Infrastructure.Utils;

namespace AutomationDrone.Infrastructure.Services
{
    public class FieldService : IFieldService
    {
        private readonly DroneDbContext _db;
        private readonly IUserOwnershipService _ownership;
        private readonly string _baseImagePath;

        public FieldService(DroneDbContext db, IUserOwnershipService ownership, IConfiguration config)
        {
            _db = db;
            _ownership = ownership;
            _baseImagePath = config["FieldImageStorage:BasePath"]!;
            if (string.IsNullOrEmpty(_baseImagePath))
                throw new InvalidOperationException("ImageStorage:BasePath is not configured");
        }
        
        /*
         * Function:
         *          - adds a field entity based on userId
         *          - persists in database
         * Parameters:
         *          - userId - ID of user making request
         *          - dto - data object containing data to assign new field
         */
        public async Task<Field> AddFieldAsync(string userId, FieldCreateDto dto, Stream imageStream, string fileName, CancellationToken ct = default)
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
                FieldName = "temp",
                FieldBoundaries = dto.FieldBoundaries
                    .Select(f => new Coordinate()
                    {
                        Latitude = f.Latitude,
                        Longitude = f.Longitude
                    })
                    .ToList(),
                FieldIntersections = dto.FieldIntersections
                    .Select(i => new Coordinate
                    {
                        Latitude = i.Latitude,
                        Longitude = i.Longitude
                    })
                    .ToList(),
                ImagePath = "temp"
            };
            
            _db.Fields.Add(field);
            await _db.SaveChangesAsync(ct);
            
            field.FieldName = string.IsNullOrWhiteSpace(dto.FieldName)
                ? $"field_{field.FieldId}" :  dto.FieldName;

            field.ImagePath = await SaveImageAsync(
                Path.Combine(_baseImagePath, field.FieldId.ToString()),
                "image",
                imageStream,
                fileName);
            
            await _db.SaveChangesAsync(ct);
            Console.WriteLine($"Added field {field.FieldId}");
            
            return field;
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
         *          - updates field data parameters
         *          - returns false if not found
         * Parameters:
         *          - userId - ID of user making request
         *          - fieldId - ID of field to update
         *          - dto - data object containing data to update entity params
         */
        public async Task<bool> UpdateFieldAsync(string userId, long fieldId, FieldUpdateDto dto, Stream imageStream, string fileName, CancellationToken ct = default)
        {
            var field = await _db.Fields.FirstOrDefaultAsync(f => f.FieldId == fieldId, ct);
            if (field is null)
            {
                Console.WriteLine($"Field not found with ID: {fieldId}");
                return false;
            }

            if(dto.FieldName is not null) field.FieldName = dto.FieldName;
            
            // Only update location data if not empty
            if (dto.FieldBoundaries is not null)
            {
                field.FieldBoundaries = dto.FieldBoundaries
                    .Select(f => new Coordinate
                    {
                        Latitude = f.Latitude,
                        Longitude = f.Longitude
                    })
                    .ToList();
                Console.WriteLine($"Updating field locations, Field ID: {field.FieldId}");
            }

            if (dto.FieldIntersections is not null)
            {
                field.FieldIntersections = dto.FieldIntersections
                    .Select(i => new Coordinate
                    {
                        Latitude = i.Latitude,
                        Longitude = i.Longitude
                    })
                    .ToList();
            }

            if (imageStream is not null && fileName is not null)
            {
                field.ImagePath = await SaveImageAsync(
                    Path.Combine(_baseImagePath,
                    field.FieldId.ToString()),
                    "image",
                    imageStream,
                    fileName);
            }
            
            await _db.SaveChangesAsync(ct);
            Console.WriteLine($"Updated field, ID: {field.FieldId}");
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

            // Delete the image directory
            var imageDirectory = Path.Combine(_baseImagePath, field.FieldId.ToString());
            if (Directory.Exists(imageDirectory))
            {
                Directory.Delete(imageDirectory, true);
            }

            _db.Fields.Remove(field);
            await _db.SaveChangesAsync(ct);

            Console.WriteLine($"Deleted field {field.FieldId}");
            return true;
        }
    }
}