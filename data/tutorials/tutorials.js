export const TUTORIALS = [
  {
    id: 'character-setup',
    title: '인물 파일 등록 및 확인하기',
    description: '인물 판정 탭에서 캐릭터/페르소나/NPC 설정을 확인하는 순서입니다.',
    steps: [
      { selector: '[data-sr-tab="characters"]', hint: '먼저 상단의 [인물 판정] 탭을 눌러주세요.' },
      { selector: '#sr-profile-emotion', hint: '캐릭터 행동 보정이나 감정 판정 옵션을 확인합니다.' },
      { selector: '[data-sr-tab="results"]', hint: '[판독 결과] 탭으로 돌아가 주입된 인물 기록을 확인하세요.' },
    ],
  },
  {
    id: 'world-select',
    title: '세계관 선택 및 결과 확인하기',
    description: '채팅방에 적용할 세계관을 고르고 결과를 확인합니다.',
    steps: [
      { selector: '[data-sr-tab="flow"]', hint: '[전개 설정] 탭을 눌러주세요.' },
      { selector: '#sr-world-profile', hint: '사용할 세계관(현대 한국 등)을 선택해 보세요.' },
      { selector: '[data-sr-tab="results"]', hint: '[판독 결과] 탭에서 선택된 세계관 항목을 확인할 수 있습니다.' },
    ],
  },
  {
    id: 'advanced-flow',
    title: '고급 전개(장르 사건) 켜기',
    description: '추리, 모험, 위협 같은 장르별 사건이 나오도록 설정합니다.',
    steps: [
      { selector: '[data-sr-tab="flow"]', hint: '[전개 설정] 탭으로 이동하세요.' },
      { selector: '#sr-advanced-enabled', hint: '[고급 전개 사용] 체크박스를 눌러 켜주세요.' },
    ],
  },
  {
    id: 'settings-preset',
    title: '프리셋 배치 및 임베딩 확인하기',
    description: '설정 창에서 씬로그가 들어갈 위치와 임베딩 상태를 확인합니다.',
    steps: [
      { selector: '#sr-settings-button', hint: '우측 상단 톱니바퀴 [설정] 버튼을 눌러주세요.' },
      { selector: '#sr-preset-position', hint: '[프리셋 배치 위치] 버튼을 눌러 어디에 주입되는지 확인하세요.' },
    ],
  },
];
