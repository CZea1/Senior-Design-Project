namespace AutomationDrone.Core.Models
{
    public class Field
    {
        public long FieldId { get; set; }
        public required string UserId { get; set; }
        public required string FieldName { get; set; }
        public required List<FieldBoundary> FieldBoundaries { get; set; }
        public required string ImagePath { get; set; }
    }
    
    public class FieldBoundary
    {
        public required double Latitude { get; set; }
        public required double Longitude { get; set; }
    }
}