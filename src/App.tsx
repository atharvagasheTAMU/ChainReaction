import { useMemo, useState } from 'react'
import { Board } from './components/Board'
import { applyMove, computeWinner, createInitialGame } from './game/engine'
import type { PlayerId } from './game/types'

const PLAYER_ORDER: PlayerId[] = ['red', 'green', 'blue', 'yellow']

const PLAYER_LABEL: Record<PlayerId, string> = {
  red: 'Red',
  green: 'Green',
  blue: 'Blue',
  yellow: 'Yellow',
}

type SetupConfig = {
  rows: number
  cols: number
  playerCount: number
}

const DEFAULT_SETUP: SetupConfig = {
  rows: 6,
  cols: 9,
  playerCount: 4,
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function sanitizeSetupConfig(config: SetupConfig): SetupConfig {
  return {
    rows: clamp(Math.floor(config.rows), 2, 14),
    cols: clamp(Math.floor(config.cols), 2, 14),
    playerCount: clamp(Math.floor(config.playerCount), 2, 4),
  }
}

function playersFromCount(playerCount: number): PlayerId[] {
  return PLAYER_ORDER.slice(0, playerCount)
}

function App() {
  const [activeSetup, setActiveSetup] = useState<SetupConfig>(DEFAULT_SETUP)
  const [setupDraft, setSetupDraft] = useState<SetupConfig>(DEFAULT_SETUP)
  const [gameState, setGameState] = useState(() =>
    createInitialGame({
      rows: DEFAULT_SETUP.rows,
      cols: DEFAULT_SETUP.cols,
      players: playersFromCount(DEFAULT_SETUP.playerCount),
    }),
  )
  const [winner, setWinner] = useState<PlayerId | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const currentPlayer = useMemo(
    () => gameState.players[gameState.currentPlayerIndex],
    [gameState.currentPlayerIndex, gameState.players],
  )

  const handleReset = () => {
    setGameState(
      createInitialGame({
        rows: activeSetup.rows,
        cols: activeSetup.cols,
        players: playersFromCount(activeSetup.playerCount),
      }),
    )
    setWinner(null)
    setErrorMessage(null)
  }

  const handleStartGame = () => {
    const cleanSetup = sanitizeSetupConfig(setupDraft)
    setSetupDraft(cleanSetup)
    setActiveSetup(cleanSetup)
    setGameState(
      createInitialGame({
        rows: cleanSetup.rows,
        cols: cleanSetup.cols,
        players: playersFromCount(cleanSetup.playerCount),
      }),
    )
    setWinner(null)
    setErrorMessage(null)
  }

  const handleCellClick = (row: number, col: number) => {
    if (winner) {
      return
    }

    try {
      const nextState = applyMove(gameState, { row, col })
      const computedWinner = computeWinner(nextState)
      setGameState(nextState)
      setWinner(computedWinner)
      setErrorMessage(null)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not apply move.',
      )
    }
  }

  return (
    <main className="app-shell">
      <section className="game-card">
        <header className="game-header">
          <div>
            <p className="eyebrow">Chain Reaction</p>
            <h1>Custom Local Multiplayer</h1>
          </div>
          <button type="button" onClick={handleReset}>
            Reset
          </button>
        </header>

        <section className="setup-panel" aria-label="Game setup">
          <label>
            Rows
            <input
              type="number"
              min={2}
              max={14}
              value={setupDraft.rows}
              onChange={(event) =>
                setSetupDraft((prev) => ({
                  ...prev,
                  rows: Number(event.target.value),
                }))
              }
            />
          </label>
          <label>
            Columns
            <input
              type="number"
              min={2}
              max={14}
              value={setupDraft.cols}
              onChange={(event) =>
                setSetupDraft((prev) => ({
                  ...prev,
                  cols: Number(event.target.value),
                }))
              }
            />
          </label>
          <label>
            Players
            <select
              value={setupDraft.playerCount}
              onChange={(event) =>
                setSetupDraft((prev) => ({
                  ...prev,
                  playerCount: Number(event.target.value),
                }))
              }
            >
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
            </select>
          </label>
          <button type="button" onClick={handleStartGame}>
            Start New Game
          </button>
        </section>

        <section className="player-strip" aria-label="Players">
          {gameState.players.map((player) => (
            <span
              key={player}
              className={`player-pill player-pill-${player} ${
                !winner && currentPlayer === player ? 'is-active' : ''
              }`}
            >
              {PLAYER_LABEL[player]}
            </span>
          ))}
        </section>

        <div className="status-row">
          {winner ? (
            <p className="status status-win">{PLAYER_LABEL[winner]} wins!</p>
          ) : (
            <p className={`status status-${currentPlayer}`}>
              {PLAYER_LABEL[currentPlayer]}'s turn
            </p>
          )}
        </div>

        <Board
          board={gameState.board}
          disabled={Boolean(winner)}
          onCellClick={handleCellClick}
        />

        {errorMessage && (
          <p className="error-box" role="alert">
            {errorMessage}
          </p>
        )}
      </section>
    </main>
  )
}

export default App
