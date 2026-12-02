import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  ChurroChispitas,
  ChurroTopping,
  IChurroSceneController,
} from '../../../contracts/churro-3d.contract';
import { eventBus } from '../../../shared/event-bus';
import { CHURRO_FALLBACK_POSTER, DEFAULT_CHURRO_CONFIG } from '../data/toppingsConfig';
import { createChurroSceneController } from '../logic/churroSceneController';
import ChurroControls from './ChurroControls';

export interface ChurroCanvasProps {
  initialTopping?: ChurroTopping;
  initialChispitas?: ChurroChispitas;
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
  initialChispitas = DEFAULT_CHURRO_CONFIG.initialChispitas,
  autoRotate = DEFAULT_CHURRO_CONFIG.autoRotate,
  scrollIntensity = DEFAULT_CHURRO_CONFIG.scrollIntensity,
  posterSrc = CHURRO_FALLBACK_POSTER,
  className = '',
}: ChurroCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<IChurroSceneController | null>(null);
  const [topping, setTopping] = useState<ChurroTopping>(initialTopping);
  const [chispitas, setChispitas] = useState<ChurroChispitas>(initialChispitas);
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
      initialChispitas,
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
    const nextChispitas: ChurroChispitas = nextTopping === 'azucar-flor' ? 'ninguna' : chispitas;
    setTopping(nextTopping);
    if (nextTopping === 'azucar-flor') setChispitas('ninguna');
    controllerRef.current?.setTopping(nextTopping);
    controllerRef.current?.setChispitas(nextChispitas);
    eventBus.emit('churro3d:toppingChanged', { topping: nextTopping, chispitas: nextChispitas });
  };

  const handleSelectChispitas = (nextChispitas: ChurroChispitas) => {
    setChispitas(nextChispitas);
    controllerRef.current?.setChispitas(nextChispitas);
    eventBus.emit('churro3d:toppingChanged', { topping, chispitas: nextChispitas });
  };

  return (
    <div
      class={`relative flex h-full min-h-[250px] w-full flex-col items-center justify-between overflow-hidden rounded-[var(--surface-radius)] sm:min-h-[320px] ${className}`}
    >
      <div
        ref={stageRef}
        aria-label="Modelo 3D interactivo de churro estriado, arrastra para girar"
        class="relative h-[205px] w-full cursor-grab active:cursor-grabbing sm:h-[320px]"
      >
        <img
          src={posterSrc}
          alt="Churro español dorado de El Rey de los Churros"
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

      <ChurroControls
        topping={topping}
        chispitas={chispitas}
        onSelectTopping={handleSelectTopping}
        onSelectChispitas={handleSelectChispitas}
      />
    </div>
  );
}
