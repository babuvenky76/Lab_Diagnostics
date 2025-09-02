import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-container">
          <h1>Something went wrong</h1>
          <p>We're sorry — something's gone wrong. Please try to refresh the page.</p>
          <button
            className="metal-button"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
          >
            Refresh Page
          </button>
          <style jsx>{`
            .error-container {
              padding: 2rem;
              text-align: center;
              max-width: 600px;
              margin: 2rem auto;
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}
