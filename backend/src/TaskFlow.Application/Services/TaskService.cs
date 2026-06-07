using System.Text.Json;
using TaskFlow.Application.DTOs.Tasks;
using TaskFlow.Application.Interfaces;
using TaskFlow.Domain.Entities;
using TaskFlow.Domain.Repositories;

namespace TaskFlow.Application.Services;

public class TaskService : ITaskService
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUserRepository _userRepository;

    public TaskService(ITaskRepository taskRepository, IUserRepository userRepository)
    {
        _taskRepository = taskRepository;
        _userRepository = userRepository;
    }

    public async Task<TaskResponseDto> CreateTaskAsync(CreateTaskRequestDto request, string currentUserId, string currentUserRole)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
        {
            throw new ArgumentException("El título es obligatorio.");
        }

        string responsible = request.Responsible ?? "Unassigned";

        if (currentUserRole == "Member")
        {
            var user = await _userRepository.GetByIdAsync(currentUserId);
            if (user != null)
            {
                responsible = user.Name;
            }
        }

        int maxId = await _taskRepository.GetMaxIdAsync();
        int nextIdInt = maxId + 1;
        string id = nextIdInt.ToString();
        string key = $"NOVA-{100 + nextIdInt}";
        DateTime now = DateTime.UtcNow;

        var task = new TaskItem
        {
            Id = id,
            Key = key,
            Title = request.Title,
            Description = request.Description,
            Responsible = responsible,
            Status = string.IsNullOrEmpty(request.Status) ? "ToDo" : request.Status,
            Priority = string.IsNullOrEmpty(request.Priority) ? "Medium" : request.Priority,
            CreatedAt = now,
            UpdatedAt = now,
            Activity = new List<ActivityEntry>
            {
                new ActivityEntry
                {
                    Type = "created",
                    Actor = responsible,
                    Message = "created this task",
                    Timestamp = now
                }
            }
        };

        await _taskRepository.AddAsync(task);
        return MapToDto(task);
    }

    public async Task<TaskResponseDto> GetTaskByIdAsync(string id, string currentUserId, string currentUserRole)
    {
        var task = await _taskRepository.GetByIdAsync(id);
        if (task == null)
        {
            throw new KeyNotFoundException("Tarea no encontrada.");
        }

        if (currentUserRole == "Member")
        {
            var user = await _userRepository.GetByIdAsync(currentUserId);
            if (user != null && task.Responsible != user.Name)
            {
                throw new UnauthorizedAccessException("Acceso denegado: no puedes ver tareas asignadas a otros usuarios.");
            }
        }

        return MapToDto(task);
    }

    public async Task<IEnumerable<TaskResponseDto>> GetTasksAsync(string currentUserId, string currentUserRole)
    {
        if (currentUserRole == "Member")
        {
            var user = await _userRepository.GetByIdAsync(currentUserId);
            if (user != null)
            {
                var userTasks = await _taskRepository.GetByResponsibleAsync(user.Name);
                return userTasks.Select(MapToDto);
            }
            return new List<TaskResponseDto>();
        }

        var tasks = await _taskRepository.GetAllAsync();
        return tasks.Select(MapToDto);
    }

    public async Task<TaskResponseDto> UpdateTaskStatusAsync(string id, UpdateTaskStatusRequestDto request, string currentUserId, string currentUserRole)
    {
        if (string.IsNullOrWhiteSpace(request.Status))
        {
            throw new ArgumentException("El estado es obligatorio.");
        }

        var task = await _taskRepository.GetByIdAsync(id);
        if (task == null)
        {
            throw new KeyNotFoundException("Tarea no encontrada.");
        }

        if (currentUserRole == "Member")
        {
            var user = await _userRepository.GetByIdAsync(currentUserId);
            if (user != null && task.Responsible != user.Name)
            {
                throw new UnauthorizedAccessException("Acceso denegado: no puedes modificar tareas asignadas a otros usuarios.");
            }
        }

        if (task.Status != request.Status)
        {
            task.Status = request.Status;
            task.UpdatedAt = DateTime.UtcNow;

            string friendlyStatus = request.Status == "InProgress" ? "In Progress" : request.Status;
            var actor = "System";
            if (currentUserId != null)
            {
                 var user = await _userRepository.GetByIdAsync(currentUserId);
                 if (user != null) actor = user.Name;
            }

            task.Activity.Add(new ActivityEntry
            {
                Type = "status",
                Actor = actor,
                Message = $"moved to {friendlyStatus}",
                Timestamp = DateTime.UtcNow
            });

            await _taskRepository.UpdateAsync(task);
        }

        return MapToDto(task);
    }

    private static TaskResponseDto MapToDto(TaskItem task)
    {
        var tags = new List<string>();
        try
        {
            tags = JsonSerializer.Deserialize<List<string>>(task.TagsJson) ?? new List<string>();
        }
        catch { }

        return new TaskResponseDto(
            Id: task.Id,
            Key: task.Key,
            Title: task.Title,
            Description: task.Description,
            Responsible: task.Responsible,
            Status: task.Status,
            Priority: task.Priority,
            Tags: tags,
            CreatedAt: task.CreatedAt,
            UpdatedAt: task.UpdatedAt,
            Activity: task.Activity.Select(a => new ActivityEntryDto(
                Id: a.Id,
                Type: a.Type,
                Actor: a.Actor,
                Message: a.Message,
                Timestamp: a.Timestamp
            )).ToList()
        );
    }
}
