import { useEffect, useState } from 'preact/hooks';
import { Sparkles } from 'lucide-preact';
import type { ChurroTopping } from '../../../contracts/churro-3d.contract';
import { eventBus } from '../../../shared/event-bus';
import { getToppingPresentation } from '../logic/ritualLogic';

interface Props {
  initialTopping?: ChurroTopping;
}

export default function ToppingStatusBadge({ initialTopping = 'azucar-canela' }: Props) {
  const [topping, setTopping] = useState<ChurroTopping>(initialTopping);

  useEffect(() => {
    const unsubscribe = eventBus.on('churro3d:toppingChanged', (payload) => {
      setTopping(payload.topping);
    });
    return unsubscribe;
  }, []);

  const meta = getToppingPresentation(topping);

  return (
    <div
      role="status"
      aria-live="polite"
      class="inline-flex flex-wrap items-center gap-2 rounded-[var(--control-radius)] border-2 border-border-strong bg-surface-alt px-3 py-1.5 text-xs text-ink shadow-[2px_2px_0px_var(--shadow-hard)]"
    >
      <span class="inline-flex items-center gap-1 font-mono font-bold uppercase text-ink">
        <Sparkles size={14} aria-hidden="true" />
        En escena: {meta.label}
      </span>
      <span class="hidden opacity-80 sm:inline">· {meta.sensoryNote}</span>
    </div>
  );
}
