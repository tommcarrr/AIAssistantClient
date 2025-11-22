import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DOMRenderer } from './dom';

describe('DOMRenderer', () => {
  let renderer: DOMRenderer;

  beforeEach(() => {
    renderer = new DOMRenderer();
    // Clear any existing widget elements
    document.getElementById('chat-widget-root')?.remove();
  });

  afterEach(() => {
    renderer.destroy();
  });

  describe('render', () => {
    it('should_create_root_container_with_shadow_dom', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });

      const root = document.getElementById('chat-widget-root');
      expect(root).toBeTruthy();
      expect(root?.shadowRoot).toBeTruthy();
    });

    it('should_create_inner_container_in_shadow_dom', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });

      const root = document.getElementById('chat-widget-root');
      const innerContainer = root?.shadowRoot?.getElementById('chat-widget-container');
      expect(innerContainer).toBeTruthy();
      expect(innerContainer?.className).toContain('chat-widget-bottom-right');
    });

    it('should_create_icon_element', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });

      const icon = renderer.getIcon();
      expect(icon).toBeTruthy();
      expect(icon?.className).toBe('chat-widget-icon');
      expect(icon?.getAttribute('role')).toBe('button');
    });

    it('should_create_panel_element', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });

      const panel = renderer.getPanel();
      expect(panel).toBeTruthy();
      expect(panel?.className).toBe('chat-widget-panel');
    });

    it('should_set_title_in_panel', () => {
      renderer.render({ position: 'bottom-right', title: 'Custom Title' });

      const title = renderer.getElement('.chat-widget-title');
      expect(title?.textContent).toBe('Custom Title');
    });

    it('should_escape_html_in_title', () => {
      renderer.render({ position: 'bottom-right', title: '<script>alert("xss")</script>' });

      const title = renderer.getElement('.chat-widget-title');
      expect(title?.innerHTML).not.toContain('<script>');
      expect(title?.textContent).toContain('<script>');
    });

    it('should_attach_styles_to_shadow_dom', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });

      const root = document.getElementById('chat-widget-root');
      const styles = root?.shadowRoot?.getElementById('chat-widget-styles');
      expect(styles).toBeTruthy();
      expect(styles?.tagName).toBe('STYLE');
    });

    it('should_not_render_twice', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
      renderer.render({ position: 'top-left', title: 'Test 2' });

      const roots = document.querySelectorAll('#chat-widget-root');
      expect(roots.length).toBe(1);
    });
  });

  describe('state management', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_update_state_class', () => {
      renderer.updateState('expanded');

      const root = document.getElementById('chat-widget-root');
      const container = root?.shadowRoot?.getElementById('chat-widget-container');
      expect(container?.classList.contains('chat-widget-expanded')).toBe(true);
    });

    it('should_remove_previous_state_classes', () => {
      renderer.updateState('collapsed');
      renderer.updateState('expanded');

      const root = document.getElementById('chat-widget-root');
      const container = root?.shadowRoot?.getElementById('chat-widget-container');
      expect(container?.classList.contains('chat-widget-collapsed')).toBe(false);
      expect(container?.classList.contains('chat-widget-expanded')).toBe(true);
    });

    it('should_apply_fullscreen_state', () => {
      renderer.updateState('fullscreen');

      const root = document.getElementById('chat-widget-root');
      const container = root?.shadowRoot?.getElementById('chat-widget-container');
      expect(container?.classList.contains('chat-widget-fullscreen')).toBe(true);
    });

    it('should_apply_hidden_state', () => {
      renderer.updateState('hidden');

      const root = document.getElementById('chat-widget-root');
      const container = root?.shadowRoot?.getElementById('chat-widget-container');
      expect(container?.classList.contains('chat-widget-hidden')).toBe(true);
    });
  });

  describe('position management', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_update_position_class', () => {
      renderer.updatePosition('top-left');

      const root = document.getElementById('chat-widget-root');
      const container = root?.shadowRoot?.getElementById('chat-widget-container');
      expect(container?.classList.contains('chat-widget-top-left')).toBe(true);
      expect(container?.classList.contains('chat-widget-bottom-right')).toBe(false);
    });

    it('should_handle_all_position_values', () => {
      const positions = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];

      positions.forEach((position) => {
        renderer.updatePosition(position);
        const root = document.getElementById('chat-widget-root');
        const container = root?.shadowRoot?.getElementById('chat-widget-container');
        expect(container?.classList.contains(`chat-widget-${position}`)).toBe(true);
      });
    });
  });

  describe('content updates', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_update_title', () => {
      renderer.updateTitle('New Title');

      const title = renderer.getElement('.chat-widget-title');
      expect(title?.textContent).toBe('New Title');
    });

    it('should_show_thinking_indicator', () => {
      renderer.setThinking(true);

      const thinking = renderer.getElement('.chat-widget-thinking') as HTMLElement;
      expect(thinking?.style.display).toBe('flex');
    });

    it('should_hide_thinking_indicator', () => {
      renderer.setThinking(true);
      renderer.setThinking(false);

      const thinking = renderer.getElement('.chat-widget-thinking') as HTMLElement;
      expect(thinking?.style.display).toBe('none');
    });
  });

  describe('element access', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_get_icon_element', () => {
      const icon = renderer.getIcon();
      expect(icon?.className).toBe('chat-widget-icon');
    });

    it('should_get_panel_element', () => {
      const panel = renderer.getPanel();
      expect(panel?.className).toBe('chat-widget-panel');
    });

    it('should_get_element_by_selector', () => {
      const closeBtn = renderer.getElement('.chat-widget-close-btn');
      expect(closeBtn).toBeTruthy();
      expect(closeBtn?.className).toBe('chat-widget-close-btn');
    });

    it('should_return_null_for_nonexistent_selector', () => {
      const element = renderer.getElement('.nonexistent');
      expect(element).toBeNull();
    });
  });

  describe('visibility methods', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_show_icon', () => {
      renderer.showIcon();

      const icon = renderer.getIcon() as HTMLElement;
      expect(icon.style.display).toBe('flex');
    });

    it('should_hide_icon', () => {
      renderer.hideIcon();

      const icon = renderer.getIcon() as HTMLElement;
      expect(icon.style.display).toBe('none');
    });

    it('should_show_panel', () => {
      renderer.showPanel();

      const panel = renderer.getPanel() as HTMLElement;
      expect(panel.style.display).toBe('flex');
    });

    it('should_hide_panel', () => {
      renderer.hidePanel();

      const panel = renderer.getPanel() as HTMLElement;
      expect(panel.style.display).toBe('none');
    });
  });

  describe('destroy', () => {
    it('should_remove_root_container_from_dom', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
      renderer.destroy();

      const root = document.getElementById('chat-widget-root');
      expect(root).toBeNull();
    });

    it('should_clear_shadow_dom_references', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
      const rootBefore = document.getElementById('chat-widget-root');
      expect(rootBefore?.shadowRoot).toBeTruthy();

      renderer.destroy();

      // Shadow DOM and all styles are removed with container
      const rootAfter = document.getElementById('chat-widget-root');
      expect(rootAfter).toBeNull();
    });

    it('should_clear_internal_references', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
      renderer.destroy();

      expect(renderer.getIcon()).toBeNull();
      expect(renderer.getPanel()).toBeNull();
    });
  });

  describe('accessibility', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_have_role_button_on_icon', () => {
      const icon = renderer.getIcon();
      expect(icon?.getAttribute('role')).toBe('button');
    });

    it('should_have_aria_label_on_icon', () => {
      const icon = renderer.getIcon();
      expect(icon?.getAttribute('aria-label')).toBe('Open chat widget');
    });

    it('should_have_tabindex_on_icon', () => {
      const icon = renderer.getIcon();
      expect(icon?.getAttribute('tabindex')).toBe('0');
    });

    it('should_have_aria_labels_on_buttons', () => {
      const closeBtn = renderer.getElement('.chat-widget-close-btn');
      const fullscreenBtn = renderer.getElement('.chat-widget-fullscreen-btn');
      const sendBtn = renderer.getElement('.chat-widget-send-btn');

      expect(closeBtn?.getAttribute('aria-label')).toBeTruthy();
      expect(fullscreenBtn?.getAttribute('aria-label')).toBeTruthy();
      expect(sendBtn?.getAttribute('aria-label')).toBeTruthy();
    });

    it('should_have_aria_live_on_messages', () => {
      const messages = renderer.getElement('.chat-widget-messages');
      expect(messages?.getAttribute('aria-live')).toBe('polite');
    });
  });

  describe('CSS isolation', () => {
    it('should_isolate_styles_with_shadow_dom', () => {
      // Add a conflicting style to the page
      const pageStyle = document.createElement('style');
      pageStyle.textContent = `
        .chat-widget-icon {
          background: red !important;
          width: 100px !important;
        }
      `;
      document.head.appendChild(pageStyle);

      renderer.render({ position: 'bottom-right', title: 'Test' });

      const root = document.getElementById('chat-widget-root');
      const styles = root?.shadowRoot?.getElementById('chat-widget-styles');

      // Widget styles exist in shadow DOM
      expect(styles).toBeTruthy();
      expect(styles?.textContent).toContain('.chat-widget-icon');

      // Page styles don't exist in shadow DOM
      const shadowStyles = root?.shadowRoot?.querySelectorAll('style');
      const hasPageStyles = Array.from(shadowStyles || []).some((s) =>
        s.textContent?.includes('red !important')
      );
      expect(hasPageStyles).toBe(false);

      pageStyle.remove();
    });

    it('should_not_leak_widget_styles_to_page', () => {
      renderer.render({ position: 'bottom-right', title: 'Test' });

      // Widget styles should NOT be in page head
      const pageStyles = Array.from(document.head.querySelectorAll('style'));
      const hasWidgetStyles = pageStyles.some((s) => s.textContent?.includes('chat-widget-icon'));

      expect(hasWidgetStyles).toBe(false);
    });
  });

  describe('markdown rendering', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_render_bold_markdown', () => {
      const messages = [
        {
          id: '1',
          content: 'This is **bold** and this is __also bold__',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      expect(messageContent?.innerHTML).toContain('<strong>bold</strong>');
      expect(messageContent?.innerHTML).toContain('<strong>also bold</strong>');
    });

    it('should_render_italic_markdown', () => {
      const messages = [
        {
          id: '1',
          content: 'This is *italic* and this is _also italic_',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      expect(messageContent?.innerHTML).toContain('<em>italic</em>');
      expect(messageContent?.innerHTML).toContain('<em>also italic</em>');
    });

    it('should_render_inline_code_markdown', () => {
      const messages = [
        {
          id: '1',
          content: 'Use `console.log()` for debugging',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      expect(messageContent?.innerHTML).toContain('<code>console.log()</code>');
    });

    it('should_render_links_markdown', () => {
      const messages = [
        {
          id: '1',
          content: 'Check out [GitHub](https://github.com) for more info',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      expect(messageContent?.innerHTML).toContain(
        '<a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>'
      );
    });

    it('should_render_line_breaks', () => {
      const messages = [
        {
          id: '1',
          content: 'Line 1\nLine 2\nLine 3',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      expect(messageContent?.innerHTML).toContain('Line 1<br>Line 2<br>Line 3');
    });

    it('should_combine_multiple_markdown_formats', () => {
      const messages = [
        {
          id: '1',
          content: '**Bold** and *italic* with `code` and [link](https://example.com)',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      expect(messageContent?.innerHTML).toContain('<strong>Bold</strong>');
      expect(messageContent?.innerHTML).toContain('<em>italic</em>');
      expect(messageContent?.innerHTML).toContain('<code>code</code>');
      expect(messageContent?.innerHTML).toContain('<a href="https://example.com"');
    });

    it('should_escape_html_before_rendering_markdown', () => {
      const messages = [
        {
          id: '1',
          content: '<script>alert("xss")</script> **safe**',
          sender: 'bot' as const,
          timestamp: Date.now(),
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      // HTML should be escaped
      expect(messageContent?.innerHTML).not.toContain('<script>');
      expect(messageContent?.innerHTML).toContain('&lt;script&gt;');
      // But markdown should still work
      expect(messageContent?.innerHTML).toContain('<strong>safe</strong>');
    });
  });

  describe('footnotes', () => {
    beforeEach(() => {
      renderer.render({ position: 'bottom-right', title: 'Test' });
    });

    it('should_render_footnote_inline_references', () => {
      const messages = [
        {
          id: '1',
          content: 'Fact one [1] and fact two [2]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Source 1', value: 'https://example.com/1' },
            { text: 'Source 2', value: 'https://example.com/2' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      
      // Should contain superscript references
      expect(messageContent?.innerHTML).toContain('<sup class="chat-footnote-ref"');
      expect(messageContent?.innerHTML).toContain('[1]</sup>');
      expect(messageContent?.innerHTML).toContain('[2]</sup>');
    });

    it('should_add_data_value_to_inline_references', () => {
      const messages = [
        {
          id: '1',
          content: 'Reference [1]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Source', value: 'https://example.com' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      
      expect(messageContent?.innerHTML).toContain('data-value="https://example.com"');
    });

    it('should_add_tooltip_to_inline_references', () => {
      const messages = [
        {
          id: '1',
          content: 'Reference [1]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'NASA Source', value: 'value1' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      
      expect(messageContent?.innerHTML).toContain('title="NASA Source"');
    });

    it('should_render_footnote_list_at_bottom', () => {
      const messages = [
        {
          id: '1',
          content: 'Content [1]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Source 1', value: 'value1' },
            { text: 'Source 2', value: 'value2' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const footnotesContainer = renderer.getElement('.chat-message-footnotes');
      
      expect(footnotesContainer).toBeTruthy();
      expect(footnotesContainer?.querySelectorAll('.chat-footnote-item').length).toBe(2);
    });

    it('should_format_footnote_list_items_correctly', () => {
      const messages = [
        {
          id: '1',
          content: 'Content [1]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Wikipedia Article', value: 'https://wikipedia.org' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const footnoteItem = renderer.getElement('.chat-footnote-item');
      
      expect(footnoteItem?.textContent).toContain('[1] Wikipedia Article');
      expect(footnoteItem?.getAttribute('data-value')).toBe('https://wikipedia.org');
      expect(footnoteItem?.getAttribute('title')).toBe('Wikipedia Article');
    });

    it('should_handle_missing_footnote_references', () => {
      const messages = [
        {
          id: '1',
          content: 'Invalid reference [5]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Only source', value: 'value1' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      
      // Should keep original [5] since index is out of bounds
      expect(messageContent?.textContent).toContain('[5]');
      expect(messageContent?.innerHTML).not.toContain('data-value');
    });

    it('should_combine_markdown_and_footnotes', () => {
      const messages = [
        {
          id: '1',
          content: '**Bold fact** [1] and *italic fact* [2]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Source 1', value: 'val1' },
            { text: 'Source 2', value: 'val2' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const messageContent = renderer.getElement('.chat-message-content');
      
      // Should have both markdown formatting and footnote references
      expect(messageContent?.innerHTML).toContain('<strong>Bold fact</strong>');
      expect(messageContent?.innerHTML).toContain('<em>italic fact</em>');
      expect(messageContent?.innerHTML).toContain('<sup class="chat-footnote-ref"');
    });

    it('should_escape_html_in_footnote_text', () => {
      const messages = [
        {
          id: '1',
          content: 'Reference [1]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: '<script>alert("xss")</script>', value: 'safe' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const footnoteItem = renderer.getElement('.chat-footnote-item');
      
      expect(footnoteItem?.innerHTML).not.toContain('<script>');
      expect(footnoteItem?.textContent).toContain('<script>');
    });

    it('should_render_footnotes_before_follow_up_prompts', () => {
      const messages = [
        {
          id: '1',
          content: 'Content [1]',
          sender: 'bot' as const,
          timestamp: Date.now(),
          footnotes: [
            { text: 'Source', value: 'value' },
          ],
          followUpPrompts: [
            { text: 'Learn more', message: 'Tell me more' },
          ],
        },
      ];

      renderer.renderMessages(messages);
      const messageEl = renderer.getElement('.chat-message');
      
      // Get positions of footnotes and prompts
      const footnotesEl = messageEl?.querySelector('.chat-message-footnotes');
      const promptsEl = messageEl?.querySelector('.chat-message-prompts');
      
      expect(footnotesEl).toBeTruthy();
      expect(promptsEl).toBeTruthy();
      
      // Verify footnotes come before prompts by checking DOM order
      const children = Array.from(messageEl?.children || []);
      const footnotesIndex = children.indexOf(footnotesEl as Element);
      const promptsIndex = children.indexOf(promptsEl as Element);
      
      expect(footnotesIndex).toBeLessThan(promptsIndex);
    });

    it('should_clear_all_messages_when_rendering_empty_array', () => {
      // First render some messages
      const messages = [
        { id: '1', content: 'Message 1', sender: 'bot' as const, timestamp: Date.now() },
        { id: '2', content: 'Message 2', sender: 'user' as const, timestamp: Date.now() },
      ];
      renderer.renderMessages(messages);
      
      const messagesContainer = renderer.getElement('.chat-widget-messages');
      expect(messagesContainer?.children.length).toBe(2);

      // Now render empty array (simulating clearConversation)
      renderer.renderMessages([]);
      
      expect(messagesContainer?.children.length).toBe(0);
    });
  });
});
