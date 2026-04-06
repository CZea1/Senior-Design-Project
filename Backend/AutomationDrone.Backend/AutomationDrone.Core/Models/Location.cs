using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace AutomationDrone.Core.Models
{
    public class Location
    {
        public long LocationId { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }

        public double? AltitudeInMeters { get; set; }

        // For ordering data by time stamp
        public DateTime Timestamp { get; set; }

        public required string UserId { get; set; }
        public long FlightDataId { get; set; }

        [JsonIgnore]
        public FlightData? FlightData { get; set; }

        [JsonIgnore]
        public LocationImage? LocationImage { get; set; }
    }
}
