using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.DTOs;

public record CoordinateDto(double Latitude, double Longitude);

public record FieldCreateDto(
    string? FieldName,
    List<CoordinateDto> FieldBoundaries,
    List<CoordinateDto> FieldIntersections
    );
    
public record FieldUpdateDto(
    string? FieldName,
    List<CoordinateDto>? FieldBoundaries,
    List<CoordinateDto>? FieldIntersections
    );