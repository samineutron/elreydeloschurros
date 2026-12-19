import type { ChispitasOption, ChispitasOptionId } from '../../contracts/domain.contract';

export const CHISPITAS_OPTIONS: readonly ChispitasOption[] = [
  { id: 'sin-chispitas', label: 'Sin chispitas', shortLabel: 'Sin' },
  { id: 'colores', label: 'Chispitas de colores', shortLabel: 'Colores' },
  { id: 'chocolate', label: 'Chispitas de chocolate', shortLabel: 'Chocolate' },
] as const;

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

export function getChispitasShortSuffix(chispitas: ChispitasOptionId): string | null {
  if (chispitas === 'colores') return 'Colores';
  if (chispitas === 'chocolate') return 'Chocolate';
  return null;
}

export function buildChurroVariant(
  id: string,
  nombre: string,
  permiteChispitas: boolean,
  chispitas: ChispitasOptionId
): { id: string; nombre: string } {
  if (!permiteChispitas || chispitas === 'sin-chispitas') {
    return { id, nombre };
  }
  const suffix = chispitas === 'colores' ? 'Chispitas de colores' : 'Chispitas de chocolate';
  return { id: `${id}--${chispitas}`, nombre: `${nombre} · ${suffix}` };
}

export function getSuggestedPickupTime(offsetMinutes = 25): string {
  const target = new Date();
  target.setMinutes(target.getMinutes() + offsetMinutes);
  const rounded = Math.ceil(target.getMinutes() / 5) * 5;
  if (rounded === 60) target.setHours(target.getHours() + 1, 0, 0, 0);
  else target.setMinutes(rounded, 0, 0);
  return `${String(target.getHours()).padStart(2, '0')}:${String(target.getMinutes()).padStart(2, '0')}`;
}
