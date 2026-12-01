export { default as ChurroCanvas } from './ui/ChurroCanvas';
export { default } from './ui/ChurroCanvas';
export { createChurroSceneController } from './logic/churroSceneController';
export {
  CHURRO_TOPPINGS,
  DEFAULT_CHURRO_CONFIG,
  CHURRO_FALLBACK_POSTER,
} from './data/toppingsConfig';
export type { ToppingOption } from './data/toppingsConfig';
export type {
  ChurroTopping,
  ChurroSceneConfig,
  IChurroSceneController,
} from '../../contracts/churro-3d.contract';
