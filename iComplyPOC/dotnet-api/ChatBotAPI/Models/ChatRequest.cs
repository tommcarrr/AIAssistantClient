using System.ComponentModel.DataAnnotations;

namespace ChatBotAPI.Models;

/// <summary>
/// Represents a chat message request with tenant context.
/// </summary>
public class ChatRequest
{
    /// <summary>
    /// Gets or sets the user's message text.
    /// </summary>
    /// <example>What are the CQC essential standards?</example>
    [Required(ErrorMessage = "Message is required")]
    [MaxLength(2000, ErrorMessage = "Message cannot exceed 2000 characters")]
    public required string Message { get; set; }

    /// <summary>
    /// Gets or sets the tenant identifier for request context.
    /// </summary>
    /// <example>tenant-demo-001</example>
    [Required(ErrorMessage = "Tenant ID is required")]
    [MaxLength(100, ErrorMessage = "Tenant ID cannot exceed 100 characters")]
    public required string TenantId { get; set; }
}
