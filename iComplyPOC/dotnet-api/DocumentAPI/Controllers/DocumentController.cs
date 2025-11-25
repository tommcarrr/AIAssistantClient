using DocumentAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace DocumentAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DocumentController : ControllerBase
{
    private readonly IBlobStorageService _blobStorageService;
    private readonly ILogger<DocumentController> _logger;

    public DocumentController(IBlobStorageService blobStorageService, ILogger<DocumentController> logger)
    {
        _blobStorageService = blobStorageService;
        _logger = logger;
    }

    /// <summary>
    /// Get a document by filename from blob storage
    /// </summary>
    /// <param name="filename">The name of the file in blob storage</param>
    /// <returns>Document content and metadata</returns>
    [HttpGet("{filename}")]
    [ProducesResponseType(typeof(Models.DocumentResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> GetDocument(string filename)
    {
        try
        {
            _logger.LogInformation("Retrieving document: {FileName}", filename);
            
            var document = await _blobStorageService.GetDocumentAsync(filename);
            
            if (document == null)
            {
                _logger.LogWarning("Document not found: {FileName}", filename);
                return NotFound(new { message = $"Document '{filename}' not found" });
            }

            return Ok(document);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving document: {FileName}", filename);
            return StatusCode(500, new { message = "An error occurred while retrieving the document" });
        }
    }
}
