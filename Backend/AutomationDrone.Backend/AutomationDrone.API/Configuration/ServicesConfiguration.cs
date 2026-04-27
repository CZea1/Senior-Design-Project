using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Services;

namespace AutomationDrone.API.Configuration
{
    public static class ServicesConfiguration
    {
        public static IServiceCollection ConfigureServices(this IServiceCollection services)
        {
            
            services.AddScoped<IFieldService, FieldService>();
            services.AddScoped<IFlightService, FlightService>();
            services.AddScoped<IFlightDataService, FlightDataService>();
            services.AddScoped<IIntersectionService, IntersectionService>();
            services.AddScoped<IUserOwnershipService, UserOwnershipService>();
            services.AddScoped<IFieldService, FieldService>();

            return services;
        }
    }
}
