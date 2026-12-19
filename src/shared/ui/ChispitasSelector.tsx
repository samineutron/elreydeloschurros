import { Ban, Cookie, Sparkles } from 'lucide-preact';
import type { ChispitasOptionId } from '../../contracts/domain.contract';
import { CHISPITAS_OPTIONS } from '../domain/churros';

interface Props {
  value: ChispitasOptionId;
  onChange: (next: ChispitasOptionId) => void;
  ariaLabel: string;
  layout?: 'inline' | 'stacked';
  label?: string;
}

function renderOptionIcon(id: ChispitasOptionId) {
  if (id === 'sin-chispitas') return <Ban size={13} aria-hidden="true" />;
  if (id === 'colores') return <Sparkles size={13} aria-hidden="true" />;
  return <Cookie size={13} aria-hidden="true" />;
}

export default function ChispitasSelector({
  value,
  onChange,
  ariaLabel,
  layout = 'inline',
  label = 'Chispitas gratis:',
}: Props) {
  const buttons = CHISPITAS_OPTIONS.map((opt) => {
    const active = value === opt.id;
    return (
      <button
        key={opt.id}
        type="button"
        aria-pressed={active}
        aria-label={opt.label}
        onClick={() => onChange(opt.id)}
        class={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--control-radius)] border-2 px-2.5 py-1 text-xs font-bold transition-colors ${
          active
            ? 'border-border-strong bg-accent text-on-accent'
            : 'border-border-strong bg-surface-alt text-ink hover:bg-accent-secondary hover:text-on-secondary'
        }`}
      >
        {renderOptionIcon(opt.id)}
        <span>{opt.shortLabel}</span>
      </button>
    );
  });

  if (layout === 'stacked') {
    return (
      <div role="group" aria-label={ariaLabel} class="space-y-1.5">
        <p class="text-xs font-bold text-ink/85">{label}</p>
        <div class="flex flex-wrap gap-2">{buttons}</div>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      class="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[var(--surface-radius)] border-2 border-border-strong bg-primary px-2.5 py-1.5"
    >
      <span class="px-1 text-xs font-bold text-ink/85">{label}</span>
      {buttons}
    </div>
  );
}
