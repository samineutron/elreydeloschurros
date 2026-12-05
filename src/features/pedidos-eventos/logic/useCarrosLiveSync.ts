import { useEffect } from 'preact/hooks';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { appStore } from '../../../shared/app-store';

export function useCarrosLiveSync(initialCarros: CarroDTO[]): void {
  useEffect(() => {
    appStore.hydrateSession(initialCarros);
  }, [initialCarros]);
}
