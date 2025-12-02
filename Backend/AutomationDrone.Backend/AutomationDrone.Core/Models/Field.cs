namespace AutomationDrone.Core.Models
{
    public class Field
    {
        public long FieldId { get; set; }
        public required string FieldName { get; set; }
        public required IEnumerable<FieldLocation> FieldLocations { get; set; } = [];
    }
}