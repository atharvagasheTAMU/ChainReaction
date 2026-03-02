import type { CellState } from '../game/types'

type CellProps = {
  cell: CellState
  rowIndex: number
  colIndex: number
  totalRows: number
  totalCols: number
  disabled: boolean
  onClick: () => void
}

const VISIBLE_ORBS = 4

function getCapacity(
  rowIndex: number,
  colIndex: number,
  totalRows: number,
  totalCols: number,
): number {
  const isTopOrBottom = rowIndex === 0 || rowIndex === totalRows - 1
  const isLeftOrRight = colIndex === 0 || colIndex === totalCols - 1

  if (isTopOrBottom && isLeftOrRight) {
    return 2
  }

  if (isTopOrBottom || isLeftOrRight) {
    return 3
  }

  return 4
}

export function Cell({
  cell,
  rowIndex,
  colIndex,
  totalRows,
  totalCols,
  disabled,
  onClick,
}: CellProps) {
  const orbCount = Math.max(0, Math.floor(cell.orbCount))
  const visibleOrbCount = Math.min(orbCount, VISIBLE_ORBS)
  const overflowCount = orbCount > VISIBLE_ORBS ? orbCount - VISIBLE_ORBS : 0
  const capacity = getCapacity(rowIndex, colIndex, totalRows, totalCols)
  const isNearCapacity = orbCount > 0 && orbCount === capacity - 1

  const ownerClass = cell.owner ? `owner-${cell.owner}` : 'owner-none'
  const nearCapacityClass = isNearCapacity ? 'near-capacity' : ''

  return (
    <button
      type="button"
      className={`cell ${ownerClass} ${nearCapacityClass}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={`Cell with ${orbCount} orb${orbCount === 1 ? '' : 's'}`}
    >
      <span className={`orbs count-${visibleOrbCount}`}>
        {Array.from({ length: visibleOrbCount }).map((_, index) => (
          <span key={index} className="orb" />
        ))}
      </span>
      {overflowCount > 0 && <span className="overflow-badge">+{overflowCount}</span>}
    </button>
  )
}

