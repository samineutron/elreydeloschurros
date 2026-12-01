import type { AppEvents } from '../../../contracts/events.contract';
import type {
  ProductoChurroDTO,
  SaborCategoria,
} from '../../../contracts/vitrina-sabores.contract';

export interface CategoriaOption {
  id: SaborCategoria;
  label: string;
}

export const CATEGORIAS_VITRINA: readonly CategoriaOption[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'clasicos', label: 'Clásicos' },
  { id: 'rellenos', label: 'Rellenos' },
  { id: 'combos', label: 'Combos' },
];

export const BENTO_SPAN_CLASSES = [
  'lg:col-span-12',
  'lg:col-span-7',
  'lg:col-span-6',
  'lg:col-span-5',
] as const;

export type BentoSpanClass = (typeof BENTO_SPAN_CLASSES)[number];

export function formatClp(amount: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  const digits = String(safe);
  let grouped = '';
  for (let i = 0; i < digits.length; i += 1) {
    const posFromRight = digits.length - i;
    if (i > 0 && posFromRight % 3 === 0) grouped += '.';
    grouped += digits[i];
  }
  return `$${grouped}`;
}

export function getCategoriaLabel(categoria: SaborCategoria): string {
  const match = CATEGORIAS_VITRINA.find((item) => item.id === categoria);
  return match ? match.label : 'Clásicos';
}

export function filterProductosByCategoria(
  productos: readonly ProductoChurroDTO[],
  categoria: SaborCategoria
): ProductoChurroDTO[] {
  if (categoria === 'todos') return [...productos];
  return productos.filter((producto) => producto.categoria === categoria);
}

export function countByCategoria(
  productos: readonly ProductoChurroDTO[]
): Record<SaborCategoria, number> {
  const counts: Record<SaborCategoria, number> = {
    todos: productos.length,
    clasicos: 0,
    rellenos: 0,
    combos: 0,
  };
  for (const item of productos) {
    counts[item.categoria] += 1;
  }
  return counts;
}

export function hasProductVideo(producto: Pick<ProductoChurroDTO, 'videoWebm' | 'videoMp4'>): boolean {
  return Boolean(producto.videoWebm?.trim() || producto.videoMp4?.trim());
}

export function getProductoBentoSpan(index: number, totalVisible: number): BentoSpanClass {
  if (totalVisible <= 1) return 'lg:col-span-12';
  if (totalVisible === 2) return 'lg:col-span-6';
  if (totalVisible === 3) {
    if (index === 0) return 'lg:col-span-7';
    if (index === 1) return 'lg:col-span-5';
    return 'lg:col-span-12';
  }
  const isLastOdd = totalVisible % 2 === 1 && index === totalVisible - 1;
  if (isLastOdd) return 'lg:col-span-12';
  const rowIndex = Math.floor(index / 2);
  const isFirstInRow = index % 2 === 0;
  if (rowIndex % 2 === 0) return isFirstInRow ? 'lg:col-span-7' : 'lg:col-span-5';
  return isFirstInRow ? 'lg:col-span-5' : 'lg:col-span-7';
}

export function createProductoAgregadoPayload(
  producto: Pick<ProductoChurroDTO, 'id' | 'nombre' | 'precio'>,
  cantidad = 1
): AppEvents['vitrina:productoAgregado'] {
  return {
    id: producto.id,
    nombre: producto.nombre,
    precio: producto.precio,
    cantidad: Math.max(1, Math.round(cantidad)),
  };
}
