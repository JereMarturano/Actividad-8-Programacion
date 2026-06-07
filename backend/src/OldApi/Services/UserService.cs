using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.RegularExpressions;
using TaskFlow.Models;

namespace TaskFlow.Services;

public class UserService
{
    private readonly string _filePath = "users.json";
    private readonly List<User> _users = new();
    private readonly object _lock = new();

    public UserService()
    {
        LoadUsers();
    }

    private void LoadUsers()
    {
        lock (_lock)
        {
            try
            {
                if (File.Exists(_filePath))
                {
                    string json = File.ReadAllText(_filePath);
                    var list = JsonSerializer.Deserialize<List<User>>(json, new JsonSerializerOptions
                    {
                        PropertyNameCaseInsensitive = true
                    });
                    if (list != null)
                    {
                        _users.Clear();
                        _users.AddRange(list);
                        return;
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error loading users.json: {ex.Message}");
            }

            // Seed initial administrator if file doesn't exist or is invalid
            SeedAdmin();
        }
    }

    private void SaveUsers()
    {
        lock (_lock)
        {
            try
            {
                var options = new JsonSerializerOptions { WriteIndented = true };
                string json = JsonSerializer.Serialize(_users, options);
                File.WriteAllText(_filePath, json);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error saving users.json: {ex.Message}");
            }
        }
    }

    private void SeedAdmin()
    {
        _users.Clear();
        string nowIso = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ");
        
        // Seed default admin user: Jeremias Marturano
        var admin = new User
        {
            Id = "1",
            Name = "Jeremias Marturano",
            Email = "jeremias.marturano@novatech.io",
            PasswordHash = PasswordHasher.HashPassword("password123"),
            Role = "Administrator",
            CreatedAt = nowIso,
            UpdatedAt = nowIso
        };
        _users.Add(admin);
        SaveUsers();
    }

    public List<User> ListUsers()
    {
        lock (_lock)
        {
            return _users.ToList();
        }
    }

    public User? GetUserById(string id)
    {
        lock (_lock)
        {
            return _users.FirstOrDefault(u => u.Id == id);
        }
    }

    public User CreateUser(string name, string email, string password, string role)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("El nombre es obligatorio.");
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("El email es obligatorio.");
        if (string.IsNullOrWhiteSpace(password))
            throw new ArgumentException("La contraseña es obligatoria.");
        if (password.Length < 6)
            throw new ArgumentException("La contraseña debe tener al menos 6 caracteres.");

        email = email.Trim().ToLowerInvariant();
        if (!IsValidEmail(email))
            throw new ArgumentException("El formato del email no es válido.");

        lock (_lock)
        {
            if (_users.Any(u => u.Email.ToLowerInvariant() == email))
                throw new ArgumentException("El email ya está registrado.");

            int nextIdInt = 1;
            if (_users.Count > 0)
            {
                nextIdInt = _users.Max(u => int.TryParse(u.Id, out int val) ? val : 0) + 1;
            }
            string id = nextIdInt.ToString();
            string nowIso = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ");

            var newUser = new User
            {
                Id = id,
                Name = name.Trim(),
                Email = email,
                PasswordHash = PasswordHasher.HashPassword(password),
                Role = string.IsNullOrWhiteSpace(role) ? "Member" : role,
                CreatedAt = nowIso,
                UpdatedAt = nowIso
            };

            _users.Add(newUser);
            SaveUsers();
            return newUser;
        }
    }

    public User UpdateUser(string id, string name, string email, string? password, string role)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("El nombre es obligatorio.");
        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("El email es obligatorio.");
        if (password != null && password.Length > 0 && password.Length < 6)
            throw new ArgumentException("La contraseña debe tener al menos 6 caracteres.");

        email = email.Trim().ToLowerInvariant();
        if (!IsValidEmail(email))
            throw new ArgumentException("El formato del email no es válido.");

        lock (_lock)
        {
            var user = _users.FirstOrDefault(u => u.Id == id);
            if (user == null)
                throw new ArgumentException($"User with ID {id} not found.");

            if (_users.Any(u => u.Id != id && u.Email.ToLowerInvariant() == email))
                throw new ArgumentException("El email ya está registrado por otro usuario.");

            string nowIso = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ");

            user.Name = name.Trim();
            user.Email = email;
            user.Role = string.IsNullOrWhiteSpace(role) ? "Member" : role;
            user.UpdatedAt = nowIso;

            if (!string.IsNullOrEmpty(password))
            {
                user.PasswordHash = PasswordHasher.HashPassword(password);
            }

            SaveUsers();
            return user;
        }
    }

    public void DeleteUser(string id)
    {
        lock (_lock)
        {
            var user = _users.FirstOrDefault(u => u.Id == id);
            if (user == null)
                throw new ArgumentException($"User with ID {id} not found.");

            // Do not delete the last admin
            if (user.Role == "Administrator" && _users.Count(u => u.Role == "Administrator") == 1)
            {
                throw new ArgumentException("No se puede eliminar al único administrador.");
            }

            _users.Remove(user);
            SaveUsers();
        }
    }

    public User? Authenticate(string email, string password)
    {
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            return null;

        email = email.Trim().ToLowerInvariant();

        lock (_lock)
        {
            var user = _users.FirstOrDefault(u => u.Email.ToLowerInvariant() == email);
            if (user == null)
                return null;

            if (PasswordHasher.VerifyPassword(password, user.PasswordHash))
            {
                return user;
            }

            return null;
        }
    }

    private bool IsValidEmail(string email)
    {
        return Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$", RegexOptions.IgnoreCase);
    }
}
