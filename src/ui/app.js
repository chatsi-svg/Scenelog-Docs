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
  const embBtn = document.getElementById('sr-embedding-rebuild');
  if (embBtn && !document.getElementById('sr-embedding-run-mock')) {
    const runBtn = document.createElement('button');
    runBtn.id = 'sr-embedding-run-mock';
    runBtn.type = 'button';
    runBtn.className = 'sr-icon-button sr-embedding-button';
    runBtn.title = '실행 화면 열기';
    runBtn.textContent = '실행';
    runBtn.addEventListener('click', () => {
      const statusPanel = document.getElementById('sr-current-status-panel');
      if (!statusPanel) return;
      statusPanel.hidden = !statusPanel.hidden;
      if (!statusPanel.hidden) {
        statusPanel.innerHTML = `<div class="sr-summary-card"><strong>실행 화면 · 현재 상태 (가상 예시)</strong><p class="sr-help">채팅방: ${state.chatRoom} · 장면: ${state.sceneSummary}</p><div class="sr-decision-row"><span>Jev 판독</span><strong>완료 (가상)</strong></div><div class="sr-decision-row"><span>임베딩</span><strong>현대 한국 (18개) · 인물 (6개) 준비됨</strong></div><div class="sr-decision-row"><span>설명</span><strong>실제 확장에서는 현재 턴의 판독·주입 실행 흐름과 오류 여부를 이 아래 영역에서 바로 확인합니다.</strong></div></div>`;
      }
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
        sec.hidden = sec.id !== `sr-settings-${target}`;
      });
    });
  });
}

