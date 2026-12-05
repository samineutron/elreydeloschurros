import type {
  ChurroChispitas,
  ChurroSceneConfig,
  ChurroTopping,
} from '../../../contracts/churro-3d.contract';
import type { ChispitasOption } from '../../../contracts/domain.contract';
import { CHISPITAS_OPTIONS } from '../../../shared/domain/churros';

export type ChispitasOptionItem = ChispitasOption;

export interface ToppingOption {
  id: ChurroTopping;
  label: string;
  shortLabel: string;
  badge: string;
  productoId: string;
  nombrePedido: string;
  precio: number;
  permiteChispitas: boolean;
}

export const CHURRO_TOPPINGS: readonly ToppingOption[] = [
  {
    id: 'azucar-flor',
    label: 'Español · Azúcar Flor',
    shortLabel: 'Azúcar Flor',
    badge: 'Español',
    productoId: 'espanoles-media-docena',
    nombrePedido: 'Españoles 1/2 docena (6un)',
    precio: 3000,
    permiteChispitas: false,
  },
  {
    id: 'manjar',
    label: 'Relleno Manjar',
    shortLabel: 'Manjar',
    badge: 'Grande',
    productoId: 'relleno-manjar',
    nombrePedido: 'Relleno Manjar',
    precio: 2000,
    permiteChispitas: true,
  },
  {
    id: 'nutella',
    label: 'Relleno Nutella',
    shortLabel: 'Nutella',
    badge: 'Grande',
    productoId: 'relleno-nutella',
    nombrePedido: 'Relleno Nutella',
    precio: 2500,
    permiteChispitas: true,
  },
] as const;

export const CHURRO_CHISPITAS: readonly ChispitasOption[] = CHISPITAS_OPTIONS;

export const DEFAULT_CHURRO_CONFIG: ChurroSceneConfig = {
  initialTopping: 'azucar-flor',
  initialChispitas: 'sin-chispitas',
  autoRotate: true,
  scrollIntensity: 1.4,
};

export const CHURRO_FALLBACK_POSTER = '/posters/hero-churros.webp';

export function getToppingOption(topping: ChurroTopping): ToppingOption {
  return CHURRO_TOPPINGS.find((item) => item.id === topping) ?? CHURRO_TOPPINGS[0];
}
