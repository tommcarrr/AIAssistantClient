using DocumentAPI.Models;

namespace DocumentAPI.Services;

public interface IBlobStorageService
{
    Task<DocumentResponse?> GetDocumentAsync(string fileName);
}
