using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using TaskFlow.Models;
using TaskFlow.Services;

var builder = WebApplication.CreateBuilder(args);

// Configurar CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Registrar servicios
builder.Services.AddSingleton<TaskItemService>();
builder.Services.AddSingleton<UserService>();

var app = builder.Build();

app.UseCors("AllowAll");

// --- TAREAS ---

// 1. Obtener todas las tareas
app.MapGet("/api/tasks", (HttpContext context, TaskItemService service, UserService userService) =>
{
    var userRole = context.Request.Headers["X-User-Role"].ToString();
    var userId = context.Request.Headers["X-User-Id"].ToString();

    var tasks = service.ListTasks();
    if (userRole == "Member")
    {
        var user = userService.GetUserById(userId);
        if (user != null)
        {
            tasks = tasks.Where(t => t.Responsible == user.Name).ToList();
        }
        else
        {
            return Results.Ok(new List<TaskItem>());
        }
    }
    return Results.Ok(tasks);
});

// 2. Crear una nueva tarea
app.MapPost("/api/tasks", (HttpContext context, TaskItemService service, UserService userService, CreateTaskRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Title))
    {
        return Results.BadRequest("El título es obligatorio.");
    }

    var userRole = context.Request.Headers["X-User-Role"].ToString();
    var userId = context.Request.Headers["X-User-Id"].ToString();
    string responsible = request.Responsible ?? "Unassigned";

    if (userRole == "Member")
    {
        var user = userService.GetUserById(userId);
        if (user != null)
        {
            responsible = user.Name;
        }
    }

    var task = service.CreateTask(
        request.Title,
        request.Description,
        responsible,
        request.Priority ?? "Medium",
        request.Status ?? "ToDo"
    );

    return Results.Created($"/api/tasks/{task.Id}", task);
});

// 3. Actualizar el estado de una tarea
app.MapPut("/api/tasks/{id}/status", (HttpContext context, string id, TaskItemService service, UserService userService, UpdateStatusRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Status))
    {
        return Results.BadRequest("El estado es obligatorio.");
    }

    var userRole = context.Request.Headers["X-User-Role"].ToString();
    var userId = context.Request.Headers["X-User-Id"].ToString();

    try
    {
        if (userRole == "Member")
        {
            var user = userService.GetUserById(userId);
            var taskItem = service.ListTasks().FirstOrDefault(t => t.Id == id);
            if (taskItem != null && user != null && taskItem.Responsible != user.Name)
            {
                return Results.Json(new { error = "Acceso denegado: no puedes modificar tareas asignadas a otros usuarios." }, statusCode: 403);
            }
        }

        var task = service.UpdateTaskStatus(id, request.Status);
        return Results.Ok(task);
    }
    catch (ArgumentException ex)
    {
        return Results.NotFound(ex.Message);
    }
});

// --- AUTENTICACIÓN Y USUARIOS ---

// 1. Login
app.MapPost("/api/auth/login", (UserService service, LoginRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
    {
        return Results.BadRequest("El email y la contraseña son obligatorios.");
    }

    var user = service.Authenticate(request.Email, request.Password);
    if (user == null)
    {
        return Results.BadRequest("Email o contraseña incorrectos.");
    }

    return Results.Ok(MapToResponse(user));
});

// 2. Listar usuarios
app.MapGet("/api/users", (UserService service) =>
{
    var users = service.ListUsers().Select(MapToResponse).ToList();
    return Results.Ok(users);
});

// 3. Crear usuario
app.MapPost("/api/users", (HttpContext context, UserService service, CreateUserRequest request) =>
{
    var userRole = context.Request.Headers["X-User-Role"].ToString();
    if (userRole != "Administrator")
    {
        return Results.Json(new { error = "Acceso denegado: se requieren permisos de administrador." }, statusCode: 403);
    }

    try
    {
        var user = service.CreateUser(request.Name, request.Email, request.Password, request.Role);
        return Results.Created($"/api/users/{user.Id}", MapToResponse(user));
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(ex.Message);
    }
});

// 4. Editar usuario
app.MapPut("/api/users/{id}", (HttpContext context, string id, UserService service, UpdateUserRequest request) =>
{
    var userRole = context.Request.Headers["X-User-Role"].ToString();
    var userId = context.Request.Headers["X-User-Id"].ToString();

    // Check permissions
    if (userRole != "Administrator")
    {
        if (id != userId)
        {
            return Results.Json(new { error = "Acceso denegado: no puedes editar a otros usuarios." }, statusCode: 403);
        }

        // If they are editing themselves, verify role is not being escalated
        var currentUser = service.GetUserById(id);
        if (currentUser != null && request.Role != currentUser.Role)
        {
            return Results.Json(new { error = "Acceso denegado: no puedes cambiar tu propio rol." }, statusCode: 403);
        }
    }

    try
    {
        var user = service.UpdateUser(id, request.Name, request.Email, request.Password, request.Role);
        return Results.Ok(MapToResponse(user));
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(ex.Message);
    }
});

// 5. Eliminar usuario
app.MapDelete("/api/users/{id}", (HttpContext context, string id, UserService service) =>
{
    var userRole = context.Request.Headers["X-User-Role"].ToString();
    if (userRole != "Administrator")
    {
        return Results.Json(new { error = "Acceso denegado: se requieren permisos de administrador." }, statusCode: 403);
    }

    try
    {
        service.DeleteUser(id);
        return Results.Ok(new { Message = "Usuario eliminado con éxito." });
    }
    catch (ArgumentException ex)
    {
        return Results.BadRequest(ex.Message);
    }
});

app.Run();

// Helper para mapear entidades a DTOs de respuesta sin contraseña
UserResponse MapToResponse(User user) => new(
    user.Id,
    user.Name,
    user.Email,
    user.Role,
    user.CreatedAt,
    user.UpdatedAt
);

// DTOs de Tareas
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

// DTOs de Autenticación y Usuarios
public record LoginRequest(
    string Email,
    string Password
);

public record CreateUserRequest(
    string Name,
    string Email,
    string Password,
    string Role
);

public record UpdateUserRequest(
    string Name,
    string Email,
    string? Password, // Puede ser nulo si no se desea cambiar
    string Role
);

public record UserResponse(
    string Id,
    string Name,
    string Email,
    string Role,
    string CreatedAt,
    string UpdatedAt
);