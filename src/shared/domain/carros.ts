import type { EstadoCarro, EstadoCarroMeta } from '../../contracts/domain.contract';
import type { CarroDTO } from '../../contracts/radar-carros.contract';

export const ESTADO_CARRO_META: Record<EstadoCarro, EstadoCarroMeta> = {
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

export function getEstadoMeta(estado: EstadoCarro): EstadoCarroMeta {
  return ESTADO_CARRO_META[estado] ?? ESTADO_CARRO_META.cerrado;
}

export function getDefaultSelectedCarro(carros: readonly CarroDTO[]): CarroDTO | null {
  if (carros.length === 0) return null;
  return carros.find((c) => c.estado === 'abierto') ?? carros[0];
}

export function formatCarroDisplayName(carro: Pick<CarroDTO, 'nombre' | 'comuna'>): string {
  const cleanName = carro.nombre.trim();
  const cleanComuna = carro.comuna.trim();
  if (!cleanComuna || cleanName.toLowerCase().includes(cleanComuna.toLowerCase())) {
    return cleanName;
  }
  return `${cleanName} (${cleanComuna})`;
}
