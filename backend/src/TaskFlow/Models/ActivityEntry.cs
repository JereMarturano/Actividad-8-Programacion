using System;

namespace TaskFlow.Models;

public class ActivityEntry
{
    public string Id { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // "created" | "status" | "assigned" | "comment" | "updated"
    public string Actor { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;
}
