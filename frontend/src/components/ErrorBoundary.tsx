import { Component, type ErrorInfo, type ReactNode } from 'react';
import { HttpErrorView } from '@/components/HttpErrorView';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary capturó un error:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <HttpErrorView
            statusCode={500}
            onRetry={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
          />
        )
      );
    }
    return this.props.children;
  }
}
