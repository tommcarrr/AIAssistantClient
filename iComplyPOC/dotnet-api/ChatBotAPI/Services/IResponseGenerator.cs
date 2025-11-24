using ChatBotAPI.Models;

namespace ChatBotAPI.Services;

/// <summary>
/// Service for generating UK dental compliance chat responses.
/// This interface allows swapping between different response generation strategies:
/// - MockResponseGenerator: Hardcoded responses for testing/POC
/// - AzureResponseGenerator: AI-powered responses using Azure Cognitive Search + Azure OpenAI
/// </summary>
/// <remarks>
/// To switch implementations, update Program.cs:
/// <code>
/// // For POC/testing with hardcoded responses:
/// builder.Services.AddScoped&lt;IResponseGenerator, MockResponseGenerator&gt;();
/// 
/// // For production with Azure AI services:
/// builder.Services.AddScoped&lt;IResponseGenerator, AzureResponseGenerator&gt;();
/// </code>
/// </remarks>
public interface IResponseGenerator
{
    /// <summary>
    /// Generates a complete chat response with content, follow-up questions, and footnotes.
    /// </summary>
    /// <param name="message">The user's message or question about dental compliance.</param>
    /// <param name="tenantId">The tenant identifier for context and data isolation.</param>
    /// <returns>
    /// A Task containing a ChatResponse with:
    /// - Response: Markdown-formatted answer to the user's question
    /// - FollowUpQuestions: List of 2-3 relevant follow-up questions
    /// - Footnotes: List of source documents referenced in the response
    /// </returns>
    /// <exception cref="ArgumentException">Thrown when message or tenantId is null or empty.</exception>
    /// <exception cref="InvalidOperationException">Thrown when response generation fails.</exception>
    /// <remarks>
    /// Implementations should:
    /// - Filter data by tenantId for proper tenant isolation
    /// - Generate responses in markdown format for consistent rendering
    /// - Include 2-3 relevant follow-up questions
    /// - Provide document footnotes with GUIDs for citation tracking
    /// - Handle errors gracefully and log failures
    /// - Support async operations for external API calls (Azure OpenAI, Azure Search)
    /// </remarks>
    Task<ChatResponse> GenerateResponseAsync(string message, string tenantId);

    /// <summary>
    /// Generates a chat response synchronously.
    /// </summary>
    /// <param name="message">The user's message or question about dental compliance.</param>
    /// <param name="tenantId">The tenant identifier for context and data isolation.</param>
    /// <returns>
    /// A ChatResponse with markdown-formatted answer, follow-up questions, and footnotes.
    /// </returns>
    /// <remarks>
    /// This method is maintained for backward compatibility.
    /// New implementations should use <see cref="GenerateResponseAsync"/> instead.
    /// Default implementation calls GenerateResponseAsync().GetAwaiter().GetResult().
    /// </remarks>
    ChatResponse GenerateResponse(string message, string tenantId)
    {
        return GenerateResponseAsync(message, tenantId).GetAwaiter().GetResult();
    }
}
