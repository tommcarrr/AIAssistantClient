# ChatBotClient

A monorepo containing a standalone JavaScript chat widget and a sample React application demonstrating its integration.

## Project Structure

```text
ChatBotClient/
├── widget/           # Standalone chat widget (TypeScript + Vite)
├── sample-app/       # Sample React app demonstrating integration
├── .github/
│   └── workflows/
│       └── ci.yml    # GitHub Actions CI pipeline
└── package.json      # Root package with unified scripts
```

## Quick Start

### Prerequisites

**For Widget & Sample App:**
- Node.js 18.x or 20.x
- npm

**For iComply POC:**
- Node.js 18.x or 20.x
- Python 3.11+
- .NET 8 SDK
- Docker & Docker Compose (for containerized deployment)

### Development

1. **Install dependencies:**

   ```bash
   # Widget dependencies
   cd widget && npm install
   
   # Sample app dependencies
   cd sample-app && npm install
   ```

2. **Run development servers:**

   ```bash
   # Widget dev server
   cd widget && npm run dev
   
   # Sample app dev server
   cd sample-app && npm run dev
   ```

## Unified Scripts

The root `package.json` provides unified scripts for working across both projects:

### Build

Build both widget and sample app:

```bash
npm run build
```

Individual builds:

```bash
npm run build:widget
npm run build:sample
```

### Testing

Run all tests:

```bash
npm test
```

### Linting

Lint both projects:

```bash
npm run lint
```

Individual linting:

```bash
npm run lint:widget
npm run lint:sample
```

### Formatting

Format all code:

```bash
npm run format
```

Check formatting without making changes:

```bash
npm run format:check
```

Individual formatting:

```bash
npm run format:widget
npm run format:sample
npm run format:check:widget
npm run format:check:sample
```

### Complete CI Pipeline

Run all checks (lint, format check, test, build):

```bash
npm run ci
```

This command runs:

1. Linting for both projects
2. Format checking for both projects
3. Widget unit tests
4. Build for both projects

## CI/CD Pipeline

The project includes a GitHub Actions CI pipeline (`.github/workflows/ci.yml`) that:

- Runs on pushes to `main`, `develop`, and `feature/**` branches
- Runs on pull requests to `main` and `develop`
- Tests against Node.js 18.x and 20.x
- Executes all quality checks:
  - Linting
  - Format checking
  - Unit tests
  - Production builds
- Uploads build artifacts (on Node.js 20.x only)

### CI Pipeline Steps

1. **Checkout code** - Uses `actions/checkout@v4`
2. **Setup Node.js** - Uses `actions/setup-node@v4` with npm caching
3. **Install dependencies** - Runs `npm ci` in both widget and sample-app
4. **Lint** - Runs ESLint on both projects
5. **Format check** - Verifies Prettier formatting
6. **Test** - Runs Vitest unit tests (widget only)
7. **Build** - Creates production builds for both projects
8. **Upload artifacts** - Stores build outputs for 7 days

## Project Details

### Widget

A standalone, framework-agnostic chat widget built with TypeScript and Vite.

- **Location:** `widget/`
- **Documentation:** `widget/README.md`
- **Tech Stack:** TypeScript 5.3, Vite 5.0, Vitest 1.0
- **Features:** Shadow DOM, localStorage persistence, Markdown support, fullscreen mode
- **Tests:** 61 unit tests covering all functionality

### Sample App

A React application demonstrating widget integration and API usage.

- **Location:** `sample-app/`
- **Documentation:** `sample-app/README.md`
- **Tech Stack:** React 18, TypeScript 5.3, Vite 5.0
- **Features:** Control panel, event logging, mock backend simulation

### iComply POC

A proof-of-concept implementation demonstrating the chat widget integrated with a full-stack application using .NET 8, Django 5.1.5, and React 0.14.9.

- **Location:** `iComplyPOC/`
- **Architecture:** React 0.14.9 Frontend → Django Backend → .NET 8 ChatBotAPI
- **Services:**
  - `.NET API` (Port 8003): Core response generation service
  - `Django Backend` (Port 8001): Middleware proxy with CORS handling
  - `React Frontend` (Port 8082): Legacy React integration demo
- **Documentation:**
  - `.NET API`: `iComplyPOC/dotnet-api/README.md`
  - `Django Backend`: `iComplyPOC/django-backend/README.md`
  - `Frontend`: `iComplyPOC/frontend/README.md`

## Quality Standards

All code in this repository follows strict quality standards defined in `CONSTITUTION.md`:

- Zero TypeScript errors
- All tests passing
- Linting and formatting passing
- Strong typing (no `any`)
- Comprehensive documentation
- Clear error handling

## Documentation

Detailed documentation is organized in the `docs/` folder:

