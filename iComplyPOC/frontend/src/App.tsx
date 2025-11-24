import * as React from 'react';
import { sendMessage, ChatApiError } from './api';
import './App.css';

interface AppState {
  widgetLoaded: boolean;
  widgetInitialized: boolean;
  isThinking: boolean;
  error: string | null;
  lastMessage: string;
  lastResponse: string;
}

const App = React.createClass<Record<string, never>, AppState>({
  getInitialState() {
    return {
      widgetLoaded: false,
      widgetInitialized: false,
      isThinking: false,
      error: null,
      lastMessage: '',
      lastResponse: '',
    };
  },

  componentDidMount() {
    // Check if chat widget is loaded
    if (typeof window !== 'undefined' && window.ChatWidget) {
      this.setState({ widgetLoaded: true });
      console.log('Chat widget loaded successfully');

      // Initialize widget with configuration
      try {
        // Verify widget has required methods
        if (typeof window.ChatWidget.init !== 'function') {
          throw new Error('ChatWidget.init is not a function');
        }

        window.ChatWidget.init({
          tenantId: 'demo-tenant',
          apiEndpoint: 'http://localhost:8001/api/chatbot/',
          position: 'bottom-right',
          greeting: 'Hello! I can help you with dental compliance questions.',
          onUserMessage: this.handleUserMessage,
          onError: this.handleError,
          onOpen: () => console.log('Widget opened'),
          onClose: () => console.log('Widget closed'),
        });

        this.setState({ widgetInitialized: true });
        console.log('Widget initialized with configuration');

        // Verify widget initialized correctly
        if (window.ChatWidget.isOpen && typeof window.ChatWidget.isOpen !== 'function') {
          console.warn('Widget may not have initialized correctly - missing expected methods');
        }
      } catch (err) {
        console.error('Failed to initialize widget:', err);
        const errorMessage =
          err instanceof Error
            ? `Failed to initialize chat widget: ${err.message}`
            : 'Failed to initialize chat widget due to unknown error';
        this.setState({
          error: errorMessage,
        });
      }
    } else {
      console.warn('Chat widget not loaded yet');
      // Retry loading after a short delay
      setTimeout(() => {
        if (typeof window !== 'undefined' && window.ChatWidget) {
          console.log('Widget loaded on retry');
          // Retry initialization
          if (this.componentDidMount) {
            this.componentDidMount();
          }
        } else {
          this.setState({
            error:
              'Chat widget failed to load from http://localhost:8080. Please ensure the widget CDN is running.',
          });
        }
      }, 1000);
    }
  },

  handleUserMessage(message: string) {
    console.log('User message received:', message);

    // Validate message
    if (!message || !message.trim()) {
      console.warn('Empty message received, ignoring');
      return;
    }

    // Set thinking state in local state and widget
    this.setState({
      lastMessage: message,
      isThinking: true,
      error: null,
    });

    // Set widget thinking indicator
    if (window.ChatWidget && window.ChatWidget.setThinking) {
      try {
        window.ChatWidget.setThinking(true);
      } catch (err) {
        console.error('Failed to set widget thinking state:', err);
      }
    }

    // Send message to Django backend
    sendMessage(message, 'demo-tenant')
      .then((response) => {
        console.log('Response received:', response);

        // Validate response structure
        if (!response || typeof response.response !== 'string') {
          throw new Error('Invalid response format from backend');
        }

        this.setState({
          isThinking: false,
          lastResponse: response.response,
        });

        // Clear widget thinking indicator
        this.clearThinkingState();

        // Send response back to widget if it's available
        if (window.ChatWidget && window.ChatWidget.sendMessage) {
          try {
            window.ChatWidget.sendMessage(response.response);
          } catch (err) {
            console.error('Failed to send message to widget:', err);
            this.setState({
              error: 'Failed to display response in widget',
            });
          }
        }
      })
      .catch((err: Error | ChatApiError) => {
        console.error('API error:', err);

        let errorMessage = 'An unexpected error occurred. Please try again.';
        let userMessage = 'Sorry, I encountered an error. Please try again later.';

        if (err instanceof ChatApiError) {
          if (err.status === 0) {
            errorMessage = 'Cannot reach Django backend. Please ensure it is running on port 8001.';
            userMessage =
              'Unable to connect to the server. Please check your connection and try again.';
          } else if (err.status === 408) {
            errorMessage = 'Request timeout - server took too long to respond.';
            userMessage = 'The request timed out. Please try again with a shorter message.';
          } else if (err.status >= 500) {
            errorMessage = `Server error (${err.status}): ${err.message}`;
            userMessage = 'The server encountered an error. Please try again later.';
          } else if (err.status >= 400) {
            errorMessage = `Client error (${err.status}): ${err.message}`;
            userMessage = 'There was a problem with your request. Please try again.';
          } else {
            errorMessage = `Error ${err.status}: ${err.message}`;
          }
        } else if (err instanceof Error) {
          errorMessage = `Error: ${err.message}`;
        }

        this.setState({
          isThinking: false,
          error: errorMessage,
        });

        // Clear widget thinking indicator
        this.clearThinkingState();

        // Send error message to widget
        if (window.ChatWidget && window.ChatWidget.sendMessage) {
          try {
            window.ChatWidget.sendMessage(userMessage);
          } catch (widgetErr) {
            console.error('Failed to send error message to widget:', widgetErr);
          }
        }
      });
  },

  /**
   * Clear thinking state in widget
   */
  clearThinkingState() {
    if (window.ChatWidget && window.ChatWidget.setThinking) {
      try {
        window.ChatWidget.setThinking(false);
      } catch (err) {
        console.error('Failed to clear widget thinking state:', err);
      }
    }
  },

  handleError(error: Error) {
    console.error('Widget error:', error);
    const errorMessage = error.message
      ? `Widget error: ${error.message}`
      : 'An error occurred in the chat widget';
    this.setState({
      error: errorMessage,
      isThinking: false,
    });
    // Ensure thinking indicator is cleared
    this.clearThinkingState();
  },

  render() {
    return (
      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <h1 className="app-title">iComply Dental Compliance Assistant</h1>
          <p className="app-subtitle">Proof of Concept - React 0.14.9 Integration</p>
        </header>

        {/* Status Panel */}
        <div className="panel status-panel">
          <h2 className="panel-title">System Status</h2>
          <p className="status-item">
            <span className="status-label">Widget:</span>{' '}
            {this.state.widgetLoaded ? '✅ Loaded' : '❌ Not Loaded'}
          </p>
          <p className="status-item">
            <span className="status-label">Initialized:</span>{' '}
            {this.state.widgetInitialized ? '✅ Yes' : '❌ No'}
          </p>
          <p className="status-item">
            <span className="status-label">Status:</span>{' '}
            {this.state.isThinking ? '⏳ Processing...' : '✅ Ready'}
          </p>
          <p className="status-item">
            <span className="status-label">Backend:</span> http://localhost:8001 (Django)
          </p>
          <p className="status-item">
            <span className="status-label">API:</span> http://localhost:8003 (.NET)
          </p>
        </div>

        {/* Error Display */}
        {this.state.error && (
          <div className="panel error-panel">
            <h2 className="error-title">Error</h2>
            <p className="error-message">{this.state.error}</p>
          </div>
        )}

        {/* Debug Info */}
        {this.state.lastMessage && (
          <div className="panel interaction-panel">
            <h2 className="panel-title">Last Interaction</h2>
            <div className="interaction-item">
              <span className="interaction-label">User:</span>
              <div className="interaction-text">{this.state.lastMessage}</div>
            </div>
            {this.state.lastResponse && (
              <div className="interaction-item">
                <span className="interaction-label">Bot:</span>
                <div className="interaction-text">{this.state.lastResponse}</div>
              </div>
            )}
          </div>
        )}

        {/* About */}
        <div className="panel about-panel">
          <h2 className="panel-title">About This POC</h2>
          <p className="about-text">
            This proof-of-concept demonstrates the iComply chat widget integration with React
            0.14.9. The widget should appear in the bottom-right corner. Try asking a question about
            dental compliance!
          </p>
          <p className="about-text about-architecture">
            Architecture: React Frontend → Django Backend → .NET ChatBotAPI
          </p>
        </div>
      </div>
    );
  },
});

export default App;
