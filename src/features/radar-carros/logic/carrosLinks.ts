import type { CarroDTO, EstadoCarro } from '../../../contracts/radar-carros.contract';

export interface EstadoMeta {
  label: string;
  shortLabel: string;
  helperPrefix: string;
  dotVar: string;
  isAvailable: boolean;
}

const ESTADO_META: Record<EstadoCarro, EstadoMeta> = {
  abierto: {
    label: 'Abierto ahora',
    shortLabel: 'Abierto',
    helperPrefix: 'Atendiendo hoy',
    dotVar: 'var(--state-open)',
    isAvailable: true,
  },
  preparacion: {
    label: 'En preparación',
    shortLabel: 'Preparación',
    helperPrefix: 'Próxima apertura',
    dotVar: 'var(--state-prep)',
    isAvailable: false,
  },
  cerrado: {
    label: 'Cerrado',
    shortLabel: 'Cerrado',
    helperPrefix: 'Próxima apertura',
    dotVar: 'var(--state-closed)',
    isAvailable: false,
  },
};

export function getEstadoMeta(estado: EstadoCarro): EstadoMeta {
  return ESTADO_META[estado] ?? ESTADO_META.cerrado;
}

export function buildGoogleMapsUrl(carro: Pick<CarroDTO, 'lat' | 'lng'>): string {
  return `https://www.google.com/maps/search/?api=1&query=${carro.lat},${carro.lng}`;
}

export function buildWazeUrl(carro: Pick<CarroDTO, 'lat' | 'lng'>): string {
  return `https://waze.com/ul?ll=${carro.lat},${carro.lng}&navigate=yes`;
}

export function formatWhatsappDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('569')) {
    return `+56 9 ${digits.slice(3, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function getDefaultSelectedCarro(carros: CarroDTO[]): CarroDTO | null {
  if (carros.length === 0) return null;
  return carros.find((c) => c.estado === 'abierto') ?? carros[0];
}

export function countOpenCarros(carros: CarroDTO[]): number {
  return carros.filter((c) => c.estado === 'abierto').length;
}
