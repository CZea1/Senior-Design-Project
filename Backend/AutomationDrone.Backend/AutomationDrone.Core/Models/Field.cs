using System.Text.Json.Serialization;

namespace AutomationDrone.Core.Models
{
    public class Field
    {
        public long FieldId { get; set; }
        public required string UserId { get; set; }
        public required string FieldName { get; set; }
        public required List<Coordinate> FieldBoundaries { get; set; }
        public required List<Coordinate> FieldIntersections { get; set; }
        public required string ImagePath { get; set; }
        
        [JsonIgnore]
        public ICollection<Flight> Flights { get; set; }
    }
    
    public class Coordinate
    {
        public required double Latitude { get; set; }
        public required double Longitude { get; set; }
    }
}