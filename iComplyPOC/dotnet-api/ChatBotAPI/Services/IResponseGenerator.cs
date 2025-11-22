using ChatBotAPI.Models;

namespace ChatBotAPI.Services;

/// <summary>
/// Service for generating simulated UK dental compliance chat responses.
/// </summary>
public interface IResponseGenerator
{
    /// <summary>
    /// Generates a complete chat response with content, follow-up questions, and footnotes.
    /// </summary>
    /// <param name="message">The user's message.</param>
    /// <param name="tenantId">The tenant identifier for context.</param>
    /// <returns>A ChatResponse with formatted content.</returns>
    ChatResponse GenerateResponse(string message, string tenantId);
}
