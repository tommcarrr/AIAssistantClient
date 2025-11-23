// Type definitions for chat widget
// This file provides TypeScript interfaces for the chat widget loaded from http://localhost:8080

/**
 * Configuration options for initializing the chat widget
 */
export interface ChatWidgetConfig {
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
  };

  /** Initial greeting message */
  greeting?: string;

  /** Callback when user sends a message */
  onUserMessage?: (message: string) => void;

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
   * Open the chat widget
   */
  open(): void;

  /**
   * Close the chat widget
   */
  close(): void;

  /**
   * Toggle the chat widget open/closed state
   */
  toggle(): void;

  /**
   * Send a message programmatically
   */
  sendMessage(message: string): void;

  /**
   * Set thinking/loading state
   */
  setThinking(isThinking: boolean): void;

  /**
   * Get chat history
   */
  getHistory(): ChatMessage[];

  /**
   * Clear chat history
   */
  clearHistory(): void;

  /**
   * Destroy the widget and clean up
   */
  destroy(): void;

  /**
   * Check if widget is currently open
   */
  isOpen(): boolean;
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
