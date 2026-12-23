import { dialogTemplate } from './dialog-template.js';
import { createInitialMockState } from '../../data/mock/scenelog-mock.js';
import { injectHelpButtons } from '../help/help-injector.js';
import { HELP_TOPICS } from '../../data/help/help-topics.js';
import { TUTORIALS } from '../../data/tutorials/tutorials.js';
import { createTutorialEngine } from '../tutorial/tutorial-engine.js';
import { WORLD_DIRECTIONS, RELATIONSHIP_DIRECTIONS, PROGRESSION_MODES, JUDGMENT_STYLES, DEVELOPMENT_STYLES, PACE_OPTIONS } from '../decision/settings.js';
import { ADVANCED_STYLES, ADVANCED_ELEMENTS } from '../world/advanced-library.js';

const escapeHtml = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const optionsHtml = (entries, selected) => {
  const list = Array.isArray(entries) ? entries : Object.entries(entries || {});
  return list.map(([value, label]) => `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('');
};
const PHYSICAL_PACES = { slow: '느리게', medium: '보통', fast: '빠르게' };

let state = createInitialMockState();

const dialog = document.getElementById('scene-reader-dialog');
const infoModal = document.getElementById('manual-info-dialog');

function renderDialog() {
  dialog.innerHTML = dialogTemplate({
    optionsHtml,
    escapeHtml,
    WORLD_DIRECTIONS,
    RELATIONSHIP_DIRECTIONS,
    PROGRESSION_MODES,
    JUDGMENT_STYLES,
    DEVELOPMENT_STYLES,
    PACE_OPTIONS,
    PHYSICAL_PACES,
    ADVANCED_STYLES,
    ADVANCED_ELEMENTS,
  });
  const mascot = dialog.querySelector('.sr-header-mascot');
  if (mascot) mascot.src = './assets/mascot-face.webp';

  bindWorkspaceAndTabs();
  bindHeaderActions();
  populateMockData();
  bindMockPopups();
  injectHelpButtons(dialog, (topic) => {
    openInfoModal(
      topic.title,
      `<div class="manual-help-section"><strong>무엇을 하는 기능인가요?</strong><p>${topic.purpose}</p></div>
       <div class="manual-help-section"><strong>어떻게 쓰나요?</strong><p>${topic.usage}</p></div>
       <div class="manual-help-section"><strong>알아두면 좋은 점</strong><p>${topic.tips}</p></div>`
    );
  });
  updateNarrowState();
}

function updateNarrowState() {
  const w = dialog.getBoundingClientRect().width;
  dialog.dataset.narrow = w < 640 ? 'true' : 'false';
  dialog.dataset.veryNarrow = w < 480 ? 'true' : 'false';
}

function bindWorkspaceAndTabs() {
  const wsButtons = [...dialog.querySelectorAll('[data-sr-workspace]')];
  const subTabs = [...dialog.querySelectorAll('[data-sr-tab]')];
  const subPanels = [...dialog.querySelectorAll('.sr-workspace-scene-panel .sr-tab-panel')];
  const sceneNav = dialog.querySelector('.sr-tabs');
  const scenePanel = document.getElementById('sr-workspace-scene-panel');
  const backlogPanel = document.getElementById('sr-tab-backlog');
  const settingsPanel = document.getElementById('sr-tab-settings');
  const settingsBtn = document.getElementById('sr-settings-button');
  const settingsBack = document.getElementById('sr-settings-back');
  const settingsTabs = [...dialog.querySelectorAll('[data-sr-settings-tab]')];
  const settingsSections = [...dialog.querySelectorAll('.sr-settings-section')];
  const wsNav = dialog.querySelector('.sr-workspace-tabs');

  let currentWorkspace = 'scene';
  let currentSceneTab = 'results';

  function showWorkspace(ws) {
    currentWorkspace = ws;
    const isBacklog = ws === 'backlog';
    if (wsNav) wsNav.hidden = false;
    if (sceneNav) sceneNav.hidden = isBacklog;
    if (scenePanel) scenePanel.hidden = isBacklog;
    if (backlogPanel) {
      backlogPanel.hidden = !isBacklog;
      backlogPanel.classList.toggle('active', isBacklog);
    }
    if (settingsPanel) {
      settingsPanel.hidden = true;
      settingsPanel.classList.remove('active');
    }
    settingsBtn?.classList.remove('active');
    wsButtons.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.srWorkspace === ws)));
    if (!isBacklog) showSceneTab(currentSceneTab);
  }

  function showSceneTab(tab) {
    currentSceneTab = tab;
    subTabs.forEach((b) => b.classList.toggle('active', b.dataset.srTab === tab));
    subPanels.forEach((p) => p.classList.toggle('active', p.id === `sr-tab-${tab}`));
  }

  wsButtons.forEach((btn) => btn.addEventListener('click', () => showWorkspace(btn.dataset.srWorkspace)));
  subTabs.forEach((btn) => btn.addEventListener('click', () => showSceneTab(btn.dataset.srTab)));

  settingsBtn?.addEventListener('click', () => {
    if (wsNav) wsNav.hidden = true;
    if (sceneNav) sceneNav.hidden = true;
    if (scenePanel) scenePanel.hidden = true;
    if (backlogPanel) {
      backlogPanel.hidden = true;
      backlogPanel.classList.remove('active');
    }
    if (settingsPanel) {
      settingsPanel.hidden = false;
      settingsPanel.classList.add('active');
    }
    settingsBtn.classList.add('active');
  });

  settingsBack?.addEventListener('click', () => showWorkspace(currentWorkspace));

  settingsTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.srSettingsTab;
      settingsTabs.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      settingsSections.forEach((sec) => {
        sec.hidden = sec.id !== `sr-settings-section-${target}`;
      });
    });
  });
}

function bindHeaderActions() {
  const statusBtn = document.getElementById('sr-status-dot');
  const statusPanel = document.getElementById('sr-current-status-panel');
  statusBtn?.addEventListener('click', () => {
    if (!statusPanel) return;
    statusPanel.hidden = !statusPanel.hidden;
    if (!statusPanel.hidden) {
      statusPanel.innerHTML = `<div class="sr-summary-card"><strong>현재 가상 상태</strong><p class="sr-help">채팅방: ${state.chatRoom} · 장면: ${state.sceneSummary}</p></div>`;
    }
  });

  const behaviorBtns = [...dialog.querySelectorAll('[data-sr-behavior]')];
  behaviorBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.srBehavior === state.behaviorMode);
    btn.addEventListener('click', () => {
      state.behaviorMode = btn.dataset.srBehavior;
      behaviorBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('sr-run')?.addEventListener('click', () => {
    openInfoModal('가상 판독 안내', '<p>매뉴얼 체험 환경에서는 실제 API를 호출하지 않고, 준비된 <strong>김챗시와 김그남(카페)</strong> 예시 판독 결과를 즉시 표시합니다.</p>');
  });
}

function populateMockData() {
  const liveStatus = document.getElementById('sr-live-status');
  if (liveStatus) liveStatus.textContent = state.judgment.statusText;

  const emoBox = document.getElementById('sr-character-emotion-results');
  if (emoBox) {
    emoBox.innerHTML = state.judgment.emotions
      .map((e) => `<div style="margin-bottom:6px;"><strong>${e.name}</strong> · <span>${e.state}</span><div class="sr-help">${e.detail}</div></div>`)
      .join('');
  }

  const summaryBox = document.getElementById('sr-turn-summary');
  if (summaryBox) {
    const s = state.judgment.summary;
    summaryBox.innerHTML = `
      <div><span>장면 상태</span><strong>${s.sceneState}</strong></div>
      <div><span>관계 흐름</span><strong>${s.relationship}</strong></div>
      <div><span>주요 초점</span><strong>${s.primaryFocus}</strong></div>
      <div><span>NPC 경로</span><strong>${s.npcRoute}</strong></div>
    `;
  }

  const worldBox = document.getElementById('sr-world-turn-results');
  if (worldBox) {
    worldBox.innerHTML = state.worldEntries
      .map((w) => `<div style="margin-bottom:6px;"><strong>[${w.status}] ${w.title}</strong><div class="sr-help">${w.ko}</div></div>`)
      .join('');
  }

  const charBox = document.getElementById('sr-character-turn-results');
  if (charBox) {
    const people = [state.characters.character, state.characters.persona, ...state.characters.npcs];
    charBox.innerHTML = people
      .map((p) => {
        const lines = p.records.map((r) => `<li>${r.selected ? '✅' : '▫️'} [${r.type}] ${r.ko}</li>`).join('');
        return `<div style="margin-bottom:8px;"><strong>${p.name}</strong> <span class="sr-help">(${p.kind})</span><ul style="margin:4px 0 0 18px;padding:0;">${lines}</ul></div>`;
      })
      .join('');
  }

  const worldSelect = document.getElementById('sr-world-profile');
  if (worldSelect) {
    worldSelect.innerHTML = state.worldProfiles
      .map((w) => `<option value="${w.id}">${w.name} (${w.entries}개 항목)</option>`)
      .join('');
    worldSelect.value = state.worldProfile;
  }

  const backlogSlot = document.getElementById('sr-backlog-management-slot');
  const backlogStatus = document.getElementById('sr-backlog-screen-status');
  if (backlogStatus) backlogStatus.textContent = `가상 기억 3건 로드됨 · 채팅방: ${state.chatRoom}`;
  if (backlogSlot) {
    backlogSlot.innerHTML = `<div class="sr-summary-card"><h3>저장된 기억 목록 (예시)</h3>${state.memories
      .map((m) => `<div style="margin-bottom:8px;"><strong>${m.title}</strong> <span class="sr-help">(${m.tag})</span><div class="sr-help">${m.text}</div></div>`)
      .join('')}</div>`;
  }
}

function bindMockPopups() {
  const modalTriggers = [
    ['sr-macro-preview', '매크로 미리보기 (가상 예시)', `<pre style="white-space:pre-wrap;font-size:12px;">${state.macroPreview.replaceAll('<', '&lt;')}</pre>`],
    ['sr-preset-position', '프리셋 배치 위치 설정', '<p>실제 확장에서는 SillyTavern 프리셋 내 어느 위치에 씬판독기·세계관·인물·100로그 매크로를 배치할지 선택합니다.</p>'],
    ['sr-embedding-status', '임베딩 현황 (가상 예시)', '<p>현재 파일: <strong>현대 한국 (18개)</strong>, <strong>김그남 (3개)</strong>, <strong>김챗시 (2개)</strong> 임베딩 완료.</p>'],
    ['sr-shared-storage', '공용 저장소 관리', '<p>다른 채팅방과 공유되는 세계관·인물 파일 목록을 확인하고 관리하는 창입니다.</p>'],
    ['sr-room-cleanup', '채팅방 정리', '<p>더 이상 사용하지 않는 채팅방의 씬로그 저장 데이터를 정리하는 창입니다.</p>'],
  ];

  modalTriggers.forEach(([id, title, body]) => {
    document.getElementById(id)?.addEventListener('click', () => openInfoModal(title, body));
  });
}

function openInfoModal(title, html) {
  if (!infoModal) return;
  infoModal.innerHTML = `
    <div class="manual-modal-head">
      <span>${title}</span>
      <button type="button" class="manual-btn" id="manual-modal-close">닫기</button>
    </div>
    <div class="manual-modal-body">${html}</div>
  `;
  infoModal.showModal();
  document.getElementById('manual-modal-close')?.addEventListener('click', () => infoModal.close());
}

document.getElementById('manual-theme-btn')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  state.theme = next;
});

document.getElementById('manual-reset-btn')?.addEventListener('click', () => {
  state = createInitialMockState();
  document.documentElement.dataset.theme = state.theme;
  renderDialog();
});

const tutorialEngine = createTutorialEngine({
  root: dialog,
  onFinish: (finished) => openInfoModal('가이드 완료', `<p><strong>${finished.title}</strong> 가이드를 마쳤습니다. 이제 화면을 자유롭게 탐색해 보세요!</p>`),
});

document.getElementById('manual-search-btn')?.addEventListener('click', () => {
  const items = Object.entries(HELP_TOPICS).map(([id, t]) => ({ id, title: t.title, desc: t.purpose }));
  openInfoModal(
    '기능 검색',
    `<input id="manual-search-input" class="text_pole" type="search" placeholder="예: 세계관, 인물, 갈등, 100로그, 설정..." style="margin-bottom:10px;padding:7px 10px;" />
     <div id="manual-search-list">${items.map((i) => `<div class="sr-summary-card" data-search-item="${i.id}" style="cursor:pointer;"><strong>${i.title}</strong><p class="sr-help">${i.desc}</p></div>`).join('')}</div>`
  );
  const input = document.getElementById('manual-search-input');
  const list = document.getElementById('manual-search-list');
  input?.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    list.querySelectorAll('[data-search-item]').forEach((el) => {
      el.hidden = q && !el.textContent.toLowerCase().includes(q);
    });
  });
  list?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-search-item]');
    if (!card) return;
    const topic = HELP_TOPICS[card.dataset.searchItem];
    if (topic) openInfoModal(topic.title, `<div class="manual-help-section"><strong>무엇을 하는 기능인가요?</strong><p>${topic.purpose}</p></div><div class="manual-help-section"><strong>어떻게 쓰나요?</strong><p>${topic.usage}</p></div><div class="manual-help-section"><strong>알아두면 좋은 점</strong><p>${topic.tips}</p></div>`);
  });
});

document.getElementById('manual-guide-btn')?.addEventListener('click', () => {
  openInfoModal(
    '따라하기 가이드 목록',
    TUTORIALS.map((t) => `<div class="sr-summary-card"><strong>${t.title}</strong><p class="sr-help">${t.description}</p><button type="button" class="menu_button" data-start-tut="${t.id}" style="margin-top:6px;padding:5px 10px;">가이드 시작</button></div>`).join('')
  );
  infoModal.querySelectorAll('[data-start-tut]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tut = TUTORIALS.find((t) => t.id === btn.dataset.startTut);
      infoModal.close();
      if (tut) tutorialEngine.start(tut);
    });
  });
});

document.getElementById('manual-changelog-btn')?.addEventListener('click', () => {
  openInfoModal(
    '업데이트 내역',
    `<div class="sr-summary-card"><strong>SceneLog v1.2.21 기준</strong><p class="sr-help">• 모바일 4열 2단 배치 탭 및 상단 고정 안내 문구 제거<br>• 인물 풀네임·별명(aliases) 자동 매칭<br>• 공홈 TypeSafe Jev 실시간 모델 목록 + 기본 버전 병합<br>• 서사 중심일 때 불필요한 NPC 개입 완화</p></div>`
  );
});

window.addEventListener('resize', updateNarrowState);
renderDialog();
