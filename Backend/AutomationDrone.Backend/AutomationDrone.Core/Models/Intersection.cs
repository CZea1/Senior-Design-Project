using System.Text.Json.Serialization;

namespace AutomationDrone.Core.Models
{
    public enum IntersectionProcessStatus {
        Pending,
        Processing,
        Completed,
        Failed,
    }

    public class Intersection
    {
        public long IntersectionId { get; set; }
        public required long FlightDataId { get; set; }
        public required string UserId { get; set; }
        public DateTime Timestamp { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public double? AltitudeInMeters { get; set; }

        //*** Image Related Parameters
        public required string OriginalImagePath { get; set; }

        public IntersectionProcessStatus ProcessStatus { get; set; }
        public string? ProcessedImagePath { get; set; }
        public string? AnalysisResult { get; set; }
        public DateTime? ProcessedTimestamp { get; set; }

        [JsonIgnore]
        public FlightData FlightData { get; set; }
    }
}
