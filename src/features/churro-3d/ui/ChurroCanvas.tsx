import { useEffect, useRef, useState } from 'preact/hooks';
import type {
  ChurroChispitas,
  ChurroTopping,
  IChurroSceneController,
} from '../../../contracts/churro-3d.contract';
import { appStore } from '../../../shared/app-store';
import { buildChurroVariant } from '../../../shared/domain/churros';
import { prefersReducedMotion } from '../../../shared/motion/motionPrefs';
import {
  CHURRO_FALLBACK_POSTER,
  DEFAULT_CHURRO_CONFIG,
  getToppingOption,
} from '../data/toppingsConfig';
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
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 2;
  return prefersReducedMotion() || lowCores;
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
  const addedTimerRef = useRef<number | null>(null);
  const [topping, setTopping] = useState<ChurroTopping>(initialTopping);
  const [chispitas, setChispitas] = useState<ChurroChispitas>(initialChispitas);
  const [isReady, setIsReady] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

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
      controller.setScrollProgress(window.scrollY / Math.max(window.innerHeight * 0.9, 320));
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
      if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
      controller.dispose();
      controllerRef.current = null;
      setIsReady(false);
    };
  }, [autoRotate, scrollIntensity]);

  const handleSelectTopping = (next: ChurroTopping) => {
    const nextChispitas: ChurroChispitas = next === 'azucar-flor' ? 'sin-chispitas' : chispitas;
    setTopping(next);
    setChispitas(nextChispitas);
    controllerRef.current?.setTopping(next);
    controllerRef.current?.setChispitas(nextChispitas);
    appStore.setChurroPreview(next, nextChispitas);
  };

  const handleSelectChispitas = (next: ChurroChispitas) => {
    setChispitas(next);
    controllerRef.current?.setChispitas(next);
    appStore.setChurroPreview(topping, next);
  };

  const handleAddCurrent = () => {
    const opt = getToppingOption(topping);
    const variant = buildChurroVariant(opt.productoId, opt.nombrePedido, opt.permiteChispitas, chispitas);
    appStore.addItem({ productoId: variant.id, nombre: variant.nombre, precioUnitario: opt.precio, cantidad: 1 });
    setJustAdded(true);
    if (addedTimerRef.current !== null) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div class={`relative flex h-full min-h-[270px] w-full flex-col items-center justify-between overflow-hidden rounded-[var(--surface-radius)] sm:min-h-[360px] ${className}`}>
      <div
        ref={stageRef}
        aria-label="Modelo 3D interactivo de churro estriado, arrastra para girar"
        class="relative h-[220px] w-full cursor-grab active:cursor-grabbing sm:h-[300px]"
      >
        <img
          src={posterSrc}
          alt="Churro español dorado de El Rey de los Churros"
          width="1280"
          height="720"
          loading="eager"
          decoding="async"
          class={`pointer-events-none absolute inset-0 h-full w-full rounded-[var(--surface-radius)] object-cover transition-opacity duration-500 ${
            isReady && !isFallback ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {isFallback && (
          <span class="absolute top-3 right-3 rounded-full border-2 border-border-strong bg-primary px-2.5 py-1 text-xs font-bold text-ink">
            Vista ligera
          </span>
        )}
      </div>

      <ChurroControls
        topping={topping}
        chispitas={chispitas}
        justAdded={justAdded}
        onSelectTopping={handleSelectTopping}
        onSelectChispitas={handleSelectChispitas}
        onAddCurrent={handleAddCurrent}
      />
    </div>
  );
}
