import { Component, type ReactNode } from 'react';

/** Last line of defence: a crash shows a way out instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto max-w-md px-4 py-24 text-center">
        <img src="/brand/osbront-mark.png" alt="" width={56} height={56} className="mx-auto" />
        <h1 className="mt-6 font-display text-2xl font-extrabold">Something went wrong on this page</h1>
        <p className="mt-3 text-ink/72">Reload to try again. Your account and orders are safe.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-8 rounded-full bg-rx px-6 py-3 font-semibold text-white"
        >
          Reload the page
        </button>
      </div>
    );
  }
}
