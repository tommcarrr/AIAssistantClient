import './MockBackend.css';

interface MockBackendProps {
  onBotResponse: (message: string) => void;
}

/**
 * Mock backend for testing chat widget functionality
 * Simulates bot responses, typing indicators, and various features
 */
function MockBackend({ onBotResponse }: MockBackendProps) {
  const responses = [
    'Hello! How can I help you today?',
    'That is an interesting question. Let me think about it.',
    'I understand. Could you provide more details?',
    'Thank you for your message!',
    'I am here to assist you with any questions.',
  ];

  const getRandomResponse = (): string => {
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const sendRandomResponse = (): void => {
    onBotResponse(getRandomResponse());
  };

  const sendTypingSequence = (): void => {
    if (!window.ChatWidget) return;

    window.ChatWidget.setThinking(true);
    setTimeout(() => {
      window.ChatWidget.setThinking(false);
      onBotResponse(getRandomResponse());
    }, 1500);
  };

  const sendMultipleResponses = (): void => {
    if (!window.ChatWidget) return;

    const messages = [
      'Here are several responses:',
      'First, let me address your question.',
      'Second, here is some additional information.',
      'Finally, let me know if you need more help!',
    ];
    window.ChatWidget.receiveMessages(messages);
  };

  const sendWithFollowUps = (): void => {
    if (!window.ChatWidget) return;

    const message = 'How can I assist you today?';
    const followUpPrompts = [
      { text: '📦 Track my order', message: 'I would like to track my order' },
      { text: '❓ Get help', message: 'I need help with something' },
      { text: '💬 Talk to support', message: 'I want to talk to a support agent' },
    ];
    window.ChatWidget.receiveMessage(message, followUpPrompts);
  };

  const sendMarkdownExample = (): void => {
    if (!window.ChatWidget) return;

    const message =
      'Here are some **formatting** examples:\\n\\n' +
      '- Use *italic* or _italic_ for emphasis\\n' +
      '- Use **bold** or __bold__ for strong emphasis\\n' +
      '- Use `code` for inline code\\n' +
      '- Create [links](https://example.com) like this\\n\\n' +
      'You can **combine** *formatting* with `code` and [links](https://github.com)!';
    onBotResponse(message);
  };

  const sendWithFootnotes = (): void => {
    if (!window.ChatWidget) return;

    const message =
      'The Earth orbits the Sun at an average distance of 93 million miles [1]. ' +
      'This orbital period takes approximately 365.25 days [2], which is why we have leap years. ' +
      'The Moon orbits Earth at an average distance of 238,855 miles [3].';

    const footnotes = [
      {
        text: 'NASA Solar System Exploration - Earth',
        value: 'https://solarsystem.nasa.gov/planets/earth/overview/',
      },
      {
        text: "Time and Date - Earth's Orbit Around the Sun",
        value: 'https://www.timeanddate.com/astronomy/earth-orbit-sun.html',
      },
      {
        text: 'NASA Moon Facts',
        value: 'https://moon.nasa.gov/about/facts/',
      },
    ];

    window.ChatWidget.receiveMessage(message, undefined, footnotes);
  };

  return (
    <div className="mock-backend">
      <h3>Mock Backend</h3>
      <p>Simulate bot responses to test the complete lifecycle:</p>
      <div className="button-group">
        <button onClick={sendRandomResponse}>Send Random Response</button>
        <button onClick={sendTypingSequence}>Send with Typing Indicator</button>
        <button onClick={sendMultipleResponses}>Send Multiple Messages</button>
        <button onClick={sendWithFollowUps} className="highlight">
          Send with Follow-up Prompts
        </button>
        <button onClick={sendMarkdownExample} className="highlight">
          Send Markdown Example
        </button>
        <button onClick={sendWithFootnotes} className="highlight">
          Send with Footnotes
        </button>
      </div>
    </div>
  );
}

export default MockBackend;
