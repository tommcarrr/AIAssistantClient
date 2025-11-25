import type {
  ChatMessage,
  ChatWidgetAPI,
  ChatWidgetConfig,
  ChatWidgetTheme,
  Footnote,
  FollowUpPrompt,
  VisibilityState,
} from './types';
import { DOMRenderer } from './dom';

/**
 * Constants
 */
const DEFAULT_CONFIG = {
  title: 'Chat Widget',
  position: 'bottom-right' as const,
  enablePersistence: false,
};

const STORAGE_KEY = 'chat-widget-messages';

const ERROR_MESSAGES = {
  LOAD_FAILED: 'Failed to load messages from storage',
  PERSIST_FAILED: 'Failed to persist messages to storage',
} as const;

/**
 * Core widget implementation
 * Manages chat state, message handling, and user interactions
 */
export class ChatWidget implements ChatWidgetAPI {
  private config: ChatWidgetConfig = {};
  private state: VisibilityState = 'hidden';
  private messages: ChatMessage[] = [];
  private isThinking = false;
  private renderer: DOMRenderer = new DOMRenderer();

  /**
   * Initialize the widget with configuration
   * @param config - Widget configuration options
   */
  init(config: ChatWidgetConfig): void {
    console.log('Widget init called with config:', config);
    this.config = { ...DEFAULT_CONFIG, ...config };
    console.log('Widget merged config:', this.config);
    this.state = 'collapsed';

    this.initializeRenderer();
    this.bindEvents();
    this.loadPersistedMessages();
  }

  /**
   * Initialize the DOM renderer
   */
  private initializeRenderer(): void {
    const renderConfig = {
      position: this.config.position || DEFAULT_CONFIG.position,
      title: this.config.title || DEFAULT_CONFIG.title,
      theme: this.config.theme,
    };
    console.log('Rendering with config:', renderConfig);
    this.renderer.render(renderConfig);
    this.renderer.updateState(this.state);
  }

  /**
   * Load persisted messages if persistence is enabled
   */
  private loadPersistedMessages(): void {
    if (this.config.enablePersistence) {
      this.loadMessages();
      this.renderMessages();
    }
  }

  /**
   * Show the widget
   */
  show(): void {
    if (this.state === 'hidden') {
      this.state = 'collapsed';
      this.renderer.updateState(this.state);
    }
  }

  /**
   * Hide the widget
   */
  hide(): void {
    this.state = 'hidden';
    this.renderer.updateState(this.state);
  }

  /**
   * Expand the widget panel
   */
  expand(): void {
    if (this.state === 'collapsed') {
      this.state = 'expanded';
      this.renderer.updateState(this.state);
      this.config.onExpand?.();
    }
  }

  /**
   * Collapse the widget to icon
   */
  collapse(): void {
    if (this.state === 'expanded') {
      this.state = 'collapsed';
      this.renderer.updateState(this.state);
      this.config.onCollapse?.();
    }
  }

  /**
   * Enter fullscreen mode
   */
  enterFullscreen(): void {
    if (this.state !== 'fullscreen') {
      this.state = 'fullscreen';
      this.renderer.updateState(this.state);
      this.config.onFullscreenChange?.(true);
    }
  }

  /**
   * Exit fullscreen mode
   */
  exitFullscreen(): void {
    if (this.state === 'fullscreen') {
      this.state = 'expanded';
      this.renderer.updateState(this.state);
      this.config.onFullscreenChange?.(false);
    }
  }

  /**
   * Toggle fullscreen mode
   */
  toggleFullscreen(): void {
    if (this.state === 'fullscreen') {
      this.exitFullscreen();
    } else {
      this.enterFullscreen();
    }
  }

  /**
   * Set thinking indicator state
   */
  setThinking(isThinking: boolean): void {
    this.isThinking = isThinking;
    this.renderer.setThinking(isThinking);
  }

  /**
   * Receive a single message from backend
   * @param message - The message content
   * @param followUpPrompts - Optional follow-up prompt buttons
   * @param footnotes - Optional footnote references
   */
  receiveMessage(message: string, followUpPrompts?: FollowUpPrompt[], footnotes?: Footnote[]): void {
    const chatMessage = this.createMessage(message, 'bot', followUpPrompts, footnotes);
    this.addMessage(chatMessage);
    this.renderer.setInputEnabled(true);
  }

  /**
   * Receive multiple messages from backend
   */
  receiveMessages(messages: string[]): void {
    messages.forEach((message) => this.receiveMessage(message));
  }

  /**
   * Render messages to the DOM
   */
  private renderMessages(): void {
    this.renderer.renderMessages(this.messages);
  }

  /**
   * Set the widget title
   */
  setTitle(title: string): void {
    this.config.title = title;
    this.renderer.updateTitle(title);
  }

  /**
   * Set the widget position
   */
  setPosition(position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'): void {
    this.config.position = position;
    this.renderer.updatePosition(position);
  }

