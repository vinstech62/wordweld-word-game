// Screenshot staging: ?shot=start|play|weld|end presets a REAL game state
// through the same state functions normal play uses — never a fake screen.
// The timer is frozen in staged states so screenshots are stable.
function stageShot(name, state) {
  if (name === 'start') {
    state.screen = 'title';
    return 'title';
  }
  if (name === 'play') {
    startGame(state);
    state.roundIndex = 2;
    state.score = 150;
    state.streak = 2;
    startRound(state);
    state.stage = 0;
    state.typed = 'BUTT';
    state.attemptsLeft = 2;
    state.timeLeft = 18;
    state.feedback = { kind: 'bad', text: 'Not quite — try again · 2 tries left' };
    state.timerRunning = false;
    return 'play';
  }
  if (name === 'weld') {
    startGame(state);
    state.roundIndex = 2;
    state.score = 240;
    state.streak = 2;
    startRound(state);
    state.stage = 2;
    state.solvedWords = ['BUTTER', 'FLY'];
    state.typed = 'BUTTERFL';
    state.timeLeft = 12;
    state.feedback = { kind: 'info', text: 'Both words solved — now WELD them into one!' };
    state.timerRunning = false;
    return 'weld';
  }
  if (name === 'end') {
    startGame(state);
    state.roundIndex = 9;
    state.score = 1240;
    state.streak = 3;
    state.bestStreak = 5;
    state.roundsSolved = 8;
    state.screen = 'over';
    state.timerRunning = false;
    return 'over';
  }
  return null;
}
