import { HELP_TOPICS } from '../../data/help/help-topics.js';

function renderInlineHtml(topic) {
  const opts = Array.isArray(topic.options)
    ? `<ul>${topic.options.map((o) => `<li>${o}</li>`).join('')}</ul>`
    : '';
  return `<strong>${topic.title}</strong><div>${topic.purpose}</div><div style="margin-top:4px;">${topic.usage}</div>${opts}${topic.tips ? `<div style="margin-top:4px;opacity:.9;">💡 ${topic.tips}</div>` : ''}`;
}

export function injectHelpButtons(root) {
  const inlineFlowControls = [
    ['#sr-development-style', '<strong>진행 성향</strong> · 정적(대화·감정 위주) / 균형(대화·행동 조화) / 동적(행동·변화 위주)'],
    ['#sr-world-direction', '<strong>세계 방향</strong> · 자연스럽게(중립) / 긍정적으로(호의·도움) / 적대적으로(압박·방해)'],
    ['#sr-relationship-direction', '<strong>관계 방향</strong> · 상황 변화(대화 따라 변동) / 호의적(기본 우호) / 적대적(거리·경계)'],
    ['#sr-world-agency', '<strong>세계 능동성</strong> · 켜면 주변 인물들도 자기 목적대로 움직입니다. 대화에 집중하려면 꺼두세요.'],
  ];

  for (const [sel, html] of inlineFlowControls) {
    const ctrl = root.querySelector(sel);
    if (!ctrl) continue;
    const host = ctrl.closest('div, .sr-flow-inline-check, .sr-control-card') || ctrl.parentElement;
    if (!host || host.querySelector('.manual-inline-help[data-always-open]')) continue;
    const note = document.createElement('div');
    note.className = 'manual-inline-help';
    note.dataset.alwaysOpen = 'true';
    note.style.margin = '4px 0 8px';
    note.style.padding = '6px 9px';
    note.innerHTML = html;
    host.appendChild(note);
  }

  const targets = [
    ['#sr-tab-results > section:nth-child(2) > h3', 'results-emotion'],
    ['#sr-tab-results > section:nth-child(3) > h3', 'results-summary'],
    ['#sr-world-turn-results', 'results-world', 'details-summary'],
    ['#sr-character-turn-results', 'results-character', 'details-summary'],
    ['#sr-world-profile', 'flow-world', 'closest-card-title'],
    ['#sr-advanced-enabled', 'flow-advanced', 'closest-card-title'],
    ['#sr-tab-conflict h3', 'conflict-panel'],
    ['#sr-tab-characters h3', 'characters-panel'],
    ['#sr-tab-backlog h3', 'backlog-panel'],
    ['#sr-tab-settings h3', 'settings-panel'],
  ];

  for (const [selector, topicId, mode] of targets) {
    const el = root.querySelector(selector);
    const topic = HELP_TOPICS[topicId];
    if (!el || !topic) continue;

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
    btn.title = `${topic.title} 설명 보기`;
    btn.setAttribute('aria-label', `${topic.title} 설명 보기`);
    btn.textContent = '?';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const container = anchor.closest('section, .sr-control-card, .sr-summary-card, details') || anchor.parentElement;
      const existing = container.querySelector(`.manual-inline-help[data-help-box="${topicId}"]`);
      if (existing) {
        existing.remove();
        return;
      }
      const box = document.createElement('div');
      box.className = 'manual-inline-help';
      box.dataset.helpBox = topicId;
      box.innerHTML = renderInlineHtml(topic);
      anchor.insertAdjacentElement('afterend', box);
    });
    anchor.appendChild(btn);
  }
}
