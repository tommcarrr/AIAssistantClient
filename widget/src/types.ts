/**
 * Theme configuration for customizing colors and fonts
 */
export interface ChatWidgetTheme {
  /**
   * Primary color for buttons and accents
   */
  primaryColor?: string;

  /**
   * Background color for the widget panel
   */
  backgroundColor?: string;

  /**
   * Text color for general text
   */
  textColor?: string;

  /**
   * Color for user message bubbles
   */
  userMessageColor?: string;

  /**
   * Color for bot message bubbles
   */
  botMessageColor?: string;

  /**
   * Header background color
   */
  headerColor?: string;

  /**
   * Font family for the widget
   */
  fontFamily?: string;

  /**
   * Border radius for rounded corners (in pixels)
   */
  borderRadius?: number;

  /**
   * Width of the widget panel (in pixels)
   */
  width?: number;

  /**
   * Background color for follow-up prompt buttons
   */
  promptButtonColor?: string;

  /**
   * Text color for follow-up prompt buttons
   */
  promptButtonTextColor?: string;
}

/**
 * Configuration options for initializing the chat widget
 */
export interface ChatWidgetConfig {
  /**
   * Widget title displayed in the header
   * @default "Chat Widget"
   */
  title?: string;

  /**
   * Theme configuration for colors and styling
   */
  theme?: ChatWidgetTheme;

  /**
   * Initial visibility state of the widget
   * @default "collapsed"
   */
  initialState?: VisibilityState;

  /**
   * Position of the widget on the page
   * @default "bottom-right"
   */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

  /**
   * Offset from the edge of the screen in pixels
   */
  offset?: {
    x?: number;
    y?: number;
  };

  /**
   * Enable localStorage persistence of conversation history
   * @default true
   */
  enablePersistence?: boolean;

  /**
   * Callback fired when user sends a message
   * @param message - The message text sent by the user
   */
  onUserMessage?: (message: string) => void;

  /**
   * Callback fired when user clicks a footnote
   * @param value - The footnote value (typically a URL or identifier)
   */
  onFootnoteClick?: (value: string) => void;

  /**
   * Callback fired when widget is opened
   */
  onOpen?: () => void;

  /**
   * Callback fired when widget is closed
   */
  onClose?: () => void;

  /**
   * Callback fired when widget is expanded
   */
  onExpand?: () => void;

  /**
   * Callback fired when widget is collapsed
   */
  onCollapse?: () => void;

  /**
   * Callback fired when fullscreen state changes
   * @param isFullscreen - True if entering fullscreen, false if exiting
   */
  onFullscreenChange?: (isFullscreen: boolean) => void;

  /**
   * Callback fired when an error occurs
   * @param error - The error that occurred
   */
  onError?: (error: Error) => void;
}

/**
 * Represents a follow-up prompt button that allows users to quickly select predefined responses
 */
export interface FollowUpPrompt {
  /**
   * Display text shown on the button
   */
  text: string;

  /**
   * Message content sent when the button is clicked
   */
  message: string;
}

/**
 * Represents a footnote reference with citation information
 */
export interface Footnote {
  /**
   * Display text shown in the footnote list (e.g., "NASA Source")
   */
  text: string;

  /**
   * Value passed to onFootnoteClick callback (e.g., URL or identifier)
   */
  value: string;
}

/**
 * Represents a chat message in the conversation
 */
export interface ChatMessage {
  /**
   * Unique message identifier
   */
  id: string;

  /**
   * Message content text (supports markdown)
   */
  content: string;

  /**
   * Message sender type
   */
  sender: 'user' | 'bot';

  /**
   * Unix timestamp when message was created
   */
  timestamp: number;

  /**
   * Optional follow-up prompt buttons
   */
  followUpPrompts?: FollowUpPrompt[];

  /**
   * Optional footnote references
   */
  footnotes?: Footnote[];
}

/**
 * Widget visibility state
 * - hidden: Widget is not visible
 * - collapsed: Only icon is visible
 * - expanded: Panel is visible in normal size
 * - fullscreen: Panel takes up entire viewport
 */
export type VisibilityState = 'hidden' | 'collapsed' | 'expanded' | 'fullscreen';

/**
 * Public API exposed on window.ChatWidget
 */
export interface ChatWidgetAPI {
  /**
   * Initialize the widget with configuration
   */
  init(config: ChatWidgetConfig): void;

  /**
   * Show the widget (if hidden)
   */
  show(): void;

  /**
   * Hide the widget completely
   */
  hide(): void;

  /**
   * Expand the widget panel
   */
  expand(): void;

  /**
   * Collapse the widget to icon only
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
   * Set thinking indicator state
   */
  setThinking(isThinking: boolean): void;

  /**
   * Receive a single message from the backend
   */
  receiveMessage(message: string, followUpPrompts?: FollowUpPrompt[], footnotes?: Footnote[]): void;

  /**
   * Receive multiple messages from the backend
   */
  receiveMessages(messages: string[]): void;

  /**
   * Set the widget title
   */
  setTitle(title: string): void;

  /**
   * Set the widget position
   */
  setPosition(position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'): void;

  /**
   * Set or update the widget theme
   */
  setTheme(theme: ChatWidgetTheme): void;

  /**
   * Clear the conversation history
   */
  clearConversation(): void;
}

declare global {
  interface Window {
    ChatWidget: ChatWidgetAPI;
  }
}
