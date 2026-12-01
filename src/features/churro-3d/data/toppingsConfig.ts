import type { ChurroSceneConfig, ChurroTopping } from '../../../contracts/churro-3d.contract';

export interface ToppingOption {
  id: ChurroTopping;
  label: string;
  shortLabel: string;
  badge: string;
}

export const CHURRO_TOPPINGS: readonly ToppingOption[] = [
  {
    id: 'azucar-canela',
    label: 'Azúcar y Canela',
    shortLabel: 'Azúcar',
    badge: 'Clásico',
  },
  {
    id: 'manjar',
    label: 'Manjar Chileno',
    shortLabel: 'Manjar',
    badge: 'Favorito',
  },
  {
    id: 'chocolate',
    label: 'Chocolate Tibio',
    shortLabel: 'Choco',
    badge: 'Intenso',
  },
] as const;

export const DEFAULT_CHURRO_CONFIG: ChurroSceneConfig = {
  initialTopping: 'azucar-canela',
  autoRotate: true,
  scrollIntensity: 1.4,
};

export const CHURRO_FALLBACK_POSTER = '/posters/hero-churros.webp';
