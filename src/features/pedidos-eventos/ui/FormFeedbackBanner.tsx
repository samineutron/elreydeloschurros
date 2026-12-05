import type { RefObject } from 'preact';
import { AlertTriangle, CheckCircle2, ExternalLink } from 'lucide-preact';

interface Props {
  errors: string[];
  successUrl: string | null;
  successMessage: string;
  errorRef?: RefObject<HTMLDivElement>;
}

export default function FormFeedbackBanner({
  errors,
  successUrl,
  successMessage,
  errorRef,
}: Props) {
  return (
    <>
      {errors.length > 0 && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          class="space-y-1.5 rounded-[var(--control-radius)] border-2 border-[var(--feedback-error-border)] bg-[var(--feedback-error-bg)] p-3 text-xs font-bold text-[var(--feedback-error-ink)]"
        >
          {errors.map((err) => (
            <p key={err} class="flex items-start gap-1.5">
              <AlertTriangle size={14} class="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{err}</span>
            </p>
          ))}
        </div>
      )}

      {successUrl && (
        <div
          role="status"
          aria-live="polite"
          class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--control-radius)] border-2 border-[var(--feedback-ok-border)] bg-[var(--feedback-ok-bg)] p-3 text-xs text-[var(--feedback-ok-ink)]"
        >
          <span class="inline-flex items-center gap-1.5 font-bold">
            <CheckCircle2 size={16} aria-hidden="true" />
            {successMessage}
          </span>
          <a
            href={successUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[44px] items-center gap-1 font-mono text-xs font-bold text-[var(--feedback-ok-ink)] underline"
          >
            Abrir WhatsApp
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  );
}
