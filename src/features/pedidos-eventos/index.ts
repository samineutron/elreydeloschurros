export { default as PedidosEventos } from './ui/PedidosEventosSection.astro';
export { pedidosRepository } from './data/pedidosRepository';
export type {
  CotizacionEventoDTO,
  ItemPedidoDTO,
  PedidoAnticipadoDTO,
} from '../../contracts/pedidos-eventos.contract';
