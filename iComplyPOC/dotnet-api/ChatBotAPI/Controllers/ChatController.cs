using ChatBotAPI.Models;
using ChatBotAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace ChatBotAPI.Controllers;

/// <summary>
/// Handles chat message requests and generates dental compliance responses.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ChatController : ControllerBase
{
    private readonly IResponseGenerator _responseGenerator;
    private readonly ILogger<ChatController> _logger;

    /// <summary>
    /// Initializes a new instance of the ChatController.
    /// </summary>
    public ChatController(IResponseGenerator responseGenerator, ILogger<ChatController> logger)
    {
        _responseGenerator = responseGenerator;
        _logger = logger;
    }

    /// <summary>
    /// Processes a chat message and returns a dental compliance response.
    /// </summary>
    /// <param name="request">The chat request containing the message and tenant ID.</param>
    /// <returns>A chat response with content, follow-up questions, and footnotes.</returns>
    /// <response code="200">Returns the generated response.</response>
    /// <response code="400">If the request is invalid.</response>
    /// <response code="500">If an internal server error occurs.</response>
    [HttpPost]
    [ProducesResponseType(typeof(ChatResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Post([FromBody] ChatRequest request)
    {
        try
        {
            // Validate request
            if (!ModelState.IsValid)
            {
                _logger.LogWarning("Invalid chat request received");
                return BadRequest(ModelState);
            }

            // Log tenant ID for tracking
            _logger.LogInformation("Processing chat request for tenant: {TenantId}, message length: {MessageLength}", 
                request.TenantId, request.Message.Length);

            // Generate response using async method (supports future Azure integration)
            var response = await _responseGenerator.GenerateResponseAsync(request.Message, request.TenantId);

            _logger.LogInformation("Successfully generated response for tenant: {TenantId}, footnotes: {FootnoteCount}", 
                request.TenantId, response.Footnotes.Count);

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing chat request for tenant: {TenantId}", request.TenantId);
            return StatusCode(StatusCodes.Status500InternalServerError, 
                new { error = "An error occurred processing your request" });
        }
    }
}
