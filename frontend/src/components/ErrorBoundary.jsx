import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("StockFlow interface error", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="auth-loading" role="alert">
          <h2>Something went wrong</h2>
          <p>StockFlow could not display this screen. Reload the application to try again.</p>
          <button type="button" onClick={this.handleReset}>Reload application</button>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
