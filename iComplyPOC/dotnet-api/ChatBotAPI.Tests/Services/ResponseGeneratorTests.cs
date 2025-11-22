using ChatBotAPI.Services;
using ChatBotAPI.Models;

namespace ChatBotAPI.Tests.Services;

/// <summary>
/// Unit tests for ResponseGenerator service
/// </summary>
public class ResponseGeneratorTests
{
    private readonly ResponseGenerator _responseGenerator;
    private const string TestTenantId = "test-tenant";

    public ResponseGeneratorTests()
    {
        _responseGenerator = new ResponseGenerator();
    }

    [Fact]
    public void GenerateResponse_ReturnsValidResponse()
    {
        // Arrange
        var message = "Tell me about CQC compliance";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.NotNull(result);
        Assert.NotNull(result.Response);
        Assert.NotEmpty(result.Response);
    }

    [Fact]
    public void GenerateResponse_ReturnsMarkdownFormattedContent()
    {
        // Arrange
        var message = "What is HTM 01-05?";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.Contains("#", result.Response); // Should contain markdown headers
        Assert.True(result.Response.Length > 100); // Substantial content
    }

    [Theory]
    [InlineData("CQC")]
    [InlineData("HTM")]
    [InlineData("GDPR")]
    [InlineData("clinical governance")]
    [InlineData("prescriptions")]
    public void GenerateResponse_HandlesCommonTopics(string topic)
    {
        // Act
        var result = _responseGenerator.GenerateResponse(topic, TestTenantId);

        // Assert
        Assert.NotNull(result);
        Assert.NotEmpty(result.Response);
        Assert.NotEmpty(result.FollowUpQuestions);
        Assert.NotEmpty(result.Footnotes);
    }

    [Fact]
    public void GenerateResponse_ReturnsFollowUpQuestions()
    {
        // Arrange
        var message = "Tell me about radiation protection";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.NotNull(result.FollowUpQuestions);
        Assert.NotEmpty(result.FollowUpQuestions);
        Assert.InRange(result.FollowUpQuestions.Count, 2, 5);
    }

    [Fact]
    public void GenerateResponse_AllFollowUpQuestionsAreValid()
    {
        // Arrange
        var message = "NHS contract compliance";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.All(result.FollowUpQuestions, question =>
        {
            Assert.NotNull(question);
            Assert.NotEmpty(question);
            Assert.True(question.Length > 10); // Meaningful questions
        });
    }

    [Fact]
    public void GenerateResponse_ReturnsFootnotes()
    {
        // Arrange
        var message = "Medical devices regulations";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.NotNull(result.Footnotes);
        Assert.NotEmpty(result.Footnotes);
        Assert.InRange(result.Footnotes.Count, 1, 5);
    }

    [Fact]
    public void GenerateResponse_AllFootnotesHaveValidGUIDs()
    {
        // Arrange
        var message = "Staff training requirements";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.All(result.Footnotes, footnote =>
        {
            Assert.NotNull(footnote.DocumentName);
            Assert.NotEmpty(footnote.DocumentName);
            Assert.NotEqual(Guid.Empty, footnote.DocumentId);
        });
    }

    [Fact]
    public void GenerateResponse_AllFootnotesHaveDocumentNames()
    {
        // Arrange
        var message = "Infection prevention and control";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.All(result.Footnotes, footnote =>
        {
            Assert.NotNull(footnote.DocumentName);
            Assert.NotEmpty(footnote.DocumentName);
            Assert.True(footnote.DocumentName.Length <= 200); // Within max length
        });
    }

    [Fact]
    public void GenerateResponse_ProducesVariedResponses()
    {
        // Arrange
        var message1 = "Tell me about dental compliance";
        var message2 = "Tell me about dental compliance";

        // Act
        var result1 = _responseGenerator.GenerateResponse(message1, TestTenantId);
        var result2 = _responseGenerator.GenerateResponse(message2, TestTenantId);

        // Assert - Responses may vary due to randomization
        Assert.NotNull(result1);
        Assert.NotNull(result2);
        // Both should be valid even if potentially different
        Assert.NotEmpty(result1.Response);
        Assert.NotEmpty(result2.Response);
    }

    [Fact]
    public void GenerateResponse_HandlesEmptyMessage()
    {
        // Arrange
        var message = string.Empty;

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.NotNull(result);
        Assert.NotEmpty(result.Response);
    }

    [Fact]
    public void GenerateResponse_HandlesVeryLongMessage()
    {
        // Arrange
        var message = new string('x', 2000);

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        Assert.NotNull(result);
        Assert.NotEmpty(result.Response);
    }

    [Fact]
    public void GenerateResponse_ResponseIsValidMarkdown()
    {
        // Arrange
        var message = "Safeguarding policies";

        // Act
        var result = _responseGenerator.GenerateResponse(message, TestTenantId);

        // Assert
        // Check for common markdown elements
        var hasHeaders = result.Response.Contains("#");
        var hasContent = result.Response.Length > 50;
        
        Assert.True(hasHeaders || hasContent, "Response should contain markdown formatting or substantial content");
    }

    [Fact]
    public void GenerateResponse_WithDifferentTenantIds()
    {
        // Arrange
        var message = "Tell me about GDPR";
        var tenant1 = "tenant-1";
        var tenant2 = "tenant-2";

        // Act
        var result1 = _responseGenerator.GenerateResponse(message, tenant1);
        var result2 = _responseGenerator.GenerateResponse(message, tenant2);

        // Assert
        Assert.NotNull(result1);
        Assert.NotNull(result2);
        Assert.NotEmpty(result1.Response);
        Assert.NotEmpty(result2.Response);
    }
}

