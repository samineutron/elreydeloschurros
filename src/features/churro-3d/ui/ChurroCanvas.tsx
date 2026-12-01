import { useEffect, useRef, useState } from 'preact/hooks';
import { Sparkles } from 'lucide-preact';
import type { ChurroTopping, IChurroSceneController } from '../../../contracts/churro-3d.contract';
import { eventBus } from '../../../shared/event-bus';
import { CHURRO_FALLBACK_POSTER, CHURRO_TOPPINGS, DEFAULT_CHURRO_CONFIG } from '../data/toppingsConfig';
import { createChurroSceneController } from '../logic/churroSceneController';

export interface ChurroCanvasProps {
  initialTopping?: ChurroTopping;
  autoRotate?: boolean;
  scrollIntensity?: number;
  posterSrc?: string;
  className?: string;
}

function shouldUseStaticFallback(): boolean {
  if (typeof window === 'undefined') return true;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 2;
  return reducedMotion || lowCores;
}

export default function ChurroCanvas({
  initialTopping = DEFAULT_CHURRO_CONFIG.initialTopping,
  autoRotate = DEFAULT_CHURRO_CONFIG.autoRotate,
  scrollIntensity = DEFAULT_CHURRO_CONFIG.scrollIntensity,
  posterSrc = CHURRO_FALLBACK_POSTER,
  className = '',
}: ChurroCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<IChurroSceneController | null>(null);
  const [topping, setTopping] = useState<ChurroTopping>(initialTopping);
  const [isReady, setIsReady] = useState(false);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    setTopping(initialTopping);
    controllerRef.current?.setTopping(initialTopping);
  }, [initialTopping]);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    if (shouldUseStaticFallback()) {
      setIsFallback(true);
      return;
    }

    const controller = createChurroSceneController(container, {
      initialTopping,
      autoRotate,
      scrollIntensity,
    });

    if (!controller) {
      setIsFallback(true);
      return;
    }

    controllerRef.current = controller;
    setIsReady(true);

    const syncScroll = () => {
      const maxRange = Math.max(window.innerHeight * 0.9, 320);
      controller.setScrollProgress(window.scrollY / maxRange);
    };

    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', syncScroll);
      controller.dispose();
      controllerRef.current = null;
      setIsReady(false);
    };
  }, [autoRotate, scrollIntensity]);

  const handleSelectTopping = (nextTopping: ChurroTopping) => {
    setTopping(nextTopping);
    controllerRef.current?.setTopping(nextTopping);
    eventBus.emit('churro3d:toppingChanged', { topping: nextTopping });
  };

  return (
    <div
      class={`relative flex h-full min-h-[320px] w-full flex-col items-center justify-between overflow-hidden rounded-[var(--surface-radius)] ${className}`}
    >
      <div
        ref={stageRef}
        aria-label="Modelo 3D interactivo de churro estriado, arrastra para girar"
        class="relative h-[280px] w-full cursor-grab active:cursor-grabbing sm:h-[340px]"
      >
        <img
          src={posterSrc}
          alt="Churro estriado dorado de El Rey de los Churros"
          loading="eager"
          decoding="async"
          class={`pointer-events-none absolute inset-0 h-full w-full rounded-[var(--surface-radius)] object-cover transition-opacity duration-500 ${
            isReady && !isFallback ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {isFallback && (
          <span class="absolute top-3 right-3 rounded-full border-2 border-border-strong bg-surface-alt px-2.5 py-1 font-mono text-[11px] font-bold text-ink">
            Vista ligera
          </span>
        )}
      </div>

      <div
        role="group"
        aria-label="Seleccionar cobertura del churro"
        class="z-10 mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-[var(--surface-radius)] border-[var(--border-width)] border-border-strong bg-surface p-1.5 shadow-[var(--shadow-offset)_var(--shadow-hard)]"
      >
        <span class="hidden items-center gap-1 px-2 font-mono text-xs font-bold text-ink sm:inline-flex">
          <Sparkles size={14} aria-hidden="true" />
          Topping
        </span>
        {CHURRO_TOPPINGS.map((item) => {
          const active = topping === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTopping(item.id)}
              aria-pressed={active}
              class={`min-h-[44px] min-w-[44px] cursor-pointer rounded-[var(--control-radius)] border-2 px-3 py-1.5 font-display text-xs font-extrabold transition-transform duration-150 ${
                active
                  ? 'border-border-strong bg-accent text-on-accent'
                  : 'border-transparent bg-surface-alt text-ink hover:border-border-strong hover:bg-accent-secondary'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
