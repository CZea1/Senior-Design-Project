using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace AutomationDrone.Core.Models
{
    public class FlightData
    {
        public long FlightDataId { get; set; }
        public required long FlightId { get; set; }
        public required string UserId { get; set; }

        public TimeOnly FlightStartTime { get; set; }
        public TimeOnly FlightEndTime { get; set; }
        
        [Range(0,100)]
        public int StartBattery { get; set; }
        [Range(0, 100)]
        public int EndBattery { get; set; }

        [JsonIgnore]
        public Flight Flight { get; set; }

        [JsonIgnore]
        public ICollection<Intersection> Intersections { get; set; } = new List<Intersection>();
    }
}
