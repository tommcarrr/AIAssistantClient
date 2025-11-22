import './EventLog.css';

export interface EventLogEntry {
  timestamp: number;
  type: 'user_message' | 'bot_response' | 'widget_event';
  message: string;
  details?: string;
}

interface EventLogProps {
  events: EventLogEntry[];
}

function EventLog({ events }: EventLogProps) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour12: false });
  };

  const getEventIcon = (type: EventLogEntry['type']) => {
    switch (type) {
      case 'user_message':
        return '👤';
      case 'bot_response':
        return '🤖';
      case 'widget_event':
        return '⚙️';
      default:
        return '📝';
    }
  };

  return (
    <div className="event-log">
      <h3>Event Log</h3>
      <div className="event-log-content">
        {events.length === 0 ? (
          <div className="event-log-empty">
            No events yet. Interact with the widget to see logs.
          </div>
        ) : (
          <div className="event-log-entries">
            {events.map((event, index) => (
              <div key={index} className={`event-log-entry event-type-${event.type}`}>
                <div className="event-log-header">
                  <span className="event-log-icon">{getEventIcon(event.type)}</span>
                  <span className="event-log-time">{formatTime(event.timestamp)}</span>
                </div>
                <div className="event-log-message">{event.message}</div>
                {event.details && <div className="event-log-details">{event.details}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EventLog;
