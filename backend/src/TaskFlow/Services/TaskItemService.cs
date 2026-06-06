using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using TaskFlow.Models;

namespace TaskFlow.Services;

public class TaskItemService
{
    private readonly string _filePath = "tasks.json";
    private readonly List<TaskItem> _tasks = new();
    private readonly object _lock = new();

    public TaskItemService()
    {
        LoadTasks();
    }

    private void LoadTasks()
    {
        lock (_lock)
        {
            try
            {
                if (File.Exists(_filePath))
                {
                    string json = File.ReadAllText(_filePath);
                    var list = JsonSerializer.Deserialize<List<TaskItem>>(json, new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });
                    if (list != null)
                    {
                        _tasks.Clear();
                        _tasks.AddRange(list);
                        return;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error loading tasks.json: {ex.Message}");
            }

            // Seed initial tasks if file doesn't exist or is invalid
            SeedTasks();
        }
    }

    private void SaveTasks()
    {
        lock (_lock)
        {
            try
            {
                var options = new JsonSerializerOptions { WriteIndented = true };
                string json = JsonSerializer.Serialize(_tasks, options);
                File.WriteAllText(_filePath, json);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error saving tasks.json: {ex.Message}");
            }
        }
    }

    private void SeedTasks()
    {
        _tasks.Clear();
        SaveTasks();
    }

    public List<TaskItem> ListTasks()
    {
        lock (_lock)
        {
            return _tasks.ToList();
        }
    }

    public TaskItem CreateTask(string title, string? description, string responsible, string priority, string status)
    {
        lock (_lock)
        {
            int nextIdInt = 1;
            if (_tasks.Count > 0)
            {
                nextIdInt = _tasks.Max(t => int.TryParse(t.Id, out int val) ? val : 0) + 1;
            }
            string id = nextIdInt.ToString();
            string key = $"NOVA-{100 + nextIdInt}";
            string nowIso = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ");

            var newTask = new TaskItem
            {
                Id = id,
                Key = key,
                Title = title,
                Description = description,
                Responsible = responsible,
                Status = string.IsNullOrEmpty(status) ? "ToDo" : status,
                Priority = string.IsNullOrEmpty(priority) ? "Medium" : priority,
                CreatedAt = nowIso,
                UpdatedAt = nowIso,
                Tags = new List<string>(),
                Activity = new List<ActivityEntry>
                {
                    new ActivityEntry
                    {
                        Id = "a1",
                        Type = "created",
                        Actor = responsible,
                        Message = "created this task",
                        Timestamp = nowIso
                    }
                }
            };

            _tasks.Add(newTask);
            SaveTasks();
            return newTask;
        }
    }

    public void CreateTask(string title, string description, string responsible)
    {
        CreateTask(title, description, responsible, "Medium", "ToDo");
    }

    public void CreateTask(string title, string responsible)
    {
        CreateTask(title, null, responsible, "Medium", "ToDo");
    }

    public TaskItem UpdateTaskStatus(string id, string newStatus)
    {
        lock (_lock)
        {
            var task = _tasks.FirstOrDefault(t => t.Id == id);
            if (task == null)
            {
                throw new ArgumentException($"Task with ID {id} not found.");
            }

            if (task.Status != newStatus)
            {
                string nowIso = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ");
                task.Status = newStatus;
                task.UpdatedAt = nowIso;
                
                string friendlyStatus = newStatus == "InProgress" ? "In Progress" : newStatus;
                task.Activity.Add(new ActivityEntry
                {
                    Id = $"a{task.Activity.Count + 1}",
                    Type = "status",
                    Actor = task.Responsible ?? "System",
                    Message = $"moved to {friendlyStatus}",
                    Timestamp = nowIso
                });

                SaveTasks();
            }

            return task;
        }
    }

    // Keep compatibility for any old signatures
    public void UpdateTaskStatus(int id, TaskStatus newStatus)
    {
        UpdateTaskStatus(id.ToString(), newStatus.ToString());
    }
}
