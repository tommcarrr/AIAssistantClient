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

## Project Structure
```
frontend/
├── src/
│   ├── index.tsx          # Application entry point
│   ├── App.tsx            # Main React component
│   ├── api.ts             # Django API client
│   └── index.html         # HTML template
├── dist/                  # Production build output
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
└── webpack.config.js      # Webpack configuration
```

## Notes
- React 0.14.9 uses older JSX syntax and lifecycle methods
- ES5 target ensures compatibility with legacy browsers
- Hot module replacement enabled in development mode
