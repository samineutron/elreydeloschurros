export type ChispitasOptionId = 'sin-chispitas' | 'colores' | 'chocolate';

export type EstadoCarro = 'abierto' | 'preparacion' | 'cerrado';

export interface ChispitasOption {
  id: ChispitasOptionId;
  label: string;
  shortLabel: string;
}

export interface EstadoCarroMeta {
  label: string;
  shortLabel: string;
  helperPrefix: string;
  dotVar: string;
  isAvailable: boolean;
}
