using TaskFlow.Application.DTOs.Users;
using TaskFlow.Application.Interfaces;
using TaskFlow.Domain.Entities;
using TaskFlow.Domain.Repositories;

namespace TaskFlow.Application.Services;

public class UserService : IUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;

    public UserService(IUserRepository userRepository, IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<UserResponseDto> CreateUserAsync(CreateUserRequestDto request, string currentUserId, string currentUserRole)
    {
        if (currentUserRole != "Administrator")
        {
            throw new UnauthorizedAccessException("Acceso denegado: se requieren permisos de administrador.");
        }

        var existingUser = await _userRepository.GetByEmailAsync(request.Email);
        if (existingUser != null)
        {
            throw new ArgumentException("El email ya está en uso.");
        }

        var user = new User
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            Role = request.Role
        };

        await _userRepository.AddAsync(user);

        return MapToDto(user);
    }

    public async Task DeleteUserAsync(string id, string currentUserId, string currentUserRole)
    {
        if (currentUserRole != "Administrator")
        {
            throw new UnauthorizedAccessException("Acceso denegado: se requieren permisos de administrador.");
        }

        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
        {
            throw new KeyNotFoundException("Usuario no encontrado.");
        }

        await _userRepository.DeleteAsync(user);
    }

    public async Task<IEnumerable<UserResponseDto>> GetAllUsersAsync()
    {
        var users = await _userRepository.GetAllAsync();
        return users.Select(MapToDto);
    }

    public async Task<UserResponseDto> GetUserByIdAsync(string id)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
        {
            throw new KeyNotFoundException("Usuario no encontrado.");
        }
        return MapToDto(user);
    }

    public async Task<UserResponseDto> UpdateUserAsync(string id, UpdateUserRequestDto request, string currentUserId, string currentUserRole)
    {
        var user = await _userRepository.GetByIdAsync(id);
        if (user == null)
        {
            throw new KeyNotFoundException("Usuario no encontrado.");
        }

        if (currentUserRole != "Administrator")
        {
            if (id != currentUserId)
            {
                throw new UnauthorizedAccessException("Acceso denegado: no puedes editar a otros usuarios.");
            }

            if (request.Role != user.Role)
            {
                throw new UnauthorizedAccessException("Acceso denegado: no puedes cambiar tu propio rol.");
            }
        }

        user.Name = request.Name;
        user.Email = request.Email;
        user.Role = request.Role;
        user.UpdatedAt = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            user.PasswordHash = _passwordHasher.HashPassword(request.Password);
        }

        await _userRepository.UpdateAsync(user);

        return MapToDto(user);
    }

    private static UserResponseDto MapToDto(User user)
    {
        return new UserResponseDto(
            user.Id,
            user.Name,
            user.Email,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );
    }
}
