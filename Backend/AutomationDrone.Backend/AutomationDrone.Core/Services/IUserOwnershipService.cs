using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Core.Services
{
    public interface IUserOwnershipService
    {
        // User Authorization Method
        Task<bool> FlightBelongsToUser(string userId, long flightId, CancellationToken ct = default);
        Task<bool> FlightDataBelongsToUser(string userId, long flightDataId, CancellationToken ct = default);
        Task<bool> LocationBelongsToUser(string userId, long locationId, CancellationToken ct = default);
    }
}
