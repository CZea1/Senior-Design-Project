using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace AutomationDrone.Core.Models
{
    public class LocationImage
    {
        public long LocationImageId { get; set; }
        

        public string OriginalImagePath { get; set; } = string.Empty;
        public string? ProcessedImagePath { get; set; }
        public string? AnalysisResult { get; set; }

        public DateTime CreatedTimestamp { get; set; } = DateTime.UtcNow;
        public DateTime? ProcessedTimestamp { get; set; }

        public required string UserId { get; set; }
        public long FlightId { get; set; }
        public long LocationId { get; set; }
        public long FlightDataId { get; set; }

        [JsonIgnore]
        public FlightData? FlightData { get; set; }
        [JsonIgnore]
        public Intersection? Location { get; set; }
    }
}
