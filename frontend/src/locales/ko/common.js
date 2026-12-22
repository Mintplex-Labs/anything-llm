// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      getStarted: "시작하기",
      welcome: "환영합니다",
    },
    llm: {
      title: "LLM 기본 설정",
      description:
        "AnythingLLM은 다양한 LLM 제공자와 연동할 수 있습니다. 여기서 선택한 서비스가 채팅을 담당하게 됩니다.",
    },
    userSetup: {
      title: "사용자 설정",
      description: "사용자 설정을 구성하세요.",
      howManyUsers: "이 인스턴스를 사용할 사용자는 몇 명인가요?",
      justMe: "나만 사용",
      myTeam: "팀 사용",
      instancePassword: "인스턴스 비밀번호",
      setPassword: "비밀번호를 설정하시겠습니까?",
      passwordReq: "비밀번호는 최소 8자 이상이어야 합니다.",
      passwordWarn: "이 비밀번호는 복구 방법이 없으니 꼭 안전하게 보관하세요.",
      adminUsername: "관리자 계정 사용자명",
      adminPassword: "관리자 계정 비밀번호",
      adminPasswordReq: "비밀번호는 최소 8자 이상이어야 합니다.",
      teamHint:
        "기본적으로 본인이 유일한 관리자가 됩니다. 온보딩이 완료되면 다른 사용자를 초대하거나 관리자로 지정할 수 있습니다. 비밀번호를 분실하면 관리자만 비밀번호를 재설정할 수 있으니 꼭 기억해 두세요.",
    },
    data: {
      title: "데이터 처리 및 개인정보 보호",
      description:
        "AnythingLLM은 여러분의 개인정보에 대한 투명성과 제어권을 최우선으로 생각합니다.",
      settingsHint: "이 설정은 언제든지 설정 메뉴에서 다시 변경할 수 있습니다.",
    },
    survey: {
      title: "AnythingLLM에 오신 것을 환영합니다",
      description:
        "여러분의 필요에 맞는 AnythingLLM을 만들 수 있도록 도와주세요. (선택 사항)",
      email: "이메일을 입력해 주세요",
      useCase: "AnythingLLM을 어떤 용도로 사용하실 예정인가요?",
      useCaseWork: "업무용",
      useCasePersonal: "개인용",
      useCaseOther: "기타",
      comment: "AnythingLLM을 어떻게 알게 되셨나요?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube 등 - 어떻게 알게 되셨는지 알려주세요!",
      skip: "설문 건너뛰기",
      thankYou: "소중한 의견 감사합니다!",
    },
  },
  common: {
    "workspaces-name": "워크스페이스 이름",
    selection: "모델 선택",
    saving: "저장 중...",
    saved: "저장됨",
    save: "저장",
    previous: "이전",
    next: "다음",
    optional: "선택 사항",
    yes: "예",
    no: "아니오",
    search: "검색",
    username_requirements:
      "사용자 이름은 2-64자여야 하고, 소문자로 시작해야 하며, 소문자, 숫자, 밑줄, 하이픈, 마침표만 포함할 수 있습니다.",
    on: "~에 대해",
    none: "없음",
    stopped: "멈춤",
    loading: "로딩 중",
    refresh: "새롭게",
    noResults: "결과가 없습니다",
  },
  settings: {
    title: "인스턴스 설정",
    invites: "초대",
    users: "사용자",
    workspaces: "워크스페이스",
    "workspace-chats": "워크스페이스 채팅",
    customization: "사용자 정의",
    "api-keys": "개발자 API",
    llm: "LLM",
    transcription: "텍스트 변환",
    embedder: "임베더",
    "text-splitting": "텍스트 분할과 청킹",
    "voice-speech": "음성과 말하기",
    "vector-database": "벡터 데이터베이스",
    embeds: "채팅 임베드",
    security: "보안",
    "event-logs": "이벤트 로그",
    privacy: "사생활 보호와 데이터",
    "ai-providers": "AI 제공자",
    "agent-skills": "에이전트 스킬",
    admin: "관리자",
    tools: "도구",
    "experimental-features": "실험적 기능",
    contact: "지원팀 연락",
    "browser-extension": "브라우저 확장 프로그램",
    "system-prompt-variables": "System Prompt Variables",
    interface: "UI 환경 설정",
    branding: "브랜딩 및 화이트라벨링",
    chat: "채팅",
    "mobile-app": "AnythingLLM 모바일",
    "community-hub": {
      title: "지역 커뮤니티 허브",
      trending: "인기 트렌드 탐색",
      "your-account": "당신의 계정",
      "import-item": "수입 품목",
    },
    channels: "채널",
    "available-channels": {
      telegram: "텔레그램",
    },
    "scheduled-jobs": "예정된 작업",
    "model-router": "모델 라우터",
    "image-generation": "이미지 생성",
    roles: "역할",
    "retention-policy": "보존 정책",
  },
  login: {
    "multi-user": {
      welcome: "웰컴!",
      "placeholder-username": "사용자 이름",
      "placeholder-password": "비밀번호",
      login: "로그인",
      validating: "유효성 검사 중...",
      "forgot-pass": "비밀번호를 잊으셨나요",
      reset: "재설정",
    },
    "sign-in": "{{appName}}에 로그인하세요.",
    "password-reset": {
      title: "비밀번호 재설정",
      description: "비밀번호를 재설정하려면 아래에 필요한 정보를 입력하세요.",
      "recovery-codes": "복구 코드",
      "back-to-login": "로그인으로 돌아가기",
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "에이전트 생성",
      editWorkspace: "워크스페이스 편집",
      uploadDocument: "문서 업로드",
    },
    greeting: "오늘 어떻게 도와드릴까요?",
    greetings: {
      anytime: {
        working_on: "어떤 작업을 해볼까요?",
        on_your_mind: "무슨 생각을 하고 계신가요?",
        where_to_start: "어디서부터 시작할까요?",
        ready: "준비되시면 말씀하세요.",
        think_it_through: "차근차근 생각해 봐요.",
      },
      morning: {
        good_morning: "좋은 아침이에요",
        first_today: "좋은 아침이에요. 오늘은 무엇부터 할까요?",
        fresh_start: "새로운 시작이에요. 무엇부터 해볼까요?",
      },
      afternoon: {
        good_afternoon: "좋은 오후예요",
        tackling: "좋은 오후예요. 어떤 일을 처리해 볼까요?",
        next_on_list: "다음 할 일은 무엇인가요?",
        keep_moving: "계속 이어가 봐요.",
      },
      evening: {
        good_evening: "좋은 저녁이에요",
        finish_strong: "좋은 저녁이에요. 마무리를 잘해 봐요.",
      },
      night: {
        midnight_oil: "늦게까지 일하고 계신가요?",
        late_one: "긴 밤이 될까요? 차근차근 생각해 봐요.",
        still_up: "아직 안 주무셨어요? 준비되시면 말씀하세요.",
      },
    },
  },
  "new-workspace": {
    title: "새 워크스페이스",
    placeholder: "내 워크스페이스",
  },
  "workspaces—settings": {
    general: "일반 설정",
    chat: "채팅 설정",
    vector: "벡터 데이터베이스",
    members: "구성원",
    agent: "에이전트 구성",
  },
  general: {
    vector: {
      title: "벡터 수",
      description: "벡터 데이터베이스에 있는 총 벡터 수입니다.",
    },
    names: {
      description: "이것은 워크스페이스의 표시 이름만 변경합니다.",
    },
    message: {
      title: "제안된 채팅 메시지",
      description: "워크스페이스 사용자가 사용할 메시지를 수정합니다.",
      add: "새 메시지 추가",
      save: "메시지 저장",
      heading: "저에게 설명해주세요",
      body: "AnythingLLM의 장점",
    },
    delete: {
      title: "워크스페이스 삭제",
      description:
        "이 워크스페이스와 모든 데이터를 삭제합니다. 이 작업은 모든 사용자에 대해 워크스페이스를 삭제합니다.",
      delete: "워크스페이스 삭제",
      deleting: "워크스페이스 삭제 중...",
      "confirm-start": "이 작업은",
      "confirm-end":
        "워크스페이스 전체를 삭제합니다. 이 작업은 벡터 데이터베이스에 있는 모든 벡터 임베딩을 제거합니다.\n\n원본 소스 파일은 그대로 유지됩니다. 이 작업은 되돌릴 수 없습니다.",
    },
  },
  chat: {
    llm: {
      title: "워크스페이스 LLM 제공자",
      description:
        "이 워크스페이스에서 사용할 특정 LLM 제공자와 모델입니다. 기본적으로 시스템 LLM 제공자와 설정을 사용합니다.",
      search: "모든 LLM 제공자 검색",
    },
    model: {
      title: "워크스페이스 채팅 모델",
      description:
        "이 워크스페이스에서 사용할 특정 채팅 모델입니다. 비어 있으면 시스템 LLM 기본 설정을 사용합니다.",
    },
    mode: {
      title: "채팅 모드",
      chat: {
        title: "채팅",
        description:
          "LLM의 일반적인 지식과 문서 컨텍스트를 활용하여 답변을 제공합니다. 도구를 사용하려면 @agent 명령을 사용해야 합니다.",
      },
      query: {
        title: "쿼리",
        description:
          "문서의 맥락이 발견되면 답변만 제공합니다.<b>필요한 경우, @agent 명령어를 사용하여 도구를 사용해야 합니다.</b>",
      },
      automatic: {
        description:
          "모델과 제공업체가 네이티브 도구 호출을 지원하는 경우, 자동으로 도구를 사용합니다. <br />네이티브 도구 호출이 지원되지 않는 경우, 도구를 사용하려면 @agent 명령을 사용해야 합니다.",
        title: "에이전트",
      },
    },
    prompt: {
      title: "시스템 프롬프트",
      description:
        "이 워크스페이스에서 사용할 프롬프트입니다. AI가 응답을 생성하기 위해 문맥과 지침을 정의합니다. AI가 질문에 대하여 정확한 응답을 생성할 수 있도록 신중하게 프롬프트를 제공해야 합니다.",
      history: {
        title: "시스템 프롬프트 기록",
        clearAll: "전체 삭제",
        noHistory: "저장된 시스템 프롬프트 기록이 없습니다",
        restore: "복원",
        delete: "삭제",
        publish: "커뮤니티 허브에 게시",
        deleteConfirm: "이 기록 항목을 삭제하시겠습니까?",
        clearAllConfirm:
          "모든 기록을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.",
        expand: "확장",
      },
    },
    refusal: {
      title: "쿼리 모드 거부 응답 메시지",
      "desc-start": "쿼리 모드에서",
      query: "응답에 사용할 수 있는",
      "desc-end": "컨텍스트를 찾을 수 없을 때 거부 응답 내용을 작성합니다.",
      "tooltip-title": "왜 이 메시지가 표시되나요?",
      "tooltip-description":
        "현재 쿼리 모드에서는 문서의 정보만을 사용합니다. 더 자유로운 대화를 원하시면 채팅 모드로 전환하거나, 채팅 모드에 대한 자세한 내용은 문서를 참고하세요.",
    },
    temperature: {
      title: "LLM 온도",
      "desc-end":
        "숫자가 높을수록 창의적입니다. 일부 모델에서는 너무 높게 설정하면 일관성 없는 응답이 나올 수 있습니다.",
      placeholder: "제공자 기본값",
    },
    reasoning_effort: {
      title: "추론 강도",
      default: "제공자 기본값",
      cannot_disable: "이 모델은 추론을 끌 수 없습니다.",
      levels: {
        off: "끄기",
        on: "켜기",
        minimal: "최소",
        low: "낮음",
        medium: "중간",
        high: "높음",
        xhigh: "매우 높음",
        max: "최대",
      },
    },
    token_limit_reached:
      "응답이 최대 출력 토큰 제한에 도달했습니다. 모델의 최대 출력 토큰 수를 늘려 더 긴 답변을 생성할 수 있도록 합니다.",
    no_response: "모델이 응답하지 못했습니다.",
    agent_session_exited: "에이전트 세션을 종료했습니다.",
    history_overflow: {
      title: "컨텍스트 관리",
      description:
        "채팅이 모델의 컨텍스트 창에 더 이상 들어가지 않을 때 어떻게 처리할지 정합니다.",
      compact: {
        title: "이전 메시지 요약 (권장)",
        description: "/compact처럼 이전 메시지를 요약으로 대체합니다.",
      },
      prune: {
        title: "가장 오래된 메시지 제외",
        description:
          "가장 오래된 메시지는 모델에 전달되지 않습니다. 요약은 하지 않습니다.",
      },
    },
    retention_prompt_removed:
      "이 프롬프트는 관리자의 보존 정책에 따라 삭제되었습니다.",
    retention_response_removed:
      "이 채팅은 관리자의 보존 정책에 따라 삭제되었습니다.",
  },
  "vector-workspace": {
    identifier: "벡터 데이터베이스 식별자",
    snippets: {
      title: "최대 문맥 조각",
      description:
        "이 설정은 채팅 또는 쿼리당 LLM에 전송될 최대 문맥 조각 수를 제어합니다.",
      recommend: "추천: 4",
    },
    doc: {
      title: "문서 유사성 임계값",
      description:
        "채팅과 관련이 있다고 판단되는 문서의 유사성 점수입니다. 숫자가 높을수록 질문에 대한 문서의 내용이 유사합니다.",
      zero: "제한 없음",
      low: "낮음 (유사성 점수 ≥ .25)",
      medium: "중간 (유사성 점수 ≥ .50)",
      high: "높음 (유사성 점수 ≥ .75)",
    },
    reset: {
      reset: "벡터 데이터베이스 재설정",
      resetting: "벡터 지우는 중...",
      confirm:
        "이 워크스페이스의 벡터 데이터베이스를 재설정하려고 합니다. 현재 임베딩된 모든 벡터 임베딩을 제거합니다.\n\n원본 소스 파일은 그대로 유지됩니다. 이 작업은 되돌릴 수 없습니다.",
      error: "워크스페이스 벡터 데이터베이스를 재설정할 수 없습니다!",
      success: "워크스페이스 벡터 데이터베이스가 재설정되었습니다!",
    },
  },
  agent: {
    "performance-warning":
      "도구 호출을 명시적으로 지원하지 않는 LLM의 성능은 모델의 기능과 정확도에 크게 좌우됩니다. 일부 기능은 제한되거나 작동하지 않을 수 있습니다.",
    provider: {
      title: "워크스페이스 에이전트 LLM 제공자",
      description:
        "이 워크스페이스의 @agent 에이전트에 사용할 특정 LLM 제공자 및 모델입니다.",
    },
    mode: {
      chat: {
        title: "워크스페이스 에이전트 채팅 모델",
        description:
          "이 워크스페이스의 @agent 에이전트에 사용할 특정 채팅 모델입니다.",
      },
      title: "워크스페이스 에이전트 모델",
      description:
        "이 워크스페이스의 @agent 에이전트에 사용할 특정 LLM 모델입니다.",
      wait: "-- 모델 기다리는 중 --",
    },
    skill: {
      contextSearch: {
        title: "문맥 검색",
        description:
          "에이전트가 임베딩된 문서와 추억을 검색해 쿼리에 답하는 데 도움이 되고, 요청 시 새 추억을 저장할 수 있도록 합니다.",
        skills: {
          "search-documents": {
            title: "임베딩된 문서",
            description: "업무 공간에 임베딩된 문서를 검색합니다",
          },
          "search-memories": {
            title: "추억",
            description: "글로벌 추억과 업무 공간 추억을 검색합니다",
          },
          "save-memory": {
            title: "추억 저장",
            description:
              "에이전트에게 무언가를 기억하라고 요청하면 업무 공간 추억을 저장합니다",
          },
        },
      },
      view: {
        title: "문서 보기 및 요약",
        description:
          "에이전트가 현재 임베딩된 워크스페이스의 문서 내용을 나열하고 요약할 수 있도록 합니다.",
      },
      scrape: {
        title: "웹사이트 스크래핑",
        description:
          "에이전트가 웹사이트를 방문하고 내용을 스크래핑할 수 있도록 합니다.",
      },
      generate: {
        title: "차트 생성",
        description:
          "기본 에이전트가 채팅에서 제공된 데이터를 이용하여 다양한 유형의 차트를 생성할 수 있도록 합니다.",
      },
      web: {
        title: "실시간 웹 검색 및 탐색",
        description:
          "웹 검색 (SERP) 제공업체와 연결하여 에이전트가 웹을 검색하고 질문에 답변하도록 설정합니다.",
      },
      sql: {
        title: "SQL 연결기",
        description:
          "여러 SQL 데이터베이스 제공업체에 연결하여 에이전트가 SQL을 활용하여 질문에 답변할 수 있도록 지원합니다.",
      },
      filesystem: {
        title: "파일 시스템 접근",
        description:
          "제 에이전트가 지정된 디렉토리 내에서 파일을 읽고, 쓰고, 검색하고, 관리할 수 있도록 합니다. 파일 편집, 디렉토리 탐색, 콘텐츠 검색을 지원합니다.",
        learnMore: "이 기술을 사용하는 방법에 대해 자세히 알아보세요.",
        configuration: "구성",
        readActions: "실행 내용 보기",
        writeActions: "실행 내용",
        warning:
          "파일 시스템 접근은 위험할 수 있습니다. 왜냐하면 파일 내용을 변경하거나 삭제할 수 있기 때문입니다. 사용하기 전에 반드시 <a>문서</a>를 참조하십시오.",
        skills: {
          "read-text-file": {
            title: "파일 읽기",
            description:
              "파일(텍스트, 코드, PDF, 이미지 등)의 내용을 읽습니다.",
          },
          "read-multiple-files": {
            title: "여러 파일을 읽기",
            description: "여러 파일을 한 번에 읽기",
          },
          "list-directory": {
            title: "디렉토리 목록",
            description: "폴더 내의 파일 및 디렉터리 목록 보기",
          },
          "search-files": {
            title: "파일 검색",
            description: "이름 또는 내용으로 파일을 검색",
          },
          "get-file-info": {
            title: "파일 정보 확인",
            description: "파일에 대한 자세한 메타데이터를 얻으세요.",
          },
          "edit-file": {
            title: "파일 편집",
            description: "텍스트 파일에 줄 단위로 편집",
          },
          "create-directory": {
            title: "디렉토리 생성",
            description: "새로운 디렉토리를 생성합니다.",
          },
          "move-file": {
            title: "파일 이동/이름 변경",
            description: "파일 및 폴더를 이동하거나 이름을 변경합니다.",
          },
          "copy-file": {
            title: "파일 복사",
            description: "파일 및 디렉터리를 복사",
          },
          "write-text-file": {
            title: "텍스트 파일 작성",
            description:
              "새로운 텍스트 파일을 생성하거나 기존 텍스트 파일을 덮어쓰기",
          },
        },
      },
      createFiles: {
        title: "문서 생성",
        description:
          "에이전트가 파워포인트 프레젠테이션, 엑셀 스프레드시트, 워드 문서, PDF 등 이진 파일 형식의 문서를 생성할 수 있도록 지원합니다. 파일은 채팅 창에서 직접 다운로드할 수 있습니다.",
        configuration: "사용 가능한 문서 유형",
        skills: {
          "create-text-file": {
            title: "텍스트 파일",
            description:
              "원하는 내용과 확장자(.txt, .md, .json, .csv 등)를 사용하여 텍스트 파일을 생성합니다.",
          },
          "create-pptx": {
            title: "파워포인트 프레젠테이션",
            description:
              "슬라이드, 제목, 마크다운 등을 포함하여 새로운 파워포인트 프레젠테이션을 만드세요.",
          },
          "create-pdf": {
            title: "PDF 문서",
            description:
              "기본 스타일을 적용하여 마크다운 또는 일반 텍스트에서 PDF 문서를 생성합니다.",
          },
          "create-xlsx": {
            title: "엑셀 스프레드시트",
            description:
              "표와 스타일을 포함한 표 형태의 데이터를 위한 엑셀 문서를 만드세요.",
          },
          "create-docx": {
            title: "워드 문서",
            description:
              "기본적인 스타일과 서식을 사용하여 워드 문서를 만드세요.",
          },
        },
      },
      gmail: {
        title: "GMail 연결기",
        description:
          "제 에이전트가 Gmail과 상호 작용할 수 있도록 설정하세요 - 이메일 검색, 스레드 읽기, 초안 작성, 이메일 전송, 그리고 받은 메일 관리 기능을 사용하세요. <a>문서를 참조하세요</a>.",
        multiUserWarning:
          "Gmail 통합 기능은 보안상의 이유로 다중 사용자 모드에서는 사용할 수 없습니다. 이 기능을 사용하려면 다중 사용자 모드를 비활성화해 주세요.",
        configuration: "Gmail 설정",
        deploymentId: "배포 ID",
        deploymentIdHelp: "당신의 Google Apps Script 웹 앱의 배포 ID",
        apiKey: "API 키",
        apiKeyHelp: "당신이 Google Apps Script 배포 시 설정한 API 키",
        configurationRequired:
          "Gmail 기능을 사용하려면 배포 ID와 API 키를 설정해 주세요.",
        configured: "설정됨",
        searchSkills: "검색 기술...",
        noSkillsFound: "검색 결과와 일치하는 기술이 없습니다.",
        categories: {
          search: {
            title: "이메일 검색 및 읽기",
            description: "Gmail 계정에서 이메일을 검색하고 읽으세요.",
          },
          drafts: {
            title: "샘플 이메일",
            description: "이메일 초안을 작성, 편집, 관리",
          },
          send: {
            title: "이메일 보내기 및 답변",
            description: "이메일을 보내고, 토론 스레드에 즉시 응답",
          },
          threads: {
            title: "이메일 스레드 관리",
            description:
              "이메일 스레드 관리 - 읽음/미읽음 표시, 아카이브, 삭제",
          },
          account: {
            title: "통합 통계",
            description: "메일함 통계 및 계정 정보 확인",
          },
        },
        skills: {
          search: {
            title: "이메일 검색",
            description: "Gmail 쿼리 구문을 사용하여 이메일 검색",
          },
          readThread: {
            title: "게시글 전체 읽기",
            description: "ID를 기준으로 전체 이메일 스레드를 읽기",
          },
          createDraft: {
            title: "초안 작성",
            description: "새로운 이메일 초안 작성",
          },
          createDraftReply: {
            title: "초안 답변 작성",
            description: "기존 스레드에 대한 답변 초안 작성",
          },
          updateDraft: {
            title: "초안 업데이트",
            description: "기존 이메일 초안을 업데이트합니다.",
          },
          getDraft: {
            title: "초안 보기",
            description: "ID를 사용하여 특정 초안을 검색/불러오기",
          },
          listDrafts: {
            title: "초안 목록",
            description: "모든 초안 이메일 목록을 표시",
          },
          deleteDraft: {
            title: "초안 삭제",
            description: "초안 이메일을 삭제",
          },
          sendDraft: {
            title: "초안 보내기",
            description: "기존 이메일 초안을 보내기",
          },
          sendEmail: {
            title: "이메일 보내기",
            description: "즉시 이메일을 보내세요.",
          },
          replyToThread: {
            title: "게시글에 답변",
            description: "이메일 스레드에 즉시 답변",
          },
          markRead: {
            title: "마크 리드",
            description: '특정 게시글을 "읽음"으로 표시',
          },
          markUnread: {
            title: "미리 읽기",
            description: '특정 스레드를 "읽지 않은 상태"로 표시',
          },
          moveToTrash: {
            title: "삭제",
            description: "스레드를 쓰레기함으로 이동",
          },
          moveToArchive: {
            title: "보관",
            description: "게시글을 보관",
          },
          moveToInbox: {
            title: "받은 편지함으로 이동",
            description: "스레드를 받은 편지함으로 이동",
          },
          getMailboxStats: {
            title: "메일함 통계",
            description: "읽지 않은 이메일 수 및 메일함 통계 확인",
          },
          getInbox: {
            title: "메일함 보기",
            description: "Gmail에서 받은 이메일을 효율적으로 관리하는 방법",
          },
        },
      },
      outlook: {
        title: "아웃룩 연결",
        description:
          "Microsoft Outlook와 상호 작용할 수 있도록 에이전트에게 Microsoft Graph API를 사용하도록 설정합니다. 이메일 검색, 스레드 읽기, 초안 작성, 이메일 전송, 그리고 Microsoft Graph API를 통해 이메일함을 관리할 수 있습니다. 자세한 내용은 <a>문서를 참조하세요</a>.",
        multiUserWarning:
          "Outlook 통합 기능은 보안상의 이유로 다중 사용자 모드에서는 사용할 수 없습니다. 이 기능을 사용하려면 다중 사용자 모드를 비활성화해 주십시오.",
        configuration: "아웃룩 설정",
        authType: "계정 유형",
        authTypeHelp:
          "인증할 수 있는 Microsoft 계정 유형을 선택합니다. '모든 계정'은 개인 및 업무/학교 계정을 모두 지원합니다. '개인 계정만'은 개인 Microsoft 계정에만 적용됩니다. '특정 Azure AD 테넌트의 계정만'은 특정 Azure AD 테넌트의 업무/학교 계정에만 적용됩니다.",
        authTypeCommon: "모든 계정 (개인 계정 및 직장/학교 계정)",
        authTypeConsumers: "개인 Microsoft 계정만 해당",
        authTypeOrganization: "단순히 조직 계정만 (세입자 ID 필요)",
        clientId: "애플리케이션 (고객) ID",
        clientIdHelp:
          "당신의 Azure AD 애플리케이션 등록 시 얻은 애플리케이션(클라이언트) ID",
        tenantId: "임대인 ID",
        tenantIdHelp:
          "Azure AD 애플리케이션 등록 시 얻은 (임차인) ID. 조직 내 사용자만 인증하는 경우에만 필요합니다.",
        clientSecret: "고객 비밀",
        clientSecretHelp: "Azure AD 애플리케이션 등록 시 얻은 클라이언트 비밀",
        configurationRequired:
          "아웃룩 기능을 사용하려면 클라이언트 ID와 클라이언트 비밀을 설정해 주세요.",
        authRequired:
          "먼저 사용자 정보를 저장한 다음, Microsoft를 통해 계정을 인증하여 설정 과정을 완료하십시오.",
        authenticateWithMicrosoft: "마이크로소프트와 인증",
        authenticated: "Microsoft Outlook와 성공적으로 인증되었습니다.",
        revokeAccess: "접근 권한 취소",
        configured: "설정됨",
        searchSkills: "검색 기술...",
        noSkillsFound: "검색하신 조건과 일치하는 기술이 없습니다.",
        categories: {
          search: {
            title: "이메일 검색 및 읽기",
            description: "Outlook 계정의 이메일을 검색하고 읽으세요.",
          },
          drafts: {
            title: "샘플 이메일",
            description: "이메일 초안을 작성, 편집 및 관리",
          },
          send: {
            title: "이메일 보내기",
            description: "새로운 이메일을 보내거나, 즉시 메시지에 응답",
          },
          account: {
            title: "통합 통계",
            description: "메일함 통계 및 계정 정보 확인",
          },
        },
        skills: {
          getInbox: {
            title: "메일함 보기",
            description: "최근에 받은 이메일을 Outlook 계정에서 확인",
          },
          search: {
            title: "이메일 검색",
            description: "Microsoft 검색 구문을 사용하여 이메일 검색",
          },
          readThread: {
            title: "대화 내용 읽기",
            description: "전체 이메일 대화 내용을 읽기",
          },
          createDraft: {
            title: "초안 작성",
            description:
              "새로운 이메일 초안을 작성하거나 기존 메시지에 대한 답변 초안을 작성합니다.",
          },
          updateDraft: {
            title: "초안 업데이트",
            description: "기존 이메일 초안을 업데이트합니다.",
          },
          listDrafts: {
            title: "초안 목록",
            description: "모든 초안 이메일 목록을 표시",
          },
          deleteDraft: {
            title: "초안 삭제",
            description: "초안 이메일을 삭제",
          },
          sendDraft: {
            title: "초안 보내기",
            description: "기존 이메일 초안을 보내기",
          },
          sendEmail: {
            title: "이메일 보내기",
            description: "새로운 이메일을 보내거나 기존 메시지에 즉시 응답",
          },
          getMailboxStats: {
            title: "메일함 통계",
            description: "폴더 수와 메일함 통계 정보를 확인합니다.",
          },
        },
      },
      googleCalendar: {
        title: "구글 캘린더 연동",
        description:
          "에이전트가 Google 캘린더와 상호 작용할 수 있도록 설정하세요 - 캘린더 보기, 이벤트 확인, 이벤트 생성 및 업데이트, RSVP 관리 등을 수행할 수 있습니다. <a>문서를 참조하세요</a>.",
        multiUserWarning:
          "Google 캘린더 통합 기능은 보안상의 이유로 다중 사용자 모드에서는 사용할 수 없습니다. 이 기능을 사용하려면 다중 사용자 모드를 비활성화해주세요.",
        configuration: "구글 캘린더 설정",
        deploymentId: "배포 ID",
        deploymentIdHelp: "당신의 구글 앱스 스크립트 웹 앱의 배포 ID",
        apiKey: "API 키",
        apiKeyHelp: "Google Apps Script 배포 시 설정한 API 키",
        configurationRequired:
          "구글 캘린더 기능을 사용하려면 배포 ID와 API 키를 설정해 주세요.",
        configured: "설정됨",
        searchSkills: "검색 기술...",
        noSkillsFound: "검색하신 조건과 일치하는 기술이 없습니다.",
        categories: {
          calendars: {
            title: "달력",
            description: "Google 캘린더를 확인하고 관리하세요.",
          },
          readEvents: {
            title: "이벤트 목록 보기",
            description: "일정 뷰 및 검색",
          },
          writeEvents: {
            title: "이벤트 생성 및 업데이트",
            description: "새로운 이벤트를 생성하고 기존 이벤트를 수정",
          },
          rsvp: {
            title: "참석 확인 관리",
            description: "이벤트에 대한 응답 상태를 관리하세요.",
          },
        },
        skills: {
          listCalendars: {
            title: "달력 목록",
            description:
              "자신이 소유하거나 구독하고 있는 모든 캘린더 목록을 작성하세요.",
          },
          getCalendar: {
            title: "달력 세부 정보 보기",
            description: "특정 캘린더에 대한 자세한 정보를 얻으세요.",
          },
          getEvent: {
            title: "이벤트 정보 보기",
            description: "특정 이벤트에 대한 자세한 정보를 얻으세요.",
          },
          getEventsForDay: {
            title: "오늘의 행사 정보 보기",
            description: "특정 날짜에 예정된 모든 행사 목록을 확인",
          },
          getEvents: {
            title: "이벤트 검색 (날짜 범위)",
            description: "사용자 지정 날짜 범위 내의 이벤트 가져오기",
          },
          getUpcomingEvents: {
            title: "다가오는 행사 보기",
            description:
              "오늘, 이번 주 또는 이번 달의 이벤트를 간단한 키워드를 사용하여 검색",
          },
          quickAdd: {
            title: "빠르게 이벤트 추가",
            description:
              '자연어 (예: "내일 오후 3시에 회의")를 사용하여 이벤트를 생성합니다.',
          },
          createEvent: {
            title: "이벤트 생성",
            description:
              "모든 속성에 대한 완전한 제어 기능을 갖춘 새로운 이벤트를 생성합니다.",
          },
          updateEvent: {
            title: "이벤트 업데이트",
            description: "기존 캘린더 이벤트 업데이트",
          },
          setMyStatus: {
            title: "RSVP 상태 설정",
            description: "행사 참여 여부를 수락, 거절, 또는 잠정적으로 수락",
          },
        },
      },
      scheduledJob: {
        title: "일정 기반 작업 생성",
        description:
          '대행자가 채팅을 통해 반복적인 예약 작업을 생성할 수 있도록 합니다(예: "매주 평일 오전 9시에 받은 이메일을 요약하여 제 이메일 주소로 보내기"). 단독 사용자 모드에서만 사용 가능합니다.',
      },
      generateImage: {
        title: "이미지 생성",
        description:
          "에이전트가 채팅에서 이미지를 생성하거나, 구성된 이미지 생성 제공업체를 사용하여 대화에 첨부된 이미지를 편집할 수 있도록 합니다.",
        noProvider:
          "이미지 생성 제공자가 설정되어 있지 않아 에이전트가 이 스킬을 사용하면 실패합니다. 먼저 <a>제공자를 설정</a>하세요.",
      },
    },
    mcp: {
      title: "MCP 서버",
      "loading-from-config": "구성 파일에서 MCP 서버 로드",
      "learn-more": "MCP 서버에 대해 더 자세히 알아보세요.",
      "no-servers-found": "MCP 서버를 찾을 수 없습니다.",
      "tool-warning":
        "최상의 성능을 위해, 불필요한 도구를 비활성화하여 컨텍스트를 보존하는 것을 고려해 보세요.",
      "stop-server": "MCP 서버 중단",
      "start-server": "MCP 서버 시작",
      "delete-server": "MCP 서버 삭제",
      "tool-count-warning":
        "이 MCP 서버에는 <b>에 설정된 {{count}} 도구가 있으며, 이는 모든 채팅에서 컨텍스트를 소비합니다. </b> 불필요한 도구를 비활성화하여 컨텍스트를 절약하는 것을 고려해 보세요.",
      "startup-command": "시작 명령어",
      command: "명령",
      arguments: "논쟁",
      "not-running-warning":
        "이 MCP 서버는 현재 실행 상태가 아닙니다. 중단되었거나, 시작 시 오류가 발생했을 수 있습니다.",
      "tool-call-arguments": "툴 호출 인자",
      "tools-enabled": "도구 사용 기능 활성화",
    },
    settings: {
      title: "에이전트 스킬 설정",
      "max-tool-calls": {
        title: "응답당 최대 툴 호출 횟수",
        description:
          "에이전트가 단일 응답을 생성하기 위해 사용할 수 있는 최대 툴의 개수입니다. 이를 통해 불필요한 툴 호출과 무한 루프를 방지합니다.",
      },
      "intelligent-skill-selection": {
        title: "지능형 기술 선택",
        description:
          "쿼리당 무제한의 도구 사용 및 컷 토큰 사용량을 최대 80%까지 줄일 수 있습니다 – AnythingLLM은 모든 프롬프트에 적합한 기술을 자동으로 선택합니다.",
        "max-tools": {
          title: "맥스 툴스",
          description:
            "각 쿼리에 사용할 수 있는 최대 도구 수입니다. 큰 컨텍스트 모델의 경우, 이 값을 더 높은 값으로 설정하는 것을 권장합니다.",
        },
      },
      "clarifying-questions": {
        title: "대리인에게 추가 질문을 할 수 있도록 허용",
        "beta-badge": "베타",
        description:
          "활성화되면, 에이전트는 요청이 모호할 경우 간단한 확인 질문을 할 수 있습니다.",
        "max-per-turn": {
          title: "각 턴당 질문 횟수 제한",
          description:
            "담당자가 단일 설문 조사에서 질문할 수 있는 질문의 수는 몇 개입니까?",
        },
      },
    },
  },
  recorded: {
    title: "워크스페이스 채팅",
    description:
      "이것들은 사용자들이 보낸 모든 채팅과 메시지입니다. 생성 날짜별로 정렬되어 있습니다.",
    export: "내보내기",
    table: {
      id: "ID",
      by: "보낸 사람",
      workspace: "워크스페이스",
      prompt: "프롬프트",
      response: "응답",
      at: "보낸 시각",
    },
  },
  customization: {
    interface: {
      title: "UI 환경 설정",
      description: "AnythingLLM의 UI 환경을 원하는 대로 설정하세요.",
    },
    branding: {
      title: "브랜딩 및 화이트라벨링",
      description:
        "AnythingLLM 인스턴스에 맞춤 브랜딩을 적용해 화이트라벨링할 수 있습니다.",
      tabs: {
        identity: "아이덴티티",
        colors: "색상",
        sidebar: "사이드바",
        browser: "웹 브라우저",
      },
    },
    chat: {
      title: "채팅",
      description: "AnythingLLM의 채팅 환경을 원하는 대로 설정하세요.",
      auto_submit: {
        title: "음성 입력 자동 전송",
        description:
          "일정 시간 동안 음성이 감지되지 않으면 음성 입력을 자동으로 전송합니다.",
      },
      auto_speak: {
        title: "응답 자동 음성 출력",
        description: "AI의 응답을 자동으로 음성으로 들려줍니다.",
      },
      spellcheck: {
        title: "맞춤법 검사 활성화",
        description: "채팅 입력란에서 맞춤법 검사를 켜거나 끌 수 있습니다.",
      },
    },
    items: {
      theme: {
        title: "테마",
        description: "애플리케이션의 색상 테마를 선택하세요.",
      },
      "show-scrollbar": {
        title: "스크롤바 표시",
        description: "채팅 창에서 스크롤바를 표시하거나 숨길 수 있습니다.",
      },
      "support-email": {
        title: "지원 이메일",
        description:
          "사용자가 도움이 필요할 때 접근할 수 있는 지원 이메일 주소를 설정하세요.",
      },
      "app-name": {
        title: "이름",
        description:
          "로그인 페이지에 모든 사용자에게 표시될 애플리케이션 이름을 설정하세요.",
      },
      "display-language": {
        title: "표시 언어",
        description:
          "AnythingLLM의 UI에 사용할 언어를 선택하세요. 번역이 제공되는 경우에만 적용됩니다.",
      },
      logo: {
        title: "브랜드 로고",
        description: "모든 페이지에 표시할 맞춤 로고를 업로드하세요.",
        add: "맞춤 로고 추가",
        recommended: "권장 크기: 800 x 200",
        remove: "제거",
        replace: "교체",
      },
      "browser-appearance": {
        title: "브라우저 표시 설정",
        description:
          "앱이 열려 있을 때 브라우저 탭과 제목의 표시 방식을 맞춤 설정하세요.",
        tab: {
          title: "탭 제목",
          description:
            "앱이 브라우저에서 열려 있을 때 사용할 맞춤 탭 제목을 설정하세요.",
        },
        favicon: {
          title: "파비콘",
          description: "브라우저 탭에 사용할 맞춤 파비콘을 지정하세요.",
        },
      },
      "sidebar-footer": {
        title: "사이드바 하단 항목",
        description: "사이드바 하단에 표시될 푸터 항목을 맞춤 설정하세요.",
        icon: "아이콘",
        link: "링크",
      },
      "render-html": {
        title: "채팅에서 HTML 렌더링",
        description:
          "어시스턴트 응답에 HTML 응답을 표시합니다.\n이는 응답 품질의 훨씬 더 높은 수준을 달성할 수 있지만, 잠재적인 보안 위험으로 이어질 수도 있습니다.",
      },
      "disable-auto-scroll": {
        title: "자동 스크롤 기능 끄기",
        description:
          "새 메시지가 도착할 때 자동으로 채팅 내용이 맨 아래로 스크롤되는 기능을 비활성화합니다.",
      },
      palette: {
        title: "색상 팔레트",
        description:
          "색상 팔레트를 선택하세요. 이는 밝은 모드와 어두운 모드 모두에 적용됩니다.",
        enforced: "관리자가 이 인스턴스에 대한 색상 팔레트를 설정했습니다.",
        "default-badge": "기본값",
      },
      "instance-palettes": {
        title: "색상 팔레트",
        description:
          "팔레트를 클릭하면 이 인스턴스의 모든 사용자에게 기본 팔레트로 설정됩니다. 사용자 정의 팔레트는 배경, 사이드바, 콘텐츠에 색을 입히는 메인 색상과 버튼 및 링크용 강조 색상으로 구성됩니다.",
        new: "새로운 팔레트",
        edit: "팔레트 편집",
        delete: "색상 팔레트 삭제",
        name: "색상 팔레트 이름",
        "name-required": "팔레트에 이름을 지정해 주세요.",
        colors: {
          main: "메인 색상",
          accent: "강조 색상",
        },
        "preview-note":
          '앱 전체에서 변경 사항을 미리 확인하고, "완료" 버튼을 클릭하면 변경 사항이 저장됩니다.',
        done: "완료",
        cancel: "취소",
        enforce: "기본 색상 팔레트 강제 적용",
        "enforce-description":
          "이 인스턴스의 모든 사용자가 기본 색상 팔레트를 사용하며 변경할 수 없습니다.",
        "save-failed": "색상 팔레트 저장 실패: {{error}}",
      },
    },
  },
  api: {
    title: "API 키",
    description:
      "API 키는 소유자가 프로그래밍 방식으로 이 AnythingLLM 인스턴스에 액세스하고 관리할 수 있도록 합니다.",
    link: "API 문서 읽기",
    generate: "새 API 키 생성",
    empty: "API 키를 찾을 수 없습니다",
    actions: "작업",
    messages: {
      error: "오류: {{error}}",
    },
    modal: {
      title: "새 API 키 만들기",
      cancel: "취소",
      close: "닫기",
      create: "API 키 만들기",
      helper:
        "생성된 API 키는 이 AnythingLLM 인스턴스에 프로그래밍 방식으로 접근하고 구성하는 데 사용할 수 있습니다.",
      name: {
        label: "이름",
        placeholder: "프로덕션 통합",
        helper:
          "선택 사항입니다. 나중에 쉽게 식별할 수 있도록 알아보기 쉬운 이름을 사용하세요.",
      },
      editTitle: "API 키 권한 범위 편집",
      save: "저장",
      scope: {
        label: "권한 범위",
        helper: {
          full: "이 인스턴스의 모든 항목에 액세스하고 관리할 수 있습니다.",
          chat: "워크스페이스와 스레드에서 채팅하고, 새 스레드를 시작하고, 채팅 기록을 볼 수 있습니다.",
          workspace:
            "워크스페이스와 임베드된 문서, 스레드를 업데이트하거나 삭제할 수 있습니다. 채팅하려면 '채팅' 권한이 필요합니다.",
          documents:
            "공유 문서 저장소에서 문서를 업로드하고, 읽고, 정리할 수 있습니다. 특정 워크스페이스로 제한된 키는 해당 워크스페이스에만 업로드할 수 있습니다.",
          openai:
            "OpenAI 호환 엔드포인트를 사용할 수 있습니다. 키의 워크스페이스를 대상으로 한 Chat completions도 포함됩니다.",
          embeds: "채팅 임베드를 관리하고 해당 채팅을 볼 수 있습니다.",
          mcp: "MCP 서버를 조회, 시작, 중지, 제거하고 도구를 켜거나 끌 수 있습니다. 서버를 추가하거나 편집하려면 '전체 액세스'가 필요합니다.",
          users:
            "사용자, 초대, 워크스페이스 멤버를 관리할 수 있습니다. 관리자를 만들거나 변경할 수는 없습니다.",
          sso: "관리자를 포함한 모든 사용자로 로그인할 수 있는 로그인 토큰을 발급합니다. 이 키는 전체 액세스 키처럼 취급하세요.",
        },
      },
      workspaces: {
        label: "특정 워크스페이스로 제한",
        placeholder: "워크스페이스 선택",
        empty: "워크스페이스를 찾을 수 없습니다",
        helper:
          "제한하지 않으면 키의 권한 범위가 모든 워크스페이스에 적용됩니다.",
        instanceWide:
          "다음 권한 범위는 인스턴스 전체에 적용되며 선택한 워크스페이스로 제한되지 않습니다: {{scopes}}",
      },
    },
    row: {
      copy: "API 키 복사",
      copied: "복사됨",
      unnamed: "--",
      deleteConfirm:
        "이 API 키를 비활성화하시겠습니까?\n비활성화하면 더 이상 사용할 수 없습니다.\n\n이 작업은 되돌릴 수 없습니다.",
      edit: "권한 범위 편집",
      noScopes: "권한 범위 없음",
      noWorkspaces: "워크스페이스 없음",
    },
    table: {
      name: "이름",
      key: "API 키",
      by: "생성한 사람",
      created: "생성일",
      scope: "권한 범위",
    },
    scopes: {
      full: "전체 액세스",
      chat: "채팅",
      workspace: "워크스페이스",
      documents: "문서",
      openai: "OpenAI 호환",
      embeds: "채팅 임베드",
      mcp: "MCP 서버",
      users: "사용자",
      sso: "SSO",
    },
  },
  llm: {
    title: "LLM 기본 설정",
    description:
      "이것은 채팅과 임베딩을 하기 위한 선호하는 LLM 제공자의 인증입니다. 이 키가 현재 활성 상태이고 정확해야 AnythingLLM이 제대로 작동합니다.",
    provider: "LLM 제공자",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Azure 서비스 엔드포인트",
        api_key: "API 키",
        chat_deployment_name: "채팅 배포 이름",
        chat_model_token_limit: "채팅 모델 토큰 한도",
        model_type: "모델 유형",
        default: "기본값",
        reasoning: "추론",
        agent_api: "에이전트 API",
        agent_api_tooltip:
          "에이전트 호출에 사용되는 API입니다. 배포에 Responses API가 필요한 경우(예: 도구를 사용하는 GPT-6)가 아니면 Chat Completions를 유지하세요. 모든 모델이나 리전이 Responses API를 지원하지는 않습니다.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
        model_type_tooltip:
          '만약 귀하의 배포가 추론 모델(o1, o1-mini, o3-mini 등)을 사용한다면, 이 옵션을 "추론"으로 설정하십시오. 그렇지 않으면, 챗봇 요청이 실패할 수 있습니다.',
      },
    },
  },
  transcription: {
    title: "텍스트 변환 모델 기본 설정",
    description:
      "이것은 선호하는 텍스트 변환 모델 제공자의 인증입니다. 이 키가 현재 활성 상태이고 정확해야 미디어 파일 및 오디오가 텍스트 변환됩니다.",
    provider: "텍스트 변환 제공자",
    "warn-start":
      "RAM 또는 CPU 성능이 제한된 머신에서 로컬 위스퍼 모델을 사용하면 미디어 파일을 처리할 때 AnythingLLM이 중단될 수 있습니다.",
    "warn-recommend": "최소 2GB RAM과 10Mb 보다 작은 파일 업로드를 권장합니다.",
    "warn-end": "내장된 모델은 첫 번째 사용 시 자동으로 다운로드됩니다.",
  },
  embedding: {
    title: "임베딩 기본 설정",
    "desc-start":
      "임베딩 엔진을 지원하지 않는 LLM을 사용할 때 텍스트를 임베딩하는 데 다른 임베딩 엔진 제공자의 인증이 필요할 수 있습니다.",
    "desc-end":
      "임베딩은 텍스트를 벡터로 변환하는 과정입니다. 파일과 프롬프트를 AnythingLLM이 처리할 수 있는 형식으로 변환하려면 이러한 인증이 필요합니다.",
    provider: {
      title: "임베딩 제공자",
    },
  },
  text: {
    title: "텍스트 분할 및 청킹 기본 설정",
    "desc-start":
      "새 문서를 벡터 데이터베이스에 삽입하기 전에 기본 텍스트 분할 방식을 변경할 수 있습니다.",
    "desc-end":
      "텍스트 분할 방식과 그 영향을 이해하고 있는 경우에만 이 설정을 변경해야 합니다.",
    size: {
      title: "텍스트 청크 크기",
      description: "단일 벡터에 들어갈 수 있는 최대 문자 길이입니다.",
      recommend: "임베드 모델 최대 길이는",
    },
    overlap: {
      title: "텍스트 청크 겹침",
      description:
        "청킹 동안 두 인접 텍스트 청크 간에 겹칠 수 있는 최대 문자 수입니다.",
    },
  },
  vector: {
    title: "벡터 데이터베이스",
    description:
      "이것은 AnythingLLM 인스턴스가 벡터 데이터베이스 사용을 위한 인증 설정입니다. 이 키가 활성 상태이고 정확해야 합니다.",
    provider: {
      title: "벡터 데이터베이스 제공자",
      description: "LanceDB를 선택하면 설정이 필요 없습니다.",
    },
  },
  embeddable: {
    title: "임베드 가능한 채팅 위젯",
    description:
      "임베드 가능한 채팅 위젯은 하나의 워크스페이스에 연결된 공개용 채팅방입니다. 이를 통해 워크스페이스 설정이 적용된 채팅방을 일반인들에게 공개할 수 있습니다.",
    create: "임베드 생성",
    table: {
      workspace: "워크스페이스",
      chats: "보낸 채팅",
      active: "활성 도메인",
      created: "생성일",
    },
  },
  "embed-chats": {
    title: "임베드 채팅",
    export: "내보내기",
    description: "게시한 임베드에서의 모든 채팅과 메시지의 기록입니다.",
    table: {
      embed: "임베드",
      sender: "보낸 사람",
      message: "메시지",
      response: "응답",
      at: "보낸 시각",
      feedback: "피드백",
    },
  },
  event: {
    title: "이벤트 로그",
    description:
      "모니터링을 위해 이 인스턴스에서 발생하는 모든 작업과 이벤트를 확인합니다.",
    clear: "이벤트 로그 지우기",
    table: {
      type: "이벤트 유형",
      user: "사용자",
      occurred: "발생 시각",
    },
  },
  privacy: {
    title: "개인정보와 데이터 처리",
    description:
      "연결된 타사 제공자와 AnythingLLM이 데이터를 처리하는 방식을 구성합니다.",
    anonymous: "익명 원격 분석 활성화",
  },
  connectors: {
    "search-placeholder": "데이터 커넥터 검색",
    "no-connectors": "데이터 커넥터를 찾을 수 없습니다.",
    obsidian: {
      vault_location: "볼트 위치",
      vault_description:
        "모든 노트와 연결을 가져오려면 Obsidian 볼트 폴더를 선택하세요.",
      selected_files: "{{count}}개의 마크다운 파일을 찾았습니다",
      importing: "볼트 가져오는 중...",
      import_vault: "볼트 가져오기",
      processing_time: "볼트 크기에 따라 시간이 다소 소요될 수 있습니다.",
      vault_warning:
        "충돌을 방지하려면 Obsidian 볼트가 현재 열려 있지 않은지 확인하세요.",
    },
    github: {
      name: "GitHub 저장소",
      description:
        "공개 또는 비공개 GitHub 저장소 전체를 한 번의 클릭으로 가져옵니다.",
      URL: "GitHub 저장소 URL",
      URL_explained: "가져오려는 GitHub 저장소의 URL을 입력하세요.",
      token: "GitHub 액세스 토큰",
      optional: "선택 사항",
      token_explained: "요청 제한을 방지하기 위한 액세스 토큰입니다.",
      token_explained_start: "무엇보다 중요한 것은,",
      token_explained_link1: "개인 액세스 토큰",
      token_explained_middle:
        "이 없으면 GitHub API의 요청 제한으로 인해 가져올 수 있는 파일 수가 제한될 수 있습니다. ",
      token_explained_link2: "임시 액세스 토큰을 생성",
      token_explained_end: "하여 이 문제를 피할 수 있습니다.",
      ignores: "파일 무시 목록",
      git_ignore:
        "수집 중 무시할 파일을 .gitignore 형식으로 입력하세요. 저장하려면 각 항목 입력 후 엔터를 누르세요.",
      task_explained:
        "가져오기가 완료되면 모든 파일이 문서 선택기에서 워크스페이스에 임베딩할 수 있도록 제공됩니다.",
      branch: "가져올 브랜치",
      branch_loading: "-- 사용 가능한 브랜치 불러오는 중 --",
      branch_explained: "가져오려는 브랜치를 선택하세요.",
      token_information:
        "<b>GitHub 액세스 토큰</b>을 입력하지 않으면 GitHub의 공개 API 요청 제한으로 인해 이 데이터 커넥터는 저장소의 <b>최상위</b> 파일만 수집할 수 있습니다.",
      token_personal:
        "여기에서 GitHub 계정으로 무료 개인 액세스 토큰을 발급받을 수 있습니다.",
    },
    gitlab: {
      name: "GitLab 저장소",
      description:
        "공개 또는 비공개 GitLab 저장소 전체를 한 번의 클릭으로 가져옵니다.",
      URL: "GitLab 저장소 URL",
      URL_explained: "가져오려는 GitLab 저장소의 URL을 입력하세요.",
      token: "GitLab 액세스 토큰",
      optional: "선택 사항",
      token_description: "GitLab API에서 추가로 가져올 엔터티를 선택하세요.",
      token_explained_start: "무엇보다 중요한 것은,",
      token_explained_link1: "개인 액세스 토큰",
      token_explained_middle:
        "이 없으면 GitLab API의 요청 제한으로 인해 가져올 수 있는 파일 수가 제한될 수 있습니다. ",
      token_explained_link2: "임시 액세스 토큰을 생성",
      token_explained_end: "하여 이 문제를 피할 수 있습니다.",
      fetch_issues: "이슈를 문서로 가져오기",
      ignores: "파일 무시 목록",
      git_ignore:
        "수집 중 무시할 파일을 .gitignore 형식으로 입력하세요. 저장하려면 각 항목 입력 후 엔터를 누르세요.",
      task_explained:
        "가져오기가 완료되면 모든 파일이 문서 선택기에서 워크스페이스에 임베딩할 수 있도록 제공됩니다.",
      branch: "가져올 브랜치",
      branch_loading: "-- 사용 가능한 브랜치 불러오는 중 --",
      branch_explained: "가져오려는 브랜치를 선택하세요.",
      token_information:
        "<b>GitLab 액세스 토큰</b>을 입력하지 않으면 GitLab의 공개 API 요청 제한으로 인해 이 데이터 커넥터는 저장소의 <b>최상위</b> 파일만 수집할 수 있습니다.",
      token_personal:
        "여기에서 GitLab 계정으로 무료 개인 액세스 토큰을 발급받을 수 있습니다.",
    },
    youtube: {
      name: "YouTube 자막 가져오기",
      description: "링크를 통해 YouTube 동영상 전체의 자막을 가져옵니다.",
      URL: "YouTube 동영상 URL",
      URL_explained_start:
        "자막을 가져올 YouTube 동영상의 URL을 입력하세요. 동영상에는 반드시 ",
      URL_explained_link: "자막(Closed Captions)",
      URL_explained_end: " 이 활성화되어 있어야 합니다.",
      task_explained:
        "가져오기가 완료되면 자막이 문서 선택기에서 워크스페이스에 임베딩할 수 있도록 제공됩니다.",
    },
    "website-depth": {
      name: "웹사이트 대량 링크 수집",
      description:
        "웹사이트와 하위 링크를 지정한 깊이까지 크롤링하여 수집합니다.",
      URL: "웹사이트 URL",
      URL_explained: "수집하려는 웹사이트의 URL을 입력하세요.",
      depth: "크롤링 깊이",
      depth_explained:
        "시작 URL에서 몇 단계의 하위 링크까지 따라가서 수집할지 지정합니다.",
      max_pages: "최대 페이지 수",
      max_pages_explained: "수집할 최대 링크(페이지) 개수를 설정합니다.",
      task_explained:
        "수집이 완료되면 모든 크롤링된 콘텐츠가 문서 선택기에서 워크스페이스에 임베딩할 수 있도록 제공됩니다.",
    },
    confluence: {
      name: "Confluence",
      description: "한 번의 클릭으로 전체 Confluence 페이지를 가져옵니다.",
      deployment_type: "Confluence 배포 유형",
      deployment_type_explained:
        "Confluence 인스턴스가 Atlassian 클라우드에 호스팅되어 있는지, 자체 서버에 설치되어 있는지 선택하세요.",
      base_url: "Confluence 기본 URL",
      base_url_explained: "Confluence 공간의 기본 URL을 입력하세요.",
      space_key: "Confluence 스페이스 키",
      space_key_explained:
        "가져올 Confluence 스페이스의 키입니다. 보통 ~로 시작합니다.",
      username: "Confluence 사용자명",
      username_explained: "Confluence 계정의 사용자명을 입력하세요.",
      auth_type: "Confluence 인증 방식",
      auth_type_explained:
        "Confluence 페이지에 접근할 때 사용할 인증 방식을 선택하세요.",
      auth_type_username: "사용자명 + 액세스 토큰",
      auth_type_personal: "개인 액세스 토큰",
      token: "Confluence 액세스 토큰",
      token_explained_start:
        "인증을 위해 액세스 토큰이 필요합니다. 액세스 토큰은",
      token_explained_link: "여기에서 생성할 수 있습니다",
      token_desc: "인증용 액세스 토큰",
      pat_token: "Confluence 개인 액세스 토큰",
      pat_token_explained: "Confluence 계정의 개인 액세스 토큰입니다.",
      task_explained:
        "가져오기가 완료되면 페이지 내용이 문서 선택기에서 워크스페이스에 임베딩할 수 있도록 제공됩니다.",
      bypass_ssl: "SSL 인증서 유효성 검사 우회",
      bypass_ssl_explained:
        "자체 서명된 인증서를 사용하는 자체 호스팅 Confluence 인스턴스에 대해 SSL 인증서 유효성 검사를 우회하기 위해 이 옵션을 활성화합니다.",
    },
    manage: {
      documents: "문서 관리",
      "data-connectors": "데이터 커넥터",
    },
    directory: {
      "my-documents": "내 문서",
      "new-folder": "새 폴더",
      "search-document": "문서 검색",
      "no-documents": "문서 없음",
      "move-workspace": "워크스페이스로 이동",
      "delete-confirmation":
        "이 파일과 폴더를 삭제하시겠습니까?\n삭제 시 시스템에서 완전히 제거되며, 기존 워크스페이스에서도 자동으로 삭제됩니다.\n이 작업은 되돌릴 수 없습니다.",
      "removing-message":
        "{{count}}개의 문서와 {{folderCount}}개의 폴더를 삭제하는 중입니다. 잠시만 기다려 주세요.",
      "move-success": "{{count}}개의 문서를 성공적으로 이동했습니다.",
      no_docs: "문서 없음",
      select_all: "전체 선택",
      deselect_all: "전체 선택 해제",
      remove_selected: "선택 항목 삭제",
      save_embed: "저장 및 임베딩",
      "total-documents_one": "{{count}} 문서",
      "total-documents_other": "{{count}} 관련 문서",
      "search-results_one": "{{count}} 결과",
      "search-results_other": "{{count}} 결과",
      "in-workspace": "사무실 내",
      "upload-files": "파일 업로드",
      "add-link": "링크 추가",
      "selected-count_one": "{{count}} 선택됨",
      "selected-count_other": "{{count}} 선택됨",
      "move-to-folder": "폴더로 이동",
      "ready-to-embed_one": "{{count}} 파일이 삽입 준비가 완료되었습니다.",
      "ready-to-embed_other": "{{count}} 파일이 삽입 준비가 완료되었습니다.",
      "add-to-queue": "큐에 추가",
      staged: "삽입할 준비가 되었습니다",
      pinned: "고정",
      watching: "시청",
      pin: "작업 공간에 추가",
      unpin: "워크스페이스에서 제거",
      watch: "변화를 주시거나, 변화를 주시도록 주의",
      unwatch: "변화를 주시하는 것을 멈추세요",
      "remove-from-workspace": "작업 공간에서 제거",
    },
    upload: {
      "processor-offline": "문서 처리기가 오프라인 상태입니다",
      "processor-offline-desc":
        "현재 문서 처리기가 오프라인이어서 파일을 업로드할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      "click-upload": "클릭하여 업로드하거나 파일을 끌어다 놓으세요",
      "file-types":
        "텍스트 파일, CSV, 스프레드시트, 오디오 파일 등 다양한 파일을 지원합니다!",
      "or-submit-link": "또는 링크 제출",
      "placeholder-link": "https://example.com",
      fetching: "가져오는 중...",
      "fetch-website": "웹사이트 가져오기",
      "privacy-notice":
        "이 파일들은 이 AnythingLLM 인스턴스에서 실행 중인 문서 처리기로 업로드됩니다. 파일은 제3자에게 전송되거나 공유되지 않습니다.",
    },
    pinning: {
      what_pinning: "문서 고정이란 무엇인가요?",
      pin_explained_block1:
        "AnythingLLM에서 문서를 <b>고정</b>하면 해당 문서의 전체 내용을 프롬프트 창에 삽입하여 LLM이 완전히 이해할 수 있도록 합니다.",
      pin_explained_block2:
        "이 기능은 <b>대용량 컨텍스트 모델</b>이나 지식 기반에 중요한 소형 파일에 가장 적합합니다.",
      pin_explained_block3:
        "기본 설정만으로 원하는 답변을 얻지 못할 때, 문서 고정은 한 번의 클릭으로 더 높은 품질의 답변을 얻을 수 있는 좋은 방법입니다.",
      accept: "확인했습니다",
    },
    watching: {
      what_watching: "문서 감시는 무엇을 하나요?",
      watch_explained_block1:
        "AnythingLLM에서 문서를 <b>감시</b>하면 원본 소스에서 정기적으로 문서 내용을 <i>자동으로</i> 동기화합니다. 이 파일이 관리되는 모든 워크스페이스의 내용이 자동으로 업데이트됩니다.",
      watch_explained_block2:
        "이 기능은 현재 온라인 기반 콘텐츠만 지원하며, 수동으로 업로드한 문서에는 사용할 수 없습니다.",
      watch_explained_block3_start: "감시 중인 문서는 ",
      watch_explained_block3_link: "파일 관리자",
      watch_explained_block3_end: " 관리자 화면에서 관리할 수 있습니다.",
      accept: "확인했습니다",
    },
    gitea: {
      name: "기테아 저장소",
      description:
        "어떤 Gitea 인스턴스에서든 전체 공개 또는 사내 저장소를 단일 클릭으로 가져올 수 있습니다.",
      URL: "Gitea 저장소 URL",
      URL_explained:
        "수집하려는 저장소의 URL (자체 호스팅된 Gitea 인스턴스에 적용)",
      token: "Gitea 접근 토큰",
      optional: "선택 사항",
      token_explained:
        "개인 저장소 또는 인증이 필요한 인스턴스의 저장소를 수집하려면 액세스 토큰이 필요합니다.",
      token_explained_start: "(어떤 것) 없이",
      token_explained_link1: "액세스 토큰",
      token_explained_end:
        "Gitea 인스턴스가 공개적으로 노출하는 저장소만 수집할 수 있습니다.",
      ignores: "파일 무시",
      git_ignore:
        "수집 시 특정 파일을 무시하도록 `.gitignore` 형식으로 목록을 작성합니다. 저장하려는 항목마다 엔터를 누르세요.",
      task_explained:
        "모든 파일이 완료되면, 문서 선택기에서 워크스페이스에 삽입할 수 있습니다.",
      branch: "파일을 가져올 서버 또는 브랜치를 선택하세요.",
      branch_loading: "– 사용 가능한 브랜치 로딩 중 –",
      branch_explained: "파일을 가져올 서버를 선택하세요.",
      token_information:
        "<b>Gitea 접근 토큰</b>을 입력하지 않으면, 이 데이터 연결기는 귀하의 Gitea 인스턴스에서 <b>공개적으로 읽을 수 있는</b> 저장소에서만 파일을 수집할 수 있습니다.",
    },
  },
  chat_window: {
    preset_compact_description: "이 채팅을 요약하여 컨텍스트 창을 확보합니다.",
    compaction: {
      compact_chat: "채팅을 요약하여 공간 확보",
      summarized: "채팅이 요약되었습니다",
      tokens: "~{{tokens}} 토큰",
      summarizing: "채팅 요약 중...",
      summarizing_step: "채팅 요약 중 ({{step}} / {{steps}})...",
      title: "채팅 요약",
      description:
        "위의 메시지는 계속 표시되지만, 모델에는 해당 메시지 대신 이 요약이 전달됩니다.",
      chats_summarized: "요약된 채팅",
      tokens_saved: "절약된 토큰",
      before: "요약 전",
      after: "요약 후",
      stopped: "요약이 중단되었습니다. 채팅은 변경되지 않았습니다.",
      failed: "채팅을 요약하지 못했습니다.",
    },
    loading_chat_history: "채팅 기록을 불러오는 중...",
    loading_chat_recalling: "우리의 대화를 불러오는 중...",
    loading_chat_remembering: "우리가 나눈 이야기를 기억하는 중...",
    attachments_processing:
      "첨부 파일을 처리 중입니다. 잠시만 기다려 주세요...",
    send_message: "메시지 보내기",
    attach_file: "이 채팅에 파일 첨부",
    text_size: "텍스트 크기 변경",
    microphone: "프롬프트를 음성으로 입력",
    send: "프롬프트 메시지를 워크스페이스로 전송",
    tts_speak_message: "TTS로 메시지 읽기",
    copy: "복사",
    regenerate: "다시 생성",
    regenerate_response: "응답 다시 생성",
    good_response: "좋은 답변",
    more_actions: "더 많은 작업",
    fork: "포크",
    delete: "삭제",
    cancel: "취소",
    edit_prompt: "프롬프트 수정",
    edit_response: "응답 수정",
    preset_reset_description: "채팅 기록을 초기화하고 새 채팅을 시작합니다",
    add_new_preset: "새 프리셋 추가",
    command: "명령어",
    your_command: "your-command",
    placeholder_prompt: "이 내용이 프롬프트 앞에 삽입됩니다.",
    description: "설명",
    placeholder_description: "LLM에 대한 시로 응답합니다.",
    save: "저장",
    small: "작게",
    normal: "보통",
    large: "크게",
    workspace_llm_manager: {
      search: "LLM 제공자 검색",
      loading_workspace_settings: "워크스페이스 설정을 불러오는 중...",
      available_models: "{{provider}}의 사용 가능한 모델",
      available_models_description:
        "이 워크스페이스에서 사용할 모델을 선택하세요.",
      save: "이 모델 사용하기",
      saving: "모델을 워크스페이스 기본값으로 설정 중...",
      missing_credentials: "이 제공자의 인증 정보가 없습니다!",
      missing_credentials_description: "클릭하여 인증 정보를 설정하세요",
    },
    submit: "제출",
    edit_info_user:
      '"제출"은 AI 응답을 다시 생성합니다. "저장"은 사용자 메시지만 업데이트합니다.',
    edit_info_assistant: "당신이 변경한 내용은 바로 이 답변에 저장됩니다.",
    see_less: "더 보기",
    see_more: "더 보기",
    tools: "도구",
    text_size_label: "글자 크기",
    select_model: "모델 선택",
    sources: "출처",
    document: "문서",
    similarity_match: "경쟁",
    source_count_one: "{{count}} 참조",
    source_count_other: "{{count}} 관련 참고 자료",
    add_new: "새로운 항목 추가",
    edit: "수정",
    publish: "출판",
    stop_generating: "응답 생성 중단",
    slash_commands: "슬래시 명령어",
    agent_skills: "에이전트의 역량",
    manage_agent_skills: "에이전트 역량 관리",
    agent_skills_disabled_in_session:
      "활성 에이전트 세션 중에 기술을 변경할 수 없습니다. 먼저 /exit 명령을 사용하여 세션을 종료하십시오.",
    start_agent_session: "에이전트 세션 시작",
    use_agent_session_to_use_tools:
      "채팅에서 도구를 사용하려면, 프롬프트의 시작 부분에 '@agent'을 사용하여 에이전트 세션을 시작할 수 있습니다.",
    agent_invocation: {
      model_wants_to_call: "모델이 통화하고 싶어",
      approve: "승인",
      reject: "거부",
      always_allow: "항상 {{skillName}}을 허용",
      tool_call_was_approved: "도구 사용 승인",
      tool_call_was_rejected: "도구 호출이 거부되었습니다.",
      clarifying_skip: "에이전트에게 결정하도록 맡기세요",
      clarifying_submit: "제출",
      clarifying_skipped: "당신은 에이전트에게 결정권을 넘겨주세요.",
      clarifying_timeout: "제한 시간 내에 답변이 제출되지 않았습니다.",
      clarifying_pagination: "{{current}}의 {{total}}",
      clarifying_prev_aria: "이전 질문",
      clarifying_next_aria: "다음 질문",
      clarifying_close_aria: "닫고 건너뛰기",
      clarifying_other: "그 외",
      clarifying_other_placeholder: "본인의 답변을 입력하세요",
      batch_progress: "{{answered}}가 {{total}}에 답변",
      batch_skip_this: "넘어가",
      batch_submit_all: "모든 항목 제출",
      batch_next: "다음",
      answer_skipped: "[사용자가 건너뛰었습니다]",
      email: {
        send_title: "이메일 보내기",
        reply_title: "답장 보내기",
        draft_title: "초안 만들기",
        draft_reply_title: "답장 초안 만들기",
        update_draft_title: "초안 업데이트",
        send_draft_title: "초안 보내기",
        via_provider: "{{provider}} 경유",
        to: "받는 사람:",
        subject: "제목:",
        add_recipient: "받는 사람 추가",
        remove_recipient: "{{email}} 삭제",
        edit: "편집",
        done: "완료",
        deny: "거부",
        sent_to: "받는 사람: {{recipients}}",
        sent: "보냄",
        saved_to: "초안 저장됨 · 받는 사람: {{recipients}}",
        saved: "초안 저장됨",
        attachment_one: "첨부파일 {{count}}개",
        attachment_other: "첨부파일 {{count}}개",
        not_sent_denied: "보내지 않음 · 에이전트에게 중지하도록 지시함",
        not_sent_timeout: "보내지 않음 · 제시간에 응답 없음",
        not_saved_denied: "저장되지 않음 · 에이전트에게 중지하도록 지시함",
        not_saved_timeout: "저장되지 않음 · 제시간에 응답 없음",
        show_preview: "이메일 보기",
        hide_preview: "이메일 숨기기",
      },
    },
    custom_skills: "맞춤형 기술",
    agent_flows: "에이전트 흐름",
    no_tools_found: "일치하는 도구가 없습니다.",
    loading_mcp_servers: "MCP 서버 로딩 중...",
    app_integrations: "앱 통합",
    sub_skills: "세부 기술",
    memories: {
      title: "추억",
      empty:
        "아직 기억이 없습니다. 에이전트에게 무언가를 기억하도록 요청하거나",
      empty_cta: "새로운 기억을 만들어 보세요",
      tab_workspace: "업무 공간",
      tab_global: "글로벌",
      auto_extraction: {
        label: "자동으로 기록된 기억",
        description: "비서에게 자동으로 추억을 저장하도록 설정하세요.",
      },
      menu: {
        edit: "편집",
        delete: "삭제",
        move_to_global: "글로벌로 확장",
        move_to_workspace: "워크스페이스로 이동",
      },
      modal: {
        create_title: "기억 만들기",
        edit_title: "메모리 편집",
        create_description:
          '기억은 간결하고 명확한 문장으로 표현해야 합니다. 예: "사용자는 JavaScript보다 Python을 선호합니다"',
        edit_description: "이 메모의 내용을 업데이트하세요.",
        label: "기억",
        placeholder:
          "예: 사용자의 이름은 조, 사용자는 AnythingLLM에서 근무, 등",
        create: "만들다",
        save: "저장",
        cancel: "취소",
      },
    },
    stt_unsupported: "이 브라우저에서는 마이크 접근이 지원되지 않습니다.",
    stt_mic_denied:
      "마이크에 접근할 수 없습니다. 권한을 부여하고 다시 시도해 주십시오.",
    stt_transcription_failed: "전사 오류: {{error}}",
    export: "채팅 내용을 다음 형식으로 내보내기:",
    exporting: "수출 중…",
    preset_img_description: "텍스트 프롬프트에서 이미지를 생성합니다.",
    generating_response: "응답 생성",
    response_failed: "메시지에 응답할 수 없었습니다.",
    response_failed_reason: "이유: {{reason}}",
    thought_in_progress: "모델은 생각 중입니다…",
    thoughts: "생각들",
    leave_generating: {
      title: "응답 생성 중단?",
      description:
        "현재 대화를 종료하면 모델이 응답을 생성하는 것을 중단시키고, 이 상태를 되돌릴 수 없습니다.",
      cancel: "취소",
      confirm: "계속",
    },
    context_window: {
      title: "컨텍스트 창",
      usage: "{{used}} / {{window}} 토큰",
      estimates: "토큰 수는 추정치입니다.",
      parts: {
        system: "시스템 프롬프트",
        tools: "도구 정의",
        chat: "채팅 메시지",
        files: "파일 및 문서",
        other: "기타 (도구 및 검색 결과, 기억)",
      },
      attached_files: "첨부 파일 ({{count}})",
      tokens: "{{tokens}} 토큰",
      no_files: "첨부 파일 없음",
    },
  },
  profile_settings: {
    edit_account: "계정 정보 수정",
    profile_picture: "프로필 사진",
    remove_profile_picture: "프로필 사진 삭제",
    username: "사용자명",
    new_password: "새 비밀번호",
    password_description: "비밀번호는 최소 8자 이상이어야 합니다.",
    cancel: "취소",
    update_account: "계정 정보 업데이트",
    theme: "테마 설정",
    language: "선호 언어",
    failed_upload: "프로필 사진 업로드 실패: {{error}}",
    upload_success: "프로필 사진이 업로드되었습니다.",
    failed_remove: "프로필 사진 삭제 실패: {{error}}",
    profile_updated: "프로필이 업데이트되었습니다.",
    failed_update_user: "사용자 정보 업데이트 실패: {{error}}",
    account: "계정",
    support: "지원",
    signout: "로그아웃",
  },
  "keyboard-shortcuts": {
    title: "단축키 안내",
    shortcuts: {
      settings: "설정 열기",
      workspaceSettings: "현재 워크스페이스 설정 열기",
      home: "홈으로 이동",
      workspaces: "워크스페이스 관리",
      apiKeys: "API 키 설정",
      llmPreferences: "LLM 기본 설정",
      chatSettings: "채팅 설정",
      help: "단축키 도움말 보기",
      showLLMSelector: "워크스페이스 LLM 선택기 열기",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "성공!",
        success_description:
          "시스템 프롬프트가 커뮤니티 허브에 성공적으로 게시되었습니다!",
        success_thank_you: "커뮤니티에 공유해주셔서 감사합니다!",
        view_on_hub: "커뮤니티 허브에서 보기",
        modal_title: "시스템 프롬프트 게시",
        name_label: "이름",
        name_description: "시스템 프롬프트의 표시 이름입니다.",
        name_placeholder: "나의 시스템 프롬프트",
        description_label: "설명",
        description_description:
          "시스템 프롬프트의 목적이나 용도를 설명해 주세요.",
        tags_label: "태그",
        tags_description:
          "태그를 추가하면 시스템 프롬프트를 더 쉽게 검색할 수 있습니다. 여러 개의 태그를 추가할 수 있습니다. 최대 5개, 태그당 20자 이내로 입력해 주세요.",
        tags_placeholder: "태그 입력 후 Enter를 눌러 추가",
        visibility_label: "공개 범위",
        public_description: "공개 시스템 프롬프트는 모든 사용자에게 보입니다.",
        private_description: "비공개 시스템 프롬프트는 본인만 볼 수 있습니다.",
        publish_button: "커뮤니티 허브에 게시",
        submitting: "게시 중...",
        prompt_label: "프롬프트",
        prompt_description:
          "실제로 LLM을 안내하는 데 사용될 시스템 프롬프트를 입력하세요.",
        prompt_placeholder: "여기에 시스템 프롬프트를 입력하세요...",
      },
      agent_flow: {
        success_title: "성공!",
        success_description:
          "에이전트 플로우가 커뮤니티 허브에 성공적으로 게시되었습니다!",
        success_thank_you: "커뮤니티에 공유해주셔서 감사합니다!",
        view_on_hub: "커뮤니티 허브에서 보기",
        modal_title: "에이전트 플로우 게시",
        name_label: "이름",
        name_description: "에이전트 플로우의 표시 이름입니다.",
        name_placeholder: "나의 에이전트 플로우",
        description_label: "설명",
        description_description:
          "에이전트 플로우의 목적이나 용도를 설명해 주세요.",
        tags_label: "태그",
        tags_description:
          "태그를 추가하면 에이전트 플로우를 더 쉽게 검색할 수 있습니다. 여러 개의 태그를 추가할 수 있습니다. 최대 5개, 태그당 20자 이내로 입력해 주세요.",
        tags_placeholder: "태그 입력 후 Enter를 눌러 추가",
        visibility_label: "공개 범위",
        submitting: "게시 중...",
        submit: "커뮤니티 허브에 게시",
        privacy_note:
          "에이전트 플로우는 민감한 데이터를 보호하기 위해 항상 비공개로 업로드됩니다. 게시 후 커뮤니티 허브에서 공개 범위를 변경할 수 있습니다. 게시 전에 플로우에 민감하거나 개인 정보가 포함되어 있지 않은지 꼭 확인해 주세요.",
      },
      slash_command: {
        success_title: "성공!",
        success_description:
          "슬래시 커맨드가 커뮤니티 허브에 성공적으로 게시되었습니다!",
        success_thank_you: "커뮤니티에 공유해주셔서 감사합니다!",
        view_on_hub: "커뮤니티 허브에서 보기",
        modal_title: "슬래시 커맨드 게시",
        name_label: "이름",
        name_description: "슬래시 커맨드의 표시 이름입니다.",
        name_placeholder: "나의 슬래시 커맨드",
        description_label: "설명",
        description_description:
          "슬래시 커맨드의 목적이나 용도를 설명해 주세요.",
        tags_label: "태그",
        tags_description:
          "태그를 추가하면 슬래시 커맨드를 더 쉽게 검색할 수 있습니다. 여러 개의 태그를 추가할 수 있습니다. 최대 5개, 태그당 20자 이내로 입력해 주세요.",
        tags_placeholder: "태그 입력 후 Enter를 눌러 추가",
        visibility_label: "공개 범위",
        public_description: "공개 슬래시 커맨드는 모든 사용자에게 보입니다.",
        private_description: "비공개 슬래시 커맨드는 본인만 볼 수 있습니다.",
        publish_button: "커뮤니티 허브에 게시",
        submitting: "게시 중...",
        prompt_label: "프롬프트",
        prompt_description: "슬래시 커맨드가 실행될 때 사용될 프롬프트입니다.",
        prompt_placeholder: "여기에 프롬프트를 입력하세요...",
      },
      generic: {
        unauthenticated: {
          title: "인증 필요",
          description:
            "항목을 게시하려면 AnythingLLM 커뮤니티 허브에 인증해야 합니다.",
          button: "커뮤니티 허브에 연결",
        },
      },
    },
  },
  security: {
    title: "보안",
    multiuser: {
      title: "다중 사용자 모드",
      description:
        "다중 사용자 모드를 활성화하여 인스턴스가 팀 사용을 지원하도록 설정합니다.",
      enable: {
        "is-enable": "다중 사용자 모드가 활성화되었습니다",
        enable: "다중 사용자 모드 활성화",
        description:
          "당신은 기본 관리자가 됩니다. 관리자로서 모든 신규 사용자 또는 관리자의 계정을 생성해야 합니다. 비밀번호를 잃어버리면 관리자만 비밀번호를 재설정할 수 있습니다.",
        username: "관리자 계정 사용자 이름",
        password: "관리자 계정 비밀번호",
      },
    },
    password: {
      title: "비밀번호 보호",
      description:
        "AnythingLLM 인스턴스를 비밀번호로 보호하십시오. 이 비밀번호를 잊어버리면 복구 방법이 없으므로 반드시 저장하세요.",
      "password-label": "인스턴스 비밀번호",
    },
  },
  home: {
    welcome: "환영합니다",
    chooseWorkspace: "워크스페이스를 선택하여 채팅을 시작하세요!",
    notAssigned:
      "현재 워크스페이스에 할당되지 않았습니다.\n워크스페이스에 대한 접근을 요청하려면 관리자에게 문의하세요.",
    goToWorkspace: '워크스페이스로 이동 "{{workspace}}"',
  },
  telegram: {
    title: "텔레그램 봇",
    description:
      "AnyLLM 인스턴스를 Telegram과 연결하여, 어떤 기기에서든 워크스페이스와 채팅할 수 있도록 합니다.",
    setup: {
      step1: {
        title: "1단계: 텔레그램 봇을 만드세요",
        description:
          "텔레그램에서 @BotFather를 열고, <code>/newbot</code>를 <code>@BotFather</code>에게 보내고, 안내에 따라 진행하여 API 토큰을 복사합니다.",
        "open-botfather": "BotFather 시작",
        "instruction-1": "1. 링크를 열거나 QR 코드를 스캔",
        "instruction-2":
          "2. <code>/newbot</code>를 <code>@BotFather</code>에게 전송",
        "instruction-3": "3. 봇의 이름과 사용자 이름을 선택하세요.",
        "instruction-4": "4. 받은 API 토큰을 복사합니다.",
      },
      step2: {
        title: "2단계: 봇을 연결합니다.",
        description:
          "@BotFather로부터 받은 API 토큰을 복사하여, 봇이 채팅할 기본 워크스페이스를 선택하세요.",
        "bot-token": "봇 토큰",
        connecting: "연결 중...",
        "connect-bot": "연결 봇",
      },
      security: {
        title: "권장 보안 설정",
        description:
          "추가적인 보안을 위해, @BotFather에서 다음 설정을 구성해 주세요.",
        "disable-groups": "— 그룹에 봇 추가 방지",
        "disable-inline": "— 인라인 검색에서 봇 사용을 방지",
        "obscure-username":
          "자명한 봇 사용자 이름을 피하고, 발견 가능성을 줄이기 위해",
      },
      "toast-enter-token": "봇 토큰을 입력해 주세요.",
      "toast-connect-failed": "봇 연결에 실패했습니다.",
    },
    connected: {
      status: "연결된",
      "status-disconnected":
        "연결되지 않음 – 토큰이 만료되었거나 유효하지 않을 수 있습니다",
      "placeholder-token": "새로운 봇 토큰을 붙여넣으세요...",
      reconnect: "재 연결",
      workspace: "업무 공간",
      "bot-link": "봇 링크",
      "voice-response": "음성 응답",
      disconnecting: "연결 해제 중...",
      disconnect: "연결 해제",
      "voice-text-only": "텍스트만",
      "voice-mirror": "(사용자가 음성으로 응답하면, 음성으로 답변)",
      "voice-always": "항상 음성 메시지 (답변과 함께 오디오 전송)",
      "toast-disconnect-failed": "봇과의 연결을 해제하는 데 실패했습니다.",
      "toast-reconnect-failed": "봇과의 연결에 실패했습니다.",
      "toast-voice-failed": "음성 모드 업데이트에 실패했습니다.",
      "toast-approve-failed": "사용자 승인에 실패했습니다.",
      "toast-deny-failed": "사용자에게 거부 권한을 부여하지 못함.",
      "toast-revoke-failed": "사용자 계정 삭제에 실패했습니다.",
    },
    users: {
      "pending-description":
        "승인 대기 중인 사용자. 여기 표시된 매칭 코드를 자신의 Telegram 채팅에서 표시된 코드로 일치시켜 주세요.",
      unknown: "알 수 없음",
    },
  },
  scheduledJobs: {
    title: "예정된 작업",
    enableNotifications: "채용 결과에 대한 브라우저 알림 활성화",
    description:
      "정기적으로 실행되는 AI 작업을 생성하고, 일정을 설정합니다. 각 작업은 선택적으로 도구를 사용하여 프롬프트를 실행하고, 결과를 저장하여 검토합니다.",
    newJob: "새로운 직업",
    loading: "로딩 중...",
    emptyTitle: "현재 예약된 작업은 없습니다.",
    emptySubtitle: "시작하기 위해 하나를 만들어 보세요.",
    table: {
      name: "이름",
      schedule: "일정",
      status: "상태",
      lastRun: "마지막 기록",
      nextRun: "다음 경주",
      actions: "행동",
    },
    confirmDelete: "정말로 이 예약된 작업을 삭제하시겠습니까?",
    toast: {
      deleted: "직책 삭제",
      triggered: "직업이 성공적으로 시작되었습니다.",
      triggerFailed: "작업 실행에 실패",
      triggerSkipped: "이 프로젝트는 이미 진행 중입니다.",
      killed: "직업이 성공적으로 종료되었습니다.",
      killFailed: "일자리를 유지하지 못함",
    },
    row: {
      neverRun: "절대 질주하지 마세요",
      viewRuns: "실행 횟수",
      runNow: "지금 실행하세요",
      enable: "활성화",
      disable: "비활성화",
      edit: "편집",
      delete: "삭제",
    },
    modal: {
      titleEdit: "예정된 작업 수정",
      titleNew: "새로 예약된 작업",
      nameLabel: "이름",
      namePlaceholder: "예: 매일 뉴스 요약",
      promptLabel: "요청",
      promptPlaceholder: "각 실행 시 실행 지시",
      scheduleLabel: "일정",
      modeBuilder: "건축업자",
      modeCustom: "맞춤형",
      cronPlaceholder: "Cron 표현 (예: 0 9 * * *)",
      currentSchedule: "현재 일정:",
      toolsLabel: "(선택 사항) 도구",
      toolsDescription:
        "이 작업에서 사용할 수 있는 에이전트 도구를 선택합니다. 선택 사항이 없으면 작업은 어떤 도구 없이 실행됩니다.",
      toolsSearch: "검색",
      toolsNoResults: "어떤 도구도 해당되지 않습니다",
      required: "필수",
      requiredFieldsBanner:
        "직업을 생성하려면 모든 필수 항목을 정확하게 작성해 주세요.",
      cancel: "취소",
      saving: "저축 중...",
      updateJob: "업데이트",
      createJob: "일 만들기",
      jobUpdated: "직책 변경",
      jobCreated: "새로운 직책 생성",
    },
    builder: {
      fallbackWarning:
        '이 표현은 시각적으로 수정할 수 없습니다. 원본을 유지하려면 "사용자 지정" 모드로 변경하거나, 아래의 내용을 변경하여 덮어쓰십시오.',
      run: "달리기",
      frequency: {
        minute: "매 분마다",
        hour: "시간당",
        day: "매일",
        week: "매주",
        month: "매월",
      },
      every: "모든",
      minuteOne: "1분",
      minuteOther: "{{count}} 분",
      atMinute: "분",
      pastEveryHour: "과거, 매 시간",
      at: "~에서",
      on: "~에 대해",
      onDay: "특정 날",
      ofEveryMonth: "매달",
      weekdays: {
        sun: "태양",
        mon: "월요일",
        tue: "화요일",
        wed: "수요일",
        thu: "목요일",
        fri: "금요일",
        sat: "토",
      },
    },
    runHistory: {
      back: "이전으로",
      title: "실행 기록: {{name}}",
      schedule: "일정:",
      emptyTitle: "이 업무에 아직 성과가 없습니다.",
      emptySubtitle: "현재 작업을 실행하고 결과를 확인하세요.",
      runNow: "지금 실행",
      table: {
        status: "상태",
        started: "시작",
        duration: "기간",
        error: "오류",
      },
      stopJob: "직업 중단",
    },
    runDetail: {
      loading: "로딩 중: 실행 세부 정보...",
      notFound: "실행 명령을 찾을 수 없습니다.",
      back: "뒤",
      unknownJob: "알 수 없는 직업",
      runHeading: "{{name}} — 실행: #{{id}}",
      duration: "기간: {{value}}",
      creating: "만들기...",
      threadFailed: "스레드를 생성하는 데 실패했습니다.",
      sections: {
        prompt: "요청",
        error: "오류",
        thinking: "생각 ({{count}})",
        toolCalls: "도구 호출 ({{count}})",
        files: "파일 ({{count}})",
        response: "응답",
        metrics: "지표",
      },
      metrics: {
        promptTokens: "프롬프트 토큰:",
        completionTokens: "완료 토큰:",
      },
      stopJob: "직업 중단",
      killing: "멈추다...",
      continueInThread: "채팅 계속",
    },
    toolCall: {
      arguments: "논거",
      showResult: "결과 표시",
      hideResult: "결과 숨기기",
    },
    file: {
      unknown: "알 수 없는 파일",
      download: "다운로드",
      downloadFailed: "파일 다운로드 실패",
      types: {
        powerpoint: "파워포인트",
        pdf: "PDF 문서",
        word: "워드 문서",
        spreadsheet: "스프레드시트",
        generic: "파일",
      },
    },
    status: {
      completed: "완료",
      failed: "실패",
      timed_out: "시간 초과",
      running: "달리기",
      queued: "대기 중",
    },
  },
  "model-router": {
    title: "모델 라우터",
    description:
      "모델 라우터는 특정 조건에 따라 채팅 메시지를 자동으로 다른 LLM 제공업체 및 모델로 전달하는 규칙을 정의할 수 있도록 합니다.",
    table: {
      name: "이름",
      fallback: "대체",
      rules: "규칙",
      workspaces: "업무 공간",
    },
    "no-routers": "현재 모델형 라우터는 없습니다.",
    "empty-description":
      "아직 라우터 모델은 설정되지 않았습니다. 시작하려면 하나를 설정하십시오.",
    "new-router-button": "새로운 라우터",
    "delete-confirm":
      '라우터 "{{name}}"을 삭제하시겠습니까?\n이 작업은 모든 규칙을 삭제하고 해당 라우터를 사용하는 모든 워크스페이스를 분리합니다.\n\n이 작업은 되돌릴 수 없습니다.',
    "toast-deleted": "라우터 삭제",
    "toast-delete-failed": "라우터 삭제에 실패했습니다: {{error}}",
    "new-router": {
      title: "새로운 모델 라우터 생성",
      name: "이름",
      "name-placeholder": "예: 비용 최적화",
      description: "설명",
      "description-placeholder": "선택 사항 설명",
      "fallback-label": "주요 공급업체 및 모델",
      "fallback-description":
        "다음과 같은 경우에 사용됩니다. 특정 경로 규칙과 일치하는 규칙이 없을 때, LLM(대규모 언어 모델)에 의해 분류된 규칙을 평가하는 데에도 사용됩니다.",
      "cooldown-label": "캐시 쿨다운 (초)",
      "cooldown-help":
        "라우팅 결정이 규칙 재평가 전에 얼마나 오래 캐싱되는지 설정합니다. 0으로 설정하면 캐싱을 비활성화합니다.",
      "name-required": "이름이 필요합니다.",
      "fallback-required": "주요 공급업체 및 모델 정보가 필요합니다.",
      cancel: "취소",
      create: "라우터 생성",
    },
    "edit-router": {
      "back-to-routers": "모델 라우터로 돌아가기",
      title: "라우터 편집: {{name}}",
      save: "변경 사항 저장",
      "toast-update-failed": "라우터 업데이트에 실패했습니다.",
    },
    rules: {
      title: "라우팅 규칙",
      "title-with-name": "라우터 규칙: {{name}}",
      description:
        "특정 제공업체 및 모델로 메시지가 전송되는 시기와 방법을 결정하는 규칙을 정의합니다.",
      "add-rule": "규칙 추가",
      "delete-confirm": '규칙 "{{title}}" 삭제하시겠습니까?',
      "toast-delete-failed": "규칙 삭제에 실패했습니다.",
      "toast-reorder-failed": "재정렬 규칙 적용 실패",
      "no-rules": "규정이 아직 정해지지 않았습니다.",
      "empty-description":
        "특정 제공업체 및 모델로 채팅 메시지를 라우팅하는 규칙을 추가합니다.",
      "new-rule-button": "새로운 규칙",
      "calculated-section-label": "계산된 규칙 – 우선 순위에 따라 평가",
      "llm-section-label":
        "LLM 규칙 — 계산된 규칙이 일치하는 경우 일괄적으로 평가",
      "llm-rule-body":
        '다음 단계는 <desc>"{{description}}"</desc>을 매칭한 후, <route>{{route}}</route>로 경로를 지정하는 것입니다.',
      "calculated-no-conditions":
        "특정 조건 없음 – <route>{{route}}</route> 경로로 이동",
      "calculated-single-condition":
        '만약 <prop> {{property}} </prop> {{comparator}} <val> "{{value}}" </val> 이면, <route> {{route}} </route>로 이동합니다.',
      "calculated-multi-condition":
        "만약 <cond>{{conditions}}</cond> 중 {{quantifier}} 조건을 충족하면, <route>{{route}}</route>로 이동합니다.",
      "comparator-contains": "포함",
      "comparator-matches": "경쟁",
      "comparator-between": "사이",
      "badge-llm": "대규모 언어 모델 (LLM)",
      "badge-calculated": "계산된",
      "aria-drag-to-reorder": "드래그하여 순서를 변경",
      "aria-edit-rule": "편집 규칙",
      "aria-delete-rule": "규칙 삭제",
      "quantifier-any": "어떤",
      "quantifier-all": "모든",
    },
    "rule-form": {
      "title-label": "제목",
      "rule-type": "규칙 유형",
      "property-label": "부동산",
      "property-select": "선택",
      "comparator-label": "비교",
      "comparator-select": "선택",
      "value-label": "가치",
      "add-condition": "조건 추가",
      "remove-condition": "조건 제거",
      "conditions-incomplete":
        "조건 {{index}}이 불완전합니다. 속성, 비교 연산자, 값을 채워주세요.",
      "match-description-label": "경기 설명",
      "match-description-placeholder":
        "예를 들어, 사용자가 법률, 계약, 또는 규정 준수에 대해 질문하는 경우",
      "match-description-help":
        "이 규칙이 적용되어야 하는 상황을 설명해주세요. LLM은 이를 평가하여 실제로 적용할지 여부를 결정합니다.",
      "route-to-label": "제공업체 및 모델 경로",
      "route-to-description":
        "이 규칙과 일치하는 경우, 이 제공업체/모델을 사용하십시오.",
      cancel: "취소",
      saving: "저축 중...",
      "update-rule": "업데이트 규칙",
      "create-rule": "규칙 생성",
      "title-required": "제목이 필요합니다",
      "toast-save-failed": "규칙 저장에 실패했습니다.",
      "type-calculated-label": "계산된",
      "type-calculated-description":
        "콘텐츠, 토큰 수, 또는 시간 등의 메시지 속성을 기준으로 매칭합니다.",
      "type-llm-label": "LLM 분류",
      "type-llm-description":
        "제공해 주신 설명에 따라 LLM을 사용하여 메시지를 분류합니다.",
      "prop-prompt-content": "요청 내용",
      "prop-token-count": "대화 토큰 수",
      "prop-message-count": "대화 메시지 수",
      "prop-current-hour": "현재 시간 (0-23)",
      "prop-has-image": "이미지 첨부 파일이 있는지",
      "cmp-contains": "포함",
      "cmp-matches-regex": "정규 표현 일치",
      "cmp-equals": "동등한",
      "cmp-not-equals": "같지 않음",
      "cmp-greater-than": "보다 큼",
      "cmp-greater-than-or-equal": "보다 크거나 같음",
      "cmp-less-than": "보다 적은",
      "cmp-less-than-or-equal": "보다 작거나 같음",
      "cmp-between": "(포함)",
      "placeholder-between-hour": "예: 오전 9시부터 오후 5시 (총 8시간)",
      "placeholder-between-numeric": "예: 10, 50",
      "placeholder-hour": "예: 18 (0-23)",
      "placeholder-message-count": "예: 10",
      "placeholder-numeric": "예: 4000",
      "placeholder-contains": "예: 코드, 파이썬, 러스트",
      "placeholder-matches": "예: /\\bpython\\b/i",
      "placeholder-default": "예: 코드",
      "help-contains":
        "쉼표로 구분된 목록 – 프롬프트에 지정된 값 중 하나라도 포함되면 일치합니다 (대소문자를 구분하지 않음).",
      "help-matches":
        "정규 표현 패턴. 대소문자를 구분하는 옵션(`/pattern/`)을 사용하거나 (기본값은 대소문자를 구분하지 않음) 구분하지 않도록 설정할 수 있습니다.",
      "bool-true": "진실",
      "bool-false": "거짓",
    },
    "provider-picker": {
      "select-provider": "제공업체 선택",
      "setup-required": "(설치가 필요)",
      "loading-models": "모델 로딩 중...",
      "select-model": "모델 선택",
      "enter-model": "모델 이름을 입력하세요",
      "select-provider-first": "먼저 제공 업체를 선택하세요.",
      "configure-to-continue": "{{name}} 설정을 통해 계속 진행",
      "configure-provider": "{{name}} 설정",
      "setup-credentials":
        "{{name}}를 라우팅 대상으로 사용하기 위한 필요한 자격 증명을 입력하세요.",
      cancel: "취소",
      "save-settings": "설정을 저장",
      "toast-save-failed": "설정 저장 실패: {{error}}",
    },
    "router-selection": {
      "loading-routers": "사용자 정의 라우터 로딩 중...",
      "no-routers-prefix-settings": "아직 라우터 모델은 설정되지 않았습니다.",
      "no-routers-prefix-workspace": "라우터 설정이 구성되지 않았습니다.",
      "no-routers-link": "모델 라우터 설정에서 하나를 만듭니다.",
      "model-router-label": "모델 라우터",
      "select-router": "라우터를 선택하세요",
      "select-description": "이 작업 공간에 사용할 라우터를 선택하세요.",
      "no-routers-chat":
        "라우터가 구성되지 않았습니다. 설정 > AI 제공업체 > 모델 라우터에서 새 라우터를 만드세요.",
      "rule-count": "({{count}} 규칙)",
    },
    metrics: {
      "model-router-default": "모델 라우터",
    },
    chat: {
      "select-router-error": "라우터를 선택하세요",
      "invalid-model": "유효하지 않은 모델 선택",
      "routed-to": "<route>{{model}}</route>(으)로 연결됨",
      "routed-to-rule":
        "<rule>{{ruleTitle}}</rule> 규칙을 통해 <route>{{model}}</route>(으)로 연결",
    },
  },
  imageGeneration: {
    title: "이미지 생성 선호도",
    description:
      "`/img` 명령어를 사용하여 이미지를 생성하는 데 사용되는 제공 업체를 구성합니다.",
    provider: "이미지 생성 제공업체",
    card: {
      "failed-to-load": "이미지 로딩 실패",
      "alt-text": "생성된 이미지",
      edit: "편집",
      download: "다운로드",
    },
    pending: {
      heading: "이미지 생성 중...",
      description:
        "이 작업에는 시간이 걸릴 수 있습니다. 준비되면 바로 여기에서 확인하실 수 있습니다.",
      aborted: "이미지 생성 작업이 중단되었습니다.",
    },
  },
  roles: {
    title: "역할",
    description:
      "모든 사용자에게는 하나의 역할이 있습니다. 기본 제공 역할은 변경할 수 없습니다. 사용자 정의 역할은 해당 사용자가 추가된 워크스페이스에서 채팅할 수 있으며, 선택한 권한을 가집니다. 역할 관리는 관리자만 할 수 있습니다. 사용자 정의 역할을 삭제하면 해당 사용자는 기본 사용자로 돌아갑니다.",
    "new-role": "새 역할",
    table: {
      role: "역할",
      permissions: "권한",
      users: "사용자",
    },
    "built-in": "기본 제공",
    "chat-only": "채팅만 가능.",
    edit: "편집",
    delete: "삭제",
    "delete-confirm": "{{role}} 역할을 삭제하시겠습니까?",
    "delete-users-note":
      "이 역할의 사용자: {{count}}명. 이들은 기본 사용자가 됩니다.",
    "delete-irreversible": "이 작업은 되돌릴 수 없습니다.",
    deleted: "역할이 삭제되었습니다.",
    builtin: {
      admin: {
        label: "관리자",
        summary: "시스템 전반의 모든 것을 보고 실행할 수 있습니다.",
      },
      manager: {
        label: "매니저",
        summary:
          "워크스페이스 및 사용자와 관련된 모든 권한을 가집니다. LLM, vectorDB, 임베더 또는 기타 연결은 변경할 수 없습니다.",
      },
      default: {
        label: "기본",
        summary:
          "추가된 워크스페이스에서 파일을 첨부하여 채팅만 보낼 수 있습니다.",
      },
    },
    modal: {
      "create-title": "역할 만들기",
      "edit-title": "{{role}} 역할 편집",
      name: "역할 이름",
      "name-placeholder": "문서 업로더",
      permissions: "권한",
      "permissions-hint":
        "이 역할의 사용자는 추가된 워크스페이스에서 항상 채팅할 수 있습니다. 그 밖에 할 수 있는 작업을 선택하세요.",
      error: "오류: {{error}}",
      cancel: "취소",
      save: "역할 저장",
      create: "역할 만들기",
    },
    hint: {
      title: "권한",
      chat: "추가된 워크스페이스에서 채팅을 보낼 수 있습니다.",
      "no-providers":
        "LLM, vectorDB, 임베더 또는 기타 연결은 변경할 수 없습니다.",
    },
    groups: {
      workspace: {
        title: "워크스페이스 및 사용자",
        description:
          "매니저는 이 모든 권한을 가집니다. 기본 사용자는 채팅에 파일만 첨부할 수 있습니다.",
      },
      system: {
        title: "시스템 관리",
        description:
          "기본적으로 관리자만 이 권한을 가집니다. 신중하게 부여하세요.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "모든 워크스페이스 접근",
        description:
          "추가되지 않은 워크스페이스도 열 수 있습니다. 이 권한이 없으면 이 역할은 사용자가 속한 워크스페이스에만 적용되며, 다른 워크스페이스 권한도 그곳에서만 적용됩니다.",
      },
      workspacesCreate: {
        title: "워크스페이스 만들기",
        description: "새 워크스페이스를 만듭니다. 만든 사람이 멤버가 됩니다.",
      },
      workspacesManage: {
        title: "워크스페이스 설정 관리",
        description:
          "워크스페이스의 설정과 프롬프트를 변경하고, 벡터 데이터베이스를 재설정하거나 삭제합니다.",
      },
      workspacesMembers: {
        title: "워크스페이스 멤버 관리",
        description: "워크스페이스에 속할 사용자를 선택합니다.",
      },
      documentsAttach: {
        title: "채팅에 파일 첨부",
        description:
          "채팅에 파일과 이미지를 첨부합니다. 이들은 해당 채팅에서만 읽히며 워크스페이스의 문서에는 추가되지 않습니다. 기본 사용자에게 이 권한이 있습니다.",
      },
      documentsManage: {
        title: "워크스페이스 문서 관리",
        description:
          "워크스페이스의 지식 베이스에 문서를 업로드하고 임베드하며, 문서를 삭제하고 데이터 커넥터를 사용합니다. 문서 라이브러리는 공유되므로 이 역할은 인스턴스에 업로드된 모든 문서를 볼 수 있습니다.",
      },
      usersManage: {
        title: "사용자 관리",
        description:
          "사용자를 만들고, 편집하고, 일시 중지하고, 삭제합니다. 자신보다 많은 권한을 가진 역할은 부여할 수 없으며, 관리자는 절대 변경할 수 없습니다.",
      },
      invitesManage: {
        title: "초대 관리",
        description: "초대 링크를 만들고 비활성화합니다.",
      },
      chatsViewAll: {
        title: "모든 채팅 보기",
        description: "모든 사용자의 채팅을 보고, 내보내고, 삭제합니다.",
      },
      customizationManage: {
        title: "인스턴스 사용자 정의",
        description:
          "인스턴스의 이름, 로고, 바닥글 링크 및 기타 모양 설정을 변경합니다.",
      },
      browserExtensionManage: {
        title: "브라우저 확장 프로그램 사용",
        description: "브라우저 확장 프로그램 API 키를 만들고 사용합니다.",
      },
      localModelsManage: {
        title: "기본 제공 모델 관리",
        description:
          "기본 제공 LLM 엔진(사용 설정된 경우)의 모델을 다운로드하고 삭제합니다.",
      },
      aiProvidersManage: {
        title: "AI 제공자 관리",
        description:
          "LLM, 벡터 데이터베이스, 임베더, 텍스트 분할, 이미지 생성, 음성 및 전사 설정과 모델 라우터를 변경합니다.",
        warning:
          "인스턴스의 모든 채팅과 문서가 전송되는 곳을 결정하며, 제공자 설정이 노출됩니다.",
      },
      defaultSystemPromptManage: {
        title: "기본 시스템 프롬프트 관리",
        description:
          "새 워크스페이스가 시작할 때 사용하는 시스템 프롬프트를 변경합니다.",
      },
      promptVariablesManage: {
        title: "시스템 프롬프트 변수 관리",
        description: "시스템 프롬프트 변수를 만들고, 편집하고, 삭제합니다.",
      },
      agentSkillsManage: {
        title: "에이전트 스킬 관리",
        description:
          "인스턴스의 에이전트 스킬을 켜고 끄고 설정하며, 에이전트 플로우, MCP 서버와 가져온 스킬을 관리합니다.",
        warning:
          "MCP 서버와 가져온 스킬은 서버에서 코드를 실행하므로 관리자 권한에 가깝습니다.",
      },
      communityHubManage: {
        title: "Community Hub 사용",
        description:
          "인스턴스를 Community Hub에 연결하고 항목을 가져오거나 게시합니다.",
        warning: "가져온 에이전트 스킬은 서버에서 코드를 실행합니다.",
      },
      embedsManage: {
        title: "채팅 임베드 관리",
        description:
          "모든 워크스페이스의 채팅 임베드 위젯을 만들고, 편집하고, 삭제하며, 해당 채팅을 보고 내보냅니다.",
      },
      eventLogsManage: {
        title: "이벤트 로그 보기",
        description: "인스턴스의 이벤트 로그를 보고 지웁니다.",
      },
      apiKeysManage: {
        title: "개발자 API 키 관리",
        description: "개발자 API 키를 만들고 삭제합니다.",
        warning:
          "개발자 API 키는 관리자를 만드는 것을 포함하여 관리자가 할 수 있는 모든 작업을 수행할 수 있습니다.",
      },
      mobileManage: {
        title: "AnythingLLM Mobile 관리",
        description:
          "AnythingLLM Mobile 기기를 페어링하고 제거합니다. 페어링된 기기는 페어링한 사용자로 동작합니다.",
      },
    },
  },
  retention: {
    title: "보존 정책",
    description:
      "채팅 기록과 이벤트 로그를 보관할 기간을 선택하세요. 하루에 한 번, 보존 기간이 지난 항목은 영구적으로 삭제됩니다. 섹션을 활성화하기 전에는 아무것도 삭제되지 않습니다.",
    "load-failed": "보존 정책을 불러올 수 없습니다.",
    saved: "보존 정책이 저장되었습니다.",
    "save-failed": "보존 정책을 저장할 수 없습니다: {{error}}",
    expiry: {
      label: "보존 기간",
      invalid: "보존 기간은 1일에서 100년 사이의 정수여야 합니다.",
      units: {
        days: "일",
        weeks: "주",
        months: "개월",
        years: "년",
      },
      days_one: "{{count}}일",
      days_other: "{{count}}일",
    },
    chats: {
      title: "채팅 기록",
      description:
        "스레드, API 세션 채팅, 사용자가 비우거나 삭제한 채팅, 임베드 위젯 채팅을 포함한 모든 워크스페이스 채팅에 적용됩니다.",
      enable: "오래된 채팅 삭제",
      "expiry-hint": "이 기간보다 오래된 채팅은 삭제됩니다.",
      mode: {
        label: "보존 방식",
        truncate: "내용 비우기 (권장)",
        "truncate-hint":
          "프롬프트, 응답, 출처, 첨부 파일을 지웁니다. 채팅은 빈 기록으로 남아 사용량과 지표가 그대로 유지됩니다.",
        delete: "삭제",
        "delete-hint":
          "이전에 내용을 비운 채팅을 포함해 채팅 기록 전체를 삭제합니다.",
      },
      "memories-note":
        "채팅에서 저장된 추억은 삭제되지 않습니다. 추억은 각 사용자가 직접 관리합니다.",
    },
    "event-logs": {
      title: "이벤트 로그",
      description:
        "이벤트 로그는 로그인, 문서 업로드, 설정 변경 같은 작업을 기록합니다.",
      enable: "오래된 이벤트 로그 삭제",
      "expiry-hint": "이 기간보다 오래된 이벤트 로그는 삭제됩니다.",
    },
    confirm: {
      title: "보존 정책을 저장할까요?",
      "chats-truncate":
        "{{expiry}}보다 오래된 채팅은 다음 실행 때 내용이 비워집니다.",
      "chats-delete": "{{expiry}}보다 오래된 채팅은 다음 실행 때 삭제됩니다.",
      "event-logs":
        "{{expiry}}보다 오래된 이벤트 로그는 다음 실행 때 삭제됩니다.",
      irreversible: "이 작업은 되돌릴 수 없습니다.",
      counting: "다음 실행에서 삭제될 항목을 세는 중...",
      "count-failed": "다음 실행에서 삭제될 항목을 셀 수 없습니다.",
      "affected-chats_one": "다음 실행에서 채팅 {{count}}개가 삭제됩니다.",
      "affected-chats_other": "다음 실행에서 채팅 {{count}}개가 삭제됩니다.",
      "affected-event-logs_one":
        "다음 실행에서 이벤트 로그 {{count}}개가 삭제됩니다.",
      "affected-event-logs_other":
        "다음 실행에서 이벤트 로그 {{count}}개가 삭제됩니다.",
      cancel: "취소",
      confirm: "정책 저장",
    },
  },
};

export default TRANSLATIONS;
