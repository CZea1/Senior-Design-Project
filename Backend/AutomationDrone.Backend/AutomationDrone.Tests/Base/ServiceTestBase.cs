using AutomationDrone.Infrastructure.Data;
using AutomationDrone.Infrastructure.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace AutomationDrone.Tests.Base
{
    /* This is a base class for service tests in the AutomationDrone.Tests project.
     * It implements IDisposable to allow for resource cleanup after tests are run.
     * Use SQLite in-memory database for PK and FK constraints testing.
     */
    public class ServiceTestBase : IDisposable
    {
        protected readonly DroneDbContext _db;
        protected readonly UserOwnershipService Ownership;
        private readonly SqliteConnection _conn;

        // Constructor to set up the in-memory SQLite database and DbContext
        public ServiceTestBase()
        {
            _conn = new SqliteConnection("DataSource=:memory:");
            _conn.Open();

            var options = new DbContextOptionsBuilder<DroneDbContext>()
                .UseSqlite(_conn)
                .Options;

            _db = new DroneDbContext(options);
            _db.Database.EnsureCreated();

            // Initialize UserOwnershipService for test cases
            Ownership = new UserOwnershipService(_db);
        }

        protected FlightService CreateFlightService() => new(_db, Ownership);

        public void Dispose()
        {
            _db?.Dispose();
            _conn?.Dispose();
        }
    }
}
