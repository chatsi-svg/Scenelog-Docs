import { HELP_TOPICS } from '../../data/help/help-topics.js';

export function injectHelpButtons(root, onOpenTopic) {
  const targets = [
    ['#sr-tab-results > section:nth-child(2) > h3', 'results-emotion'],
    ['#sr-tab-results > section:nth-child(3) > h3', 'results-summary'],
    ['#sr-world-turn-results', 'results-world', 'details-summary'],
    ['#sr-character-turn-results', 'results-character', 'details-summary'],
    ['#sr-tab-flow h3', 'flow-basic'],
    ['#sr-world-profile', 'flow-world', 'closest-card-title'],
    ['#sr-advanced-enabled', 'flow-advanced', 'closest-card-title'],
    ['#sr-tab-conflict h3', 'conflict-panel'],
    ['#sr-tab-characters h3', 'characters-panel'],
    ['#sr-tab-backlog h3', 'backlog-panel'],
    ['#sr-tab-settings h3', 'settings-panel'],
  ];

  for (const [selector, topicId, mode] of targets) {
    const el = root.querySelector(selector);
    if (!el || !HELP_TOPICS[topicId]) continue;

    let anchor = el;
    if (mode === 'details-summary') {
      anchor = el.closest('details')?.querySelector('summary') || el;
    } else if (mode === 'closest-card-title') {
      anchor = el.closest('section, .sr-control-card')?.querySelector('h3, label') || el;
    }

    if (!anchor || anchor.querySelector(`.manual-help-btn[data-help-topic="${topicId}"]`)) continue;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'manual-help-btn';
    btn.dataset.helpTopic = topicId;
    btn.title = `${HELP_TOPICS[topicId].title} 설명 보기`;
    btn.setAttribute('aria-label', `${HELP_TOPICS[topicId].title} 설명 보기`);
    btn.textContent = '?';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onOpenTopic(HELP_TOPICS[topicId]);
    });
    anchor.appendChild(btn);
  }
}
