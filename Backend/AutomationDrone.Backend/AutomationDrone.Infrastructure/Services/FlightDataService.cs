using AutomationDrone.Core.DTOs;
using AutomationDrone.Core.Models;
using AutomationDrone.Core.Services;
using AutomationDrone.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AutomationDrone.Infrastructure.Services;

public class FlightDataService : IFlightDataService
{
    private readonly DroneDbContext _db;
    
    public FlightDataService(DroneDbContext db)
    {
        _db = db;
    }
    
    // Flight Data

    /*
     * Function:
     *          - Create new flight data entry for a specific flight
     *          - Return null if flight not found
     *          - Return null if flight does not belong to user
     * Parameters:
     *          - userId - The ID of the user creating the flight data
     *          - flightId - The ID of the flight to associate the data with
     *          - flightDataCreateDto - DTO containing flight data creation information
     */
    public async Task<FlightData?> CreateFlightDataAsync(string userId, long flightId, FlightDataDtos.FlightDataCreateDto dto, CancellationToken ct = default)
    {
        
        var flight = await _db.Flights.AsNoTracking().FirstOrDefaultAsync(f => f.FlightId == flightId, ct);
        if(flight is null) return null;

        var flightData = new FlightData
        {
            FlightId = flightId,
            UserId = userId,
            FlightStartTime = dto.FlightStartTime,
            FlightEndTime = dto.FlightEndTime,
            StartBattery = dto.StartBattery,
            EndBattery = dto.EndBattery
        };
        
        _db.FlightData.Add(flightData);
        await _db.SaveChangesAsync(ct);
        Console.WriteLine($"Flight data created: {flightData.FlightId}");
        
        return flightData;
    }

    /*
     * Function:
     *          - Retrieve flight data by its ID
     *          - Return null if flight data not found
     * Parameters:
     *          - userId - The ID of the user requesting the flight data
     *          - flightId - The ID of the flight associated with the data
     *          - flightDataId - The ID of the flight data to retrieve
     */
    public async Task<FlightData?> GetFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default)
    {
        return await _db.FlightData
            .AsNoTracking()
            .Where(f => f.FlightId == flightId && f.FlightDataId == flightDataId)
            .FirstOrDefaultAsync(ct);
    }

    /*
     * Function:
     *          - Retrieve flight data by its ID
     *          - Return null if flight data not found
     *          - INCLUDES INTERSECTIONS
     * Parameters:
     *          - userId - The ID of the user requesting the flight data
     *          - flightId - The ID of the flight associated with the data
     *          - flightDataId - The ID of the flight data to retrieve
     */
    public async Task<FlightData?> GetFlightDataWithIntersectionsAsync(string userId, long flightId, long flightDataId,
        CancellationToken ct = default)
    {
        return await _db.FlightData
            .AsNoTracking()
            .Where(f => f.FlightId == flightId && f.FlightDataId == flightDataId)
            .Include(f => f.Intersections)
            .FirstOrDefaultAsync(ct);
    }

    /*
     * Function:
     *          - Update flight data details
     *          - Return false if flight data not found
     *          - Return null if flight data does not belong to user
     * Parameters:
     *          - userId - The ID of the user requesting the update
     *          - flightId - The ID of the flight associated with the data
     *          - flightDataId - The ID of the flight data to update
     */
    public async Task<bool> UpdateFlightDataAsync(string userId, long flightId, long flightDataId, FlightDataDtos.FlightDataUpdateDto dto,
        CancellationToken ct = default)
    {
        var flightData = await _db.FlightData.FirstOrDefaultAsync(
            f =>
                f.FlightId == flightId &&
                f.FlightDataId == flightDataId,
                ct);
        
        if(flightData is null) return false;
        
        if(dto.FlightStartTime is not null) flightData.FlightStartTime = dto.FlightStartTime.Value;
        if(dto.FlightEndTime is not null) flightData.FlightEndTime = dto.FlightEndTime.Value;
        if(dto.StartBattery is not null) flightData.StartBattery = dto.StartBattery.Value;
        if(dto.EndBattery is not null) flightData.EndBattery = dto.EndBattery.Value;
        
        await _db.SaveChangesAsync(ct);

        return true;
    }

    /*
     * Function:
     *          - Delete flight data by its ID
     *          - Return false if flight data not found
     *          - Return null if flight data does not belong to user
     * Parameters:
     *          - userId - The ID of the user requesting the deletion
     *          - flightId - The ID of the flight associated with the data
     *          - flightDataId - The ID of the flight data to delete
     */
    public async Task<bool> DeleteFlightDataAsync(string userId, long flightId, long flightDataId, CancellationToken ct = default)
    {
        var flightData = await _db.FlightData.FirstOrDefaultAsync(
                f => 
                f.FlightDataId == flightDataId && 
                f.FlightId == flightId,
                ct);
        
        if (flightData is null) return false;

        _db.Remove(flightData);
        await _db.SaveChangesAsync(ct);
        
        return true;
    }
}