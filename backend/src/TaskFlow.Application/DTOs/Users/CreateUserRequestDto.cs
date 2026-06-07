namespace TaskFlow.Application.DTOs.Users;

public record CreateUserRequestDto(
    string Name,
    string Email,
    string Password,
    string Role
);
