import { Component, type ErrorInfo, type ReactNode } from 'react';

const RELOAD_FLAG = 'dg:chunk-reload-at';

/** True for errors thrown when a lazily-loaded JS chunk no longer exists (typically right after a deploy). */
export function isChunkLoadError(error: unknown): boolean {
  const msg = String((error as Error)?.message ?? error);
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk [\w-]+ failed|Unable to preload CSS/i.test(msg);
}

interface Props {
  children: ReactNode;
  /** Short label shown in the fallback, e.g. "Studio CMS" */
  area?: string;
}

interface State {
  error: Error | null;
}

/**
 * Catches render errors so a single failure never leaves a blank page.
 * If the error is a stale-chunk error after a new deploy, it reloads once to
 * fetch the new index.html (guarded so it can never reload in a loop).
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    if (isChunkLoadError(error)) {
      let last = 0;
      try {
        last = Number(sessionStorage.getItem(RELOAD_FLAG) ?? 0);
        sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));
      } catch {
        /* storage unavailable — fall through to the manual reload button */
        return;
      }
      if (Date.now() - last > 30_000) window.location.reload();
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const stale = isChunkLoadError(error);
    return (
      <div className="grid min-h-[60vh] place-items-center px-4 py-20">
        <div className="max-w-md text-center">
          <p className="eyebrow">{this.props.area ?? 'Drawable Group'}</p>
          <h1 className="display mt-3 text-3xl">{stale ? 'A newer version is available.' : 'Something went wrong.'}</h1>
          <p className="mt-3 text-sm text-muted">
            {stale ? 'The site was updated while this page was open. Reload to continue.' : 'This part of the page failed to load. Reloading usually fixes it.'}
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <button className="btn-primary btn-sm" onClick={() => window.location.reload()}>
              Reload
            </button>
            <a className="btn-outline btn-sm" href="/">
              Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
