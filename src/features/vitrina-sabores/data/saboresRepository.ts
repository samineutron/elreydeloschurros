import type {
  ISaboresRepository,
  ProductoChurroDTO,
  SaborCategoria,
} from '../../../contracts/vitrina-sabores.contract';
import saboresRaw from '../../../data/sabores.json';

type CategoriaProducto = Exclude<SaborCategoria, 'todos'>;

const VALID_CATEGORIAS = new Set<CategoriaProducto>(['espanoles', 'rellenos']);

const cleanText = (value: unknown, fallback = ''): string =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;

const cleanOptionalMedia = (value: unknown): string | undefined => {
  const cleaned = cleanText(value);
  return cleaned.length > 0 ? cleaned : undefined;
};

const normalizeCategoria = (value: unknown): CategoriaProducto => {
  const cleaned = cleanText(value).toLowerCase() as CategoriaProducto;
  return VALID_CATEGORIAS.has(cleaned) ? cleaned : 'espanoles';
};

const normalizePrecio = (value: unknown): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
};

class JsonSaboresRepository implements ISaboresRepository {
  async getAll(): Promise<ProductoChurroDTO[]> {
    if (!Array.isArray(saboresRaw)) return [];

    return saboresRaw.map((item, idx) => ({
      id: cleanText(item?.id, `sabor-${idx + 1}`),
      nombre: cleanText(item?.nombre, `Churro Artesanal ${idx + 1}`),
      categoria: normalizeCategoria(item?.categoria),
      descripcion: cleanText(item?.descripcion, 'Churros españoles recién fritos al instante.'),
      precio: normalizePrecio(item?.precio),
      destacado: Boolean(item?.destacado),
      permiteChispitas: Boolean((item as { permiteChispitas?: unknown })?.permiteChispitas),
      videoWebm: cleanOptionalMedia(item?.videoWebm),
      videoMp4: cleanOptionalMedia(item?.videoMp4),
      posterWebp: cleanText(item?.posterWebp, '/posters/hero-churros.webp'),
    }));
  }
}

export const saboresRepository: ISaboresRepository = new JsonSaboresRepository();
