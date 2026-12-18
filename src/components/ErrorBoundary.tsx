import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="card max-w-md p-6 text-center">
          <img src="./brand/logo-mark.png" alt="" className="mx-auto mb-4 h-12 w-12 grayscale" />
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm muted">Please refresh the page. If it keeps happening, send this to the admin:</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-black/5 p-3 text-left text-xs dark:bg-white/5">{this.state.error.message}</pre>
          <button className="btn-primary mt-4" onClick={() => location.reload()}>Refresh</button>
        </div>
      </div>
    );
  }
}
