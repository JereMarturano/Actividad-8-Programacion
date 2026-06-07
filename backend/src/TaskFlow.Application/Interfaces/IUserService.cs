using TaskFlow.Application.DTOs.Users;

namespace TaskFlow.Application.Interfaces;

public interface IUserService
{
    Task<IEnumerable<UserResponseDto>> GetAllUsersAsync();
    Task<UserResponseDto> GetUserByIdAsync(string id);
    Task<UserResponseDto> CreateUserAsync(CreateUserRequestDto request, string currentUserId, string currentUserRole);
    Task<UserResponseDto> UpdateUserAsync(string id, UpdateUserRequestDto request, string currentUserId, string currentUserRole);
    Task DeleteUserAsync(string id, string currentUserId, string currentUserRole);
}
