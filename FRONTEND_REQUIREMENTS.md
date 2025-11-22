# FRONTEND_REQUIREMENTS.md

React 0.14.9 frontend for iComply POC.

## Purpose
Minimal React application demonstrating chat widget integration with multi-tier backend architecture.

## Requirements

### Technology
- React 0.14.9 (compatible with existing application)
- React-DOM 0.14.9
- Webpack for bundling
- TypeScript for type safety
- Babel for JSX/ES6 transpilation

### UI Components
- **Minimal page layout**
  - Simple header with "iComply Dental Compliance Assistant" title
  - Blank/neutral background
  - Chat widget loaded from CDN

- **No control panel** (production-like POC)
  - Widget opens on page load or via icon click
  - All interaction through widget itself

### Widget Integration
- Load widget via `<script>` tag from CDN (`http://localhost:8080/chat-widget.js`)
- Initialize on component mount
- Configure widget:
  - Title: "iComply Assistant"
  - Position: bottom-right
  - Persistence enabled
  
### Event Handlers

#### onUserMessage
- Capture user message from widget
- Show thinking indicator
- POST to Django backend: `/api/chat/message`
- Send: `{ message: string }`
- Handle response and errors

#### Message Receipt
- Receive response from Django
- Hide thinking indicator
- Use `receiveMessage()` to display in widget
- Handle errors with `onError` callback

### API Communication
- Django backend URL: `http://localhost:8001/api/chat/message`
- POST requests with JSON body
- Error handling with user-friendly messages
- Network timeout handling

### Build & Deployment
- Webpack dev server for development
- Production build to `/dist`
- Docker multi-stage build
- NGINX serving static files
- Port: 8082

### Error Handling
- Network failures
- Backend errors
- Widget initialization failures
- Display errors to user via widget or console

## Project Structure
```
iComplyPOC/frontend/
├── src/
│   ├── index.tsx          # Entry point
│   ├── App.tsx            # Main component
│   ├── api.ts             # Django API client
│   ├── chat-widget.d.ts   # Widget type definitions
│   └── index.html         # HTML template
├── webpack.config.js
├── tsconfig.json
├── package.json
├── Dockerfile
└── README.md
```

## Testing
- Manual smoke testing
- Widget initialization verification
- End-to-end message flow testing
- Error scenario testing
