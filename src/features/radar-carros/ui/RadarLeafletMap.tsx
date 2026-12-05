import { useEffect, useRef, useState } from 'preact/hooks';
import type * as LeafletNS from 'leaflet';
import { MapPin } from 'lucide-preact';
import 'leaflet/dist/leaflet.css';
import './radar-map.css';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { prefersReducedMotion } from '../../../shared/motion/motionPrefs';
import { createBrandPinIcon, createCarroPopupHtml } from './leafletPinFactory';
import { mountKeylessTileLayer, SANTIAGO_CENTER } from './leafletTiles';
import MapOfflineFallback from './MapOfflineFallback';

interface Props {
  carros: CarroDTO[];
  selectedId: string | null;
  focusTrigger: number;
  onSelectCarro: (carro: CarroDTO) => void;
}

export default function RadarLeafletMap({ carros, selectedId, focusTrigger, onSelectCarro }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const leafletRef = useRef<typeof LeafletNS | null>(null);
  const markersRef = useRef<Map<string, LeafletNS.Marker>>(new Map());
  const onSelectRef = useRef(onSelectCarro);
  onSelectRef.current = onSelectCarro;

  const [inView, setInView] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    let disposed = false;
    let unmountTiles: (() => void) | null = null;

    (async () => {
      if (!containerRef.current) return;
      try {
        const L = await import('leaflet');
        if (disposed || !containerRef.current) return;
        leafletRef.current = L;
        const map = L.map(containerRef.current, {
          center: SANTIAGO_CENTER,
          zoom: 12,
          scrollWheelZoom: false,
          zoomControl: true,
        });
        unmountTiles = mountKeylessTileLayer(L, map, () => { if (!disposed) setMapFailed(true); });
        mapRef.current = map;
        setMapReady(true);
      } catch {
        if (!disposed) setMapFailed(true);
      }
    })();

    return () => {
      disposed = true;
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current.clear();
      unmountTiles?.();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [inView]);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L || !mapReady) return;
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    const coords: [number, number][] = [];
    carros.forEach((carro) => {
      coords.push([carro.lat, carro.lng]);
      const marker = L.marker([carro.lat, carro.lng], {
        icon: createBrandPinIcon(L, carro, carro.id === selectedId),
        title: carro.nombre,
      });
      marker.bindPopup(createCarroPopupHtml(carro));
      marker.on('click', () => onSelectRef.current(carro));
      marker.addTo(map);
      markersRef.current.set(carro.id, marker);
    });

    if (coords.length > 0 && focusTrigger === 0) {
      map.fitBounds(L.latLngBounds(coords), { padding: [36, 36], maxZoom: 14 });
    }
  }, [carros, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L || !mapReady) return;
    carros.forEach((carro) => {
      const marker = markersRef.current.get(carro.id);
      if (!marker) return;
      const isSelected = carro.id === selectedId;
      marker.setIcon(createBrandPinIcon(L, carro, isSelected));
      marker.setZIndexOffset(isSelected ? 500 : 0);
      if (isSelected && focusTrigger > 0) {
        const target: [number, number] = [carro.lat, carro.lng];
        if (prefersReducedMotion()) map.setView(target, 15, { animate: false });
        else map.flyTo(target, 15, { duration: 0.6 });
        marker.openPopup();
      }
    });
  }, [selectedId, focusTrigger, carros, mapReady]);

  if (mapFailed) return <MapOfflineFallback carros={carros} />;

  return (
    <div class="rey-leaflet-shell flex h-full min-h-[380px] flex-col lg:min-h-[560px]">
      {!mapReady && (
        <div class="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-surface p-6 text-center">
          <MapPin size={24} class="text-ink" aria-hidden="true" />
          <p class="text-xs font-bold text-ink">Cargando mapa de carros...</p>
        </div>
      )}
      <div
        ref={containerRef}
        class="rey-leaflet-canvas flex-1"
        aria-label="Mapa interactivo de ubicaciones de El Rey de los Churros en Santiago"
      />
    </div>
  );
}
