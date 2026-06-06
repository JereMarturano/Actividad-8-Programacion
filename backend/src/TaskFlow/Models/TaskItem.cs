using System;
using System.Collections.Generic;

namespace TaskFlow.Models;

public class TaskItem
{
    public string Id { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Responsible { get; set; }
    public string Status { get; set; } = "ToDo"; // "ToDo" | "InProgress" | "Done"
    public string Priority { get; set; } = "Medium"; // "Low" | "Medium" | "High" | "Urgent"
    public List<string> Tags { get; set; } = new();
    public string CreatedAt { get; set; } = string.Empty;
    public string UpdatedAt { get; set; } = string.Empty;
    public List<ActivityEntry> Activity { get; set; } = new();
}
