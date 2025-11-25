import type { ChatWidgetTheme } from './types';

/**
 * Constants
 */
const DOM_IDS = {
  ROOT: 'chat-widget-root',
  CONTAINER: 'chat-widget-container',
  STYLES: 'chat-widget-styles',
} as const;

const CSS_CLASSES = {
  CONTAINER: 'chat-widget-container',
  ICON: 'chat-widget-icon',
  PANEL: 'chat-widget-panel',
  HEADER: 'chat-widget-header',
  TITLE: 'chat-widget-title',
  MESSAGES: 'chat-widget-messages',
  MESSAGE: 'chat-message',
  MESSAGE_USER: 'chat-message-user',
  MESSAGE_BOT: 'chat-message-bot',
  MESSAGE_CONTENT: 'chat-message-content',
  MESSAGE_TIME: 'chat-message-time',
  THINKING: 'chat-widget-thinking',
  THINKING_DOT: 'chat-widget-thinking-dot',
  INPUT_CONTAINER: 'chat-widget-input-container',
  INPUT: 'chat-widget-input',
  SEND_BTN: 'chat-widget-send-btn',
  CLOSE_BTN: 'chat-widget-close-btn',
  FULLSCREEN_BTN: 'chat-widget-fullscreen-btn',
  PROMPT_BUTTON: 'chat-prompt-button',
  FOOTNOTE_REF: 'chat-footnote-ref',
  FOOTNOTE_ITEM: 'chat-footnote-item',
  FOOTNOTES_CONTAINER: 'chat-message-footnotes',
  PROMPTS_CONTAINER: 'chat-message-prompts',
} as const;

const ARIA_LABELS = {
  OPEN_CHAT: 'Open chat widget',
  CLOSE_CHAT: 'Close chat',
  TOGGLE_FULLSCREEN: 'Toggle fullscreen',
  MESSAGE_INPUT: 'Message input',
  SEND_MESSAGE: 'Send message',
} as const;

const DEFAULT_THEME = {
  primaryColor: '#007bff',
  backgroundColor: '#ffffff',
  textColor: '#333333',
  userMessageColor: '#007bff',
  botMessageColor: '#f1f3f4',
  headerColor: '#007bff',
  fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  borderRadius: 12,
  width: 420,
} as const;

/**
 * DOM manipulation and rendering utilities
 * Handles all widget UI rendering and interactions within Shadow DOM
 */
export class DOMRenderer {
  private container: HTMLElement | null = null;
  private shadowRoot: ShadowRoot | null = null;
  private icon: HTMLElement | null = null;
  private panel: HTMLElement | null = null;
  private theme: ChatWidgetTheme = {};

  /**
   * Initialize and render the widget DOM
   * @param config - Rendering configuration (position, title, theme)
   */
  render(config: { position: string; title: string; theme?: ChatWidgetTheme }): void {
    if (this.container) {
      return; // Already rendered
    }

    if (config.theme) {
      this.theme = { ...config.theme };
    }

    this.createContainer(config.position);
    this.createIcon();
    this.createPanel(config.title);
    this.attachStyles();
  }

  /**
   * Create the main container with Shadow DOM
   */
  private createContainer(position: string): void {
    this.container = document.createElement('div');
    this.container.id = DOM_IDS.ROOT;
    document.body.appendChild(this.container);

    this.shadowRoot = this.container.attachShadow({ mode: 'open' });

    const innerContainer = document.createElement('div');
    innerContainer.className = `${CSS_CLASSES.CONTAINER} chat-widget-${position}`;
    innerContainer.id = DOM_IDS.CONTAINER;
    this.shadowRoot.appendChild(innerContainer);
  }

