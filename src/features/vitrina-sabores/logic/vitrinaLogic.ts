import type { AppEvents } from '../../../contracts/events.contract';
import type {
  OpcionChispitas,
  ProductoChurroDTO,
  SaborCategoria,
} from '../../../contracts/vitrina-sabores.contract';
import {
  buildChurroVariant,
  CHISPITAS_OPTIONS,
  formatClp,
} from '../../../shared/domain/churros';

export { CHISPITAS_OPTIONS as CHISPITAS_OPCIONES, formatClp };

const CATEGORIA_LABELS: Record<Exclude<SaborCategoria, 'todos'>, string> = {
  espanoles: 'Españoles',
  rellenos: 'Rellenos',
};

export const BENTO_SPAN_CLASSES = [
  'lg:col-span-12',
  'lg:col-span-7',
  'lg:col-span-6',
  'lg:col-span-5',
] as const;

export type BentoSpanClass = (typeof BENTO_SPAN_CLASSES)[number];

export function getCategoriaLabel(categoria: SaborCategoria): string {
  if (categoria === 'todos') return 'Todos';
  return CATEGORIA_LABELS[categoria] ?? 'Españoles';
}

export function hasProductVideo(
  producto: Pick<ProductoChurroDTO, 'videoWebm' | 'videoMp4'>
): boolean {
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

export function buildProductoVariant(
  id: string,
  nombre: string,
  permiteChispitas: boolean,
  chispitas: OpcionChispitas
): { id: string; nombre: string } {
  return buildChurroVariant(id, nombre, permiteChispitas, chispitas);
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
