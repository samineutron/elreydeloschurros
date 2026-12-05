import type { CarroDTO } from '../../../contracts/radar-carros.contract';

export {
  formatCarroDisplayName,
  getDefaultSelectedCarro,
  getEstadoMeta,
} from '../../../shared/domain/carros';
export { formatWhatsappDisplay } from '../../../shared/domain/whatsapp';

export function buildGoogleMapsUrl(carro: Pick<CarroDTO, 'lat' | 'lng'>): string {
  return `https://www.google.com/maps?q=${carro.lat},${carro.lng}`;
}

export function buildWazeUrl(carro: Pick<CarroDTO, 'lat' | 'lng'>): string {
  return `https://waze.com/ul?ll=${carro.lat},${carro.lng}&navigate=yes`;
}

export function countOpenCarros(carros: readonly CarroDTO[]): number {
  return carros.filter((c) => c.estado === 'abierto').length;
}
