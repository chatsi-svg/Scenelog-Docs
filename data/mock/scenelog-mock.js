export function createInitialMockState() {
  return {
    theme: 'dark',
    chatRoom: '김챗시와 김그남',
    sceneSummary: '김챗시와 김그남이 카페에서 대화하는 상황',
    behaviorMode: 'gemini',
    developmentStyle: 'balanced',
    worldDirection: 'natural',
    relationshipDirection: 'dynamic',
    relationshipPace: 'medium',
    resolutionPace: 'medium',
    worldAgencyEnabled: false,
    advancedEnabled: false,
    advancedElements: ['social', 'relationship'],
    appearanceChance: 0,
    newGenerationEnabled: false,
    spontaneousMode: 'off',
    worldProfile: 'modern-korea',
    worldProfiles: [
      { id: 'modern-korea', name: '현대 한국 (예시)', category: '현재 세계관', entries: 18 },
      { id: 'romance-office', name: '오피스·일상 (예시)', category: '일상·현대', entries: 12 },
    ],
    characters: {
      character: {
        name: '김그남',
        kind: '캐릭터',
        aliases: ['그남', '김팀장'],
        records: [
          { id: 'rec-gn-1', type: 'core', ko: '겉으로는 무뚝뚝하지만 약속과 시간은 철저히 지킨다.', selected: true },
          { id: 'rec-gn-2', type: 'reaction', ko: '상대가 머뭇거리면 먼저 핵심을 짚어 묻는 편이다.', selected: true },
          { id: 'rec-gn-3', type: 'boundary', ko: '회사 업무 이야기를 사적인 자리까지 끌고 오는 것을 싫어한다.', selected: false },
        ],
      },
      persona: {
        name: '김챗시',
        kind: '페르소나',
        aliases: ['챗시'],
        records: [
          { id: 'rec-cs-1', type: 'core', ko: '분위기를 먼저 살피며 말하기 전에 한 번 더 고민한다.', selected: true },
          { id: 'rec-cs-2', type: 'expression', ko: '긴장하면 찻잔이나 컵을 만지작거리는 습관이 있다.', selected: true },
        ],
      },
      npcs: [
        {
          name: '박조연',
          kind: 'NPC',
          aliases: ['조연', '박대리'],
          records: [
            { id: 'rec-pj-1', type: 'core', ko: '김그남과 같은 회사 동료로 눈치가 빠르고 소식에 밝다.', selected: false },
          ],
        },
      ],
    },
    worldEntries: [
      { id: 'W001', title: '카페 (만남 장소)', status: '선택됨', ko: '조용한 동네 카페. 창가 자리는 대화가 잘 들리지 않지만 주위 시선이 적다.' },
      { id: 'W002', title: '회사 (직장 배경)', status: '제외됨', ko: '김그남과 박조연이 근무하는 사무실. 현재 장면 장소가 아니므로 제외됨.' },
      { id: 'W003', title: '집 (주거 공간)', status: '제외됨', ko: '각자의 귀가 공간. 현재 카페 장면과 무관하여 제외됨.' },
    ],
    memories: [
      { id: 'M01', title: '첫 만남', tag: '관계 시작', text: '비 오는 날 회사 앞 카페에서 우산을 빌려주며 처음 대화를 나눴다.' },
      { id: 'M02', title: '이전 약속', tag: '현재 연결', text: '지난주 금요일 퇴근 후 다시 카페에서 만나기로 약속했다.' },
      { id: 'M03', title: '과거 사건', tag: '미해결', text: '작년 프로젝트 마감 날 오해로 인해 한동안 어색하게 지낸 적이 있다.' },
    ],
    judgment: {
      statusText: '판독 완료 · 주입 준비 (가상 예시)',
      summary: {
        sceneState: '활발히 진행 중',
        relationship: '조금 가까워짐',
        primaryFocus: '현재 대화·행동에 직접 응답',
        eventRoute: '새 사건 없음',
        npcRoute: '미적용 (김챗시·김그남 중심)',
        worldChars: '현대 한국 · 1개 항목 선택 (카페)',
      },
      emotions: [
        { name: '김그남', state: '차분함 · 관심 (신뢰 +1)', detail: '약속 장소에 먼저 와서 김챗시의 말을 기다리고 있다.' },
        { name: '김챗시', state: '약간 긴장 · 기대', detail: '이전 약속 이후 오랜만에 마주 앉아 조심스럽게 말을 꺼낸다.' },
      ],
    },
    macroPreview: `<SCENE_FOCUS>Primary: the current dialogue or action. Weave into one scene.</SCENE_FOCUS>\n<WORLD_DIRECTION mode="natural">...</WORLD_DIRECTION>\n<CHARACTER_TO_USER_DIRECTION mode="dynamic">...</CHARACTER_TO_USER_DIRECTION>`,
  };
}
