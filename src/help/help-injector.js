const TAB_SUMMARIES = {
  results: {
    title: '판독 결과 탭 한눈에 보기',
    items: [
      '지금 판독: 전개 설정에서 고른 값에 맞춰 가상 판독 결과를 즉시 다시 계산합니다.',
      '이번 턴 인물 판정: 대화에서 읽은 인물별 감정 파라미터(호감·신뢰·긴장·분노 %)를 보여줍니다.',
      '이번 턴 최종 적용: 이번 턴 AI 응답 방향(장면·관계·초점·NPC)을 요약합니다.',
      '세계관·인물 주입문 & 아래 아코디언: 선택/제외된 항목과 통합 준비본을 확인합니다.',
    ],
  },
  flow: {
    title: '전개 설정 탭 한눈에 보기',
    items: [
      '현재 세계관 & 주입 예산: 채팅방 세계관과 주입 글자 수 한도를 정합니다.',
      '세계·관계 방향 & 진행 성향: 정적(대화 위주) / 균형 / 동적(행동 위주)과 호의·적대 톤을 정합니다.',
      '세계 능동성: 켜면 주변 인물들도 자기 목적대로 움직입니다. 대화에 집중하려면 꺼두세요.',
      '고급 전개: 추리·모험·위협 같은 장르 사건이 필요할 때만 켜서 사용합니다.',
    ],
  },
  conflict: {
    title: '갈등용 진행 탭 한눈에 보기',
    items: [
      '부정 편향 최우선: 갈등/적대 지침을 일반 지침보다 우선 적용합니다.',
      '싸움 유지: 갈등이 한두 마디로 쉽게 풀리지 않고 이어지게 합니다.',
      '빌런 자동 & 갈등 속 NPC 활성화: 대립 상황일 때 적대 인물이나 주변 NPC가 개입합니다.',
      '세계 적대성 · NPC 특별취급 방지 · 유저 불운: 유저에게 무조건 유리하지 않은 현실적 전개를 만듭니다.',
    ],
  },
  characters: {
    title: '인물 판정 탭 한눈에 보기',
    items: [
      '인물 판정 사용 & 사칭 허용: 등록된 인물 파일을 장면에 맞게 자동 주입합니다.',
      '판독 주입 설정: 관련성(엄격/균형/풍부)과 주입량(적음/보통/많음)을 조절합니다.',
      '+ 캐릭터 / + 페르소나 / + NPC: 단계별 안내 팝업을 따라 새 인물 파일을 등록합니다.',
      '저장된 인물 기록: 보기 / JSON / 적용 / 삭제 버튼으로 등록된 인물을 관리합니다.',
    ],
  },
  backlog: {
    title: '100로그 탭 한눈에 보기',
    items: [
      '자동 기억: 대화가 길어져도 중요한 사건·약속·설정을 잊지 않게 정리합니다.',
      '현재 장면과 관련된 기억만 골라 AI에게 전달하므로 토큰을 절약할 수 있습니다.',
    ],
  },
  settings: {
    title: '설정 탭 한눈에 보기',
    items: [
      '공용: Jev API 키, 임베딩 방식, 프리셋 배치 위치를 설정합니다.',
      '씬판독기: 공용 저장소(고급 세계관 추가·관리)와 채팅방 정리를 관리합니다.',
      '100로그: 자동 기억 수집, 답변 검수, 기억 주입 개수를 설정합니다.',
    ],
  },
};

const INLINE_NOTES = [
  ['#sr-development-style', '<strong>진행 성향</strong> · 정적(대화·감정 위주) / 균형(대화·행동 조화) / 동적(행동·변화 위주)'],
  ['#sr-world-direction', '<strong>세계 방향</strong> · 자연스럽게(중립) / 긍정적으로(호의·도움) / 적대적으로(압박·방해)'],
  ['#sr-relationship-direction', '<strong>관계 방향</strong> · 상황 변화(대화 따라 변동) / 호의적(기본 우호) / 적대적(거리·경계)'],
  ['#sr-world-agency', '<strong>세계 능동성</strong> · 켜면 주변 인물들도 자기 목적대로 움직입니다. 대화에 집중하려면 꺼두세요.'],
  ['#sr-advanced-enabled', '<strong>고급 전개</strong> · 체크하면 아래에 장르 요소와 발생 빈도 설정이 펼쳐집니다.'],
  ['#sr-negative-priority', '<strong>부정 편향 최우선</strong> · 갈등/적대 지침이 다른 일반 지침보다 우선 적용됩니다.'],
  ['#sr-fight-sustain', '<strong>싸움 유지</strong> · 갈등이 한두 마디로 쉽게 풀리지 않고 이어지게 합니다.'],
  ['#sr-world-hostility', '<strong>세계 적대성</strong> · 세상이 유저에게 호의적이지 않고 냉정하게 반응합니다.'],
  ['#sr-character-selection-mode', '<strong>관련성</strong> · 엄격(확실한 근거만) / 균형(감정·관계까지) / 풍부(폭넓게 반영)'],
  ['#sr-character-volume', '<strong>주입량</strong> · 한 번에 AI에게 전달할 인물 기록의 최대 글자 수입니다.'],
];

export function injectHelpButtons(root) {
  for (const [sel, html] of INLINE_NOTES) {
    const ctrl = root.querySelector(sel);
    if (!ctrl) continue;
    const host = ctrl.closest('div, .sr-flow-inline-check, label') || ctrl.parentElement;
    if (!host || host.querySelector(`.manual-inline-help[data-note-for="${sel}"]`)) continue;
    const note = document.createElement('div');
    note.className = 'manual-inline-help';
    note.dataset.noteFor = sel;
    note.style.cssText = 'margin:4px 0 8px;padding:6px 9px;';
    note.innerHTML = html;
    host.insertAdjacentElement('afterend', note);
  }

  const tabTargets = [
    ['#sr-tab-results', 'results'],
    ['#sr-tab-flow', 'flow'],
    ['#sr-tab-conflict', 'conflict'],
    ['#sr-tab-characters', 'characters'],
    ['#sr-tab-backlog', 'backlog'],
    ['#sr-tab-settings', 'settings'],
  ];

  for (const [panelSel, key] of tabTargets) {
    const panel = root.querySelector(panelSel);
    const info = TAB_SUMMARIES[key];
    if (!panel || !info || panel.querySelector(`.manual-tab-help-row[data-tab-help="${key}"]`)) continue;

    const row = document.createElement('div');
    row.className = 'manual-tab-help-row';
    row.dataset.tabHelp = key;
    row.style.cssText = 'display:flex;justify-content:flex-end;margin-bottom:8px;';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'manual-help-btn';
    btn.style.cssText = 'width:auto;padding:3px 9px;gap:4px;';
    btn.innerHTML = '? <span>이 탭 설명</span>';
    btn.addEventListener('click', () => {
      const existing = panel.querySelector(`.manual-inline-help[data-tab-box="${key}"]`);
      if (existing) {
        existing.remove();
        return;
      }
      const box = document.createElement('div');
      box.className = 'manual-inline-help';
      box.dataset.tabBox = key;
      box.innerHTML = `<strong>${info.title}</strong><ul>${info.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
      row.insertAdjacentElement('afterend', box);
    });
    row.appendChild(btn);
    panel.prepend(row);
  }
}
