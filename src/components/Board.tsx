import type { CSSProperties } from 'react'
import { Cell } from './Cell'
import type { CellState } from '../game/types'

type BoardProps = {
  board: CellState[][]
  disabled: boolean
  onCellClick: (row: number, col: number) => void
}

export function Board({ board, disabled, onCellClick }: BoardProps) {
  const rows = board.length
  const cols = board[0]?.length ?? 0

  return (
    <section
      aria-label="Game board"
      className="board"
      style={{ '--rows': rows, '--cols': cols } as CSSProperties}
    >
      {board.map((row, rowIndex) =>
        row.map((cell, colIndex) => (
          <Cell
            key={`${rowIndex}-${colIndex}`}
            cell={cell}
            rowIndex={rowIndex}
            colIndex={colIndex}
            totalRows={rows}
            totalCols={cols}
            disabled={disabled}
            onClick={() => onCellClick(rowIndex, colIndex)}
          />
        )),
      )}
    </section>
  )
}

