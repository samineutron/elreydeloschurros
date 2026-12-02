import { useEffect, type Dispatch, type StateUpdater } from 'preact/hooks';
import type { CarroDTO } from '../../../contracts/radar-carros.contract';
import { eventBus } from '../../../shared/event-bus';
import { sheetsCarrosRepository } from '../../radar-carros/index';
import { syncCarroFromSelection } from './pedidoCartLogic';

export function useCarrosLiveSync(
  setCarros: Dispatch<StateUpdater<CarroDTO[]>>,
  setSelectedCarroId: Dispatch<StateUpdater<string | null>>
) {
  useEffect(() => {
    let active = true;

    const applyCarrosList = (nextCarros: CarroDTO[]) => {
      if (!active || nextCarros.length === 0) return;
      setCarros(nextCarros);
      setSelectedCarroId((prev) =>
        prev && nextCarros.some((c) => c.id === prev) ? prev : null
      );
    };

    if (sheetsCarrosRepository.hasRemoteSheetConfigured()) {
      sheetsCarrosRepository.getCarrosWithMeta().then((res) => {
        if (res.source === 'sheets') applyCarrosList(res.carros);
      });
    }

    const offLista = eventBus.on('carros:listaActualizada', ({ carros }) => {
      applyCarrosList(carros);
    });

    const offCarro = eventBus.on('carros:carroSeleccionado', (payload) => {
      setCarros((prev) => syncCarroFromSelection(prev, payload));
      setSelectedCarroId(payload.id);
    });

    return () => {
      active = false;
      offLista();
      offCarro();
    };
  }, [setCarros, setSelectedCarroId]);
}