function bindHeaderActions() {
  const statusBtn = document.getElementById('sr-current-status');
  const statusPanel = document.getElementById('sr-current-status-panel');
  statusBtn?.addEventListener('click', () => {
    if (!statusPanel) return;
    statusPanel.hidden = !statusPanel.hidden;
    statusBtn.setAttribute('aria-expanded', String(!statusPanel.hidden));
    if (!statusPanel.hidden) {
      statusPanel.innerHTML = `<div class="sr-summary-card"><strong>현재 상태 · 실행 확인</strong><p class="sr-help">채팅방: ${state.chatRoom} · 장면: ${state.sceneSummary}</p><div class="sr-decision-row"><span>판독 상태</span><strong>${state.judgment.statusText}</strong></div><div class="sr-decision-row"><span>설명</span><strong>상단 상태 점이나 [실행] 버튼을 누르면 현재 판독·주입 실행 상태가 아래에 펼쳐집니다.</strong></div></div>`;
    }
  });

  document.getElementById('sr-embedding-rebuild')?.addEventListener('click', () => {
    openStoryDialog(
      '임베딩 재시도 / 현황',
      `<p><strong>무슨 버튼인가요?</strong><br>세계관과 인물 파일에서 누락되거나 실패한 임베딩만 골라 다시 생성하는 버튼입니다.</p>
       <div class="sr-decision-row"><span>세계관</span><strong>현대 한국 (18개) · 완료</strong></div>
       <div class="sr-decision-row"><span>인물</span><strong>김그남·김챗시·박조연 · 완료</strong></div>`
    );
  });

  document.getElementById('sr-copy-debug')?.addEventListener('click', () => {
    openStoryDialog(
      '전체 진단 로그 복사',
      `<p><strong>무슨 버튼인가요?</strong><br>확장이 정상 작동하지 않거나 판독 오류가 날 때, 원인 파악용 진단 로그를 클립보드에 복사하는 버튼입니다.</p>
       <pre style="white-space:pre-wrap;font-size:11.5px;">{"version":"1.2.21","room":"${state.chatRoom}","status":"prepared"}</pre>`
    );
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
    openOriginalDialog(
      'sr-date-confirm',
      `<h3>날짜 확인</h3>
       <p class="sr-date-sample">감지된 롤플 날짜: 2026년 12월 23일 (수) · 겨울</p>
       <p class="sr-help"><strong>무엇을 하는 기능인가요?</strong><br>최근 대화나 상태창(인포블럭)에서 날짜를 자동으로 읽어와 현재 롤플 날짜로 맞춥니다. 맞춘 날짜는 계절·한국 공휴일·등록한 기념일을 장면에 반영할 때 사용합니다.</p>
       <div class="sr-date-actions"><button type="button" class="menu_button" data-close-dialog>맞아요</button></div>`
    );
  });

  document.getElementById('sr-occasion-open')?.addEventListener('click', () => {
    openOriginalDialog(
      'sr-date-confirm sr-occasion-editor',
      `<h3>기념일 추가·관리</h3>
       <p class="sr-help">세계관이나 캐릭터의 기념일·일정(생일, 첫 만남, 중요 행사 등)을 등록해 두면 해당 날짜에 가까운 장면에서 자연스럽게 참고합니다.</p>
       <div class="sr-occasion-fields"><input class="text_pole" value="첫 만남 기념일" readonly><input class="text_pole" value="10-14" readonly></div>
       <div class="sr-date-actions"><button type="button" class="menu_button" data-close-dialog>닫기</button><button type="button" class="menu_button" data-close-dialog>저장</button></div>`
    );
  });

  document.getElementById('sr-world-advanced-copy')?.addEventListener('click', () => {
    const status = document.getElementById('sr-world-advanced-status');
    if (status) status.textContent = '가상 예시: 세계관 제작 명령문이 복사되었습니다. 외부 AI에 세계관 설명과 함께 넣고 받은 JSON을 아래에 올리세요.';
  });

  document.getElementById('sr-world-advanced-file')?.parentElement?.addEventListener('click', (e) => {
    e.preventDefault();
    if (!state.worldProfiles.some((w) => w.id === 'custom-cafe-world')) {
      state.worldProfiles.push({ id: 'custom-cafe-world', name: '커스텀 현대 서울 (추가됨)', category: '내 세계관', entries: 24 });
    }
    state.worldProfile = 'custom-cafe-world';
    const status = document.getElementById('sr-world-advanced-status');
    if (status) status.textContent = '예시 고급 세계관 JSON을 등록했습니다! 위 [현재 세계관]에서 바로 선택할 수 있습니다.';
    populateMockData();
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

  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const s = state.judgment.summary;
  setText('sr-caption-scene', `${s.sceneState} · ${s.relationship}`);
  setText('sr-caption-event', `${s.eventRoute} · ${s.npcRoute}`);
  setText('sr-caption-advanced', state.advancedEnabled ? '고급 전개 활성' : '사용 안 함');
  setText('sr-caption-continuity', '3건 중 2건 선택');
  setText('sr-caption-quality', '이상 없음 · 재판독 불필요');
  setText('sr-caption-storage', `통합 준비본 (${state.chatRoom})`);

  const fillRows = (id, rows) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = rows.map(([k, v]) => `<div class="sr-decision-row"><span>${k}</span><strong>${v}</strong></div>`).join('');
  };
  fillRows('sr-scene-relation', [['장면 상태', s.sceneState], ['관계 움직임', s.relationship], ['주요 초점', s.primaryFocus]]);
  fillRows('sr-event-npc', [['사건 경로', s.eventRoute], ['NPC 경로', s.npcRoute], ['직접 실행', '현재 장면에서 구체적으로 실행']]);
  fillRows('sr-advanced-judgment', state.advancedEnabled ? [['고급 요소', '일상·교류 / 관계·치정'], ['고급 진행', '첫 징후·압력']] : [['상태', '고급 전개 꺼짐']]);
  fillRows('sr-continuity-results', [['M01 · 첫 만남', '선택됨'], ['M02 · 이전 약속', '선택됨'], ['M03 · 과거 사건', '제외됨']]);
  fillRows('sr-conflict-quality', [['반복·정체', '없음'], ['유저 대행', '없음']]);
  fillRows('sr-stored-state', [['채팅방', state.chatRoom], ['활성 세계관', s.worldChars]]);
  setText('sr-prompt-preview', state.macroPreview);
  const backlogSettingsStatus = document.getElementById('sr-backlog-settings-status');
  if (backlogSettingsStatus) backlogSettingsStatus.textContent = '100로그 설정 예시 (가상)';
  const backlogSettingsSlot = document.getElementById('sr-backlog-settings-slot');
  if (backlogSettingsSlot) {
    backlogSettingsSlot.innerHTML = `
      <div class="hundredlog-settings-block">
        <h4>100로그 기본 설정</h4>
        <label class="checkbox_label"><input id="hundredlog-auto-memory" type="checkbox" checked><span><strong>자동 기억 수집</strong></span></label>
        <label class="checkbox_label"><input id="hundredlog-review-enabled" type="checkbox" checked><span><strong>답변 검수 사용</strong></span></label>
        <label>기억 주입 개수</label>
        <select class="text_pole"><option>관련 기억 최대 5개</option><option>관련 기억 최대 10개</option></select>
      </div>`;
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

let activeRecordKind = 'character';

function renderStoredCharacters() {
  const host = document.getElementById('sr-character-versions');
  if (!host) return;
  const kindButtons = [...dialog.querySelectorAll('[data-record-kind]')];
  kindButtons.forEach((b) => {
    const active = b.dataset.recordKind === activeRecordKind;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
    if (!b.dataset.boundKind) {
      b.dataset.boundKind = '1';
      b.addEventListener('click', () => {
        activeRecordKind = b.dataset.recordKind;
        renderStoredCharacters();
      });
    }
  });

  const list = activeRecordKind === 'character'
    ? [state.characters.character]
    : activeRecordKind === 'persona'
      ? [state.characters.persona]
      : state.characters.npcs;

  host.innerHTML = list
    .map((p, idx) => `
      <div class="sr-decision-row" style="align-items:center;padding:8px 0;">
        <div><strong>${p.name}</strong> <span class="sr-help">(${p.kind} · 별명: ${p.aliases.join(', ')})</span></div>
        <div class="sr-action-row">
          <button type="button" class="menu_button" data-char-view="${idx}">보기</button>
          <button type="button" class="menu_button" data-char-json="${idx}">JSON</button>
          <button type="button" class="menu_button" data-char-apply="${idx}">적용</button>
          <button type="button" class="menu_button" data-char-del="${idx}">삭제</button>
        </div>
      </div>`)
    .join('');

  const openCharPreview = (p, tab = 'record') => {
    const modal = document.getElementById('sr-character-preview');
    const title = document.getElementById('sr-character-preview-title');
    const srcTab = document.getElementById('sr-character-preview-source-tab');
    const recTab = document.getElementById('sr-character-preview-record-tab');
    const srcBody = document.getElementById('sr-character-preview-source');
    const recBody = document.getElementById('sr-character-analysis-result');
    const closeBtn = document.getElementById('sr-character-record-close');
    if (!modal) return;
    if (title) title.textContent = `${p.name} (${p.kind})`;
    if (srcBody) srcBody.innerHTML = `<pre style="white-space:pre-wrap;font-size:12px;">${escapeHtml(JSON.stringify(p, null, 2))}</pre>`;
    if (recBody) recBody.innerHTML = p.records.map((r) => `<div class="sr-decision-row"><span>${r.type}</span><strong>${r.ko}</strong></div>`).join('');
    const showTab = (t) => {
      if (srcBody) srcBody.hidden = t !== 'source';
      if (recBody) recBody.hidden = t !== 'record';
      srcTab?.classList.toggle('active', t === 'source');
      recTab?.classList.toggle('active', t === 'record');
    };
    showTab(tab);
    if (srcTab) srcTab.onclick = () => showTab('source');
    if (recTab) recTab.onclick = () => showTab('record');
    if (closeBtn) closeBtn.onclick = () => { modal.hidden = true; };
    modal.hidden = false;
  };

  host.querySelectorAll('[data-char-view]').forEach((btn) => {
    btn.addEventListener('click', () => openCharPreview(list[Number(btn.dataset.charView)], 'record'));
  });
  host.querySelectorAll('[data-char-json]').forEach((btn) => {
    btn.addEventListener('click', () => openCharPreview(list[Number(btn.dataset.charJson)], 'source'));
  });
  host.querySelectorAll('[data-char-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = list[Number(btn.dataset.charApply)];
      openStoryDialog('적용 완료 (가상)', `<p><strong>${p.name}</strong> 파일이 현재 채팅방에 적용되었습니다.</p>`);
    });
  });
  host.querySelectorAll('[data-char-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openStoryDialog('삭제 안내 (가상)', '<p>매뉴얼 체험 중에는 상단 [초기화] 버튼으로 언제든 예시 인물을 복구할 수 있습니다.</p>');
    });
  });
}

