namespace TaskFlow.Application.DTOs.Users;

public record UserResponseDto(
    string Id,
    string Name,
    string Email,
    string Role,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
