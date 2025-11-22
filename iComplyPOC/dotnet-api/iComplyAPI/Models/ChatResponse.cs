using System.ComponentModel.DataAnnotations;

namespace iComplyAPI.Models;

/// <summary>
/// Represents a chat response with compliance content and references.
/// </summary>
public class ChatResponse
{
    /// <summary>
    /// Gets or sets the formatted response text (may include Markdown).
    /// </summary>
    /// <example># CQC Essential Standards\n\nThe Care Quality Commission regulates...</example>
    [Required(ErrorMessage = "Response is required")]
    public required string Response { get; set; }

    /// <summary>
    /// Gets or sets the list of suggested follow-up questions.
    /// </summary>
    /// <example>["Would you like to know more about CQC inspections?", "Should I explain HTM 01-05?"]</example>
    [Required(ErrorMessage = "Follow-up questions are required")]
    public required List<string> FollowUpQuestions { get; set; }

    /// <summary>
    /// Gets or sets the list of document references cited in the response.
    /// </summary>
    [Required(ErrorMessage = "Footnotes are required")]
    public required List<Footnote> Footnotes { get; set; }
}
