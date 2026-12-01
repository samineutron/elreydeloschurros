export { default as VitrinaSabores } from './ui/VitrinaSabores.astro';
export { default as VitrinaSkeleton } from './ui/VitrinaSkeleton.astro';
export { saboresRepository } from './data/saboresRepository';
export { formatClp } from './logic/vitrinaLogic';
export type {
  ISaboresRepository,
  ProductoChurroDTO,
  SaborCategoria,
} from '../../contracts/vitrina-sabores.contract';
