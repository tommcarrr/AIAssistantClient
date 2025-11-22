# BACKLOG.md

This file contains the work breakdown into epics, user stories, and tasks.

## EPIC 1: Widget Infrastructure & Build

### W-1.1 – Initialize widget project structure ✅

Goal: Create base TS project, bundler, tests.
Exit Criteria: Build passes, global ChatWidget available.
**Status:** Complete - TypeScript project initialized with Vite bundler, Vitest testing, ESLint, Prettier. Build produces UMD bundle with `window.ChatWidget` global API. All 25 unit tests pass.

### W-1.2 – Dockerfile for CDN container ✅

Goal: NGINX static server.
Exit Criteria: Serves chat-widget.js locally.
**Status:** Complete - Multi-stage Dockerfile with Node.js build and NGINX production server. Includes optimized nginx.conf with CORS headers, gzip compression, caching, and health check endpoint. Successfully builds and serves widget files on port 80.

## EPIC 2: Widget UI & State Management

### W-2.1 – Widget DOM, icon, panel ✅

Goal: Collapsed icon + expanded panel.
Exit Criteria: Visible toggle.
**Status:** Complete - Full DOM rendering with DOMRenderer class. Styled collapsed icon (60px circular button) and expanded panel (380x600px). CSS-in-JS with state classes, position management, accessibility (ARIA labels, keyboard nav). Includes header with title/controls, message area, thinking indicator, and input field. 32 DOM tests pass.

### W-2.2 – Visibility state implementation ✅

Goal: show/hide/expand/collapse.
Exit Criteria: Covered by unit tests.
**Status:** Complete - Full visibility state machine with show/hide/expand/collapse methods. State transitions properly managed with DOM updates via DOMRenderer. Includes 6 comprehensive unit tests covering all state transitions and edge cases. Integrated with Shadow DOM for complete CSS isolation.

## EPIC 3: Widget API & Events

### W-3.1 – TS interfaces for config & API ✅

Goal: Strong typing + .d.ts generation.
**Status:** Complete - Full TypeScript type definitions including ChatWidgetConfig, ChatWidgetAPI, ChatMessage, and VisibilityState interfaces with JSDoc comments. Build generates dist/chat-widget.d.ts with all exported types via vite-plugin-dts. Package.json configured with types entry point. All interfaces fully documented with parameter and return type information.

### W-3.2 – init() and onUserMessage ✅

Goal: Proper initialization & event firing.
**Status:** Complete - init() method fully implemented and tested with 3 comprehensive tests covering default config, custom config merging, and persistence loading. onUserMessage callback properly configured and integrated into DOM event handling. Event system binds callbacks during initialization and fires them appropriately on user interactions. Configuration properly merged using spread operator to preserve all callbacks.

### W-4.1 – receiveMessage / receiveMessages ✅

Goal: Backend message injection.
**Status:** Complete - receiveMessage() and receiveMessages() methods fully implemented with proper message object creation (id, content, sender, timestamp). Messages automatically persisted to localStorage when persistence is enabled. Comprehensive test coverage includes single message receipt, multiple message receipt, unique ID generation, and persistence behavior. receiveMessages() efficiently delegates to receiveMessage() for batch processing.

## EPIC 4: Thinking, Fullscreen, Positioning, Persistence

### W-5.1 – Thinking indicator ✅

Goal: Manual + automatic thinking state.
**Status:** Complete - setThinking() method implemented with state management and DOM integration via DOMRenderer. 2 comprehensive tests cover enabling and disabling thinking state. Includes getThinking() accessor for state verification.

### W-6.1 – setPosition + offsets ✅

Goal: Dynamic positioning.
**Status:** Complete - setPosition() method supports all 4 corner positions (bottom-right, bottom-left, top-right, top-left). Properly updates widget config and triggers DOM re-rendering via DOMRenderer. Tested in configuration test suite.

### W-6.2 – Fullscreen mode ✅

Goal: enter/exit/toggle + tests.
**Status:** Complete - Full fullscreen API with enterFullscreen(), exitFullscreen(), and toggleFullscreen() methods. Comprehensive test suite (3 tests) covers entering from any state, exiting to expanded state, and toggling between modes. Fires onFullscreenChange callback with appropriate boolean parameter.

### W-7.1 – Conversation persistence ✅

Goal: localStorage, disable option, clear.
**Status:** Complete - Full localStorage integration with enablePersistence config flag. Messages automatically persisted on receipt and loaded on initialization. clearConversation() method clears both in-memory and persisted messages. Comprehensive test coverage (5 tests) includes persistence enable/disable, clear persisted messages, and error handling with onError callback. Uses 'chat-widget-messages' storage key.

## EPIC 5: Documentation

### W-8.1 – Primary widget documentation ✅

Goal: Complete docs under /docs.
**Status:** Complete - Comprehensive README.md documentation covering all features, API reference, development setup, Docker deployment, CSS isolation details, and architecture. Documentation includes code examples for initialization, all public methods, configuration options, and event callbacks. TypeScript definitions auto-generated and documented.

## EPIC 6: Sample React App

### R-1.1 – Create React app ✅

Goal: Basic TS/React app setup.
**Status:** Complete - React 18 + TypeScript sample application created with Vite build tool. Project includes ESLint, Prettier, proper TypeScript configuration, and basic app structure. Build successful (143.18 kB bundle, 45.99 kB gzipped). All lint and format checks passing. Ready for widget integration.

### R-1.2 – Load script + initialize widget ✅

Goal: Script tag + safe init.
**Status:** Complete - Widget script loaded via script tag in index.html. TypeScript declarations created for full type safety (chat-widget.d.ts). Widget initialization implemented in React useEffect hook with proper error handling and status display. Safe initialization with timeout to ensure script loads before init. Build successful with all lint/format checks passing.

### R-2.1 – React control panel ✅

Goal: Use full widget API.
**Status:** Complete - Comprehensive ControlPanel component with buttons for all widget API methods. Organized into sections: Visibility (show/hide/expand/collapse), Fullscreen (enter/exit/toggle), Thinking (enable/disable), Messages (send single/multiple, clear), Configuration (change title, set position). Fully typed with TypeScript. Build successful with all lint/format checks passing.

### R-2.2 – Mock backend + event log ✅

Goal: Demo complete lifecycle.
**Status:** Complete - EventLog component displays real-time widget events (user messages, bot responses, widget events) with timestamps and type-specific styling. MockBackend component simulates bot responses with random messages, typing indicators, and multi-message sequences. Full integration in App with comprehensive event logging for all widget callbacks. Demonstrates complete lifecycle: user message → event log → mock backend → bot response → widget display. Build successful (149.17 kB bundle, 47.81 kB gzipped). All checks passing. README.md created with full documentation.

## EPIC 7: Hygiene & CI

### H-1.1 – Combined scripts & CI setup ✅

Goal: Unified build/test/lint pipeline.
Exit Criteria: Single command runs all checks.
**Status:** Complete - Root package.json created with unified scripts for build, test, lint, format, and format:check. All scripts delegate to widget and sample-app subdirectories. CI script (npm run ci) runs complete pipeline: lint → format:check → test → build. GitHub Actions CI pipeline configured (.github/workflows/ci.yml) with matrix testing on Node.js 18.x and 20.x. Pipeline runs on pushes to main/develop/feature branches and pull requests. All quality checks passing. Root README.md created with comprehensive documentation of unified scripts, CI pipeline, project structure, and contributing workflow.
