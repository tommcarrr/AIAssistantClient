using System.Text.Json.Serialization;

namespace ChatBotAPI.Models;

/// <summary>
/// Represents a compliance document from Azure Cognitive Search results.
/// </summary>
public class ComplianceDocument
{
    [JsonPropertyName("id")]
    public required string Id { get; set; }

    [JsonPropertyName("content")]
    public required string Content { get; set; }

    [JsonPropertyName("tenantId")]
    public required string TenantId { get; set; }

    [JsonPropertyName("documentId")]
    public required string DocumentId { get; set; }

    [JsonPropertyName("documentName")]
    public required string DocumentName { get; set; }

    [JsonPropertyName("version")]
    public int Version { get; set; }

    [JsonPropertyName("page")]
    public int Page { get; set; }

    [JsonPropertyName("totalPages")]
    public int TotalPages { get; set; }

    [JsonPropertyName("contentLength")]
    public int ContentLength { get; set; }

    [JsonPropertyName("exportedAt")]
    public DateTimeOffset ExportedAt { get; set; }

    /// <summary>
    /// Search score from Azure Cognitive Search.
    /// </summary>
    [JsonPropertyName("@search.score")]
    public double SearchScore { get; set; }
}
