using Microsoft.AspNetCore.Mvc;

namespace iComplyAPI.Controllers;

/// <summary>
/// Provides health check endpoints for monitoring and orchestration.
/// </summary>
[ApiController]
[Route("[controller]")]
public class HealthController : ControllerBase
{
    /// <summary>
    /// Health check endpoint to verify the API is running.
    /// </summary>
    /// <returns>A health status object with timestamp.</returns>
    /// <response code="200">Returns healthy status.</response>
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        var response = new
        {
            status = "healthy",
            timestamp = DateTime.UtcNow.ToString("o") // ISO 8601 format
        };

        return Ok(response);
    }
}
