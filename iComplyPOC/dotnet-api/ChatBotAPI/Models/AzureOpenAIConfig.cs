namespace ChatBotAPI.Models;

/// <summary>
/// Configuration for Azure OpenAI service.
/// </summary>
public class AzureOpenAIConfig
{
    public const string SectionName = "AzureOpenAI";

    /// <summary>
    /// Azure OpenAI service endpoint URL.
    /// </summary>
    public required string Endpoint { get; set; }

    /// <summary>
    /// Azure OpenAI API key.
    /// </summary>
    public required string ApiKey { get; set; }

    /// <summary>
    /// Name of the deployed model to use for chat completion.
    /// </summary>
    public required string DeploymentName { get; set; }

    /// <summary>
    /// Name of the deployed model to use for search term extraction.
    /// If not specified, uses DeploymentName.
    /// </summary>
    public string? ExtractionModelDeploymentName { get; set; }

    /// <summary>
    /// Maximum number of tokens in the completion response.
    /// </summary>
    public int MaxTokens { get; set; } = 2000;

    /// <summary>
    /// Temperature for response generation (0.0 = deterministic, 1.0 = creative).
    /// </summary>
    public double Temperature { get; set; } = 0.3;
}
