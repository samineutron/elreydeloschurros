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

    return saboresRaw.map((item, idx) => {
      const raw = (item ?? {}) as Record<string, unknown>;
      return {
        id: cleanText(raw.id, `sabor-${idx + 1}`),
        nombre: cleanText(raw.nombre, `Churro Artesanal ${idx + 1}`),
        nombreCorto: cleanOptionalMedia(raw.nombreCorto),
        categoria: normalizeCategoria(raw.categoria),
        descripcion: cleanText(raw.descripcion, 'Churros españoles recién fritos al instante.'),
        precio: normalizePrecio(raw.precio),
        destacado: Boolean(raw.destacado),
        permiteChispitas: Boolean(raw.permiteChispitas),
        videoWebm: cleanOptionalMedia(raw.videoWebm),
        videoMp4: cleanOptionalMedia(raw.videoMp4),
        posterWebp: cleanText(raw.posterWebp, '/posters/hero-churros.webp'),
      };
    });
  }
}

export const saboresRepository: ISaboresRepository = new JsonSaboresRepository();