  /**
   * Create the collapsed icon
   */
  private createIcon(): void {
    this.icon = document.createElement('div');
    this.icon.className = CSS_CLASSES.ICON;
    this.icon.innerHTML = `
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Robot head (larger, more rounded) -->
        <rect x="4" y="5" width="16" height="15" rx="3" fill="#FFFFFF"/>
        <!-- Antenna -->
        <line x1="12" y1="2" x2="12" y2="5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="12" cy="1.5" r="1.5" fill="#FFFFFF"/>
        <!-- Eyes (friendly and slightly larger) -->
        <circle cx="9" cy="11" r="1.8" fill="#333333"/>
        <circle cx="15" cy="11" r="1.8" fill="#333333"/>
        <!-- Friendly smile (curved) -->
        <path d="M 8 15.5 Q 12 18 16 15.5" stroke="#333333" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <!-- Ears/Sensors (slightly rounder) -->
        <rect x="2" y="10" width="2" height="5" rx="1" fill="#FFFFFF"/>
        <rect x="20" y="10" width="2" height="5" rx="1" fill="#FFFFFF"/>
      </svg>
    `;
    this.icon.setAttribute('role', 'button');
    this.icon.setAttribute('aria-label', ARIA_LABELS.OPEN_CHAT);
    this.icon.setAttribute('tabindex', '0');
    this.getInnerContainer()?.appendChild(this.icon);
  }

  /**
   * Create the expanded panel
   */
  private createPanel(title: string): void {
    this.panel = document.createElement('div');
    this.panel.className = CSS_CLASSES.PANEL;
    this.panel.innerHTML = `
      <div class="${CSS_CLASSES.HEADER}">
        <h3 class="${CSS_CLASSES.TITLE}">${this.escapeHtml(title)}</h3>
        <div class="chat-widget-header-actions">
          <button class="${CSS_CLASSES.FULLSCREEN_BTN}" aria-label="${ARIA_LABELS.TOGGLE_FULLSCREEN}" title="${ARIA_LABELS.TOGGLE_FULLSCREEN}">
            <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 3H8V5H5V8H3V3ZM12 3H17V8H15V5H12V3ZM3 12H5V15H8V17H3V12ZM15 15V12H17V17H12V15H15Z" fill="currentColor"/>
            </svg>
          </button>
          <button class="${CSS_CLASSES.CLOSE_BTN}" aria-label="${ARIA_LABELS.CLOSE_CHAT}" title="${ARIA_LABELS.CLOSE_CHAT}">
            <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15.5 5.91L11.41 10L15.5 14.09L14.09 15.5L10 11.41L5.91 15.5L4.5 14.09L8.59 10L4.5 5.91L5.91 4.5L10 8.59L14.09 4.5L15.5 5.91Z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="${CSS_CLASSES.MESSAGES}" role="log" aria-live="polite"></div>
      <div class="${CSS_CLASSES.THINKING}" style="display: none;">
        <span class="${CSS_CLASSES.THINKING_DOT}"></span>
        <span class="${CSS_CLASSES.THINKING_DOT}"></span>
        <span class="${CSS_CLASSES.THINKING_DOT}"></span>
      </div>
      <div class="${CSS_CLASSES.INPUT_CONTAINER}">
        <textarea 
          class="${CSS_CLASSES.INPUT}" 
          placeholder="Type your message..."
          rows="1"
          aria-label="${ARIA_LABELS.MESSAGE_INPUT}"
        ></textarea>
        <button class="chat-widget-send-btn" aria-label="Send message" title="Send message">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 10L18 2L10 18L8 11L2 10Z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    `;
    this.getInnerContainer()?.appendChild(this.panel);
  }

  /**
   * Attach CSS styles to the shadow DOM
   */
  /**
   * Generate CSS variables from theme configuration
   */
  /**
   * Calculate contrasting text color (black or white) based on background brightness
   */
  private getContrastTextColor(backgroundColor: string): string {
    // Parse hex color
    const hex = backgroundColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // Calculate relative luminance using WCAG formula
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Return black for light backgrounds, white for dark backgrounds
    return luminance > 0.5 ? '#333333' : '#FFFFFF';
  }

