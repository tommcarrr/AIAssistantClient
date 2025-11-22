# Chat Widget

A standalone JavaScript chat widget built with TypeScript, designed to be embedded via script tag.

## Features

- 🎯 Script-tag embeddable
- 🔒 **Complete CSS isolation via Shadow DOM** - No style conflicts with host page
- 🎨 Customizable theme and positioning
- 💬 Markdown rendering support
- 💾 Optional conversation persistence
- 📱 Fullscreen mode
- 🔔 Event system for lifecycle hooks
- 🎭 Thinking indicator
- 🌐 TypeScript definitions included

## CSS Isolation

The widget uses **Shadow DOM** to ensure complete style isolation:

- ✅ Widget styles cannot be affected by page CSS (even with `!important`)
- ✅ Widget styles do not leak to the page
- ✅ No naming conflicts with page classes or IDs
- ✅ Works reliably across any website regardless of their CSS

This means you can safely embed the widget on any page without worrying about CSS conflicts in either direction.

See `test-css-isolation.html` for a demonstration with aggressive page styles.

## Development

### Prerequisites

- Node.js 20+
- npm

### Install Dependencies

```bash
npm install
```

### Build

```bash
npm run build
```

### Test

```bash
npm test
```

### Lint

```bash
npm run lint
```

### Format

```bash
npm run format
```

## Docker Deployment

### Build Docker Image

```bash
docker build -t chat-widget-cdn .
```

### Run Container

```bash
docker run -p 8080:80 chat-widget-cdn
```

The widget will be available at:

- Widget: `http://localhost:8080/chat-widget.umd.cjs`
- Source map: `http://localhost:8080/chat-widget.umd.cjs.map`
- Type definitions: `http://localhost:8080/chat-widget.d.ts`
- Health check: `http://localhost:8080/health`

### Test the Widget

Create an HTML file:

```html
<!DOCTYPE html>
<html>
<head>
    <title>Chat Widget Test</title>
</head>
<body>
    <h1>Chat Widget Test Page</h1>
    
    <script src="http://localhost:8080/chat-widget.umd.cjs"></script>
    <script>
        // Initialize the widget
        window.ChatWidget.init({
            title: 'Support Chat',
            position: 'bottom-right',
            enablePersistence: true,
            onUserMessage: (message) => {
                console.log('User sent:', message);
            },
            onOpen: () => {
                console.log('Widget opened');
            }
        });
        
        // Show and expand the widget
        window.ChatWidget.show();
        window.ChatWidget.expand();
        
        // Simulate a bot message
        setTimeout(() => {
            window.ChatWidget.receiveMessage('Hello! How can I help you today?');
        }, 1000);
    </script>
</body>
</html>
```

## API Reference

### Initialization

```javascript
window.ChatWidget.init({
    title: 'Chat Widget',
    position: 'bottom-right',
    enablePersistence: true,
    theme: {
        primaryColor: '#007bff',
        backgroundColor: '#ffffff',
        textColor: '#333333'
    },
    offset: {
        x: 20,
        y: 20
    },
    onUserMessage: (message) => { /* ... */ },
    onOpen: () => { /* ... */ },
    onClose: () => { /* ... */ },
    onExpand: () => { /* ... */ },
    onCollapse: () => { /* ... */ },
    onFullscreenChange: (isFullscreen) => { /* ... */ },
    onError: (error) => { /* ... */ }
});
```

### Methods

#### Visibility Control

```javascript
window.ChatWidget.show();        // Show the widget
window.ChatWidget.hide();        // Hide the widget
window.ChatWidget.expand();      // Expand the panel
window.ChatWidget.collapse();    // Collapse to icon
```

#### Fullscreen Mode

```javascript
window.ChatWidget.enterFullscreen();   // Enter fullscreen
window.ChatWidget.exitFullscreen();    // Exit fullscreen
window.ChatWidget.toggleFullscreen();  // Toggle fullscreen
```

#### Message Handling

```javascript
window.ChatWidget.receiveMessage('Hello!');
window.ChatWidget.receiveMessages(['Message 1', 'Message 2']);
```

#### Configuration

```javascript
window.ChatWidget.setTitle('New Title');
window.ChatWidget.setPosition('top-left');
window.ChatWidget.setThinking(true);
```

#### Conversation Management

```javascript
window.ChatWidget.clearConversation();
```

## Architecture

- **Build Tool**: Vite
- **Output Format**: UMD (Universal Module Definition)
- **Testing**: Vitest with jsdom
- **Linting**: ESLint with TypeScript rules
- **Formatting**: Prettier
- **Type Definitions**: Auto-generated via vite-plugin-dts

## License

MIT
