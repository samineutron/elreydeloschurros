import type { ChurroTopping } from '../../../contracts/churro-3d.contract';
import type { RitualChapterDTO } from '../../../contracts/hero-scrollytelling.contract';

export interface ToppingPresentation {
  topping: ChurroTopping;
  label: string;
  sensoryNote: string;
  linkedStep: string;
}

const TOPPING_MAP: Record<ChurroTopping, ToppingPresentation> = {
  'azucar-canela': {
    topping: 'azucar-canela',
    label: 'Azúcar y Canela',
    sensoryNote: 'Lluvia fina sobre masa tibia',
    linkedStep: '02',
  },
  manjar: {
    topping: 'manjar',
    label: 'Manjar Chileno',
    sensoryNote: 'Relleno repostero cremoso',
    linkedStep: '03',
  },
  chocolate: {
    topping: 'chocolate',
    label: 'Chocolate Tibio',
    sensoryNote: 'Baño brillante de cacao',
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

export function getToppingPresentation(topping: ChurroTopping): ToppingPresentation {
  return TOPPING_MAP[topping] ?? TOPPING_MAP['azucar-canela'];
}

export function formatStepLabel(step: string, total: number): string {
  const cleanStep = step.trim() || '01';
  const paddedTotal = String(Math.max(1, total)).padStart(2, '0');
  return `${cleanStep} / ${paddedTotal}`;
}
