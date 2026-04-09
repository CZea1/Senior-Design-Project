using System;
using System.Linq;
using System.Text;
using MathNet.Numerics;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace AutomationDrone.Core.Models
{
    public class FlightData
    {
        public long FlightDataId { get; set; }
        public required long FlightId { get; set; }
        public required string UserId { get; set; }

        [Range(0,100)]
        public int StartBattery { get; set; }
        [Range(0, 100)]
        public int EndBattery { get; set; }

        public TimeOnly FlightStartTime { get; set; }
        public TimeOnly FlightEndTime { get; set; }

        [JsonIgnore]
        public Flight Flight { get; set; }

        // Many Locations per FlightData
        public ICollection<Location> Locations { get; set; } = new List<Location>();
    }
}
