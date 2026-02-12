using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Services;

namespace AutomationDrone.API.Configuration
{
    public static class ServicesConfiguration
    {
        public static IServiceCollection ConfigureServices(this IServiceCollection services)
        {
            services.AddScoped<IFlightService, FlightService>();
            services.AddScoped<IUserOwnershipService, UserOwnershipService>();

            return services;
        }
    }
}
