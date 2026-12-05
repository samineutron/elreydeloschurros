import type { EstadoCarro } from './domain.contract';

export type { EstadoCarro };

export interface CarroDTO {
  id: string;
  nombre: string;
  comuna: string;
  direccion: string;
  referencia: string;
  lat: number;
  lng: number;
  horario: string;
  estado: EstadoCarro;
  whatsappPhone: string;
}

export interface ICarrosRepository {
  getCarros(): Promise<CarroDTO[]>;
}
