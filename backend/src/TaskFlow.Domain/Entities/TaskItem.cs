namespace TaskFlow.Domain.Entities;

public class TaskItem
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Key { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Responsible { get; set; }
    public string Status { get; set; } = "ToDo"; // "ToDo" | "InProgress" | "Done"
    public string Priority { get; set; } = "Medium"; // "Low" | "Medium" | "High" | "Urgent"
    
    // In EF Core, primitive collections like List<string> can be stored as JSON or with a value converter
    public string TagsJson { get; set; } = "[]"; 

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Relationship
    public ICollection<ActivityEntry> Activity { get; set; } = new List<ActivityEntry>();
}
