using Microsoft.EntityFrameworkCore;
using TaskFlow.Domain.Entities;
using TaskFlow.Domain.Repositories;
using TaskFlow.Infrastructure.Data;

namespace TaskFlow.Infrastructure.Repositories;

public class TaskRepository : ITaskRepository
{
    private readonly TaskFlowDbContext _context;

    public TaskRepository(TaskFlowDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(TaskItem taskItem)
    {
        await _context.Tasks.AddAsync(taskItem);
        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(TaskItem taskItem)
    {
        _context.Tasks.Remove(taskItem);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<TaskItem>> GetAllAsync()
    {
        return await _context.Tasks.Include(t => t.Activity).ToListAsync();
    }

    public async Task<TaskItem?> GetByIdAsync(string id)
    {
        return await _context.Tasks.Include(t => t.Activity).FirstOrDefaultAsync(t => t.Id == id);
    }

    public async Task<IEnumerable<TaskItem>> GetByResponsibleAsync(string responsibleName)
    {
        return await _context.Tasks.Include(t => t.Activity)
                                   .Where(t => t.Responsible == responsibleName)
                                   .ToListAsync();
    }

    public async Task<int> GetMaxIdAsync()
    {
        var any = await _context.Tasks.AnyAsync();
        if (!any) return 0;
        
        // This relies on the ID being castable to int or trying to parse it.
        // For simplicity, we just fetch all IDs and find max locally if it's strings, 
        // but EF Core might struggle to cast strings to ints in SQLite query.
        // Let's do it in memory for now since this is exactly what the old code did.
        var ids = await _context.Tasks.Select(t => t.Id).ToListAsync();
        return ids.Select(id => int.TryParse(id, out var val) ? val : 0).DefaultIfEmpty(0).Max();
    }

    public async Task UpdateAsync(TaskItem taskItem)
    {
        _context.Tasks.Update(taskItem);
        await _context.SaveChangesAsync();
    }
}