  /**
   * Adjust color brightness for hover effects
   */
  private adjustColorBrightness(color: string, percent: number): string {
    // Parse hex color
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // Adjust brightness
    const adjust = (val: number) => Math.max(0, Math.min(255, val + (val * percent / 100)));
    const newR = Math.round(adjust(r));
    const newG = Math.round(adjust(g));
    const newB = Math.round(adjust(b));
    
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }

  private getThemeVariables(): string {
    const t = this.theme;
    const primaryColor = t.primaryColor || DEFAULT_THEME.primaryColor;
    const userMessageColor = t.userMessageColor || DEFAULT_THEME.userMessageColor;
    const botMessageColor = t.botMessageColor || DEFAULT_THEME.botMessageColor;
    
    return `
      --primary-color: ${primaryColor};
      --primary-hover: ${this.adjustColorBrightness(primaryColor, -10)};
      --primary-light: ${this.adjustColorBrightness(primaryColor, 40)};
      --background-color: ${t.backgroundColor || DEFAULT_THEME.backgroundColor};
      --text-color: ${t.textColor || DEFAULT_THEME.textColor};
      --user-message-color: ${userMessageColor};
      --user-message-text: ${this.getContrastTextColor(userMessageColor)};
      --user-message-hover: ${this.adjustColorBrightness(userMessageColor, -10)};
      --bot-message-color: ${botMessageColor};
      --bot-message-text: ${this.getContrastTextColor(botMessageColor)};
      --header-color: ${t.headerColor || DEFAULT_THEME.headerColor};
      --font-family: ${t.fontFamily || DEFAULT_THEME.fontFamily};
      --border-radius: ${t.borderRadius !== undefined ? t.borderRadius + 'px' : DEFAULT_THEME.borderRadius + 'px'};
      --widget-width: ${t.width !== undefined ? t.width + 'px' : DEFAULT_THEME.width + 'px'};
      --prompt-button-bg: ${t.promptButtonColor || primaryColor};
      --prompt-button-text: ${t.promptButtonTextColor || this.getContrastTextColor(t.promptButtonColor || primaryColor)};
    `;
  }

