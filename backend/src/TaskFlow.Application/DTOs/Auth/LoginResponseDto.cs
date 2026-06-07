namespace TaskFlow.Application.DTOs.Auth;

public record LoginResponseDto(
    string Token,
    string UserId,
    string Role,
    string Email,
    string Name
);
