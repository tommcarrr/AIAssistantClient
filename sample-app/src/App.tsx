import { useEffect, useState } from 'react';
import './App.css';
import './chat-widget.d.ts';
import ControlPanel from './ControlPanel';
import EventLog, { EventLogEntry } from './EventLog';
import MockBackend from './MockBackend';

function App() {
  const [widgetInitialized, setWidgetInitialized] = useState(false);
  const [widgetError, setWidgetError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventLogEntry[]>([]);

  const addEvent = (type: EventLogEntry['type'], message: string, details?: string) => {
    setEvents((prev) => [
      ...prev,
      {
        timestamp: Date.now(),
        type,
        message,
        details,
      },
    ]);
  };

  const handleBotResponse = (message: string) => {
    if (window.ChatWidget) {
      window.ChatWidget.receiveMessage(message);
      addEvent('bot_response', 'Bot sent message', message);
    }
  };

  useEffect(() => {
    // Wait for widget to load
    const initWidget = () => {
      if (typeof window.ChatWidget !== 'undefined') {
        try {
          window.ChatWidget.init({
            title: 'Support Chat',
            position: 'bottom-right',
            enablePersistence: true,
            onUserMessage: (message) => {
              addEvent('user_message', 'User sent message', message);
            },
            onOpen: () => {
              addEvent('widget_event', 'Widget opened');
            },
            onClose: () => {
              addEvent('widget_event', 'Widget closed');
            },
            onExpand: () => {
              addEvent('widget_event', 'Widget expanded');
            },
            onCollapse: () => {
              addEvent('widget_event', 'Widget collapsed');
            },
            onFullscreenChange: (isFullscreen) => {
              addEvent('widget_event', `Fullscreen ${isFullscreen ? 'entered' : 'exited'}`);
            },
            onError: (error) => {
              addEvent('widget_event', 'Widget error', error.message);
            },
            onFollowUpPrompt: (message) => {
              addEvent('user_message', 'Follow-up prompt clicked', message);
            },
            onFootnoteClick: (value) => {
              addEvent('widget_event', 'Footnote clicked', value);
              // Open URL in new tab if it's a URL
              if (value.startsWith('http://') || value.startsWith('https://')) {
                window.open(value, '_blank');
              }
            },
          });
          setWidgetInitialized(true);
          addEvent('widget_event', 'Widget initialized successfully');
        } catch (error) {
          setWidgetError(error instanceof Error ? error.message : 'Unknown error');
          addEvent('widget_event', 'Widget initialization failed', widgetError || undefined);
        }
      } else {
        setWidgetError('ChatWidget is not loaded');
      }
    };

    // Try initializing after a short delay to ensure script is loaded
    const timer = setTimeout(initWidget, 100);
    return () => clearTimeout(timer);
  }, [widgetError]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Chat Widget Sample App</h1>
        <p>Demonstrating chat widget integration with React + TypeScript</p>
      </header>

      <main className="app-main">
        <div className="card">
          <h2>Welcome!</h2>
          <p>
            This is a sample React application that demonstrates how to integrate the chat widget.
          </p>
          <p>The widget is loaded via script tag and initialized safely when the app mounts.</p>

          <div className="status">
            {widgetInitialized && (
              <div className="status-success">✅ Widget initialized successfully!</div>
            )}
            {widgetError && <div className="status-error">❌ Widget error: {widgetError}</div>}
          </div>
        </div>

        <ControlPanel widgetInitialized={widgetInitialized} />

        <MockBackend onBotResponse={handleBotResponse} />

        <EventLog events={events} />
      </main>
    </div>
  );
}

export default App;