  /**
   * Attach styles to shadow DOM
   */
  private attachStyles(): void {
    if (!this.shadowRoot) return;

    if (this.shadowRoot.getElementById(DOM_IDS.STYLES)) {
      return;
    }

    const style = document.createElement('style');
    style.id = DOM_IDS.STYLES;
    style.textContent = `
      .chat-widget-container {
        position: fixed;
        z-index: 9999;
        font-family: var(--font-family);
        ${this.getThemeVariables()}
      }
      
      .chat-widget-container.chat-widget-bottom-right {
        bottom: 20px;
        right: 20px;
      }
      
      .chat-widget-container.chat-widget-bottom-left {
        bottom: 20px;
        left: 20px;
      }
      
      .chat-widget-container.chat-widget-top-right {
        top: 20px;
        right: 20px;
      }
      
      .chat-widget-container.chat-widget-top-left {
        top: 20px;
        left: 20px;
      }
      
      .chat-widget-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: var(--primary-color);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;
      }
      
      .chat-widget-icon:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        background: var(--primary-hover);
      }
      
      .chat-widget-icon:focus {
        outline: 2px solid #0056b3;
        outline-offset: 2px;
      }
      
      .chat-widget-panel {
        width: var(--widget-width);
        height: 600px;
        background: var(--background-color);
        border-radius: var(--border-radius);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      
      .chat-widget-header {
        background: var(--header-color);
        color: white;
        padding: 16px 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .chat-widget-title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .chat-widget-header-actions {
        display: flex;
        gap: 4px;
      }
      
      .chat-widget-header-actions button {
        background: transparent;
        border: none;
        color: white;
        cursor: pointer;
        padding: 4px;
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        transition: background 0.2s;
      }
      
      .chat-widget-header-actions button svg {
        width: 18px;
        height: 18px;
      }
      
      .chat-widget-header-actions button:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      
      .chat-widget-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        background: #f8f9fa;
      }
      
      .chat-message {
        margin-bottom: 12px;
        max-width: 80%;
        word-wrap: break-word;
        display: flex;
        flex-direction: column;
      }
      
      .chat-message-user {
        margin-left: auto;
        align-items: flex-end;
      }
      
      .chat-message-bot {
        margin-right: auto;
        align-items: flex-start;
      }
      
      .chat-message-content {
        display: inline-block;
        padding: 10px 14px;
        border-radius: var(--border-radius);
        font-size: 14px;
        line-height: 1.4;
      }
      
      .chat-message-user .chat-message-content {
        background: var(--user-message-color);
        color: var(--user-message-text);
        border-bottom-right-radius: 4px;
      }
      
      .chat-message-bot .chat-message-content {
        background: var(--bot-message-color);
        color: var(--bot-message-text);
        border-bottom-left-radius: 4px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      }

      /* Markdown styles */
      .chat-message-content strong {
        font-weight: 600;
      }

      .chat-message-content em {
        font-style: italic;
      }

      .chat-message-content code {
        background: rgba(0, 0, 0, 0.08);
        padding: 2px 6px;
        border-radius: 4px;
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 0.9em;
      }

      .chat-message-user .chat-message-content code {
        background: rgba(255, 255, 255, 0.2);
      }

      .chat-message-content a {
        color: inherit;
        text-decoration: underline;
        font-weight: 500;
      }

      .chat-message-content a:hover {
        opacity: 0.8;
      }

      /* Compact header styles for chat */
      .chat-message-content h1 {
        font-size: 1.3em;
        font-weight: 600;
        margin: 0.4em 0 0.3em 0;
        line-height: 1.3;
      }

      .chat-message-content h2 {
        font-size: 1.15em;
        font-weight: 600;
        margin: 0.35em 0 0.25em 0;
        line-height: 1.3;
      }

      .chat-message-content h3 {
        font-size: 1.05em;
        font-weight: 600;
        margin: 0.3em 0 0.2em 0;
        line-height: 1.3;
      }

      .chat-message-content h1:first-child,
      .chat-message-content h2:first-child,
      .chat-message-content h3:first-child {
        margin-top: 0;
      }

      /* Compact list styles for chat */
      .chat-message-content ul {
        margin: 0.3em 0;
        padding-left: 1.5em;
      }

      .chat-message-content li {
        margin: 0.2em 0;
        line-height: 1.4;
      }
      
      .chat-message-time {
        font-size: 11px;
        color: #6c757d;
        margin-top: 4px;
        padding: 0 4px;
      }
      
      .chat-message-footnotes {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid rgba(0, 0, 0, 0.1);
        font-size: 12px;
        color: inherit;
        opacity: 0.8;
      }
      
      .chat-message-user .chat-message-footnotes {
        border-top-color: rgba(255, 255, 255, 0.3);
        color: white;
      }
      
      .chat-footnote-ref {
        color: var(--primary-color);
        cursor: pointer;
        text-decoration: none;
        font-weight: 600;
        margin: 0 1px;
        transition: color 0.2s;
      }
      
      .chat-footnote-ref:hover {
        color: #0056b3;
        text-decoration: underline;
      }
      
      .chat-footnote-item {
        padding: 4px 0;
        cursor: pointer;
        transition: color 0.2s;
        line-height: 1.4;
      }
      
      .chat-footnote-item:hover {
        color: var(--primary-color);
      }
      
      .chat-message-prompts {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 12px;
        padding-top: 12px;
        border-bottom: 1px solid #e9ecef;
        padding-bottom: 6px;
      }
      
      .chat-prompt-button {
        background: var(--prompt-button-bg);
        border: none;
        color: var(--prompt-button-text);
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        font-family: inherit;
        width: 100%;
        text-align: center;
      }
      
      .chat-prompt-button:hover {
        background: var(--primary-hover);
        color: var(--prompt-button-text);
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }
      
      .chat-prompt-button:active {
        transform: scale(0.97);
      }
      
      .chat-prompt-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
        box-shadow: none;
      }
      
      .chat-widget-thinking {
        padding: 12px 16px;
        display: flex;
        gap: 4px;
        align-items: center;
        background: #f8f9fa;
        border-top: 1px solid #e9ecef;
      }
      
      .chat-widget-thinking-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #6c757d;
        animation: thinking-pulse 1.4s infinite ease-in-out;
      }
      
      .chat-widget-thinking-dot:nth-child(2) {
        animation-delay: 0.2s;
      }
      
      .chat-widget-thinking-dot:nth-child(3) {
        animation-delay: 0.4s;
      }
      
      @keyframes thinking-pulse {
        0%, 80%, 100% {
          opacity: 0.3;
          transform: scale(0.8);
        }
        40% {
          opacity: 1;
          transform: scale(1);
        }
      }
      
      .chat-widget-input-container {
        display: flex;
        gap: 8px;
        padding: 16px;
        border-top: 1px solid #e9ecef;
        background: white;
      }
      
      .chat-widget-input {
        flex: 1;
        border: 1px solid #ced4da;
        border-radius: 8px;
        padding: 10px 12px;
        font-size: 14px;
        font-family: inherit;
        resize: none;
        min-height: 25px;
        max-height: 120px;
        overflow-y: auto;
        outline: none;
        line-height: 1.5;
      }
      
      .chat-widget-input:focus {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
        outline: none;
      }
      
      .chat-widget-input:disabled {
        background: #f8f9fa;
        color: #6c757d;
        cursor: not-allowed;
      }
      
      .chat-widget-send-btn {
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 8px;
        padding: 10px 16px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.2s;
      }
      
      .chat-widget-send-btn:hover {
        background: var(--primary-hover);
      }
      
      .chat-widget-send-btn:disabled {
        background: #6c757d;
        cursor: not-allowed;
      }
      
      /* State classes */
      .chat-widget-container.chat-widget-hidden {
        display: none;
      }
      
      .chat-widget-container.chat-widget-collapsed .chat-widget-panel {
        display: none;
      }
      
      .chat-widget-container.chat-widget-collapsed .chat-widget-icon {
        display: flex;
      }
      
      .chat-widget-container.chat-widget-expanded .chat-widget-panel {
        display: flex;
      }
      
      .chat-widget-container.chat-widget-expanded .chat-widget-icon {
        display: none;
      }
      
      .chat-widget-container.chat-widget-fullscreen {
        top: 20px !important;
        left: 20px !important;
        right: 20px !important;
        bottom: 20px !important;
        width: calc(100vw - 40px);
        height: calc(100vh - 40px);
      }
      
      .chat-widget-container.chat-widget-fullscreen .chat-widget-panel {
        width: 100%;
        height: 100%;
        border-radius: var(--border-radius);
        display: flex;
      }
      
      .chat-widget-container.chat-widget-fullscreen .chat-widget-icon {
        display: none;
      }
    `;
    this.shadowRoot.appendChild(style);
  }

