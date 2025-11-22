# WIDGET_REQUIREMENTS.md

Full requirements for the standalone JavaScript chat widget.

## Overview
Chat widget built in TypeScript, compiled to vanilla JavaScript, served via static CDN Docker image.

## Features
- Script-tag embeddable.
- Customisable: title, theme, positioning, offsets.
- Standard chat UI behaviour.
- Markdown rendering.
- Event system for message and lifecycle events.
- Public widget API.
- Optional persistence.

## UI
- Collapsed icon bottom-right.
- Expand to panel.
- Fullscreen mode.
- Neutral theme with customisation.

## Build & Deployment
- Bundler: Rollup/Vite.
- Output: JS + CSS + .d.ts.
- Docker: nginx static server.

## API Summary
- init(config)
- show/hide/expand/collapse
- enterFullscreen/exitFullscreen/toggleFullscreen
- setThinking
- receiveMessage / receiveMessages
- setTitle, setPosition, clearConversation

## Events
- onUserMessage
- onOpen/onClose
- onExpand/onCollapse
- onFullscreenChange
- onError
