export { default as ChurroCanvas } from './ui/ChurroCanvas';
export { default } from './ui/ChurroCanvas';
export { createChurroSceneController } from './logic/churroSceneController';
export {
  CHURRO_CHISPITAS,
  CHURRO_TOPPINGS,
  DEFAULT_CHURRO_CONFIG,
  CHURRO_FALLBACK_POSTER,
  getToppingOption,
} from './data/toppingsConfig';
export type { ChispitasOptionItem as ChispitasOption, ToppingOption } from './data/toppingsConfig';
export type {
  ChurroChispitas,
  ChurroTopping,
  ChurroSceneConfig,
  IChurroSceneController,
} from '../../contracts/churro-3d.contract';
