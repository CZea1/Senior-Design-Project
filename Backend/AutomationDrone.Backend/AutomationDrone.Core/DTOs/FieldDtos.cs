using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.DTOs;

public record FieldCreateDto(string FieldName, List<FieldLocation> FieldLocations);
public record FieldUpdateDto(string FieldName, List<FieldLocation>? FieldLocations);