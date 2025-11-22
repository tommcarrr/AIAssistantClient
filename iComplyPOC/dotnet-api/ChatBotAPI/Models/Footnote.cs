using System.ComponentModel.DataAnnotations;

namespace ChatBotAPI.Models;

/// <summary>
/// Represents a document reference footnote in a chat response.
/// </summary>
public class Footnote
{
    /// <summary>
    /// Gets or sets the name of the referenced document.
    /// </summary>
    /// <example>CQC Essential Standards Guide 2024</example>
    [Required(ErrorMessage = "Document name is required")]
    [MaxLength(200, ErrorMessage = "Document name cannot exceed 200 characters")]
    public required string DocumentName { get; set; }

    /// <summary>
    /// Gets or sets the unique identifier of the document.
    /// </summary>
    /// <example>550e8400-e29b-41d4-a716-446655440000</example>
    [Required(ErrorMessage = "Document ID is required")]
    public required Guid DocumentId { get; set; }
}
