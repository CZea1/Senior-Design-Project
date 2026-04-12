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
            public DbSet<Intersection> Intersections { get; set; }
            public DbSet<Field> Fields { get; set; }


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
            
            flight.Property(f => f.FlightDateAndTime).HasColumnType("timestamptz");

            flight.Property(f => f.FlightName).HasMaxLength(256);
            
            flight.Property(f => f.IsAnalyzed).HasDefaultValue(false);
            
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
            

            //*** Intersection table ***//
            var intersection = modelBuilder.Entity<Intersection>();
            intersection.HasKey(i => i.IntersectionId);
            intersection.Property(i => i.IntersectionId).ValueGeneratedOnAdd();
            
            intersection.Property(i => i.UserId).IsRequired();

            intersection.Property(i => i.Latitude).HasColumnType("double precision");
            intersection.Property(i => i.Longitude).HasColumnType("double precision");

            intersection.Property(i => i.Timestamp).HasColumnType("timestamptz");

            intersection.HasOne(i => i.FlightData)
                    .WithMany(fd => fd.Intersections)
                    .HasForeignKey(i => i.FlightDataId)
                    .OnDelete(DeleteBehavior.Cascade)
                    .IsRequired();

            intersection.Property(i => i.OriginalImagePath)
                .IsRequired()
                .HasMaxLength(512);
            
            intersection.Property(i => i.IsProcessed)
                .HasDefaultValue(false);

            intersection.Property(i => i.ProcessedImagePath)
                .HasMaxLength(512);
            
            intersection.Property(i => i.ProcessedTimestamp)
                .HasColumnType("timestamptz");

            // Indexes
            intersection.HasIndex(i => i.UserId);                                     // Index UserId in Location table
            intersection.HasIndex(i => i.FlightDataId);                               // Index FlightDataId in Location table
        }
    }
}
