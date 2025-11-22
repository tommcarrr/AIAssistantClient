# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project file and restore dependencies
COPY ["iComplyAPI/iComplyAPI.csproj", "iComplyAPI/"]
RUN dotnet restore "iComplyAPI/iComplyAPI.csproj"

# Copy source code and build
COPY . .
WORKDIR "/src/iComplyAPI"
RUN dotnet build "iComplyAPI.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "iComplyAPI.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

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
ENTRYPOINT ["dotnet", "iComplyAPI.dll"]