  /**
   * Set or update the widget theme
   */
  setTheme(theme: ChatWidgetTheme): void {
    this.config.theme = { ...this.config.theme, ...theme };
    this.renderer.updateTheme(theme);
  }

  /**
   * Clear conversation history
   */
  clearConversation(): void {
    this.messages = [];
    this.persistMessages();
    this.renderMessages();
  }

  /**
   * Get current visibility state
   */
  getState(): VisibilityState {
    return this.state;
  }

  /**
   * Get thinking state
   */
  getThinking(): boolean {
    return this.isThinking;
  }

  /**
   * Get messages
   */
  getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  /**
   * Generate unique message ID
   */
  private generateId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a new chat message
   */
  private createMessage(
    content: string,
    sender: 'user' | 'bot',
    followUpPrompts?: FollowUpPrompt[],
    footnotes?: Footnote[]
  ): ChatMessage {
    return {
      id: this.generateId(),
      content,
      sender,
      timestamp: Date.now(),
      followUpPrompts,
      footnotes,
    };
  }

  /**
   * Add a message to the conversation
   */
  private addMessage(message: ChatMessage): void {
    this.messages.push(message);
    this.persistMessages();
    this.renderMessages();
  }

  /**
   * Load messages from localStorage
   */
  private loadMessages(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.messages = JSON.parse(stored);
      }
    } catch (error) {
      this.handleError(ERROR_MESSAGES.LOAD_FAILED);
    }
  }

  /**
   * Persist messages to localStorage
   */
  private persistMessages(): void {
    if (!this.config.enablePersistence) {
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.messages));
    } catch (error) {
      this.handleError(ERROR_MESSAGES.PERSIST_FAILED);
    }
  }

  /**
   * Handle errors by calling the error callback if configured
   */
  private handleError(message: string): void {
    this.config.onError?.(new Error(message));
  }

  /**
   * Bind DOM event handlers
   */
  private bindEvents(): void {
    this.bindIconEvents();
    this.bindControlButtons();
    this.bindInputEvents();
    this.bindMessageInteractions();
  }

  /**
   * Bind icon click and keyboard events
   */
  private bindIconEvents(): void {
    const icon = this.renderer.getIcon();
    if (!icon) return;

    icon.addEventListener('click', () => this.expand());

    icon.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.expand();
      }
    });
  }

  /**
   * Bind control button events (close, fullscreen)
   */
  private bindControlButtons(): void {
    const closeBtn = this.renderer.getElement('.chat-widget-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (this.state === 'fullscreen') {
          this.exitFullscreen();
        } else {
          this.collapse();
        }
      });
    }

    const fullscreenBtn = this.renderer.getElement('.chat-widget-fullscreen-btn');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
    }
  }

  /**
   * Bind input and send button events
   */
  private bindInputEvents(): void {
    const sendBtn = this.renderer.getElement('.chat-widget-send-btn');
    const input = this.renderer.getElement('.chat-widget-input') as HTMLTextAreaElement;

    if (!sendBtn || !input) return;

    const sendMessage = (): void => {
      const message = input.value.trim();
      if (!message) return;

      this.handleUserMessage(message);
      input.value = '';
      input.style.height = ''; // Remove inline height to use CSS default
    };

    sendBtn.addEventListener('click', sendMessage);

    input.addEventListener('input', () => {
      this.autoResizeTextarea(input);
    });

    input.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  /**
   * Auto-resize textarea based on content
   */
  private autoResizeTextarea(textarea: HTMLTextAreaElement): void {
    textarea.style.height = 'auto'; // Reset to allow shrinking
    const newHeight = Math.max(40, Math.min(textarea.scrollHeight, 120)); // Min 40px, Max 120px
    textarea.style.height = `${newHeight}px`;
  }

  /**
   * Bind message interaction events (follow-up prompts, footnotes)
   */
  private bindMessageInteractions(): void {
    const messagesContainer = this.renderer.getElement('.chat-widget-messages');
    if (!messagesContainer) return;

    messagesContainer.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;

      if (target.classList.contains('chat-prompt-button')) {
        this.handleFollowUpPrompt(target);
      } else if (target.classList.contains('chat-footnote-ref') || target.classList.contains('chat-footnote-item')) {
        this.handleFootnoteClick(target);
      }
    });
  }

  /**
   * Handle user message submission
   */
  private handleUserMessage(message: string): void {
    const userMessage = this.createMessage(message, 'user');
    this.addMessage(userMessage);
    this.renderer.setInputEnabled(false);
    this.config.onUserMessage?.(message);
  }

  /**
   * Handle follow-up prompt button click
   */
  private handleFollowUpPrompt(target: HTMLElement): void {
    const message = target.getAttribute('data-message');
    if (message) {
      this.handleUserMessage(message);
    }
  }

  /**
   * Handle footnote click
   */
  private handleFootnoteClick(target: HTMLElement): void {
    const value = target.getAttribute('data-value');
    if (value) {
      this.config.onFootnoteClick?.(value);
    }
  }
}
