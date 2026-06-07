using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TaskFlow.Application.DTOs.Tasks;
using TaskFlow.Application.Interfaces;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    // Try reading from Claims first (JWT), fallback to headers (legacy behavior for transition)
    private string GetCurrentUserId() => 
        User.FindFirstValue("X-User-Id") ?? 
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? 
        Request.Headers["X-User-Id"].ToString();

    private string GetCurrentUserRole() => 
        User.FindFirstValue("X-User-Role") ?? 
        User.FindFirstValue(ClaimTypes.Role) ?? 
        Request.Headers["X-User-Role"].ToString();

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var tasks = await _taskService.GetTasksAsync(GetCurrentUserId(), GetCurrentUserRole());
        return Ok(tasks);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTaskRequestDto request)
    {
        var task = await _taskService.CreateTaskAsync(request, GetCurrentUserId(), GetCurrentUserRole());
        return CreatedAtAction(nameof(GetAll), new { id = task.Id }, task);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateTaskStatusRequestDto request)
    {
        var task = await _taskService.UpdateTaskStatusAsync(id, request, GetCurrentUserId(), GetCurrentUserRole());
        return Ok(task);
    }
}