  /**
   * Get the inner container element from shadow DOM
   */
  private getInnerContainer(): HTMLElement | null {
    return this.shadowRoot?.getElementById('chat-widget-container') || null;
  }

  /**
   * Show the icon
   */
  showIcon(): void {
    if (this.icon) {
      this.icon.style.display = 'flex';
    }
  }

  /**
   * Hide the icon
   */
  hideIcon(): void {
    if (this.icon) {
      this.icon.style.display = 'none';
    }
  }

  /**
   * Show the panel
   */
  showPanel(): void {
    if (this.panel) {
      this.panel.style.display = 'flex';
    }
  }

  /**
   * Hide the panel
   */
  hidePanel(): void {
    if (this.panel) {
      this.panel.style.display = 'none';
    }
  }

  /**
   * Update the widget's state class
   */
  updateState(state: string): void {
    const innerContainer = this.getInnerContainer();
    if (!innerContainer) return;

    // Remove all state classes
    innerContainer.classList.remove(
      'chat-widget-hidden',
      'chat-widget-collapsed',
      'chat-widget-expanded',
      'chat-widget-fullscreen'
    );

    // Add current state class
    innerContainer.classList.add(`chat-widget-${state}`);
  }

  /**
   * Update the position
   */
  updatePosition(position: string): void {
    const innerContainer = this.getInnerContainer();
    if (!innerContainer) return;

    // Remove all position classes
    innerContainer.classList.remove(
      'chat-widget-bottom-right',
      'chat-widget-bottom-left',
      'chat-widget-top-right',
      'chat-widget-top-left'
    );

    // Add new position class
    innerContainer.classList.add(`chat-widget-${position}`);
  }

