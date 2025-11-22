import { ChatWidget } from './widget';
import type { ChatWidgetAPI } from './types';

/**
 * Chat Widget - A customizable chat interface component
 * @version 1.0.0
 */

// Create singleton instance
const widgetInstance = new ChatWidget();

/**
 * Global API interface for the Chat Widget
 * Exposed as window.ChatWidget when loaded via script tag
 */
const ChatWidgetAPI: ChatWidgetAPI = {
  init: (config) => widgetInstance.init(config),
  show: () => widgetInstance.show(),
  hide: () => widgetInstance.hide(),
  expand: () => widgetInstance.expand(),
  collapse: () => widgetInstance.collapse(),
  enterFullscreen: () => widgetInstance.enterFullscreen(),
  exitFullscreen: () => widgetInstance.exitFullscreen(),
  toggleFullscreen: () => widgetInstance.toggleFullscreen(),
  setThinking: (isThinking) => widgetInstance.setThinking(isThinking),
  receiveMessage: (message, followUpPrompts, footnotes) => 
    widgetInstance.receiveMessage(message, followUpPrompts, footnotes),
  receiveMessages: (messages) => widgetInstance.receiveMessages(messages),
  setTitle: (title) => widgetInstance.setTitle(title),
  setPosition: (position) => widgetInstance.setPosition(position),
  setTheme: (theme) => widgetInstance.setTheme(theme),
  clearConversation: () => widgetInstance.clearConversation(),
};

// Attach to window for CDN usage
if (typeof window !== 'undefined') {
  window.ChatWidget = ChatWidgetAPI;
}

// Export for module usage
export default ChatWidgetAPI;
export * from './types';
