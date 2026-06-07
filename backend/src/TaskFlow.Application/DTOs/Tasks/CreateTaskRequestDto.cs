namespace TaskFlow.Application.DTOs.Tasks;

public record CreateTaskRequestDto(
    string Title,
    string? Description,
    string? Responsible,
    string? Priority,
    string? Status
);
