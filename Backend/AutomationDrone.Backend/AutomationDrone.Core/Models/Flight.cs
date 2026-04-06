using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace AutomationDrone.Core.Models
{
    public class Flight
    {
        public long FlightId { get; set; }
        public DateTime FlightDateAndTime { get; set; }
        public required string UserId { get; set; }

        [JsonIgnore]
        public bool IsAnalyzed { get; set; } = false;

        [JsonIgnore]
        public ICollection<FlightData> FlightData { get; set; } = [];
    }
}
