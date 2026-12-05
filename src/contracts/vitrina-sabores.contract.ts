import type { ChispitasOptionId } from './domain.contract';

export type SaborCategoria = 'todos' | 'espanoles' | 'rellenos';
export type OpcionChispitas = ChispitasOptionId;

export interface ProductoChurroDTO {
  id: string;
  nombre: string;
  nombreCorto?: string;
  categoria: Exclude<SaborCategoria, 'todos'>;
  descripcion: string;
  precio: number;
  destacado: boolean;
  permiteChispitas?: boolean;
  videoWebm?: string;
  videoMp4?: string;
  posterWebp: string;
}

export interface ISaboresRepository {
  getAll(): Promise<ProductoChurroDTO[]>;
}
