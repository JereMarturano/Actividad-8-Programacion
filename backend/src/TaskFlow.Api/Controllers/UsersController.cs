using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskFlow.Application.DTOs.Users;
using TaskFlow.Application.Interfaces;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    private string GetCurrentUserId() => User.FindFirstValue("X-User-Id") ?? User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
    private string GetCurrentUserRole() => User.FindFirstValue("X-User-Role") ?? User.FindFirstValue(ClaimTypes.Role) ?? string.Empty;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var users = await _userService.GetAllUsersAsync();
        return Ok(users);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequestDto request)
    {
        var user = await _userService.CreateUserAsync(request, GetCurrentUserId(), GetCurrentUserRole());
        return CreatedAtAction(nameof(GetAll), new { id = user.Id }, user);
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateUserRequestDto request)
    {
        var user = await _userService.UpdateUserAsync(id, request, GetCurrentUserId(), GetCurrentUserRole());
        return Ok(user);
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        await _userService.DeleteUserAsync(id, GetCurrentUserId(), GetCurrentUserRole());
        return Ok(new { Message = "Usuario eliminado con éxito." });
    }
}
