namespace TaskFlow.Application.DTOs.Users;

public record UpdateUserRequestDto(
    string Name,
    string Email,
    string? Password, // Null if password shouldn't be changed
    string Role
);