  /**
   * Update the title
   */
  updateTitle(title: string): void {
    const titleElement = this.panel?.querySelector('.chat-widget-title');
    if (titleElement) {
      titleElement.textContent = title;
    }
  }

  /**
   * Update the theme
   */
  updateTheme(theme: ChatWidgetTheme): void {
    this.theme = { ...this.theme, ...theme };
    
    // Update CSS variables in the container
    const innerContainer = this.getInnerContainer();
    if (innerContainer) {
      const themeVars = this.getThemeVariables();
      const lines = themeVars.trim().split('\n');
      lines.forEach(line => {
        const match = line.trim().match(/^(--[\w-]+):\s*(.+);$/);
        if (match) {
          innerContainer.style.setProperty(match[1], match[2]);
        }
      });
    }
  }

  /**
   * Show/hide thinking indicator
   */
  setThinking(isThinking: boolean): void {
    const thinkingElement = this.panel?.querySelector('.chat-widget-thinking') as HTMLElement;
    if (thinkingElement) {
      thinkingElement.style.display = isThinking ? 'flex' : 'none';
    }
  }

  /**
   * Get the icon element
   */
  getIcon(): HTMLElement | null {
    return this.icon;
  }

  /**
   * Get the panel element
   */
  getPanel(): HTMLElement | null {
    return this.panel;
  }

  /**
   * Get specific elements for event binding
   */
  getElement(selector: string): HTMLElement | null {
    return this.shadowRoot?.querySelector(selector) || null;
  }

