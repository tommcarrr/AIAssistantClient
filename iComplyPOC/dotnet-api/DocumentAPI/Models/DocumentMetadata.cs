namespace DocumentAPI.Models;

public class DocumentMetadata
{
    public string DocumentId { get; set; } = string.Empty;
    public string DocumentName { get; set; } = string.Empty;
    public string TenantId { get; set; } = string.Empty;
    public string Version { get; set; } = string.Empty;
    public string? AdoptedFromId { get; set; }
    public string Folder { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public DateTime? LastEdited { get; set; }
}
