namespace AutomationDrone.Core.Models
{
    public class Field
    {
        public required string UserId { get; set; }
        public long FieldId { get; set; }
        public required string FieldName { get; set; }
        public List<FieldLocation> FieldLocations { get; set; } = [];
    }
    
    public class FieldLocation
    {
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }
}