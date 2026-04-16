using System.Security.Claims;
using System.Text.Json;
using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AutomationDrone.API.Controllers
{

    [Authorize(AuthenticationSchemes = "Bearer")]
    [ApiController]
    [Route("api/[controller]")]
    public class FieldController : ControllerBase
    {
        private readonly IFieldService _fieldService;

        public FieldController(IFieldService fieldService)
        {
            _fieldService = fieldService;
        }
        
        // Get the current authenticated user's UserId from the JWT token
        private string CurrentUserId
        {
            get
            {
                var userId = User.FindFirst("sub")?.Value
                             ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    throw new Exception("User ID not found in token.");
                }
                return userId;
            }
        }
        
        //* Field Endpoints *//
        // POST api/field
        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<Field>> CreateField(
            [FromForm] string fieldData,
            [FromForm] IFormFile image,
            CancellationToken ct)
        {
            var dto = JsonSerializer.Deserialize<FieldCreateDto>(fieldData);
            if(dto is null) return BadRequest("Invalid field data.");
            
            var field = await _fieldService.AddFieldAsync(
                CurrentUserId, 
                dto, 
                image.OpenReadStream(), 
                image.FileName, 
                ct);
            return CreatedAtAction(nameof(GetField), new { fieldId = field.FieldId }, field);
        }
        
        // GET api/field
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Field>>> ListFields(CancellationToken ct)
        {
            var fields = await _fieldService.GetFieldsAsync(CurrentUserId, ct);
            return Ok(fields);
        }
        
        // GET api/field/{fieldId}
        [HttpGet("{fieldId:long}")]
        public async Task<ActionResult<Field>> GetField(long fieldId, CancellationToken ct)
        {
            var field = await _fieldService.GetFieldAsync(CurrentUserId, fieldId, ct);
            if(field is null) return NotFound();
            return Ok(field);
        }
        
        // GET api/field/{fieldId}/image
        [HttpGet("{fieldId:long}/image")]
        public async Task<ActionResult> GetFieldImage(long fieldId, CancellationToken ct)
        {
            var field = await _fieldService.GetFieldAsync(CurrentUserId, fieldId, ct);
            if(field is null) return NotFound();
            
            if(!System.IO.File.Exists(field.ImagePath))
                return NotFound("Image file not found");
            
            var extension = Path.GetExtension(field.ImagePath);
            var contentType = Utils.GetContentTypeFromExtension(extension);
            var fileStream = new FileStream(field.ImagePath, FileMode.Open,  FileAccess.Read);

            return File(fileStream, contentType);
        }
        
        // PUT api/field/{fieldId}
        [HttpPut("{fieldId:long}")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult> UpdateField(
            long fieldId, 
            [FromForm] string fieldData,
            [FromForm] IFormFile? image,
            CancellationToken ct)
        {
            
            var dto = JsonSerializer.Deserialize<FieldUpdateDto>(fieldData);
            if(dto is null) return BadRequest("Invalid field data.");
            
            var result = await _fieldService.UpdateFieldAsync(
                CurrentUserId, 
                fieldId, dto, 
                image?.OpenReadStream(),
                image?.FileName,
                ct);
            
            return result ? NoContent() : NotFound();
        }
        
        // DELETE api/field/{fieldId}
        [HttpDelete("{fieldId:long}")]
        public async Task<ActionResult> DeleteField(long fieldId, CancellationToken ct)
        {
            return await _fieldService.DeleteFieldAsync(CurrentUserId, fieldId, ct)
            ? NoContent()
            : NotFound();
        }
    }
}