export type EnergyType = '炎' | '水' | '草' | '電' | '超' | '闘' | '悪' | '鋼' | '無色' | 'ドラゴン';
export type Stage = 'たねポケモン' | '1進化' | '2進化';

export interface Move {
  name: string;
  cost: string;
  damage: string;
  effect: string;
}

export interface CardData {
  name: string;
  hp: string;
  type: EnergyType;
  weakness: string;
  resistance: string;
  retreat: string;
  stage: Stage;
  move1: Move;
  move2: Move;
}
