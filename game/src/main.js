// Wiring: boot the game, run the round timer, advance stages after a solve.
// The timer ticks every 250 ms and only touches the timer bar, so typing
// never loses focus. A staged ?shot= state freezes the timer for screenshots.
const params = new URLSearchParams(window.location.search);
const seedText = params.get('seed') || '1';
const gameState = newGame(seedText);

const shotName = params.get('shot');
if (shotName) stageShot(shotName, gameState);

wireInput(gameState);
renderAll(gameState);

window.setInterval(() => {
  if (gameState.screen !== 'play') return;
  if (gameState.advanceAt > 0) {
    if (Date.now() >= gameState.advanceAt) {
      advanceStage(gameState);
      renderAll(gameState);
    }
    return;
  }
  if (!gameState.timerRunning) return;
  gameState.timeLeft = Math.max(0, gameState.timeLeft - 0.25);
  updateTimer(gameState);
  if (gameState.timeLeft <= 0) {
    timeoutRound(gameState);
    renderAll(gameState);
  }
}, 250);
