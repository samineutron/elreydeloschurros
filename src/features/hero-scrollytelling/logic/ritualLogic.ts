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
    label: 'Español · Azúcar flor',
    sensoryNote: 'Espolvoreado tibio con azúcar flor',
    linkedStep: '02',
  },
  manjar: {
    topping: 'manjar',
    label: 'Relleno Manjar',
    sensoryNote: 'Churro grande relleno sólo con manjar',
    linkedStep: '03',
  },
  nutella: {
    topping: 'nutella',
    label: 'Relleno Nutella',
    sensoryNote: 'Churro grande relleno con Nutella',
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
  chispitas: ChurroChispitas = 'ninguna'
): ToppingPresentation {
  const base = TOPPING_MAP[topping] ?? TOPPING_MAP['azucar-flor'];
  if (topping === 'azucar-flor' || chispitas === 'ninguna') return base;
  const extra = chispitas === 'colores' ? 'Chispitas de colores' : 'Chispitas de chocolate';
  return {
    ...base,
    label: `${base.label} + ${extra}`,
    sensoryNote: `${base.sensoryNote} con ${extra.toLowerCase()}`,
  };
}

export function formatStepLabel(step: string, total: number): string {
  const cleanStep = step.trim() || '01';
  const paddedTotal = String(Math.max(1, total)).padStart(2, '0');
  return `${cleanStep} / ${paddedTotal}`;
}
