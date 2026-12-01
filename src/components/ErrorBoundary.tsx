import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl text-center text-white my-4">
          <p className="text-sm font-semibold text-amber-400">Judicial Visualizer Notice</p>
          <p className="text-xs text-slate-400 mt-1">
            Visual stage encountered an issue. Reload or proceed to Dashboard.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
