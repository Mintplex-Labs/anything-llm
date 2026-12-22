// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      getStarted: "Začít",
      welcome: "Vítejte",
    },
    llm: {
      title: "Preferovaný LLM",
      description:
        "AnythingLLM může pracovat s mnoha poskytovateli LLM. Toto bude služba, která bude zpracovávat chatování.",
    },
    userSetup: {
      title: "Nastavení uživatele",
      description: "Nakonfigurujte svá uživatelská nastavení.",
      howManyUsers: "Kolik uživatelů bude používat tuto instanci?",
      justMe: "Jen já",
      myTeam: "Můj tým",
      instancePassword: "Heslo instance",
      setPassword: "Chcete nastavit heslo?",
      passwordReq: "Hesla musí mít alespoň 8 znaků.",
      passwordWarn:
        "Je důležité toto heslo uložit, protože neexistuje způsob obnovení.",
      adminUsername: "Uživatelské jméno správce",
      adminPassword: "Heslo správce",
      adminPasswordReq: "Hesla musí mít alespoň 8 znaků.",
      teamHint:
        "Ve výchozím nastavení budete jediným správcem. Po dokončení onboardingu můžete vytvářet a zvat další uživatele nebo správce. Neztrácejte své heslo, protože pouze správci mohou resetovat hesla.",
    },
    data: {
      title: "Zpracování dat a soukromí",
      description:
        "Jsme odhodláni být transparentní a dávat vám kontrolu nad vašimi osobními údaji.",
      settingsHint:
        "Tato nastavení lze kdykoliv znovu nakonfigurovat v nastavení.",
    },
    survey: {
      title: "Vítejte v AnythingLLM",
      description:
        "Pomozte nám vybudovat AnythingLLM pro vaše potřeby. Volitelné.",
      email: "Jaký je váš e-mail?",
      useCase: "K čemu budete AnythingLLM používat?",
      useCaseWork: "Pro práci",
      useCasePersonal: "Pro osobní použití",
      useCaseOther: "Jiné",
      comment: "Jak jste se o AnythingLLM dozvěděli?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube atd. - Dejte nám vědět, jak jste nás našli!",
      skip: "Přeskočit průzkum",
      thankYou: "Děkujeme za vaši zpětnou vazbu!",
    },
  },
  common: {
    "workspaces-name": "Název pracovního prostoru",
    selection: "Výběr modelu",
    saving: "Ukládání...",
    saved: "Uloženo",
    save: "Uložit změny",
    previous: "Předchozí stránka",
    next: "Další stránka",
    optional: "Volitelné",
    yes: "Ano",
    no: "Ne",
    search: "Hledat",
    username_requirements:
      "Uživatelské jméno musí mít 2–64 znaků, začínat malým písmenem a obsahovat pouze malá písmena, číslice, podtržítka, pomlčky a tečky.",
    on: "Na",
    none: "Žádné",
    stopped: "Zastaveno",
    loading: "Načítání",
    refresh: "Obnovit",
    noResults: "Nebyl nalezen žádný výsledek",
  },
  home: {
    welcome: "Vítejte",
    chooseWorkspace: "Vyberte pracovní prostor pro začátek chatu!",
    notAssigned:
      "V současné době nemáte přiřazen žádný pracovní prostor.\nKontaktujte svého správce o žádost o přístup k pracovnímu prostoru.",
    goToWorkspace: 'Přejít na "{{workspace}}"',
  },
  settings: {
    title: "Nastavení instance",
    invites: "Pozvánky",
    users: "Uživatelé",
    workspaces: "Pracovní prostory",
    "workspace-chats": "Chaty pracovních prostorů",
    customization: "Přizpůsobení",
    interface: "Předvolby rozhraní",
    branding: "Značení a bílé označení",
    chat: "Chat",
    "api-keys": "API pro vývojáře",
    llm: "LLM",
    transcription: "Přepis",
    embedder: "Embedding",
    "text-splitting": "Rozdělení textu a chunkování",
    "voice-speech": "Hlas a řeč",
    "vector-database": "Vektorová databáze",
    embeds: "Vložený chat",
    security: "Zabezpečení",
    "event-logs": "Protokoly událostí",
    privacy: "Soukromí a data",
    "ai-providers": "Poskytovatelé AI",
    "agent-skills": "Dovednosti agenta",
    admin: "Správce",
    tools: "Nástroje",
    "system-prompt-variables": "Proměnné systémové výzvy",
    "experimental-features": "Experimentální funkce",
    contact: "Kontaktovat podporu",
    "browser-extension": "Rozšíření prohlížeče",
    "mobile-app": "AnythingLLM Mobile",
    "community-hub": {
      title: "Centrální místo pro komunitu",
      trending: "Prozkoumejte aktuální trendy",
      "your-account": "Váš účet",
      "import-item": "Importovat položku",
    },
    channels: "Kanály",
    "available-channels": {
      telegram: "Telegram",
    },
    "scheduled-jobs": "Naplánované úlohy",
    "model-router": "Modelový router",
    "image-generation": "Generování obrázků",
    roles: "Role",
    "retention-policy": "Zásady uchovávání",
  },
  login: {
    "multi-user": {
      welcome: "Vítejte v",
      "placeholder-username": "Uživatelské jméno",
      "placeholder-password": "Heslo",
      login: "Přihlásit",
      validating: "Ověřování...",
      "forgot-pass": "Zapomněli jste heslo",
      reset: "Resetovat",
    },
    "sign-in": "Přihlaste se do svého {{appName}} účtu.",
    "password-reset": {
      title: "Reset hesla",
      description: "Níže uveďte potřebné informace pro resetování hesla.",
      "recovery-codes": "Záchranné kódy",
      "back-to-login": "Zpět k přihlášení",
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "Vytvořte agenta",
      editWorkspace: "Upravit pracovní prostor",
      uploadDocument: "Nahrajte dokument",
    },
    greeting: "Jak vám mohu dnes pomoci?",
    greetings: {
      anytime: {
        working_on: "Na čem pracujeme?",
        on_your_mind: "Co máte na mysli?",
        where_to_start: "Kde začneme?",
        ready: "Připraven, až budete vy.",
        think_it_through: "Pojďme to promyslet.",
      },
      morning: {
        good_morning: "Dobré ráno",
        first_today: "Dobré ráno. Čím dnes začneme?",
        fresh_start: "Nový začátek. Kde začneme?",
      },
      afternoon: {
        good_afternoon: "Dobré odpoledne",
        tackling: "Dobré odpoledne. Do čeho se pustíme?",
        next_on_list: "Co je další na seznamu?",
        keep_moving: "Pokračujme dál.",
      },
      evening: {
        good_evening: "Dobrý večer",
        finish_strong: "Dobrý večer. Pojďme to pořádně dotáhnout.",
      },
      night: {
        midnight_oil: "Pracujete dlouho do noci?",
        late_one: "Dlouhý večer? Pojďme to promyslet.",
        still_up: "Ještě vzhůru? Připraven, až budete vy.",
      },
    },
  },
  "new-workspace": {
    title: "Nový pracovní prostor",
    placeholder: "Můj pracovní prostor",
  },
  "workspaces—settings": {
    general: "Obecná nastavení",
    chat: "Nastavení chatu",
    vector: "Vektorová databáze",
    members: "Členové",
    agent: "Konfigurace agenta",
  },
  general: {
    vector: {
      title: "Počet vektorů",
      description: "Celkový počet vektorů ve vaší vektorové databázi.",
    },
    names: {
      description:
        "Tímto se změní pouze zobrazovaný název vašeho pracovního prostoru.",
    },
    message: {
      title: "Navrhované zprávy chatu",
      description:
        "Přizpůsobte zprávy, které budou navrhovány uživatelům vašeho pracovního prostoru.",
      add: "Přidat novou zprávu",
      save: "Uložit zprávy",
      heading: "Vysvětlit mi",
      body: "výhody AnythingLLM",
    },
    delete: {
      title: "Smazat pracovní prostor",
      description:
        "Smažte tento pracovní prostor a všechna jeho data. Toto smaže pracovní prostor pro všechny uživatele.",
      delete: "Smazat pracovní prostor",
      deleting: "Mazání pracovního prostoru...",
      "confirm-start": "Chystáte se smazat celý",
      "confirm-end":
        "pracovní prostor. Toto odstraní všechny vektorové embeddingy ve vaší vektorové databázi.\n\nPůvodní zdrojové soubory zůstanou nedotčeny. Tato akce je nevratná.",
    },
  },
  chat: {
    llm: {
      title: "Poskytovatel LLM pracovního prostoru",
      description:
        "Konkrétní poskytovatel LLM a model, který bude použit pro tento pracovní prostor. Ve výchozím nastavení používá systémového poskytovatele LLM a nastavení.",
      search: "Hledat všechny poskytovatele LLM",
    },
    model: {
      title: "Chatovací model pracovního prostoru",
      description:
        "Konkrétní chatovací model, který bude použit pro tento pracovní prostor. Pokud je prázdné, použije se systémová preference LLM.",
    },
    mode: {
      title: "Režim chatu",
      chat: {
        title: "Chat",
        description:
          "bude poskytovat odpovědi založené na obecných znalostech LLM a kontextu dokumentu, který je k dispozici. Budete muset použít příkaz `@agent` pro použití nástrojů.",
      },
      query: {
        title: "Dotaz",
        description:
          "budou poskytovat odpovědi <b>pouze, pokud je nalezen kontext dokumentu.</b>Budete muset použít příkaz @agent pro použití nástrojů.",
      },
      automatic: {
        description:
          "automaticky použije nástroje, pokud to podporují model a poskytovatel. <br />Pokud není podporováno nativní volání nástrojů, budete muset použít příkaz `@agent` pro použití nástrojů.",
        title: "Zástupce",
      },
    },
    prompt: {
      title: "Systémová výzva",
      description:
        "Výzva, která bude použita v tomto pracovním prostoru. Definujte kontext a pokyny pro AI k vygenerování odpovědi. Měli byste poskytnout pečlivě vytvořenou výzvu, aby AI mohla generovat relevantní a přesnou odpověď.",
      history: {
        title: "Historie systémových výzev",
        clearAll: "Vymazat vše",
        noHistory: "Žádná historie systémových výzev není k dispozici",
        restore: "Obnovit",
        delete: "Smazat",
        publish: "Publikovat do komunitního centra",
        deleteConfirm: "Jste si jisti, že chcete smazat tuto položku historie?",
        clearAllConfirm:
          "Jste si jisti, že chcete vymazat celou historii? Tato akce nelze vrátit zpět.",
        expand: "Rozbalit",
      },
    },
    refusal: {
      title: "Odpověď na odmítnutí v režimu dotazu",
      "desc-start": "V režimu",
      query: "dotazu",
      "desc-end":
        "možná budete chtít vrátit vlastní odpověď na odmítnutí, pokud není nalezen kontext.",
      "tooltip-title": "Proč to vidím?",
      "tooltip-description":
        "Jste v režimu dotazu, který používá pouze informace z vašich dokumentů. Přepněte na režim chatu pro flexibilnější konverzace, nebo klikněte sem a navštivte naši dokumentaci pro další informace o režimech chatu.",
    },
    temperature: {
      title: "Teplota LLM",
      "desc-end":
        "Vyšší číslo znamená kreativnější. U některých modelů to může vést k nesourodým odpovědím při nastavení příliš vysoko.",
      placeholder: "Výchozí hodnota poskytovatele",
    },
    reasoning_effort: {
      title: "Úsilí uvažování",
      default: "Výchozí hodnota poskytovatele",
      cannot_disable: "Tento model nemůže vypnout uvažování.",
      levels: {
        off: "Vypnuto",
        on: "Zapnuto",
        minimal: "Minimální",
        low: "Nízké",
        medium: "Střední",
        high: "Vysoké",
        xhigh: "Velmi vysoké",
        max: "Maximální",
      },
    },
    token_limit_reached:
      "Odpověď dosáhla maximálního limitu tokenů. Zvyšte maximální počet tokenů, které model může generovat, aby bylo možné získat delší odpovědi.",
    no_response: "Model nedokázal odpovědět.",
    agent_session_exited: "Ukončili jste relaci agenta.",
    history_overflow: {
      title: "Správa kontextu",
      description:
        "Co se stane, když se chat už nevejde do kontextového okna modelu.",
      compact: {
        title: "Shrnout starší zprávy (doporučeno)",
        description:
          "Starší zprávy se nahradí shrnutím, stejně jako při použití /compact.",
      },
      prune: {
        title: "Vynechat nejstarší zprávy",
        description: "Nejstarší zprávy se modelu nepředají. Nic se neshrnuje.",
      },
    },
    retention_prompt_removed:
      "Tento prompt byl odstraněn podle zásad uchovávání nastavených vaším správcem.",
    retention_response_removed:
      "Tento chat byl odstraněn podle zásad uchovávání nastavených vaším správcem.",
  },
  "vector-workspace": {
    identifier: "Identifikátor vektorové databáze",
    snippets: {
      title: "Maximum kontextových úryvků",
      description:
        "Toto nastavení řídí maximální množství kontextových úryvků, které budou odeslány do LLM pro každý chat nebo dotaz.",
      recommend: "Doporučeno: 4",
    },
    doc: {
      title: "Práh podobnosti dokumentů",
      description:
        "Minimální skóre podobnosti požadované pro zdroj, aby byl považován za související s chatem. Vyšší číslo znamená, že zdroj musí být více podobný chatu.",
      zero: "Žádné omezení",
      low: "Nízké (skóre podobnosti ≥ .25)",
      medium: "Střední (skóre podobnosti ≥ .50)",
      high: "Vysoké (skóre podobnosti ≥ .75)",
    },
    reset: {
      reset: "Resetovat vektorovou databázi",
      resetting: "Mazání vektorů...",
      confirm:
        "Chystáte se resetovat vektorovou databázi tohoto pracovního prostoru. Toto odstraní všechny vektorové embeddingy, které jsou momentálně vloženy.\n\nPůvodní zdrojové soubory zůstanou nedotčeny. Tato akce je nevratná.",
      error: "Vektorovou databázi pracovního prostoru se nepodařilo resetovat!",
      success: "Vektorová databáze pracovního prostoru byla resetována!",
    },
  },
  agent: {
    "performance-warning":
      "Výkon LLM, které explicitně nepodporují volání nástrojů, je silně závislý na schopnostech a přesnosti modelu. Některé schopnosti mohou být omezené nebo nefunkční.",
    provider: {
      title: "Poskytovatel LLM agenta pracovního prostoru",
      description:
        "Konkrétní poskytovatel LLM a model, který bude použit pro @agenta agenta tohoto pracovního prostoru.",
    },
    mode: {
      chat: {
        title: "Chatovací model agenta pracovního prostoru",
        description:
          "Konkrétní chatovací model, který bude použit pro @agenta agenta tohoto pracovního prostoru.",
      },
      title: "Model agenta pracovního prostoru",
      description:
        "Konkrétní model LLM, který bude použit pro @agenta agenta tohoto pracovního prostoru.",
      wait: "-- čekání na modely --",
    },
    skill: {
      contextSearch: {
        title: "Vyhledávání v kontextu",
        description:
          "Umožněte agentovi prohledávat vložené dokumenty a paměti, aby pomohl zodpovědět dotaz, a ukládat nové paměti, když o to požádáte.",
        skills: {
          "search-documents": {
            title: "Vložené dokumenty",
            description: "Prohledávat dokumenty vložené do pracovního prostoru",
          },
          "search-memories": {
            title: "Paměti",
            description:
              "Prohledávat globální paměti i paměti pracovního prostoru",
          },
          "save-memory": {
            title: "Ukládat paměti",
            description:
              "Uložit paměť pracovního prostoru, když agenta požádáte, aby si něco zapamatoval",
          },
        },
      },
      view: {
        title: "Zobrazit a shrnout dokumenty",
        description:
          "Umožněte agentovi vypsat a shrnout obsah souborů pracovního prostoru, které jsou momentálně vloženy.",
      },
      scrape: {
        title: "Stahovat webové stránky",
        description:
          "Umožněte agentovi navštěvovat a stahovat obsah webových stránek.",
      },
      generate: {
        title: "Generovat grafy",
        description:
          "Umožněte výchozímu agentovi generovat různé typy grafů z dat poskytnutých nebo uvedených v chatu.",
      },
      web: {
        title: "Živé webové vyhledávání a prohlížení",
        description:
          "Umožněte svému agentovi, aby prohledával internet a odpovídal na vaše otázky, propojením se poskytovatelem vyhledávacího servisu (SERP).",
      },
      sql: {
        title: "Připojení k databázi SQL",
        description:
          "Umožněte svému agentovi, aby mohl využívat SQL k zodpovězení vašich otázek, a to prostřednictvím připojení k různým poskytovatelům databází.",
      },
      filesystem: {
        title: "Přístup k souborovému systému",
        description:
          "Umožněte svému zástupci, aby četl, zapisoval, vyhledával a spravoval soubory v určeném adresáři. Podporuje úpravu souborů, navigaci v adresářích a vyhledávání obsahu.",
        learnMore: "Zjistěte více o tom, jak tuto dovednost používat.",
        configuration: "Konfigurace",
        readActions: "Činnosti",
        writeActions: "Akce",
        warning:
          "Přístup k souborovému systému může být nebezpečný, protože může upravovat nebo mazat soubory. Před zapnutím funkce prosím nahlédněte do dokumentace <a>dokumentace</a>.",
        skills: {
          "read-text-file": {
            title: "Otevřít soubor",
            description:
              "Přečtěte obsah souborů (text, kód, PDF, obrázky atd.)",
          },
          "read-multiple-files": {
            title: "Přečtěte více souborů",
            description: "Přečtěte více souborů najednou",
          },
          "list-directory": {
            title: "Seznam adres",
            description: "Zobraz seznam souborů a adresářů v daném adresáři.",
          },
          "search-files": {
            title: "Hledat soubory",
            description: "Vyhledejte soubory podle názvu nebo obsahu",
          },
          "get-file-info": {
            title: "Získejte informace o souboru",
            description: "Získejte podrobné metadatumy o souborech.",
          },
          "edit-file": {
            title: "Upravit soubor",
            description:
              "Proveďte úpravy v textových souborech na základě řádků.",
          },
          "create-directory": {
            title: "Vytvořit adresář",
            description: "Vytvořte nové adresáře",
          },
          "move-file": {
            title: "Přejmenovat/přesunout soubor",
            description: "Přesun nebo přejmenování souborů a adresářů",
          },
          "copy-file": {
            title: "Zkopírovat soubor",
            description: "Zkopírujte soubory a adresáře",
          },
          "write-text-file": {
            title: "Vytvořte soubor s textem",
            description:
              "Vytvořte nové textové soubory nebo přepsáním existujících textových souborů.",
          },
        },
      },
      createFiles: {
        title: "Vytváření dokumentů",
        description:
          "Umožněte svému zástupci vytvářet soubory ve formátech jako PowerPoint prezentace, tabulky v Excelu, dokumenty ve formátu Word a soubory ve formátu PDF. Soubory lze stahovat přímo z chatu.",
        configuration: "Dostupné typy dokumentů",
        skills: {
          "create-text-file": {
            title: "Soubory v textovém formátu",
            description:
              "Vytvořte textové soubory s libovolným obsahem a příponou (např. .txt, .md, .json, .csv atd.)",
          },
          "create-pptx": {
            title: "Prezentace v PowerPointu",
            description:
              "Vytvořte nové prezentace v programu PowerPoint, včetně slidů, nadpisů a odrážek.",
          },
          "create-pdf": {
            title: "Dokumenty ve formátu PDF",
            description:
              "Vytvořte PDF dokumenty z Markdownu nebo jednoduchého textu s základním formátováním.",
          },
          "create-xlsx": {
            title: "Tabulky v programu Excel",
            description:
              "Vytvořte tabulkové dokumenty v programu Excel, které budou obsahovat listy a stylování.",
          },
          "create-docx": {
            title: "Dokumenty ve formátu Word",
            description:
              "Vytvořte dokumenty ve formátu Word s základním formátováním a stylováním.",
          },
        },
      },
      gmail: {
        title: "Připojení k GMail",
        description:
          "Umožněte svému agentovi, aby interagoval s Gmail – vyhledával e-maily, četl konverzace, vytvářel návrhy, posílal e-maily a spravoval vaši schránku. <a>Prostudujte dokumentaci</a>.",
        multiUserWarning:
          "Integrace s Gmailem není dostupná v režimu pro více uživatelů z bezpečnostních důvodů. Pro použití této funkce, prosím, deaktivujte režim pro více uživatelů.",
        configuration: "Konfigurace Gmailu",
        deploymentId: "ID nasazení",
        deploymentIdHelp:
          "Identifikátor nasazení z vaší webové aplikace Google Apps Script",
        apiKey: "Klíč API",
        apiKeyHelp:
          "Klíč API, který jste nakonfigurovali ve vaší instalaci Google Apps Script",
        configurationRequired:
          "Prosím, nakonfigurujte ID nasazení a klíč API, abyste aktivovali funkce pro Gmail.",
        configured: "Nastaveno",
        searchSkills: "Dovednosti pro vyhledávání...",
        noSkillsFound: "Žádný z nabízených profilů neodpovídá vašim kritériím.",
        categories: {
          search: {
            title: "Vyhledávání a čtení e-mailů",
            description: "Vyhledejte a čtěte e-maily z vaší schránky Gmail.",
          },
          drafts: {
            title: "Návrhy e-mailů",
            description: "Vytvářejte, upravujte a spravujte návrhy e-mailů.",
          },
          send: {
            title: "Odesílejte a odpovídejte na e-maily",
            description:
              "Odesílejte e-maily a okamžitě odpovídejte na diskuse.",
          },
          threads: {
            title: "Spravujte emailové vlákna",
            description:
              "Spravujte e-mailové vlákna – označte jako přečtené/ne přečtené, archivujte, vyhoďte",
          },
          account: {
            title: "Statistiky integrace",
            description:
              "Zobrazte statistiky poštovní schránky a informace o účtu.",
          },
        },
        skills: {
          search: {
            title: "Hledat e-maily",
            description: "Hledejte e-maily pomocí syntaxe dotazů v Gmailu",
          },
          readThread: {
            title: "Přečtěte si vlákno",
            description: "Přečtěte si kompletní řetězec e-mailů podle ID.",
          },
          createDraft: {
            title: "Vytvořit návrh",
            description: "Vytvořte nový návrh e-mailu",
          },
          createDraftReply: {
            title: "Vytvořit návrh odpovědi",
            description: "Vytvořte návrh odpovědi na existující téma.",
          },
          updateDraft: {
            title: "Aktualizovaná verze návrhu",
            description: "Aktualizujte existující návrh e-mailu",
          },
          getDraft: {
            title: "Získej návrh",
            description: "Získejte konkrétní verzi dokumentu podle jejího ID.",
          },
          listDrafts: {
            title: "Návrhy (seznam)",
            description: "Vypište všechny návrhy e-mailů.",
          },
          deleteDraft: {
            title: "Smazat návrh",
            description: "Smazat návrh e-mailu",
          },
          sendDraft: {
            title: "Odešlete návrh",
            description: "Odešlete existující návrh e-mailu",
          },
          sendEmail: {
            title: "Odeslat e-mail",
            description: "Odešlete e-mail co nejrychleji.",
          },
          replyToThread: {
            title: "Odpovědět na vlákno",
            description: "Odpovězte na e-mailovou diskuzi co nejdříve.",
          },
          markRead: {
            title: "Mark Read",
            description: "Označit vlákno jako přečtené",
          },
          markUnread: {
            title: "Označit jako nepročtené",
            description: "Označte vlákno jako nepročtené.",
          },
          moveToTrash: {
            title: "Přesun do koše",
            description: "Přesuňte vlákno do koše",
          },
          moveToArchive: {
            title: "Archiv",
            description: "Uložte vlákno do archivu",
          },
          moveToInbox: {
            title: "Přesun do schránky",
            description: "Přesuňte vlákno do schránky (účetní knihy)",
          },
          getMailboxStats: {
            title: "Statistiky poštovní schránky",
            description:
              "Získejte informace o počtu nečtených e-mailů a statistiky poštovní schránky.",
          },
          getInbox: {
            title: "Otevřít schránku",
            description:
              "Jednoduchý způsob, jak získat e-maily z vaší schránky Gmail.",
          },
        },
      },
      outlook: {
        title: "Připojení k Outlooku",
        description:
          "Umožněte svému agentovi interakci s Microsoft Outlook – vyhledávání e-mailů, čtení vláken, vytváření návrhů, odesílání e-mailů a správu vaší poštovní schránky prostřednictvím Microsoft Graph API. <a>Prostudujte dokumentaci</a>.",
        multiUserWarning:
          "Integrace s Outlookem není dostupná v režimu pro více uživatelů z důvodu bezpečnosti. Pro použití této funkce, prosím, deaktivujte režim pro více uživatelů.",
        configuration: "Konfigurace Outlooku",
        authType: "Typ účtu",
        authTypeHelp:
          "Vyberte, jaké typy účtů Microsoft mohou být ověřovány. Možnost „Všechny účty“ podporuje jak osobní, tak pracovní/školní účty. Možnost „Pouze osobní účty“ omezuje na osobní účty Microsoft. Možnost „Pouze organizace“ omezuje na pracovní/školní účty z konkrétního tenantu Azure AD.",
        authTypeCommon: "Všechny účty (osobní a pracovní/školní)",
        authTypeConsumers: "Pouze osobní účty Microsoft",
        authTypeOrganization: "Účty organizací (vyžaduje ID pronajímatele)",
        clientId: "Identifikátor klienta (ID aplikace)",
        clientIdHelp:
          "Identifikátor aplikace (klienta) z registrace vaší aplikace v Azure AD",
        tenantId: "Identifikátor (pro nájemce)",
        tenantIdHelp:
          "ID adresáře (uživatele) z registrace vaší aplikace v Azure AD. Je nutné pouze pro ověřování v rámci organizace.",
        clientSecret: "Tajný klíč klienta",
        clientSecretHelp:
          "Tajná hodnota klienta z registrace vaší aplikace v Azure AD",
        configurationRequired:
          "Prosím, nakonfigurujte ID klienta a tajný klíč, aby bylo možné využít funkce Outlook.",
        authRequired:
          "Nejprve si uložte své přihlašovací údaje, a poté se ověřte u společnosti Microsoft, abyste dokončili nastavení.",
        authenticateWithMicrosoft: "Ověřte se pomocí Microsoftu",
        authenticated: "Úspěšně jsem se ověřil pomocí Microsoft Outlook.",
        revokeAccess: "Odvolat přístup",
        configured: "Konfigurováno",
        searchSkills: "Dovednosti pro vyhledávání...",
        noSkillsFound: "Žádné výsledky neodpovídají vašemu vyhledávání.",
        categories: {
          search: {
            title: "Vyhledávání a čtení e-mailů",
            description:
              "Vyhledejte a čtěte e-maily ve vaší poštovní schránce Outlook.",
          },
          drafts: {
            title: "Návrhy e-mailů",
            description: "Vytvářejte, upravujte a spravujte návrhy e-mailů.",
          },
          send: {
            title: "Odesílejte e-maily",
            description:
              "Odešlete nové e-maily nebo okamžitě odpovězte na zprávy.",
          },
          account: {
            title: "Statistiky integrace",
            description:
              "Zobrazte statistiky poštovní schránky a informace o účtu.",
          },
        },
        skills: {
          getInbox: {
            title: "Otevřít schránku",
            description: "Získejte nejnovější e-maily z vaší schránky Outlook.",
          },
          search: {
            title: "Vyhledávání v e-mailech",
            description:
              "Hledejte e-maily pomocí syntaxe pro vyhledávání od Microsoftu",
          },
          readThread: {
            title: "Přečtěte si konverzaci",
            description: "Přečtěte si kompletní vedení e-mailové konverzace.",
          },
          createDraft: {
            title: "Vytvořit návrh",
            description:
              "Vytvořte nový návrh e-mailu nebo návrh odpovědi na stávající zprávu.",
          },
          updateDraft: {
            title: "Aktualizovaná verze návrhu",
            description: "Aktualizujte stávající návrh e-mailu",
          },
          listDrafts: {
            title: "Návrhy (seznam)",
            description: "Vypište všechny návrhy e-mailů.",
          },
          deleteDraft: {
            title: "Smazat návrh",
            description: "Smazat návrh e-mailu",
          },
          sendDraft: {
            title: "Ode mne návrh",
            description: "Odešlete existující návrh e-mailu",
          },
          sendEmail: {
            title: "Odešlete e-mail",
            description:
              "Odešlete nový e-mail nebo odpověď na stávající zprávu okamžitě.",
          },
          getMailboxStats: {
            title: "Statistiky poštovní schránky",
            description:
              "Získejte informace o počtu složek a statistiky poštovní schránky.",
          },
        },
      },
      googleCalendar: {
        title: "Připojení k kalendáři Google",
        description:
          "Umožněte svému agentovi interakci s Google Kalendářem – prohlížení kalendářů, získávání událostí, vytváření a aktualizaci událostí a správu potvrzení účasti. <a>Přečtěte si dokumentaci</a>.",
        multiUserWarning:
          "Integrace s Google Kalendářem není dostupná v režimu pro více uživatelů z důvodu bezpečnosti. Pro použití této funkce, prosím, deaktivujte režim pro více uživatelů.",
        configuration: "Konfigurace kalendáře Google",
        deploymentId: "ID nasazení",
        deploymentIdHelp:
          "ID nasazení z vaší webové aplikace Google Apps Script",
        apiKey: "Klíč API",
        apiKeyHelp:
          "Klíč API, který jste nakonfigurovali ve vaší instalaci Google Apps Script",
        configurationRequired:
          "Prosím, nakonfigurujte ID nasazení a API klíč, abyste mohli využívat funkce Google Kalendáře.",
        configured: "Konfigurováno",
        searchSkills: "Dovednosti pro vyhledávání...",
        noSkillsFound: "Žádné výsledky neodpovídají vašemu vyhledávání.",
        categories: {
          calendars: {
            title: "Kalendáře",
            description: "Zobrazte a spravujte své kalendáře Google.",
          },
          readEvents: {
            title: "Seznam událostí",
            description: "Zobrazte a vyhledejte události v kalendáři",
          },
          writeEvents: {
            title: "Vytvořit a aktualizovat události",
            description: "Vytvořte nové akce a upravte stávající.",
          },
          rsvp: {
            title: "Správa odpovědí na pozvánky",
            description: "Spravujte stav své odpovědi pro události",
          },
        },
        skills: {
          listCalendars: {
            title: "Kalendáře v seznamu",
            description:
              "Vypište všechny kalendáře, které vlastníte nebo máte aktivní předplatné.",
          },
          getCalendar: {
            title: "Získejte podrobné informace o kalendáři",
            description: "Získejte podrobné informace o konkrétním kalendáři.",
          },
          getEvent: {
            title: "Získejte informace o události",
            description: "Získejte podrobné informace o konkrétním události",
          },
          getEventsForDay: {
            title: "Získejte události pro daný den",
            description:
              "Získejte všechny události naplánované pro konkrétní den.",
          },
          getEvents: {
            title: "Zobrazit události (rozsah dat)",
            description: "Získejte události v definovaném časovém rozsahu",
          },
          getUpcomingEvents: {
            title: "Zobrazit nadcházející akce",
            description:
              "Najděte události pro dnešek, tento týden nebo tento měsíc pomocí jednoduchých klíčových slov.",
          },
          quickAdd: {
            title: "Rychlé přidání události",
            description:
              "Vytvořte událost z přirozeného jazyka (např. „Schůzka zítra ve 15:00“)",
          },
          createEvent: {
            title: "Vytvořit událost",
            description:
              "Vytvořte nový event s plnou kontrolou nad všemi jeho vlastnostmi.",
          },
          updateEvent: {
            title: "Aktualizace události",
            description: "Aktualizovat existující událost v kalendáři",
          },
          setMyStatus: {
            title: "Nastavit stav potvrzení účasti",
            description: "Přijmout, zamítnout nebo přijmout událost s rezervou",
          },
        },
      },
      scheduledJob: {
        title: "Vytvořte naplánované úlohy",
        description:
          "Umožněte zástupci vytvářet opakující se plánované úkoly přímo z chatu (například „každý pracovní den v 9:00 shrňte obsah mé schránky a zašlete mi e-mail“). Tato funkce je dostupná pouze v režimu pro jednoho uživatele.",
      },
      generateImage: {
        title: "Generovat obrázky",
        description:
          "Nechte, aby agent generoval obrázky z chatu nebo upravoval obrázky přiložené ke konverzaci pomocí vašeho nakonfigurovaného poskytovatele pro generování obrázků.",
        noProvider:
          "Není nastaven žádný poskytovatel generování obrázků, takže tato dovednost selže, když ji agent použije. Nejprve <a>nastavte poskytovatele</a>.",
      },
    },
    mcp: {
      title: "Servery společnosti MCP",
      "loading-from-config": "Načítání serverů MCP z konfiguračního souboru",
      "learn-more": "Zjistěte více o serverech MCP.",
      "no-servers-found": "Nebyl nalezen žádný server pro správu MCP.",
      "tool-warning":
        "Pro optimální výkon zvažte vypnutí nepoužívaných nástrojů, abyste ušetřili zdroje.",
      "stop-server": "Zastavte server MCP",
      "start-server": "Spustit server MCP",
      "delete-server": "Odstranit server MCP",
      "tool-count-warning":
        "Tento server pro správu chatů má povolené nástroje <b>{{count}}, které spotřebovávají kontext v každém chatu. </b> Zvažte vypnutí nepotřebných nástrojů, abyste ušetřili kontext.",
      "startup-command": "Příkaz pro spuštění",
      command: "Příkaz",
      arguments: "Argumenty",
      "not-running-warning":
        "Tento server pro správu MCP není aktivní – buď byl vypnut, nebo se při spuštění vyskytuje chyba.",
      "tool-call-arguments": "Argumenty pro volání nástroje",
      "tools-enabled": "nástroje jsou aktivovány",
    },
    settings: {
      title: "Nastavení dovedností agenta",
      "max-tool-calls": {
        title: "Maximální počet volání nástrojů na jednu odpověď",
        description:
          "Maximální počet nástrojů, které může agent spouštět v řetězci za účelem generování jedné odpovědi. To zabraňuje nekontrolovanému spouštění nástrojů a vytváření nekonečných smyček.",
      },
      "intelligent-skill-selection": {
        title: "Inteligentní výběr dovedností",
        description:
          "Umožněte použití libovolného počtu nástrojů a snížit využití tokenů až o 80 % pro každou dotaz — AnythingLLM automaticky vybírá vhodné dovednosti pro každou žádost.",
        "max-tools": {
          title: "Nástroje Max",
          description:
            "Maximální počet nástrojů, které lze vybrat pro každou dotaz. Doporučujeme nastavit tuto hodnotu na vyšší, pro modely s větším kontextem.",
        },
      },
      "clarifying-questions": {
        title: "Umožněte zástupci, aby kladl upřesňující otázky.",
        "beta-badge": "BETA",
        description:
          "Pokud je tato funkce povolena, agenti mohou přerušit konverzaci a položit stručné upřesňující otázky, pokud je vaše žádost nejasná.",
        "max-per-turn": {
          title: "Maximální počet otázek za kolo",
          description:
            "Kolik otázek pro objasnění může agent položit během jedné dotazní?",
        },
      },
    },
  },
  recorded: {
    title: "Chaty pracovních prostorů",
    description:
      "Toto jsou všechny zaznamenané chaty a zprávy, které odeslali uživatelé, seřazené podle data vytvoření.",
    export: "Exportovat",
    table: {
      id: "ID",
      by: "Odeslal",
      workspace: "Pracovní prostor",
      prompt: "Výzva",
      response: "Odpověď",
      at: "Odesláno v",
    },
  },
  customization: {
    interface: {
      title: "Předvolby rozhraní",
      description: "Nastavte své předvolby rozhraní pro AnythingLLM.",
    },
    branding: {
      title: "Značení a bílé označení",
      description:
        "Bílé označení instance AnythingLLM pomocí vlastního značení.",
      tabs: {
        identity: "Identita",
        colors: "Barvy",
        sidebar: "Boční panel",
        browser: "Webový prohlížeč",
      },
    },
    chat: {
      title: "Chat",
      description: "Nastavte své předvolby chatu pro AnythingLLM.",
      auto_submit: {
        title: "Automatické odeslání hlasového vstupu",
        description: "Automaticky odeslat hlasový vstup po období ticha",
      },
      auto_speak: {
        title: "Automatické čtení odpovědí",
        description: "Automaticky číst odpovědi z AI",
      },
      spellcheck: {
        title: "Povolit kontrolu pravopisu",
        description:
          "Povolit nebo zakázat kontrolu pravopisu v poli vstupu chatu",
      },
    },
    items: {
      theme: {
        title: "Motiv",
        description: "Vyberte preferovaný barevný motiv pro aplikaci.",
      },
      "show-scrollbar": {
        title: "Zobrazit posuvník",
        description: "Povolit nebo zakázat posuvník v okně chatu.",
      },
      "support-email": {
        title: "E-mail podpory",
        description:
          "Nastavte e-mailovou adresu podpory, která má být přístupná uživatelům, když potřebují pomoc.",
      },
      "app-name": {
        title: "Název",
        description:
          "Nastavte název, který je zobrazen na přihlašovací stránce všem uživatelům.",
      },
      "display-language": {
        title: "Zobrazovací jazyk",
        description:
          "Vyberte preferovaný jazyk pro vykreslení rozhraní AnythingLLM - pokud jsou k dispozici překlady.",
      },
      logo: {
        title: "Logo značky",
        description:
          "Nahrajte své vlastní logo k zobrazení na všech stránkách.",
        add: "Přidat vlastní logo",
        recommended: "Doporučená velikost: 800 x 200",
        remove: "Odebrat",
        replace: "Nahradit",
      },
      "browser-appearance": {
        title: "Vzhled prohlížeče",
        description:
          "Přizpůsobte vzhled karty prohlížeče a názvu, když je aplikace otevřena.",
        tab: {
          title: "Název",
          description:
            "Nastavte vlastní název karty, když je aplikace otevřena v prohlížeči.",
        },
        favicon: {
          title: "Favicon",
          description: "Použít vlastní favicon pro kartu prohlížeče.",
        },
      },
      "sidebar-footer": {
        title: "Položky zápatí postranního panelu",
        description:
          "Přizpůsobte položky zápatí zobrazené na spodní části postranního panelu.",
        icon: "Ikona",
        link: "Odkaz",
      },
      "render-html": {
        title: "Vykreslit HTML v chatu",
        description:
          "Vykreslit HTML odpovědi v odpovědích asistenta.\nTo může vést k mnohem vyšší věrnosti kvality odpovědi, ale může také vést k potenciálním bezpečnostním rizikům.",
      },
      "disable-auto-scroll": {
        title: "Vypnout automatické posouvání",
        description:
          "Vypněte automatické posouvání dolů v chatu při přijetí nových zpráv.",
      },
      palette: {
        title: "Paleta barev",
        description: "Vyberte barevnou paletu. Platí pro světlý i tmavý režim.",
        enforced: "Administrátor pro danou instanci nastavil paletu barev.",
        "default-badge": "Výchozí",
      },
      "instance-palettes": {
        title: "Palety barev",
        description:
          "Kliknutím na paletu ji nastavíte jako výchozí pro všechny uživatele v této instanci. Vlastní palety obsahují hlavní barvu, která se použije na pozadí, boční lištu a obsah, a také akcentní barvu pro tlačítka a odkazy.",
        new: "Nová paleta",
        edit: "Upravit paletu",
        delete: "Smazat paletu",
        name: "Název palety",
        "name-required": "Přiřaďte paletě název.",
        colors: {
          main: "Hlavní barva",
          accent: "Barva zvýraznění",
        },
        "preview-note":
          "Změny jsou zobrazeny v aplikaci a jsou uloženy, jakmile kliknete na tlačítko „Hotovo“.",
        done: "Hotovo",
        cancel: "Zrušit",
        enforce: "Vynutit výchozí paletu",
        "enforce-description":
          "Všichni v této instanci používají výchozí paletu a nemohou ji změnit.",
        "save-failed": "Palety barev se nepodařilo uložit: {{error}}",
      },
    },
  },
  api: {
    title: "API klíče",
    description:
      "API klíče umožňují držiteli programově přistupovat a spravovat tuto instanci AnythingLLM.",
    link: "Přečíst dokumentaci API",
    generate: "Generovat nový API klíč",
    empty: "Nebyly nalezeny žádné API klíče",
    actions: "Akce",
    messages: {
      error: "Chyba: {{error}}",
    },
    modal: {
      title: "Vytvořit nový API klíč",
      cancel: "Zrušit",
      close: "Zavřít",
      create: "Vytvořit API klíč",
      helper:
        "Po vytvoření lze API klíč použít pro programový přístup k této instanci AnythingLLM a její správu.",
      name: {
        label: "Název",
        placeholder: "Produkční integrace",
        helper:
          "Volitelné. Použijte přívětivý název, abyste klíč později snadno rozpoznali.",
      },
      editTitle: "Upravit oprávnění klíče API",
      save: "Uložit",
      scope: {
        label: "Oprávnění",
        helper: {
          full: "Může přistupovat ke všemu v této instanci a vše spravovat.",
          chat: "Chatovat s pracovními prostory a ve vláknech, zakládat nová vlákna a číst historii chatu.",
          workspace:
            "Aktualizovat nebo mazat pracovní prostory, jejich vložené dokumenty a vlákna. Pro chatování je potřeba oprávnění „Chat“.",
          documents:
            "Nahrávat, číst a třídit dokumenty ve sdíleném úložišti dokumentů. Klíč omezený na konkrétní pracovní prostory může nahrávat jen do nich.",
          openai:
            "Používat koncové body kompatibilní s OpenAI, včetně Chat completions v pracovních prostorech klíče.",
          embeds: "Spravovat vložené chaty a číst jejich konverzace.",
          mcp: "Vypisovat, spouštět, zastavovat a odebírat servery MCP a zapínat či vypínat jejich nástroje. Přidání nebo úprava serveru vyžaduje „Plný přístup“.",
          users:
            "Spravovat uživatele, pozvánky a členství v pracovních prostorech. Nemůže vytvářet ani měnit administrátory.",
          sso: "Vydávat přihlašovací tokeny, které přihlásí jako libovolného uživatele, včetně administrátorů. Zacházejte s tímto klíčem jako s klíčem s plným přístupem.",
        },
      },
      workspaces: {
        label: "Omezit na konkrétní pracovní prostory",
        placeholder: "Vyberte pracovní prostory",
        empty: "Nebyly nalezeny žádné pracovní prostory",
        helper:
          "Bez omezení platí oprávnění klíče pro všechny pracovní prostory.",
        instanceWide:
          "Tato oprávnění působí na celou instanci a nejsou omezena na vybrané pracovní prostory: {{scopes}}",
      },
    },
    row: {
      copy: "Kopírovat API klíč",
      copied: "Zkopírováno",
      unnamed: "--",
      deleteConfirm:
        "Opravdu chcete deaktivovat tento API klíč?\nPoté už nebude možné jej používat.\n\nTuto akci nelze vrátit zpět.",
      edit: "Upravit oprávnění",
      noScopes: "Žádná oprávnění",
      noWorkspaces: "Žádné pracovní prostory",
    },
    table: {
      name: "Název",
      key: "API klíč",
      by: "Vytvořil",
      created: "Vytvořeno",
      scope: "Oprávnění",
    },
    scopes: {
      full: "Plný přístup",
      chat: "Chat",
      workspace: "Pracovní prostory",
      documents: "Dokumenty",
      openai: "Kompatibilní s OpenAI",
      embeds: "Vložené chaty",
      mcp: "Servery MCP",
      users: "Uživatelé",
      sso: "SSO",
    },
  },
  llm: {
    title: "Preferovaný LLM",
    description:
      "Toto jsou přihlašovací údaje a nastavení pro vašeho preferovaného poskytovatele chatu a embeddingu LLM. Je důležité, aby tyto klíče byly aktuální a správné, jinak AnythingLLM nebude fungovat správně.",
    provider: "Poskytovatel LLM",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Koncový bod služby Azure",
        api_key: "API klíč",
        chat_deployment_name: "Název nasazení chatu",
        chat_model_token_limit: "Limit tokenů chatovacího modelu",
        model_type: "Typ modelu",
        model_type_tooltip:
          "Pokud vaše nasazení používá model uvažování (o1, o1-mini, o3-mini atd.), nastavte to na 'Uvažování'. Jinak se vaše požadavky chatu mohou selhat.",
        default: "Výchozí",
        reasoning: "Uvažování",
        agent_api: "API agenta",
        agent_api_tooltip:
          "API používané pro volání agenta. Ponechte Chat Completions, pokud vaše nasazení nevyžaduje Responses API (např. GPT-6 s nástroji). Ne každý model nebo region podporuje Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
      },
    },
  },
  transcription: {
    title: "Preferovaný model přepisu",
    description:
      "Toto jsou přihlašovací údaje a nastavení pro vašeho preferovaného poskytovatele modelu přepisu. Je důležité, aby tyto klíče byly aktuální a správné, jinak mediální soubory a audio nebudou přepisovány.",
    provider: "Poskytovatel přepisu",
    "warn-start":
      "Použití místního modelu whisper na strojích s omezenou RAM nebo CPU může zastavit AnythingLLM při zpracování mediálních souborů.",
    "warn-recommend": "Doporučujeme alespoň 2GB RAM a nahrávat soubory <10Mb.",
    "warn-end": "Vestavěný model se automaticky stáhne při prvním použití.",
  },
  embedding: {
    title: "Preferovaný embedding",
    "desc-start":
      "Při použití LLM, který nativně nepodporuje engine embeddingu - možná budete muset additionally uvést přihlašovací údaje pro embeddingování textu.",
    "desc-end":
      "Embedding je proces převodu textu na vektory. Tyto přihlašovací údaje jsou nutné k převodu vašich souborů a výzev do formátu, který AnythingLLM může použít ke zpracování.",
    provider: {
      title: "Poskytovatel embeddingu",
    },
  },
  text: {
    title: "Předvolby rozdělení a chunkování textu",
    "desc-start":
      "Někdy můžete chtít změnit výchozí způsob, jakým jsou nové dokumenty děleny a chunkovány před vložením do vaší vektorové databáze.",
    "desc-end":
      "Měli byste toto nastavení měnit pouze tehdy, pokud rozumíte, jak funguje rozdělení textu a jeho vedlejší účinky.",
    size: {
      title: "Velikost chunku textu",
      description:
        "Toto je maximální délka znaků, která může být přítomna v jednom vektoru.",
      recommend: "Maximální délka embeddingového modelu je",
    },
    overlap: {
      title: "Překrytí chunků textu",
      description:
        "Toto je maximální překrytí znaků, ke které dochází během chunkování mezi dvěma sousedními chunky textu.",
    },
  },
  vector: {
    title: "Vektorová databáze",
    description:
      "Toto jsou přihlašovací údaje a nastavení, jak bude vaše instance AnythingLLM fungovat. Je důležité, aby tyto klíče byly aktuální a správné.",
    provider: {
      title: "Poskytovatel vektorové databáze",
      description: "Pro LanceDB není potřeba žádná konfigurace.",
    },
  },
  embeddable: {
    title: "Vložitelné widgety chatu",
    description:
      "Vložitelné widgety chatu jsou veřejně orientovaná rozhraní chatu spojená s jedním pracovním prostorem. Tyto vám umožňují vytvářet pracovní prostory, které pak můžete zveřejnit světu.",
    create: "Vytvořit vložení",
    table: {
      workspace: "Pracovní prostor",
      chats: "Odeslané chaty",
      active: "Aktivní domény",
      created: "Vytvořeno",
    },
  },
  "embed-chats": {
    title: "Historie vložených chatů",
    export: "Exportovat",
    description:
      "Toto jsou všechny zaznamenané chaty a zprávy z jakéhokoli vložení, které jste zveřejnili.",
    table: {
      embed: "Vložení",
      sender: "Odesílatel",
      message: "Zpráva",
      response: "Odpověď",
      at: "Odesláno v",
      feedback: "Zpětná vazba",
    },
  },
  security: {
    title: "Zabezpečení",
    multiuser: {
      title: "Režim více uživatelů",
      description:
        "Nastavte svou instanci pro podporu týmu aktivováním režimu více uživatelů.",
      enable: {
        "is-enable": "Režim více uživatelů je povolen",
        enable: "Povolit režim více uživatelů",
        description:
          "Ve výchozím nastavení budete jediným správcem. Jako správce budete muset vytvářet účty pro všechny nové uživatele nebo správce. Neztrácejte své heslo, protože pouze uživatel typu správce může resetovat hesla.",
        username: "Uživatelské jméno účtu správce",
        password: "Heslo účtu správce",
      },
    },
    password: {
      title: "Ochrana heslem",
      description:
        "Chraňte svou instanci AnythingLLM heslem. Pokud zapomenete, neexistuje způsob obnovení, proto se ujistěte, že heslo uložíte.",
      "password-label": "Heslo instance",
    },
  },
  event: {
    title: "Protokoly událostí",
    description:
      "Zobrazit všechny akce a události probíhající na této instanci pro sledování.",
    clear: "Vymazat protokoly událostí",
    table: {
      type: "Typ události",
      user: "Uživatel",
      occurred: "Nastalo v",
    },
  },
  privacy: {
    title: "Soukromí a zpracování dat",
    description:
      "Toto je vaše konfigurace, jak připojené třetí strany a AnythingLLM zpracovávají vaše data.",
    anonymous: "Anonymní telemetrie je povolena",
  },
  connectors: {
    "search-placeholder": "Hledat datové konektory",
    "no-connectors": "Nebyly nalezeny žádné datové konektory.",
    obsidian: {
      vault_location: "Umístění trezoru",
      vault_description:
        "Vyberte složku trezoru Obsidian pro import všech poznámek a jejich spojení.",
      selected_files: "Nalezeno {{count}} souborů markdown",
      importing: "Importování trezoru...",
      import_vault: "Importovat trezor",
      processing_time:
        "To může chvíli trvat v závislosti na velikosti vašeho trezoru.",
      vault_warning:
        "Aby se předešlo konfliktům, ujistěte se, že váš trezor Obsidian není momentálně otevřen.",
    },
    github: {
      name: "Úložiště GitHub",
      description:
        "Importovat celé veřejné nebo soukromé úložiště GitHub jedním kliknutím.",
      URL: "URL úložiště GitHub",
      URL_explained: "URL úložiště GitHub, které chcete sbírat.",
      token: "Přístupový token GitHub",
      optional: "volitelné",
      token_explained: "Přístupový token pro prevenci omezení rychlosti.",
      token_explained_start: "Bez ",
      token_explained_link1: "Osobního přístupového tokenu",
      token_explained_middle:
        ", API GitHub může omezit počet souborů, které lze sbírat kvůli limitům rychlosti. Můžete ",
      token_explained_link2: "vytvořit dočasný přístupový token",
      token_explained_end: " k vyhnutí se tomuto problému.",
      ignores: "Ignorované soubory",
      git_ignore:
        "Seznam ve formátu .gitignore k ignorování specifických souborů během sbírání. Stiskněte Enter po každé položce, kterou chcete uložit.",
      task_explained:
        "Po dokončení budou všechny soubory k dispozici pro vložení do pracovních prostorů ve výběru dokumentů.",
      branch: "Větev, ze které chcete sbírat soubory",
      branch_loading: "-- načítání dostupných větví --",
      branch_explained: "Větev, ze které chcete sbírat soubory.",
      token_information:
        "Bez vyplnění <b>Přístupového tokenu GitHub</b> bude tento datový konektor schopen sbírat pouze <b>nejvyšší úrovňové</b> soubory úložiště kvůli omezením veřejného API GitHub.",
      token_personal:
        "Získejte bezplatný osobní přístupový token s účtem GitHub zde.",
    },
    gitlab: {
      name: "Úložiště GitLab",
      description:
        "Importovat celé veřejné nebo soukromé úložiště GitLab jedním kliknutím.",
      URL: "URL úložiště GitLab",
      URL_explained: "URL úložiště GitLab, které chcete sbírat.",
      token: "Přístupový token GitLab",
      optional: "volitelné",
      token_description: "Vyberte další entity k načtení z API GitLab.",
      token_explained_start: "Bez ",
      token_explained_link1: "Osobního přístupového tokenu",
      token_explained_middle:
        ", API GitLab může omezit počet souborů, které lze sbírat kvůli limitům rychlosti. Můžete ",
      token_explained_link2: "vytvořit dočasný přístupový token",
      token_explained_end: " k vyhnutí se tomuto problému.",
      fetch_issues: "Načíst problémy jako dokumenty",
      ignores: "Ignorované soubory",
      git_ignore:
        "Seznam ve formátu .gitignore k ignorování specifických souborů během sbírání. Stiskněte Enter po každé položce, kterou chcete uložit.",
      task_explained:
        "Po dokončení budou všechny soubory k dispozici pro vložení do pracovních prostorů ve výběru dokumentů.",
      branch: "Větev, ze které chcete sbírat soubory",
      branch_loading: "-- načítání dostupných větví --",
      branch_explained: "Větev, ze které chcete sbírat soubory.",
      token_information:
        "Bez vyplnění <b>Přístupového tokenu GitLab</b> bude tento datový konektor schopen sbírat pouze <b>nejvyšší úrovňové</b> soubory úložiště kvůli omezením veřejného API GitLab.",
      token_personal:
        "Získejte bezplatný osobní přístupový token s účtem GitLab zde.",
    },
    youtube: {
      name: "Přepis YouTube",
      description: "Importovat přepis celého videa YouTube z odkazu.",
      URL: "URL videa YouTube",
      URL_explained_start:
        "Zadejte URL jakéhokoli videa YouTube pro stažení jeho přepisu. Video musí mít ",
      URL_explained_link: "uzavřené titulky",
      URL_explained_end: " k dispozici.",
      task_explained:
        "Po dokončení bude přepis k dispozici pro vložení do pracovních prostorů ve výběru dokumentů.",
    },
    "website-depth": {
      name: "Hromadný stahovač odkazů",
      description:
        "Stáhnout webovou stránku a její pododkazy až do určité hloubky.",
      URL: "URL webové stránky",
      URL_explained: "URL webové stránky, kterou chcete stáhnout.",
      depth: "Hloubka stahování",
      depth_explained:
        "Toto je počet pododkazů, které má pracovník následovat z původní URL.",
      max_pages: "Maximum stránek",
      max_pages_explained: "Maximální počet odkazů ke stažení.",
      task_explained:
        "Po dokončení bude veškerý stažený obsah k dispozici pro vložení do pracovních prostorů ve výběru dokumentů.",
    },
    confluence: {
      name: "Confluence",
      description: "Importovat celou stránku Confluence jedním kliknutím.",
      deployment_type: "Typ nasazení Confluence",
      deployment_type_explained:
        "Určete, zda je vaše instance Conference hostována na cloudu Atlassian nebo sama hostovaná.",
      base_url: "Základní URL Confluence",
      base_url_explained: "Toto je základní URL vašeho prostoru Confluence.",
      space_key: "Klíč prostoru Confluence",
      space_key_explained:
        "Toto je klíč prostoru vaší instance Confluence, který bude použit. Obvykle začíná s ~",
      username: "Uživatelské jméno Confluence",
      username_explained: "Vaše uživatelské jméno Confluence",
      auth_type: "Typ ověření Confluence",
      auth_type_explained:
        "Vyberte typ ověření, který chcete použít pro přístup ke svým stránkám Confluence.",
      auth_type_username: "Uživatelské jméno a přístupový token",
      auth_type_personal: "Osobní přístupový token",
      token: "Přístupový token Confluence",
      token_explained_start:
        "Musíte poskytnout přístupový token pro ověření. Můžete vygenerovat přístupový token",
      token_explained_link: "zde",
      token_desc: "Přístupový token pro ověření",
      pat_token: "Osobní přístupový token Confluence",
      pat_token_explained: "Váš osobní přístupový token Confluence.",
      bypass_ssl: "Obejití ověření certifikátu SSL",
      bypass_ssl_explained:
        "Povolte tuto možnost k obejití ověření certifikátu SSL pro samo-hostované instance Confluence s vlastnoručně podepsaným certifikátem",
      task_explained:
        "Po dokončení bude obsah stránky k dispozici pro vložení do pracovních prostorů ve výběru dokumentů.",
    },
    manage: {
      documents: "Dokumenty",
      "data-connectors": "Datové konektory",
    },
    directory: {
      "my-documents": "Mé dokumenty",
      "new-folder": "Nová složka",
      "search-document": "Hledat dokument",
      "no-documents": "Žádné dokumenty",
      "move-workspace": "Přesunout do pracovního prostoru",
      "delete-confirmation":
        "Jste si jisti, že chcete smazat tyto soubory a složky?\nToto odstraní soubory ze systému a automaticky je odstraní ze všech existujících pracovních prostorů.\nTato akce je nevratná.",
      "removing-message":
        "Odstraňování {{count}} dokumentů a {{folderCount}} složek. Prosím čekejte.",
      "move-success": "Úspěšně přesunuto {{count}} dokumentů.",
      no_docs: "Žádné dokumenty",
      select_all: "Vybrat vše",
      deselect_all: "Zrušit výběr všeho",
      remove_selected: "Odebrat vybrané",
      save_embed: "Uložit a vložit",
      "total-documents_one": "{{count}} dokument",
      "total-documents_other": "{{count}} dokumenty",
      "search-results_one": "{{count}} výsledek",
      "search-results_other": "{{count}} výsledky",
      "in-workspace": "V pracovním prostředí",
      "upload-files": "Nahrajte soubory",
      "add-link": "Přidat odkaz",
      "selected-count_one": "{{count}} vybráno",
      "selected-count_other": "{{count}} vybráno",
      "move-to-folder": "Přesunout do složky",
      "ready-to-embed_one": "Soubor {{count}} je připraven k vložení.",
      "ready-to-embed_other": "Soubory {{count}} jsou připraveny k vložení.",
      "add-to-queue": "Přidat do fronty",
      staged: "Připraven k vložení",
      pinned: "Označeno",
      watching: "Sledování",
      pin: "Uložení do pracovního prostoru",
      unpin: "Odstranit z pracovního prostoru",
      watch: "Sledujte změny",
      unwatch: "Přestaňte sledovat změny.",
      "remove-from-workspace": "Odstraňte z pracovní plochy",
    },
    upload: {
      "processor-offline": "Procesor dokumentů nedostupný",
      "processor-offline-desc":
        "Nemůžeme nahrát vaše soubory právě teď, protože procesor dokumentů je offline. Zkuste to prosím později.",
      "click-upload": "Klikněte pro nahrání nebo přetažení a upuštění",
      "file-types":
        "podporuje textové soubory, csv, tabulky, zvukové soubory a další!",
      "or-submit-link": "nebo odeslat odkaz",
      "placeholder-link": "https://example.com",
      fetching: "Načítání...",
      "fetch-website": "Stáhnout webovou stránku",
      "privacy-notice":
        "Tyto soubory budou nahrány na procesor dokumentů běžící na této instanci AnythingLLM. Tyto soubory nejsou odesílány nebo sdíleny s třetí stranou.",
    },
    pinning: {
      what_pinning: "Co je připínání dokumentů?",
      pin_explained_block1:
        "Když <b>připnete</b> dokument v AnythingLLM, vložíme celý obsah dokumentu do vašeho okna výzvy, aby ho LLM plně pochopil.",
      pin_explained_block2:
        "To funguje nejlépe s <b>modely s velkým kontextem</b> nebo malými soubory, které jsou kritické pro jejich znalostní základ.",
      pin_explained_block3:
        "Pokud nedostáváte odpovědi, které si přejete od AnythingLLM ve výchozím nastavení, pak připínání je skvělý způsob získání kvalitnějších odpovědí jedním kliknutím.",
      accept: "OK, rozumím",
    },
    watching: {
      what_watching: "Co dělá sledování dokumentu?",
      watch_explained_block1:
        "Když <b>sledujete</b> dokument v AnythingLLM, <i>automaticky</i> synchronizujeme obsah dokumentu z jeho původního zdroje v pravidelných intervalech. Tím se automaticky aktualizuje obsah v každém pracovním prostoru, kde je tento soubor spravován.",
      watch_explained_block2:
        "Tato funkce v současné době podporuje onlineový obsah a nebude k dispozici pro ručně nahrané dokumenty.",
      watch_explained_block3_start:
        "Můžete spravovat, které dokumenty jsou sledovány z ",
      watch_explained_block3_link: "Správce souborů",
      watch_explained_block3_end: " zobrazení správce.",
      accept: "OK, rozumím",
    },
    gitea: {
      name: "Repozitář Gitea",
      description:
        "Importujte celý veřejný nebo soukromý repozitář z jakékoliv instance Gitea jediným kliknutím.",
      URL: "URL repozitáře Gitea",
      URL_explained:
        "URL repozitáře, který chcete stáhnout na vaši instanci Gitea – podporovány jsou i vlastní instalace.",
      token: "Token pro přístup do Gitea",
      optional: "volitelné",
      token_explained:
        "Pro získání přístupu k soukromým repozitářům nebo repozitářům na serverech, které vyžadují ověření, je nutný token přístupu.",
      token_explained_start: "Bez",
      token_explained_link1: "Token pro přístup",
      token_explained_end:
        "Možné jsou pouze repozitáře, které vaše instance Gitea zpřístupňuje veřejně.",
      ignores: "Soubor je ignorován",
      git_ignore:
        "Vytvořte soubor ve formátu `.gitignore` pro ignorování specifických souborů během sběru. Po každém prvku, který chcete uložit, stiskněte klávesu Enter.",
      task_explained:
        "Jakmile budou všechny soubory dokončeny, budou k dispozici pro vložení do pracovních prostorů prostřednictvím nástroje pro výběr dokumentů.",
      branch: "Od větve, ze které chcete stáhnout soubory.",
      branch_loading: "– načítání dostupných větví –",
      branch_explained: "Oddělení, ze kterého chcete stahovat soubory.",
      token_information:
        "Bez vyplnění <b>Token pro přístup do Gitea</b>, tento datový konektor bude schopen získávat pouze soubory z repozitářů, které jsou <b>dostupné veřejně</b> ve vaší instanci Gitea.",
    },
  },
  chat_window: {
    preset_compact_description:
      "Shrňte tento chat a uvolněte jeho kontextové okno",
    compaction: {
      compact_chat: "Shrnout chat a uvolnit místo",
      summarized: "Chat byl shrnut",
      tokens: "~{{tokens}} tokenů",
      summarizing: "Chat se shrnuje...",
      summarizing_step: "Chat se shrnuje ({{step}} z {{steps}})...",
      title: "Shrnutí chatu",
      description:
        "Zprávy nad tímto bodem jsou stále zobrazeny, ale model místo nich dostává toto shrnutí.",
      chats_summarized: "Shrnuté zprávy",
      tokens_saved: "Ušetřené tokeny",
      before: "Před",
      after: "Po",
      stopped: "Shrnování bylo zastaveno. Váš chat nebyl změněn.",
      failed: "Chat se nepodařilo shrnout.",
    },
    loading_chat_history: "Načítání historie chatu...",
    loading_chat_recalling: "Obnovuji náš rozhovor...",
    loading_chat_remembering: "Vzpomínám, o čem jsme mluvili...",
    attachments_processing: "Přílohy se zpracovávají. Prosím čekejte...",
    send_message: "Odeslat zprávu",
    attach_file: "Přiložit soubor k tomuto chatu",
    text_size: "Změnit velikost textu.",
    microphone: "Mluvit svou výzvu.",
    send: "Odeslat zprávu výzvy do pracovního prostoru",
    tts_speak_message: "TTS Číst zprávu",
    copy: "Kopírovat",
    regenerate: "Regenerovat",
    regenerate_response: "Regenerovat odpověď",
    good_response: "Dobrá odpověď",
    more_actions: "Další akce",
    fork: "Rozdělit",
    delete: "Smazat",
    cancel: "Zrušit",
    edit_prompt: "Upravit výzvu",
    edit_response: "Upravit odpověď",
    preset_reset_description: "Vymazat historii chatu a začít nový chat",
    add_new_preset: " Přidat novou předvolbu",
    command: "Příkaz",
    your_command: "váš-příkaz",
    placeholder_prompt: "Toto je obsah, který bude vložen před vaší výzvou.",
    description: "Popis",
    placeholder_description: "Odpovídá básní o LLM.",
    save: "Uložit",
    small: "Malé",
    normal: "Normální",
    large: "Velké",
    workspace_llm_manager: {
      search: "Hledat poskytovatele LLM",
      loading_workspace_settings: "Načítání nastavení pracovního prostoru...",
      available_models: "Dostupné modely pro {{provider}}",
      available_models_description:
        "Vyberte model k použití pro tento pracovní prostor.",
      save: "Použít tento model",
      saving: "Nastavování modelu jako výchozího pro pracovní prostor...",
      missing_credentials: "Tomuto poskytovateli chybí přihlašovací údaje!",
      missing_credentials_description:
        "Klikněte pro nastavení přihlašovacích údajů",
    },
    submit: "Odeslat",
    edit_info_user:
      "„Odeslat“ znovu vygeneruje odpověď od AI. „Uložit“ aktualizuje pouze vaši zprávu.",
    edit_info_assistant: "Vaše změny budou uloženy přímo v tomto odpovědi.",
    see_less: "Zobrazit méně",
    see_more: "Více",
    tools: "Nářadí",
    text_size_label: "Velikost písma",
    select_model: "Vyberte model",
    sources: "Zdroje",
    document: "Dokument",
    similarity_match: "zápas",
    source_count_one: "{{count}} – odkaz",
    source_count_other: "{{count}} – odkazy",
    add_new: "Přidat nové",
    edit: "Upravit",
    publish: "Publikovat",
    stop_generating: "Zastavte generování odpovědi",
    slash_commands: "Příkazy v řádku",
    agent_skills: "Dovednosti agenta",
    manage_agent_skills: "Řízení dovedností agentů",
    agent_skills_disabled_in_session:
      "Není možné upravovat dovednosti během aktivního sezení s agentem. Nejprve použijte příkaz `/exit` pro ukončení sezení.",
    start_agent_session: "Spustit relaci s agentem",
    use_agent_session_to_use_tools:
      "Můžete využít nástroje v chatu spuštěním sezení s agentem pomocí příkazu '@agent' na začátku vašeho vstupu.",
    agent_invocation: {
      model_wants_to_call: "Model chce zavolat",
      approve: "Schválit",
      reject: "Zamítnout",
      always_allow: "Vždy dbejte na to, aby {{skillName}}",
      tool_call_was_approved: "Žádost o použití nástroje byla schválena.",
      tool_call_was_rejected: "Žádost o použití nástroje byla zamítnuta.",
      clarifying_skip: "Nechte, aby agent rozhodl",
      clarifying_submit: "Odeslat",
      clarifying_skipped: "Necháte rozhodnutí na zástupci.",
      clarifying_timeout: "Odpověď nebyla doručena včas.",
      clarifying_pagination: "{{current}} společnosti {{total}}",
      clarifying_prev_aria: "Předchozí otázka",
      clarifying_next_aria: "Následující otázka",
      clarifying_close_aria: "Zavřít a přeskočit",
      clarifying_other: "Ostatní",
      clarifying_other_placeholder: "Zadejte své odpovědi",
      batch_progress: "{{answered}} z {{total}} odpověděl",
      batch_skip_this: "Přeskočit",
      batch_submit_all: "Zašlete vše",
      batch_next: "Další",
      answer_skipped: "[uživatel přeskočil]",
      email: {
        send_title: "Odeslat e-mail",
        reply_title: "Odeslat odpověď",
        draft_title: "Vytvořit koncept",
        draft_reply_title: "Vytvořit koncept odpovědi",
        update_draft_title: "Aktualizovat koncept",
        send_draft_title: "Odeslat koncept",
        via_provider: "přes {{provider}}",
        to: "Komu:",
        subject: "Předmět:",
        add_recipient: "Přidat příjemce",
        remove_recipient: "Odebrat {{email}}",
        edit: "Upravit",
        done: "Hotovo",
        deny: "Zamítnout",
        sent_to: "Komu: {{recipients}}",
        sent: "Odesláno",
        saved_to: "Koncept uložen · Komu: {{recipients}}",
        saved: "Koncept uložen",
        attachment_one: "Přílohy: {{count}}",
        attachment_other: "Přílohy: {{count}}",
        not_sent_denied: "Neodesláno · agentovi bylo řečeno, aby přestal",
        not_sent_timeout: "Neodesláno · žádná odpověď včas",
        not_saved_denied: "Neuloženo · agentovi bylo řečeno, aby přestal",
        not_saved_timeout: "Neuloženo · žádná odpověď včas",
        show_preview: "Zobrazit e-mail",
        hide_preview: "Skrýt e-mail",
      },
    },
    custom_skills: "Vlastní dovednosti",
    agent_flows: "Toky agentů",
    no_tools_found: "Nebyla nalezena žádná odpovídající nářadí.",
    loading_mcp_servers: "Načítají se servery pro MCP...",
    app_integrations: "Integrace aplikací",
    sub_skills: "Specifické dovednosti",
    memories: {
      title: "Paměti",
      empty:
        "Zatím žádné vzpomínky. Požádejte agenta, aby si něco zapamatoval, nebo",
      empty_cta: "vytvořte nový paměťový záznam",
      tab_workspace: "Pracovní prostor",
      tab_global: "Globální",
      auto_extraction: {
        label: "Automatické vzpomínky",
        description:
          "Nechte, aby vám váš asistent automaticky vytvářel vzpomínky na pozadí.",
      },
      menu: {
        edit: "Upravit",
        delete: "Smazat",
        move_to_global: "Přechod na globální úroveň",
        move_to_workspace: "Přesun do pracovního prostředí",
      },
      modal: {
        create_title: "Vytvořte vzpomínku",
        edit_title: "Upravit paměť",
        create_description:
          "Paměti by měly být jednoznačné a stručné. Například: „Uživatel preferuje Python před JavaScriptem“",
        edit_description: "Aktualizujte obsah této paměti.",
        label: "Paměť",
        placeholder:
          "např. Jméno uživatele je Joe, uživatel pracuje na AnythingLLM, atd.",
        create: "Vytvořit",
        save: "Uložit",
        cancel: "Zrušit",
      },
    },
    stt_unsupported: "Přístup k mikrofonu není v tomto prohlížeči podporován.",
    stt_mic_denied:
      "Není možné přístup k mikrofonu. Prosím, udělejte potřebná oprávnění a zkuste to znovu.",
    stt_transcription_failed: "Přepis selhal: {{error}}",
    export: "Exportujte konverzaci jako…",
    exporting: "Exportování...",
    preset_img_description: "Vytvořit obrázek na základě textového pokynu",
    generating_response: "Generování odpovědi",
    response_failed: "Nebyl možné odpovědět na zprávu.",
    response_failed_reason: "Důvod: {{reason}}",
    thought_in_progress: "Systém přemýšlí…",
    thoughts: "Myšlenky",
    leave_generating: {
      title: "Zastavte generování odpovědi?",
      description:
        "Chystáte se tuto konverzaci ukončit. To způsobí zastavení generování odpovědí modelem a není možné ji obnovit.",
      cancel: "Zrušit",
      confirm: "Pokračujte",
    },
    context_window: {
      title: "Kontextové okno",
      usage: "{{used}} / {{window}} tokenů",
      estimates: "Počty tokenů jsou odhady.",
      parts: {
        system: "Systémová výzva",
        tools: "Definice nástrojů",
        chat: "Zprávy v chatu",
        files: "Soubory a dokumenty",
        other: "Ostatní (výsledky nástrojů a vyhledávání, vzpomínky)",
      },
      attached_files: "Přiložené soubory ({{count}})",
      tokens: "{{tokens}} tokenů",
      no_files: "Žádné přiložené soubory",
    },
  },
  profile_settings: {
    edit_account: "Upravit účet",
    profile_picture: "Profilový obrázek",
    remove_profile_picture: "Odebrat profilový obrázek",
    username: "Uživatelské jméno",
    new_password: "Nové heslo",
    password_description: "Heslo musí mít délku alespoň 8 znaků",
    cancel: "Zrušit",
    update_account: "Aktualizovat účet",
    theme: "Preferovaný motiv",
    language: "Preferovaný jazyk",
    failed_upload: "Nepodařilo se nahrát profilový obrázek: {{error}}",
    upload_success: "Profilový obrázek nahrán.",
    failed_remove: "Nepodařilo se odebrat profilový obrázek: {{error}}",
    profile_updated: "Profil aktualizován.",
    failed_update_user: "Nepodařilo se aktualizovat uživatele: {{error}}",
    account: "Účet",
    support: "Podpora",
    signout: "Odhlásit",
  },
  "keyboard-shortcuts": {
    title: "Klávesové zkratky",
    shortcuts: {
      settings: "Otevřít nastavení",
      workspaceSettings: "Otevřít nastavení aktuálního pracovního prostoru",
      home: "Přejít domů",
      workspaces: "Spravovat pracovní prostory",
      apiKeys: "Nastavení API klíčů",
      llmPreferences: "Preference LLM",
      chatSettings: "Nastavení chatu",
      help: "Zobrazit nápovědu klávesových zkratek",
      showLLMSelector: "Zobrazit výběr LLM pracovního prostoru",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "Úspěch!",
        success_description:
          "Vaše systémová výzva byla publikována do komunitního centra!",
        success_thank_you: "Děkujeme za sdílení s komunitou!",
        view_on_hub: "Zobrazit v komunitním centru",
        modal_title: "Publikovat systémovou výzvu",
        name_label: "Název",
        name_description: "Toto je zobrazovaný název vaší systémové výzvy.",
        name_placeholder: "Moje systémová výzva",
        description_label: "Popis",
        description_description:
          "Toto je popis vaší systémové výzvy. Použijte k popisu účelu vaší systémové výzvy.",
        tags_label: "Štítky",
        tags_description:
          "Štítky slouží k označení vaší systémové výzvy pro snadnější vyhledávání. Můžete přidat více štítků. Max 5 štítků. Max 20 znaků na štítek.",
        tags_placeholder: "Zadejte a stiskněte Enter pro přidání štítků",
        visibility_label: "Viditelnost",
        public_description: "Veřejné systémové výzvy jsou viditelné všem.",
        private_description:
          "Soukromé systémové výzvy jsou viditelné pouze vám.",
        publish_button: "Publikovat do komunitního centra",
        submitting: "Publikování...",
        prompt_label: "Výzva",
        prompt_description:
          "Toto je skutečná systémová výzva, která bude použita k vedení LLM.",
        prompt_placeholder: "Zadejte svou systémovou výzvu zde...",
      },
      agent_flow: {
        success_title: "Úspěch!",
        success_description:
          "Váš tok agenta byl publikován do komunitního centra!",
        success_thank_you: "Děkujeme za sdílení s komunitou!",
        view_on_hub: "Zobrazit v komunitním centru",
        modal_title: "Publikovat tok agenta",
        name_label: "Název",
        name_description: "Toto je zobrazovaný název vašeho toku agenta.",
        name_placeholder: "Můj tok agenta",
        description_label: "Popis",
        description_description:
          "Toto je popis vašeho toku agenta. Použijte k popisu účelu vašeho toku agenta.",
        tags_label: "Štítky",
        tags_description:
          "Štítky slouží k označení vašeho toku agenta pro snadnější vyhledávání. Můžete přidat více štítků. Max 5 štítků. Max 20 znaků na štítek.",
        tags_placeholder: "Zadejte a stiskněte Enter pro přidání štítků",
        visibility_label: "Viditelnost",
        submitting: "Publikování...",
        submit: "Publikovat do komunitního centra",
        privacy_note:
          "Toky agentů jsou vždy nahrávány jako soukromé pro ochranu jakýchkoli citlivých dat. Viditelnost můžete změnit v komunitním centru po publikování. Prosím ověřte, že váš tok neobsahuje žádné citlivé nebo soukromé informace před publikováním.",
      },
      slash_command: {
        success_title: "Úspěch!",
        success_description:
          "Váš lomítkový příkaz byl publikován do komunitního centra!",
        success_thank_you: "Děkujeme za sdílení s komunitou!",
        view_on_hub: "Zobrazit v komunitním centru",
        modal_title: "Publikovat lomítkový příkaz",
        name_label: "Název",
        name_description:
          "Toto je zobrazovaný název vašeho lomítkového příkazu.",
        name_placeholder: "Můj lomítkový příkaz",
        description_label: "Popis",
        description_description:
          "Toto je popis vašeho lomítkového příkazu. Použijte k popisu účelu vašeho lomítkového příkazu.",
        tags_label: "Štítky",
        tags_description:
          "Štítky slouží k označení vašeho lomítkového příkazu pro snadnější vyhledávání. Můžete přidat více štítků. Max 5 štítků. Max 20 znaků na štítek.",
        tags_placeholder: "Zadejte a stiskněte Enter pro přidání štítků",
        visibility_label: "Viditelnost",
        public_description: "Veřejné lomítkové příkazy jsou viditelné všem.",
        private_description:
          "Soukromé lomítkové příkazy jsou viditelné pouze vám.",
        publish_button: "Publikovat do komunitního centra",
        submitting: "Publikování...",
        prompt_label: "Výzva",
        prompt_description:
          "Toto je výzva, která bude použita při spuštění lomítkového příkazu.",
        prompt_placeholder: "Zadejte svou výzvu zde...",
      },
      generic: {
        unauthenticated: {
          title: "Vyžadováno ověření",
          description:
            "Musíte se ověřit pomocí komunitního centra AnythingLLM před publikováním položek.",
          button: "Připojit se ke komunitnímu centru",
        },
      },
    },
  },
  telegram: {
    title: "Bot pro Telegram",
    description:
      "Propojte svůj instance AnythingLLM s aplikací Telegram, abyste mohli komunikovat se svými pracovními prostory odkudkoli.",
    setup: {
      step1: {
        title: "Krok 1: Vytvořte svého Telegramového robota",
        description:
          "Otevřete aplikaci @BotFather na Telegramu, odešlete příkaz `/newbot` na adresu <code>@BotFather</code>, postupujte podle pokynů a zkopírujte API token.",
        "open-botfather": "Spusťte BotFather",
        "instruction-1": "1. Otevřete odkaz nebo naskenujte QR kód",
        "instruction-2":
          "2. Pošlete <code>/newbot</code> na adresu <code>@BotFather</code>",
        "instruction-3":
          "3. Vyberte jméno a uživatelské jméno pro svého robota.",
        "instruction-4": "4. Zkopírujte API token, který obdržíte.",
      },
      step2: {
        title: "Krok 2: Připojte svého robota",
        description:
          "Vložte API token, který jste obdrželi od účtu @BotFather, a vyberte výchozí pracovní prostor, se kterým bude váš bot komunikovat.",
        "bot-token": "Token Bot",
        connecting: "Připojování...",
        "connect-bot": "Bot pro připojení",
      },
      security: {
        title: "Doporučené bezpečnostní nastavení",
        description:
          "Pro zvýšení bezpečnosti, nakonfigurujte tyto nastavení v účtu @BotFather.",
        "disable-groups": "— Zabránit přidávání bot do skupin",
        "disable-inline":
          "— Zabraňte použití robota při vyhledávání v reálném čase.",
        "obscure-username":
          "Použijte neobvyklé uživatelské jméno pro robota, abyste snížili jeho snadnou identifikovatelnost.",
      },
      "toast-enter-token": "Prosím, zadejte token pro robota.",
      "toast-connect-failed": "Nedaří se připojit k botovi.",
    },
    connected: {
      status: "Spojené",
      "status-disconnected": "Neaktivní – token může být prošlý nebo neplatný",
      "placeholder-token": "Vložte nový token pro robota...",
      reconnect: "Znovu se spojit",
      workspace: "Pracovní prostor",
      "bot-link": "Odkaz na robota",
      "voice-response": "Reakce na hlasový vstup",
      disconnecting: "Odpojování...",
      disconnect: "Odpojit",
      "voice-text-only": "Pouze text",
      "voice-mirror":
        "Zrcadlo (odpovězte hlasem, když uživatel pošle hlasovou zprávu)",
      "voice-always":
        "Vždy uveďte zvukový záznam (odesílejte zvukový záznam ke každé odpovědi)",
      "toast-disconnect-failed": "Nepodařilo se odpojit automat.",
      "toast-reconnect-failed": "Nedaří se znovu navázat spojení s botem.",
      "toast-voice-failed": "Nepodařilo se aktualizovat hlasový režim.",
      "toast-approve-failed": "Neúspěšné schválení uživatele.",
      "toast-deny-failed": "Nezucceededo v odmítnutí uživatele.",
      "toast-revoke-failed": "Nezdařilo se zrušit uživatelskou účet.",
    },
    users: {
      "pending-description":
        "Uživatelé, kteří čekají na ověření. Porovnejte kód pro spárování, který je zde uveden, s tím, který je zobrazen v jejich chatu na Telegramu.",
      unknown: "Neznámé",
    },
  },
  scheduledJobs: {
    title: "Naplánované úkoly",
    enableNotifications:
      "Povolte oznámení v prohlížeči pro výsledky hledání práce",
    description:
      "Vytvořte opakující se úkoly s umělou inteligencí, které se spouští podle stanoveného harmonogramu. Každý úkol provede zadaný požadavek s volitelnými nástroji a uloží výsledek pro pozdější kontrolu.",
    newJob: "Nová pracovní pozice",
    loading: "Načítání...",
    emptyTitle: "V současné době nejsou naplánovány žádné úkoly.",
    emptySubtitle: "Vytvořte si jeden, abyste začali.",
    table: {
      name: "Jméno",
      schedule: "Harmonogram",
      status: "Stav",
      lastRun: "Poslední běh",
      nextRun: "Další běh",
      actions: "Akce",
    },
    confirmDelete: "Jste si jisti, že chcete tento naplánovaný úkol smazat?",
    toast: {
      deleted: "Práce smazána",
      triggered: "Úkol byl úspěšně spuštěn.",
      triggerFailed: "Nepodařilo se spustit danou úlohu.",
      triggerSkipped: "Práce na tomto projektu již probíhá.",
      killed: "Práce byla úspěšně ukončena",
      killFailed: "Nebylo možné zastavit pracovní činnost.",
    },
    row: {
      neverRun: "Nikdy nespěchejte",
      viewRuns: "Prohlídky",
      runNow: "Začněte hned",
      enable: "Povolit",
      disable: "Vypnout",
      edit: "Upravit",
      delete: "Smazat",
    },
    modal: {
      titleEdit: "Upravit naplánovanou úlohu",
      titleNew: "Nový naplánovaný úkol",
      nameLabel: "Jméno",
      namePlaceholder: "např. Denní přehled novinek",
      promptLabel: "Výzva",
      promptPlaceholder: "Instrukce k provedení při každém spuštění...",
      scheduleLabel: "Harmonogram",
      modeBuilder: "Stavební firma",
      modeCustom: "Na míru vyrobené",
      cronPlaceholder:
        "Výraz pro vyjadřování časového intervalu (např. 0 9 * * *)",
      currentSchedule: "Současný harmonogram:",
      toolsLabel: "Nářadí (volitelné)",
      toolsDescription:
        "Vyberte, které nástroje lze pro tuto úlohu použít. Pokud žádný není vybrán, úloha bude spuštěna bez použití jakýchkoli nástrojů.",
      toolsSearch: "Vyhledávání",
      toolsNoResults: "Žádný nástroj neodpovídá",
      required: "Nutné",
      requiredFieldsBanner:
        "Prosím, vyplňte všechny povinné pole, abyste mohli vytvořit inzerát.",
      cancel: "Zrušit",
      saving: "Úspora...",
      updateJob: "Aktualizovat pracovní pozici",
      createJob: "Vytvořte pracovní pozici",
      jobUpdated: "Pozice byla aktualizována",
      jobCreated: "Vytvořena pozice",
    },
    builder: {
      fallbackWarning:
        'Tento výraz nelze upravit vizuálně. Pokud jej chcete zachovat, přejděte do režimu "Custom". Jinak můžete změnit cokoliv níže, abyste jej nahradili.',
      run: "Běhat",
      frequency: {
        minute: "každou minutu",
        hour: "za hodinu",
        day: "denně",
        week: "každý týden",
        month: "měsíční",
      },
      every: "Každý",
      minuteOne: "1 minuta",
      minuteOther: "{{count}} minut",
      atMinute: "V minutě",
      pastEveryHour: "v každou hodinu",
      at: "V",
      on: "Na",
      onDay: "Jednoho dne",
      ofEveryMonth: "každého měsíce",
      weekdays: {
        sun: "Slunce",
        mon: "Pondělí",
        tue: "Úterý",
        wed: "Středa",
        thu: "Čtvrtek",
        fri: "Pátek",
        sat: "Sobota",
      },
    },
    runHistory: {
      back: "Zpět na nabídku práce",
      title: "Historie běhu: {{name}}",
      schedule: "Harmonogram:",
      emptyTitle: "Dosud nebyla žádná úspěšná realizace tohoto projektu.",
      emptySubtitle: "Spusťte úlohu nyní a zkontrolujte její výsledky.",
      runNow: "Začněte hned",
      table: {
        status: "Stav",
        started: "Začal",
        duration: "Délka",
        error: "Chyba",
      },
      stopJob: "Zastavit práci",
    },
    runDetail: {
      loading: "Načítám podrobnosti o běhu...",
      notFound: "Nemožná nalezení běhu.",
      back: "Zpět",
      unknownJob: "Neznámá pracovní pozice",
      runHeading: "{{name}} — Spustit #{{id}}",
      duration: "Doba trvání: {{value}}",
      creating: "Vytváření...",
      threadFailed: "Nedaří se vytvořit vlákno.",
      sections: {
        prompt: "Návod",
        error: "Chyba",
        thinking: "Myšlenky ({{count}})",
        toolCalls: "Volání nástrojů ({{count}})",
        files: "Soubory ({{count}})",
        response: "Reakce",
        metrics: "Metriky",
      },
      metrics: {
        promptTokens: "Klíčová slova:",
        completionTokens: "Tokeny pro dokončení:",
      },
      stopJob: "Zastavení práce",
      killing: "Zastavte...",
      continueInThread: "Pokračovat v chatu",
    },
    toolCall: {
      arguments: "Argumenty:",
      showResult: "Zobrazit výsledek",
      hideResult: "Skryt výsledek",
    },
    file: {
      unknown: "Neznámý soubor",
      download: "Stáhnout",
      downloadFailed: "Nepodařilo se stáhnout soubor",
      types: {
        powerpoint: "Prezentace v programu PowerPoint",
        pdf: "Dokument ve formátu PDF",
        word: "Dokument ve formátu Word",
        spreadsheet: "Tabulka (v programu)",
        generic: "Soubor",
      },
    },
    status: {
      completed: "Dokončeno",
      failed: "Neúspěšné",
      timed_out: "Časový limit dosáhl",
      running: "Běh",
      queued: "Na čekací listině",
    },
  },
  "model-router": {
    title: "Modely routerů",
    description:
      "Modely routrů vám umožňují definovat pravidla, která automaticky směrují zprávy z chatu na různé poskytovatele a modely LLM (Large Language Models) na základě určitých podmínek.",
    table: {
      name: "Jméno",
      fallback: "Záložní řešení",
      rules: "Pravidla",
      workspaces: "Prostory pro práci",
    },
    "no-routers": "Dosud nejsou k dispozici žádné modely routerů.",
    "empty-description":
      "Dosud nebyly nakonfigurovány žádné modely routerů. Vytvořte jeden, abyste mohli začít.",
    "new-router-button": "Nový router",
    "delete-confirm":
      'Jste si jistí, že chcete smazat router "{{name}}"?\nTím se odstraní všechny jeho pravidla a odpojí se všechny pracovní prostory, které jej používají.\n\nTato akce je nevratná.',
    "toast-deleted": "Router byl smazán",
    "toast-delete-failed": "Nešlo odstranit router: {{error}}",
    "new-router": {
      title: "Vytvořit nový model routeru",
      name: "Jméno",
      "name-placeholder": "např. Nástroj pro optimalizaci nákladů",
      description: "Popis",
      "description-placeholder": "Volitelné popisy",
      "fallback-label": "Hlavní poskytovatel a model",
      "fallback-description":
        "Používá se, když žádná z definovaných pravidel pro směrování neplatí. Používá se také k vyhodnocení pravidel, která jsou klasifikována pomocí LLM (Large Language Model).",
      "cooldown-label": "Doba chladnutí (sekundy)",
      "cooldown-help":
        "Jak dlouho je rozhodnutí o routingu ukládáno v paměti, než se znovu zkontrolují pravidla. Nastavení na 0 vypne ukládání.",
      "name-required": "Je nutné uvést jméno.",
      "fallback-required": "Je nutné uvést primární dodavatele a jeho model.",
      cancel: "Zrušit",
      create: "Vytvořte směrovač",
    },
    "edit-router": {
      "back-to-routers": "Zpět na modely routerů",
      title: "Upravit router: {{name}}",
      save: "Uložit změny",
      "toast-update-failed": "Nezdařilo se aktualizovat router.",
    },
    rules: {
      title: "Pravidla pro směrování",
      "title-with-name": "Pravidla pro směrovač: {{name}}",
      description:
        "Definujte pravidla, která určují, kdy a jak jsou zprávy v chatu směrovány konkrétním poskytovatelům a modelům.",
      "add-rule": "Přidat pravidlo",
      "delete-confirm": 'Smazat pravidlo "{{title}}"?',
      "toast-delete-failed": "Nedařilo se smazat pravidlo.",
      "toast-reorder-failed": "Neúspěšné opětovné nastavení pravidel",
      "no-rules": "Dosud neexistují žádná pravidla.",
      "empty-description":
        "Přidejte pravidlo, které způsobí směrování chatových zpráv k určitým poskytovatelům a modelům.",
      "new-rule-button": "Nová pravidla",
      "calculated-section-label":
        "Stanovené pravidla – posouzení v prioritním pořadí",
      "llm-section-label":
        "Pravidla LLM – jsou hodnocena jako soubor, pokud žádné z vypočítaných pravidel nebylo nalezeno.",
      "llm-rule-body":
        'Spusťte <desc>"{{description}}"</desc>, poté předejte na <route>{{route}}</route>',
      "calculated-no-conditions":
        "Bez podmínek – trasa do <route>{{route}}</route>",
      "calculated-single-condition":
        'Pokud je <prop> {{property}} </prop> {{comparator}} <val>"{{value}}"</val>, pak přejít na <route>{{route}}</route>',
      "calculated-multi-condition":
        "Pokud {{quantifier}} z <cond>{{conditions}}</cond> pak směr je <route>{{route}}</route>",
      "comparator-contains": "obsahuje",
      "comparator-matches": "zápasy",
      "comparator-between": "mezi",
      "badge-llm": "Velký jazykový model (LLM)",
      "badge-calculated": "Vypočítáno",
      "aria-drag-to-reorder": "Přetáhněte, aby se položky uspořádaly znovu",
      "aria-edit-rule": "Upravit pravidlo",
      "aria-delete-rule": "Odstranit pravidlo",
      "quantifier-any": "JAKÝKOLI",
      "quantifier-all": "VŠECHNO",
    },
    "rule-form": {
      "title-label": "Nadpis",
      "rule-type": "Typ pravidla",
      "property-label": "Nemovitost",
      "property-select": "Vybrat",
      "comparator-label": "Srovnávací nástroj",
      "comparator-select": "Vybrat",
      "value-label": "Hodnota",
      "add-condition": "Přidat podmínku",
      "remove-condition": "Odstranit podmínku",
      "conditions-incomplete":
        "Podmínka {{index}} není kompletní – vyplňte vlastnosti, porovnávací operátor a hodnotu.",
      "match-description-label": "Popis utkání",
      "match-description-placeholder":
        "např. Uživatel se ptá na právní otázky, smlouvy nebo dodržování předpisů.",
      "match-description-help":
        "Popište situaci, ve které by se tato pravidla měla použít. Vaše LLM tuto situaci vyhodnotí, aby určila, zda by měla být použita.",
      "route-to-label": "Cesta k poskytovateli a model",
      "route-to-description":
        "Pokud platí toto pravidlo, použijte tohoto poskytovatele/model.",
      cancel: "Zrušit",
      saving: "Úspora...",
      "update-rule": "Pravidlo aktualizace",
      "create-rule": "Vytvořte pravidlo",
      "title-required": "Název je povinný",
      "toast-save-failed": "Nedařilo se uložit pravidlo",
      "type-calculated-label": "Vypočítáno",
      "type-calculated-description":
        "Porovnávejte podle vlastností zprávy, jako je obsah, počet tokenů nebo čas dne.",
      "type-llm-label": "Kategorie podle LLM",
      "type-llm-description":
        "Použijte jazykový model (LLM) k klasifikaci zprávy na základě popisu, který poskytnete.",
      "prop-prompt-content": "Obsah, který je požadován",
      "prop-token-count": "Počet tokenů v konverzaci",
      "prop-message-count": "Počet zpráv v konverzaci",
      "prop-current-hour": "Současná hodina (0-23)",
      "prop-has-image": "Má přílohu ve formě obrázku",
      "cmp-contains": "obsahuje",
      "cmp-matches-regex": "vyhovující (regulární výrazy)",
      "cmp-equals": "se rovná",
      "cmp-not-equals": "není rovno",
      "cmp-greater-than": "větší než",
      "cmp-greater-than-or-equal": "větší nebo rovno",
      "cmp-less-than": "méně než",
      "cmp-less-than-or-equal": "méně nebo rovno",
      "cmp-between": "mezi (včetně)",
      "placeholder-between-hour": "např. 9:17 (od 9:00 do 17:00)",
      "placeholder-between-numeric": "např. 10,50",
      "placeholder-hour": "např. 18 (0-23)",
      "placeholder-message-count": "např. 10",
      "placeholder-numeric": "např. 4000",
      "placeholder-contains": "např. kód, Python, Rust",
      "placeholder-matches": "např. `/\\bpython\\b/i`",
      "placeholder-default": "např. kód",
      "help-contains":
        "Seznam oddělený čárkami – odpovídá, pokud vstup obsahuje některý z uvedených hodnot (bez ohledu na velikost písmen).",
      "help-matches":
        "Předpona regulárního výrazu. Pro zachování citlivosti na velikost písmen použijte `/pattern/s` (s – case-sensitive).",
      "bool-true": "Skutečné",
      "bool-false": "Nesprávně",
    },
    "provider-picker": {
      "select-provider": "Vyberte dodavatele",
      "setup-required": "(vyžaduje se příprava)",
      "loading-models": "Načítají se modely...",
      "select-model": "Vyberte model",
      "enter-model": "Zadejte název modelu",
      "select-provider-first": "Nejprve vyberte dodavatele.",
      "configure-to-continue": "Konfigurujte {{name}} pro pokračování.",
      "configure-provider": "Konfigurujte {{name}}",
      "setup-credentials":
        "Zadejte požadovaná přihlašovací údaje, aby bylo možné použít {{name}} jako cílový bod pro směrování.",
      cancel: "Zrušit",
      "save-settings": "Uložit nastavení",
      "toast-save-failed": "Nepodařilo se uložit nastavení: {{error}}",
    },
    "router-selection": {
      "loading-routers": "Načítají se vlastní routovací protokoly...",
      "no-routers-prefix-settings":
        "V současné době nejsou žádné routery nakonfigurovány.",
      "no-routers-prefix-workspace":
        "Nejsou nakonfigurovány žádné modely routerů.",
      "no-routers-link": "Vytvořte ho v nastavení modelu routeru.",
      "model-router-label": "Modelový router",
      "select-router": "Vyberte si router",
      "select-description":
        "Vyberte, který router chcete použít pro tuto pracovní stanici.",
      "no-routers-chat":
        "Nejsou nakonfigurovány žádné routery. Vytvořte jeden v části Nastavení > Poskytovatelé AI > Router modelu.",
      "rule-count": "({{count}} pravidla)",
    },
    metrics: {
      "model-router-default": "Modelový router",
    },
    chat: {
      "select-router-error": "Vyberte si router",
      "invalid-model": "Neplatná volba modelu",
      "routed-to": "Přesměrováno na <route>{{model}}</route>",
      "routed-to-rule":
        "Přesměrováno na <route>{{model}}</route> prostřednictvím <rule>{{ruleTitle}}</rule>",
    },
  },
  imageGeneration: {
    title: "Preference pro generování obrázků",
    description:
      "Nastavte poskytovatele, který se používá k generování obrázků z příkazu `/img`.",
    provider: "Poskytovatel služeb pro generování obrázků",
    card: {
      "failed-to-load": "Nelze načíst obrázek.",
      "alt-text": "Vygenerovaný obrázek",
      edit: "Upravit",
      download: "Stáhnout",
    },
    pending: {
      heading: "Generování vaší obrázku…",
      description:
        "To může trvat nějakou dobu. Jakmile bude k dispozici, zobrazí se zde.",
      aborted: "Generování obrázku bylo přerušeno.",
    },
  },
  roles: {
    title: "Role",
    description:
      "Každý uživatel má jednu roli. Vestavěné role nelze měnit. Vlastní role může chatovat v pracovních prostorech, do kterých jsou její uživatelé přidáni, a v oprávněních, která vyberete. Role spravovat mohou pouze správci. Při smazání vlastní role se její uživatelé vrátí do výchozí role.",
    "new-role": "Nová role",
    table: {
      role: "Role",
      permissions: "Oprávnění",
      users: "Uživatelé",
    },
    "built-in": "Vestavěné",
    "chat-only": "Pouze chat.",
    edit: "Upravit",
    delete: "Smazat",
    "delete-confirm": "Opravdu chcete smazat roli {{role}}?",
    "delete-users-note":
      "Uživatelé s touto rolí: {{count}}. Stanou se výchozími uživateli.",
    "delete-irreversible": "Tuto akci nelze vrátit zpět.",
    deleted: "Role byla smazána.",
    builtin: {
      admin: {
        label: "Správce",
        summary: "Může v systému vidět a dělat všechno.",
      },
      manager: {
        label: "Manažer",
        summary:
          "Má všechna oprávnění pro pracovní prostory a uživatele. Nemůže měnit připojení k LLM, vektorové databázi, embeddingu ani další připojení.",
      },
      default: {
        label: "Výchozí",
        summary:
          "Může pouze odesílat chaty s přílohami v pracovních prostorech, do kterých je přidán.",
      },
    },
    modal: {
      "create-title": "Vytvořit roli",
      "edit-title": "Upravit roli {{role}}",
      name: "Název role",
      "name-placeholder": "Nahrávač dokumentů",
      permissions: "Oprávnění",
      "permissions-hint":
        "Uživatelé s touto rolí mohou vždy chatovat v pracovních prostorech, do kterých jsou přidáni. Vyberte, co dalšího mohou dělat.",
      error: "Chyba: {{error}}",
      cancel: "Zrušit",
      save: "Uložit roli",
      create: "Vytvořit roli",
    },
    hint: {
      title: "Oprávnění",
      chat: "Může odesílat chaty v pracovních prostorech, do kterých je přidán.",
      "no-providers":
        "Nelze měnit připojení k LLM, vektorové databázi, embeddingu ani další připojení.",
    },
    groups: {
      workspace: {
        title: "Pracovní prostory a uživatelé",
        description:
          "Manažer má všechna tato oprávnění. Výchozí uživatel pouze připojuje soubory k chatům.",
      },
      system: {
        title: "Správa systému",
        description:
          "Tato oprávnění mají ve výchozím nastavení pouze správci. Udělujte je opatrně.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Přístup do všech pracovních prostorů",
        description:
          "Otevřít každý pracovní prostor, aniž by v něm uživatel byl členem. Bez tohoto oprávnění se role dostane pouze do pracovních prostorů, jejichž je uživatel členem, a jeho další oprávnění pro pracovní prostory se uplatní jen tam.",
      },
      workspacesCreate: {
        title: "Vytvářet pracovní prostory",
        description: "Vytvářet nové pracovní prostory. Tvůrce se stane členem.",
      },
      workspacesManage: {
        title: "Spravovat nastavení pracovního prostoru",
        description:
          "Měnit nastavení a výzvu pracovního prostoru, resetovat jeho vektorovou databázi nebo ho smazat.",
      },
      workspacesMembers: {
        title: "Spravovat členy pracovního prostoru",
        description: "Vybírat, kteří uživatelé patří do pracovního prostoru.",
      },
      documentsAttach: {
        title: "Připojovat soubory k chatům",
        description:
          "Připojovat soubory a obrázky k chatu. Jsou čteny pouze pro tento chat a nejsou přidány do dokumentů pracovního prostoru. Výchozí uživatelé toto oprávnění mají.",
      },
      documentsManage: {
        title: "Spravovat dokumenty pracovního prostoru",
        description:
          "Nahrávat a vkládat dokumenty do znalostní báze pracovního prostoru, odebírat je a používat konektory dat. Knihovna dokumentů je sdílená, takže tato role vidí každý nahraný dokument v instanci.",
      },
      usersManage: {
        title: "Spravovat uživatele",
        description:
          "Vytvářet, upravovat, pozastavovat a mazat uživatele. Mohou přidělovat pouze role, které nemají víc oprávnění než oni sami, a nikdy nemohou zasahovat do správce.",
      },
      invitesManage: {
        title: "Spravovat pozvánky",
        description: "Vytvářet a deaktivovat odkazy na pozvánky.",
      },
      chatsViewAll: {
        title: "Zobrazit všechny chaty",
        description: "Zobrazovat, exportovat a mazat chaty všech uživatelů.",
      },
      customizationManage: {
        title: "Přizpůsobit instanci",
        description:
          "Měnit název, logo, odkazy v patičce a další nastavení vzhledu instance.",
      },
      browserExtensionManage: {
        title: "Používat rozšíření prohlížeče",
        description: "Vytvářet a používat klíče API pro rozšíření prohlížeče.",
      },
      localModelsManage: {
        title: "Spravovat vestavěné modely",
        description:
          "Stahovat a odebírat modely pro vestavěný engine LLM, pokud je povolen.",
      },
      aiProvidersManage: {
        title: "Spravovat poskytovatele AI",
        description:
          "Měnit nastavení LLM, vektorové databáze, embeddingu, dělení textu, generování obrázků, hlasu a přepisu a také směrovače modelů.",
        warning:
          "Určuje, kam se posílá každý chat a dokument v instanci, a zpřístupňuje nastavení poskytovatelů.",
      },
      defaultSystemPromptManage: {
        title: "Spravovat výchozí systémovou výzvu",
        description:
          "Měnit systémovou výzvu, se kterou začínají nové pracovní prostory.",
      },
      promptVariablesManage: {
        title: "Spravovat proměnné systémové výzvy",
        description: "Vytvářet, upravovat a mazat proměnné systémové výzvy.",
      },
      agentSkillsManage: {
        title: "Spravovat dovednosti agenta",
        description:
          "Zapínat a vypínat dovednosti agenta pro instanci a nastavovat je, a spravovat agentní toky, servery MCP a importované dovednosti.",
        warning:
          "Servery MCP a importované dovednosti spouštějí kód na serveru, takže je to téměř přístup správce.",
      },
      communityHubManage: {
        title: "Používat Community Hub",
        description:
          "Připojit instanci ke Community Hub a importovat nebo publikovat položky.",
        warning: "Importované dovednosti agenta spouštějí kód na serveru.",
      },
      embedsManage: {
        title: "Spravovat vložené chaty",
        description:
          "Vytvářet, upravovat a mazat widgety vloženého chatu pro libovolný pracovní prostor a zobrazovat a exportovat jejich chaty.",
      },
      eventLogsManage: {
        title: "Zobrazovat protokoly událostí",
        description: "Zobrazovat a mazat protokoly událostí instance.",
      },
      apiKeysManage: {
        title: "Spravovat API klíče pro vývojáře",
        description: "Vytvářet a mazat API klíče pro vývojáře.",
        warning:
          "API klíč pro vývojáře může dělat cokoli, co správce, včetně vytváření správců.",
      },
      mobileManage: {
        title: "Spravovat AnythingLLM Mobile",
        description:
          "Párovat a odebírat zařízení AnythingLLM Mobile. Spárované zařízení jedná jako uživatel, který jej spároval.",
      },
    },
  },
  retention: {
    title: "Zásady uchovávání",
    description:
      "Zvolte, jak dlouho se uchovává historie chatů a protokoly událostí. Jednou denně se vše starší než nastavená lhůta trvale odstraní. Dokud některou sekci nezapnete, nic se neodstraňuje.",
    "load-failed": "Zásady uchovávání se nepodařilo načíst.",
    saved: "Zásady uchovávání byly uloženy.",
    "save-failed": "Zásady uchovávání se nepodařilo uložit: {{error}}",
    expiry: {
      label: "Lhůta",
      invalid: "Lhůta musí být celé číslo, od 1 dne do 100 let.",
      units: {
        days: "Dny",
        weeks: "Týdny",
        months: "Měsíce",
        years: "Roky",
      },
      days_one: "{{count}} den",
      days_other: "{{count}} dní",
    },
    chats: {
      title: "Historie chatů",
      description:
        "Platí pro všechny chaty v pracovních prostorech, včetně vláken, chatů z relací API, chatů vymazaných nebo smazaných uživatelem a chatů z vloženého widgetu.",
      enable: "Odstraňovat staré chaty",
      "expiry-hint": "Chaty starší než tato lhůta se odstraní.",
      mode: {
        label: "Způsob uchovávání",
        truncate: "Vyprázdnit (doporučeno)",
        "truncate-hint":
          "Vymaže prompt, odpověď, zdroje a přílohy. Chat zůstane jako prázdný záznam, takže využití a metriky stále sedí.",
        delete: "Smazat",
        "delete-hint":
          "Smaže celý záznam chatu, včetně chatů, které byly dříve vyprázdněny.",
      },
      "memories-note":
        "Paměti uložené z chatů se neodstraňují. Uživatelé si své paměti spravují sami.",
    },
    "event-logs": {
      title: "Protokoly událostí",
      description:
        "Protokoly událostí zaznamenávají akce, jako jsou přihlášení, nahrání dokumentů a změny nastavení.",
      enable: "Odstraňovat staré protokoly událostí",
      "expiry-hint": "Protokoly událostí starší než tato lhůta se smažou.",
    },
    confirm: {
      title: "Uložit zásady uchovávání?",
      "chats-truncate":
        "Chaty starší než {{expiry}} budou při příštím spuštění vyprázdněny.",
      "chats-delete":
        "Chaty starší než {{expiry}} budou při příštím spuštění smazány.",
      "event-logs":
        "Protokoly událostí starší než {{expiry}} budou při příštím spuštění smazány.",
      irreversible: "Tuto akci nelze vrátit zpět.",
      counting: "Počítá se, co příští spuštění odstraní...",
      "count-failed": "Nepodařilo se spočítat, co příští spuštění odstraní.",
      "affected-chats_one": "Chaty, které příští spuštění odstraní: {{count}}.",
      "affected-chats_other":
        "Chaty, které příští spuštění odstraní: {{count}}.",
      "affected-event-logs_one":
        "Záznamy událostí, které příští spuštění odstraní: {{count}}.",
      "affected-event-logs_other":
        "Záznamy událostí, které příští spuštění odstraní: {{count}}.",
      cancel: "Zrušit",
      confirm: "Uložit zásady",
    },
  },
};

export default TRANSLATIONS;
