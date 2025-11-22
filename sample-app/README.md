# Chat Widget Sample App

A React + TypeScript sample application demonstrating integration with the chat widget.

## Features

- 🚀 React 18 + TypeScript
- ⚡ Vite build tool
- 🎮 Control Panel - Interactive controls for all widget API methods
- 🤖 Mock Backend - Simulates bot responses and typing indicators
- 📊 Event Log - Real-time logging of all widget events
- 🔧 Full widget lifecycle demonstration

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build

```bash
npm run build
```

### Lint & Format

```bash
npm run lint
npm run format
```

## Components

### App.tsx

Main application component that:

- Loads and initializes the chat widget
- Manages event logging
- Coordinates between components

### ControlPanel.tsx

Interactive control panel with buttons for all widget API methods:

- **Visibility**: show, hide, expand, collapse
- **Fullscreen**: enter, exit, toggle
- **Thinking**: enable, disable indicator
- **Messages**: send single/multiple, clear conversation
- **Configuration**: change title, set position

### MockBackend.tsx

Simulates backend bot responses:

- Send random responses
- Send with typing indicator
- Send multiple messages

### EventLog.tsx

Displays real-time event log with:

- User messages (👤)
- Bot responses (🤖)
- Widget events (⚙️)
- Timestamps for all events

## Widget Integration

The widget is loaded via script tag in `index.html`:

```html
<script src="../widget/dist/chat-widget.umd.cjs"></script>
```

Initialization happens in `App.tsx` with full event handling:

```typescript
window.ChatWidget.init({
  title: 'Support Chat',
  position: 'bottom-right',
  enablePersistence: true,
  onUserMessage: (message) => {
    // Handle user messages
  },
  onOpen: () => {
    // Widget opened
  },
  // ... other callbacks
});
```

## Complete Lifecycle Demo

1. User types a message in the widget
2. `onUserMessage` callback fires → logged to EventLog
3. Mock Backend simulates bot response
4. Bot message sent via `receiveMessage()` → logged to EventLog
5. Message appears in widget with proper styling
6. All events visible in real-time EventLog

## Architecture

- **Build Tool**: Vite
- **Framework**: React 18
- **Language**: TypeScript (strict mode)
- **Linting**: ESLint
- **Formatting**: Prettier

## License

MIT
