using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Core.Models
{
    public class AppUser
    {
        public required string UserId { get; set; }
        public int FlightCount { get; set; } = 0;
    }
}
