export type SaborCategoria = 'todos' | 'clasicos' | 'rellenos' | 'combos';

export interface ProductoChurroDTO {
  id: string;
  nombre: string;
  categoria: Exclude<SaborCategoria, 'todos'>;
  descripcion: string;
  precio: number;
  destacado: boolean;
  videoWebm?: string;
  videoMp4?: string;
  posterWebp: string;
}

export interface ISaboresRepository {
  getAll(): Promise<ProductoChurroDTO[]>;
}
