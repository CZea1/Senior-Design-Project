namespace AutomationDrone.Core.Models
{
    public class Field
    {
        public string UserId { get; set; }
        public long FieldId { get; set; }
        public required string FieldName { get; set; }
        public required IEnumerable<FieldLocation> FieldLocations { get; set; } = [];
    }
}