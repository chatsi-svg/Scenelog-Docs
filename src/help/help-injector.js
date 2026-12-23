import { HELP_TOPICS } from '../../data/help/help-topics.js';

const TAB_SUMMARIES = {
  results: {
    title: '판독 결과 탭 한눈에 보기',
    items: [
      '이번 턴 인물 판정: 대화에서 읽은 인물별 감정 파라미터(%)를 보여줍니다.',
      '이번 턴 최종 적용: 이번 턴 AI 응답 방향(대화·관계·사건·NPC)을 요약합니다.',
      '세계관·인물 주입문 & 아래 아코디언: 실제로 선택/제외된 항목과 준비본을 확인합니다.',
    ],
  },
  flow: {
    title: '전개 설정 탭 한눈에 보기',
    items: [
      '세계관 선택 & 예산: 현재 채팅방 세계관과 주입 글자 수 한도를 정합니다.',
      '기본 흐름(진행 성향·세계/관계 방향·세계 능동성): 아래 각 항목 설명을 참고해 원하는 톤을 고르세요.',
      '고급 전개: 추리·모험·위협 같은 장르 사건이 필요할 때만 켜서 사용합니다.',
    ],
  },
  conflict: {
    title: '갈등용 진행 탭 한눈에 보기',
    items: [
      '부정 편향 최우선: 갈등/적대 지침을 일반 지침보다 우선 적용합니다.',
      '싸움 유지 · 빌런 자동 · 갈등 속 NPC 활성화: 대립이 쉽게 풀리지 않고 주변 인물도 눈치껏 개입합니다.',
      '세계 적대성 · NPC 특별취급 방지 · 유저 불운: 유저에게 무조건 유리하지 않은 현실적인 전개를 만듭니다.',
    ],
  },
  characters: {
    title: '인물 판정 탭 한눈에 보기',
    items: [
      '인물 판정 사용 & 사칭 허용: 등록된 인물 파일을 장면에 맞게 자동 주입합니다.',
      '판독 주입 설정: 관련성(엄격/균형/풍부)과 주입량(적음/보통/많음)을 조절합니다.',
      '+ 캐릭터 / + 페르소나 / + NPC: 새 인물 파일을 단계별 안내에 따라 등록합니다.',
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
      '씬판독기 / 100로그: 각 기능의 세부 동작과 저장소(공용 세계관·인물 파일)를 관리합니다.',
    ],
  },
};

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
    const info = TAB_SUMMARIES[key] || HELP_TOPICS[key];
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
      box.innerHTML = `<strong>${info.title}</strong><ul>${(info.items || []).map((i) => `<li>${i}</li>`).join('')}</ul>`;
      row.insertAdjacentElement('afterend', box);
    });
    row.appendChild(btn);
    panel.prepend(row);
  }
}
