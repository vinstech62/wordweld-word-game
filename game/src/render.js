// All DOM rendering: title / how-to panel, letter tiles, HUD, feedback flashes,
// round-done and game-over screens. Rendering reads state; it never changes it.
function el(html) {
  const wrap = document.createElement('div');
  wrap.innerHTML = html.trim();
  return wrap.firstElementChild;
}

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderAll(state) {
  renderHud(state);
  const screen = document.getElementById('screen');
  screen.innerHTML = '';
  if (state.screen === 'title') screen.appendChild(renderTitle(state));
  else if (state.screen === 'play') screen.appendChild(renderPlay(state));
  else if (state.screen === 'roundDone') screen.appendChild(renderRoundDone(state));
  else screen.appendChild(renderGameOver(state));
  const input = document.getElementById('answer-input');
  if (input) input.focus();
}

function renderHud(state) {
  const hud = document.getElementById('hud');
  const playing = state.screen === 'play' || state.screen === 'roundDone';
  hud.classList.toggle('hud-hidden', !playing);
  document.getElementById('hud-round').textContent = playing
    ? 'Round ' + (state.roundIndex + 1) + ' / ' + CONFIG.roundsPerGame
    : 'WORDWELD';
  document.getElementById('hud-score').textContent = 'Score ' + state.score;
  document.getElementById('hud-streak').textContent = 'Streak ×' + streakMultiplier(state.streak) + ' (' + state.streak + ')';
  document.getElementById('hud-stage').textContent = playing ? STAGE_LABELS[state.stage] : '';
  updateTimer(state);
}

// Timer bar only: called on every tick so typing never loses focus.
function updateTimer(state) {
  const bar = document.getElementById('timer-fill');
  const label = document.getElementById('timer-text');
  if (!bar || !label) return;
  const fraction = Math.max(0, state.timeLeft / CONFIG.secondsPerRound);
  bar.style.width = (fraction * 100).toFixed(1) + '%';
  bar.classList.toggle('timer-low', state.timeLeft <= 10);
  label.textContent = Math.ceil(state.timeLeft) + 's';
}

function renderTitle() {
  return el(
    '<section class="panel title-panel">' +
      '<h1 class="game-title">WORD<span class="weld-mark">WELD</span></h1>' +
      '<p class="tagline">Unscramble two words — then weld them into one.</p>' +
      '<div class="howto">' +
      '<h2>How to play</h2>' +
      '<ol>' +
      '<li><strong>Unscramble</strong> the first word from its jumbled tiles.</li>' +
      '<li><strong>Unscramble</strong> the second word the same way.</li>' +
      '<li><strong>WELD!</strong> Type the two words joined into one compound word.</li>' +
      '</ol>' +
      '<p class="twist">The twist: every round hides a compound word. ' +
      '<strong>SUN + FLOWER = SUNFLOWER.</strong> ' +
      'Solve both halves, then weld them — the weld scores double.</p>' +
      '<p class="controls"><strong>Controls:</strong> type your answer, <strong>Enter</strong> to submit · ' +
      '<strong>H</strong> for a hint (−10 pts) · 30 seconds a round · 3 tries per stage.</p>' +
      '<p class="scoring">Each stage: 50 pts + up to 50 time bonus. Solve whole rounds in a row ' +
      'and your streak multiplies the round — ×2, then ×3.</p>' +
      '</div>' +
      '<button class="big-btn" data-action="start">Start welding</button>' +
      '<p class="press-enter">or press Enter · 10 rounds, about 5 minutes</p>' +
      '</section>',
  );
}

function renderPlay(state) {
  const pair = currentPair(state);
  const answer = stageAnswer(state);
  const section = el('<section class="panel play-panel"></section>');

  const weldBanner = state.stage === 2
    ? '<div class="weld-banner">WELD! Both words solved — join them into one word.</div>'
    : '';
  const solvedLine = state.solvedWords.length > 0
    ? '<div class="solved-line">' + state.solvedWords.map((w, i) => {
        if (!w) return '<span class="solved-word missed">?</span>';
        return '<span class="solved-word">' + escapeHtml(w) + '</span>';
      }).join('<span class="weld-plus">+</span>') +
      (state.stage === 2 ? '<span class="weld-plus">=</span><span class="solved-word weld-target">?</span>' : '') +
      '</div>'
    : '';

  const tiles = state.stage < 2
    ? '<div class="tiles" id="tiles">' + stageScrambled(state).split('').map((letter) =>
        '<span class="tile">' + escapeHtml(letter) + '</span>').join('') + '</div>'
    : '<div class="tiles weld-tiles"><span class="tile weld-tile">' + escapeHtml(pair.a) + '</span>' +
      '<span class="weld-plus big">+</span>' +
      '<span class="tile weld-tile">' + escapeHtml(pair.b) + '</span></div>';

  const hints = state.hintLetters.length > 0
    ? '<div class="hint-clues">' + state.hintLetters.slice().sort((a, b) => a - b).map((i) =>
        '<span class="hint-clue">Letter ' + (i + 1) + ' is “' + escapeHtml(answer[i]) + '”</span>').join('') + '</div>'
    : '';

  const feedback = state.feedback
    ? '<p class="feedback feedback-' + state.feedback.kind + '">' + escapeHtml(state.feedback.text) + '</p>'
    : '<p class="feedback feedback-none">&nbsp;</p>';

  section.innerHTML =
    '<h2 class="stage-title">' + STAGE_LABELS[state.stage] + '</h2>' +
    weldBanner + solvedLine + tiles + hints +
    '<div class="answer-row">' +
    '<input id="answer-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" ' +
    'maxlength="' + answer.length + '" placeholder="Type the word…" value="' + escapeHtml(state.typed) + '">' +
    '<button class="btn" data-action="submit">Submit ⏎</button>' +
    '<button class="btn btn-ghost" data-action="hint">Hint (H) −10</button>' +
    '</div>' + feedback +
    '<p class="stage-note">' + stageNote(state) + '</p>';
  return section;
}

