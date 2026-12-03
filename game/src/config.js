// WORDWELD tuning, palette and copy: one place for every number the game plays by.
const CONFIG = {
  roundsPerGame: 10,
  secondsPerRound: 30,
  attemptsPerStage: 3,
  hintCost: 10,
  stagePoints: 50,
  timeBonusMax: 50,
  weldMultiplier: 2,
  bestScoreKey: 'wordweld-best-score',
  palette: {
    paper: '#f7ead7',
    paperSoft: '#fff8e7',
    ink: '#2b2118',
    inkSoft: '#6b543a',
    accent: '#c2410c',
    accentDeep: '#9a3412',
    gold: '#d9a441',
    good: '#15803d',
    bad: '#b91c1c',
  },
  fonts: {
    display: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
    body: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
  },
};

// The three stages of every round, in order.
const STAGE_LABELS = ['Unscramble 1 of 2', 'Unscramble 2 of 2', 'WELD!'];

// Streak multiplier: 2 solved rounds in a row doubles a round, 4 triples it.
function streakMultiplier(streak) {
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}
