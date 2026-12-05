import { useEffect, useState } from 'preact/hooks';
import type { AppStateSnapshot } from '../contracts/store.contract';
import { appStore } from './app-store';

export function useAppStore(): AppStateSnapshot {
  const [snapshot, setSnapshot] = useState<AppStateSnapshot>(() => appStore.getState());

  useEffect(() => {
    setSnapshot(appStore.getState());
    return appStore.subscribe(setSnapshot);
  }, []);

  return snapshot;
}
