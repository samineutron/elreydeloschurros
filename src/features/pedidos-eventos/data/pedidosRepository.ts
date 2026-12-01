import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import type { ProductoChurroDTO } from '../../../contracts/vitrina-sabores.contract';
import carrosRaw from '../../../data/carros.json';
import saboresRaw from '../../../data/sabores.json';
import negocioRaw from '../../../data/negocio.json';
import { normalizeChileWhatsapp } from '../logic/whatsappFormatter';

export interface PedidosBootstrapData {
  carros: CarroDTO[];
  productosRapidos: ProductoChurroDTO[];
  whatsappEventos: string;
  marcaNombre: string;
}

function getValidCarros(): CarroDTO[] {
  if (!Array.isArray(carrosRaw)) return [];
  return (carrosRaw as CarroDTO[]).filter(
    (carro) => Boolean(carro?.id && carro?.nombre && normalizeChileWhatsapp(carro.whatsappPhone))
  );
}

function getQuickAddProductos(): ProductoChurroDTO[] {
  if (!Array.isArray(saboresRaw)) return [];
  const all = saboresRaw as ProductoChurroDTO[];
  const featured = all.filter((item) => item.destacado);
  return (featured.length > 0 ? featured : all).slice(0, 3);
}

class JsonPedidosRepository {
  getBootstrapSync(): PedidosBootstrapData {
    const whatsappEventos =
      normalizeChileWhatsapp(negocioRaw?.whatsappEventos) ?? '56987654320';

    return {
      carros: getValidCarros(),
      productosRapidos: getQuickAddProductos(),
      whatsappEventos,
      marcaNombre:
        typeof negocioRaw?.nombre === 'string' && negocioRaw.nombre.trim().length > 0
          ? negocioRaw.nombre.trim()
          : 'El Rey de los Churros',
    };
  }
}

export const pedidosRepository = new JsonPedidosRepository();
