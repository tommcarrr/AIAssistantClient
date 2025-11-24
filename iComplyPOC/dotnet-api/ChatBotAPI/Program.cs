using ChatBotAPI.Services;
using ChatBotAPI.Models;
using Serilog;
using Serilog.Events;

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithEnvironmentName()
    .WriteTo.Console(outputTemplate: "[{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz}] [{Level:u3}] {Message:lj}{NewLine}{Exception}")
    .CreateLogger();

try
{
    Log.Information("Starting ChatBot API");

    var builder = WebApplication.CreateBuilder(args);

    // Use Serilog for logging
    builder.Host.UseSerilog();

    // Add services to the container.
    builder.Services.AddControllers();

// Configure Azure Search settings
builder.Services.Configure<AzureSearchConfig>(
    builder.Configuration.GetSection(AzureSearchConfig.SectionName));

// Configure Azure OpenAI settings
builder.Services.Configure<AzureOpenAIConfig>(
    builder.Configuration.GetSection(AzureOpenAIConfig.SectionName));

// Register ResponseGenerator as Singleton
// Use AzureResponseGenerator for production with real Azure services
// Use ResponseGenerator for development/testing with mock responses
var useAzureServices = builder.Configuration.GetValue<bool>("UseAzureServices", false);
if (useAzureServices)
{
    builder.Services.AddSingleton<IResponseGenerator, AzureResponseGenerator>();
    Log.Information("Using AzureResponseGenerator with real Azure services");
}
else
{
    builder.Services.AddSingleton<IResponseGenerator, ResponseGenerator>();
    Log.Information("Using mock ResponseGenerator for development");
}

// Configure CORS to allow requests from Django backend
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:8001")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Add Serilog request logging
app.UseSerilogRequestLogging(options =>
{
    options.MessageTemplate = "HTTP {RequestMethod} {RequestPath} responded {StatusCode} in {Elapsed:0.0000} ms";
    options.GetLevel = (httpContext, elapsed, ex) => LogEventLevel.Information;
    options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
    {
        diagnosticContext.Set("RequestHost", httpContext.Request.Host.Value);
        diagnosticContext.Set("RequestScheme", httpContext.Request.Scheme);
        
        // Extract TenantId from request body if present
        if (httpContext.Request.Headers.ContainsKey("X-TenantId"))
        {
            diagnosticContext.Set("TenantId", httpContext.Request.Headers["X-TenantId"].ToString());
        }
    };
});

app.UseCors();

app.MapControllers();

app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
