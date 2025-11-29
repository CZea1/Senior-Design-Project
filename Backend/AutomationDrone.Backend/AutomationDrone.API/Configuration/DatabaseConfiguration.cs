using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AutomationDrone.API.Configuration
{
    public static class DatabaseConfiguration
    {
        /*
         * Key function in this class to configure the database 
         * context with PostgreSQL
         */
        public static IServiceCollection ConfigureDatabase(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            var connectionString = GetConnectionString(configuration);

            services.AddDbContext<DroneDbContext>(options =>
                options.UseNpgsql(connectionString));

            return services;
        }

        /*
         * Get the connection string from configuration
         * or build it from RDS environment variables
         */
        private static string GetConnectionString(IConfiguration configuration)
        {
            var connectionString = configuration.GetConnectionString("FlightDb");

            if(string.IsNullOrEmpty(connectionString))
            {
                connectionString = BuildRdsConnectionString(configuration);
            }
            return connectionString;
        }

        /*
         * Build the connection string from RDS environment variables (AWS)
         */
        private static string BuildRdsConnectionString(IConfiguration configuration)
        {
            var host = configuration["RDS_HOSTNAME"];
            var port = configuration["RDS_PORT"];
            var database = configuration["RDS_DB_NAME"];
            var username = configuration["RDS_USERNAME"];
            var password = configuration["RDS_PASSWORD"];

            return $"Host={host};Port={port};Database={database};Username={username};Password={password}";
        }

        /*
         * Apply any pending database migrations at application startup
         */
        public static void ApplyDatabaseMigrations(this WebApplication app)
        {
            using var scope = app.Services.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<DroneDbContext>();
            dbContext.Database.Migrate();
        }
    }
}
