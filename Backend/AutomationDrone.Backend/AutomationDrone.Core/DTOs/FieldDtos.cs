using AutomationDrone.Core.Models;

namespace AutomationDrone.Core.DTOs;

public record FieldDto(string FieldName, IEnumerable<FieldLocation> FieldLocations);