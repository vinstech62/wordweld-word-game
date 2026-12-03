// Keyboard + mouse: typing, Enter to submit, H for a hint, R to restart,
// every button clickable. One delegated click handler, one key handler.
function wireInput(state) {
  const app = document.getElementById('app');

  app.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    handleAction(state, button.getAttribute('data-action'));
  });

  app.addEventListener('input', (event) => {
    if (event.target.id === 'answer-input') {
      state.typed = event.target.value.toUpperCase();
      event.target.value = state.typed;
    }
  });

  document.addEventListener('keydown', (event) => {
    const typing = event.target && event.target.id === 'answer-input';
    if (event.key === 'Enter') {
      event.preventDefault();
      if (state.screen === 'title') handleAction(state, 'start');
      else if (state.screen === 'play') handleAction(state, 'submit');
      else if (state.screen === 'roundDone') handleAction(state, 'next');
      else if (state.screen === 'over') handleAction(state, 'restart');
      return;
    }
    if (typing) return;
    if ((event.key === 'h' || event.key === 'H') && state.screen === 'play') {
      handleAction(state, 'hint');
    } else if ((event.key === 'r' || event.key === 'R') && state.screen === 'over') {
      handleAction(state, 'restart');
    }
  });
}

function handleAction(state, action) {
  if (action === 'start') {
    startGame(state);
    renderAll(state);
  } else if (action === 'submit') {
    if (state.waitingAdvance) {
      advanceStage(state);
      renderAll(state);
      return;
    }
    const input = document.getElementById('answer-input');
    const guess = input ? input.value : state.typed;
    const result = submitGuess(state, guess);
    if (result === 'solved') {
      flashTiles('good');
      showPointsPopup(state);
      if (state.stage === 2) confettiBurst();
      renderHud(state);
      renderFeedback(state);
    } else if (result === 'wrong' || result === 'failed') {
      flashTiles('bad');
      renderFeedback(state);
      if (input) {
        input.value = '';
        state.typed = '';
        input.focus();
      }
    }
  } else if (action === 'hint') {
    if (useHint(state)) {
      renderHud(state);
      renderFeedback(state);
    }
  } else if (action === 'next') {
    nextRound(state);
    renderAll(state);
  } else if (action === 'restart') {
    startGame(state);
    renderAll(state);
  }
}

// Refresh just the feedback line + HUD after a guess, without rebuilding
// the input (so the player's focus and typed text survive a wrong guess).
function renderFeedback(state) {
  renderHud(state);
  const line = document.querySelector('.feedback');
  if (!line || !state.feedback) return;
  line.className = 'feedback feedback-' + state.feedback.kind;
  line.textContent = state.feedback.text;
  const hints = document.querySelector('.hint-clues');
  if (hints && state.hintLetters.length > 0) {
    const answer = stageAnswer(state);
    hints.innerHTML = state.hintLetters.slice().sort((a, b) => a - b).map((i) =>
      '<span class="hint-clue">Letter ' + (i + 1) + ' is “' + escapeHtml(answer[i]) + '”</span>').join('');
  }
}
