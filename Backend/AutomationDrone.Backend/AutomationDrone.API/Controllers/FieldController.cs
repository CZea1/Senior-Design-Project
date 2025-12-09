using System.Security.Claims;
using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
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
            if(field == null) return NotFound();
            return Ok(field);
        }
        
        // POST api/field
        [HttpPost]
        public async Task<ActionResult<Field>> CreateField([FromBody] FieldCreateDto fieldCreateDto, CancellationToken ct)
        {
            var field = await _fieldService.AddFieldAsync(CurrentUserId, fieldCreateDto, ct);
            return CreatedAtAction(nameof(GetField), new { fieldId = field.FieldId }, field);
        }
        
        // PUT api/field/{fieldId}
        [HttpPut("{fieldId:long}")]
        public async Task<ActionResult> UpdateField(long fieldId, [FromBody] FieldUpdateDto fieldUpdateDto, CancellationToken ct)
        {
            return await _fieldService.UpdateFieldAsync(CurrentUserId, fieldId, fieldUpdateDto, ct)
            ? NoContent() 
            : NotFound();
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