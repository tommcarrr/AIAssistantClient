/// <reference types="react" />
/// <reference types="react-dom" />

import * as React from 'react';
import * as ReactDOM from 'react-dom';

interface AppState {
  message: string;
}

const App = React.createClass<{}, AppState>({
  getInitialState() {
    return {
      message: 'React 0.14.9 Frontend Initialized'
    };
  },
  
  render() {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h1>{this.state.message}</h1>
        <p>Webpack dev server running on port 8082</p>
      </div>
    );
  }
});

ReactDOM.render(
  <App />,
  document.getElementById('root')
);