function stageNote(state) {
  if (state.stage === 0) return 'First half of the compound word — unscramble the tiles.';
  if (state.stage === 1) return 'Second half — one more word, then you weld.';
  return 'Type the full compound word: the two solved words joined together.';
}

function renderRoundDone(state) {
  const pair = currentPair(state);
  const solvedText = state.roundSolved ? 'Round solved!' : 'Round over — not all stages solved.';
  const bonusLine = state.lastBonus > 0
    ? '<p class="bonus-line">Streak bonus +' + state.lastBonus + ' (×' + state.lastMultiplier + ')</p>'
    : '';
  const answersLine = state.roundSolved
    ? '<p class="answers-line">' + escapeHtml(pair.a) + ' + ' + escapeHtml(pair.b) + ' = <strong>' + escapeHtml(compoundOf(pair)) + '</strong></p>'
    : '<p class="answers-line">The round was ' + escapeHtml(pair.a) + ' + ' + escapeHtml(pair.b) + ' = <strong>' + escapeHtml(compoundOf(pair)) + '</strong></p>';
  const isLast = state.roundIndex + 1 >= CONFIG.roundsPerGame;
  return el(
    '<section class="panel done-panel">' +
    '<h2>' + solvedText + '</h2>' +
    answersLine +
    '<p class="round-points">Round points: <strong>+' + state.roundPoints + '</strong></p>' +
    bonusLine +
    '<p class="streak-line">Score: <strong>' + state.score + '</strong> · Streak: <strong>' + state.streak + '</strong> round' + (state.streak === 1 ? '' : 's') + '</p>' +
    '<button class="big-btn" data-action="next">' + (isLast ? 'See my final score' : 'Next round') + '</button>' +
    '<p class="press-enter">or press Enter</p>' +
    '</section>',
  );
}

function renderGameOver(state) {
  saveBestScore(state.score);
  const best = Math.max(bestScore(), state.score);
  return el(
    '<section class="panel over-panel">' +
    '<h2>Game over!</h2>' +
    '<p class="final-score">Final score: <strong>' + state.score + '</strong></p>' +
    '<ul class="final-stats">' +
    '<li><span>Rounds solved:</span><strong>' + state.roundsSolved + ' / ' + CONFIG.roundsPerGame + '</strong></li>' +
    '<li><span>Best streak:</span><strong>' + state.bestStreak + ' round' + (state.bestStreak === 1 ? '' : 's') + '</strong></li>' +
    '<li><span>Best score:</span><strong>' + best + '</strong></li>' +
    '</ul>' +
    '<p class="over-note">Ten compound words, welded. Play again with a new seed for a fresh order.</p>' +
    '<button class="big-btn" data-action="restart">Play again</button>' +
    '<p class="press-enter">or press R</p>' +
    '</section>',
  );
}

// Green flash + floating "+points" over the tiles after a correct guess.
function showPointsPopup(state) {
  const tiles = document.getElementById('tiles');
  if (!tiles) return;
  const popup = document.createElement('span');
  popup.className = 'points-popup';
  popup.textContent = '+' + state.lastPoints;
  tiles.appendChild(popup);
  window.setTimeout(() => popup.remove(), 950);
}

// Tile flip on solve, red shake on a miss.
function flashTiles(kind) {
  const tiles = document.getElementById('tiles');
  if (!tiles) return;
  tiles.classList.remove('tiles-good', 'tiles-bad');
  void tiles.offsetWidth;
  tiles.classList.add(kind === 'good' ? 'tiles-good' : 'tiles-bad');
}

// A small confetti burst when a weld lands.
function confettiBurst() {
  const host = document.getElementById('screen');
  if (!host) return;
  const colors = ['#c2410c', '#d9a441', '#15803d', '#2563eb', '#db2777'];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = (30 + Math.random() * 40) + '%';
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
    piece.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
    host.appendChild(piece);
    window.setTimeout(() => piece.remove(), 1600);
  }
}
