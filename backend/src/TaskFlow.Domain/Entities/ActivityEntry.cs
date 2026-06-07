namespace TaskFlow.Domain.Entities;

public class ActivityEntry
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Type { get; set; } = string.Empty; // "created" | "status" | "comment"
    public string Actor { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    // Foreign Key
    public string TaskItemId { get; set; } = string.Empty;
    public TaskItem? TaskItem { get; set; }
}
