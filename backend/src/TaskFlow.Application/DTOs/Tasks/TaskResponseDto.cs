namespace TaskFlow.Application.DTOs.Tasks;

public record TaskResponseDto(
    string Id,
    string Key,
    string Title,
    string? Description,
    string? Responsible,
    string Status,
    string Priority,
    List<string> Tags,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<ActivityEntryDto> Activity
);

public record ActivityEntryDto(
    string Id,
    string Type,
    string Actor,
    string Message,
    DateTime Timestamp
);
