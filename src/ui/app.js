import { dialogTemplate } from './dialog-template.js';
import { createInitialMockState } from '../../data/mock/scenelog-mock.js';
import { WORLD_DIRECTIONS, RELATIONSHIP_DIRECTIONS, PROGRESSION_MODES, JUDGMENT_STYLES, DEVELOPMENT_STYLES, PACE_OPTIONS } from '../decision/settings.js';
import { ADVANCED_STYLES, ADVANCED_ELEMENTS } from '../world/advanced-library.js';
import { injectHelpButtons } from '../help/help-injector.js';
import { HELP_TOPICS } from '../../data/help/help-topics.js';
import { TUTORIALS } from '../../data/tutorials/tutorials.js';
import { createTutorialEngine } from '../tutorial/tutorial-engine.js';

const escapeHtml = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const optionsHtml = (entries, selected) => {
  const list = Array.isArray(entries) ? entries : Object.entries(entries || {});
  return list.map(([value, label]) => `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('');
};
const PHYSICAL_PACES = { slow: '느리게', medium: '보통', fast: '빠르게' };

let state = createInitialMockState();
let judgeRunCount = 0;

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

  injectHeaderEnhancements();
  bindWorkspaceAndTabs();
  bindHeaderActions();
  bindFlowAndAdvanced();
  populateMockData();
  renderStoredCharacters();
  bindMockPopups();
  injectHelpButtons(dialog);
  updateNarrowState();
}

function injectHeaderEnhancements() {
  const header = dialog.querySelector('.sr-header');
  if (header && !dialog.querySelector('.manual-header-callout')) {
    const callout = document.createElement('div');
    callout.className = 'manual-header-callout';
    callout.innerHTML = '<strong>모델별 보정(잼 / 긂 / 끔)</strong> · <strong>잼</strong>: 집통소 억누르기 · <strong>긂</strong>: 긍정편향 누르기 · <strong>끔</strong>: 보정 없음';
    header.insertAdjacentElement('afterend', callout);
  }
  const embBtn = document.getElementById('sr-embedding-status');
  if (embBtn && !document.getElementById('sr-embedding-run-mock')) {
    const runBtn = document.createElement('button');
    runBtn.id = 'sr-embedding-run-mock';
    runBtn.type = 'button';
    runBtn.className = 'sr-icon-button sr-embedding-button';
    runBtn.title = '임베딩 실행';
    runBtn.textContent = '실행';
    runBtn.addEventListener('click', () => {
      openInfoModal('임베딩 실행 (가상)', '<p>현재 채팅방의 세계관(<strong>현대 한국</strong>)과 인물 파일(<strong>김그남·김챗시·박조연</strong>) 임베딩을 최신 상태로 확인했습니다.</p>');
    });
    embBtn.insertAdjacentElement('afterend', runBtn);
  }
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
    judgeRunCount += 1;
    const dev = document.getElementById('sr-development-style')?.value || 'balanced';
    const worldDir = document.getElementById('sr-world-direction')?.value || 'natural';
    const relDir = document.getElementById('sr-relationship-direction')?.value || 'dynamic';
    const agency = Boolean(document.getElementById('sr-world-agency')?.checked);
    const adv = Boolean(document.getElementById('sr-advanced-enabled')?.checked);

    const focusMap = { static: '대화·감정 중심 응답', balanced: '대화·행동 균형 응답', dynamic: '행동·사건 중심 응답' };
    const relMap = { dynamic: '상황에 따라 조금 가까워짐', positive: '호의적 · 신뢰 상승', hostile: '경계 · 거리 유지' };
    const worldLabel = { natural: '자연스럽게', positive: '긍정적', hostile: '적대적' }[worldDir] || '자연스럽게';

    state.judgment.statusText = `가상 판독 완료 (${judgeRunCount}회) · ${worldLabel} / ${dev}`;
    state.judgment.summary = {
      sceneState: adv ? '고급 사건 후보 활성' : '활발히 진행 중',
      relationship: relMap[relDir] || '조금 가까워짐',
      primaryFocus: focusMap[dev] || '현재 대화·행동에 직접 응답',
      eventRoute: adv ? '장르 사건 추첨 대기' : '새 사건 없음',
      npcRoute: agency ? '주변 인물 자율 활동 반영' : '미적용 (김챗시·김그남 중심)',
      worldChars: `현대 한국 (${worldLabel}) · 카페 선택`,
    };
    populateMockData();
  });
}

function bindFlowAndAdvanced() {
  const advCheck = document.getElementById('sr-advanced-enabled');
  const advContent = document.getElementById('sr-advanced-settings-content');
  if (advCheck && advContent) {
    advCheck.checked = state.advancedEnabled;
    advContent.hidden = !state.advancedEnabled;
    advCheck.addEventListener('change', () => {
      state.advancedEnabled = advCheck.checked;
      advContent.hidden = !advCheck.checked;
    });
  }

  document.getElementById('sr-season-date-check')?.addEventListener('click', () => {
    openInfoModal('날짜 확인 (가상 예시)', '<p>현재 가상 장면 날짜: <strong>2026년 12월 23일 (수)</strong><br>계절: 겨울 · 특별한 공휴일 없음</p>');
  });

  document.getElementById('sr-occasions-manage')?.addEventListener('click', () => {
    openInfoModal('기념일 추가·관리 (가상 예시)', '<p>예시 기념일: <strong>첫 만남 기념일</strong> (매년 10월 14일)</p><p class="sr-help">실제 확장에서는 여기서 기념일이나 일정을 추가·수정할 수 있습니다.</p>');
  });
}

function populateMockData() {
  const liveStatus = document.getElementById('sr-live-status');
  if (liveStatus) liveStatus.textContent = state.judgment.statusText;

  const emoBox = document.getElementById('sr-character-emotion-results');
  if (emoBox) {
    const shift = judgeRunCount % 2 === 1 ? 5 : 0;
    const emoRows = [
      {
        name: '김그남',
        bars: [['호감', 68 + shift], ['신뢰', 72 + shift], ['긴장', 24], ['분노', 5]],
        note: '약속 장소에 먼저 와서 김챗시의 말을 기다리고 있다.',
      },
      {
        name: '김챗시',
        bars: [['호감', 70 + shift], ['신뢰', 65 + shift], ['긴장', 42], ['분노', 0]],
        note: '이전 약속 이후 오랜만에 마주 앉아 조심스럽게 말을 꺼낸다.',
      },
    ];
    emoBox.innerHTML = emoRows
      .map(
        (p) => `
        <details class="sr-character-emotion-card sr-character-turn-card" open>
          <summary class="sr-character-card-heading">${p.name} · 감정값</summary>
          <div class="sr-character-card-body">
            ${p.bars
              .map(
                ([label, val]) => `
              <div class="sr-emotion-row">
                <span>${label}</span>
                <div class="sr-emotion-track"><span style="width:${val}%"></span></div>
                <strong>${val}%</strong>
              </div>`
              )
              .join('')}
            <p class="sr-help">${p.note}</p>
          </div>
        </details>`
      )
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
      .map((w) => `<div class="sr-decision-row"><span>${w.id} · ${w.title}</span><strong>${w.status}</strong></div>`)
      .join('');
  }

  const charBox = document.getElementById('sr-character-turn-results');
  if (charBox) {
    const people = [state.characters.character, state.characters.persona, ...state.characters.npcs];
    charBox.innerHTML = people
      .map(
        (p) => `
        <details class="sr-character-turn-card" open>
          <summary class="sr-character-card-heading"><span>${p.name} <small>${p.kind} · 주입문 준비됨</small></span></summary>
          <div class="sr-character-card-body">
            ${p.records
              .map(
                (r, idx) => `
              <div class="sr-decision-row">
                <span>엔트리 ${idx + 1} · ${r.type}</span>
                <strong>${r.selected ? '선택' : '제외'} · ${r.ko}</strong>
              </div>`
              )
              .join('')}
          </div>
        </details>`
      )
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

function renderStoredCharacters() {
  const host = document.getElementById('sr-character-versions') || document.querySelector('#sr-tab-characters .sr-summary-card:last-of-type');
  if (!host) return;
  const people = [state.characters.character, state.characters.persona, ...state.characters.npcs];
  let listEl = document.getElementById('manual-stored-characters');
  if (!listEl) {
    listEl = document.createElement('div');
    listEl.id = 'manual-stored-characters';
    listEl.style.marginTop = '10px';
    host.appendChild(listEl);
  }
  listEl.innerHTML = people
    .map((p, idx) => `
      <div class="manual-emo-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div><strong>${p.name}</strong> <span class="sr-help">(${p.kind} · 별명: ${p.aliases.join(', ')})</span></div>
        <div style="display:flex;gap:4px;">
          <button type="button" class="menu_button" data-char-view="${idx}">보기</button>
          <button type="button" class="menu_button" data-char-json="${idx}">JSON</button>
          <button type="button" class="menu_button" data-char-apply="${idx}">적용</button>
          <button type="button" class="menu_button" data-char-del="${idx}">삭제</button>
        </div>
      </div>`)
    .join('');

  listEl.querySelectorAll('[data-char-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = people[Number(btn.dataset.charView)];
      openInfoModal(`${p.name} 기록 보기`, `<ul>${p.records.map((r) => `<li>[${r.type}] ${r.ko}</li>`).join('')}</ul>`);
    });
  });
  listEl.querySelectorAll('[data-char-json]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = people[Number(btn.dataset.charJson)];
      openInfoModal(`${p.name} JSON`, `<pre style="white-space:pre-wrap;font-size:12px;">${escapeHtml(JSON.stringify(p, null, 2))}</pre>`);
    });
  });
  listEl.querySelectorAll('[data-char-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = people[Number(btn.dataset.charApply)];
      openInfoModal('적용 완료 (가상)', `<p><strong>${p.name}</strong> 파일이 현재 채팅방에 적용되었습니다.</p>`);
    });
  });
  listEl.querySelectorAll('[data-char-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openInfoModal('삭제 안내 (가상)', '<p>매뉴얼 체험 중에는 상단 [초기화] 버튼으로 언제든 예시 인물을 복구할 수 있습니다.</p>');
    });
  });
}

function openCharacterWizardModal() {
  let step = 1;
  function renderWizard() {
    const stepsHtml = `
      <div class="manual-ppt-steps">
        <div class="manual-ppt-dot ${step === 1 ? 'active' : ''}">1. 종류 선택</div>
        <div class="manual-ppt-dot ${step === 2 ? 'active' : ''}">2. 변환·입력</div>
        <div class="manual-ppt-dot ${step === 3 ? 'active' : ''}">3. 완료</div>
      </div>`;
    if (step === 1) {
      openInfoModal('인물 파일 추가 가이드', `${stepsHtml}<p>1단계: 등록할 인물 종류(캐릭터 / 페르소나 / NPC)를 고릅니다. 예시로 <strong>새 조연(이서연)</strong>을 만들어 볼게요.</p><button type="button" class="menu_button" id="wiz-next" style="margin-top:8px;padding:6px 12px;">다음 단계로 →</button>`);
    } else if (step === 2) {
      openInfoModal('인물 파일 추가 가이드', `${stepsHtml}<p>2단계: 복사한 명령문으로 JSON을 만든 뒤, 아래처럼 붙여넣어 등록합니다.</p><pre style="font-size:11.5px;padding:8px;border:1px solid var(--SmartThemeBorderColor);border-radius:8px;">{"entity_name":"이서연","aliases":["서연"],"records":[{"type":"core","ko":"카페 단골 손님으로 밝고 수다스럽다."}]}</pre><button type="button" class="menu_button" id="wiz-next" style="margin-top:8px;padding:6px 12px;">가상 생성하기 →</button>`);
    } else {
      if (!state.characters.npcs.some((n) => n.name === '이서연')) {
        state.characters.npcs.push({
          name: '이서연',
          kind: 'NPC',
          aliases: ['서연'],
          records: [{ id: 'rec-sy-1', type: 'core', ko: '카페 단골 손님으로 밝고 수다스럽다.', selected: true }],
        });
        renderStoredCharacters();
        populateMockData();
      }
      openInfoModal('인물 파일 추가 완료', `${stepsHtml}<p><strong>이서연</strong> 인물 파일이 가상 목록에 추가되었습니다! 아래 목록에서 [보기 / JSON]을 눌러 확인해 보세요.</p>`);
    }
    document.getElementById('wiz-next')?.addEventListener('click', () => {
      step += 1;
      renderWizard();
    });
  }
  renderWizard();
}

function bindMockPopups() {
  const modalTriggers = [
    ['sr-macro-preview', '매크로 미리보기 (가상 예시)', `<pre style="white-space:pre-wrap;font-size:12px;">${escapeHtml(state.macroPreview)}</pre>`],
    ['sr-preset-position', '프리셋 배치 위치 설정', '<p>실제 확장에서는 SillyTavern 프리셋 내 어느 위치에 씬판독기·세계관·인물·100로그 매크로를 배치할지 선택합니다.</p>'],
    ['sr-embedding-status', '임베딩 현황 (가상 예시)', '<p>현재 파일: <strong>현대 한국 (18개)</strong>, <strong>김그남 (3개)</strong>, <strong>김챗시 (2개)</strong> 임베딩 완료.</p>'],
    ['sr-shared-storage', '공용 저장소 관리', '<p>다른 채팅방과 공유되는 세계관·인물 파일 목록을 확인하고 관리하는 창입니다.</p>'],
    ['sr-room-cleanup', '채팅방 정리', '<p>더 이상 사용하지 않는 채팅방의 씬로그 저장 데이터를 정리하는 창입니다.</p>'],
  ];

  modalTriggers.forEach(([id, title, body]) => {
    document.getElementById(id)?.addEventListener('click', () => openInfoModal(title, body));
  });

  document.getElementById('sr-character-add')?.addEventListener('click', openCharacterWizardModal);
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
  judgeRunCount = 0;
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
    if (topic) openInfoModal(topic.title, `<div class="manual-help-section"><strong>무엇을 하는 기능인가요?</strong><p>${topic.purpose}</p></div><div class="manual-help-section"><strong>어떻게 쓰나요?</strong><p>${topic.usage}</p></div>`);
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

document.querySelectorAll('[data-copy-target]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = document.getElementById(btn.dataset.copyTarget)?.textContent?.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = '복사됨';
      setTimeout(() => { btn.textContent = '복사'; }, 1500);
    } catch { /* ignore */ }
  });
});

document.getElementById('manual-copy-repo')?.addEventListener('click', async () => {
  const url = document.getElementById('manual-repo-url')?.textContent?.trim();
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
    const btn = document.getElementById('manual-copy-repo');
    if (btn) { btn.textContent = '복사됨'; setTimeout(() => { btn.textContent = '복사'; }, 1500); }
  } catch { /* ignore */ }
});

window.addEventListener('resize', updateNarrowState);
renderDialog();
