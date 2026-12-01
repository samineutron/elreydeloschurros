import type * as LeafletNS from 'leaflet';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { getEstadoMeta } from '../logic/carrosLinks';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CROWN_SVG =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M2 18h20l-2-11-5 4-3-6-3 6-5-4-2 11z" />' +
  '<path d="M4 21h16" />' +
  '</svg>';

export function createBrandPinIcon(
  L: typeof LeafletNS,
  carro: CarroDTO,
  isSelected: boolean
): LeafletNS.DivIcon {
  const activeClass = isSelected ? ' rey-pin--active' : '';
  const dotClass = `rey-pin__dot rey-pin__dot--${carro.estado}`;
  const label = escapeHtml(`${carro.nombre} (${carro.comuna})`);

  return L.divIcon({
    className: 'rey-pin-wrapper',
    html:
      `<div class="rey-pin${activeClass}" role="img" aria-label="${label}">` +
      CROWN_SVG +
      `<span class="${dotClass}"></span>` +
      '</div>',
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -22],
  });
}

export function createCarroPopupHtml(carro: CarroDTO): string {
  const meta = getEstadoMeta(carro.estado);
  return (
    '<div class="rey-popup">' +
    `<p class="rey-popup__title">${escapeHtml(carro.nombre)}</p>` +
    `<p class="rey-popup__meta">${escapeHtml(meta.label)} · ${escapeHtml(carro.horario)}</p>` +
    `<p class="rey-popup__meta">${escapeHtml(carro.direccion)}</p>` +
    '</div>'
  );
}
