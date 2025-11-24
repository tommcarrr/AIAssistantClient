namespace ChatBotAPI.Models;

/// <summary>
/// Configuration for Azure Cognitive Search service.
/// </summary>
public class AzureSearchConfig
{
    public const string SectionName = "AzureSearch";

    /// <summary>
    /// Azure Search service endpoint URL.
    /// </summary>
    public required string Endpoint { get; set; }

    /// <summary>
    /// Azure Search admin or query API key.
    /// </summary>
    public required string ApiKey { get; set; }

    /// <summary>
    /// Name of the search index to query.
    /// </summary>
    public required string IndexName { get; set; }

    /// <summary>
    /// Number of top results to retrieve from search.
    /// </summary>
    public int TopResults { get; set; } = 5;
}
