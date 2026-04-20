
using System.Text.Json.Serialization;

namespace AutomationDrone.Core.Models
{
    public class Flight
    {
        public long FlightId { get; set; }
        public required long FieldId { get; set; }
        public required string UserId { get; set; }
        public DateTime FlightDateAndTime { get; set; }
        public required string FlightName { get; set; }

        [JsonIgnore]
        public bool IsAnalyzed { get; set; }

        [JsonIgnore]
        public FlightData? FlightData { get; set; }
        
        [JsonIgnore]
        public Field Field { get; set; }
    }
}
