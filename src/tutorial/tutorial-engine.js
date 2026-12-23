const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'];

export function createTutorialEngine({ root, onFinish }) {
  let activeTutorial = null;
  let stepIndex = 0;
  let overlay = null;
  let bar = null;
  let cleanupListener = null;
  let pendingTimer = null;

  function ensureElements() {
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'tutorial-pin';
      overlay.hidden = true;
      document.body.appendChild(overlay);
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'tutorial-bar';
      bar.hidden = true;
      document.body.appendChild(bar);
    }
  }

  function clearStepListener() {
    if (cleanupListener) {
      cleanupListener();
      cleanupListener = null;
    }
  }

  function positionPin(target) {
    if (!overlay || !target) return;
    const rect = target.getBoundingClientRect();
    const pinW = overlay.offsetWidth || 220;
    const pinH = overlay.offsetHeight || 36;
    const preferRight = rect.right + pinW + 16 < window.innerWidth;
    if (preferRight) {
      overlay.style.top = `${Math.max(8, Math.min(window.innerHeight - pinH - 8, rect.top + rect.height / 2 - pinH / 2))}px`;
      overlay.style.left = `${rect.right + 8}px`;
    } else {
      const belowTop = rect.bottom + 8;
      const top = belowTop + pinH < window.innerHeight - 56 ? belowTop : Math.max(8, rect.top - pinH - 8);
      overlay.style.top = `${top}px`;
      overlay.style.left = `${Math.max(8, Math.min(window.innerWidth - pinW - 8, rect.left))}px`;
    }
  }

  function renderStep() {
    clearStepListener();
    if (!activeTutorial) return;
    const step = activeTutorial.steps[stepIndex];
    if (!step) {
      stop(true);
      return;
    }

    const target = root.querySelector(step.selector);
    if (!target) {
      stop(false);
      return;
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    const num = CIRCLED[stepIndex] || String(stepIndex + 1);
    overlay.innerHTML = `<span class="tutorial-num">${num}</span><span class="tutorial-arrow">←</span><span class="tutorial-hint">${step.hint}</span>`;
    overlay.hidden = false;
    positionPin(target);

    bar.innerHTML = `
      <span class="tutorial-bar-title">${activeTutorial.title} (${stepIndex + 1}/${activeTutorial.steps.length})</span>
      <div class="tutorial-bar-actions">
        ${stepIndex > 0 ? '<button type="button" class="manual-btn" data-tut="prev">이전</button>' : ''}
        <button type="button" class="manual-btn" data-tut="restart">처음</button>
        <button type="button" class="manual-btn" data-tut="stop">종료</button>
      </div>
    `;
    bar.hidden = false;
    bar.querySelector('[data-tut="prev"]')?.addEventListener('click', () => {
      stepIndex = Math.max(0, stepIndex - 1);
      renderStep();
    });
    bar.querySelector('[data-tut="restart"]')?.addEventListener('click', () => {
      stepIndex = 0;
      renderStep();
    });
    bar.querySelector('[data-tut="stop"]')?.addEventListener('click', () => stop(false));

    const advance = () => {
      if (pendingTimer) clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => {
        pendingTimer = null;
        if (!activeTutorial) return;
        stepIndex += 1;
        renderStep();
      }, 120);
    };
    const eventName = target.tagName === 'SELECT' ? 'change' : 'click';
    target.addEventListener(eventName, advance, { once: true });
    cleanupListener = () => target.removeEventListener(eventName, advance);
  }

  function start(tutorial) {
    ensureElements();
    activeTutorial = tutorial;
    stepIndex = 0;
    renderStep();
  }

  function stop(completed = false) {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    clearStepListener();
    if (overlay) overlay.hidden = true;
    if (bar) bar.hidden = true;
    const finished = activeTutorial;
    activeTutorial = null;
    if (completed && finished && onFinish) onFinish(finished);
  }

  window.addEventListener('resize', () => {
    if (!activeTutorial) return;
    const step = activeTutorial.steps[stepIndex];
    const target = step ? root.querySelector(step.selector) : null;
    if (target) positionPin(target);
  });

  return { start, stop };
}
