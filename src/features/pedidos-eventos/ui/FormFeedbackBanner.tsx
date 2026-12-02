import { AlertTriangle, CheckCircle2, ExternalLink } from 'lucide-preact';

interface Props {
  errors: string[];
  successUrl: string | null;
  successMessage: string;
}

export default function FormFeedbackBanner({
  errors,
  successUrl,
  successMessage,
}: Props) {
  return (
    <>
      {errors.length > 0 && (
        <div
          role="alert"
          class="space-y-1 rounded-[var(--control-radius)] border-2 border-border-strong bg-accent-secondary/35 p-3 text-xs font-bold text-ink"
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
          class="flex flex-wrap items-center justify-between gap-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-primary p-3 text-xs text-ink"
        >
          <span class="inline-flex items-center gap-1.5 font-semibold">
            <CheckCircle2 size={15} class="text-accent" aria-hidden="true" />
            {successMessage}
          </span>
          <a
            href={successUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[36px] items-center gap-1 font-mono font-bold text-accent underline"
          >
            Abrir WhatsApp
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  );
}
