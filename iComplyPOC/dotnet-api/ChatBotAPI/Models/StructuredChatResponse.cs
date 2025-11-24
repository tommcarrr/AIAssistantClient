using System.Text.Json.Serialization;

namespace ChatBotAPI.Models;

/// <summary>
/// Structured response format for Azure OpenAI to return.
/// This ensures the LLM provides answers in a parseable format with sources.
/// </summary>
public class StructuredChatResponse
{
    /// <summary>
    /// The main response text answering the user's question.
    /// </summary>
    [JsonPropertyName("answer")]
    public required string Answer { get; set; }

    /// <summary>
    /// List of document IDs that were used to generate the answer.
    /// </summary>
    [JsonPropertyName("source_document_ids")]
    public required List<string> SourceDocumentIds { get; set; }

    /// <summary>
    /// Suggested follow-up questions based on the context.
    /// </summary>
    [JsonPropertyName("follow_up_questions")]
    public required List<string> FollowUpQuestions { get; set; }

    /// <summary>
    /// Confidence level in the answer (low, medium, high).
    /// </summary>
    [JsonPropertyName("confidence")]
    public string Confidence { get; set; } = "medium";
}
