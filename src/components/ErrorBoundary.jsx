import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="wrap" style={{ padding: 40 }}>
        <h1>Viji's Shop</h1>
        <p className="empty">Something went wrong loading the shop. Refresh the page.</p>
      </div>
    );
  }
}
