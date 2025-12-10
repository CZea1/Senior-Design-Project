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
            services.AddScoped<IFieldService, FieldService>();
            services.AddScoped<IImageService, ImageService>();

            return services;
        }
    }
}
