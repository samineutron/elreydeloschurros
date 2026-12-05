import type { ChurroChispitas, ChurroTopping } from '../../../contracts/churro-3d.contract';
import type { RitualChapterDTO } from '../../../contracts/hero-scrollytelling.contract';

export interface ToppingPresentation {
  topping: ChurroTopping;
  label: string;
  sensoryNote: string;
  linkedStep: string;
}

const TOPPING_MAP: Record<ChurroTopping, ToppingPresentation> = {
  'azucar-flor': {
    topping: 'azucar-flor',
    label: 'Español con azúcar flor',
    sensoryNote: 'Espolvoreado tibio recién salido del aceite',
    linkedStep: '02',
  },
  manjar: {
    topping: 'manjar',
    label: 'Relleno Manjar',
    sensoryNote: 'Churro grande relleno con manjar chileno',
    linkedStep: '03',
  },
  nutella: {
    topping: 'nutella',
    label: 'Relleno Nutella',
    sensoryNote: 'Churro grande relleno con Nutella cremosa',
    linkedStep: '03',
  },
};

export function hasChapterVideo(chapter: RitualChapterDTO): boolean {
  return chapter.videoWebm.trim().length > 0 || chapter.videoMp4.trim().length > 0;
}

export function getChapterBentoSpan(index: number, total: number): string {
  if (total === 3 && index === 0) return 'lg:col-span-7';
  if (total === 3 && index === 1) return 'lg:col-span-5';
  if (total === 3 && index === 2) return 'lg:col-span-12';
  return 'lg:col-span-4';
}

export function isPanoramicChapter(index: number, total: number): boolean {
  return total === 3 && index === 2;
}

export function getToppingPresentation(
  topping: ChurroTopping,
  chispitas: ChurroChispitas = 'sin-chispitas'
): ToppingPresentation {
  const base = TOPPING_MAP[topping] ?? TOPPING_MAP['azucar-flor'];
  if (topping === 'azucar-flor' || chispitas === 'sin-chispitas') return base;
  const extra = chispitas === 'colores' ? 'chispitas de colores' : 'chispitas de chocolate';
  return {
    ...base,
    label: `${base.label} con ${extra}`,
    sensoryNote: `${base.sensoryNote} y ${extra}`,
  };
}

export function formatStepLabel(step: string, total: number): string {
  const cleanStep = step.trim() || '01';
  const paddedTotal = String(Math.max(1, total)).padStart(2, '0');
  return `${cleanStep} / ${paddedTotal}`;
}
