import * as React from 'react';
import { sendMessage, ChatApiError } from './api';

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
      } catch (err) {
        console.error('Failed to initialize widget:', err);
        this.setState({
          error: 'Failed to initialize chat widget',
        });
      }
    } else {
      console.warn('Chat widget not loaded yet');
      this.setState({
        error: 'Chat widget failed to load from http://localhost:8080',
      });
    }
  },

  handleUserMessage(message: string) {
    console.log('User message received:', message);

    // Set thinking state in local state and widget
    this.setState({
      lastMessage: message,
      isThinking: true,
      error: null,
    });

    // Set widget thinking indicator
    if (window.ChatWidget && window.ChatWidget.setThinking) {
      window.ChatWidget.setThinking(true);
    }

    // Send message to Django backend
    sendMessage(message, 'demo-tenant')
      .then((response) => {
        console.log('Response received:', response);

        this.setState({
          isThinking: false,
          lastResponse: response.response,
        });

        // Clear widget thinking indicator
        if (window.ChatWidget && window.ChatWidget.setThinking) {
          window.ChatWidget.setThinking(false);
        }

        // Send response back to widget if it's available
        if (window.ChatWidget && window.ChatWidget.sendMessage) {
          window.ChatWidget.sendMessage(response.response);
        }
      })
      .catch((err: ChatApiError) => {
        console.error('API error:', err);

        const errorMessage =
          err.status === 0
            ? 'Cannot reach server. Please ensure Django backend is running on port 8001.'
            : `Error ${err.status}: ${err.message}`;

        this.setState({
          isThinking: false,
          error: errorMessage,
        });

        // Clear widget thinking indicator
        if (window.ChatWidget && window.ChatWidget.setThinking) {
          window.ChatWidget.setThinking(false);
        }

        // Send error message to widget
        if (window.ChatWidget && window.ChatWidget.sendMessage) {
          window.ChatWidget.sendMessage('Sorry, I encountered an error. Please try again later.');
        }
      });
  },

  handleError(error: Error) {
    console.error('Widget error:', error);
    this.setState({
      error: `Widget error: ${error.message}`,
      isThinking: false,
    });
  },

  render() {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px' }}>
        <h1 style={{ color: '#2c5aa0', marginBottom: '10px' }}>
          iComply Dental Compliance Assistant
        </h1>

        {/* Status Panel */}
        <div
          style={{
            padding: '15px',
            backgroundColor: '#f5f5f5',
            borderRadius: '5px',
            marginBottom: '20px',
          }}
        >
          <h2 style={{ fontSize: '18px', marginTop: '0' }}>System Status</h2>
          <p>
            <strong>Widget:</strong> {this.state.widgetLoaded ? '✅ Loaded' : '❌ Not Loaded'}
          </p>
          <p>
            <strong>Initialized:</strong> {this.state.widgetInitialized ? '✅ Yes' : '❌ No'}
          </p>
          <p>
            <strong>Status:</strong> {this.state.isThinking ? '⏳ Processing...' : '✅ Ready'}
          </p>
          <p>
            <strong>Backend:</strong> http://localhost:8001 (Django)
          </p>
          <p>
            <strong>API:</strong> http://localhost:8003 (.NET)
          </p>
        </div>

        {/* Error Display */}
        {this.state.error && (
          <div
            style={{
              padding: '15px',
              backgroundColor: '#ffebee',
              borderRadius: '5px',
              borderLeft: '4px solid #f44336',
              marginBottom: '20px',
            }}
          >
            <h2 style={{ fontSize: '18px', marginTop: '0', color: '#c62828' }}>Error</h2>
            <p style={{ margin: '0', color: '#c62828' }}>{this.state.error}</p>
          </div>
        )}

        {/* Debug Info */}
        {this.state.lastMessage && (
          <div
            style={{
              padding: '15px',
              backgroundColor: '#e3f2fd',
              borderRadius: '5px',
              borderLeft: '4px solid #2196f3',
              marginBottom: '20px',
            }}
          >
            <h2 style={{ fontSize: '18px', marginTop: '0' }}>Last Interaction</h2>
            <p>
              <strong>User:</strong> {this.state.lastMessage}
            </p>
            {this.state.lastResponse && (
              <p>
                <strong>Bot:</strong> {this.state.lastResponse}
              </p>
            )}
          </div>
        )}

        {/* About */}
        <div
          style={{
            padding: '15px',
            backgroundColor: '#f5f5f5',
            borderRadius: '5px',
          }}
        >
          <h2 style={{ fontSize: '18px', marginTop: '0' }}>About This POC</h2>
          <p>
            This proof-of-concept demonstrates the iComply chat widget integration with React
            0.14.9. The widget should appear in the bottom-right corner. Try asking a question about
            dental compliance!
          </p>
          <p>
            <strong>Architecture:</strong> React Frontend → Django Backend → .NET ChatBotAPI
          </p>
        </div>
      </div>
    );
  },
});

export default App;
