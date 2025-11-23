import * as React from 'react';

interface AppState {
  message: string;
  widgetLoaded: boolean;
}

const App = React.createClass<Record<string, never>, AppState>({
  getInitialState() {
    return {
      message: 'iComply POC - React Frontend',
      widgetLoaded: false,
    };
  },

  componentDidMount() {
    // Check if chat widget is loaded
    if (typeof window !== 'undefined' && (window as Window & { ChatWidget?: unknown }).ChatWidget) {
      this.setState({ widgetLoaded: true });
      console.log('Chat widget loaded successfully');
    } else {
      console.warn('Chat widget not loaded yet');
    }
  },

  render() {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px' }}>
        <h1 style={{ color: '#333', marginBottom: '10px' }}>{this.state.message}</h1>
        <div
          style={{
            padding: '15px',
            backgroundColor: '#f5f5f5',
            borderRadius: '5px',
            marginBottom: '20px',
          }}
        >
          <h2 style={{ fontSize: '18px', marginTop: '0' }}>Status</h2>
          <p>
            <strong>Dev Server:</strong> http://localhost:8082 ✅
          </p>
          <p>
            <strong>Widget Status:</strong>{' '}
            {this.state.widgetLoaded ? '✅ Loaded' : '⏳ Loading...'}
          </p>
          <p>
            <strong>Django Backend:</strong> http://localhost:8001 (expected)
          </p>
          <p>
            <strong>.NET API:</strong> http://localhost:8003 (expected)
          </p>
        </div>

        <div
          style={{
            padding: '15px',
            backgroundColor: '#e3f2fd',
            borderRadius: '5px',
            borderLeft: '4px solid #2196f3',
          }}
        >
          <h2 style={{ fontSize: '18px', marginTop: '0' }}>About</h2>
          <p>
            This is the iComply POC frontend using React 0.14.9 to match the production environment.
            The chat widget should load from http://localhost:8080 and communicate with the Django
            backend which proxies requests to the .NET ChatBotAPI.
          </p>
        </div>
      </div>
    );
  },
});

export default App;
