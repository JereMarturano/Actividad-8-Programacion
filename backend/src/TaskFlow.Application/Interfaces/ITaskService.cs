using TaskFlow.Application.DTOs.Tasks;

namespace TaskFlow.Application.Interfaces;

public interface ITaskService
{
    Task<IEnumerable<TaskResponseDto>> GetTasksAsync(string currentUserId, string currentUserRole);
    Task<TaskResponseDto> GetTaskByIdAsync(string id, string currentUserId, string currentUserRole);
    Task<TaskResponseDto> CreateTaskAsync(CreateTaskRequestDto request, string currentUserId, string currentUserRole);
    Task<TaskResponseDto> UpdateTaskStatusAsync(string id, UpdateTaskStatusRequestDto request, string currentUserId, string currentUserRole);
}
