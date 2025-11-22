import './ControlPanel.css';

interface ControlPanelProps {
  widgetInitialized: boolean;
}

function ControlPanel({ widgetInitialized }: ControlPanelProps) {
  if (!widgetInitialized) {
    return null;
  }

  const handleShow = () => window.ChatWidget.show();
  const handleHide = () => window.ChatWidget.hide();
  const handleExpand = () => window.ChatWidget.expand();
  const handleCollapse = () => window.ChatWidget.collapse();
  const handleEnterFullscreen = () => window.ChatWidget.enterFullscreen();
  const handleExitFullscreen = () => window.ChatWidget.exitFullscreen();
  const handleToggleFullscreen = () => window.ChatWidget.toggleFullscreen();
  const handleSetThinking = (thinking: boolean) => window.ChatWidget.setThinking(thinking);
  const handleSendMessage = () =>
    window.ChatWidget.receiveMessage('This is a test message from the bot!');
  const handleSendMultiple = () =>
    window.ChatWidget.receiveMessages([
      'First message',
      'Second message',
      'Third message with more content',
    ]);
  const handleClearConversation = () => window.ChatWidget.clearConversation();
  const handleSetTitle = () => window.ChatWidget.setTitle('New Chat Title');
  const handleSetPosition = (pos: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left') =>
    window.ChatWidget.setPosition(pos);

  return (
    <div className="control-panel">
      <h3>Widget Controls</h3>

      <section className="control-section">
        <h4>Visibility</h4>
        <div className="button-group">
          <button onClick={handleShow}>Show</button>
          <button onClick={handleHide}>Hide</button>
          <button onClick={handleExpand}>Expand</button>
          <button onClick={handleCollapse}>Collapse</button>
        </div>
      </section>

      <section className="control-section">
        <h4>Fullscreen</h4>
        <div className="button-group">
          <button onClick={handleEnterFullscreen}>Enter Fullscreen</button>
          <button onClick={handleExitFullscreen}>Exit Fullscreen</button>
          <button onClick={handleToggleFullscreen}>Toggle Fullscreen</button>
        </div>
      </section>

      <section className="control-section">
        <h4>Thinking Indicator</h4>
        <div className="button-group">
          <button onClick={() => handleSetThinking(true)}>Enable Thinking</button>
          <button onClick={() => handleSetThinking(false)}>Disable Thinking</button>
        </div>
      </section>

      <section className="control-section">
        <h4>Messages</h4>
        <div className="button-group">
          <button onClick={handleSendMessage}>Send Single Message</button>
          <button onClick={handleSendMultiple}>Send Multiple Messages</button>
          <button onClick={handleClearConversation}>Clear Conversation</button>
        </div>
      </section>

      <section className="control-section">
        <h4>Configuration</h4>
        <div className="button-group">
          <button onClick={handleSetTitle}>Change Title</button>
          <button onClick={() => handleSetPosition('bottom-right')}>Bottom Right</button>
          <button onClick={() => handleSetPosition('bottom-left')}>Bottom Left</button>
          <button onClick={() => handleSetPosition('top-right')}>Top Right</button>
          <button onClick={() => handleSetPosition('top-left')}>Top Left</button>
        </div>
      </section>

      <section className="control-section">
        <h4>Themes</h4>
        <div className="button-group">
          <button onClick={() => window.ChatWidget?.setTheme({
            primaryColor: '#6f42c1',
            headerColor: '#6f42c1',
            userMessageColor: '#6f42c1'
          })}>Purple Theme</button>
          <button onClick={() => window.ChatWidget?.setTheme({
            primaryColor: '#28a745',
            headerColor: '#28a745',
            userMessageColor: '#28a745'
          })}>Green Theme</button>
          <button onClick={() => window.ChatWidget?.setTheme({
            primaryColor: '#dc3545',
            headerColor: '#dc3545',
            userMessageColor: '#dc3545'
          })}>Red Theme</button>
          <button onClick={() => window.ChatWidget?.setTheme({
            primaryColor: '#007bff',
            headerColor: '#007bff',
            userMessageColor: '#007bff',
            backgroundColor: '#ffffff',
            botMessageColor: '#ffffff',
            borderRadius: 12
          })}>Reset to Default</button>
          <button onClick={() => window.ChatWidget?.setTheme({
            borderRadius: 4
          })}>Square Corners Only</button>
          <button onClick={() => window.ChatWidget?.setTheme({
            primaryColor: '#ff6b6b',
            headerColor: '#4ecdc4',
            userMessageColor: '#ff6b6b',
            botMessageColor: '#ffe66d',
            backgroundColor: '#f7f7f7',
            fontFamily: 'Georgia, serif',
            borderRadius: 20
          })}>Fun Theme</button>
        </div>
      </section>
    </div>
  );
}

export default ControlPanel;
