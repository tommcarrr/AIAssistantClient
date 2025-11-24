# iComply POC - React Frontend

## Overview
React 0.14.9 frontend for testing the iComply chat widget integration with the Django backend.

## Technology Stack
- **React**: 0.14.9 (matches production iComply environment)
- **TypeScript**: 4.9.5 (ES5 target for older browser compatibility)
- **Webpack**: 5.x with dev server
- **ESLint**: 8.x with TypeScript and React plugins
- **Prettier**: 2.8.x for code formatting

## Prerequisites
- Node.js 14.x or higher
- npm 6.x or higher
- Docker (optional, for containerized deployment)

## Installation
```bash
npm install
```

## Development
Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:8082`

## Build
Create a production build:
```bash
npm run build
```

Output will be in the `dist/` directory.

## Docker Deployment
Build and run the frontend in a Docker container with NGINX:

```bash
# Build the Docker image
docker build -t icomply-frontend:latest .

# Run the container
docker run -d -p 8082:8082 --name icomply-frontend icomply-frontend:latest

# Check health
curl http://localhost:8082/health

# Stop and remove
docker stop icomply-frontend
docker rm icomply-frontend
```

The Dockerfile uses a multi-stage build:
- **Stage 1**: Node.js 18 Alpine for building the production bundle
- **Stage 2**: NGINX Alpine for serving static files

## Code Quality
```bash
# Run ESLint
npm run lint

# Format code with Prettier
npm run format

# Type check with TypeScript
npm run type-check
```

## Architecture
- **Dev Server**: Port 8082 (Webpack Dev Server)
- **Django Backend**: Port 8001 (CORS enabled)
- **.NET API**: Port 8003 (behind Django)

## API Integration
The frontend communicates with the Django backend at `http://localhost:8001/api/chatbot/` which proxies requests to the .NET ChatBotAPI.

## Error Handling
The application includes comprehensive error handling:
- **Widget initialization failures**: Retries loading after 1 second if widget CDN is slow
- **Network errors**: Displays user-friendly messages when backend is unreachable
- **Timeout errors**: 30-second timeout with clear timeout message to user
- **Invalid responses**: Validates response structure from backend
- **HTTP errors**: Handles 4xx and 5xx errors with appropriate messages
- **Thinking indicator**: Always cleared on errors to prevent UI lockup
- **Widget errors**: Captured via onError callback and displayed to user

All errors are logged to console for debugging and displayed in the UI status panel.

## Project Structure
```
frontend/
├── src/
│   ├── index.tsx          # Application entry point
│   ├── App.tsx            # Main React component
│   ├── App.css            # Application styles
│   ├── api.ts             # Django API client
│   ├── chat-widget.d.ts   # TypeScript definitions for widget
│   └── index.html         # HTML template
├── dist/                  # Production build output
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── webpack.config.js      # Webpack configuration
```

## Styling
The application uses a clean, professional design with:
- **Responsive layout**: Adapts to mobile, tablet, and desktop screens
- **Neutral color scheme**: White background with blue accents
- **Card-based UI**: Each section is a styled panel with hover effects
- **CSS organization**: Separate App.css file for maintainability
- **Widget-friendly**: Bottom padding ensures widget doesn't overlap content

The CSS includes media queries for:
- Desktop (default): Full-width panels with max-width 900px
- Tablet (≤768px): Adjusted padding and font sizes
- Mobile (≤480px): Compact layout optimized for small screens

## Notes
- React 0.14.9 uses older JSX syntax and lifecycle methods
- ES5 target ensures compatibility with legacy browsers
- Hot module replacement enabled in development mode
