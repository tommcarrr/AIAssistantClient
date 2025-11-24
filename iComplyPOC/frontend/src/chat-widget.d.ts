// Type definitions for chat widget
// This file provides TypeScript interfaces for the chat widget loaded from http://localhost:9080/chat-widget.min.js

/**
 * Configuration options for initializing the chat widget
 */
export interface ChatWidgetConfig {
  
  /** title displayed for the widget */
  title?: string;
  
  /** Unique identifier for the tenant/practice */
  tenantId: string;

  /** API endpoint for chat requests (defaults to Django backend) */
  apiEndpoint?: string;

  /** Position of the widget on the page */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

  /** Theme configuration */
  theme?: {
    primaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    userMessageColor?: string;
    botMessageColor?: string;
    headerColor?: string;
    fontFamily?: string;
    borderRadius?: number;
    width?: number;
    promptButtonColor?: string;
    promptButtonTextColor?: string;
  };

  /** Initial greeting message */
  greeting?: string;

  /** Callback when user sends a message */
  onUserMessage?: (message: string) => void;

  /** Callback when a footnote is clicked */
  onFootnoteClick?: (value: string) => void;

  /** Callback when bot responds */
  onBotResponse?: (response: string) => void;

  /** Callback when an error occurs */
  onError?: (error: Error) => void;

  /** Callback when widget is opened */
  onOpen?: () => void;

  /** Callback when widget is closed */
  onClose?: () => void;
}

/**
 * Chat message structure
 */
export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  message: string;
  timestamp: Date;
}

/**
 * Chat widget API interface
 */
export interface ChatWidgetAPI {
  /**
   * Initialize the chat widget with configuration
   */
  init(config: ChatWidgetConfig): void;

  /**
   * Show the chat widget
   */
  show(): void;

  /**
   * Hide the chat widget
   */
  hide(): void;

  /**
   * Expand the chat widget
   */
  expand(): void;

  /**
   * Collapse the chat widget
   */
  collapse(): void;

  /**
   * Enter fullscreen mode
   */
  enterFullscreen(): void;

  /**
   * Exit fullscreen mode
   */
  exitFullscreen(): void;

  /**
   * Toggle fullscreen mode
   */
  toggleFullscreen(): void;

  /**
   * Set thinking/loading state
   */
  setThinking(isThinking: boolean): void;

  /**
   * Receive a message from the bot
   */
  receiveMessage(
    message: string,
    followUpPrompts?: Array<{ text: string; message: string }>,
    footnotes?: Array<{ text: string; value: string }>
  ): void;

  /**
   * Receive multiple messages
   */
  receiveMessages(messages: string[]): void;

  /**
   * Set widget title
   */
  setTitle(title: string): void;

  /**
   * Set widget position
   */
  setPosition(position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'): void;

  /**
   * Set widget theme
   */
  setTheme(theme: {
    primaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
  }): void;

  /**
   * Clear conversation history
   */
  clearConversation(): void;
}

/**
 * Extend the Window interface to include ChatWidget
 */
declare global {
  interface Window {
    ChatWidget?: ChatWidgetAPI;
  }
}

export {};
