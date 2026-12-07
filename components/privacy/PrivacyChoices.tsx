'use client';

import { useEffect, useRef } from 'react';

export type PrivacyDecision = 'denied' | 'granted';

export interface PrivacyChoicesProps {
  open: boolean;
  decision: PrivacyDecision;
  gpc: boolean;
  saving: boolean;
  error: string | null;
  onAllow(): void;
  onReject(): void;
  onOpen(): void;
  onClose(): void;
}

/**
 * A deliberately non-modal privacy panel: it never covers the page with a
 * scrim, steals focus, or blocks quote and estimator workflows.
 */
export function PrivacyChoices({
  open,
  decision,
  gpc,
  saving,
  error,
  onAllow,
  onReject,
  onOpen,
  onClose,
}: PrivacyChoicesProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(open);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (wasOpen.current && !open) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <aside
      className="fixed bottom-4 right-4 z-[70] w-[calc(100%-2rem)] max-w-[22rem] font-sans text-foreground sm:bottom-6 sm:right-6"
      aria-label="Privacy choices"
    >
      {open ? (
        <section
          className="rounded-sm border border-border bg-card p-4 shadow-xl sm:p-5"
          role="dialog"
          aria-modal="false"
          aria-labelledby="privacy-choices-title"
          aria-describedby="privacy-choices-description"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="mb-1 text-[0.68rem] uppercase tracking-[0.18em] text-accent">
                Your privacy
              </p>
              <h2 id="privacy-choices-title" className="text-xl leading-tight text-[hsl(var(--heading))]">
                Choose optional measurement
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="tap-target -mr-2 -mt-2 inline-flex shrink-0 items-center justify-center rounded-sm px-3 text-sm text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Close privacy choices"
            >
              <span aria-hidden="true" className="text-xl leading-none">×</span>
            </button>
          </div>

          <p id="privacy-choices-description" className="mt-3 text-sm leading-relaxed text-foreground/90">
            Optional Google and Meta measurement uses page, browser, and ad-click signals. It is not needed to get an estimate or send a project request. Events sent by this site do not include your name, contact details, address, or project notes.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            The embedded estimator is hosted by P5 Home Co. Its own tracking must also honor your choice.
          </p>

          {gpc ? (
            <p className="mt-3 border-l-2 border-accent pl-3 text-sm leading-relaxed text-foreground/90">
              Global Privacy Control is enabled in your browser, so optional tracking stays off.
            </p>
          ) : null}

          <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
            Current choice: {decision === 'granted' ? 'optional measurement allowed' : 'optional measurement off'}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onReject}
              disabled={saving}
              className="tap-target rounded-sm border border-border px-3 py-2 text-sm text-foreground transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
            >
              Keep off
            </button>
            <button
              type="button"
              onClick={onAllow}
              disabled={saving || gpc}
              className="tap-target rounded-sm bg-primary px-3 py-2 text-sm text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              aria-describedby={gpc ? 'privacy-gpc-note' : undefined}
            >
              Allow optional
            </button>
          </div>
          {gpc ? <span id="privacy-gpc-note" className="sr-only">Unavailable while Global Privacy Control is enabled.</span> : null}

          <div className="mt-3 min-h-5 text-sm" aria-live="polite" aria-atomic="true">
            {saving ? <p role="status" className="text-muted-foreground">Saving your choice…</p> : null}
          </div>
          {error ? (
            <p className="mt-1 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </section>
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        onClick={open ? onClose : onOpen}
        className="tap-target mt-2 rounded-sm border border-border bg-card px-4 py-2.5 text-sm text-foreground shadow-md transition-colors hover:bg-card/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        Privacy choices
      </button>
    </aside>
  );
}

export default PrivacyChoices;
