using AutomationDrone.Core.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace AutomationDrone.Infrastructure.Data
{
    public class DroneDbContext : DbContext
    {
        public DroneDbContext(DbContextOptions<DroneDbContext> options) : base(options) { }
            
            public DbSet<AppUser> AppUsers { get; set; }
            public DbSet<Flight> Flights { get; set; }
            public DbSet<FlightData> FlightData { get; set; }
            public DbSet<Intersection> Locations { get; set; }
            public DbSet<Field> Fields { get; set; }
            public DbSet<LocationImage> LocationImages { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            //*** AppUser table ***//
            var appUser = modelBuilder.Entity<AppUser>();
            appUser.HasKey(u => u.UserId);
            appUser.Property(u => u.UserId).HasMaxLength(128);
            appUser.Property(u => u.FlightCount).HasColumnType("integer");
            
            //*** Field Table ***//
            // JSON field configuration
            var jsonOptions = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };
            
            var field = modelBuilder.Entity<Field>();
            field.HasKey(f => f.FieldId);
            field.Property(f => f.FieldId).ValueGeneratedOnAdd();
            
            field.Property(f => f.UserId).IsRequired().HasMaxLength(128);
            
            field.Property(f => f.FieldName).IsRequired().HasMaxLength(256);
            
            field.Property(f => f.ImagePath).IsRequired().HasMaxLength(512);

            field.Property(f => f.FieldBoundaries)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, jsonOptions),
                    v => JsonSerializer.Deserialize<List<Coordinate>>(v, jsonOptions) ?? new List<Coordinate>())
                .HasColumnType("jsonb");
            
            field.Property(f => f.FieldIntersections)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, jsonOptions),
                    v => JsonSerializer.Deserialize<List<Coordinate>>(v, jsonOptions) ?? new List<Coordinate>())
                .HasColumnType("jsonb");

            field.HasMany(f => f.Flights)
                .WithOne(f => f.Field)
                .HasForeignKey(f => f.FieldId)
                .OnDelete(DeleteBehavior.Cascade);
            
            field.HasIndex(f => f.UserId);                                              // Index UserId in Field table


            //*** Flight table ***//
            var flight = modelBuilder.Entity<Flight>();
            flight.HasKey(f => f.FlightId);
            flight.Property(f => f.FlightId).ValueGeneratedOnAdd();

            flight.Property(f => f.FieldId).IsRequired();
            flight.HasIndex(f => f.UserId);
            
            flight.Property(f => f.FlightDateAndTime).HasColumnType("timestamptz");
            
            flight.Property(f => f.UserId).IsRequired();

            // Indexes: Flight table
            flight.HasIndex(f => f.UserId);                                       // Index UserId in Flight table

            //*** FlightData table ***//
            var flightData = modelBuilder.Entity<FlightData>();
            flightData.HasKey(fd => fd.FlightDataId);
            flightData.Property(fd => fd.FlightDataId).ValueGeneratedOnAdd();

            flightData.Property(fd => fd.FlightStartTime).HasColumnType("time");
            flightData.Property(fd => fd.FlightEndTime).HasColumnType("time");

            flightData.Property(fd => fd.StartBattery).HasColumnType("integer");
            flightData.Property(fd => fd.EndBattery).HasColumnType("integer");

            flightData.HasOne(fd => fd.Flight)
                      .WithOne(f => f.FlightData)
                      .HasForeignKey<FlightData>(fd => fd.FlightId)
                      .OnDelete(DeleteBehavior.Cascade)
                      .IsRequired();
            
            flightData.Property(fd => fd.UserId).IsRequired();

            // Indexes
            flightData.HasIndex(fd => fd.UserId);                                 // Index UserId in FlightData table
            flightData.HasIndex(fd => fd.FlightId);                               // Index FlightId in FlightData 
            

            //*** Location table ***//
            var location = modelBuilder.Entity<Intersection>();
            location.HasKey(l => l.LocationId);
            location.Property(l => l.LocationId).ValueGeneratedOnAdd();

            location.Property(l => l.Latitude).HasColumnType("double precision");
            location.Property(l => l.Longitude).HasColumnType("double precision");

            location.Property(l => l.Timestamp).HasColumnType("timestamptz");

            location.HasOne(l => l.FlightData)
                    .WithMany(fd => fd.Intersections)
                    .HasForeignKey(l => l.FlightDataId)
                    .OnDelete(DeleteBehavior.Cascade)
                    .IsRequired();

            location.Property(l => l.UserId).IsRequired();

            // Indexes
            location.HasIndex(l => l.UserId);                                     // Index UserId in Location table
            location.HasIndex(l => l.FlightDataId);                               // Index FlightDataId in Location table
            
            //** Flight Image Data **//
            var imageLocation = modelBuilder.Entity<LocationImage>();
            imageLocation.HasKey(l => l.LocationImageId);
            imageLocation.Property(l => l.LocationImageId).ValueGeneratedOnAdd();

            imageLocation.Property(l => l.OriginalImagePath).HasColumnType("text");
            imageLocation.Property(l => l.ProcessedImagePath).HasColumnType("text");
            
            imageLocation.Property(l => l.CreatedTimestamp).HasColumnType("timestamptz");
            imageLocation.Property(l => l.AnalysisResult).HasColumnType("text");
        }
    }
}
