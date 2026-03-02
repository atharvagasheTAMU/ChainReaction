import { describe, expect, it } from 'vitest'
import {
  applyMove,
  computeWinner,
  createDraftState,
  createInitialGame,
  getCapacity,
  isLegalMove,
} from './engine'
import type { GameState, PlayerId } from './types'

function withCell(
  base: GameState,
  row: number,
  col: number,
  owner: PlayerId | null,
  orbCount: number,
): GameState {
  const state = createDraftState(base)
  state.board[row][col] = { owner, orbCount }
  return state
}

describe('getCapacity', () => {
  it('returns 2 for corners, 3 for edges, 4 for interior cells', () => {
    const state = createInitialGame({ rows: 6, cols: 9, players: ['red', 'green'] })
    expect(getCapacity(state, { row: 0, col: 0 })).toBe(2)
    expect(getCapacity(state, { row: 0, col: 4 })).toBe(3)
    expect(getCapacity(state, { row: 2, col: 3 })).toBe(4)
  })
})

describe('isLegalMove', () => {
  it('allows move on empty cell and own cell, disallows opponent cell', () => {
    const base = createInitialGame({ players: ['red', 'green'] })
    const redCell = withCell(base, 1, 1, 'red', 2)
    const greenCell = withCell(redCell, 2, 2, 'green', 1)

    expect(isLegalMove(base, { row: 0, col: 0 }, 'red')).toBe(true)
    expect(isLegalMove(greenCell, { row: 1, col: 1 }, 'red')).toBe(true)
    expect(isLegalMove(greenCell, { row: 2, col: 2 }, 'red')).toBe(false)
  })
})

describe('applyMove', () => {
  it('places an orb and advances turn in a non-exploding move', () => {
    const start = createInitialGame({ players: ['red', 'green'] })
    const next = applyMove(start, { row: 0, col: 0 })

    expect(next.board[0][0]).toEqual({ owner: 'red', orbCount: 1 })
    expect(next.currentPlayerIndex).toBe(1)
    expect(next.turnsPlayed).toBe(1)
  })

  it('resolves a basic explosion and converts neighbor ownership', () => {
    const base = createInitialGame({ players: ['red', 'green'] })
    const prepared = withCell(base, 0, 0, 'red', 1)
    const next = applyMove(prepared, { row: 0, col: 0 })

    expect(next.board[0][0]).toEqual({ owner: null, orbCount: 0 })
    expect(next.board[0][1]).toEqual({ owner: 'red', orbCount: 1 })
    expect(next.board[1][0]).toEqual({ owner: 'red', orbCount: 1 })
  })
})

describe('computeWinner', () => {
  it('returns null before each player has moved at least once', () => {
    const state = createInitialGame({ players: ['red', 'green'] })
    const afterOneMove = {
      ...state,
      turnsPlayed: 1,
      board: withCell(state, 0, 0, 'red', 1).board,
    }
    expect(computeWinner(afterOneMove)).toBeNull()
  })

  it('returns winner when one player has all the remaining orbs', () => {
    const state = createInitialGame({ players: ['red', 'green'] })
    const boardOnlyRed = withCell(state, 0, 0, 'red', 3)
    const readyForWinCheck = {
      ...boardOnlyRed,
      turnsPlayed: 3,
    }
    expect(computeWinner(readyForWinCheck)).toBe('red')
  })
})

