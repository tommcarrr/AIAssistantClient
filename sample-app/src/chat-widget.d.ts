/**
 * Chat Widget TypeScript declarations
 * Auto-loaded from ../widget/dist/chat-widget.umd.js
 */

export interface FollowUpPrompt {
  text: string;
  message: string;
}

export interface Footnote {
  text: string;
  value: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: number;
  followUpPrompts?: FollowUpPrompt[];
  footnotes?: Footnote[];
}

export interface ChatWidgetTheme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  userMessageColor?: string;
  botMessageColor?: string;
  headerColor?: string;
  fontFamily?: string;
  borderRadius?: number;
}

export interface ChatWidgetConfig {
  title?: string;
  theme?: ChatWidgetTheme;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  offset?: {
    x?: number;
    y?: number;
  };
  initialState?: 'hidden' | 'collapsed' | 'expanded' | 'fullscreen';
  enablePersistence?: boolean;
  onUserMessage?: (message: string) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onExpand?: () => void;
  onCollapse?: () => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
  onError?: (error: Error) => void;
  onFollowUpPrompt?: (message: string) => void;
  onFootnoteClick?: (value: string) => void;
}

export interface ChatWidgetAPI {
  init(config: ChatWidgetConfig): void;
  show(): void;
  hide(): void;
  expand(): void;
  collapse(): void;
  enterFullscreen(): void;
  exitFullscreen(): void;
  toggleFullscreen(): void;
  setThinking(isThinking: boolean): void;
  receiveMessage(message: string, followUpPrompts?: FollowUpPrompt[], footnotes?: Footnote[]): void;
  receiveMessages(messages: string[]): void;
  setTitle(title: string): void;
  setPosition(position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'): void;
  setTheme(theme: ChatWidgetTheme): void;
  clearConversation(): void;
}

declare global {
  interface Window {
    ChatWidget: ChatWidgetAPI;
  }
}

export {};