function bindCharacterEditor() {
  const modalWrap = document.getElementById('sr-character-modal');
  const editor = document.getElementById('sr-character-editor');
  const titleEl = document.getElementById('sr-character-editor-title');
  const closeBtn = document.getElementById('sr-character-editor-cancel');
  const sheetStep = document.getElementById('sr-character-sheet-step');
  const npcStep = document.getElementById('sr-character-npc-step');
  const importModes = document.getElementById('sr-character-import-modes');
  const copyBtn = document.getElementById('sr-character-copy-prompt');
  const copyNote = document.getElementById('sr-character-copy-note');
  const uploadBtn = document.getElementById('sr-character-import-file-button');
  const fileSummary = document.getElementById('sr-character-file-summary');
  const importName = document.getElementById('sr-character-import-name');
  const importStatus = document.getElementById('sr-character-import-status');
  const saveBtn = document.getElementById('sr-character-import');
  if (!editor || !modalWrap) return;

  let editingKind = 'character';
  let importMode = 'single';
  const castRow = document.getElementById('sr-character-cast-row');
  const loreOptions = document.getElementById('sr-character-lore-options');
  const loreCount = document.getElementById('sr-character-lore-count');
  const loreStatus = document.getElementById('sr-character-lore-status');
  const sheetSummary = document.getElementById('sr-character-sheet-summary');

  const populateMockLore = () => {
    if (loreCount) loreCount.textContent = '(2개 선택 가능)';
    if (loreStatus) loreStatus.textContent = '현대 한국 로어북 2개 항목을 불러왔습니다.';
    if (loreOptions) {
      loreOptions.innerHTML = `
        <label class="checkbox_label"><input type="checkbox" checked><span>현대 한국 · 카페 (만남 장소)</span></label>
        <label class="checkbox_label"><input type="checkbox" checked><span>현대 한국 · 김그남/박조연 회사 관계</span></label>`;
    }
  };

  let modeNote = document.getElementById('manual-character-mode-note');
  if (!modeNote && importModes) {
    modeNote = document.createElement('div');
    modeNote.id = 'manual-character-mode-note';
    modeNote.className = 'manual-inline-help';
    modeNote.style.margin = '6px 0';
    importModes.insertAdjacentElement('afterend', modeNote);
  }

  const updateModeNote = () => {
    if (!modeNote) return;
    if (editingKind === 'persona') {
      modeNote.innerHTML = '<strong>페르소나</strong> · 유저 본인이 사용하는 페르소나 시트를 등록할 때 씁니다.';
    } else if (editingKind === 'npc') {
      modeNote.innerHTML = '<strong>NPC</strong> · 봇 카드에 없는 조연·단역 인물을 서식으로 만들어 등록할 때 씁니다.';
    } else if (importMode === 'multi') {
      modeNote.innerHTML = '<strong>다인 캐릭터</strong> · 한 봇 카드 안에 여러 인물이 들어있을 때(최대 6명) 한 파일로 묶어 관리합니다.';
    } else {
      modeNote.innerHTML = '<strong>단일 캐릭터</strong> · 1명짜리 일반 캐릭터 봇 카드를 등록할 때 사용합니다.';
    }
  };

  importModes?.querySelectorAll('[data-character-import-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      importMode = btn.dataset.characterImportMode;
      importModes.querySelectorAll('[data-character-import-mode]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (castRow) castRow.hidden = importMode !== 'multi';
      updateModeNote();
    });
  });

  const openEditor = (kind, label) => {
    editingKind = kind;
    importMode = 'single';
    if (titleEl) titleEl.textContent = `${label} 추가`;
    if (importModes) {
      importModes.hidden = kind !== 'character';
      importModes.querySelectorAll('[data-character-import-mode]').forEach((b) => {
        const active = b.dataset.characterImportMode === 'single';
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
    }
    if (castRow) castRow.hidden = true;
    if (sheetStep) sheetStep.hidden = kind === 'npc';
    if (npcStep) npcStep.hidden = kind !== 'npc';
    if (sheetSummary) sheetSummary.textContent = '버튼을 눌러 현재 시트를 가져오세요.';
    populateMockLore();
    updateModeNote();
    modalWrap.hidden = false;
    editor.hidden = false;
    if (importName) importName.value = kind === 'npc' ? '이서연' : kind === 'persona' ? '김챗시' : '김그남';
    if (fileSummary) fileSummary.textContent = '선택한 파일 없음 · .json';
    if (importStatus) importStatus.textContent = '순서대로 따라 누르면 가상 JSON 파일이 생성·저장됩니다.';
    setTimeout(() => {
      tutorialEngine.start({
        id: `char-add-${kind}`,
        title: `${label} 추가 따라하기`,
        steps: [
          { selector: kind === 'npc' ? '#sr-character-npc-template' : '#sr-character-read-sheet', hint: kind === 'npc' ? 'NPC 서식을 복사하세요.' : '먼저 현재 시트를 가져오세요.' },
          { selector: '.sr-character-lore-picker summary', hint: '연결할 로어북 엔트리를 열어 선택하세요.' },
          { selector: '#sr-character-copy-prompt', hint: '명령문을 복사해 외부 AI(제미나이·클로드)에 넣고 JSON을 받으세요.' },
          { selector: '#sr-character-import-file-button', hint: 'AI가 만들어준 완성 JSON 파일을 업로드하세요.' },
          { selector: '#sr-character-import', hint: '마지막으로 저장·적용을 누르면 등록 완료됩니다.' },
        ],
      });
    }, 80);
  };
  const closeEditor = () => {
    tutorialEngine.stop(false);
    editor.hidden = true;
    modalWrap.hidden = true;
  };

  document.getElementById('sr-character-new')?.addEventListener('click', () => openEditor('character', '캐릭터'));
  document.getElementById('sr-persona-new')?.addEventListener('click', () => openEditor('persona', '페르소나'));
  document.getElementById('sr-npc-sheet-new')?.addEventListener('click', () => openEditor('npc', 'NPC'));
  closeBtn?.addEventListener('click', closeEditor);

  document.getElementById('sr-character-read-sheet')?.addEventListener('click', () => {
    const sum = document.getElementById('sr-character-sheet-summary');
    if (sum) sum.textContent = `${importName?.value || '김그남'} 시트를 가상으로 불러왔습니다.`;
  });

  copyBtn?.addEventListener('click', () => {
    if (copyNote) copyNote.textContent = '가상 예시: 분석 명령문이 클립보드에 복사되었습니다. 외부 AI에서 JSON을 받아 3단계에 올리세요.';
  });

  uploadBtn?.addEventListener('click', () => {
    if (fileSummary) fileSummary.textContent = `${importName?.value || '예시'}_character.json · 준비됨`;
    if (importStatus) importStatus.textContent = '예시 JSON 파일이 올라갔습니다. 아래 [검증 후 저장·적용]을 누르세요.';
  });

  saveBtn?.addEventListener('click', () => {
    const name = (importName?.value || '이서연').trim();
    const newEntry = {
      name,
      kind: editingKind === 'npc' ? 'NPC' : editingKind === 'persona' ? '페르소나' : '캐릭터',
      aliases: [name],
      records: [{ id: `rec-${Date.now()}`, type: 'core', ko: `${name}의 핵심 성격 기록 (예시 추가됨)`, selected: true }],
    };
    if (editingKind === 'npc' && !state.characters.npcs.some((n) => n.name === name)) {
      state.characters.npcs.push(newEntry);
    }
    activeRecordKind = editingKind;
    closeEditor();
    renderStoredCharacters();
    populateMockData();
  });
}

function bindMockPopups() {
  document.getElementById('sr-preset-position')?.addEventListener('click', () => {
    openOriginalDialog(
      'sr-position-dialog',
      `<div class="sr-world-editor-head"><strong>프리셋 배치 위치 설정</strong><button type="button" class="sr-icon-button" data-close-dialog aria-label="닫기"><i class="fa-solid fa-xmark"></i></button></div>
       <p class="sr-help">SillyTavern 프리셋 내 씬판독기·세계관·인물·100로그 매크로 배치 위치를 정합니다.</p>
       <div class="sr-decision-row"><span>씬판독기</span><strong>기본 위치 (시스템 프롬프트 뒤)</strong></div>
       <div class="sr-decision-row"><span>세계관·인물</span><strong>전용 매크로 슬롯</strong></div>`,
      'sr-position-dialog'
    );
  });

  const modalTriggers = [
    ['sr-macro-preview', '매크로 미리보기 (가상 예시)', `<pre style="white-space:pre-wrap;font-size:12px;">${escapeHtml(state.macroPreview)}</pre>`],
    ['sr-embedding-status', '임베딩 현황 (가상 예시)', '<p>현재 파일: <strong>현대 한국 (18개)</strong>, <strong>김그남 (3개)</strong>, <strong>김챗시 (2개)</strong> 임베딩 완료.</p>'],
    ['sr-shared-storage', '공용 저장소 관리', '<p>다른 채팅방과 공유되는 세계관·인물 파일 목록을 확인하고 관리하는 창입니다.</p>'],
    ['sr-room-cleanup', '채팅방 정리', '<p>더 이상 사용하지 않는 채팅방의 씬로그 저장 데이터를 정리하는 창입니다.</p>'],
  ];

  modalTriggers.forEach(([id, title, body]) => {
    document.getElementById(id)?.addEventListener('click', () => openStoryDialog(title, body));
  });

  bindCharacterEditor();
}

function openOriginalDialog(className, html, id = '') {
  const modal = document.createElement('dialog');
  if (id) modal.id = id;
  modal.className = className;
  modal.innerHTML = html;
  document.body.appendChild(modal);
  modal.addEventListener('close', () => modal.remove());
  modal.querySelector('[data-close-dialog]')?.addEventListener('click', () => modal.close());
  modal.showModal();
  return modal;
}

function openStoryDialog(title, bodyHtml) {
  return openOriginalDialog(
    'sr-story-dialog',
    `<div class="sr-world-editor-head"><strong>${title}</strong><button type="button" class="sr-icon-button" data-close-dialog aria-label="닫기"><i class="fa-solid fa-xmark"></i></button></div>
     <div class="sr-story-body">${bodyHtml}</div>`
  );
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
  onFinish: (finished) => openStoryDialog('가이드 완료', `<p><strong>${finished.title}</strong> 가이드를 마쳤습니다. 이제 화면을 자유롭게 탐색해 보세요!</p>`),
});

