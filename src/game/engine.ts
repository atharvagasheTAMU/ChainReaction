import type { CellState, GameConfig, GameState, PlayerId, Position } from './types'
import { DEFAULT_CONFIG } from './types'

function createEmptyBoard(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ owner: null, orbCount: 0 })),
  )
}

function cloneBoard(board: CellState[][]): CellState[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })))
}

export function createInitialGame(
  config: Partial<GameConfig> = {},
): GameState {
  const rows = config.rows ?? DEFAULT_CONFIG.rows
  const cols = config.cols ?? DEFAULT_CONFIG.cols
  const players = config.players ?? DEFAULT_CONFIG.players

  if (rows < 2 || cols < 2) {
    throw new Error('Board must be at least 2x2.')
  }

  if (players.length < 2) {
    throw new Error('At least two players are required.')
  }

  return {
    rows,
    cols,
    players: [...players],
    board: createEmptyBoard(rows, cols),
    currentPlayerIndex: 0,
    turnsPlayed: 0,
  }
}

export function getCurrentPlayer(state: GameState): PlayerId {
  return state.players[state.currentPlayerIndex]
}

export function getNeighbors(state: GameState, pos: Position): Position[] {
  const neighbors: Position[] = []
  const deltas = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]

  for (const [dRow, dCol] of deltas) {
    const nextRow = pos.row + dRow
    const nextCol = pos.col + dCol
    if (
      nextRow >= 0 &&
      nextRow < state.rows &&
      nextCol >= 0 &&
      nextCol < state.cols
    ) {
      neighbors.push({ row: nextRow, col: nextCol })
    }
  }

  return neighbors
}

export function countOrbsForPlayer(state: GameState, player: PlayerId): number {
  return state.board.reduce((sum, row) => {
    return (
      sum + row.reduce((rowTotal, cell) => rowTotal + (cell.owner === player ? cell.orbCount : 0), 0)
    )
  }, 0)
}

/**
 * TODO(user): Return the critical mass / capacity of a cell.
 * Rules for classic Chain Reaction:
 * - Corner cells have capacity 2
 * - Edge (non-corner) cells have capacity 3
 * - Interior cells have capacity 4
 */
export function getCapacity(state: GameState, pos: Position): number {
    const isTopOrBottom = pos.row === 0 || pos.row === state.rows - 1
    const isLeftOrRight = pos.col === 0 || pos.col === state.cols - 1
  
    if (isTopOrBottom && isLeftOrRight) return 2
    if (isTopOrBottom || isLeftOrRight) return 3
    return 4
  }
/**
 * TODO(user): Return true when current player can place in this cell.
 * Legal move:
 * - Cell is empty OR
 * - Cell is already owned by current player
 */
export function isLegalMove(
    state: GameState,
    pos: Position,
    player: PlayerId,
  ): boolean {
    const cell = state.board[pos.row][pos.col]
    return cell.owner === null || cell.owner === player
  }
/**
 * TODO(user): Apply one move and resolve all chain reactions.
 * Suggested strategy:
 * 1) Validate move legality
 * 2) Place one orb for current player
 * 3) Use a queue to process unstable cells (orbCount >= capacity)
 * 4) Explosion rule:
 *    - Cell loses exactly capacity orbs
 *    - Each orthogonal neighbor gets +1 orb and changes owner to exploding player
 * 5) Continue until no unstable cells remain
 * 6) Advance turn and increment turnsPlayed
 * 7) Return a new immutable GameState
 */
export function applyMove(state: GameState, pos: Position): GameState {
    const player = getCurrentPlayer(state)
  
    if (!isLegalMove(state, pos, player)) {
      throw new Error('Illegal move: cannot place orb in opponent cell.')
    }
  
    const next = createDraftState(state)
    const startCell = next.board[pos.row][pos.col]
  
    // Place one orb for current player
    startCell.owner = player
    startCell.orbCount += 1
  
    // Queue of cells to process for potential explosions
    const queue: Position[] = [{ row: pos.row, col: pos.col }]
  
    while (queue.length > 0) {
      const current = queue.shift()!
      const cell = next.board[current.row][current.col]
      const capacity = getCapacity(next, current)
  
      if (cell.orbCount < capacity) {
        continue
      }
  
      // Explode: remove exactly capacity orbs from current cell
      cell.orbCount -= capacity
      if (cell.orbCount === 0) {
        cell.owner = null
      }
  
      // Distribute to neighbors; ownership converts to exploding player
      const neighbors = getNeighbors(next, current)
      for (const neighbor of neighbors) {
        const neighborCell = next.board[neighbor.row][neighbor.col]
        neighborCell.orbCount += 1
        neighborCell.owner = player
        queue.push(neighbor)
      }
  
      // If current cell still unstable after losing capacity, re-check it
      if (cell.orbCount >= getCapacity(next, current)) {
        queue.push(current)
      }
    }
  
    next.turnsPlayed += 1
    next.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length
  
    return next
  }
/**
 * TODO(user): Determine winner.
 * Recommended rule:
 * - No winner before every player has made at least one move
 * - After that, a player wins when all opponent orb counts are zero
 */
export function computeWinner(state: GameState): PlayerId | null {
    if (state.turnsPlayed < state.players.length) {
      return null
    }
  
    const alivePlayers = state.players.filter(
      (player) => countOrbsForPlayer(state, player) > 0,
    )
  
    if (alivePlayers.length === 1) {
      return alivePlayers[0]
    }
  
    return null
  }

export function createDraftState(state: GameState): GameState {
  return {
    ...state,
    players: [...state.players],
    board: cloneBoard(state.board),
  }
}

