import { Component, type ErrorInfo, type ReactNode } from 'react';
type State = { error: Error | null };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) console.error('Inkwell UI error', error, info.componentStack);
  }

  private retry = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    if (this.state.error) {
      return (
        <main className="auth-shell">
          <h1 className="page-title">Something went wrong.</h1>
          <p className="auth-intro">The page hit an unexpected problem. Your saved writing remains safe.</p>
          <button className="primary-button" onClick={this.retry}>Try again</button>
        </main>
      );
    }
    return this.props.children;
  }
}
