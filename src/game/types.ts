export type PlayerId = 'red' | 'green' | 'blue' | 'yellow'

export type CellState = {
  owner: PlayerId | null
  orbCount: number
}

export type Position = {
  row: number
  col: number
}

export type GameState = {
  rows: number
  cols: number
  players: PlayerId[]
  board: CellState[][]
  currentPlayerIndex: number
  turnsPlayed: number
}

export type GameConfig = {
  rows: number
  cols: number
  players: PlayerId[]
}

export const DEFAULT_CONFIG: GameConfig = {
  rows: 6,
  cols: 9,
  players: ['red', 'green', 'blue', 'yellow'],
}

