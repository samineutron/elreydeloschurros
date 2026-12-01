import type * as LeafletNS from 'leaflet';

export interface TileProvider {
  id: string;
  url: string;
  attribution: string;
  maxZoom: number;
}

export const SANTIAGO_CENTER: [number, number] = [-33.4489, -70.6483];

export const KEYLESS_TILE_PROVIDERS: TileProvider[] = [
  {
    id: 'osm',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  {
    id: 'esri',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap contributors',
    maxZoom: 18,
  },
];

export function mountKeylessTileLayer(
  L: typeof LeafletNS,
  map: LeafletNS.Map,
  onAllFailed: () => void
): () => void {
  let disposed = false;
  let activeLayer: LeafletNS.TileLayer | null = null;

  const attach = (index: number) => {
    if (disposed) return;
    const provider = KEYLESS_TILE_PROVIDERS[index];
    if (!provider) {
      onAllFailed();
      return;
    }

    activeLayer?.remove();
    let errors = 0;
    const layer = L.tileLayer(provider.url, {
      attribution: provider.attribution,
      maxZoom: provider.maxZoom,
    });

    layer.on('tileerror', () => {
      errors += 1;
      if (errors === 4) attach(index + 1);
    });

    layer.addTo(map);
    activeLayer = layer;
  };

  attach(0);

  return () => {
    disposed = true;
    activeLayer?.remove();
    activeLayer = null;
  };
}
