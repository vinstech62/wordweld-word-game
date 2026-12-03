// Game state machine: title -> play stages -> round-done -> game-over.
// Pure state transitions live here; rendering and input live elsewhere.
function newGame(seedText) {
  const rng = makeRng(seedText);
  const order = rng.shuffle(WORD_PAIRS.map((_, i) => i));
  return {
    screen: 'title',
    seed: seedText,
    rng,
    order,
    roundIndex: 0,
    stage: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    roundsSolved: 0,
    roundPoints: 0,
    roundSolved: true,
    timeLeft: CONFIG.secondsPerRound,
    attemptsLeft: CONFIG.attemptsPerStage,
    solvedWords: [],
    current: null,
    feedback: null,
    hintLetters: [],
    typed: '',
    timerRunning: false,
    advanceAt: 0,
    waitingAdvance: false,
    lastPoints: 0,
    lastBonus: 0,
    lastMultiplier: 1,
  };
}

function currentPair(state) {
  return WORD_PAIRS[state.order[state.roundIndex]];
}

// The answer the player must type at the current stage.
function stageAnswer(state) {
  const pair = currentPair(state);
  if (state.stage === 0) return pair.a;
  if (state.stage === 1) return pair.b;
  return compoundOf(pair);
}

// The scrambled tiles shown at the current stage.
function stageScrambled(state) {
  if (state.stage === 2) return '';
  return state.stage === 0 ? state.current.scrambledA : state.current.scrambledB;
}

function startRound(state) {
  const pair = currentPair(state);
  state.current = {
    scrambledA: scrambleWord(pair.a, state.rng),
    scrambledB: scrambleWord(pair.b, state.rng),
  };
  state.stage = 0;
  state.solvedWords = [];
  state.roundPoints = 0;
  state.roundSolved = true;
  state.timeLeft = CONFIG.secondsPerRound;
  state.attemptsLeft = CONFIG.attemptsPerStage;
  state.feedback = null;
  state.hintLetters = [];
  state.typed = '';
  state.advanceAt = 0;
  state.waitingAdvance = false;
  state.timerRunning = true;
}

function startGame(state) {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.roundsSolved = 0;
  state.roundIndex = 0;
  state.screen = 'play';
  startRound(state);
}

// Points for a solved stage: 50 base + up to 50 time bonus, weld stage doubled.
function stagePoints(state) {
  const timeBonus = Math.round((state.timeLeft / CONFIG.secondsPerRound) * CONFIG.timeBonusMax);
  const base = CONFIG.stagePoints + timeBonus;
  return state.stage === 2 ? base * CONFIG.weldMultiplier : base;
}

// Returns 'solved' | 'wrong' | 'failed' | 'ignored'.
function submitGuess(state, rawGuess) {
  if (state.screen !== 'play' || state.advanceAt > 0 || state.waitingAdvance) return 'ignored';
  const guess = String(rawGuess || '').trim().toUpperCase();
  if (guess.length === 0) return 'ignored';
  const answer = stageAnswer(state);
  if (guess === answer) {
    const points = stagePoints(state);
    state.score += points;
    state.roundPoints += points;
    state.lastPoints = points;
    state.solvedWords.push(answer);
    state.feedback = { kind: 'good', text: 'Correct! +' + points + ' points' };
    state.advanceAt = Date.now() + 900;
    state.timerRunning = false;
    return 'solved';
  }
  state.attemptsLeft -= 1;
  if (state.attemptsLeft <= 0) {
    state.roundSolved = false;
    state.solvedWords.push('');
    state.feedback = {
      kind: 'bad',
      text: 'Out of tries — the answer was ' + answer + '. Press Enter to continue.',
    };
    state.waitingAdvance = true;
    state.timerRunning = false;
    return 'failed';
  }
  state.feedback = {
    kind: 'bad',
    text: 'Not quite — try again · ' + state.attemptsLeft + (state.attemptsLeft === 1 ? ' try' : ' tries') + ' left',
  };
  return 'wrong';
}

// Move to the next stage, or finish the round when the weld is done.
function advanceStage(state) {
  state.advanceAt = 0;
  state.waitingAdvance = false;
  state.typed = '';
  state.feedback = null;
  state.hintLetters = [];
  if (state.stage < 2) {
    state.stage += 1;
    state.attemptsLeft = CONFIG.attemptsPerStage;
    state.timerRunning = true;
    return 'stage';
  }
  return finishRound(state);
}

function finishRound(state) {
  state.timerRunning = false;
  if (state.roundSolved) {
    state.roundsSolved += 1;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
  } else {
    state.streak = 0;
  }
  const mult = streakMultiplier(state.streak);
  state.lastMultiplier = mult;
  state.lastBonus = state.roundSolved ? state.roundPoints * (mult - 1) : 0;
  state.score += state.lastBonus;
  state.roundPoints += state.lastBonus;
  state.screen = 'roundDone';
  return 'roundDone';
}

// The 30-second clock ran out: the round ends with what it earned so far.
function timeoutRound(state) {
  if (state.screen !== 'play') return;
  state.timerRunning = false;
  state.roundSolved = false;
  state.streak = 0;
  state.lastMultiplier = 1;
  state.lastBonus = 0;
  const pair = currentPair(state);
  state.feedback = {
    kind: 'bad',
    text: "Time's up! The round was " + pair.a + ' + ' + pair.b + ' = ' + compoundOf(pair) + '.',
  };
  state.screen = 'roundDone';
}

function nextRound(state) {
  if (state.roundIndex + 1 >= CONFIG.roundsPerGame) {
    state.screen = 'over';
    state.timerRunning = false;
    return 'over';
  }
  state.roundIndex += 1;
  state.screen = 'play';
  startRound(state);
  return 'play';
}

// Reveal one unrevealed letter of the current answer. Costs 10 points.
function useHint(state) {
  if (state.screen !== 'play' || state.advanceAt > 0 || state.waitingAdvance) return null;
  const answer = stageAnswer(state);
  const hidden = [];
  for (let i = 0; i < answer.length; i++) {
    if (state.hintLetters.indexOf(i) === -1) hidden.push(i);
  }
  if (hidden.length === 0) return null;
  const pick = hidden[state.rng.int(hidden.length)];
  state.hintLetters.push(pick);
  state.score = Math.max(0, state.score - CONFIG.hintCost);
  const clue = 'Hint: letter ' + (pick + 1) + ' is "' + answer[pick] + '" (−' + CONFIG.hintCost + ' pts)';
  state.feedback = { kind: 'info', text: clue };
  return clue;
}

function bestScore() {
  try {
    return Number(window.localStorage.getItem(CONFIG.bestScoreKey) || 0) || 0;
  } catch (e) {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    if (score > bestScore()) window.localStorage.setItem(CONFIG.bestScoreKey, String(score));
  } catch (e) {
    // Storage unavailable (private mode): best score just does not persist.
  }
}
