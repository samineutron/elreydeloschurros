import type { OpcionChispitas } from '../contracts/vitrina-sabores.contract';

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

export function buildChurroVariant(
  id: string,
  nombre: string,
  permiteChispitas: boolean,
  chispitas: OpcionChispitas
): { id: string; nombre: string } {
  if (!permiteChispitas || chispitas === 'sin-chispitas') {
    return { id, nombre };
  }
  const suffix = chispitas === 'colores' ? 'Chispitas de colores' : 'Chispitas de chocolate';
  return { id: `${id}--${chispitas}`, nombre: `${nombre} · ${suffix}` };
}