document.getElementById('manual-changelog-btn')?.addEventListener('click', async () => {
  openInfoModal('업데이트 내역 불러오는 중…', '<p class="sr-help">원본 GitHub(chatsi-svg/Scenelog)에서 최신 버전과 변경 내역을 확인하고 있습니다…</p>');
  try {
    const base = 'https://raw.githubusercontent.com/chatsi-svg/Scenelog/main';
    const [extRes, plgRes, logRes] = await Promise.all([
      fetch(`${base}/manifest.json`, { cache: 'no-store' }),
      fetch(`${base}/server-plugin/package.json`, { cache: 'no-store' }),
      fetch(`${base}/CHANGELOG.md`, { cache: 'no-store' }),
    ]);
    const extVer = extRes.ok ? (await extRes.json()).version : '확인 불가';
    const plgVer = plgRes.ok ? (await plgRes.json()).version : '확인 불가';
    let latestSection = '';
    if (logRes.ok) {
      const md = await logRes.text();
      const blocks = md.split(/\n(?=##\s)/);
      const first = blocks.find((b) => b.trim().startsWith('## ')) || md.slice(0, 900);
      latestSection = first.trim().slice(0, 1000);
    }
    openInfoModal(
      '최신 버전 및 업데이트 내역',
      `<div class="sr-summary-card">
        <div><strong>현재 확장 최신 버전:</strong> v${escapeHtml(extVer)}</div>
        <div><strong>현재 서버 플러그인 최신 버전:</strong> v${escapeHtml(plgVer)}</div>
      </div>
      ${latestSection ? `<pre style="white-space:pre-wrap;font-size:12px;line-height:1.55;">${escapeHtml(latestSection)}</pre>` : '<p class="sr-help">CHANGELOG를 불러오지 못했습니다.</p>'}`
    );
  } catch {
    openInfoModal(
      '업데이트 내역',
      '<div class="sr-summary-card"><strong>오프라인 / 연결 실패</strong><p class="sr-help">GitHub 원본 저장소에서 최신 버전 정보를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.</p></div>'
    );
  }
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
