export type ChurroTopping = 'azucar-flor' | 'manjar' | 'nutella';
export type ChurroChispitas = 'ninguna' | 'colores' | 'chocolate';

export interface ChurroSceneConfig {
  initialTopping: ChurroTopping;
  initialChispitas: ChurroChispitas;
  autoRotate: boolean;
  scrollIntensity: number;
}

export interface IChurroSceneController {
  setTopping(topping: ChurroTopping): void;
  setChispitas(chispitas: ChurroChispitas): void;
  setScrollProgress(progress: number): void;
  dispose(): void;
}
