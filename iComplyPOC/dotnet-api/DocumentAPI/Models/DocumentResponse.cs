namespace DocumentAPI.Models;

public class DocumentResponse
{
    public string Content { get; set; } = string.Empty;
    public DocumentMetadata Metadata { get; set; } = new();
}
