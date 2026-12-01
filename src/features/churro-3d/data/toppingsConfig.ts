import type {
  ChurroChispitas,
  ChurroSceneConfig,
  ChurroTopping,
} from '../../../contracts/churro-3d.contract';

export interface ToppingOption {
  id: ChurroTopping;
  label: string;
  shortLabel: string;
  badge: string;
}

export interface ChispitasOption {
  id: ChurroChispitas;
  label: string;
  shortLabel: string;
}

export const CHURRO_TOPPINGS: readonly ToppingOption[] = [
  {
    id: 'azucar-flor',
    label: 'Español · Azúcar Flor',
    shortLabel: 'Azúcar Flor',
    badge: 'Español',
  },
  {
    id: 'manjar',
    label: 'Relleno Manjar',
    shortLabel: 'Manjar',
    badge: 'Grande',
  },
  {
    id: 'nutella',
    label: 'Relleno Nutella',
    shortLabel: 'Nutella',
    badge: 'Grande',
  },
] as const;

export const CHURRO_CHISPITAS: readonly ChispitasOption[] = [
  { id: 'ninguna', label: 'Sin chispitas', shortLabel: 'Sin' },
  { id: 'colores', label: 'Chispitas de colores', shortLabel: 'Colores' },
  { id: 'chocolate', label: 'Chispitas de chocolate', shortLabel: 'Choco' },
] as const;

export const DEFAULT_CHURRO_CONFIG: ChurroSceneConfig = {
  initialTopping: 'azucar-flor',
  initialChispitas: 'ninguna',
  autoRotate: true,
  scrollIntensity: 1.4,
};

export const CHURRO_FALLBACK_POSTER = '/posters/hero-churros.webp';
