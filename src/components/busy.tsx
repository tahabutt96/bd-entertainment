import { useCallback, useRef, useState, type ButtonHTMLAttributes } from "react";

/**
 * One lock per screen for actions that save or delete. While an action runs,
 * every other run is ignored (double clicks, or a second button on the page),
 * so the same change can never be sent twice. `busy` names the running action
 * so its button can show a spinner.
 */
export function useBusy() {
  const lock = useRef(false);
  const [busy, setBusy] = useState<string | null>(null);
  const run = useCallback(async <T,>(key: string, fn: () => Promise<T>): Promise<T | undefined> => {
    if (lock.current) return undefined;
    lock.current = true;
    setBusy(key);
    try {
      return await fn();
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }, []);
  return { busy, run };
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <span data-spinner aria-hidden className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

type BusyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { busy: boolean };

/** A button that locks and shows a spinner while its action runs. */
export function BusyButton({ busy, disabled, children, className = "", ...rest }: BusyButtonProps) {
  return (
    <button {...rest} className={`${className} disabled:cursor-not-allowed disabled:opacity-60`} disabled={disabled || busy} aria-busy={busy}>
      {busy && <Spinner />}
      {children}
    </button>
  );
}
