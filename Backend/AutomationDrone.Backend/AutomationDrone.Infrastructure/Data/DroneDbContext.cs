using AutomationDrone.Core.Models;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography.X509Certificates;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Infrastructure.Data
{
    public class DroneDbContext : DbContext
    {
        public DroneDbContext(DbContextOptions<DroneDbContext> options) : base(options) { }
            
            public DbSet<Flight> Flights { get; set; }
            public DbSet<FlightData> FlightData { get; set; }
            public DbSet<Location> Locations { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            //Flight table setup
            var flight = modelBuilder.Entity<Flight>();
            flight.HasKey(f => f.FlightId);
            flight.Property(f => f.FlightId).ValueGeneratedOnAdd();

            flight.Property(f => f.FlightDateAndTime).HasColumnType("datetime");  // Index FlightDateAndTime in Flight table

            //FlightData table setup
            var flightData = modelBuilder.Entity<FlightData>();
            flightData.HasKey(fd => fd.FlightDataId);
            flightData.Property(fd => fd.FlightDataId).ValueGeneratedOnAdd();

            flightData.Property(fd => fd.FlightStartTime).HasColumnType("time");
            flightData.Property(fd => fd.FlightEndTime).HasColumnType("time");

            flightData.Property(fd => fd.StartBattery).HasColumnType("int");
            flightData.Property(fd => fd.EndBattery).HasColumnType("int");

            flightData.HasOne(fd => fd.Flight)
                      .WithMany(f => f.FlightData)
                      .HasForeignKey(fd => fd.FlightId)
                      .OnDelete(DeleteBehavior.Cascade)
                      .IsRequired();

            flightData.HasIndex(fd => fd.FlightId);                               // Index FlightId in FlightData table

            //Location table setup
            var location = modelBuilder.Entity<Location>();
            location.HasKey(l => l.LocationId);
            location.Property(l => l.LocationId).ValueGeneratedOnAdd();

            location.Property(l => l.Latitude).HasColumnType("decimal(9,6)");
            location.Property(l => l.Longitude).HasColumnType("decimal(9,6)");

            location.HasOne(l => l.FlightData)
                    .WithMany(fd => fd.Locations)
                    .HasForeignKey(l => l.FlightDataId)
                    .OnDelete(DeleteBehavior.Cascade)
                    .IsRequired();

            location.HasIndex(l => l.FlightDataId);                               // Index FlightDataId in Location table
        }

        // Fallback Connection String (for design-time DbContext creation)
        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            var dbConnection = "server=127.0.0.1;port=3306;database=flightdb;user=testuser;password=testpass;";
            optionsBuilder.UseMySql(dbConnection, ServerVersion.AutoDetect(dbConnection));
        }
    }
}