  /**
   * Render messages to the chat panel
   */
  renderMessages(
    messages: Array<{
      id: string;
      content: string;
      sender: string;
      timestamp: number;
      followUpPrompts?: Array<{ text: string; message: string }>;
      footnotes?: Array<{ text: string; value: string }>;
    }>,
  ): void {
    const messagesContainer = this.getElement('.chat-widget-messages');
    if (!messagesContainer) return;

    messagesContainer.innerHTML = '';

    messages.forEach((message) => {
      const messageEl = document.createElement('div');
      messageEl.className = `chat-message chat-message-${message.sender}`;

      // Create content wrapper with inline footnote references
      const contentWrapper = document.createElement('div');
      contentWrapper.className = 'chat-message-content';
      
      // First render markdown (which escapes HTML and applies formatting)
      let content = this.renderMarkdown(message.content);
      
      // Then process footnotes in the already-rendered HTML
      if (message.footnotes && message.footnotes.length > 0) {
        content = this.processFootnoteReferences(content, message.footnotes);
      }
      
      contentWrapper.innerHTML = content;

      // Add footnotes list inside content wrapper if present
      if (message.footnotes && message.footnotes.length > 0) {
        const footnotesContainer = document.createElement('div');
        footnotesContainer.className = 'chat-message-footnotes';

        message.footnotes.forEach((footnote, index) => {
          const footnoteEl = document.createElement('div');
          footnoteEl.className = 'chat-footnote-item';
          footnoteEl.setAttribute('data-value', footnote.value);
          footnoteEl.setAttribute('title', footnote.text);
          footnoteEl.innerHTML = `<span class="chat-footnote-number">[${index + 1}]</span> ${this.escapeHtml(footnote.text)}`;
          footnotesContainer.appendChild(footnoteEl);
        });

        contentWrapper.appendChild(footnotesContainer);
      }
      
      messageEl.appendChild(contentWrapper);

      // Create time element
      const timeEl = document.createElement('div');
      timeEl.className = 'chat-message-time';
      timeEl.textContent = this.formatTime(message.timestamp);
      messageEl.appendChild(timeEl);

      // Add follow-up prompts if present (will be after footnotes)
      if (message.followUpPrompts && message.followUpPrompts.length > 0) {
        const promptsContainer = document.createElement('div');
        promptsContainer.className = 'chat-message-prompts';

        message.followUpPrompts.forEach((prompt) => {
          const button = document.createElement('button');
          button.className = 'chat-prompt-button';
          button.textContent = prompt.text;
          button.setAttribute('data-message', prompt.message);
          promptsContainer.appendChild(button);
        });

        messageEl.appendChild(promptsContainer);
      }

      messagesContainer.appendChild(messageEl);
    });

    // Scroll to show the top of the last message
    if (messages.length > 0) {
      const lastMessage = messagesContainer.lastElementChild as HTMLElement;
      if (lastMessage) {
        lastMessage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  /**
   * Process footnote references in content
   */
  private processFootnoteReferences(content: string, footnotes: Array<{ text: string; value: string }>): string {
    // Replace [1], [2], etc. with styled clickable references
    // Content is already HTML-escaped, so we're replacing plain text [1] with HTML
    return content.replace(/\[(\d+)\]/g, (match, num) => {
      const index = parseInt(num, 10) - 1;
      if (index >= 0 && index < footnotes.length) {
        const footnote = footnotes[index];
        return `<sup class="chat-footnote-ref" data-value="${this.escapeHtml(footnote.value)}" title="${this.escapeHtml(footnote.text)}">[${num}]</sup>`;
      }
      return match;
    });
  }

  /**
   * Format timestamp for display
   */
  private formatTime(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  /**
   * Enable or disable input controls
   */
  setInputEnabled(enabled: boolean): void {
    const input = this.getElement('.chat-widget-input') as HTMLTextAreaElement;
    const sendBtn = this.getElement('.chat-widget-send-btn') as HTMLButtonElement;
    
    if (input) {
      input.disabled = !enabled;
    }
    if (sendBtn) {
      sendBtn.disabled = !enabled;
    }
    
    // Also disable/enable all prompt buttons
    const promptButtons = this.shadowRoot?.querySelectorAll('.chat-prompt-button');
    if (promptButtons) {
      promptButtons.forEach((btn) => {
        (btn as HTMLButtonElement).disabled = !enabled;
      });
    }
  }

  /**
   * Escape HTML to prevent XSS
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Render markdown to HTML (basic support)
   * Supports: **bold**, *italic*, `code`, [links](url), line breaks
   */
  private renderMarkdown(text: string): string {
    let html = this.escapeHtml(text);

    // Headers: # H1, ## H2, ### H3
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

    // Bold: **text** or __text__
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

    // Italic: *text* or _text_ (but not within words)
    html = html.replace(/(?<!\w)\*(.+?)\*(?!\w)/g, '<em>$1</em>');
    html = html.replace(/(?<!\w)_(.+?)_(?!\w)/g, '<em>$1</em>');

    // Inline code: `code`
    html = html.replace(/`(.+?)`/g, '<code>$1</code>');

    // Links: [text](url)
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // Unordered lists: - item (convert to proper <ul><li> structure)
    html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)(\n<li>)/g, '$1$2'); // Group consecutive list items
    html = html.replace(/(<li>.*<\/li>)/g, '<ul>$1</ul>'); // Wrap in <ul>
    html = html.replace(/<\/ul>\n<ul>/g, ''); // Merge adjacent lists

    // Line breaks: \n -> <br> (but not for headers or list items)
    html = html.replace(/\n(?!<[h|u|l])/g, '<br>');

    return html;
  }

  /**
   * Remove the widget from DOM
   */
  destroy(): void {
    this.container?.remove();
    this.container = null;
    this.shadowRoot = null;
    this.icon = null;
    this.panel = null;
  }
}
