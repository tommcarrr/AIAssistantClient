# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project file and restore dependencies
COPY ["ChatBotAPI/ChatBotAPI.csproj", "ChatBotAPI/"]
RUN dotnet restore "ChatBotAPI/ChatBotAPI.csproj"

# Copy source code and build
COPY . .
WORKDIR "/src/ChatBotAPI"
RUN dotnet build "ChatBotAPI.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "ChatBotAPI.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Install curl for health checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Copy published application
COPY --from=publish /app/publish .

# Expose port
EXPOSE 8003

# Set environment variables
ENV ASPNETCORE_URLS=http://+:8003
ENV ASPNETCORE_ENVIRONMENT=Production

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl --fail http://localhost:8003/health || exit 1

# Run the application
ENTRYPOINT ["dotnet", "ChatBotAPI.dll"]
