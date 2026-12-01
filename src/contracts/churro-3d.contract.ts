export type ChurroTopping = 'azucar-canela' | 'manjar' | 'chocolate';

export interface ChurroSceneConfig {
  initialTopping: ChurroTopping;
  autoRotate: boolean;
  scrollIntensity: number;
}

export interface IChurroSceneController {
  setTopping(topping: ChurroTopping): void;
  setScrollProgress(progress: number): void;
  dispose(): void;
}
