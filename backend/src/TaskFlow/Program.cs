using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using TaskFlow.Models;
using TaskFlow.Services;

var builder = WebApplication.CreateBuilder(args);

// Configurar CORS para permitir llamadas directas si es necesario (el proxy de Next.js también lo maneja)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Registrar el servicio de tareas
builder.Services.AddSingleton<TaskItemService>();

var app = builder.Build();

app.UseCors("AllowAll");

// 1. Obtener todas las tareas
app.MapGet("/api/tasks", (TaskItemService service) =>
{
    return Results.Ok(service.ListTasks());
});

// 2. Crear una nueva tarea
app.MapPost("/api/tasks", (TaskItemService service, CreateTaskRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Title))
    {
        return Results.BadRequest("El título es obligatorio.");
    }

    var task = service.CreateTask(
        request.Title,
        request.Description,
        request.Responsible ?? "Unassigned",
        request.Priority ?? "Medium",
        request.Status ?? "ToDo"
    );

    return Results.Created($"/api/tasks/{task.Id}", task);
});

// 3. Actualizar el estado de una tarea
app.MapPut("/api/tasks/{id}/status", (string id, TaskItemService service, UpdateStatusRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Status))
    {
        return Results.BadRequest("El estado es obligatorio.");
    }

    try
    {
        var task = service.UpdateTaskStatus(id, request.Status);
        return Results.Ok(task);
    }
    catch (ArgumentException ex)
    {
        return Results.NotFound(ex.Message);
    }
});

app.Run();

// Modelos de solicitud (DTOs)
public record CreateTaskRequest(
    string Title,
    string? Description,
    string? Responsible,
    string? Priority,
    string? Status
);

public record UpdateStatusRequest(
    string Status
);