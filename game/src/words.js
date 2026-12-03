// The ten compound pairs, hand-authored. Each round hides one pair: the player
// unscrambles both halves, then welds them into the compound word.
const WORD_PAIRS = [
  { a: 'SUN', b: 'FLOWER' },
  { a: 'RAIN', b: 'BOW' },
  { a: 'BUTTER', b: 'FLY' },
  { a: 'FIRE', b: 'FLY' },
  { a: 'STAR', b: 'FISH' },
  { a: 'MOON', b: 'LIGHT' },
  { a: 'SNOW', b: 'MAN' },
  { a: 'CUP', b: 'CAKE' },
  { a: 'KEY', b: 'BOARD' },
  { a: 'BOOK', b: 'SHELF' },
];

function compoundOf(pair) {
  return pair.a + pair.b;
}

// Shuffle a word's letters with the game's RNG. Never returns the word itself,
// and never returns a one-letter rotation of it either.
function scrambleWord(word, rng) {
  const letters = word.split('');
  let scrambled = word;
  let guard = 0;
  while ((scrambled === word || isRotation(scrambled, word)) && guard < 40) {
    rng.shuffle(letters);
    scrambled = letters.join('');
    guard++;
  }
  return scrambled;
}

function isRotation(candidate, word) {
  if (candidate.length !== word.length) return false;
  return (word + word).indexOf(candidate) !== -1 && candidate !== word;
}
