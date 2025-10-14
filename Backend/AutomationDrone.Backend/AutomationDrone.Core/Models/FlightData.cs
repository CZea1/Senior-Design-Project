using System;
using System.Linq;
using System.Text;
using MathNet.Numerics;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AutomationDrone.Core.Models
{
    public class FlightData
    {
        public long FlightDataId { get; set; }

        [Precision(9, 6)]
        public decimal Latitude { get; set; }
        [Precision(9, 6)]
        public decimal Longitude { get; set; }

        [Range(0,100)]
        public int StartBattery { get; set; }
        [Range(0, 100)]
        public int EndBattery { get; set; }

        public TimeOnly FlightStartTime { get; set; }
        public TimeOnly FlightEndTime { get; set; }

        public long FlightId { get; set; }
        public required Flight Flight { get; set; }
    }
}
