using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using DocumentAPI.Models;
using System.Text;
using System.Text.Json;

namespace DocumentAPI.Services;

public class BlobStorageService : IBlobStorageService
{
    private readonly BlobServiceClient _blobServiceClient;
    private readonly string _containerName;
    private readonly ILogger<BlobStorageService> _logger;

    public BlobStorageService(IConfiguration configuration, ILogger<BlobStorageService> logger)
    {
        var connectionString = configuration["BlobStorage:ConnectionString"] 
            ?? throw new InvalidOperationException("BlobStorage:ConnectionString is not configured");
        
        _containerName = configuration["BlobStorage:ContainerName"] 
            ?? throw new InvalidOperationException("BlobStorage:ContainerName is not configured");
        
        _blobServiceClient = new BlobServiceClient(connectionString);
        _logger = logger;
    }

    public async Task<DocumentResponse?> GetDocumentAsync(string fileName)
    {
        try
        {
            // Blobs are stored as {guid}.txt format
            var blobName = fileName.EndsWith(".txt", StringComparison.OrdinalIgnoreCase) 
                ? fileName 
                : $"{fileName}.txt";
            
            var containerClient = _blobServiceClient.GetBlobContainerClient(_containerName);
            
            // Log available blobs for debugging (first 10)
            _logger.LogDebug("Looking for blob: {BlobName}", blobName);
            var blobCount = 0;
            await foreach (var blobItem in containerClient.GetBlobsAsync(prefix: fileName.Substring(0, Math.Min(8, fileName.Length))))
            {
                _logger.LogDebug("Found blob in container: {BlobName}", blobItem.Name);
                blobCount++;
                if (blobCount >= 10) break;
            }
            
            var blobClient = containerClient.GetBlobClient(blobName);

            if (!await blobClient.ExistsAsync())
            {
                _logger.LogWarning("Blob {BlobName} not found in container {ContainerName}", blobName, _containerName);
                return null;
            }

            // Download blob content
            BlobDownloadResult download = await blobClient.DownloadContentAsync();
            string content = download.Content.ToString();

            // Get blob metadata
            BlobProperties properties = await blobClient.GetPropertiesAsync();
            
            var metadata = new DocumentMetadata
            {
                DocumentId = GetMetadataValue(properties.Metadata, "documentid"),
                DocumentName = GetMetadataValue(properties.Metadata, "documentname", fileName),
                TenantId = GetMetadataValue(properties.Metadata, "tenantid"),
                Version = GetMetadataValue(properties.Metadata, "version"),
                AdoptedFromId = GetMetadataValue(properties.Metadata, "adoptedfromid", null),
                Folder = GetMetadataValue(properties.Metadata, "folder"),
                Category = GetMetadataValue(properties.Metadata, "category"),
                Code = GetMetadataValue(properties.Metadata, "code"),
                LastEdited = ParseDateTime(GetMetadataValue(properties.Metadata, "lastedited", null))
            };

            return new DocumentResponse
            {
                Content = content,
                Metadata = metadata
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving document {FileName} from blob storage", fileName);
            throw;
        }
    }

    private string GetMetadataValue(IDictionary<string, string> metadata, string key, string? defaultValue = "")
    {
        return metadata.TryGetValue(key, out var value) ? value : defaultValue ?? string.Empty;
    }

    private DateTime? ParseDateTime(string? dateString)
    {
        if (string.IsNullOrEmpty(dateString))
            return null;

        if (DateTime.TryParse(dateString, out var result))
            return result;

        return null;
    }
}