- **[Documentation Index](docs/README.md)** - Complete documentation overview
- **[Azure Integration Guide](docs/AZURE_INTEGRATION.md)** - Azure Cognitive Search + OpenAI setup
- **[Test Results](docs/TEST_RESULTS.md)** - Comprehensive testing documentation
- **[Security Review](docs/SECURITY_REVIEW.md)** - Security analysis and recommendations
- **[Performance Results](docs/PERFORMANCE_TEST_RESULTS.md)** - Performance benchmarks

For iComply POC specific documentation, see `iComplyPOC/docs/`.

## Contributing

Work is tracked in `BACKLOG.md` with tasks organized by epic. Each task includes:

- Goal description
- Exit criteria
- Completion status

### Workflow

1. Pick next incomplete task from `BACKLOG.md`
2. Create feature branch: `feature/<TASK-ID>`
3. Implement changes following `CONSTITUTION.md` standards
4. Run all checks: `npm run ci`
5. Update documentation
6. Commit with format: `[TASK-ID] Summary`
7. Mark task complete in `BACKLOG.md`

## Docker Compose Setup

A complete Docker Compose configuration is available for running all services:

### Widget and Sample App

```bash
# Start widget CDN and sample app only
docker-compose up -d widget-cdn sample-app

# Widget CDN: http://localhost:9080
# Sample App: http://localhost:3000
```

### iComply POC (Full Stack)

```bash
# Start all iComply POC services
docker-compose up -d dotnet-api django-backend icomply-frontend

# .NET API: http://localhost:8003
# Django Backend: http://localhost:8001
# React Frontend: http://localhost:8082
```

### All Services

```bash
# Start everything
docker-compose up -d --build

# All services will start with health checks and proper dependency ordering
```

**Service Dependency Chain:**
- `dotnet-api` → `django-backend` → `icomply-frontend`
- `widget-cdn` → `sample-app`

**Health Checks:**
All services include health checks for reliable orchestration:
- .NET API: `http://localhost:8003/health`
- Django: `http://localhost:8001/api/health/`
- Frontend: `http://localhost:8082/health`
- Widget CDN: `http://localhost:9080/health`

See `DOCKER.md` for complete Docker setup documentation.

### Viewing Logs

View logs for specific services:

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f dotnet-api
docker-compose logs -f django-backend
docker-compose logs -f icomply-frontend
docker-compose logs -f widget-cdn
docker-compose logs -f sample-app

# Last 100 lines
docker-compose logs --tail=100 django-backend
```

### Running Tests Locally

#### .NET API Tests

```bash
cd iComplyPOC/dotnet-api
dotnet test
```

#### Django Backend Tests

```bash
cd iComplyPOC/django-backend
python -m venv venv
.\venv\Scripts\Activate.ps1  # Windows
source venv/bin/activate      # Linux/Mac
pip install -r requirements.txt
python manage.py test
```

#### Frontend Build & Tests

```bash
cd iComplyPOC/frontend
npm install
npm run type-check
npm run lint
npm run build
```

#### Widget Tests

```bash
cd widget
npm install
npm test
```

### Troubleshooting

#### Services Not Starting

**Check service health:**
```bash
docker-compose ps
```

**Rebuild containers:**
```bash
docker-compose down
docker-compose up -d --build --force-recreate
```

#### Port Conflicts

If ports are already in use:
- Widget CDN (9080): Change in docker-compose.yml
- Sample App (3000): Change in docker-compose.yml
- .NET API (8003): Change in docker-compose.yml and Django DOTNET_API_URL
- Django (8001): Change in docker-compose.yml and frontend API calls
- Frontend (8082): Change in docker-compose.yml and Django CORS settings

#### Connection Errors

**Django can't reach .NET API:**
- Check dotnet-api is healthy: `docker-compose ps`
- Verify environment variable: `docker-compose exec django-backend env | grep DOTNET`
- Check logs: `docker-compose logs dotnet-api`

**Browser can't reach Django:**
- Verify Django is running: `http://localhost:8001/api/health/`
- Check CORS settings in Django settings.py
- Check browser console for CORS errors

**Widget not loading:**
- Verify widget-cdn is healthy: `docker-compose ps`
- Check widget file exists: `curl http://localhost:9080/chat-widget.umd.js`
- Check browser console for 404 errors

#### Build Failures

**Clear Docker cache:**
```bash
docker-compose build --no-cache
docker system prune -a  # Remove all unused images
```

**Node.js memory issues:**
```bash
# Increase Node.js memory limit
$env:NODE_OPTIONS="--max-old-space-size=4096"  # Windows
export NODE_OPTIONS="--max-old-space-size=4096"  # Linux/Mac
```

**.NET restore failures:**
```bash
cd iComplyPOC/dotnet-api
dotnet clean
dotnet restore --force
dotnet build
```

#### Health Check Failures

If health checks fail repeatedly:
- Increase `start_period` in docker-compose.yml
- Check service logs for startup errors
- Verify health check endpoints respond correctly
- Ensure curl/wget are installed in containers

## License

MIT
