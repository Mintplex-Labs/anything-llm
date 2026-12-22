// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      getStarted: "はじめる",
      welcome: "ようこそ",
    },
    llm: {
      title: "LLMの設定",
      description:
        "AnythingLLMは多くのLLMプロバイダーと連携できます。これがチャットを処理するサービスになります。",
    },
    userSetup: {
      title: "ユーザー設定",
      description: "ユーザー設定を構成します。",
      howManyUsers: "このインスタンスを使用するユーザー数は？",
      justMe: "自分だけ",
      myTeam: "チーム",
      instancePassword: "インスタンスパスワード",
      setPassword: "パスワードを設定しますか？",
      passwordReq: "パスワードは8文字以上である必要があります。",
      passwordWarn:
        "このパスワードを保存することが重要です。回復方法はありません。",
      adminUsername: "管理者アカウントのユーザー名",
      adminPassword: "管理者アカウントのパスワード",
      adminPasswordReq: "パスワードは8文字以上である必要があります。",
      teamHint:
        "デフォルトでは、あなたが唯一の管理者になります。オンボーディングが完了した後、他のユーザーや管理者を作成して招待できます。パスワードを紛失しないでください。管理者のみがパスワードをリセットできます。",
    },
    data: {
      title: "データ処理とプライバシー",
      description:
        "個人データに関して透明性とコントロールを提供することをお約束します。",
      settingsHint: "これらの設定は、設定画面でいつでも再構成できます。",
    },
    survey: {
      title: "AnythingLLMへようこそ",
      description:
        "AnythingLLMをあなたのニーズに合わせて構築するためにご協力ください。任意です。",
      email: "メールアドレスは何ですか？",
      useCase: "AnythingLLMを何に使用しますか？",
      useCaseWork: "仕事用",
      useCasePersonal: "個人用",
      useCaseOther: "その他",
      comment: "AnythingLLMをどのように知りましたか？",
      commentPlaceholder:
        "Reddit、Twitter、GitHub、YouTubeなど - どのように見つけたか教えてください！",
      skip: "アンケートをスキップ",
      thankYou: "フィードバックありがとうございます！",
    },
  },
  common: {
    "workspaces-name": "ワークスペース名",
    selection: "モデル選択",
    saving: "保存中...",
    saved: "保存済み",
    save: "変更を保存",
    previous: "前のページ",
    next: "次のページ",
    optional: "任意",
    yes: "はい",
    no: "いいえ",
    search: "検索",
    username_requirements:
      "ユーザー名は2〜64文字で、小文字で始まり、小文字、数字、アンダースコア、ハイフン、ピリオドのみを含む必要があります。",
    on: "～について",
    none: "なし",
    stopped: "停止",
    loading: "読み込み中",
    refresh: "リフレッシュ",
    noResults: "検索結果はありません",
  },
  settings: {
    title: "インスタンス設定",
    invites: "招待",
    users: "ユーザー",
    workspaces: "ワークスペース",
    "workspace-chats": "ワークスペースチャット",
    customization: "カスタマイズ",
    "api-keys": "開発者API",
    llm: "LLM",
    transcription: "文字起こし",
    embedder: "埋め込みエンジン",
    "text-splitting": "テキスト分割とチャンク化",
    "voice-speech": "音声とスピーチ",
    "vector-database": "ベクターデータベース",
    embeds: "チャット埋め込み",
    security: "セキュリティ",
    "event-logs": "イベントログ",
    privacy: "プライバシーとデータ",
    "ai-providers": "AIプロバイダー",
    "agent-skills": "エージェントスキル",
    admin: "管理者",
    tools: "ツール",
    "system-prompt-variables": "システムプロンプト変数",
    "experimental-features": "実験的機能",
    contact: "サポートに連絡",
    "browser-extension": "ブラウザ拡張",
    interface: "UI設定",
    branding: "ブランディングとホワイトレーベル化",
    chat: "チャット",
    "mobile-app": "AnythingLLM モバイル版",
    "community-hub": {
      title: "地域交流拠点",
      trending: "人気のあるものを探す",
      "your-account": "あなたのアカウント",
      "import-item": "輸入品",
    },
    channels: "チャンネル",
    "available-channels": {
      telegram: "テレグラム",
    },
    "scheduled-jobs": "計画された作業",
    "model-router": "モデルルーター",
    "image-generation": "画像生成",
    roles: "ロール",
    "retention-policy": "保持ポリシー",
  },
  login: {
    "multi-user": {
      welcome: "ようこそ",
      "placeholder-username": "ユーザー名",
      "placeholder-password": "パスワード",
      login: "ログイン",
      validating: "検証中...",
      "forgot-pass": "パスワードを忘れた",
      reset: "リセット",
    },
    "sign-in": "{{appName}} アカウントにサインインします。",
    "password-reset": {
      title: "パスワードリセット",
      description:
        "以下に必要な情報を入力してパスワードをリセットしてください。",
      "recovery-codes": "回復コード",
      "back-to-login": "ログイン画面に戻る",
    },
  },
  "new-workspace": {
    title: "新しいワークスペース",
    placeholder: "マイワークスペース",
  },
  "workspaces—settings": {
    general: "一般設定",
    chat: "チャット設定",
    vector: "ベクターデータベース",
    members: "メンバー",
    agent: "エージェント構成",
  },
  general: {
    vector: {
      title: "ベクター数",
      description: "ベクターデータベース内のベクターの総数。",
    },
    names: {
      description: "これはワークスペースの表示名のみを変更します。",
    },
    message: {
      title: "提案されたチャットメッセージ",
      description:
        "ワークスペースユーザーに提案されるメッセージをカスタマイズします。",
      add: "新しいメッセージを追加",
      save: "メッセージを保存",
      heading: "説明してください",
      body: "AnythingLLMの利点",
    },
    delete: {
      title: "ワークスペースを削除",
      description:
        "このワークスペースとそのすべてのデータを削除します。これにより、すべてのユーザーのワークスペースが削除されます。",
      delete: "ワークスペースを削除",
      deleting: "ワークスペースを削除中...",
      "confirm-start": "ワークスペース全体を削除しようとしています",
      "confirm-end":
        "ワークスペース。この操作により、ベクターデータベース内のすべてのベクター埋め込みが削除されます。\n\n元のソースファイルはそのまま残ります。この操作は元に戻せません。",
    },
  },
  chat: {
    llm: {
      title: "ワークスペースLLMプロバイダー",
      description:
        "このワークスペースで使用するLLMプロバイダーとモデルを指定します。デフォルトではシステムのLLMプロバイダーと設定が使用されます。",
      search: "すべてのLLMプロバイダーを検索",
    },
    model: {
      title: "ワークスペースチャットモデル",
      description:
        "このワークスペースで使用するチャットモデルを指定します。空の場合はシステムのLLM設定が使用されます。",
    },
    mode: {
      title: "チャットモード",
      chat: {
        title: "チャット",
        description:
          "LLMの一般的な知識と、関連するドキュメントの文脈に基づいて、回答を提供します。ツールを使用するには、`@agent`コマンドを使用する必要があります。",
      },
      query: {
        title: "クエリ",
        description:
          "必要な情報が見つかった場合にのみ、回答を提供します。ツールを使用するには、`@agent`コマンドを使用する必要があります。",
      },
      automatic: {
        description:
          "ネイティブなツール呼び出しをサポートしている場合、モデルとプロバイダーが自動的にツールを使用します。ネイティブなツール呼び出しがサポートされていない場合は、@agentコマンドを使用してツールを使用する必要があります。",
        title: "代理人",
      },
    },
    prompt: {
      title: "プロンプト",
      description:
        "このワークスペースで使用するプロンプトです。AIが適切な応答を生成できるよう、コンテキストや指示を定義してください。",
      history: {
        title: "システムプロンプトの履歴",
        clearAll: "クリアすべて",
        noHistory: "利用履歴は保存されていません。",
        restore: "復元",
        delete: "削除",
        deleteConfirm: "本当にこの履歴項目を削除してもよろしいですか？",
        clearAllConfirm:
          "本当に履歴をすべて削除したくないですか？ この操作は取り消すことができません。",
        expand: "拡大",
        publish: "コミュニティハブに公開する",
      },
    },
    refusal: {
      title: "クエリモード拒否応答",
      "desc-start": "モードが",
      query: "クエリ",
      "desc-end":
        "の場合、コンテキストが見つからないときにカスタム拒否応答を返すことができます。",
      "tooltip-title": "なぜ、私はこれを見ているのだろう？",
      "tooltip-description":
        "現在、クエリモードで、お客様のドキュメントからのみ情報を取得しています。より柔軟な会話をご希望の場合は、チャットモードに切り替えてください。チャットモードについて詳しく知りたい場合は、こちらをクリックして、当社のドキュメントをご覧ください。",
    },
    temperature: {
      title: "LLM温度",
      "desc-end":
        "数値が高いほど創造的になりますが、高すぎると一部のモデルでは一貫性のない応答になる場合があります。",
      placeholder: "プロバイダーのデフォルト",
    },
    reasoning_effort: {
      title: "推論の強度",
      default: "プロバイダーのデフォルト",
      cannot_disable: "このモデルは推論をオフにできません。",
      levels: {
        off: "オフ",
        on: "オン",
        minimal: "最小",
        low: "低",
        medium: "中",
        high: "高",
        xhigh: "最高",
        max: "最大",
      },
    },
    token_limit_reached:
      "応答が最大出力トークン数の上限に達しました。より長い応答を生成するには、モデルの最大出力トークン数を増やしてください。",
    no_response: "モデルが応答できませんでした。",
    agent_session_exited: "エージェントセッションを終了しました。",
    history_overflow: {
      title: "コンテキスト管理",
      description:
        "チャットがモデルのコンテキストウィンドウに収まらなくなったときの動作です。",
      compact: {
        title: "古いメッセージを要約する(推奨)",
        description:
          "古いメッセージは、/compact と同様に要約に置き換えられます。",
      },
      prune: {
        title: "最も古いメッセージを除外する",
        description:
          "最も古いメッセージはモデルに渡されません。要約は行われません。",
      },
    },
    retention_prompt_removed:
      "このプロンプトは、管理者の保持ポリシーにより削除されました。",
    retention_response_removed:
      "このチャットは、管理者の保持ポリシーにより削除されました。",
  },
  "vector-workspace": {
    identifier: "ベクターデータベース識別子",
    snippets: {
      title: "最大コンテキストスニペット数",
      description:
        "この設定は、チャットやクエリごとにLLMへ送信される最大コンテキストスニペット数を制御します。",
      recommend: "推奨値: 4",
    },
    doc: {
      title: "ドキュメント類似度しきい値",
      description:
        "チャットに関連すると見なされるために必要な最小類似度スコアです。数値が高いほど、より類似したソースのみが対象となります。",
      zero: "制限なし",
      low: "低（類似度スコア ≥ 0.25）",
      medium: "中（類似度スコア ≥ 0.50）",
      high: "高（類似度スコア ≥ 0.75）",
    },
    reset: {
      reset: "ベクターデータベースをリセット",
      resetting: "ベクターをクリア中...",
      confirm:
        "このワークスペースのベクターデータベースをリセットしようとしています。これにより、現在埋め込まれているすべてのベクターが削除されます。\n\n元のソースファイルはそのまま残ります。この操作は元に戻せません。",
      error: "ワークスペースのベクターデータベースをリセットできませんでした！",
      success: "ワークスペースのベクターデータベースがリセットされました！",
    },
  },
  agent: {
    "performance-warning":
      "ツール呼び出しに対応していないLLMの性能は、モデルの能力や精度に大きく依存します。一部の機能が制限されたり、正しく動作しない場合があります。",
    provider: {
      title: "ワークスペースエージェントのLLMプロバイダー",
      description:
        "このワークスペースの@agentで使用するLLMプロバイダーとモデルを指定します。",
    },
    mode: {
      chat: {
        title: "ワークスペースエージェントのチャットモデル",
        description:
          "このワークスペースの@agentで使用するチャットモデルを指定します。",
      },
      title: "ワークスペースエージェントのモデル",
      description:
        "このワークスペースの@agentで使用するLLMモデルを指定します。",
      wait: "-- モデルを読み込み中 --",
    },
    skill: {
      contextSearch: {
        title: "コンテキスト検索",
        description:
          "エージェントが埋め込まれたドキュメントや思い出を検索して質問への回答に役立てたり、ご依頼に応じて新しい思い出を保存したりできるようにします。",
        skills: {
          "search-documents": {
            title: "埋め込み済みドキュメント",
            description: "作業スペースに埋め込まれたドキュメントを検索します",
          },
          "search-memories": {
            title: "思い出",
            description: "グローバルな思い出と作業スペースの思い出を検索します",
          },
          "save-memory": {
            title: "思い出を保存",
            description:
              "エージェントに何かを覚えるよう依頼したときに、作業スペースの思い出を保存します",
          },
        },
      },
      view: {
        title: "ドキュメントの閲覧と要約",
        description:
          "エージェントがワークスペース内のファイルを一覧表示し、内容を要約できるようにします。",
      },
      scrape: {
        title: "ウェブサイトの取得",
        description:
          "エージェントがウェブサイトを訪問し、内容を取得できるようにします。",
      },
      generate: {
        title: "チャートの生成",
        description:
          "デフォルトエージェントがチャットやデータからさまざまなチャートを作成できるようにします。",
      },
      web: {
        title: "ウェブ検索と閲覧",
        description:
          "エージェントがウェブ検索（SERP）プロバイダーに接続することで、あなたの質問に答えるためにウェブを検索できるようにする。",
      },
      sql: {
        title: "SQLコネクタ",
        description:
          "エージェントが、さまざまなSQLデータベースプロバイダーに接続することで、SQLを活用してお客様からの質問に回答できるようにする。",
      },
      filesystem: {
        title: "ファイルシステムのアクセス",
        description:
          "エージェントが、指定されたディレクトリ内のファイルを読む、書き、検索、および管理できるようにします。ファイル編集、ディレクトリのナビゲーション、およびコンテンツ検索をサポートします。",
        learnMore: "このスキルの使い方について、さらに詳しく知る",
        configuration: "設定",
        readActions: "行動",
        writeActions: "行動",
        warning:
          "ファイルシステムへのアクセスは危険であり、ファイルの内容を変更または削除する可能性があります。設定する前に、必ず<a>のドキュメント</a>を参照してください。",
        skills: {
          "read-text-file": {
            title: "ファイルを開く",
            description:
              "ファイル（テキスト、コード、PDF、画像など）の内容を読み込む。",
          },
          "read-multiple-files": {
            title: "複数のファイルを読み込む",
            description: "複数のファイルを同時に読み込む",
          },
          "list-directory": {
            title: "ディレクトリ一覧",
            description: "フォルダ内のファイルとディレクトリの一覧を表示する",
          },
          "search-files": {
            title: "ファイル検索",
            description: "ファイル名または内容で検索する",
          },
          "get-file-info": {
            title: "ファイルの情報を取得する",
            description: "ファイルに関する詳細なメタデータを取得する",
          },
          "edit-file": {
            title: "ファイル編集",
            description: "テキストファイルの行単位での編集を行う",
          },
          "create-directory": {
            title: "ディレクトリを作成する",
            description: "新しいディレクトリを作成する",
          },
          "move-file": {
            title: "ファイル/ファイル名の変更",
            description: "ファイルやディレクトリを移動または名前を変更する",
          },
          "copy-file": {
            title: "ファイルのコピー",
            description: "ファイルとディレクトリをコピーする",
          },
          "write-text-file": {
            title: "テキストファイルを作成する",
            description:
              "新しいテキストファイルを作成するか、既存のテキストファイルを上書きする。",
          },
        },
      },
      createFiles: {
        title: "ドキュメント作成",
        description:
          "エージェントが、パワーポイント、Excel、Word、PDFなどのバイナリ形式のドキュメントを作成できるようにします。ファイルはチャットウィンドウから直接ダウンロードできます。",
        configuration: "利用可能なドキュメントの種類",
        skills: {
          "create-text-file": {
            title: "テキストファイル",
            description:
              ".txt、.md、.json、.csvなどの拡張子を持つ、任意のコンテンツのテキストファイルを作成する。",
          },
          "create-pptx": {
            title: "パワーポイント形式のプレゼンテーション",
            description:
              "スライド、タイトル、箇条書きを含む、新しいPowerPointプレゼンテーションを作成する。",
          },
          "create-pdf": {
            title: "PDFドキュメント",
            description:
              "マークダウンまたはプレーンテキストから、基本的な書式設定を使用してPDFドキュメントを作成する。",
          },
          "create-xlsx": {
            title: "エクセル スプレッドシート",
            description:
              "表形式のデータをスプレッドシート形式で作成し、シートとスタイルを設定する。",
          },
          "create-docx": {
            title: "Wordドキュメント",
            description: "基本的なスタイルと書式でWordドキュメントを作成する",
          },
        },
      },
      gmail: {
        title: "Gmail 接続",
        description:
          "エージェントがGmailと連携できるようにする：メールの検索、スレッドの閲覧、ドラフトの作成、メールの送信、およびインボックスの管理を可能にします。詳細については、<a>ドキュメントを参照</a>。",
        multiUserWarning:
          "セキュリティ上の理由から、Gmailとの連携はマルチユーザーモードでは利用できません。この機能を使用するには、まずマルチユーザーモードを無効にしてください。",
        configuration: "Gmail の設定",
        deploymentId: "デプロイメントID",
        deploymentIdHelp:
          "あなたのGoogle Apps ScriptウェブアプリケーションのデプロイメントID",
        apiKey: "APIキー",
        apiKeyHelp: "Google Apps Script のデプロイ時に設定した API キー",
        configurationRequired:
          "Gmail の機能を有効にするには、デプロイメント ID と API キーを設定してください。",
        configured: "設定済み",
        searchSkills: "検索スキル...",
        noSkillsFound: "検索条件に合致するスキルは見つかりませんでした。",
        categories: {
          search: {
            title: "メールの検索と閲覧",
            description: "Gmail の受信トレイから、メールを検索および閲覧する",
          },
          drafts: {
            title: "サンプルメール",
            description: "メールの作成、編集、および管理",
          },
          send: {
            title: "メールの送信と返信",
            description: "メールを送信し、スレッドへの返信をすぐに行う。",
          },
          threads: {
            title: "メールのトピックを管理する",
            description:
              "メールのトピックを管理する - 既読/未読のマーク、アーカイブ、削除",
          },
          account: {
            title: "統合に関する統計",
            description: "メールボックスの統計情報とアカウント情報を表示する",
          },
        },
        skills: {
          search: {
            title: "メールを検索する",
            description: "Gmail のクエリ構文を使用して、メールを検索する",
          },
          readThread: {
            title: "スレッドを読む",
            description: "IDでメールの全文を閲覧する",
          },
          createDraft: {
            title: "ドラフト作成",
            description: "新しいメールの草案を作成する",
          },
          createDraftReply: {
            title: "草案の返信を作成する",
            description: "既存のスレッドに対する返信の草案を作成する",
          },
          updateDraft: {
            title: "ドラフトの更新",
            description: "既存のメールドラフトを更新する",
          },
          getDraft: {
            title: "草案を入手",
            description: "IDで特定のドラフトを取得する",
          },
          listDrafts: {
            title: "ドラフト案リスト",
            description: "すべての草案メールの一覧を表示する",
          },
          deleteDraft: {
            title: "草案を削除",
            description: "草案のメールを削除する",
          },
          sendDraft: {
            title: "草案を送信",
            description: "既存のメールドラフトを送信する",
          },
          sendEmail: {
            title: "メールを送信する",
            description: "すぐにメールを送信してください",
          },
          replyToThread: {
            title: "スレッドへの返信",
            description: "メールのやり取りにすぐに返信する",
          },
          markRead: {
            title: "マーク・リード",
            description: "スレッドを「読了」としてマークする",
          },
          markUnread: {
            title: "未読としてマーク",
            description: "スレッドを「未読」としてマークする",
          },
          moveToTrash: {
            title: "ゴミ箱へ移動",
            description: "スレッドをゴミ箱に移動する",
          },
          moveToArchive: {
            title: "アーカイブ",
            description: "スレッドをアーカイブする",
          },
          moveToInbox: {
            title: "受信トレイへ移動",
            description: "スレッドをインボックスに移動する",
          },
          getMailboxStats: {
            title: "メールボックスの統計情報",
            description: "未読件数とメールボックスの統計情報を取得する",
          },
          getInbox: {
            title: "インボックスを開く",
            description: "Gmail から受信したメールを効率的に取得する方法",
          },
        },
      },
      outlook: {
        title: "Outlook 連携機能",
        description:
          "エージェントがMicrosoft Outlookと連携できるようにする - Microsoft Graph APIを使用して、メールの検索、スレッドの閲覧、ドラフトの作成、メールの送信、およびインボックスの管理を行う。詳細については、<a>ドキュメントを参照</a>してください。",
        multiUserWarning:
          "Outlookとの連携は、セキュリティ上の理由から、複数ユーザーモードでは利用できません。この機能を使い始めるには、複数ユーザーモードを無効にする必要があります。",
        configuration: "Outlook の設定",
        authType: "アカウントの種類",
        authTypeHelp:
          "認証に使用できるMicrosoftアカウントの種類を選択します。「すべて」は、個人用アカウントと職場/学校用アカウントの両方をサポートします。「個人用のみ」は、個人用Microsoftアカウントに限定されます。「職場/学校用のみ」は、特定のAzure ADテナントからの職場/学校用アカウントに限定されます。",
        authTypeCommon: "すべての口座（個人用および仕事/学校用）",
        authTypeConsumers: "個人のMicrosoftアカウントのみ",
        authTypeOrganization: "組織アカウントのみ（テナントIDが必要です）",
        clientId: "アプリケーション（クライアント）ID",
        clientIdHelp:
          "あなたのAzure ADアプリケーションの「アプリケーション（クライアント）ID」",
        tenantId: "テナントID",
        tenantIdHelp:
          "あなたの Azure AD アプリの登録から取得した「ディレクトリ（テナント）ID」。組織での認証のみに必要です。",
        clientSecret: "クライアントの秘密",
        clientSecretHelp:
          "Azure AD アプリの登録から取得したクライアントのシークレット値",
        configurationRequired:
          "Outlook の機能を有効にするには、クライアント ID とクライアントシークレットを設定してください。",
        authRequired:
          "まず、認証情報を保存し、その後、Microsoftとの認証を行い、設定を完了してください。",
        authenticateWithMicrosoft: "マイクロソフトとの認証",
        authenticated: "Microsoft Outlookとの認証に成功しました。",
        revokeAccess: "アクセス権を停止する",
        configured: "設定済み",
        searchSkills: "検索スキル...",
        noSkillsFound: "検索条件に一致するスキルは見つかりませんでした。",
        categories: {
          search: {
            title: "メールの検索と閲覧",
            description: "Outlook の受信トレイから、メールを検索して読み取る。",
          },
          drafts: {
            title: "サンプルメール",
            description: "メールの作成、編集、および管理",
          },
          send: {
            title: "メールの送信",
            description:
              "新しいメールを送信するか、すぐにメッセージに返信してください。",
          },
          account: {
            title: "統合に関する統計",
            description: "メールボックスの統計情報とアカウント情報を確認する",
          },
        },
        skills: {
          getInbox: {
            title: "受信トレイを開く",
            description: "Outlook の受信トレイから、最近のメールを取得する",
          },
          search: {
            title: "メールを検索する",
            description: "Microsoft の検索構文を使用してメールを検索する",
          },
          readThread: {
            title: "会話の内容を読み取る",
            description: "メールのやり取り全体を読み込む",
          },
          createDraft: {
            title: "ドラフト作成",
            description:
              "新しいメールの草案を作成するか、既存のメッセージへの返信の草案を作成する。",
          },
          updateDraft: {
            title: "ドラフトの更新",
            description: "既存のメールドラフトを更新する",
          },
          listDrafts: {
            title: "ドラフト案リスト",
            description: "すべての草案メールの一覧",
          },
          deleteDraft: {
            title: "草案を削除",
            description: "草案のメールを削除する",
          },
          sendDraft: {
            title: "草案を送信",
            description: "既存のメールの草稿を送信する",
          },
          sendEmail: {
            title: "メールを送信する",
            description:
              "新しいメールを作成するか、既存のメッセージにすぐに返信してください。",
          },
          getMailboxStats: {
            title: "メールボックスの統計",
            description: "フォルダの数とメールボックスの統計情報を取得する",
          },
        },
      },
      googleCalendar: {
        title: "Google カレンダー 連携機能",
        description:
          "エージェントがGoogleカレンダーと連携できるようにする - カレンダーの表示、イベントの取得、イベントの作成と更新、およびRSVPの管理を可能にする。詳細については、<a>ドキュメントを参照</a>してください。",
        multiUserWarning:
          "Google カレンダーとの連携は、セキュリティ上の理由から、複数ユーザーモードでは利用できません。この機能をご利用いただくには、複数ユーザーモードを無効にする必要があります。",
        configuration: "Google カレンダーの設定",
        deploymentId: "デプロイメントID",
        deploymentIdHelp:
          "あなたのGoogle Apps ScriptのウェブアプリケーションのデプロイID",
        apiKey: "APIキー",
        apiKeyHelp: "Google Apps Script のデプロイ時に設定した API キー",
        configurationRequired:
          "Google カレンダーの機能を使用するために、デプロイメントIDとAPIキーを設定してください。",
        configured: "設定済み",
        searchSkills: "検索スキル...",
        noSkillsFound:
          "あなたの検索条件に合致するスキルは見つかりませんでした。",
        categories: {
          calendars: {
            title: "カレンダー",
            description: "Googleカレンダーの表示と管理",
          },
          readEvents: {
            title: "イベント情報",
            description: "カレンダー上のイベントの表示と検索",
          },
          writeEvents: {
            title: "イベントの作成と更新",
            description: "新しいイベントを作成し、既存のイベントを修正する",
          },
          rsvp: {
            title: "RSVP（出欠確認）管理",
            description: "イベントへの参加状況を管理する",
          },
        },
        skills: {
          listCalendars: {
            title: "カレンダーリスト",
            description:
              "所有している、または購読しているすべてのカレンダーの一覧",
          },
          getCalendar: {
            title: "カレンダーの詳細を確認する",
            description: "特定のカレンダーに関する詳細な情報த்தைப்入手する",
          },
          getEvent: {
            title: "イベント情報を入手",
            description: "特定のイベントに関する詳細な情報த்தைப்入手する",
          },
          getEventsForDay: {
            title: "その日のイベントを検索する",
            description: "特定の日に予定されているすべてのイベントを取得する",
          },
          getEvents: {
            title: "イベント（期間指定）",
            description: "指定した期間内のイベントを取得する",
          },
          getUpcomingEvents: {
            title: "今後のイベントをチェックする",
            description:
              "今日、今週、または今月のイベントを、簡単なキーワードを使って検索する",
          },
          quickAdd: {
            title: "イベントをすぐに登録",
            description:
              "自然言語（例：「明日午後3時に会議」）からイベントを作成する",
          },
          createEvent: {
            title: "イベントを作成する",
            description:
              "すべてのプロパティを完全に制御できる、新しいイベントを作成する。",
          },
          updateEvent: {
            title: "イベント情報更新",
            description: "既存の予定を更新する",
          },
          setMyStatus: {
            title: "返信状況を設定する",
            description: "イベントへの参加、拒否、または仮の参加",
          },
        },
      },
      scheduledJob: {
        title: "計画されたタスクを作成する",
        description:
          "エージェントがチャットから繰り返し実行されるタスク（例：「毎日午前9時に、私のインボックスとメールを要約してメールで通知する」）を作成できるようにします。この機能はシングルユーザーモードでのみ利用可能です。",
      },
      generateImage: {
        title: "画像を生成する",
        description:
          "エージェントが、設定した画像生成プロバイダーを使用して、チャットから画像を生成したり、会話に添付された画像を編集できるようにする。",
        noProvider:
          "画像生成プロバイダーが設定されていないため、エージェントがこのスキルを使用すると失敗します。まず<a>プロバイダーを設定</a>してください。",
      },
    },
    mcp: {
      title: "MCP サーバー",
      "loading-from-config": "構成ファイルからMCPサーバーを読み込む",
      "learn-more": "MCP サーバーに関する詳細情報を入手してください。",
      "no-servers-found": "MCP サーバーは見つかりませんでした",
      "tool-warning":
        "最高のパフォーマンスを得るためには、不要なツールを無効にして、コンテキストを維持することを検討してください。",
      "stop-server": "MCP サーバーの停止",
      "start-server": "MCP サーバーを開始する",
      "delete-server": "MCP サーバーを削除",
      "tool-count-warning":
        "このMCPサーバーでは<b>{{count}}個のツールが有効</b>になっており、すべてのチャットでコンテキストを消費します。<br />コンテキストを節約するために、不要なツールを無効にすることを検討してください。",
      "startup-command": "起動コマンド",
      command: "指示",
      arguments: "議論",
      "not-running-warning":
        "このMCPサーバーは稼働していません。停止しているか、起動時にエラーが発生している可能性があります。",
      "tool-call-arguments": "ツール呼び出しの引数",
      "tools-enabled": "ツールが有効化されました",
    },
    settings: {
      title: "エージェントのスキル設定",
      "max-tool-calls": {
        title: "1回の応答で実行できる最大ツール数",
        description:
          "エージェントが単一の応答を生成するために使用できるツールの一意な最大数。これにより、ツール呼び出しの過剰や無限ループを防ぐことができます。",
      },
      "intelligent-skill-selection": {
        title: "知的なスキル選択",
        description:
          "クエリごとに、無制限のツールを使用し、トークン使用量を最大80%削減できます。AnythingLLMは、各プロンプトに対して最適なスキルを自動的に選択します。",
        "max-tools": {
          title: "マックスツールズ",
          description:
            "各クエリで選択できるツール数の上限。大規模なコンテキストモデルを使用する場合は、この値をより高い値に設定することをお勧めします。",
        },
      },
      "clarifying-questions": {
        title:
          "エージェントが、詳細を確認するための質問をしてもらうことを許可する",
        "beta-badge": "β版",
        description:
          "設定が有効になっている場合、エージェントは、指示が曖昧な場合に、簡単な確認のための質問をすることができます。",
        "max-per-turn": {
          title: "1ターンあたりの質問数",
          description:
            "調査において、担当者が尋ねることができる質問の最大数はいくつですか。",
        },
      },
    },
  },
  recorded: {
    title: "ワークスペースチャット履歴",
    description:
      "ユーザーが送信したすべてのチャットとメッセージの履歴です。作成日時順に表示されます。",
    export: "エクスポート",
    table: {
      id: "ID",
      by: "送信者",
      workspace: "ワークスペース",
      prompt: "プロンプト",
      response: "応答",
      at: "送信日時",
    },
  },
  api: {
    title: "APIキー",
    description:
      "APIキーにより、プログラム経由でこのAnythingLLMインスタンスにアクセスおよび管理できます。",
    link: "APIドキュメントを読む",
    generate: "新しいAPIキーを生成",
    empty: "APIキーが見つかりません",
    actions: "操作",
    messages: {
      error: "エラー: {{error}}",
    },
    modal: {
      title: "新しいAPIキーを作成",
      cancel: "キャンセル",
      close: "閉じる",
      create: "APIキーを作成",
      helper:
        "作成したAPIキーは、このAnythingLLMインスタンスにプログラムからアクセスして設定するために使用できます。",
      name: {
        label: "名前",
        placeholder: "本番環境の統合",
        helper: "任意です。後でこのキーを識別しやすい名前を付けてください。",
      },
      editTitle: "API キーのスコープを編集",
      save: "保存",
      scope: {
        label: "スコープ",
        helper: {
          full: "このインスタンス上のすべてにアクセスし、管理できます。",
          chat: "ワークスペースやスレッドでのチャット、新しいスレッドの作成、チャット履歴の閲覧ができます。",
          workspace:
            "ワークスペースと、その埋め込み済みドキュメントやスレッドを更新または削除できます。チャットには「チャット」が必要です。",
          documents:
            "共有ドキュメントストアでドキュメントをアップロード、閲覧、整理できます。特定のワークスペースに限定されたキーは、それらのワークスペースにのみアップロードできます。",
          openai:
            "OpenAI 互換のエンドポイントを使用できます。キーのワークスペースでの Chat completions も含みます。",
          embeds: "チャット埋め込みを管理し、そのチャットを閲覧できます。",
          mcp: "MCP サーバーの一覧表示、起動、停止、削除と、ツールの有効化・無効化ができます。サーバーの追加や編集には「フルアクセス」が必要です。",
          users:
            "ユーザー、招待、ワークスペースのメンバーを管理できます。管理者の作成や変更はできません。",
          sso: "管理者を含む任意のユーザーとしてサインインできるログイントークンを発行します。このキーはフルアクセスキーと同等に扱ってください。",
        },
      },
      workspaces: {
        label: "特定のワークスペースに限定",
        placeholder: "ワークスペースを選択",
        empty: "ワークスペースが見つかりません",
        helper:
          "限定しない場合、キーのスコープはすべてのワークスペースに適用されます。",
        instanceWide:
          "次のスコープはインスタンス全体に作用し、選択したワークスペースに限定されません：{{scopes}}",
      },
    },
    row: {
      copy: "APIキーをコピー",
      copied: "コピー済み",
      unnamed: "--",
      deleteConfirm:
        "このAPIキーを無効化してもよろしいですか？\n無効化すると、以後このキーは使用できなくなります。\n\nこの操作は元に戻せません。",
      edit: "スコープを編集",
      noScopes: "スコープなし",
      noWorkspaces: "ワークスペースなし",
    },
    table: {
      name: "名前",
      key: "APIキー",
      by: "作成者",
      created: "作成日",
      scope: "スコープ",
    },
    scopes: {
      full: "フルアクセス",
      chat: "チャット",
      workspace: "ワークスペース",
      documents: "ドキュメント",
      openai: "OpenAI 互換",
      embeds: "チャット埋め込み",
      mcp: "MCP サーバー",
      users: "ユーザー",
      sso: "SSO",
    },
  },
  llm: {
    title: "LLMの設定",
    description:
      "これは、お好みのLLMチャットおよび埋め込みプロバイダー用の認証情報と設定です。これらのキーが最新かつ正確でない場合、AnythingLLMは正しく動作しません。",
    provider: "LLMプロバイダー",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Azure サービス エンドポイント",
        api_key: "APIキー",
        chat_deployment_name: "チャットデプロイメント名",
        chat_model_token_limit:
          "チャットモデルのトークン制限について\n\nチャットモデルのトークン制限について",
        model_type: "モデルの種類",
        default: "デフォルト",
        reasoning: "理由",
        agent_api: "エージェント API",
        agent_api_tooltip:
          "エージェント呼び出しに使用する API です。デプロイで Responses API が必要な場合（例: ツールを使う GPT-6）を除き、Chat Completions のままにしてください。すべてのモデルやリージョンが Responses API に対応しているわけではありません。",
        chat_completions: "Chat Completions",
        responses: "Responses API",
        model_type_tooltip:
          "もし、あなたのシステムが推論モデル（o1、o1-mini、o3-miniなど）を使用している場合、この設定を「推論」に設定してください。そうでない場合、チャットの要求が失敗する可能性があります。",
      },
    },
  },
  transcription: {
    title: "文字起こしモデルの設定",
    description:
      "これは、お好みの文字起こしモデルプロバイダー用の認証情報と設定です。これらのキーが最新かつ正確でない場合、メディアファイルや音声が正しく文字起こしされません。",
    provider: "文字起こしプロバイダー",
    "warn-start":
      "RAMやCPUが限られたマシンでローカルのWhisperモデルを使用すると、メディアファイルの処理中にAnythingLLMが停止する可能性があります。",
    "warn-recommend":
      "少なくとも2GBのRAMが推奨され、ファイルサイズは10Mb未満であることをお勧めします。",
    "warn-end": "組み込みモデルは初回使用時に自動的にダウンロードされます。",
  },
  embedding: {
    title: "埋め込み設定",
    "desc-start":
      "LLMがネイティブに埋め込みエンジンをサポートしていない場合、テキストの埋め込み用に追加の認証情報を指定する必要がある場合があります。",
    "desc-end":
      "埋め込みとは、テキストをベクトルに変換するプロセスです。これらの認証情報は、ファイルやプロンプトをAnythingLLMが処理できるフォーマットに変換するために必要です。",
    provider: {
      title: "埋め込みプロバイダー",
    },
  },
  text: {
    title: "テキスト分割とチャンク化の設定",
    "desc-start":
      "新しいドキュメントがベクトルデータベースに挿入される前に、どのように分割およびチャンク化されるかのデフォルトの方法を変更する場合があります。",
    "desc-end":
      "テキスト分割の仕組みとその副作用を理解している場合にのみ、この設定を変更するべきです。",
    size: {
      title: "テキストチャンクサイズ",
      description: "1つのベクトルに含まれる最大の文字数です。",
      recommend: "埋め込みモデルの最大長は",
    },
    overlap: {
      title: "テキストチャンクの重複",
      description: "隣接するテキストチャンク間に発生する最大の重複文字数です。",
    },
  },
  vector: {
    title: "ベクターデータベース設定",
    description:
      "これは、AnythingLLMインスタンスの動作方法用の認証情報と設定です。これらのキーが最新で正確であることが重要です。",
    provider: {
      title: "ベクターデータベースプロバイダー",
      description: "LanceDBの場合、特に設定は必要ありません。",
    },
  },
  embeddable: {
    title: "埋め込みチャットウィジェット",
    description:
      "埋め込みチャットウィジェットは、特定のワークスペースに紐付けられた公開用チャットインターフェースです。これにより、ワークスペースを構築し、そのチャットを外部に公開できます。",
    create: "埋め込みチャットウィジェットを作成",
    table: {
      workspace: "ワークスペース",
      chats: "送信済みチャット",
      active: "有効なドメイン",
      created: "作成",
    },
  },
  "embed-chats": {
    title: "埋め込みチャット履歴",
    export: "エクスポート",
    description:
      "これは、公開された埋め込みウィジェットから送信された全てのチャットとメッセージの記録です。",
    table: {
      embed: "埋め込み",
      sender: "送信者",
      message: "メッセージ",
      response: "応答",
      at: "送信日時",
      feedback: "フィードバック",
    },
  },
  event: {
    title: "イベントログ",
    description:
      "監視のために、このインスタンスで発生しているすべてのアクションとイベントを表示します。",
    clear: "イベントログをクリア",
    table: {
      type: "イベントタイプ",
      user: "ユーザー",
      occurred: "発生日時",
    },
  },
  privacy: {
    title: "プライバシーとデータ処理",
    description:
      "これは、接続されているサードパーティプロバイダーとAnythingLLMがデータをどのように処理するかの設定です。",
    anonymous: "匿名テレメトリが有効",
  },
  connectors: {
    "search-placeholder": "データコネクタを検索",
    "no-connectors": "データコネクタが見つかりません。",
    github: {
      name: "GitHubリポジトリ",
      description:
        "ワンクリックで公開・非公開のGitHubリポジトリ全体をインポートできます。",
      URL: "GitHubリポジトリURL",
      URL_explained: "収集したいGitHubリポジトリのURLです。",
      token: "GitHubアクセストークン",
      optional: "任意",
      token_explained: "レート制限を回避するためのアクセストークンです。",
      token_explained_start: "アクセストークンがない場合、",
      token_explained_link1: "パーソナルアクセストークン",
      token_explained_middle:
        "がないと、GitHub APIのレート制限により収集できるファイル数が制限される場合があります。 ",
      token_explained_link2: "一時的なアクセストークンを作成",
      token_explained_end: "してこの問題を回避できます。",
      ignores: "無視するファイル",
      git_ignore:
        ".gitignore形式で収集時に無視したいファイルをリストしてください。エンターキーで各エントリを保存します。",
      task_explained:
        "完了後、すべてのファイルがドキュメントピッカーからワークスペースに埋め込めるようになります。",
      branch: "収集したいブランチ",
      branch_loading: "-- 利用可能なブランチを読み込み中 --",
      branch_explained: "収集したいブランチを指定します。",
      token_information:
        "<b>GitHubアクセストークン</b>を入力しない場合、GitHubの公開APIのレート制限により<b>トップレベル</b>のファイルのみ収集可能です。",
      token_personal:
        "無料のパーソナルアクセストークンはこちらから取得できます。",
    },
    gitlab: {
      name: "GitLabリポジトリ",
      description:
        "ワンクリックで公開・非公開のGitLabリポジトリ全体をインポートできます。",
      URL: "GitLabリポジトリURL",
      URL_explained: "収集したいGitLabリポジトリのURLです。",
      token: "GitLabアクセストークン",
      optional: "任意",
      token_description: "GitLab APIから取得する追加エンティティを選択します。",
      token_explained_start: "アクセストークンがない場合、",
      token_explained_link1: "パーソナルアクセストークン",
      token_explained_middle:
        "がないと、GitLab APIのレート制限により収集できるファイル数が制限される場合があります。 ",
      token_explained_link2: "一時的なアクセストークンを作成",
      token_explained_end: "してこの問題を回避できます。",
      fetch_issues: "Issueをドキュメントとして取得",
      ignores: "無視するファイル",
      git_ignore:
        ".gitignore形式で収集時に無視したいファイルをリストしてください。エンターキーで各エントリを保存します。",
      task_explained:
        "完了後、すべてのファイルがドキュメントピッカーからワークスペースに埋め込めるようになります。",
      branch: "収集したいブランチ",
      branch_loading: "-- 利用可能なブランチを読み込み中 --",
      branch_explained: "収集したいブランチを指定します。",
      token_information:
        "<b>GitLabアクセストークン</b>を入力しない場合、GitLabの公開APIのレート制限により<b>トップレベル</b>のファイルのみ収集可能です。",
      token_personal:
        "無料のパーソナルアクセストークンはこちらから取得できます。",
    },
    youtube: {
      name: "YouTube文字起こし",
      description: "YouTube動画の文字起こしをリンクからインポートできます。",
      URL: "YouTube動画URL",
      URL_explained_start:
        "文字起こしを取得したいYouTube動画のURLを入力してください。動画には",
      URL_explained_link: "クローズドキャプション",
      URL_explained_end: "が必要です。",
      task_explained:
        "完了後、文字起こしがドキュメントピッカーからワークスペースに埋め込めるようになります。",
    },
    "website-depth": {
      name: "ウェブサイト一括スクレイパー",
      description: "ウェブサイトとその下層リンクを指定した深さまで取得します。",
      URL: "ウェブサイトURL",
      URL_explained: "取得したいウェブサイトのURLです。",
      depth: "クロール深度",
      depth_explained: "元のURLからたどる子リンクの数です。",
      max_pages: "最大ページ数",
      max_pages_explained: "取得する最大リンク数です。",
      task_explained:
        "完了後、すべての取得内容がドキュメントピッカーからワークスペースに埋め込めるようになります。",
    },
    confluence: {
      name: "Confluence",
      description: "ワンクリックでConfluenceページ全体をインポートできます。",
      deployment_type: "Confluenceデプロイタイプ",
      deployment_type_explained:
        "ConfluenceインスタンスがAtlassianクラウドかセルフホストかを選択します。",
      base_url: "ConfluenceベースURL",
      base_url_explained: "ConfluenceスペースのベースURLです。",
      space_key: "Confluenceスペースキー",
      space_key_explained:
        "使用するConfluenceインスタンスのスペースキーです。通常は~で始まります。",
      username: "Confluenceユーザー名",
      username_explained: "Confluenceのユーザー名です。",
      auth_type: "Confluence認証タイプ",
      auth_type_explained:
        "Confluenceページへアクセスするための認証タイプを選択してください。",
      auth_type_username: "ユーザー名とアクセストークン",
      auth_type_personal: "パーソナルアクセストークン",
      token: "Confluenceアクセストークン",
      token_explained_start:
        "認証用のアクセストークンを入力してください。アクセストークンは",
      token_explained_link: "こちら",
      token_desc: "認証用アクセストークン",
      pat_token: "Confluenceパーソナルアクセストークン",
      pat_token_explained: "Confluenceのパーソナルアクセストークンです。",
      task_explained:
        "完了後、ページ内容がドキュメントピッカーからワークスペースに埋め込めるようになります。",
      bypass_ssl: "SSL証明書の検証をスキップする",
      bypass_ssl_explained:
        "これにより、独自の証明書で署名された、自社ホストのConfluenceインスタンスに対して、SSL証明書の検証を回避できます。",
    },
    manage: {
      documents: "ドキュメント",
      "data-connectors": "データコネクタ",
    },
    directory: {
      "my-documents": "マイドキュメント",
      "new-folder": "新しいフォルダー",
      "search-document": "ドキュメントを検索",
      "no-documents": "ドキュメントがありません",
      "move-workspace": "ワークスペースへ移動",
      "delete-confirmation":
        "これらのファイルやフォルダーを削除してもよろしいですか？\nシステムから削除され、既存のワークスペースからも自動的に削除されます。\nこの操作は元に戻せません。",
      "removing-message":
        "{{count}}件のドキュメントと{{folderCount}}件のフォルダーを削除中です。しばらくお待ちください。",
      "move-success": "{{count}}件のドキュメントを移動しました。",
      no_docs: "ドキュメントがありません",
      select_all: "すべて選択",
      deselect_all: "すべて選択解除",
      remove_selected: "選択したものを削除",
      save_embed: "保存して埋め込む",
      "total-documents_one": "{{count}} のドキュメント",
      "total-documents_other": "{{count}} に関する書類",
      "search-results_one": "{{count}} の結果",
      "search-results_other": "{{count}} の結果",
      "in-workspace": "オフィス環境",
      "upload-files": "ファイルのアップロード",
      "add-link": "リンクを追加する",
      "selected-count_one": "{{count}} が選択されました",
      "selected-count_other": "{{count}} が選択されました",
      "move-to-folder": "フォルダに移動する",
      "ready-to-embed_one": "{{count}} ファイルが埋め込み準備完了",
      "ready-to-embed_other": "{{count}} ファイルが埋め込み準備完了",
      "add-to-queue": "キューに追加",
      staged: "埋め込む準備ができました",
      pinned: "固定",
      watching: "鑑賞",
      pin: "ワークスペースにピン留めする",
      unpin: "ワークスペースから削除",
      watch: "変更に注意してください",
      unwatch: "変更の兆候を探すのをやめる",
      "remove-from-workspace": "作業スペースから取り出す",
    },
    upload: {
      "processor-offline": "ドキュメント処理機能が利用できません",
      "processor-offline-desc":
        "ドキュメント処理機能がオフラインのため、ファイルをアップロードできません。後でもう一度お試しください。",
      "click-upload":
        "クリックしてアップロード、またはドラッグ＆ドロップしてください",
      "file-types":
        "テキストファイル、CSV、スプレッドシート、音声ファイルなどに対応しています！",
      "or-submit-link": "またはリンクを入力",
      "placeholder-link": "https://example.com",
      fetching: "取得中...",
      "fetch-website": "ウェブサイトを取得",
      "privacy-notice":
        "これらのファイルは、このAnythingLLMインスタンス上のドキュメント処理機能にアップロードされます。第三者に送信・共有されることはありません。",
    },
    pinning: {
      what_pinning: "ドキュメントのピン留めとは？",
      pin_explained_block1:
        "AnythingLLMでドキュメントを<b>ピン留め</b>すると、その内容全体がプロンプトウィンドウに挿入され、LLMがしっかり理解できるようになります。",
      pin_explained_block2:
        "<b>大きなコンテキストを持つモデル</b>や、重要な小さなファイルで特に効果的です。",
      pin_explained_block3:
        "デフォルトのままでは満足できる回答が得られない場合、ピン留めを活用するとより高品質な回答が得られます。",
      accept: "わかりました",
    },
    watching: {
      what_watching: "ドキュメントのウォッチとは？",
      watch_explained_block1:
        "AnythingLLMでドキュメントを<b>ウォッチ</b>すると、元のソースから定期的に内容が<i>自動的に</i>同期されます。管理しているすべてのワークスペースで内容が自動更新されます。",
      watch_explained_block2:
        "この機能は現在オンラインベースのコンテンツのみ対応しており、手動アップロードしたドキュメントには利用できません。",
      watch_explained_block3_start: "ウォッチしているドキュメントの管理は",
      watch_explained_block3_link: "ファイルマネージャー",
      watch_explained_block3_end: "管理画面から行えます。",
      accept: "わかりました",
    },
    obsidian: {
      vault_location: "保管場所",
      vault_description:
        "Obsidianの vault フォルダを選択して、すべてのメモとそれらの関連をインポートします。",
      selected_files: "マークダウン形式のファイルが見つかりました：{{count}}個",
      importing: "保管庫のインポート...",
      import_vault: "Import Vault",
      processing_time:
        "これは、保管場所のサイズによって時間がかかる可能性があります。",
      vault_warning:
        "いかなる紛争を避けるため、Obsidianの保管場所が現在開いている状態でないことを確認してください。",
    },
    gitea: {
      name: "ギテアのリポジトリ",
      description:
        "Gitea の任意のインスタンスから、公開またはプライベートなリポジトリ全体を 1 つのクリックでインポートします。",
      URL: "ギテアのリポジトリURL",
      URL_explained:
        "収集したいリポジトリのGiteaインスタンス上のURL – 自社ホストのリポジトリもサポートされています。",
      token: "ギテア アクセス トークン",
      optional: "（オプション）",
      token_explained:
        "プライベートリポジトリや、認証が必要なインスタンス上のリポジトリを取得するには、アクセストークンが必要です。",
      token_explained_start: "～なしで",
      token_explained_link1: "アクセス トークン",
      token_explained_end:
        "ただし、Gitea インスタンスが公開しているリポジトリのみを収集できます。",
      ignores: "ファイルは無視する",
      git_ignore:
        "`.gitignore`形式で、収集時に特定のファイルを無視するためのリストを作成します。保存したい項目ごとにEnterキーを押してください。",
      task_explained:
        "すべてのファイルが完了すると、ドキュメントピッカーを使用してワークスペースに埋め込むことができます。",
      branch: "ファイルを収集したいブランチを指定してください。",
      branch_loading: "— 利用可能なブランチのロード中 —",
      branch_explained: "ファイルを収集したいブランチの名前。",
      token_information:
        "<b>Giteaアクセストークン</b>を入力しない場合、このデータコネクタは、あなたのGiteaインスタンス上の公開で読み取り可能なリポジトリからのみファイルを収集できます。",
    },
  },
  chat_window: {
    preset_compact_description:
      "このチャットを要約して、コンテキストウィンドウを解放します。",
    compaction: {
      compact_chat: "チャットを要約して空きを確保",
      summarized: "チャットを要約しました",
      tokens: "約{{tokens}} トークン",
      summarizing: "チャットを要約中...",
      summarizing_step: "チャットを要約中 ({{step}} / {{steps}})...",
      title: "チャットの要約",
      description:
        "上のメッセージは引き続き表示されますが、モデルにはそれらの代わりにこの要約が渡されます。",
      chats_summarized: "要約したチャット数",
      tokens_saved: "節約したトークン",
      before: "要約前",
      after: "要約後",
      stopped: "要約を中止しました。チャットは変更されていません。",
      failed: "チャットを要約できませんでした。",
    },
    loading_chat_history: "チャット履歴を読み込み中...",
    loading_chat_recalling: "会話を呼び出しています...",
    loading_chat_remembering: "何を話したか思い出しています...",
    send_message: "メッセージを送信",
    attach_file: "このチャットにファイルを添付",
    text_size: "テキストサイズを変更",
    microphone: "プロンプトを音声入力",
    send: "ワークスペースにプロンプトメッセージを送信",
    attachments_processing:
      "添付ファイルの処理中です。しばらくお待ちください。",
    tts_speak_message: "TTS Speak メッセージ",
    copy: "コピー",
    regenerate: "再生成",
    regenerate_response: "応答を再生成",
    good_response: "良い反応",
    more_actions: "その他の操作",
    fork: "フォーク",
    delete: "削除",
    cancel: "キャンセル",
    edit_prompt: "プロンプトを編集",
    edit_response: "応答を編集",
    preset_reset_description:
      "チャット履歴をクリアし、新しいチャットを開始してください。",
    add_new_preset: "新しいプリセットを追加する",
    command: "命令",
    your_command: "あなたの指示",
    placeholder_prompt: "これは、プロンプトの先頭に挿入されるコンテンツです。",
    description: "説明",
    placeholder_description: "大規模言語モデルに関する詩を提示します。",
    save: "保存",
    small: "小さい",
    normal: "通常",
    large: "大規模",
    workspace_llm_manager: {
      search: "LLMプロバイダーを検索する",
      loading_workspace_settings: "作業スペースの設定を読み込んでいます...",
      available_models: "{{provider}} の利用可能なモデル",
      available_models_description:
        "このワークスペースで使用するモデルを選択してください。",
      save: "このモデルを使用してください。",
      saving: "デフォルトワークスペースとしてモデルを設定...",
      missing_credentials: "このプロバイダーには資格がありません。",
      missing_credentials_description:
        "認証情報を設定するには、ここをクリックしてください。",
    },
    submit: "送信",
    edit_info_user:
      "「送信」はAIの応答を再生成します。「保存」は、あなたのメッセージのみを更新します。",
    edit_info_assistant: "あなたの変更は、この回答に直接保存されます。",
    see_less: "表示を減らす",
    see_more: "詳細を見る",
    tools: "道具",
    text_size_label: "文字サイズ",
    select_model: "モデルを選択",
    sources: "出典",
    document: "文書",
    similarity_match: "一致",
    source_count_one: "{{count}} 参照",
    source_count_other: "{{count}} への参照",
    add_new: "新しいものを追加する",
    edit: "編集",
    publish: "出版",
    stop_generating: "応答の生成を停止する",
    slash_commands: "スラッシュコマンド",
    agent_skills: "エージェントのスキル",
    manage_agent_skills: "エージェントのスキル管理",
    agent_skills_disabled_in_session:
      "アクティブなセッション中にスキルを変更することはできません。まず、`/exit`コマンドを使用してセッションを終了してください。",
    start_agent_session: "エージェントセッションを開始",
    use_agent_session_to_use_tools:
      "チャットでツールを使用するには、プロンプトの冒頭に'@agent'を使用してエージェントセッションを開始してください。",
    agent_invocation: {
      model_wants_to_call: "モデルは電話をかけたい。",
      approve: "承認",
      reject: "拒否",
      always_allow: "常に、{{skillName}}を確保してください。",
      tool_call_was_approved: "ツールの使用許可が承認されました",
      tool_call_was_rejected: "ツール呼び出しは拒否されました",
      clarifying_skip: "エージェントに判断を委ねる",
      clarifying_submit: "送信",
      clarifying_skipped: "その決定は、エージェントに委ねます。",
      clarifying_timeout: "指定された時間内に回答が提出されなかった。",
      clarifying_pagination: "{{current}} は、{{total}} の",
      clarifying_prev_aria: "前の質問",
      clarifying_next_aria: "次の質問",
      clarifying_close_aria: "閉じる、スキップ",
      clarifying_other: "その他",
      clarifying_other_placeholder: "回答を入力してください",
      batch_progress: "{{answered}} は、{{total}} の質問に回答",
      batch_skip_this: "スキップ",
      batch_submit_all: "すべてを提出",
      batch_next: "次",
      answer_skipped: "[ユーザーがこの項目をスキップしました]",
      email: {
        send_title: "メールを送信",
        reply_title: "返信を送信",
        draft_title: "下書きを作成",
        draft_reply_title: "返信の下書きを作成",
        update_draft_title: "下書きを更新",
        send_draft_title: "下書きを送信",
        via_provider: "{{provider}} 経由",
        to: "宛先:",
        subject: "件名:",
        add_recipient: "宛先を追加",
        remove_recipient: "{{email}} を削除",
        edit: "編集",
        done: "完了",
        deny: "拒否",
        sent_to: "宛先: {{recipients}}",
        sent: "送信済み",
        saved_to: "下書きを保存しました · 宛先: {{recipients}}",
        saved: "下書きを保存しました",
        attachment_one: "添付ファイル {{count}} 件",
        attachment_other: "添付ファイル {{count}} 件",
        not_sent_denied: "未送信 · エージェントに停止を指示しました",
        not_sent_timeout: "未送信 · 時間内に応答がありませんでした",
        not_saved_denied: "未保存 · エージェントに停止を指示しました",
        not_saved_timeout: "未保存 · 時間内に応答がありませんでした",
        show_preview: "メールを表示",
        hide_preview: "メールを非表示",
      },
    },
    custom_skills: "カスタマイズ可能なスキル",
    agent_flows: "エージェント間の流れ",
    no_tools_found: "一致するツールは見つかりませんでした",
    loading_mcp_servers: "MCP サーバーの読み込み中...",
    app_integrations: "アプリケーション連携",
    sub_skills: "専門スキル",
    memories: {
      title: "思い出",
      empty:
        "現時点では、思い出はまだありません。エージェントに何かを覚えるよう頼むか、",
      empty_cta: "新しい記憶を作成する",
      tab_workspace: "作業スペース",
      tab_global: "世界的な",
      auto_extraction: {
        label: "自動生成された思い出",
        description:
          "アシスタントに、バックグラウンドで自動的に思い出を作成させるように設定してください。",
      },
      menu: {
        edit: "編集",
        delete: "削除",
        move_to_global: "グローバルへ",
        move_to_workspace: "ワークスペースへ移動",
      },
      modal: {
        create_title: "記憶を創造する",
        edit_title: "メモリの編集",
        create_description:
          "記憶は、簡潔で一文で表現されるべきです。例：「ユーザーはPythonをJavaScriptよりも好む」",
        edit_description: "この記憶の内容を更新してください。",
        label: "記憶",
        placeholder:
          "例：ユーザー名がジョー、ユーザーが使用しているツールがAnythingLLMなど。",
        create: "作成する",
        save: "保存",
        cancel: "キャンセル",
      },
    },
    stt_unsupported:
      "このブラウザではマイクへのアクセスはサポートされていません。",
    stt_mic_denied:
      "マイクへのアクセスができません。「許可を付与して、再度お試しください。」",
    stt_transcription_failed: "文字起こしに失敗しました: {{error}}",
    export: "チャットを以下のような形式でエクスポートする：",
    exporting: "エクスポート中…",
    preset_img_description: "テキストプロンプトから画像を生成する。",
    generating_response: "応答を生成する",
    response_failed: "メッセージへの返信ができませんでした。",
    response_failed_reason: "理由：{{reason}}",
    thought_in_progress: "モデルは思考しています…",
    thoughts: "考え、思索",
    leave_generating: {
      title: "応答を停止するには？",
      description:
        "あなたは今、このチャットを終了します。これにより、モデルが応答を生成できなくなり、もう回復することはできません。",
      cancel: "キャンセル",
      confirm: "続き",
    },
    context_window: {
      title: "コンテキストウィンドウ",
      usage: "{{used}} / {{window}} トークン",
      estimates: "トークンの数は概算です。",
      parts: {
        system: "システムプロンプト",
        tools: "ツールの定義",
        chat: "チャットのメッセージ",
        files: "ファイルとドキュメント",
        other: "その他（ツール・検索結果、記憶）",
      },
      attached_files: "添付ファイル ({{count}})",
      tokens: "{{tokens}} トークン",
      no_files: "添付ファイルはありません",
    },
  },
  profile_settings: {
    edit_account: "アカウントを編集",
    profile_picture: "プロフィール画像",
    remove_profile_picture: "プロフィール画像を削除",
    username: "ユーザー名",
    new_password: "新しいパスワード",
    password_description: "パスワードは8文字以上である必要があります",
    cancel: "キャンセル",
    update_account: "アカウントを更新",
    theme: "テーマ設定",
    language: "優先言語",
    failed_upload: "プロフィール写真のアップロードに失敗しました：{{error}}",
    upload_success: "プロフィール写真がアップロードされました。",
    failed_remove: "プロフィール写真の削除に失敗しました：{{error}}",
    profile_updated: "プロフィールを更新しました。",
    failed_update_user: "ユーザーの更新に失敗：{{error}}",
    account: "アカウント",
    support: "サポート",
    signout: "ログアウト",
  },
  customization: {
    interface: {
      title: "UI設定",
      description: "AnythingLLM の UI 設定を調整してください。",
    },
    branding: {
      title: "ブランディングとホワイトレーベル化",
      description:
        "AnythingLLMインスタンスを、独自のブランドでカスタマイズしてください。",
      tabs: {
        identity: "アイデンティティ",
        colors: "カラー",
        sidebar: "サイドバー",
        browser: "ブラウザ",
      },
    },
    chat: {
      title: "チャット",
      description: "AnythingLLM のチャット設定をカスタマイズしてください。",
      auto_submit: {
        title: "自動音声入力送信",
        description: "沈黙の後に自動で音声入力を行う",
      },
      auto_speak: {
        title: "自動応答機能",
        description: "AIによる自動応答",
      },
      spellcheck: {
        title: "スペルチェック機能を有効にする",
        description:
          "チャット入力フィールドでのスペルチェックを有効または無効にする",
      },
    },
    items: {
      theme: {
        title: "テーマ",
        description: "アプリケーションの希望の色テーマを選択してください。",
      },
      "show-scrollbar": {
        title: "スクロールバーを表示する",
        description:
          "チャットウィンドウのスクロールバーを有効または無効にする。",
      },
      "support-email": {
        title: "サポートメール",
        description:
          "ユーザーが支援を必要とする際に利用できる、サポート用メールアドレスを設定します。",
      },
      "app-name": {
        title: "名前",
        description:
          "ログインページに表示される名前を、すべてのユーザーに設定する。",
      },
      "display-language": {
        title: "表示言語",
        description:
          "AnythingLLMのUIを特定の言語で表示するためのオプションを選択してください。翻訳が利用可能な場合にのみ有効です。",
      },
      logo: {
        title: "ブランドロゴ",
        description:
          "すべてのページで表示するためのカスタムロゴをアップロードしてください。",
        add: "カスタムロゴを追加する",
        recommended: "推奨サイズ：800 x 200",
        remove: "削除",
        replace: "置き換える",
      },
      "browser-appearance": {
        title: "ブラウザの見た目",
        description:
          "アプリを開いたときに、ブラウザのタブとタイトルをカスタマイズする。",
        tab: {
          title: "タイトル",
          description:
            "ブラウザでアプリを開いたときに、カスタムのタブタイトルを設定します。",
        },
        favicon: {
          title: "Favicon",
          description: "ブラウザのタブにカスタムのfaviconを使用する。",
        },
      },
      "sidebar-footer": {
        title: "サイドバーのフッター項目",
        description:
          "サイドバーの下部に表示されるフッターの項目をカスタマイズする。",
        icon: "アイコン",
        link: "リンク",
      },
      "render-html": {
        title: "チャットでHTMLをレンダリングする",
        description:
          "アシスタントの回答にHTML形式のレスポンスを生成する。\nこれにより、回答の品質を大幅に向上させることができるが、同時にセキュリティ上のリスクも生じる可能性がある。",
      },
      "disable-auto-scroll": {
        title: "自動スクロール機能を無効にする",
        description:
          "新しいメッセージを受信した際に、チャットを自動的に最後までスクロールする機能を停止します。",
      },
      palette: {
        title: "カラーパレット",
        description:
          "色合いを選択してください。これは、ライトモードとダークモードの両方に適用されます。",
        enforced:
          "管理者は、このインスタンス用のカラーパレットを設定しています。",
        "default-badge": "デフォルト",
      },
      "instance-palettes": {
        title: "カラーパレット",
        description:
          "パレットをクリックすると、このインスタンスのすべてのユーザーでデフォルト設定になります。カスタムパレットは、背景、サイドバー、コンテンツの色を調整するためのメインカラーと、ボタンやリンクの色を強調するためのアクセントカラーで構成されています。",
        new: "新しいカラーパレット",
        edit: "パレットを編集",
        delete: "パレットを削除",
        name: "パレットの名前",
        "name-required": "パレットに名前を付けてください。",
        colors: {
          main: "メインカラー",
          accent: "アクセントカラー",
        },
        "preview-note":
          "変更はアプリ全体でプレビューされ、「完了」をクリックすると保存されます。",
        done: "完了",
        cancel: "キャンセル",
        enforce: "デフォルトのカラーパレットを適用する",
        "enforce-description":
          "このインスタンスでは、すべてのユーザーがデフォルトのカラーパレットを使用し、変更することはできません。",
        "save-failed": "カラーパレットの保存に失敗しました：{{error}}",
      },
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "エージェントを作成する",
      editWorkspace: "ワークスペースの編集",
      uploadDocument: "ドキュメントをアップロードする",
    },
    greeting: "今日はどのようにお手伝いできますか？",
    greetings: {
      anytime: {
        working_on: "何に取り組みましょうか？",
        on_your_mind: "何を考えていますか？",
        where_to_start: "どこから始めましょうか？",
        ready: "準備ができたらどうぞ。",
        think_it_through: "じっくり考えてみましょう。",
      },
      morning: {
        good_morning: "おはようございます",
        first_today: "おはようございます。今日はまず何から始めますか？",
        fresh_start: "新しいスタートです。何から始めましょうか？",
      },
      afternoon: {
        good_afternoon: "こんにちは",
        tackling: "こんにちは。何に取りかかりましょうか？",
        next_on_list: "リストの次は何ですか？",
        keep_moving: "この調子で進めましょう。",
      },
      evening: {
        good_evening: "こんばんは",
        finish_strong: "こんばんは。最後までしっかり仕上げましょう。",
      },
      night: {
        midnight_oil: "夜遅くまでお疲れさまです。",
        late_one: "長い夜になりそうですか？じっくり考えてみましょう。",
        still_up: "まだ起きていますか？準備ができたらどうぞ。",
      },
    },
  },
  "keyboard-shortcuts": {
    title: "キーボードショートカット",
    shortcuts: {
      settings: "設定を開く",
      workspaceSettings: "現在のワークスペースの設定を開く",
      home: "ホームページへ",
      workspaces: "ワークスペースの管理",
      apiKeys: "APIキーの設定",
      llmPreferences: "LLM の好み",
      chatSettings: "チャット設定",
      help: "キーボードショートカットのヘルプを表示する",
      showLLMSelector: "LLM（大規模言語モデル）選択ツール",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "成功！",
        success_description:
          "システムプロンプトがコミュニティハブに公開されました。",
        success_thank_you: "コミュニティへの共有ありがとうございます。",
        view_on_hub: "コミュニティハブでの表示",
        modal_title: "出版システムに関するプロンプト",
        name_label: "名前",
        name_description: "これは、システムのプロンプトの名前です。",
        name_placeholder: "私のシステムプロンプト",
        description_label: "説明",
        description_description:
          "これは、システムプロンプトの説明です。システムプロンプトの目的を説明するために使用してください。",
        tags_label: "タグ",
        tags_description:
          "タグは、システムプロンプトを簡単に検索できるようにラベル付けするために使用されます。複数のタグを追加できます。最大5つのタグ。各タグは最大20文字です。",
        tags_placeholder:
          "タグを追加するには、タイプしてEnterキーを押してください。",
        visibility_label: "視界",
        public_description:
          "一般のシステムからのメッセージは、すべての人に表示されます。",
        private_description:
          "プライベートなシステムからのメッセージは、あなただけが見ることができます。",
        publish_button: "コミュニティハブに公開する",
        submitting: "出版...",
        prompt_label: "プロンプト",
        prompt_description:
          "これは、大規模言語モデル（LLM）を誘導するために使用される実際のシステムプロンプトです。",
        prompt_placeholder: "ここにシステムプロンプトを入力してください...",
      },
      agent_flow: {
        success_title: "成功！",
        success_description:
          "あなたのエージェントフローがコミュニティハブに公開されました。",
        success_thank_you: "コミュニティへの共有ありがとうございます。",
        view_on_hub: "コミュニティハブで確認",
        modal_title: "出版代理店フロー",
        name_label:
          "山田太郎\n\n\n氏名\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n\n名前\n山田 太郎\n<|im",
        name_description: "これは、あなたのエージェントフローの名前です。",
        name_placeholder: "私のエージェントフロー",
        description_label: "説明",
        description_description:
          "これは、あなたのエージェントフローの説明です。この説明文を使って、あなたのエージェントフローの目的を記述してください。",
        tags_label: "タグ",
        tags_description:
          "タグは、ワークフローをより簡単に検索するために使用されます。複数のタグを追加できます。最大5つのタグ。各タグは最大20文字です。",
        tags_placeholder:
          "タグを追加するには、タイプしてEnterキーを押してください。",
        visibility_label: "視界",
        submitting: "出版...",
        submit: "コミュニティハブに公開する",
        privacy_note:
          "機密性の高いデータ保護のため、ワークフローは常にプライベートでアップロードされます。公開後、コミュニティハブで可視性を変更できます。公開前に、ワークフローに機密情報や個人情報が含まれていないことを確認してください。",
      },
      generic: {
        unauthenticated: {
          title: "本人確認が必要です。",
          description:
            "アイテムを公開する前に、AnythingLLMコミュニティハブで認証する必要があります。",
          button: "コミュニティハブへの接続",
        },
      },
      slash_command: {
        success_title: "成功！",
        success_description:
          "スラッシュコマンドがコミュニティハブに公開されました。",
        success_thank_you: "コミュニティへの共有ありがとうございます。",
        view_on_hub: "コミュニティハブでの表示",
        modal_title: "スラッシュコマンドを公開する",
        name_label: "名前",
        name_description: "これは、スラッシュコマンドの名前です。",
        name_placeholder: "私のスラッシュコマンド",
        description_label: "説明",
        description_description:
          "これは、スラッシュコマンドの説明です。スラッシュコマンドの目的を記述するために使用してください。",
        tags_label: "タグ",
        tags_description:
          "スラッシュコマンドをより簡単に検索できるように、タグを使用してコマンドを分類します。複数のタグを追加できます。最大5つのタグ。各タグは最大20文字です。",
        tags_placeholder:
          "タグを追加するには、タイプしてEnterキーを押してください。",
        visibility_label: "視界",
        public_description:
          "一般のユーザーが利用できるコマンドは、すべての人に公開されています。",
        private_description:
          "私だけが利用できるプライベートなスラッシュコマンドのみが表示されます。",
        publish_button: "コミュニティハブに公開する",
        submitting: "出版...",
        prompt_label:
          "どのような状況で、どのような目的で、どのような方法で、どのような結果を期待していますか？",
        prompt_description:
          "これは、スラッシュコマンドが実行されたときに使用されるプロンプトです。",
        prompt_placeholder: "ここに指示を入力してください...",
      },
    },
  },
  security: {
    title: "セキュリティ",
    multiuser: {
      title: "マルチユーザーモード",
      description:
        "マルチユーザーモードを有効にして、チームをサポートするようにインスタンスを設定します。",
      enable: {
        "is-enable": "マルチユーザーモードが有効です",
        enable: "マルチユーザーモードを有効にする",
        description:
          "デフォルトでは、あなたが唯一の管理者になります。管理者として、すべての新しいユーザーまたは管理者のアカウントを作成する必要があります。管理者ユーザーのみがパスワードをリセットできるため、パスワードを紛失しないでください。",
        username: "管理者アカウントのユーザー名",
        password: "管理者アカウントのパスワード",
      },
    },
    password: {
      title: "パスワード保護",
      description:
        "AnythingLLMインスタンスをパスワードで保護します。これを忘れた場合、回復方法はないため、このパスワードを必ず保存してください。",
      "password-label": "インスタンスパスワード",
    },
  },
  home: {
    welcome: "ようこそ",
    chooseWorkspace: "ワークスペースを選択してチャットを開始してください！",
    notAssigned:
      "現在、あなたはどのワークスペースにも割り当てられていません。\nワークスペースへのアクセスを要求するには、管理者にお問い合わせください。",
    goToWorkspace: 'ワークスペースに移動 "{{workspace}}"',
  },
  telegram: {
    title: "テレグラムボット",
    description:
      "AnyLLM のインスタンスを Telegram に接続することで、あらゆるデバイスからワークスペースとのチャットが可能になります。",
    setup: {
      step1: {
        title: "ステップ1：Telegramボットを作成する",
        description:
          "Telegramの@BotFatherを開き、「/newbot」と入力して<code>@BotFather</code>に送信します。指示に従い、APIトークンをコピーしてください。",
        "open-botfather": "BotFather を起動する",
        "instruction-1": "1. リンクを開くか、QRコードをスキャンする",
        "instruction-2":
          "2. 「<code>」/「newbot」を「</code>」で、「<code>」@「BotFather」に送信してください。",
        "instruction-3": "3. 独自の名前とユーザー名をボットに設定してください",
        "instruction-4": "4. 受け取ったAPIトークンをコピーしてください",
      },
      step2: {
        title: "ステップ2：ボットとの接続",
        description:
          "@BotFatherから受け取ったAPIトークンを貼り付け、ボットとのチャットに使用するデフォルトのワークスペースを選択してください。",
        "bot-token": "ボット トークン",
        connecting: "接続中...",
        "connect-bot": "コネクトボット",
      },
      security: {
        title: "推奨されるセキュリティ設定",
        description:
          "追加のセキュリティのため、@BotFatherでこれらの設定を設定してください。",
        "disable-groups": "— グループへのボットの追加を防止",
        "disable-inline": "— インライン検索でのボットの使用を防止",
        "obscure-username":
          "目立たないユーザー名をbotに使用することで、発見されにくくする。",
      },
      "toast-enter-token": "ボットのトークンを入力してください。",
      "toast-connect-failed": "ボットとの接続に失敗しました。",
    },
    connected: {
      status: "接続されている",
      "status-disconnected":
        "通信エラー - トークンが無効または期限切れになっている可能性があります",
      "placeholder-token": "新しいボットのトークンを貼り付け...",
      reconnect: "再接続",
      workspace: "作業スペース",
      "bot-link": "ボットへのリンク",
      "voice-response": "音声応答",
      disconnecting: "接続を解除...",
      disconnect: "接続を解除する",
      "voice-text-only": "テキストのみ",
      "voice-mirror": "（ユーザーが音声で送信した場合、音声で返信）",
      "voice-always": "常に音声メッセージ（返信ごとに音声データを送信）",
      "toast-disconnect-failed": "ボットとの接続を解除できませんでした。",
      "toast-reconnect-failed": "ボットとの再接続に失敗しました。",
      "toast-voice-failed": "音声モードの更新に失敗しました。",
      "toast-approve-failed": "ユーザーの承認に失敗しました。",
      "toast-deny-failed": "ユーザーからの拒否を拒否できませんでした。",
      "toast-revoke-failed": "ユーザーの権限停止に失敗。",
    },
    users: {
      "pending-description":
        "本人情報の確認待ちのユーザー。ここに表示されているペアリングコードを、彼らがTelegramで表示しているコードと照合してください。",
      unknown: "不明",
    },
  },
  scheduledJobs: {
    title: "予定されている作業",
    enableNotifications: "求人情報の通知をブラウザで許可する",
    description:
      "定期的に実行されるAIタスクを作成します。これらのタスクは、指定されたスケジュールに従って実行され、オプションのツールを使用してプロンプトを実行し、結果を保存してレビューします。",
    newJob: "新しい仕事",
    loading: "読み込み中...",
    emptyTitle: "現時点で予定されている作業はありません。",
    emptySubtitle: "まずは、簡単なものから始めてみましょう。",
    table: {
      name: "名前",
      schedule: "スケジュール",
      status: "ステータス",
      lastRun: "最後の走行",
      nextRun: "次回の開催",
      actions: "行動",
    },
    confirmDelete: "本当にこの予定された作業を削除してもよろしいですか？",
    toast: {
      deleted: "求人情報が削除されました",
      triggered: "ジョブが正常に実行されました",
      triggerFailed: "ジョブの実行が失敗しました",
      triggerSkipped: "この仕事については、すでに作業が進んでいます。",
      killed: "作業は正常に終了しました",
      killFailed: "仕事をやめることができなかった",
    },
    row: {
      neverRun: "絶対に走らない",
      viewRuns: "実行例",
      runNow: "今すぐ行動を",
      enable: "有効にする",
      disable: "無効化",
      edit: "編集",
      delete: "削除",
    },
    modal: {
      titleEdit: "予定されたタスクの編集",
      titleNew: "新規スケジュールされた作業",
      nameLabel: "名前",
      namePlaceholder: "例：デイリーニュースダイジェスト",
      promptLabel: "指示",
      promptPlaceholder: "「各実行時に実行する」という指示...",
      scheduleLabel: "スケジュール",
      modeBuilder: "建設業者",
      modeCustom: "オーダーメイド",
      cronPlaceholder: "Cron 形式の指定 (例: 0 9 * * *)",
      currentSchedule: "現在のスケジュール：",
      toolsLabel: "道具（任意）",
      toolsDescription:
        "このタスクで使用できるエージェントツールを選択してください。 ツールが選択されていない場合、タスクはツールなしで実行されます。",
      toolsSearch: "検索",
      toolsNoResults: "該当するツールは見つかりませんでした。",
      required: "必要",
      requiredFieldsBanner:
        "求人を作成するには、必要なすべての項目を記入してください。",
      cancel: "キャンセル",
      saving: "保存中...",
      updateJob: "求人情報の更新",
      createJob: "求人を作成する",
      jobUpdated: "求人情報が更新されました",
      jobCreated: "雇用が創出された",
    },
    builder: {
      fallbackWarning:
        "このテキストは、視覚的に編集することはできません。元のテキストを維持するには、「カスタム」モードに切り替えてください。または、以下の項目を変更することで、このテキストを上書きできます。",
      run: "走る",
      frequency: {
        minute: "1分ごとに",
        hour: "時間ごと",
        day: "毎日",
        week: "毎週",
        month: "毎月",
      },
      every: "すべて",
      minuteOne: "1分",
      minuteOther: "{{count}} 分",
      atMinute: "分単位で",
      pastEveryHour: "過去の、1時間ごとに",
      at: "～に",
      on: "～について",
      onDay: "ある日",
      ofEveryMonth: "毎月",
      weekdays: {
        sun: "太陽",
        mon: "月",
        tue: "火曜日",
        wed: "水曜日",
        thu: "木曜日",
        fri: "金曜日",
        sat: "土曜日",
      },
    },
    runHistory: {
      back: "求人情報に戻る",
      title: "実行履歴: {{name}}",
      schedule: "スケジュール：",
      emptyTitle: "現時点では、この仕事に対してまだ成果は出ていません。",
      emptySubtitle: "現在ジョブを実行し、その結果を確認してください。",
      runNow: "今すぐ実行",
      table: {
        status: "ステータス",
        started: "開始",
        duration: "期間",
        error: "エラー",
      },
      stopJob: "仕事の停止",
    },
    runDetail: {
      loading: "ロード実行の詳細を読み込んでいます...",
      notFound: "指定されたプログラムが見つかりませんでした。",
      back: "背面",
      unknownJob: "不明な職種",
      runHeading: "{{name}} — 実行: #{{id}}",
      duration: "期間: {{value}}",
      creating: "作成中...",
      threadFailed: "スレッドの作成に失敗しました",
      sections: {
        prompt: "指示",
        error: "エラー",
        thinking: "考え ({{count}})",
        toolCalls: "ツール呼び出し ({{count}})",
        files: "ファイル ({{count}})",
        response: "返答",
        metrics: "指標",
      },
      metrics: {
        promptTokens: "プロンプトトークン:",
        completionTokens: "完了トークン：",
      },
      stopJob: "求人停止",
      killing: "停止…",
      continueInThread: "チャットを続ける",
    },
    toolCall: {
      arguments: "主張：",
      showResult: "結果を表示",
      hideResult: "結果を非表示にする",
    },
    file: {
      unknown: "不明なファイル",
      download: "ダウンロード",
      downloadFailed: "ファイルのダウンロードに失敗しました",
      types: {
        powerpoint: "パワーポイント",
        pdf: "PDFドキュメント",
        word: "Wordドキュメント",
        spreadsheet: "スプレッドシート",
        generic: "ファイル",
      },
    },
    status: {
      completed: "完了",
      failed: "失敗",
      timed_out: "時間切れ",
      running: "ランニング",
      queued: "待ち列",
    },
  },
  "model-router": {
    title: "モデルルーター",
    description:
      "モデルルーターを使用すると、特定の条件に基づいて、チャットメッセージを異なるLLMプロバイダーやモデルに自動的にルーティングするためのルールを定義できます。",
    table: {
      name: "名前",
      fallback: "代替案",
      rules: "ルール",
      workspaces: "作業スペース",
    },
    "no-routers": "現時点では、特定のモデルのルーターはまだありません。",
    "empty-description":
      "現時点では、設定されたルーターはありません。設定を開始するために、一つ作成してください。",
    "new-router-button": "新しいルーター",
    "delete-confirm":
      "ルーター「{{name}}」を削除してもよろしいですか？\nこれにより、すべての設定と、それを使用しているすべてのワークスペースとの関連を解除します。\n\nこの操作は取り消すことができません。",
    "toast-deleted": "ルーターが削除されました",
    "toast-delete-failed": "ルーターの削除に失敗しました: {{error}}",
    "new-router": {
      title: "新しいモデルのルーターを作成する",
      name: "名前",
      "name-placeholder": "例：コスト最適化ツール",
      description: "説明",
      "description-placeholder": "任意の説明",
      "fallback-label": "主要なプロバイダーおよびモデル",
      "fallback-description":
        "以下の状況で使用されます。\n* どのルーティングルールにも一致しない場合\n* LLMによって分類されたルールを評価する場合",
      "cooldown-label": "キャッシュクールダウン (秒)",
      "cooldown-help":
        "ルーティングの決定が再評価されるまでの、キャッシュの保持時間を設定します。キャッシュを無効にするには、0に設定してください。",
      "name-required": "氏名が必須です。",
      "fallback-required": "主要な提供者とモデルが必要です。",
      cancel: "キャンセル",
      create: "ルーターを作成する",
    },
    "edit-router": {
      "back-to-routers": "モデルルーターに戻る",
      title: "ルーターの編集: {{name}}",
      save: "変更を保存",
      "toast-update-failed": "ルーターのアップデートが失敗しました",
    },
    rules: {
      title: "ルーティングルール",
      "title-with-name": "ルーティングルール：{{name}}",
      description:
        "特定のプロバイダやモデルにチャットメッセージが送信されるタイミングと方法を決定するルールを定義する。",
      "add-rule": "ルールを追加",
      "delete-confirm": 'ルール "{{title}}"を削除しますか？',
      "toast-delete-failed": "ルールを削除できませんでした",
      "toast-reorder-failed": "再注文に関するルールが適用されなかった",
      "no-rules": "まだルールは決まっていません。",
      "empty-description":
        "チャットメッセージを特定のプロバイダやモデルにルーティングを開始するためのルールを追加する。",
      "new-rule-button": "新しい規則",
      "calculated-section-label":
        "計算されたルール — 優先順位に基づいて、最初に評価",
      "llm-section-label":
        "LLMのルール—計算されたルールに一致しない場合に、まとめて評価",
      "llm-rule-body":
        "<desc>「{{description}}」</desc> にマッチした場合、<route>{{route}}</route> へルーティングします。",
      "calculated-no-conditions":
        "条件なし — <route>{{route}}</route> へルーティング",
      "calculated-single-condition":
        'もし <prop>{{property}}</prop> {{comparator}} <val>"{{value}}"</val> の場合、<route>{{route}}</route> へルーティングします',
      "calculated-multi-condition":
        "<cond>{{conditions}}</cond> の{{quantifier}}に一致する場合、<route>{{route}}</route> へルーティングします",
      "comparator-contains": "これには",
      "comparator-matches": "試合",
      "comparator-between": "間、間隔",
      "badge-llm": "大規模言語モデル",
      "badge-calculated": "計算された",
      "aria-drag-to-reorder": "ドラッグして並び順を変更",
      "aria-edit-rule": "編集規則",
      "aria-delete-rule": "ルールを削除する",
      "quantifier-any": "いずれか",
      "quantifier-all": "すべて",
    },
    "rule-form": {
      "title-label": "タイトル",
      "rule-type": "ルールの種類",
      "property-label": "不動産",
      "property-select": "選択",
      "comparator-label": "比較ツール",
      "comparator-select": "選択",
      "value-label": "価値",
      "add-condition": "条件を追加する",
      "remove-condition": "条件を削除する",
      "conditions-incomplete":
        "条件 {{index}} は不完全です。プロパティ、比較演算子、および値を入力してください。",
      "match-description-label": "試合の説明",
      "match-description-placeholder":
        "例えば、「ユーザーが、法律、契約、またはコンプライアンスに関する情報を求めている」",
      "match-description-help":
        "このルールが適用される状況を説明してください。LLMは、この状況に基づいて、このルールを使用すべきかどうかを判断します。",
      "route-to-label": "提供者およびモデルへのアクセス方法",
      "route-to-description":
        "このルールに合致する場合、このプロバイダ/モデルを使用してください。",
      cancel: "キャンセル",
      saving: "保存中...",
      "update-rule": "更新ルール",
      "create-rule": "ルールを作成",
      "title-required": "タイトルは必須です",
      "toast-save-failed": "ルールを保存できませんでした",
      "type-calculated-label": "計算された",
      "type-calculated-description":
        "メッセージの内容、トークン数、または時間帯などのプロパティに基づいてマッチングを行う。",
      "type-llm-label": "LLM 分類",
      "type-llm-description":
        "LLM（大規模言語モデル）を使用して、提供された説明に基づいてメッセージを分類します。",
      "prop-prompt-content": "プロンプトの内容",
      "prop-token-count": "会話トークンの数",
      "prop-message-count": "会話メッセージの件数",
      "prop-current-hour": "現在時間 (0-23)",
      "prop-has-image": "画像が添付されている",
      "cmp-contains": "これには",
      "cmp-matches-regex": "正規表現とのマッチング",
      "cmp-equals": "等しい",
      "cmp-not-equals": "等しいとは限らない",
      "cmp-greater-than": "より大きい",
      "cmp-greater-than-or-equal": "「以上」",
      "cmp-less-than": "より少ない",
      "cmp-less-than-or-equal": "以下",
      "cmp-between": "（これを含む）",
      "placeholder-between-hour": "例：9:00～17:00",
      "placeholder-between-numeric": "例：10,50",
      "placeholder-hour": "例：18 (0-23)",
      "placeholder-message-count": "例：10",
      "placeholder-numeric": "例：4000",
      "placeholder-contains": "例えば、コード、Python、Rust",
      "placeholder-matches": "例：/\\bpython\\b/i",
      "placeholder-default": "例：コード",
      "help-contains":
        "カンマ区切りのリスト—プロンプトに指定された値のいずれかが含まれている場合に一致します（大文字・小文字を区別しません）。",
      "help-matches":
        "正規表現パターン。大文字・小文字を区別する設定 (デフォルトは大文字・小文字を区別しない) を `/pattern/` のフラグで指定します。",
      "bool-true": "真",
      "bool-false": "誤り",
    },
    "provider-picker": {
      "select-provider": "サービスプロバイダーを選択",
      "setup-required": "（設定が必要です）",
      "loading-models": "モデルの読み込み中...",
      "select-model": "モデルを選択",
      "enter-model": "モデル名を入力してください",
      "select-provider-first": "まず、サービスプロバイダーを選んでください。",
      "configure-to-continue": "{{name}}の設定を完了してください",
      "configure-provider": "{{name}} の設定",
      "setup-credentials":
        "{{name}} をルーティング先として使用するために、必要な認証情報を入力してください。",
      cancel: "キャンセル",
      "save-settings": "設定を保存する",
      "toast-save-failed": "設定の保存に失敗しました：{{error}}",
    },
    "router-selection": {
      "loading-routers": "カスタムルーターの読み込み中...",
      "no-routers-prefix-settings":
        "現時点では、どのルーターも設定されていません。",
      "no-routers-prefix-workspace": "設定されたルーターは存在しません。",
      "no-routers-link": "モデルルーターの設定で作成",
      "model-router-label": "モデルルーター",
      "select-router": "ルーターを選択する",
      "select-description":
        "この作業スペースで使用するルーターを選択してください。",
      "no-routers-chat":
        "ルーターは設定されていません。設定 > AI プロバイダ > モデルルーターで作成してください。",
      "rule-count": "({{count}}のルール)",
    },
    metrics: {
      "model-router-default": "モデルルーター",
    },
    chat: {
      "select-router-error": "ルーターを選択する",
      "invalid-model": "無効なモデルの選択",
      "routed-to": "<route>、{{model}}、</route> 宛にルーティング",
      "routed-to-rule":
        "<rule>{{ruleTitle}}</rule> により <route>{{model}}</route> へルーティング",
    },
  },
  imageGeneration: {
    title: "画像生成の好み",
    description:
      "`/img` コマンドを使用して画像を生成するために使用するプロバイダーを設定します。",
    provider: "画像生成サービスプロバイダー",
    card: {
      "failed-to-load": "画像の読み込みに失敗しました。",
      "alt-text": "生成された画像",
      edit: "編集",
      download: "ダウンロード",
    },
    pending: {
      heading: "画像の生成中…",
      description:
        "これには少し時間がかかる場合があります。準備が整ったら、こちらに表示されます。",
      aborted: "画像の生成は中止されました。",
    },
  },
  roles: {
    title: "ロール",
    description:
      "すべてのユーザーには1つのロールがあります。組み込みロールは変更できません。カスタムロールは、そのユーザーが追加されたワークスペースでチャットでき、選択した権限を持ちます。ロールを管理できるのは管理者のみです。カスタムロールを削除すると、そのユーザーは標準ユーザーに戻ります。",
    "new-role": "新しいロール",
    table: {
      role: "ロール",
      permissions: "権限",
      users: "ユーザー",
    },
    "built-in": "組み込み",
    "chat-only": "チャットのみ。",
    edit: "編集",
    delete: "削除",
    "delete-confirm": "ロール {{role}} を削除してもよろしいですか？",
    "delete-users-note":
      "このロールのユーザー: {{count}}人。標準ユーザーになります。",
    "delete-irreversible": "この操作は元に戻せません。",
    deleted: "ロールを削除しました。",
    builtin: {
      admin: {
        label: "管理者",
        summary: "システム全体のすべてを閲覧・操作できます。",
      },
      manager: {
        label: "マネージャー",
        summary:
          "ワークスペースとユーザーに関するすべての権限を持ちます。LLM、vectorDB、埋め込みエンジン、その他の接続は変更できません。",
      },
      default: {
        label: "標準",
        summary:
          "追加されたワークスペースで、ファイル添付付きのチャットのみ送信できます。",
      },
    },
    modal: {
      "create-title": "ロールを作成",
      "edit-title": "ロール {{role}} を編集",
      name: "ロール名",
      "name-placeholder": "ドキュメントアップローダー",
      permissions: "権限",
      "permissions-hint":
        "このロールのユーザーは、追加されたワークスペースではいつでもチャットできます。その他に行える操作を選択してください。",
      error: "エラー: {{error}}",
      cancel: "キャンセル",
      save: "ロールを保存",
      create: "ロールを作成",
    },
    hint: {
      title: "権限",
      chat: "追加されたワークスペースでチャットを送信できます。",
      "no-providers":
        "LLM、vectorDB、埋め込みエンジン、その他の接続は変更できません。",
    },
    groups: {
      workspace: {
        title: "ワークスペースとユーザー",
        description:
          "マネージャーはこれらすべてを持ちます。標準ユーザーはチャットにファイルを添付するだけです。",
      },
      system: {
        title: "システム管理",
        description:
          "デフォルトでは管理者のみがこれらを持ちます。慎重に付与してください。",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "すべてのワークスペースにアクセス",
        description:
          "追加されていなくても、すべてのワークスペースを開けます。この権限がない場合、このロールは所属するワークスペースにのみ届き、ほかのワークスペース権限もそこでのみ有効になります。",
      },
      workspacesCreate: {
        title: "ワークスペースを作成",
        description:
          "新しいワークスペースを作成します。作成者はメンバーになります。",
      },
      workspacesManage: {
        title: "ワークスペースの設定を管理",
        description:
          "ワークスペースの設定とプロンプトを変更し、ベクターデータベースをリセットまたは削除します。",
      },
      workspacesMembers: {
        title: "ワークスペースのメンバーを管理",
        description: "どのユーザーをワークスペースに所属させるかを選択します。",
      },
      documentsAttach: {
        title: "チャットにファイルを添付",
        description:
          "チャットにファイルや画像を添付します。それらはそのチャットでのみ読み取られ、ワークスペースのドキュメントには追加されません。標準ユーザーはこの権限を持ちます。",
      },
      documentsManage: {
        title: "ワークスペースのドキュメントを管理",
        description:
          "ワークスペースのナレッジベースにドキュメントをアップロードして埋め込み、削除し、データコネクタを使用します。ドキュメントライブラリは共有されるため、このロールはインスタンス上のアップロード済みのすべてのドキュメントを見ることができます。",
      },
      usersManage: {
        title: "ユーザーを管理",
        description:
          "ユーザーの作成、編集、停止、削除を行います。付与できるロールは自分以下の権限のものに限られ、管理者には一切触れられません。",
      },
      invitesManage: {
        title: "招待を管理",
        description: "招待リンクを作成および無効化します。",
      },
      chatsViewAll: {
        title: "すべてのチャットを表示",
        description:
          "すべてのユーザーのチャットを表示、エクスポート、削除します。",
      },
      customizationManage: {
        title: "インスタンスをカスタマイズ",
        description:
          "インスタンスの名前、ロゴ、フッターのリンク、その他の外観設定を変更します。",
      },
      browserExtensionManage: {
        title: "ブラウザ拡張を使用",
        description: "ブラウザ拡張用のAPIキーを作成して使用します。",
      },
      localModelsManage: {
        title: "組み込みモデルを管理",
        description:
          "組み込みLLMエンジン（有効な場合）のモデルをダウンロードおよび削除します。",
      },
      aiProvidersManage: {
        title: "AIプロバイダーを管理",
        description:
          "LLM、ベクターデータベース、埋め込みエンジン、テキスト分割、画像生成、音声と文字起こしの設定、およびモデルルーターを変更します。",
        warning:
          "すべてのチャットとドキュメントの送信先が決まり、プロバイダーの設定が公開されます。",
      },
      defaultSystemPromptManage: {
        title: "デフォルトのシステムプロンプトを管理",
        description:
          "新しいワークスペースが最初に使用するシステムプロンプトを変更します。",
      },
      promptVariablesManage: {
        title: "システムプロンプト変数を管理",
        description: "システムプロンプト変数を作成、編集、削除します。",
      },
      agentSkillsManage: {
        title: "エージェントスキルを管理",
        description:
          "インスタンスのエージェントスキルを有効・無効にして設定し、エージェントフロー、MCPサーバー、インポート済みのスキルを管理します。",
        warning:
          "MCPサーバーとインポート済みのスキルはサーバー上でコードを実行するため、管理者権限に近い権限です。",
      },
      communityHubManage: {
        title: "Community Hubを使用",
        description:
          "インスタンスをCommunity Hubに接続し、アイテムをインポートまたは公開します。",
        warning:
          "インポートしたエージェントスキルはサーバー上でコードを実行します。",
      },
      embedsManage: {
        title: "チャット埋め込みを管理",
        description:
          "任意のワークスペースのチャット埋め込みウィジェットを作成、編集、削除し、そのチャットを表示およびエクスポートします。",
      },
      eventLogsManage: {
        title: "イベントログを表示",
        description: "インスタンスのイベントログを表示およびクリアします。",
      },
      apiKeysManage: {
        title: "開発者APIキーを管理",
        description: "開発者APIキーを作成および削除します。",
        warning:
          "開発者APIキーは、管理者を作成することを含め、管理者にできるすべてのことを実行できます。",
      },
      mobileManage: {
        title: "AnythingLLM Mobileを管理",
        description:
          "AnythingLLM Mobileのデバイスをペアリングおよび削除します。ペアリングされたデバイスは、ペアリングしたユーザーとして動作します。",
      },
    },
  },
  retention: {
    title: "保持ポリシー",
    description:
      "チャット履歴とイベントログを保持する期間を選択します。1日に1回、保持期間を過ぎたものは完全に削除されます。いずれかのセクションを有効にするまで、何も削除されません。",
    "load-failed": "保持ポリシーを読み込めませんでした。",
    saved: "保持ポリシーを保存しました。",
    "save-failed": "保持ポリシーを保存できませんでした: {{error}}",
    expiry: {
      label: "保持期間",
      invalid: "保持期間は1日から100年までの整数で指定してください。",
      units: {
        days: "日",
        weeks: "週間",
        months: "か月",
        years: "年",
      },
      days_one: "{{count}}日",
      days_other: "{{count}}日",
    },
    chats: {
      title: "チャット履歴",
      description:
        "スレッド、APIセッションのチャット、ユーザーがクリアまたは削除したチャット、埋め込みウィジェットのチャットを含む、すべてのワークスペースチャットに適用されます。",
      enable: "古いチャットを削除する",
      "expiry-hint": "この期間より古いチャットは削除されます。",
      mode: {
        label: "保持方法",
        truncate: "内容を消去（推奨）",
        "truncate-hint":
          "プロンプト、応答、ソース、添付ファイルを消去します。チャットは空の記録として残るため、使用量やメトリクスの集計は変わりません。",
        delete: "削除",
        "delete-hint":
          "以前に内容を消去したチャットも含め、チャットの記録全体を削除します。",
      },
      "memories-note":
        "チャットから保存された思い出は削除されません。思い出は各ユーザーが自分で管理します。",
    },
    "event-logs": {
      title: "イベントログ",
      description:
        "イベントログには、ログイン、ドキュメントのアップロード、設定の変更などの操作が記録されます。",
      enable: "古いイベントログを削除する",
      "expiry-hint": "この期間より古いイベントログは削除されます。",
    },
    confirm: {
      title: "保持ポリシーを保存しますか？",
      "chats-truncate":
        "{{expiry}}より古いチャットは、次回の実行時に内容が消去されます。",
      "chats-delete":
        "{{expiry}}より古いチャットは、次回の実行時に削除されます。",
      "event-logs":
        "{{expiry}}より古いイベントログは、次回の実行時に削除されます。",
      irreversible: "この操作は元に戻せません。",
      counting: "次回の実行で削除される件数を集計しています...",
      "count-failed": "次回の実行で削除される件数を集計できませんでした。",
      "affected-chats_one": "次回の実行で{{count}}件のチャットが削除されます。",
      "affected-chats_other":
        "次回の実行で{{count}}件のチャットが削除されます。",
      "affected-event-logs_one":
        "次回の実行で{{count}}件のイベントログが削除されます。",
      "affected-event-logs_other":
        "次回の実行で{{count}}件のイベントログが削除されます。",
      cancel: "キャンセル",
      confirm: "ポリシーを保存",
    },
  },
};

export default TRANSLATIONS;
