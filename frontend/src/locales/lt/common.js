// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      getStarted: "Pradėti",
      welcome: "Sveiki",
    },
    llm: {
      title: "LLM pasirinkimas",
      description:
        "AnythingLLM gali dirbti su daugeliu LLM tiekėjų. Ši paslauga bus atsakinga už pokalbių valdymą.",
    },
    userSetup: {
      title: "Vartotojo nustatymas",
      description: "Konfigūruokite savo vartotojo nustatymus.",
      howManyUsers: "Kiek vartotojų naudosis šia instancija?",
      justMe: "Tik aš",
      myTeam: "Mano komanda",
      instancePassword: "Sistemos slaptažodis",
      setPassword: "Ar norėtumėte nustatyti slaptažodį?",
      passwordReq: "Slaptažodis turi būti bent 8 simbolių ilgio.",
      passwordWarn:
        "Svarbu išsisaugoti šį slaptažodį, nes nėra slaptažodžio atkūrimo būdo.",
      adminUsername: "Administratoriaus vartotojo vardas",
      adminPassword: "Administratoriaus slaptažodis",
      adminPasswordReq: "Slaptažodis turi būti bent 8 simbolių ilgio.",
      teamHint:
        "Pagal numatytuosius nustatymus jūs būsite vienintelis administratorius. Baigę pradinį nustatymą, galėsite sukurti ir pakviesti kitus vartotojus ar administratorius. Nepraraskite slaptažodžio, nes tik administratoriai gali juos nustatyti iš naujo.",
    },
    data: {
      title: "Duomenų tvarkymas ir privatumas",
      description:
        "Esame įsipareigoję užtikrinti skaidrumą ir jūsų asmeninių duomenų kontrolę.",
      settingsHint: "Šiuos nustatymus bet kada galite pakeisti nustatymuose.",
    },
    survey: {
      title: "Sveiki atvykę į AnythingLLM",
      description:
        "Padėkite mums pritaikyti AnythingLLM jūsų poreikiams. Neprivaloma.",
      email: "Koks jūsų el. pašto adresas?",
      useCase: "Kam naudosite AnythingLLM?",
      useCaseWork: "Darbui",
      useCasePersonal: "Asmeniniam naudojimui",
      useCaseOther: "Kita",
      comment: "Kaip sužinojote apie AnythingLLM?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube ir kt. - Praneškite, kaip mus radote!",
      skip: "Praleisti apklausą",
      thankYou: "Ačiū už jūsų atsiliepimus!",
    },
  },
  common: {
    "workspaces-name": "Darbo srities pavadinimas",
    selection: "Modelio pasirinkimas",
    saving: "Saugoma...",
    saved: "Išsaugota",
    save: "Išsaugoti pakeitimus",
    previous: "Ankstesnis puslapis",
    next: "Kitas puslapis",
    optional: "Neprivaloma",
    yes: "Taip",
    no: "Ne",
    on: "Įjungta",
    none: "Nėra",
    stopped: "Sustabdyta",
    search: "Paieška",
    username_requirements:
      "Vartotojo vardą turi sudaryti 2–64 simboliai, jis turi prasidėti mažąja raide ir susidėti tik iš mažųjų raidžių, skaičių, pabraukimo brūkšnių, brūkšnelių ir taškų.",
    loading: "Kraunama",
    refresh: "Atnaujinti",
    noResults: "Nėra rezultatų",
  },
  home: {
    welcome: "Sveiki",
    chooseWorkspace: "Pasirinkite darbo sritį, kad pradėtumėte pokalbį!",
    notAssigned:
      "Šiuo metu nesate priskirtas jokiai darbo sričiai.\nSusisiekite su administratoriumi, kad gautumėte prieigą prie darbo srities.",
    goToWorkspace: "Eiti į „{{workspace}}“",
  },
  settings: {
    title: "Sistemos nustatymai",
    invites: "Pakvietimai",
    users: "Vartotojai",
    workspaces: "Darbo sritys",
    "workspace-chats": "Darbo srities pokalbiai",
    customization: "Pritaikymas",
    interface: "Sąsajos nustatymai",
    branding: "Prekės ženklas",
    chat: "Pokalbiai",
    "api-keys": "Programuotojų API",
    llm: "LLM",
    transcription: "Transkripcija",
    embedder: "Vektorių modelis (Embedder)",
    "text-splitting": "Teksto skaidymas ir fragmentavimas",
    "voice-speech": "Balsas ir kalba",
    "vector-database": "Vektorių duomenų bazė",
    embeds: "Pokalbių įskiepis",
    security: "Saugumas",
    "event-logs": "Įvykių žurnalas",
    privacy: "Privatumas ir duomenys",
    "ai-providers": "DI tiekėjai",
    "agent-skills": "Agento įgūdžiai",
    "community-hub": {
      title: "Bendruomenės centras",
      trending: "Naršyti populiarius",
      "your-account": "Jūsų paskyra",
      "import-item": "Importuoti elementą",
    },
    admin: "Admin",
    tools: "Įrankiai",
    "system-prompt-variables": "Sistemos užklausų kintamieji",
    "experimental-features": "Eksperimentinės funkcijos",
    contact: "Susisiekti su pagalba",
    "browser-extension": "Naršyklės plėtinys",
    "mobile-app": "AnythingLLM mobiliesiems",
    channels: "Kanalai",
    "available-channels": {
      telegram: "„Telegram“",
    },
    "scheduled-jobs": "Planuojami darbai",
    "model-router": "Modelio maršrutizatorius",
    "image-generation": "Vaizdų kūrimas",
    roles: "Vaidmenys",
    "retention-policy": "Saugojimo politika",
  },
  login: {
    "multi-user": {
      welcome: "Sveiki",
      "placeholder-username": "Vartotojo vardas",
      "placeholder-password": "Slaptažodis",
      login: "Prisijungti",
      validating: "Tikrinama...",
      "forgot-pass": "Pamiršote slaptažodį",
      reset: "Atstatyti",
    },
    "sign-in":
      "Įveskite savo vartotojo vardą ir slaptažodį, kad pasiektumėte savo {{appName}} instanciją.",
    "password-reset": {
      title: "Slaptažodžio atstatymas",
      description: "Pateikite reikiamą informaciją slaptažodžiui atstatyti.",
      "recovery-codes": "Atkūrimo kodai",
      "back-to-login": "Grįžti į prisijungimą",
    },
  },
  "main-page": {
    greeting: "Kaip galiu jums šiandien padėti?",
    quickActions: {
      createAgent: "Sukurti agentą",
      editWorkspace: "Redaguoti darbo sritį",
      uploadDocument: "Įkelti dokumentą",
    },
    greetings: {
      anytime: {
        working_on: "Prie ko dirbame?",
        on_your_mind: "Apie ką galvojate?",
        where_to_start: "Nuo ko pradėsime?",
        ready: "Esu pasiruošęs, kai tik norėsite.",
        think_it_through: "Gerai tai apgalvokime.",
      },
      morning: {
        good_morning: "Labas rytas",
        first_today: "Labas rytas. Nuo ko šiandien pradedame?",
        fresh_start: "Nauja pradžia. Nuo ko pradėsime?",
      },
      afternoon: {
        good_afternoon: "Laba diena",
        tackling: "Laba diena. Ko imsimės?",
        next_on_list: "Kas toliau sąraše?",
        keep_moving: "Judėkime toliau.",
      },
      evening: {
        good_evening: "Labas vakaras",
        finish_strong: "Labas vakaras. Užbaikime dieną stipriai.",
      },
      night: {
        midnight_oil: "Dirbate iki vėlumos?",
        late_one: "Ilgas vakaras? Gerai tai apgalvokime.",
        still_up: "Dar nemiegate? Esu pasiruošęs, kai tik norėsite.",
      },
    },
  },
  "new-workspace": {
    title: "Nauja darbo sritis",
    placeholder: "Mano darbo sritis",
  },
  "workspaces—settings": {
    general: "Bendrieji nustatymai",
    chat: "Pokalbių nustatymai",
    vector: "Vektorių duomenų bazė",
    members: "Nariai",
    agent: "Agento konfigūracija",
  },
  general: {
    vector: {
      title: "Vektorių skaičius",
      description: "Bendras vektorių skaičius jūsų vektorių duomenų bazėje.",
    },
    names: {
      description: "Tai pakeis tik jūsų darbo srities rodomą pavadinimą.",
    },
    message: {
      title: "Siūlomos pokalbių žinutės",
      description:
        "Pritaikykite žinutes, kurios bus siūlomos jūsų darbo srities vartotojams.",
      add: "Pridėti naują žinutę",
      save: "Išsaugoti žinutes",
      heading: "Paaiškink man",
      body: "AnythingLLM naudą",
    },
    delete: {
      title: "Ištrinti darbo sritį",
      description:
        "Ištrinti šią darbo sritį ir visus jos duomenis. Tai ištrins darbo sritį visiems vartotojams.",
      delete: "Ištrinti darbo sritį",
      deleting: "Darbo sritis trinama...",
      "confirm-start": "Jūs ketinate ištrinti visą savo",
      "confirm-end":
        "darbo sritį. Tai pašalins visus vektorius jūsų vektorių duomenų bazėje.\n\nOriginalūs šaltinio failai liks nepaliesti. Šis veiksmas yra negrįžtamas.",
    },
  },
  chat: {
    llm: {
      title: "Darbo srities LLM tiekėjas",
      description:
        "Konkretus LLM tiekėjas ir modelis, kuris bus naudojamas šiai darbo sričiai. Pagal numatytuosius nustatymus naudojamas sistemos LLM tiekėjas ir nustatymai.",
      search: "Ieškoti visų LLM tiekėjų",
    },
    model: {
      title: "Darbo srities pokalbių modelis",
      description:
        "Konkretus pokalbių modelis, kuris bus naudojamas šiai darbo sričiai. Jei tuščia, bus naudojamas sistemos LLM pasirinkimas.",
    },
    mode: {
      title: "Pokalbio režimas",
      automatic: {
        description:
          'automatiškai naudosis įrankiais, jei modelis ir paslaugos teikėjas palaiko įrankių vadovavimą. <br />Jei įrankių vadovavimas nepaliekamas, jums reikės naudoti "@agent" komandą, kad galėtumėte naudoti įrankius.',
        title: "Agentas",
      },
      chat: {
        title: "Pokalbis",
        description:
          "pasiūlys atsakymus, remdamasis LLM bendrais žinynais ir dokumento kontekstu, kuris yra prieinamas. Norėdami naudoti įrankus, reikės naudoti @agent komandą.",
      },
      query: {
        title: "Užklausa",
        description:
          'bus teikiamos atsakomybė <b>tik</b>, jei dokumento kontekstas bus nustatytas. <br />Norėdami naudoti įrankius, jums reikės naudoti "@agent" komandą.',
      },
    },
    prompt: {
      title: "Sistemos instrukcija",
      description:
        "Instrukcija, kuri bus naudojama šioje darbo srityje. Apibrėžkite kontekstą ir nurodymus DI, kaip generuoti atsakymą. Turėtumėte pateikti kruopščiai parengtą instrukciją, kad DI galėtų sugeneruoti aktualų ir tikslų atsakymą.",
      history: {
        title: "Sistemos instrukcijų istorija",
        clearAll: "Išvalyti viską",
        noHistory: "Sistemos instrukcijų istorijos nėra",
        restore: "Atkurti",
        delete: "Ištrinti",
        publish: "Paskelbti bendruomenės centre",
        deleteConfirm: "Ar tikrai norite ištrinti šį istorijos elementą?",
        clearAllConfirm:
          "Ar tikrai norite išvalyti visą istoriją? Šis veiksmas yra negrįžtamas.",
        expand: "Išskleisti",
      },
    },
    refusal: {
      title: "Atsisakymo atsakymas užklausos režime",
      "desc-start": "Kai naudojamas",
      query: "užklausos",
      "desc-end":
        "režimas, galite nustatyti savo atsakymą, kai nerandama jokio konteksto.",
      "tooltip-title": "Kodėl tai matau?",
      "tooltip-description":
        "Esate užklausos režime, kuris naudoja tik informaciją iš jūsų dokumentų. Perjunkite į pokalbio režimą laisvesmiam bendravimui arba spustelėkite čia, kad apsilankytumėte mūsų dokumentacijoje ir sužinotumėte daugiau apie pokalbių režimus.",
    },
    temperature: {
      title: "LLM temperatūra",
      "desc-end":
        "Kuo didesnis skaičius, tuo atsakymai kūrybiškesni. Kai kuriems modeliams nustačius per didelę reikšmę atsakymai gali tapti nerišlūs.",
      placeholder: "Teikėjo numatytoji reikšmė",
    },
    reasoning_effort: {
      title: "Samprotavimo pastangos",
      default: "Teikėjo numatytoji reikšmė",
      cannot_disable: "Šis modelis negali išjungti samprotavimo.",
      levels: {
        off: "Išjungta",
        on: "Įjungta",
        minimal: "Minimalios",
        low: "Mažos",
        medium: "Vidutinės",
        high: "Didelės",
        xhigh: "Labai didelės",
        max: "Maksimalios",
      },
    },
    token_limit_reached:
      "Atsakymas pasiekė maksimalų išvesties žetonų limitą. Padidinkite modelio maksimalų išvesties žetonų skaičių, kad būtų galimi ilgesni atsakymai.",
    no_response: "Modelis nesugebėjo atsakyti.",
    agent_session_exited: "Jūs baigėte agento seansą.",
    history_overflow: {
      title: "Konteksto valdymas",
      description:
        "Kas nutinka, kai pokalbis nebetelpa modelio konteksto lange.",
      compact: {
        title: "Apibendrinti senesnes žinutes (rekomenduojama)",
        description:
          "Senesnės žinutės pakeičiamos santrauka, kaip daro /compact.",
      },
      prune: {
        title: "Praleisti seniausias žinutes",
        description:
          "Seniausios žinutės neįtraukiamos į tai, ką gauna modelis. Niekas neapibendrinama.",
      },
    },
    retention_prompt_removed:
      "Ši užklausa pašalinta pagal jūsų administratoriaus saugojimo politiką.",
    retention_response_removed:
      "Šis pokalbis pašalintas pagal jūsų administratoriaus saugojimo politiką.",
  },
  "vector-workspace": {
    identifier: "Vektorių duomenų bazės identifikatorius",
    snippets: {
      title: "Maksimalus konteksto fragmentų kiekis",
      description:
        "Šis nustatymas kontroliuoja maksimalų konteksto fragmentų kiekį, kuris bus siunčiamas į LLM vieno pokalbio ar užklausos metu.",
      recommend: "Rekomenduojama: 4",
    },
    doc: {
      title: "Dokumentų panašumo slenkstis",
      description:
        "Minimalus panašumo balas, reikalingas, kad šaltinis būtų laikomas susijusiu su pokalbiu. Kuo didesnis skaičius, tuo panašesnis šaltinis turi būti į pokalbį.",
      zero: "Be apribojimų",
      low: "Žemas (panašumas ≥ .25)",
      medium: "Vidutinis (panašumas ≥ .50)",
      high: "Aukštas (panašumas ≥ .75)",
    },
    reset: {
      reset: "Atstatyti vektorių duomenų bazę",
      resetting: "Valomi vektoriai...",
      confirm:
        "Jūs ketinate atstatyti šios darbo srities vektorių duomenų bazę. Tai pašalins visus šiuo metu esančius vektorius.\n\nOriginalūs šaltinio failai liks nepaliesti. Šis veiksmas yra negrįžtamas.",
      error: "Nepavyko atstatyti darbo srities vektorių duomenų bazės!",
      success: "Darbo srities vektorių duomenų bazė buvo atstatyta!",
    },
  },
  agent: {
    "performance-warning":
      "LLM, kurie tiesiogiai nepalaiko įrankių iškvietimo (tool-calling), našumas labai priklauso nuo modelio galimybių ir tikslumo. Kai kurios funkcijos gali būti ribotos arba neveikti.",
    provider: {
      title: "Darbo srities agento LLM tiekėjas",
      description:
        "Konkretus LLM tiekėjas ir modelis, kuris bus naudojamas šios darbo srities @agent agentui.",
    },
    mode: {
      chat: {
        title: "Darbo srities agento pokalbių modelis",
        description:
          "Konkretus pokalbių modelis, kuris bus naudojamas šios darbo srities @agent agentui.",
      },
      title: "Darbo srities agento modelis",
      description:
        "Konkretus LLM modelis, kuris bus naudojamas šios darbo srities @agent agentui.",
      wait: "-- laukiama modelių --",
    },
    skill: {
      contextSearch: {
        title: "Konteksto paieška",
        description:
          "Leidžia agentui ieškoti jūsų įkeltuose dokumentuose ir atmintyse, kad padėtų atsakyti į užklausą, ir išsaugoti naujas atmintis, kai paprašote.",
        skills: {
          "search-documents": {
            title: "Įkelti dokumentai",
            description: "Ieškoti darbo zonoje įkeltuose dokumentuose",
          },
          "search-memories": {
            title: "Atmintys",
            description: "Ieškoti pasaulinėse ir darbo zonos atmintyse",
          },
          "save-memory": {
            title: "Išsaugoti atmintis",
            description:
              "Išsaugoti darbo zonos atmintį, kai paprašote agento ką nors prisiminti",
          },
        },
      },
      view: {
        title: "Peržiūrėti ir apibendrinti dokumentus",
        description:
          "Leidžia agentui išvardyti ir apibendrinti šiuo metu įkeltų darbo srities failų turinį.",
      },
      scrape: {
        title: "Nuskaityti svetaines",
        description:
          "Leidžia agentui lankytis svetainėse ir nuskaityti jų turinį.",
      },
      generate: {
        title: "Generuoti diagramas",
        description:
          "Leidžia numatytajam agentui generuoti įvairių tipų diagramas pagal pateiktus arba pokalbio metu gautus duomenis.",
      },
      web: {
        title: "Paieška internete",
        description:
          "Leidžia jūsų agentui ieškoti informacijos internete per interneto paieškos (SERP) tiekėją.",
      },
      sql: {
        title: "SQL jungtis",
        description:
          "Leidžia jūsų agentui naudoti SQL užklausas atsakymams per įvairius SQL duomenų bazių tiekėjus.",
      },
      filesystem: {
        title: "Failų sistemos prieigos teisės",
        description:
          "Leiskite savo agentui skaityti, rašyti, ieškoti ir valdomi failus nustatytame kataloge. Paremiama failų redagavimas, katalogų navigacija ir turinio paieška.",
        learnMore: "Sužinokite daugiau apie tai, kaip naudoti šią įgūdį.",
        configuration: "Konfigūracija",
        readActions: "Veikimas",
        writeActions: "Veikimas",
        warning:
          "Failų sistemos prieigos vartymas gali būti pavojus, nes gali modifikuoti arba ištrinti failus. Prašome, prieš įgalindami, pasikonsultuoti su <a>dokumentacija</a>.",
        skills: {
          "read-text-file": {
            title: "Atidaryti failą",
            description:
              "Peržiūrėti failų turinį (tekstą, kodą, PDF, vaizdus ir kt.)",
          },
          "read-multiple-files": {
            title: "Atidarykite kelis failus",
            description: "Galia, skaitykite kelis failus vienu metu.",
          },
          "list-directory": {
            title: "Pašalinis katalogas",
            description: "Parodykite failus ir katalogus, esančius sąvade",
          },
          "search-files": {
            title: "Paieškos failus",
            description: "Paieškokite failus pagal pavadinimą arba turinį",
          },
          "get-file-info": {
            title: "Gaukite failo informaciją",
            description: "Gaukite išsamią informaciją apie failus.",
          },
          "edit-file": {
            title: "Redaguoti failą",
            description: "Atlikite teksto failų redakciją, remdamiesi eilėmis.",
          },
          "create-directory": {
            title: "Sukurti katalogą",
            description: "Sukurti naujas katalogus",
          },
          "move-file": {
            title: "Perkelti/Pavadinimą failą",
            description: "Perkelti arba pervardinti failus ir katalogus",
          },
          "copy-file": {
            title: "Kopijuoti failą",
            description: "Kopijuoti failus ir katalogus",
          },
          "write-text-file": {
            title: "Sukurti teksto failą",
            description:
              "Sukurkite naujus tekstinius failus arba pakeiskite esamus tekstinius failus.",
          },
        },
      },
      createFiles: {
        title: "Dokumento sukūrimas",
        description:
          "Įgalinkite savo agentą kurti dvigubos formos dokumentų formatus, tokius kaip „PowerPoint“ prezentacijos, „Excel“ lentelės, „Word“ dokumentai ir PDF failus. Failus galima atsisiųsti tiesiai iš pokalbio lango.",
        configuration: "Galimi dokumentų tipai",
        skills: {
          "create-text-file": {
            title: "Tekstiniai failai",
            description:
              "Sukurkite teksto failus su bet kokiu turiniu ir failų sąlypa (.txt, .md, .json, .csv ir kt.)",
          },
          "create-pptx": {
            title: "„PowerPoint“ pristatymai",
            description:
              "Sukurkite naujas PowerPoint prezentacijas, naudodami slaidus, pavadinimus ir punktų sąrašus.",
          },
          "create-pdf": {
            title: "PDF dokumentai",
            description:
              "Sukurkite PDF dokumentus iš Markdown ar paprastos teksto formato, naudodami pagrindinius stiliaus elementus.",
          },
          "create-xlsx": {
            title: "„Excel“ lentelės",
            description:
              "Sukurkite Excel dokumentus, skirtus lentelių duomenims, su lapais ir stiliaus parametrais.",
          },
          "create-docx": {
            title: "Skelbimo dokumentai",
            description:
              "Sukurkite Word dokumentus su pagrindine stiliavimo ir formavimo funkcija.",
          },
        },
      },
      gmail: {
        title: "GMail sąsaja",
        description:
          "Įgalinkite savo agentą, kad galėtų interaktuoti su Gmail – ieškoti pašto žinučių, skaityti pokalbius, kurti projekte, siųsti pašto žinučių ir valdyti savo pašto dėžę. <a>Peržiūrėkite dokumentaciją</a>.",
        multiUserWarning:
          "„Gmail“ integracija negali būti naudojama kelių vartotojų režimu dėl saugumo priežasčių. Norėdami naudoti šią funkciją, prašome išjungti kelių vartotojų režimą.",
        configuration: "Gmail konfigūracija",
        deploymentId: "Įrenginio ID",
        deploymentIdHelp: "Jūsų „Google Apps Script“ svetainės programos ID",
        apiKey: "API raktas",
        apiKeyHelp:
          "„API“ raktas, kurį konfigūruojate savo „Google Apps Script“ programoje.",
        configurationRequired:
          "Prašome nustatyti „Deployment ID“ ir API raktą, kad būtų įgalintos Gmail funkcijos.",
        configured: "Nustatytas",
        searchSkills: "Paieškos įgūdžiai...",
        noSkillsFound: "Nėra atitikčių jūsų paieškos kriterijams.",
        categories: {
          search: {
            title: "Paieškos ir skaitymas el. paštą",
            description:
              "Paieškokite ir skaitykite el. laiimus iš savo „Gmail“ sąrašo",
          },
          drafts: {
            title: "Pagalbos el. pašto rašto projektai",
            description: "Sukurkite, redaguo, ir valdykite el. pašto rašinius.",
          },
          send: {
            title: "Siųstis ir atsakyti el. pašto žinutėms",
            description:
              "Siųkite el. pašto žinutes ir atsakykite į diskusijų siužus nedelsiant.",
          },
          threads: {
            title: "Valdykite el. pašto žinias",
            description:
              "Valdykite el. pašto žinias – pažymėkite kaip „perskaityta“ arba „neperskaityta“, archyvuokite, ištrinkite.",
          },
          account: {
            title: "Integracijos statistika",
            description:
              "Peržiūrėkite pašto dėžės statistikos ir sąskaitos informaciją.",
          },
        },
        skills: {
          search: {
            title: "Paieškos el. paštu",
            description:
              "Paieškokite el. laiimus naudodami Gmail paieškos sintaksę",
          },
          readThread: {
            title: "Peržiūrėti temą",
            description: "Peržiūrėkite visą el. pašto seką pagal ID.",
          },
          createDraft: {
            title: "Sukurti projekto variantą",
            description: "Sukurkite naują el. pašto projekto variantą",
          },
          createDraftReply: {
            title: "Sukurti projekto atsakymą",
            description: "Sukurkite atsakinimo projektą esamai temai.",
          },
          updateDraft: {
            title: "Paskaitos projekto atnaujinimas",
            description: "Atnaujinti esamą el. pašto projekto",
          },
          getDraft: {
            title: "Gaukite projekto variantą",
            description: "Gauti konkretų variantą pagal ID",
          },
          listDrafts: {
            title: "Paskaitų planas",
            description: "Įrašykite visus suvestus el. pašto projektus",
          },
          deleteDraft: {
            title: "Ištrinkti projekto",
            description: "Ištrinkite projekto el. laišką",
          },
          sendDraft: {
            title: "Siųstis projekto",
            description: "Siųstis esamą el. pašto projekto",
          },
          sendEmail: {
            title: "Siųstis el. pašto laišką",
            description: "Nurodyti el. pašto žinutę nedelsiant",
          },
          replyToThread: {
            title: "Atsakymas į temą",
            description: "Atsakyti į el. pašto žinią nedelsiant",
          },
          markRead: {
            title: "Markas Redas",
            description: "Žymkite temą kaip perskaitytą",
          },
          markUnread: {
            title: "Žymėti kaip neperskaityta",
            description: "Žymkite temą kaip neperskaitytą",
          },
          moveToTrash: {
            title: "Perkelti į šiukšlių sąvartą",
            description: "Perkelkite temą į šiukšlių sąsandynę",
          },
          moveToArchive: {
            title: "Archivų",
            description: "Įrašyti temą į archyvą",
          },
          moveToInbox: {
            title: "Perkelkite į „Įvesalą“",
            description: "Perkelti temą į pašto dėžę",
          },
          getMailboxStats: {
            title: "Pašto dėžės statistika",
            description:
              "Gaukite neatsakytų žinučių skaičių ir pašto dėžės statistikos duomenis.",
          },
          getInbox: {
            title: "Peržiūrėti laiškų dėžę",
            description: "Efektyvus būdas gauti el. laiškus iš „Gmail“ sąrašo",
          },
        },
      },
      outlook: {
        title: "„Outlook“ integracija",
        description:
          "Įgalinkite savo agentą, kad galėtų bendrauti su „Microsoft Outlook“ – ieškoti pašto, skaityti pokalbį, kurti projektus, siųsti paštą ir valdyti savo pašto dėžę per „Microsoft Graph“ API. <a>Peržiūrėkite dokumentaciją</a>.",
        multiUserWarning:
          "„Outlook“ integracija negalima naudoti kelių vartotojų režimu dėl saugumo priežasčių. Norėdami naudoti šią funkciją, prašome išjungti kelių vartotojų režimą.",
        configuration: "Outlook konfigūracija",
        authType: "Sąskaitos tipas",
        authTypeHelp:
          "Pasirinkite, kokie Microsoft sąskaitos gali būti patvirtintos. „Visi“ palaiko tiek asmenines, tiek darbo/mokyklos sąskaitas. „Tik asmeninės“ riboja pasirinkimą iki asmeninių Microsoft sąskaitų. „Tik organizacijos“ riboja pasirinkimą iki darbo/mokyklos sąskaitų iš konkretaus „Azure AD“ kliento.",
        authTypeCommon: "Visos sąskaitos (asmeninės ir darbo/mokyklos)",
        authTypeConsumers: "Tiesiog asmeninės Microsoft paskyros",
        authTypeOrganization:
          "Tiesiog organizacijos sąskaitos (reikia užpildyti „Užimtojo ID“ laukelį)",
        clientId: "Programos (kliento) ID",
        clientIdHelp:
          "Programos (kliento) ID, gautas iš jūsų „Azure AD“ programos registracijos",
        tenantId: "Identifikavimo numeris (nuomininkas)",
        tenantIdHelp:
          "„Tenant“ ID iš jūsų „Azure AD“ programos registracijos. Reikalingas tik, jei autentifikacija vykdoma tik organizacijos naudotojams.",
        clientSecret: "Kliento slaptas kodas",
        clientSecretHelp:
          "Kliento paslaptas reikalas, gautas iš jūsų „Azure AD“ programos registracijos",
        configurationRequired:
          "Prašome nustatyti kliento ID ir kliento slaptažodį, kad būtų įgalintos Outlook funkcijos.",
        authRequired:
          "Pirmiausia, išsaugokite savo duomenis, o tada, kad užbaigtumėte konfigūraciją, prisijunkite prie „Microsoft“.",
        authenticateWithMicrosoft: "Patvirtinkite naudodami Microsoft",
        authenticated: "Sėkmingai prisijungta prie „Microsoft Outlook“.",
        revokeAccess: "Atšalinti prieigą",
        configured: "Nustatytas",
        searchSkills: "Paieškos įgūdžiai...",
        noSkillsFound: "Nėra atitikčių jūsų paieškai.",
        categories: {
          search: {
            title: "Paieškos ir skaitymas el. paštą",
            description:
              "Paieškokite ir skaitykite el. pašto laiškus iš savo Outlook sąrašo",
          },
          drafts: {
            title: "Pasiūlytų el. pašto laiškų",
            description: "Sukurkite, redaguo, ir valdykite el. pašto rašinius.",
          },
          send: {
            title: "Siųstis el. pašto žinutes",
            description:
              "Siųkite naujus el. laiškus arba atsakykite į pranešimus nedelskant",
          },
          account: {
            title: "Integracijos statistika",
            description:
              "Peržiūrėkite pašto dėžės statistikos ir sąskaitos informaciją.",
          },
        },
        skills: {
          getInbox: {
            title: "Peržiūrėti pašto dėžę",
            description:
              "Gaukite naujausius el. pašto laiškus iš savo Outlook sąvejos.",
          },
          search: {
            title: "Paieškos el. paštu",
            description:
              "Paieškokite el. laiškus naudodami „Microsoft Search“ sintaksę.",
          },
          readThread: {
            title: "Perskaitykite pokalbį",
            description: "Perskaitykite visą el. pašto pokalbio seką.",
          },
          createDraft: {
            title: "Sukurti projekto variantą",
            description:
              "Sukurkite naują el. pašto projekto arba atsakymo projekto į esamą pranešimą.",
          },
          updateDraft: {
            title: "Paskaitos projekto atnaujinimas",
            description: "Atnaujinkite esamą el. pašto projekto",
          },
          listDrafts: {
            title: "Paskaitų planas",
            description: "Parodykite visus projekto el. laiškus",
          },
          deleteDraft: {
            title: "Ištrinkti projekto",
            description: "Ištrinkite projekto el. laišką",
          },
          sendDraft: {
            title: "Siųstis projekto",
            description: "Siųstis jau esančią el. pašto projekto versiją",
          },
          sendEmail: {
            title: "Siųstis el. paštą",
            description:
              "Siųstinkite naują el. laišką arba atsakykite į esamą pranešimą nedelsdami.",
          },
          getMailboxStats: {
            title: "Pašto dėžės statistika",
            description:
              "Gaukite folderių skaičius ir pašto dėžutės statistikos duomenis.",
          },
        },
      },
      googleCalendar: {
        title: "„Google Kalendoriaus“ integracija",
        description:
          "Įgalinkite savo agentą, kad galėtų bendradarbiauti su „Google Calendar“ – peržiūrėti kalendorius, gauti renginių informaciją, kurti ir atnaujinti renginius bei tvarkyti patvirtimus. <a>Peržiūrėkite dokumentaciją</a>.",
        multiUserWarning:
          "„Google Kalendro“ integracija negali būti naudojama kelių vartotojų režimu dėl saugumo priežasčių. Norėdami naudoti šią funkciją, prašome išjungti kelių vartotojų režimą.",
        configuration: "„Google Kalendoriaus“ konfigūracija",
        deploymentId: "Įrenginio ID",
        deploymentIdHelp: "Jūsų „Google Apps Script“ svetainės programos ID",
        apiKey: "API raktas",
        apiKeyHelp:
          "„API raktas“, kurį konfigūravoje savo „Google Apps Script“ programoje.",
        configurationRequired:
          "Prašome nustatyti „Deployment ID“ ir API raktą, kad būtų įgalintos „Google Calendar“ funkcijos.",
        configured: "Nustatytas",
        searchSkills: "Paieškos įgūdžiai...",
        noSkillsFound: "Nėra atitikčių jūsų paieškos kriterijams.",
        categories: {
          calendars: {
            title: "Kalendoriai",
            description: "Peržiūrėkite ir valdykite savo „Google Kalendorius“.",
          },
          readEvents: {
            title: "Peržiūrėti renginius",
            description: "Peržiūrėkite ir paieškokite kalendoriaus renginių",
          },
          writeEvents: {
            title: "Sukurkite ir atnaujinkite renginius",
            description: "Sukurkite naujas renginius ir keičkite esamus",
          },
          rsvp: {
            title: "Patvirtinimų valdymas",
            description: "Valdykite savo atsakymo statusą renginiams",
          },
        },
        skills: {
          listCalendars: {
            title: "Kalendoriai",
            description:
              "Peržiūrėkite visus kalendorius, kuriuos turite arba kuriems yra prenumerata.",
          },
          getCalendar: {
            title: "Gaukite kalendoriaus detales",
            description:
              "Gaukite išsamią informaciją apie konkrečią kalendorių",
          },
          getEvent: {
            title: "Gaukite renginį",
            description: "Gaukite išsamią informaciją apie konkrečią renginį",
          },
          getEventsForDay: {
            title: "Rasti renginius šiam dienai",
            description: "Gaukite visus įvykius, numatytus konkrečią dieną.",
          },
          getEvents: {
            title: "Rodyti renginius (laiko intervalas)",
            description: "Gauti renginius už nurodytą datų intervalą",
          },
          getUpcomingEvents: {
            title: "Peržiūrėti ateinančias renginius",
            description:
              "Raskite renginius šiandien, šią savaitę arba šį mėnesį naudodami paprastus žodžius.",
          },
          quickAdd: {
            title: "Greitas renginio pridėjimas",
            description:
              "Sukurkite renginį iš natūralios kalbos (pvz., „Susitikimas rytoj 15:00 val.“)",
          },
          createEvent: {
            title: "Sukurti renginį",
            description:
              "Sukurkite naują renginį, turėdami visišką kontrolę per visas jo savybes.",
          },
          updateEvent: {
            title: "Paskelbimo atnaujinimas",
            description: "Redaguoti esamą kalendoriaus renginį",
          },
          setMyStatus: {
            title: "Nurodykite atsakymo statusą",
            description:
              "Prisitaikyti, atsisakyti arba iš esmės pritarti renginiui.",
          },
        },
      },
      scheduledJob: {
        title: "Sukurkite nurodytus užduotis",
        description:
          "Leiskite agentui kurti nuolatinės užduotės iš pokalbio (pvz., „kasdien, 9 val., peržiūrėkite mano pašto dėžę ir siųskite man el. laišką“). Šis funkcijomis galima naudotis tik vieno vartotojo režimu.",
      },
      generateImage: {
        title: "Sukurti vaizdus",
        description:
          "Leiskite agentui generuoti vaizdus iš pokalbio arba redaguoti pokalbio metu pridedamus vaizdus, naudodami jūsų konfiguruotą vaizdų generavimo paslaugą.",
        noProvider:
          "Nenustatytas joks vaizdų generavimo teikėjas, todėl šis įgūdis nepavyks, kai agentas jį naudos. Pirmiausia <a>nustatykite teikėją</a>.",
      },
    },
    mcp: {
      title: "MCP serveriai",
      "loading-from-config": "MCP serveriai kraunami iš konfigūracijos failo",
      "learn-more": "Sužinokite daugiau apie MCP serverius.",
      "no-servers-found": "MCP serverių nerasta",
      "tool-warning":
        "Norėdami pasiekti geriausią našumą, apsvarstykite galimybę išjungti nereikalingus įrankius, kad tausotumėte kontekstą.",
      "tools-enabled": "įrankiai įjungti",
      "stop-server": "Sustabdyti MCP serverį",
      "start-server": "Paleisti MCP serverį",
      "delete-server": "Ištrinti MCP serverį",
      "tool-count-warning":
        "Šis MCP serveris turi <b>{{count}} įjungtus įrankius</b>, kurie naudos kontekstą kiekviename pokalbyje.<br />Apsvarstykite galimybę išjungti nereikalingus įrankius, kad tausotumėte kontekstą.",
      "startup-command": "Paleidimo komanda",
      command: "Komanda",
      arguments: "Argumentai",
      "not-running-warning":
        "Šis MCP serveris neveikia - jis gali būti sustabdytas arba įvyko klaida jį paleidžiant.",
      "tool-call-arguments": "Įrankio iškvietimo argumentai",
    },
    settings: {
      title: "Agento įgūdžių nustatymai",
      "max-tool-calls": {
        title: "Maksimalus įrankių iškvietimų kiekis vienam atsakymui",
        description:
          "Maksimalus įrankių skaičius, kurį agentas gali iškviesti paeiliui vienam atsakymui generuoti. Tai apsaugo nuo nekontroliuojamų iškvietimų ir begalinių ciklų.",
      },
      "intelligent-skill-selection": {
        title: "Išmanusis įgūdžių pasirinkimas",
        description:
          "Įjunkite neribotą kiekį įrankių ir sumažinkite žetonų (tokens) naudojimą iki 80 % vienai užklausai — AnythingLLM automatiškai parinks tinkamus įgūdžiai kiekvienai užklausai.",
        "max-tools": {
          title: "Maksimalus įrankių kiekis",
          description:
            "Maksimalus įrankių skaičius, kurį galima parinkti kiekvienai užklausai. Rekomenduojame nustatyti didesnes reikšmes didelio konteksto modeliams.",
        },
      },
      "clarifying-questions": {
        title: "Leisk agentui klausti, kad geriau suprastų",
        "beta-badge": "BETA",
        description:
          "Įjungus šią funkciją, agentai galės sustabdyti pokalbį ir užduoti trumpas, aiškumo siekiantys klausimus, jei jūsų klausimas yra neaiškus.",
        "max-per-turn": {
          title: "Didžiausias klausimų skaičius viename turuose",
          description:
            "Kiek klausimų agentas gali užduoti vienoje apklausoje, siekiant paaiškinti dalyviams?",
        },
      },
    },
  },
  recorded: {
    title: "Darbo srities pokalbiai",
    description:
      "Tai visi įrašyti pokalbiai ir žinutės, kuriuos siuntė vartotojai, surūšiuoti pagal jų sukūrimo datą.",
    export: "Eksportuoti",
    table: {
      id: "ID",
      by: "Siuntėjas",
      workspace: "Darbo sritis",
      prompt: "Užklausa",
      response: "Atsakymas",
      at: "Išsiųsta",
    },
  },
  customization: {
    interface: {
      title: "Sąsajos nustatymai",
      description: "Nustatykite savo AnythingLLM sąsajos nustatymus.",
    },
    branding: {
      title: "Prekės ženklas",
      description:
        "Pritaikykite savo AnythingLLM instanciją naudodami savo prekės ženklą.",
      tabs: {
        identity: "Identitetas",
        colors: "Spalvos",
        sidebar: "Šoninė juosta",
        browser: "Naršyklė",
      },
    },
    chat: {
      title: "Pokalbiai",
      description: "Nustatykite savo AnythingLLM pokalbių nustatymus.",
      auto_submit: {
        title: "Automatinis balso įvesties pateikimas",
        description: "Automatiškai pateikti balso įvestį po tylos periodo",
      },
      auto_speak: {
        title: "Automatinis atsakymų įgarsinimas",
        description: "Automatiškai įgarsinti AI atsakymus",
      },
      spellcheck: {
        title: "Įjungti rašybos tikrinimą",
        description:
          "Įjungti arba išjungti rašybos tikrinimą pokalbio įvesties lauke",
      },
    },
    items: {
      theme: {
        title: "Tema",
        description: "Pasirinkite pageidaujamą programos spalvų temą.",
      },
      "show-scrollbar": {
        title: "Rodyti slinkties juostą",
        description: "Įjungti arba išjungti slinkties juostą pokalbio lange.",
      },
      "support-email": {
        title: "Pagalbos el. paštas",
        description:
          "Nustatykite pagalbos el. pašto adresą, kuriuo vartotojai galėtų kreiptis prireikus pagalbos.",
      },
      "app-name": {
        title: "Pavadinimas",
        description:
          "Nustatykite pavadinimą, kuris rodomas prisijungimo puslapyje visiems vartotojams.",
      },
      "display-language": {
        title: "Rodymo kalba",
        description:
          "Pasirinkite pageidaujamą AnythingLLM sąsajos kalbą (jei yra vertimai).",
      },
      logo: {
        title: "Prekės ženklo logotipas",
        description:
          "Įkelkite savo logotipą, kuris bus rodomas visuose puslapiuose.",
        add: "Pridėti logotipą",
        recommended: "Rekomenduojamas dydis: 800 x 200",
        remove: "Pašalinti",
        replace: "Pakeisti",
      },
      "browser-appearance": {
        title: "Naršyklės išvaizda",
        description:
          "Pritaikykite naršyklės kortelės išvaizdą ir pavadinimą, kai programa atidaryta.",
        tab: {
          title: "Pavadinimas",
          description:
            "Nustatykite kortelės pavadinimą, kai programa atidaryta naršyklėje.",
        },
        favicon: {
          title: "Favicon",
          description: "Naudokite savo piktogramą naršyklės kortelei.",
        },
      },
      "sidebar-footer": {
        title: "Šoninės juostos apačios elementai",
        description:
          "Pritaikykite elementus, rodomus šoninės juostos apačioje.",
        icon: "Piktograma",
        link: "Nuoroda",
      },
      "render-html": {
        title: "Atvaizduoti HTML pokalbyje",
        description:
          "Atvaizduoti HTML kodą asistento atsakymuose.\nTai gali užtikrinti geresnę atsakymų vizualinę kokybę, tačiau taip pat gali kelti saugumo riziką.",
      },
      "disable-auto-scroll": {
        title: "Išjunkite automatinį rolį",
        description:
          "Išjunkite automatinį skryptą į apačią, kai gaunamos naujos žinios.",
      },
      palette: {
        title: "Spalvų paleta",
        description:
          "Pasirinkite spalvų paletę. Ji tinka tiek šviesiam, tiek tamsiam režimui.",
        enforced:
          "Jūsų administratorius nustatė šios instancijos spalvų paletę.",
        "default-badge": "Numatytasis",
      },
      "instance-palettes": {
        title: "Spalvų paletės",
        description:
          "Spustelėkite paletę, kad ji taptų numatytąja visiems šios instancijos naudotojams. Pasirinktines paletes sudaro pagrindinė spalva, kuria nuspalvinamas fonas, šoninė juosta ir turinys, ir akcento spalva mygtukams bei nuorodoms.",
        new: "Nauja spalvų paleta",
        edit: "Redaguoti paletę",
        delete: "Ištrinti paletę",
        name: "Paletės pavadinimas",
        "name-required": "Pavadinkite paletę.",
        colors: {
          main: "Pagrindinė spalva",
          accent: "Akcento spalva",
        },
        "preview-note":
          "Pakeitimai peržiūrimi visoje programoje ir išsaugomi spustelėjus „Atlikta“.",
        done: "Atlikta",
        cancel: "Atšaukti",
        enforce: "Taikyti numatytąją paletę",
        "enforce-description":
          "Visi šios instancijos naudotojai naudoja numatytąją paletę ir negali jos pakeisti.",
        "save-failed": "Nepavyko išsaugoti spalvų palečių: {{error}}",
      },
    },
  },
  api: {
    title: "API raktai",
    description:
      "API raktai leidžia programiškai pasiekti ir valdyti šią AnythingLLM instanciją.",
    link: "Skaityti API dokumentaciją",
    generate: "Generuoti naują API raktą",
    empty: "API raktų nerasta",
    actions: "Veiksmai",
    messages: {
      error: "Klaida: {{error}}",
    },
    modal: {
      title: "Sukurti naują API raktą",
      cancel: "Atšaukti",
      close: "Uždaryti",
      create: "Sukurti API raktą",
      helper:
        "Sukūrus API raktą, jį galima naudoti programiškai pasiekti ir konfigūruoti šį AnythingLLM egzempliorių.",
      name: {
        label: "Pavadinimas",
        placeholder: "Produkcinė integracija",
        helper:
          "Neprivaloma. Naudokite aiškų pavadinimą, kad vėliau lengvai atpažintumėte šį raktą.",
      },
      editTitle: "Redaguoti API rakto teises",
      save: "Išsaugoti",
      scope: {
        label: "Teisės",
        helper: {
          full: "Gali pasiekti ir valdyti viską šiame egzemplioriuje.",
          chat: "Kalbėtis su darbo sritimis ir gijose, pradėti naujas gijas ir skaityti pokalbių istoriją.",
          workspace:
            "Atnaujinti arba ištrinti darbo sritis, jų įterptus dokumentus ir gijas. Pokalbiams reikia teisės „Pokalbiai“.",
          documents:
            "Įkelti, skaityti ir tvarkyti dokumentus bendroje dokumentų saugykloje. Raktas, apribotas konkrečiomis darbo sritimis, gali įkelti tik į tas darbo sritis.",
          openai:
            "Naudoti su OpenAI suderinamus galinius taškus, įskaitant Chat completions su rakto darbo sritimis.",
          embeds: "Valdyti pokalbių įskiepius ir skaityti jų pokalbius.",
          mcp: "Rodyti, paleisti, sustabdyti ir pašalinti MCP serverius bei įjungti ar išjungti jų įrankius. Serveriui pridėti ar redaguoti reikia „Visiškos prieigos“.",
          users:
            "Valdyti vartotojus, kvietimus ir narystę darbo srityse. Negali kurti ar keisti administratorių.",
          sso: "Išduoti prisijungimo žetonus, su kuriais galima prisijungti kaip bet kuris vartotojas, įskaitant administratorius. Laikykite šį raktą visiškos prieigos raktu.",
        },
      },
      workspaces: {
        label: "Apriboti konkrečiomis darbo sritimis",
        placeholder: "Pasirinkite darbo sritis",
        empty: "Darbo sričių nerasta",
        helper: "Jei neapribota, rakto teisės galioja visoms darbo sritims.",
        instanceWide:
          "Šios teisės veikia visą egzempliorių ir neapsiriboja pasirinktomis darbo sritimis: {{scopes}}",
      },
    },
    row: {
      copy: "Kopijuoti API raktą",
      copied: "Nukopijuota",
      unnamed: "--",
      deleteConfirm:
        "Ar tikrai norite išjungti šį API raktą?\nPo to jo nebebus galima naudoti.\n\nŠio veiksmo atšaukti negalima.",
      edit: "Redaguoti teises",
      noScopes: "Teisių nėra",
      noWorkspaces: "Darbo sričių nėra",
    },
    table: {
      name: "Pavadinimas",
      key: "API raktas",
      by: "Sukūrė",
      created: "Sukurta",
      scope: "Teisės",
    },
    scopes: {
      full: "Visiška prieiga",
      chat: "Pokalbiai",
      workspace: "Darbo sritys",
      documents: "Dokumentai",
      openai: "Suderinama su OpenAI",
      embeds: "Pokalbių įskiepiai",
      mcp: "MCP serveriai",
      users: "Vartotojai",
      sso: "SSO",
    },
  },
  llm: {
    title: "LLM pasirinkimas",
    description:
      "Tai jūsų pasirinkto LLM pokalbių ir vektorių kūrimo tiekėjo duomenys ir nustatymai. Svarbu, kad šie raktai būtų aktualūs ir teisingi, kitaip AnythingLLM neveiks tinkamai.",
    provider: "LLM tiekėjas",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Azure paslaugos galinis taškas (Endpoint)",
        api_key: "API raktas",
        chat_deployment_name: "Chat diegimo pavadinimas",
        chat_model_token_limit: "Chat modelio žetonų (Token) limitas",
        model_type: "Modelio tipas",
        model_type_tooltip:
          "Jei jūsų diegimas naudoja mąstymo modelį (o1, o1-mini, o3-mini ir kt.), nustatykite „Reasoning“. Priešingu atveju jūsų užklausos gali nepavykti.",
        default: "Numatytasis",
        reasoning: "Mąstymo (Reasoning)",
        agent_api: "Agento API",
        agent_api_tooltip:
          "API, naudojama agento užklausoms. Palikite Chat Completions, nebent jūsų diegimui reikia Responses API (pvz., GPT-6 su įrankiais). Ne visi modeliai ar regionai palaiko Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
      },
    },
  },
  transcription: {
    title: "Transkripcijos modelio pasirinkimas",
    description:
      "Tai jūsų pageidaujamo transkripcijos modelio tiekėjo duomenys ir nustatymai. Svarbu, kad šie raktai būtų aktualūs ir teisingi, kitaip medijos failai ir garsas nebus transkribuojami.",
    provider: "Transkripcijos tiekėjas",
    "warn-start":
      "Naudojant vietinį Whisper modelį įrenginiuose su ribotu RAM ar CPU kiekiu, AnythingLLM gali sulėtėti apdorojant medijos failus.",
    "warn-recommend": "Rekomenduojame bent 2 GB RAM ir įkelti failus <10 MB.",
    "warn-end":
      "Integruotas modelis bus automatiškai atsisiųstas pirmo naudojimo metu.",
  },
  embedding: {
    title: "Vektorių kūrimo (Embedding) pasirinkimas",
    "desc-start":
      "Naudojant LLM, kuris natūraliai nepalaiko vektorių kūrimo variklio - jums gali tekti papildomai nurodyti duomenis tekstui paversti vektoriais.",
    "desc-end":
      "Vektorių kūrimas (embedding) yra procesas, paverčiantis tekstą skaitmeniniais vektoriais. Šie duomenys reikalingi norint paversti jūsų failus ir užklausas į formatą, kurį AnythingLLM gali apdoroti.",
    provider: {
      title: "Vektorių tiekėjas",
    },
  },
  text: {
    title: "Teksto skaidymo ir fragmentavimo nustatymai",
    "desc-start":
      "Kartais galite norėti pakeisti numatytąjį būdą, kaip nauji dokumentai skaidomi į fragmentus prieš įkeliant juos į vektorių duomenų bazę.",
    "desc-end":
      "Šį nustatymą turėtumėte keisti tik jei suprantate, kaip veikia teksto skaidymas ir kokie jo šalutiniai poveikiai.",
    size: {
      title: "Teksto fragmento dydis",
      description:
        "Tai maksimalus simbolių skaičius, kuris gali būti viename vektoriuje.",
      recommend: "Maksimalus vektorių modelio ilgis yra",
    },
    overlap: {
      title: "Teksto fragmentų persidengimas",
      description:
        "Tai maksimalus simbolių kiekis, kuris persidengia tarp dviejų gretimų teksto fragmentų.",
    },
  },
  vector: {
    title: "Vektorių duomenų bazė",
    description:
      "Tai nustatymai, kaip veiks jūsų AnythingLLM instancija. Svarbu, kad šie duomenys būtų aktualūs ir teisingi.",
    provider: {
      title: "Vektorių duomenų bazės tiekėjas",
      description: "LanceDB papildomos konfigūracijos nereikia.",
    },
  },
  embeddable: {
    title: "Įterpiami pokalbių valdikliai",
    description:
      "Įterpiami pokalbių valdikliai yra viešos pokalbių sąsajos, susietos su viena darbo sritimi. Tai leidžia kurti darbo sritis, kurias vėliau galite paskelbti pasauliui.",
    create: "Sukurti įskiepį",
    table: {
      workspace: "Darbo sritis",
      chats: "Išsiųsti pokalbiai",
      active: "Aktyvūs domenai",
      created: "Sukurta",
    },
  },
  "embed-chats": {
    title: "Įterptų valdiklių pokalbių istorija",
    export: "Eksportuoti",
    description:
      "Tai visi įrašyti pokalbiai ir žinutės iš bet kurio jūsų paskelbto įskiepio.",
    table: {
      embed: "Įskiepis",
      sender: "Siuntėjas",
      message: "Žinutė",
      response: "Atsakymas",
      at: "Išsiųsta",
      feedback: "Atsiliepimai",
    },
  },
  security: {
    title: "Saugumas",
    multiuser: {
      title: "Daugiavartotojiškas režimas",
      description:
        "Paruoškite savo instanciją komandiniam darbui įjungdami daugiavartotojišką režimą.",
      enable: {
        "is-enable": "Daugiavartotojiškas režimas įjungtas",
        enable: "Įjungti daugiavartotojišką režimą",
        description:
          "Pagal numatytuosius nustatymus būsite vienintelis administratorius. Kaip administratorius turėsite sukurti paskyras visiems naujiems vartotojams ar administratoriams. Nepraraskite slaptažodžio, nes tik administratorius gali juos atstatyti.",
        username: "Administratoriaus vartotojo vardas",
        password: "Administratoriaus slaptažodis",
      },
    },
    password: {
      title: "Apsauga slaptažodžiu",
      description:
        "Apsaugokite savo AnythingLLM instanciją slaptažodžiu. Jei jį pamiršite, atkūrimo būdo nėra, todėl būtinai jį išsisaugokite.",
      "password-label": "Sistemos slaptažodis",
    },
  },
  event: {
    title: "Įvykių žurnalas",
    description:
      "Peržiūrėkite visus šioje instancijoje vykstančius veiksmus ir įvykius stebėjimui.",
    clear: "Išvalyti įvykių žurnalą",
    table: {
      type: "Įvykio tipas",
      user: "Vartotojas",
      occurred: "Įvyko",
    },
  },
  privacy: {
    title: "Privatumas ir duomenų tvarkymas",
    description:
      "Tai jūsų konfigūracija, kaip prijungti trečiųjų šalių tiekėjai ir AnythingLLM tvarko jūsų duomenis.",
    anonymous: "Anoniminė telemetrija įjungta",
  },
  connectors: {
    "search-placeholder": "Ieškoti duomenų jungčių",
    "no-connectors": "Duomenų jungčių nerasta.",
    obsidian: {
      vault_location: "Vault vieta",
      vault_description:
        "Pasirinkite savo Obsidian vault aplanką, kad importuotumėte visus užrašus ir jų sąsajas.",
      selected_files: "Rasta {{count}} markdown failų",
      importing: "Importuojama...",
      import_vault: "Importuoti Vault",
      processing_time: "Tai gali užtrukti priklausomai nuo jūsų vault dydžio.",
      vault_warning:
        "Norėdami išvengti konfliktų, įsitikinkite, kad jūsų Obsidian vault šiuo metu nėra atidarytas.",
    },
    github: {
      name: "GitHub repozitorija",
      description:
        "Vienu spustelėjimu importuokite visą viešą arba privačią GitHub repozitoriją.",
      URL: "GitHub repozitorijos URL",
      URL_explained: "GitHub repozitorijos, kurią norite nuskaityti, adresas.",
      token: "GitHub prieigos raktas",
      optional: "neprivaloma",
      token_explained: "Prieigos raktas, skirtas išvengti užklausų limitų.",
      token_explained_start: "Be ",
      token_explained_link1: "Asmeninio prieigos rakto",
      token_explained_middle:
        ", GitHub API gali apriboti nuskaitomų failų skaičių. Galite ",
      token_explained_link2: "sukurti laikiną prieigos raktą",
      token_explained_end: " šiai problemai išspręsti.",
      ignores: "Ignoruojami failai",
      git_ignore:
        "Sąrašas .gitignore formatu, skirtas ignoruoti konkrečius failus nuskaitymo metu. Po kiekvieno įrašo paspauskite Enter.",
      task_explained:
        "Baigus, visi failai bus prieinami įkėlimui į darbo sritis per dokumentų pasirinkimo langą.",
      branch: "Šaka (branch), iš kurios norite nuskaityti failus.",
      branch_loading: "-- kraunamos prieinamos šakos --",
      branch_explained: "Šaka, iš kurios norite nuskaityti failus.",
      token_information:
        "Neužuodę <b>GitHub prieigos rakto</b> ši duomenų jungtis galės nuskaityti tik <b>aukščiausio lygio</b> repozitorijos failus dėl GitHub viešų API užklausų limitų.",
      token_personal:
        "Gaukite nemokamą asmeninį prieigos raktą savo GitHub paskyroje čia.",
    },
    gitlab: {
      name: "GitLab repozitorija",
      description:
        "Vienu spustelėjimu importuokite visą viešą arba privačią GitLab repozitoriją.",
      URL: "GitLab repozitorijos URL",
      URL_explained: "GitLab repozitorijos, kurią norite nuskaityti, adresas.",
      token: "GitLab prieigos raktas",
      optional: "neprivaloma",
      token_description:
        "Pasirinkite papildomus elementus, kuriuos norite gauti iš GitLab API.",
      token_explained_start: "Be ",
      token_explained_link1: "Asmeninio prieigos rakto",
      token_explained_middle:
        ", GitLab API gali apriboti nuskaitomų failų skaičių. Galite ",
      token_explained_link2: "sukurti laikiną prieigos raktą",
      token_explained_end: " šiai problemai išspręsti.",
      fetch_issues: "Importuoti „Issues“ kaip dokumentus",
      ignores: "Ignoruojami failai",
      git_ignore:
        "Sąrašas .gitignore formatu, skirtas ignoruoti konkrečius failus nuskaitymo metu. Po kiekvieno įrašo paspauskite Enter.",
      task_explained:
        "Baigus, visi failai bus prieinami įkėlimui į darbo sritis per dokumentų pasirinkimo langą.",
      branch: "Šaka, iš kurios norite nuskaityti failus",
      branch_loading: "-- kraunamos prieinamos šakos --",
      branch_explained: "Šaka, iš kurios norite nuskaityti failus.",
      token_information:
        "Neužuodę <b>GitLab prieigos rakto</b> ši duomenų jungtis galės nuskaityti tik <b>aukščiausio lygio</b> repozitorijos failus dėl GitLab viešų API užklausų limitų.",
      token_personal:
        "Gaukite nemokamą asmeninį prieigos raktą savo GitLab paskyroje čia.",
    },
    youtube: {
      name: "YouTube transkripcija",
      description:
        "Importuokite viso YouTube vaizdo įrašo transkripciją iš nuorodos.",
      URL: "YouTube vaizdo įrašo URL",
      URL_explained_start:
        "Įveskite bet kurio YouTube vaizdo įrašo URL transkripcijai gauti. Vaizdo įrašas privalo turėti ",
      URL_explained_link: "subtitrus",
      URL_explained_end: ".",
      task_explained:
        "Baigus, transkripcija bus prieinama įkėlimui į darbo sritis per dokumentų pasirinkimo langą.",
    },
    "website-depth": {
      name: "Masinis nuorodų nuskaitymas",
      description:
        "Nuskaitykite svetainę ir jos sub-nuorodas iki tam tikro gylio.",
      URL: "Svetainės URL",
      URL_explained: "Svetainės, kurią norite nuskaityti, URL.",
      depth: "Nuskaitymo gylis",
      depth_explained:
        "Tai yra sub-nuorodų lygių skaičius, kuriuos programa turėtų sekti nuo pradinio URL.",
      max_pages: "Maksimalus puslapių skaičius",
      max_pages_explained: "Maksimalus nuskaitomų nuorodų skaičius.",
      task_explained:
        "Baigus, visas nuskaitytas turinys bus prieinamas įkėlimui į darbo sritis per dokumentų pasirinkimo langą.",
    },
    confluence: {
      name: "Confluence",
      description: "Vienu spustelėjimu importuokite visą Confluence puslapį.",
      deployment_type: "Confluence diegimo tipas",
      deployment_type_explained:
        "Nurodykite, ar jūsų Confluence instancija yra Atlassian debesyje, ar savarankiškai talpinama.",
      base_url: "Confluence bazinis URL",
      base_url_explained: "Tai yra jūsų Confluence erdvės bazinis URL.",
      space_key: "Confluence erdvės raktas",
      space_key_explained:
        "Tai yra Confluence instancijos erdvės raktas, kuris bus naudojamas. Paprastai prasideda ~",
      username: "Confluence vartotojo vardas",
      username_explained: "Jūsų Confluence vartotojo vardas",
      auth_type: "Confluence autentifikacijos tipas",
      auth_type_explained:
        "Pasirinkite autentifikacijos tipą, kurį norite naudoti prieigai prie Confluence puslapių.",
      auth_type_username: "Vartotojo vardas ir prieigos raktas",
      auth_type_personal: "Asmeninis prieigos raktas",
      token: "Confluence prieigos raktas",
      token_explained_start:
        "Autentifikacijai turite pateikti prieigos raktą. Jį sugeneruoti galite",
      token_explained_link: "čia",
      token_desc: "Prieigos raktas autentifikacijai",
      pat_token: "Confluence asmeninis prieigos raktas",
      pat_token_explained: "Jūsų Confluence asmeninis prieigos raktas.",
      bypass_ssl: "Praleisti SSL sertifikato patikrą",
      bypass_ssl_explained:
        "Įjunkite šią parinktį, jei norite praleisti SSL sertifikato patikrą savarankiškai talpinamoms Confluence instancijoms su savarankiškai pasirašytu sertifikatu",
      task_explained:
        "Baigus, puslapio turinys bus prieinamas įkėlimui į darbo sritis per dokumentų pasirinkimo langą.",
    },
    manage: {
      documents: "Dokumentai",
      "data-connectors": "Duomenų jungtys",
    },
    directory: {
      "my-documents": "Mano dokumentai",
      "new-folder": "Naujas aplankas",
      "total-documents_one": "{{count}} dokumentas",
      "total-documents_other": "{{count}} dokumentai",
      "search-document": "Ieškoti dokumento",
      "no-documents": "Dokumentų nėra",
      "move-workspace": "Perkelti į darbo sritį",
      "delete-confirmation":
        "Ar tikrai norite ištrinti šiuos failus ir aplankus?\nTai pašalins failus iš sistemos ir automatiškai pašalins juos iš visų esamų darbo sričių.\nŠis veiksmas yra negrįžtamas.",
      "removing-message":
        "Šalinama {{count}} dokumentų ir {{folderCount}} aplankų. Palaukite.",
      "move-success": "Sėkmingai perkelta {{count}} dokumentų.",
      no_docs: "Dokumentų nėra",
      select_all: "Žymėti viską",
      deselect_all: "Atžymėti viską",
      remove_selected: "Šalinti pažymėtus",
      save_embed: "Išsaugoti ir kurti vektorius",
      "search-results_one": "{{count}} rezultatas",
      "search-results_other": "{{count}} rezultatai",
      "in-workspace": "Darbo zonoje",
      "upload-files": "Įkelti failus",
      "add-link": "Įtraukti nuorodą",
      "selected-count_one": "{{count}} pasirinkta",
      "selected-count_other": "{{count}} pasirinkta",
      "move-to-folder": "Perkelkite į katalogą",
      "ready-to-embed_one": "Failas {{count}} yra pasiruošęs įdiegti.",
      "ready-to-embed_other": "Failai {{count}} pasiruošę įdiegti",
      "add-to-queue": "Pridėti į eilę",
      staged: "Pasirinkite įdiegimo variantą",
      pinned: "Įtrauktas į viršinį pavadinimą",
      watching: "Žiūrėti",
      pin: "Įterpti į darbo srę",
      unpin: "Ištrink iš darbo vietos",
      watch: "Budkite dėmesingi pokyčiams",
      unwatch: "Nutraukite stebėjimą",
      "remove-from-workspace": "Pašalinti iš darbo vietos",
    },
    upload: {
      "processor-offline": "Dokumentų procesorius nepasiekiamas",
      "processor-offline-desc":
        "Šiuo metu negalime įkelti jūsų failų, nes dokumentų procesorius nepasiekiamas. Bandykite vėliau.",
      "click-upload": "Spustelėkite, kad įkeltumėte, arba įtempkite",
      "file-types":
        "palaiko tekstinius failus, csv, skaičiuokles, garso failus ir dar daugiau!",
      "or-submit-link": "arba pateikite nuorodą",
      "placeholder-link": "https://pavyzdys.lt",
      fetching: "Atsiunčiama...",
      "fetch-website": "Gauti svetainę",
      "privacy-notice":
        "Šie failai bus įkelti į dokumentų procesorių, veikiantį šioje AnythingLLM instancijoje. Šie failai nėra siunčiami ar bendrinami su trečiosiomis šalimis.",
    },
    pinning: {
      what_pinning: "Kas yra dokumento prisegimas?",
      pin_explained_block1:
        "Kai <b>prisegate</b> dokumentą AnythingLLM sistemoje, mes įtrauksime visą dokumento turinį į jūsų užklausos langą, kad jūsų LLM jį visiškai suprastų.",
      pin_explained_block2:
        "Tai geriausiai veikia su <b>didelio konteksto modeliais</b> arba mažais failais, kurie yra labai svarbūs žinių bazei.",
      pin_explained_block3:
        "Jei pagal numatytuosius nustatymus negaunate pageidaujamų atsakymų iš AnythingLLM, prisegimas yra puikus būdas gauti aukštesnės kokybės atsakymus vienu spustelėjimu.",
      accept: "Gerai, supratau",
    },
    watching: {
      what_watching: "Ką daro dokumento stebėjimas?",
      watch_explained_block1:
        "Kai <b>stebite</b> dokumentą AnythingLLM sistemoje, mes <i>automatiškai</i> sinchronizuosime jūsų dokumento turinį iš originalaus šaltinio reguliariais intervalais. Tai automatiškai atnaujins turinį kiekvienoje darbo srityje, kurioje šis failas yra valdomas.",
      watch_explained_block2:
        "Ši funkcija šiuo metu palaiko internetinį turinį ir nebus prieinama rankiniu būdu įkeltiems dokumentams.",
      watch_explained_block3_start:
        "Galite valdyti, kokie dokumentai yra stebimi, ",
      watch_explained_block3_link: "Failų vadybininko",
      watch_explained_block3_end: " administratoriaus peržiūroje.",
      accept: "Gerai, supratau",
    },
    gitea: {
      name: "„Gitea“ repozitorija",
      description:
        "Įtraukite visą viešą arba privataus repozitorijos iš bet kurios „Gitea“ instanso vienu spusteliu.",
      URL: "„Gitea“ repozitorijos URL",
      URL_explained:
        "Repo URL, kurį norite importuoti į savo „Gitea“ instanciją – palaikomos ir saviname serverio instancijoje esančios repoziatorijos.",
      token: "„Gitea“ prieigos žetonas",
      optional: "Neprivaloma",
      token_explained:
        "Reikia naudoti API raktą, kad būtų galima pasiekti privatius repozitorijus arba repozitorijų sąrašus, kuriems reikalinga autentifikacija.",
      token_explained_start: "Be to",
      token_explained_link1: "Prisijimo žymė",
      token_explained_end:
        "„Gitea“ instancija, kurios duomenys yra prieinami publikai, gali būti surinkti tik iš šių vietų.",
      ignores: "Failas ignoruoja",
      git_ignore:
        'Sąrašas `.gitignore` formate, skirtas ignoruoti konkrečius failus renkant informaciją. Spustelėkite "Enter" po kiekvieno elemento, kurį norite išsaugoti.',
      task_explained:
        "Vienas baigęs, visi failai bus prieinami įdiegti į darbo vietų dokumentų pasirinkimo programinę įrangą.",
      branch: "Šalį, iš kurio norite gauti failus.",
      branch_loading: "– Naudojamos galimos versijos –",
      branch_explained: "Šaką, iš kurios norite gauti failus.",
      token_information:
        "Jei neįvesite <b>Gitea prieigos žymę</b>, šis duomenų jungiklis galės rinkti failus iš repozitorijų, kurie yra <b>prieinami viešai</b> jūsų Gitea instancijoje.",
    },
  },
  chat_window: {
    preset_compact_description:
      "Apibendrinkite šį pokalbį, kad atlaisvintumėte jo konteksto langą.",
    compaction: {
      compact_chat: "Apibendrinti pokalbį ir atlaisvinti vietos",
      summarized: "Pokalbis apibendrintas",
      tokens: "~{{tokens}} žetonų",
      summarizing: "Pokalbio apibendrinimas...",
      summarizing_step: "Pokalbio apibendrinimas ({{step}} iš {{steps}})...",
      title: "Pokalbio santrauka",
      description:
        "Aukščiau esančios žinutės vis dar rodomos, tačiau modeliui vietoje jų pateikiama ši santrauka.",
      chats_summarized: "Apibendrinti pokalbiai",
      tokens_saved: "Sutaupyti žetonai",
      before: "Prieš",
      after: "Po",
      stopped:
        "Apibendrinimas buvo sustabdytas. Jūsų pokalbis nebuvo pakeistas.",
      failed: "Pokalbio apibendrinti nepavyko.",
    },
    loading_chat_history: "Įkeliama pokalbių istorija...",
    loading_chat_recalling: "Atkuriu mūsų pokalbį...",
    loading_chat_remembering: "Prisimenu, apie ką kalbėjome...",
    attachments_processing: "Priedai apdorojami. Palaukite...",
    send_message: "Rašyti žinutę",
    attach_file: "Pridėti failą prie šio pokalbio",
    text_size: "Keisti teksto dydį.",
    microphone: "Įgarsinti savo užklausą.",
    send: "Siųsti užklausą į darbo sritį",
    tts_speak_message: "Garsinis žinutės skaitymas",
    copy: "Kopijuoti",
    regenerate: "Sugeneruoti iš naujo",
    regenerate_response: "Sugeneruoti atsakymą iš naujo",
    good_response: "Geras atsakymas",
    more_actions: "Daugiau veiksmų",
    sources: "Šaltiniai",
    source_count_one: "{{count}} nuoroda",
    source_count_other: "{{count}} nuorodos",
    document: "Dokumentas",
    similarity_match: "atitikimas",
    fork: "Atskirti (Fork)",
    delete: "Ištrinti",
    cancel: "Atšaukti",
    submit: "Pateikti",
    edit_prompt: "Redaguoti užklausą",
    edit_response: "Redaguoti atsakymą",
    edit_info_user:
      "„Pateikti“ sugeneruoja DI atsakymą iš naujo. „Išsaugoti“ atnaujina tik jūsų žinutę.",
    edit_info_assistant:
      "Jūsų pakeitimai bus išsaugoti tiesiogiai šiame atsakyme.",
    see_less: "Rodyti mažiau",
    see_more: "Rodyti daugiau",
    preset_reset_description:
      "Išvalyti pokalbių istoriją ir pradėti naują pokalbį",
    add_new_preset: " Pridėti naują šabloną",
    add_new: "Pridėti naują",
    edit: "Redaguoti",
    publish: "Paskelbti",
    stop_generating: "Sustabdyti atsakymo generavimą",
    command: "Komanda",
    your_command: "tavo-komanda",
    placeholder_prompt:
      "Tai yra turinis, kuris bus pridėtas prieš jūsų užklausą.",
    description: "Aprašymas",
    placeholder_description: "Atsako eilėraščiu apie LLM.",
    save: "Išsaugoti",
    small: "Mažas",
    normal: "Normalus",
    large: "Didelis",
    tools: "Įrankiai",
    text_size_label: "Teksto dydis",
    select_model: "Pasirinkti modelį",
    slash_commands: "Komandos su „/“",
    agent_skills: "Agento įgūdžiai",
    manage_agent_skills: "Valdyti agento įgūdžius",
    start_agent_session: "Pradėti agento sesiją",
    agent_skills_disabled_in_session:
      "Negalima keisti įgūdžių aktyvios agento sesijos metu. Naudokite /exit, kad pirmiausia užbaigtumėte sesiją.",
    use_agent_session_to_use_tools:
      "Įrankius pokalbyje galite naudoti pradėdami agento sesiją su „@agent“ savo užklausos pradžioje.",
    workspace_llm_manager: {
      search: "Paieška",
      loading_workspace_settings: "Kraunami darbo srities nustatymai...",
      available_models: "Prieinami modeliai tiekėjui {{provider}}",
      available_models_description:
        "Pasirinkite modelį, kurį naudosite šiai darbo sričiai.",
      save: "Naudoti šį modelį",
      saving: "Nustatomas modelis kaip numatytasis darbo sričiai...",
      missing_credentials: "Šiam tiekėjui trūksta duomenų!",
      missing_credentials_description: "Nustatyti dabar",
    },
    agent_invocation: {
      model_wants_to_call: "Modelis nori paskambinti",
      approve: "Patvirtinti",
      reject: "Atmetti",
      always_allow: "Visada būkite pasiruošę {{skillName}}",
      tool_call_was_approved: "Įrankių užsakymas buvo patvirtintas.",
      tool_call_was_rejected: "Klausimas dėl įrankio buvo atmetamas.",
      clarifying_skip: "Leisk agentui spręsti",
      clarifying_submit: "Siųstis",
      clarifying_skipped: "Jūs paliekate sprendimą agentui.",
      clarifying_timeout: "Atšiauotas atsakymas.",
      clarifying_pagination: "{{current}} iš {{total}}",
      clarifying_prev_aria: "Ankstesnis klausimas",
      clarifying_next_aria: "Kitas klausimas",
      clarifying_close_aria: "Užverti ir perleisti",
      clarifying_other: "Kiti",
      clarifying_other_placeholder: "Įveskite savo atsakymą",
      batch_progress: "{{answered}} iš {{total}} atsakė",
      batch_skip_this: "Prisijungti",
      batch_submit_all: "Siųst viską",
      batch_next: "Toliau",
      answer_skipped: "[naudotojas praleido]",
      email: {
        send_title: "Siųsti el. laišką",
        reply_title: "Siųsti atsakymą",
        draft_title: "Sukurti juodraštį",
        draft_reply_title: "Sukurti atsakymo juodraštį",
        update_draft_title: "Atnaujinti juodraštį",
        send_draft_title: "Siųsti juodraštį",
        via_provider: "per {{provider}}",
        to: "Kam:",
        subject: "Tema:",
        add_recipient: "Pridėti gavėją",
        remove_recipient: "Pašalinti {{email}}",
        edit: "Redaguoti",
        done: "Atlikta",
        deny: "Atmesti",
        sent_to: "Kam: {{recipients}}",
        sent: "Išsiųsta",
        saved_to: "Juodraštis išsaugotas · Kam: {{recipients}}",
        saved: "Juodraštis išsaugotas",
        attachment_one: "Priedai: {{count}}",
        attachment_other: "Priedai: {{count}}",
        not_sent_denied: "Neišsiųsta · agentui liepta sustoti",
        not_sent_timeout: "Neišsiųsta · laiku negautas atsakymas",
        not_saved_denied: "Neišsaugota · agentui liepta sustoti",
        not_saved_timeout: "Neišsaugota · laiku negautas atsakymas",
        show_preview: "Rodyti laišką",
        hide_preview: "Slėpti laišką",
      },
    },
    custom_skills: "Individualūs įgūdžiai",
    agent_flows: "Agentų srautai",
    no_tools_found: "Nėra rasti atitikusių įrankių.",
    loading_mcp_servers: "Įkrauname MCP serverius...",
    app_integrations: "Programų integracijos",
    sub_skills: "Pagrindinės įgūdžios",
    memories: {
      title: "Atmintys",
      empty:
        "Kol kas atminčių nėra. Galite paprašyti agento ką nors prisiminti arba",
      empty_cta: "sukurti naują atmintį",
      tab_workspace: "Darbo zona",
      tab_global: "Pasaulinis",
      auto_extraction: {
        label: "Automatinės atminimo saugojimo sistemos",
        description:
          "Įgalinkite savo asistentą automatiškai kurti atminimo, dirbdamas fone.",
      },
      menu: {
        edit: "Redaguoti",
        delete: "Šalinti",
        move_to_global: "Perėjimas į pasaulinį lygį",
        move_to_workspace: "Perkelkite į darbo vietą",
      },
      modal: {
        create_title: "Sukurkite atmintį",
        edit_title: "Redaguoti atmintį",
        create_description:
          'Atmintis turėtų būti vienas, glaustas sakinys. Pavyzdžiui: "Naudotojas preferuoja Pythoną, o ne JavaScriptą".',
        edit_description: "Atnaujink šios informacijos turinį.",
        label: "Atmintis",
        placeholder:
          "Pavyzdžiui, vartotojo vardas yra Joe, vartotojas dirba „AnythingLLM“ sistemoje ir pan.",
        create: "Sukurti",
        save: "Įrašyti",
        cancel: "Atšaukti",
      },
    },
    stt_unsupported: "Mikrofonas negali būti naudojamas šioje naršyklėje.",
    stt_mic_denied:
      "Nepavyko prisijungti prie mikrofoną. Prašome suteikti leidimą ir pabandyti dar kartą.",
    stt_transcription_failed: "Transkripcija nepavyko: {{error}}",
    export: "Eksporteri pokalbį kaip…",
    exporting: "Eksporteris...",
    preset_img_description: "Sukurkite vaizdą iš teksto instrukcijos",
    generating_response: "Sukurti atsakymą",
    response_failed: "Nepavyko atsakyti į pranešimą.",
    response_failed_reason: "Priežastis: {{reason}}",
    thought_in_progress: "„Modelis mąstė…“",
    thoughts: "Mintys",
    leave_generating: {
      title: "Ar sustabdyti atsakymo generavimą?",
      description:
        "Jūs šiuo metu pasirenkate išeiti iš šio pokalbio, o tai sustabdys modelį ir jį nebegalės atnaujinti.",
      cancel: "Anuliu",
      confirm: "Toliau",
    },
    context_window: {
      title: "Konteksto langas",
      usage: "{{used}} / {{window}} žetonų",
      estimates: "Žetonų skaičius yra apytikslis.",
      parts: {
        system: "Sistemos nurodymai",
        tools: "Įrankių apibrėžimai",
        chat: "Pokalbio žinutės",
        files: "Failai ir dokumentai",
        other: "Kita (įrankių ir paieškos rezultatai, atsiminimai)",
      },
      attached_files: "Pridėti failai ({{count}})",
      tokens: "{{tokens}} žetonų",
      no_files: "Failų nepridėta",
    },
  },
  profile_settings: {
    edit_account: "Redaguoti paskyrą",
    profile_picture: "Profilio nuotrauka",
    remove_profile_picture: "Pašalinti profilio nuotrauką",
    username: "Vartotojo vardas",
    new_password: "Naujas slaptažodis",
    password_description: "Slaptažodis turi būti bent 8 simbolių ilgio",
    cancel: "Atšaukti",
    update_account: "Atnaujinti paskyrą",
    theme: "Temos nustatymas",
    language: "Pageidaujama kalba",
    failed_upload: "Nepavyko įkelti profilio nuotraukos: {{error}}",
    upload_success: "Profilio nuotrauka įkelta.",
    failed_remove: "Nepavyko pašalinti profilio nuotraukos: {{error}}",
    profile_updated: "Profilis atnaujintas.",
    failed_update_user: "Nepavyko atnaujinti vartotojo: {{error}}",
    account: "Paskyra",
    support: "Pagalba",
    signout: "Atsijungti",
  },
  "keyboard-shortcuts": {
    title: "Klaviatūros trumpiniai",
    shortcuts: {
      settings: "Atidaryti nustatymus",
      workspaceSettings: "Atidaryti esamos darbo srities nustatymus",
      home: "Grįžti į pradžią",
      workspaces: "Valdyti darbo sritis",
      apiKeys: "API raktų nustatymai",
      llmPreferences: "LLM nustatymai",
      chatSettings: "Pokalbių nustatymai",
      help: "Rodyti klaviatūros trumpinių pagalbą",
      showLLMSelector: "Rodyti darbo srities LLM parinkiklį",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "Pavyko!",
        success_description:
          "Jūsų sistemos instrukcija paskelbta bendruomenės centre!",
        success_thank_you: "Ačiū, kad dalinatės su bendruomene!",
        view_on_hub: "Peržiūrėti bendruomenės centre",
        modal_title: "Paskelbti sistemos instrukciją",
        name_label: "Pavadinimas",
        name_description:
          "Tai yra jūsų sistemos instrukcijos rodomas pavadinimas.",
        name_placeholder: "Mano sistemos instrukcija",
        description_label: "Aprašymas",
        description_description:
          "Tai yra jūsų sistemos instrukcijos aprašymas. Naudokite jį instrukcijos paskirčiai aprašyti.",
        tags_label: "Žymos",
        tags_description:
          "Žymos naudojamos sistemos instrukcijai ženklinti, kad būtų lengviau ieškoti. Galite pridėti kelias žymas. Maks. 5 žymos. Maks. 20 simbolių vienai žymai.",
        tags_placeholder:
          "Įrašykite ir paspauskite Enter, kad pridėtumėte žymas",
        visibility_label: "Matomumas",
        public_description: "Viešos sistemos instrukcijos matomos visiems.",
        private_description:
          "Privačios sistemos instrukcijos matomos tik jums.",
        publish_button: "Paskelbti bendruomenės centre",
        submitting: "Skelbiama...",
        prompt_label: "Instrukcija",
        prompt_description:
          "Tai yra tikroji sistemos instrukcija, kuri va bus naudojama LLM valdymui.",
        prompt_placeholder: "Įveskite savo sistemos instrukciją čia...",
      },
      agent_flow: {
        success_title: "Pavyko!",
        success_description:
          "Jūsų agento srautas paskelbtas bendruomenės centre!",
        success_thank_you: "Ačiū, kad dalinatės su bendruomene!",
        view_on_hub: "Peržiūrėti bendruomenės centre",
        modal_title: "Paskelbti agento srautą",
        name_label: "Pavadinimas",
        name_description: "Tai yra jūsų agento srauto rodomas pavadinimas.",
        name_placeholder: "Mano agento srautas",
        description_label: "Aprašymas",
        description_description:
          "Tai yra jūsų agento srauto aprašymas. Naudokite jį srauto paskirčiai aprašyti.",
        tags_label: "Žymos",
        tags_description:
          "Žymos naudojamos agento srautui ženklinti, kad būtų lengviau ieškoti. Galite pridėti kelias žymas. Maks. 5 žymos. Maks. 20 simbolių vienai žymai.",
        tags_placeholder:
          "Įrašykite ir paspauskite Enter, kad pridėtumėte žymas",
        visibility_label: "Matomumas",
        submitting: "Skelbiama...",
        submit: "Paskelbti bendruomenės centre",
        privacy_note:
          "Agentų srautai visada įkeliami kaip privatūs, kad būtų apsaugoti visi jautrūs duomenys. Matomumą bendruomenės centre galite pakeisti po paskelbimo. Prieš skelbdami patikrinkite, ar jūsų sraute nėra jokios jautrios ar privačios informacijos.",
      },
      slash_command: {
        success_title: "Pavyko!",
        success_description: "Jūsų komanda paskelbta bendruomenės centre!",
        success_thank_you: "Ačiū, kad dalinatės su bendruomene!",
        view_on_hub: "Peržiūrėti bendruomenės centre",
        modal_title: "Paskelbti „/“ komandą",
        name_label: "Pavadinimas",
        name_description: "Tai yra jūsų komandos rodomas pavadinimas.",
        name_placeholder: "Mano komanda",
        description_label: "Aprašymas",
        description_description:
          "Tai yra jūsų komandos aprašymas. Naudokite jį komandos paskirčiai aprašyti.",
        tags_label: "Žymos",
        tags_description:
          "Žymos naudojamos komandai ženklinti, kad būtų lengviau ieškoti. Galite pridėti kelias žymas. Maks. 5 žymos. Maks. 20 simbolių vienai žymai.",
        tags_placeholder:
          "Įrašykite ir paspauskite Enter, kad pridėtumėte žymas",
        visibility_label: "Matomumas",
        public_description: "Viešos komandos matomos visiems.",
        private_description: "Privačios komandos matomos tik jums.",
        publish_button: "Paskelbti bendruomenės centre",
        submitting: "Skelbiama...",
        prompt_label: "Užklausa",
        prompt_description:
          "Tai yra užklausa, kuri bus naudojama, kai komanda bus aktyvuota.",
        prompt_placeholder: "Įveskite savo užklausą čia...",
      },
      generic: {
        unauthenticated: {
          title: "Reikalinga autentifikacija",
          description:
            "Prieš skelbdami elementus, turite prisijungti prie AnythingLLM bendruomenės centro.",
          button: "Prisijungti prie bendruomenės centro",
        },
      },
    },
  },
  telegram: {
    title: "Telegram robotas",
    description:
      "Prisijunkite savo „AnythingLLM“ instanciją prie „Telegram“, kad galėtumėte kalbėti su savo darbo vietomis iš bet kurio įrenginio.",
    setup: {
      step1: {
        title: "1 žingsnis: Sukurkite savo Telegram botą",
        description:
          "Atidarykite @BotFather kanalą Telegram, atsiųskite `/newbot` į <code>@BotFather</code>, sekite instrukcijas ir kopijuokite API raktą.",
        "open-botfather": "Atidarykite „BotFather“",
        "instruction-1": "1. Atidarykite nuorodą arba nuskaitykite QR kodą",
        "instruction-2":
          "2. Siųkite <code>/newbot</code> adresą <code>@BotFather</code>",
        "instruction-3":
          "3. Pasirinkite pavadinimą ir vartotojo vardą savo botui.",
        "instruction-4": "4. Paškopuokite gautą API žymiklį.",
      },
      step2: {
        title: "2 etapas: Prisijunkite prie savo „bot“",
        description:
          "Įveskite API žymiklį, kurį gavote iš @BotFather, ir pasirinkite numatytą darbo vietą, kur jūsų bot galės kalbėti.",
        "bot-token": "„Bot Token“",
        connecting: "Prisijungiam...",
        "connect-bot": "„Connect Bot“",
      },
      security: {
        title: "Išvardytos saugos nustatymai",
        description:
          "Papildomos saugumo užtikrinimui, konfigūruokite šias ​​nustatymus @BotFather.",
        "disable-groups": "– Prieš pridėdamas botą į grupes",
        "disable-inline":
          "– Užtikrinkite, kad „bot“ negali būti naudojamas paieškoje.",
        "obscure-username":
          "Naudokite neatsinaužytą „bot“ vardą, kad sumažintumėte jo aptikimo galimybes.",
      },
      "toast-enter-token": "Prašome įvesti boto žymę.",
      "toast-connect-failed": "Nepavyko susieti robotą.",
    },
    connected: {
      status: "Susijęs",
      "status-disconnected":
        "Nusijungtas – žetonas gali būti neregistruotas arba netinkamas",
      "placeholder-token": "Įdiekite naują „bot“ žetoną…",
      reconnect: "Vykdyti ryšį",
      workspace: "Darbo zona",
      "bot-link": "„Bot Link“",
      "voice-response": "Garsas kaip atsakymas",
      disconnecting: "Atsijungimas...",
      disconnect: "Nutraukti ryšį",
      "voice-text-only": "Tik tekstas",
      "voice-mirror":
        "Atspindžio funkcija (atsakymas balsu, kai vartotojas siunčia balsą)",
      "voice-always":
        "Visada naudokite balsą (siųsdami garsą su kiekvienu atsakymu)",
      "toast-disconnect-failed": "Nepavyko atjungti robotą.",
      "toast-reconnect-failed": "Nepavyko atkurti ryšį su botu.",
      "toast-voice-failed": "Nepavyko atnaujinti balsinio režimo.",
      "toast-approve-failed": "Nepavyko patvirtinti vartotojo.",
      "toast-deny-failed": "Nepavyko užtikrinti vartotojo saugumo.",
      "toast-revoke-failed": "Nepavyko atšalinti vartotojo.",
    },
    users: {
      "pending-description":
        "Naudotojai, laukiantys patvirtinimo. Palyginkite čia pateiktą kodą su tuo, kuris rodomas jų „Telegram“ pokalbyje.",
      unknown: "Nenurodytas",
    },
  },
  scheduledJobs: {
    title: "Planuotos užduotys",
    enableNotifications:
      "Įgalinkite naršyklės pranešimus dėl darbo paieškos rezultatų",
    description:
      "Sukurkite nuolatines AI užduotis, kurios vyks pagal nustatytą grafiką. Kiekviena užduotis atliks užduotį su galimais įrankiais ir išsaugos rezultatą, kad galėtų būti peržiūrėta.",
    newJob: "Nauja darbo pozicija",
    loading: "Įkėlimas...",
    emptyTitle: "Nėra nurodytų uždučių.",
    emptySubtitle: "Sukurkite vieną, kad pradėtumėte.",
    table: {
      name: "Pavadinimas",
      schedule: "Programinė tvarka",
      status: "Statusas",
      lastRun: "Paskutinė kelionė",
      nextRun: "Kitas maršrutas",
      actions: "Veikmai",
    },
    confirmDelete:
      "Ar esate tikri, kad norite ištrinti šią užduotį, kurią įtraukėte į planą?",
    toast: {
      deleted: "Darbas ištrintas",
      triggered: "Darbas buvo sėkmingai inicijuotas.",
      triggerFailed: "Nepavyko inicijuoti užduoties",
      triggerSkipped: "Šis projektas jau pradėtas vykdyti.",
      killed: "Darbas sėkmingai baigtas",
      killFailed: "Nepavyko sustabdyti darbą",
    },
    row: {
      neverRun: "Niekada nesnydžkite",
      viewRuns: "Vaizdo įrašai",
      runNow: "Pradėkite dabar",
      enable: "Aaktyvinti",
      disable: "Išjungti",
      edit: "Redaguo",
      delete: "Ištrinkti",
    },
    modal: {
      titleEdit: "Redaguoti užplanuotą užduotį",
      titleNew: "Naujas planuojamas darbas",
      nameLabel: "Pavadinimas",
      namePlaceholder: "Pavyzdžiui, kasdieninė naujienų apžvalga",
      promptLabel: "Instrukcija",
      promptPlaceholder: "Instrukcija, kad reikia vykdyti kiekvieną kartą...",
      scheduleLabel: "Programėlė",
      modeBuilder: "Statybininkas",
      modeCustom: "Individualus",
      cronPlaceholder: "Laiko išraiška (pvz., 0 9 * * *)",
      currentSchedule: "Dabartinė tvarka:",
      toolsLabel: "Įrankės (neprivalomi)",
      toolsDescription:
        "Pasirinkite, kokius agento įrankius šiandiena gali naudoti. Jei nė vienas įrankis nėra pasirinktas, šiandiena veiks be jokių įrankių.",
      toolsSearch: "Paieška",
      toolsNoResults: "Nėra įrankių, kurie atitinka",
      required: "Reikalingas",
      requiredFieldsBanner:
        "Prašome užpildyti visus reikalingus laukelius, kad būtų galima sukurti darbo skelbimą.",
      cancel: "Anuliu",
      saving: "Taupymas...",
      updateJob: "Atnaujinti darbą",
      createJob: "Sukurti darbo poziciją",
      jobUpdated: "Darbas atnaujintas",
      jobCreated: "Sukurtas darbas",
    },
    builder: {
      fallbackWarning:
        'Šią frazę negalima redaguoti vizualiai. Norėdami ją išsaugoti, pasirinkite "Individualus" režimą, arba pakeiskite žemiau esančias ​​vertimes, kad ją pakeistumėte.',
      run: "Bėgti",
      frequency: {
        minute: "būdami kiekvieną minutę",
        hour: "valandinės",
        day: "kasdieninis",
        week: "kas savaitę",
        month: "kas mėnesį",
      },
      every: "Kiekvienas",
      minuteOne: "1 minutė",
      minuteOther: "{{count}} minučių",
      atMinute: "Minutė po minutės",
      pastEveryHour: "būdami kiekvieną valandą",
      at: "At",
      on: "Apie",
      onDay: "Jau",
      ofEveryMonth: "iš kiekvieno mėnesio",
      weekdays: {
        sun: "Saulė",
        mon: "Moneta",
        tue: "Trečiadienis",
        wed: "Trečiadienis",
        thu: "Ketvirtadienis",
        fri: "Penktadienis",
        sat: "Sekmadienis",
      },
    },
    runHistory: {
      back: "Grįžti į paieškas",
      title: "Paleidimo istorija: {{name}}",
      schedule: "Programinė tvarka:",
      emptyTitle: "Kol šis darbas nėra baigtas",
      emptySubtitle: "Atlikite šią užduotį dabar ir peržiūrėkite rezultatus.",
      runNow: "Pradėkite dabar",
      table: {
        status: "Statusas",
        started: "Pradėtas",
        duration: "Tr উপক",
        error: "Klaida",
      },
      stopJob: "Pamesti darbas",
    },
    runDetail: {
      loading: "Įkraudami važiavimo duomenis...",
      notFound: "Nepavyko rasti.",
      back: "Atgal",
      unknownJob: "Nenurodytas darbas",
      runHeading: "{{name}} – Treniruotė #{{id}}",
      duration: "Trūkumas: {{value}}",
      creating: "Kurimas...",
      threadFailed: "Nepavyko sukurti temą",
      sections: {
        prompt: "Įspūdis",
        error: "Klaida",
        thinking: "Mintys ({{count}})",
        toolCalls: "Naudojamų įrankių kvietimai ({{count}})",
        files: "Failai ({{count}})",
        response: "Atgarsas",
        metrics: "Matmenys",
      },
      metrics: {
        promptTokens: "Įspūdingos žymės:",
        completionTokens: "Baigimo žymekliai:",
      },
      stopJob: "Nutraukite darbą",
      killing: "Sustabdyti...",
      continueInThread: "Tęsti pokalbį",
    },
    toolCall: {
      arguments: "Argumentai:",
      showResult: "Parodyti rezultatą",
      hideResult: "Slėpti rezultatą",
    },
    file: {
      unknown: "Nežinomas failas",
      download: "Atsisiųsti",
      downloadFailed: "Nepavyko atsisiųsti failą",
      types: {
        powerpoint: "PowerPoint",
        pdf: "PDF dokumentas",
        word: "Dokumentas, kurį galima redaguoti Microsoft Word programoje",
        spreadsheet: "Spalvotas lapas (tabelis)",
        generic: "Failas",
      },
    },
    status: {
      completed: "Baigtas",
      failed: "Nepavyko",
      timed_out: "Laikas baigėsi",
      running: "Bėgimas",
      queued: "Apsisukęs",
    },
  },
  "model-router": {
    title: "Modelio maršrutizatoriai",
    description:
      "Modelinės maršrutizavimo priemonės leidžia nustatyti taisykles, pagal kurių sąlygas, kad pokalbių pranešimai būtų automatiškai siunčiami į skirtingus LLM (didžios kalbos modelio) paslaugų teikėjus ir modelius.",
    table: {
      name: "Pavadinimas",
      fallback: "Alternatyva",
      rules: "Sąlygos",
      workspaces: "Darbo zonos",
    },
    "no-routers": "Kol nėra modelių routerių.",
    "empty-description":
      "Nėra konfigūruotų maršrutizavimo modelių. Norėdami pradėti, sukurkite vieną.",
    "new-router-button": "Naujas maršrutizatorius",
    "delete-confirm":
      'Ar esate tikri, kad norite ištrinti routerį "{{name}}"?\nTai pašalins visus jo nustatymus ir atjunkia bet kuriuos darbalapius, kurie jį naudoja.\n\nŠis veikimas yra neatsistatomas.',
    "toast-deleted": "Rutineris ištrintas",
    "toast-delete-failed": "Nepavyko pašalinti maršrutizatorių: {{error}}",
    "new-router": {
      title: "Sukurti naują maršrutizavimo modelį",
      name: "Pavadinimas",
      "name-placeholder": 'Pavyzdžiui, "Kainos optimizavimo"',
      description: "Aprašymas",
      "description-placeholder": "Neprivaloma aprašymas",
      "fallback-label": "Pagrindinis tiekėjas ir modelis",
      "fallback-description":
        "Naudojamas, kai nėra jokios nustatytos tvarkos, kurios atitiktų. Taip pat naudojamas, kad įvertintų LLM (didžiosios kalbos modelio) klasifikuotas tvarkas.",
      "cooldown-label": '"Pasiliekimo trukmė (sekundės)"',
      "cooldown-help":
        "Kiek ilgai maršrutavimo sprendimas yra įrašytas į atmintį prieš perkėsdamas taisykles. Nustatyti į 0, kad išjungtų įrašymą į atmintį.",
      "name-required": "Reikia nurodyti pavardę.",
      "fallback-required": "Reikia nurodyti pagrindinį tiekėją ir modelį.",
      cancel: "Atšaukti",
      create: "Sukurti maršrutizavimo sistemą",
    },
    "edit-router": {
      "back-to-routers": "Grįžti prie modelių maršrutizatorių",
      title: "Konfigūruoti maršrutizatorių: {{name}}",
      save: "Įrašyti pakeitimus",
      "toast-update-failed": "Nepavyko atnaujinti maršrutizatoriaus.",
    },
    rules: {
      title: "Maršrutizavimo taisyklės",
      "title-with-name": "Ruterio nurodymai: {{name}}",
      description:
        "Nustatykite taisykles, kurios nustato, kada ir kaip pokalvio pranešimai perduodami konkretiems tiekėjams ir modeliams.",
      "add-rule": "Pridėti taisymą",
      "delete-confirm": 'Ištrinkite taisykę "{{title}}"?',
      "toast-delete-failed": "Nepavyko pašalinti taisymą",
      "toast-reorder-failed": "Nepavyko atstatyti taisyklių",
      "no-rules": "Vis dar nėra nustatytų taisyklių",
      "empty-description":
        "Įveskite taisykę, kad žinių pranešimai būtų siunčiami konkretiems tiekėjams ir modeliams.",
      "new-rule-button": "Naujas narys",
      "calculated-section-label":
        "Nustatytos taisyklės – įvertintos pirmajame prioritetų reike,",
      "llm-section-label":
        "LLM taisyklės – vertinamos lotelyje, jei nė viena iš išvestų taisyklių nesutapo su įvestu duomenų rinkiniu.",
      "llm-rule-body":
        'Atvykite į <desc>"{{description}}"</desc> vietą, o tada keliaukite į <route>{{route}}</route>.',
      "calculated-no-conditions":
        "Nėra sąlygų – maršrutas į <route>{{route}}</route>",
      "calculated-single-condition":
        'Jei <prop>{{property}}</prop> {{comparator}} <val>"{{value}}"</val>, nukreipti į <route>{{route}}</route>',
      "calculated-multi-condition":
        "Jei {{quantifier}} yra <cond> ir {{conditions}} yra </cond>, tuomet keliauti į <route> ir {{route}} yra </route>",
      "comparator-contains": "apima",
      "comparator-matches": "susidūrimai",
      "comparator-between": "tarpe",
      "badge-llm": "Didžiosios kalbos modelio (LLM)",
      "badge-calculated": "Skaičiuota",
      "aria-drag-to-reorder": "Trinkite, kad pakeistumėte tvarką",
      "aria-edit-rule": "Regulės redagavimas",
      "aria-delete-rule": "Šalinimo taisyklė",
      "quantifier-any": "KAS",
      "quantifier-all": "VISI",
    },
    "rule-form": {
      "title-label": "Pavadinimas",
      "rule-type": "Reguliavimo tipas",
      "property-label": "Būdas",
      "property-select": "Pasirinkti",
      "comparator-label": "Palyginimo įrankis",
      "comparator-select": "Pasirinkite",
      "value-label": "Vertė",
      "add-condition": "Pridėti sąlygą",
      "remove-condition": "Nesusitraukite",
      "conditions-incomplete":
        "Sąlyga {{index}} yra nebaigta – užpildykite nuosavybę, lygybės operatorių ir vertę.",
      "match-description-label": "Susidėjimo aprašymas",
      "match-description-placeholder":
        "Pavyzdžiui, vartotojas klauso apie teisines temas, sutartus ar atitinkamumo reikalavimus.",
      "match-description-help":
        "Aprašykite situaciją, kai norite, kad šis narys būtų taikomas. Jį įvertina jūsų LLM, kad nustatytų, ar jis turėtų būti panaudotas.",
      "route-to-label": "Paslaugų teikėjo ir modelio maršrutas",
      "route-to-description":
        "Kai šis nurodymas yra aktuali, naudokite šią paslaugą/modelį.",
      cancel: "Anuliu",
      saving: "Taupimas...",
      "update-rule": "Atnaujinimo taisyklė",
      "create-rule": "Sukurti taisykę",
      "title-required": "Reikalingas pavadinimas",
      "toast-save-failed": "Nepavyko įrašyti taisykę",
      "type-calculated-label": "Skaičiuota",
      "type-calculated-description":
        "Susipažinkite, remdamiesi pranešimų savybėmis, tokiomis kaip turinys, žodžių skaičius arba dienos valandų.",
      "type-llm-label": "„LLM“ kategorizuotas",
      "type-llm-description":
        "Naudokite didelio kalbos modelį (LLM) norėdami klasifikuoti pranešimą remdamiesi jūsų pateikiamu aprašymu.",
      "prop-prompt-content": "Pranešimo turinys",
      "prop-token-count": "Pokalbio žodžių skaičius",
      "prop-message-count": "Pokalbio pranešimų skaičius",
      "prop-current-hour": "Dabartinė valanda (0-23)",
      "prop-has-image": "Ar yra vaizdo failas?",
      "cmp-contains": "įtrauktas, sudėtas",
      "cmp-matches-regex": "susiformavimai (regex)",
      "cmp-equals": "lygu",
      "cmp-not-equals": "neprilygsta",
      "cmp-greater-than": "didesnis nei",
      "cmp-greater-than-or-equal": "didesnis arba lygus",
      "cmp-less-than": "mažiau nei",
      "cmp-less-than-or-equal": "mažiau nei arba lygu",
      "cmp-between": "(įskaitant)",
      "placeholder-between-hour": "pvz., 9:17 (nuo 9:00 iki 17:00)",
      "placeholder-between-numeric": "pvz., 10,50",
      "placeholder-hour": "pvz., 18 (0-23)",
      "placeholder-message-count": "pvz., 10",
      "placeholder-numeric": "pvz., 4000",
      "placeholder-contains": "pvz., kodas, Python, Rust",
      "placeholder-matches": "pvz. /\\bpython\\b/i",
      "placeholder-default": "pvz., kodas",
      "help-contains":
        "Sustabdoma sąrašas – atitinka, jei užklausoje yra bet kuris iš nurodytų vertybių (neatsižvelgiant į rašybą).",
      "help-matches":
        "RegEkspresinės sąlygos šablonas. Naudokite `/pattern/flagus` skirti atitikčiai atmetant mažosios ir didosios abekes (numatytinė konfigūracija – atmetimas atitinka).",
      "bool-true": "Teisingai",
      "bool-false": "Netiesa",
    },
    "provider-picker": {
      "select-provider": "Pasirinkite paslaugos teikėją",
      "setup-required": "(reikia paruošti)",
      "loading-models": "Modeliai įkėjami...",
      "select-model": "Pasirinkite modelį",
      "enter-model": "Įveskite modelio pavadinimą",
      "select-provider-first": "Pirmas žingsnis – pasirinkti paslaugų teikėją.",
      "configure-to-continue": "Konfigūruokite {{name}}, kad būtų tęsiama",
      "configure-provider": "Nustatyti {{name}}",
      "setup-credentials":
        "Įveskite reikiamus duomenis, kad galėtumėte naudoti {{name}} kaip maršrutizavimo tikslą.",
      cancel: "Anuliu",
      "save-settings": "Įrašyti nustatymus",
      "toast-save-failed": "Nepavyko išsaugoti nustatymų: {{error}}",
    },
    "router-selection": {
      "loading-routers": "Įrengiamos pritaikytos maršrutizavimo sistemos...",
      "no-routers-prefix-settings":
        "Nėra konfigūruotų maršrutizavimo įrenginių.",
      "no-routers-prefix-workspace":
        "Nėra konfigūruotų maršrutizavimo prietaisų.",
      "no-routers-link": "Sukurkite vieną „Model Router“ nustatymuose.",
      "model-router-label": "Modelio maršrutizatorius",
      "select-router": "Pasirinkite maršrutizatorių",
      "select-description":
        "Pasirinkite, kurį maršrutizatorių naudoti šiam darbo ځایui.",
      "no-routers-chat":
        "Nėra konfigūruotų maršrutizatorių. Sukonfigūruokite vieną, spustelėję „Nustatymai > AI paslaugų teikėjai > Modelio maršrutizatorius“.",
      "rule-count": "({{count}} taisykos)",
    },
    metrics: {
      "model-router-default": "Modelio routeris",
    },
    chat: {
      "select-router-error": "Pasirinkite maršrutizatorių",
      "invalid-model": "Neteisingas modelio pasirinkimas",
      "routed-to": "Siųsta į <route>{{model}}</route>",
      "routed-to-rule":
        "Peradresuota per <route>{{model}}</route> pagal <rule>{{ruleTitle}}</rule>",
    },
  },
  imageGeneration: {
    title: "Vaizdų generavimo pasirinkimas",
    description:
      "Nustatykite paslaugą, kuri naudojasi `/img` komanda, kad būtų sukurta vaizdai.",
    provider: "Vaizdų generavimo paslaugos tiekėjas",
    card: {
      "failed-to-load": "Nepavyko įkelti vaizdą",
      "alt-text": "Sukurta vaizdas",
      edit: "Redaguoti",
      download: "Atsisiųsti",
    },
    pending: {
      heading: "Kuriamas jūsų vaizdas…",
      description:
        "Tai gali užtrukti keletą minučių. Ji pasirodys čia, kai bus pasiruošusi.",
      aborted: "Vaizdo kūrimas buvo nutrauktas.",
    },
  },
  roles: {
    title: "Vaidmenys",
    description:
      "Kiekvienas vartotojas turi vieną vaidmenį. Įmontuotų vaidmenų keisti negalima. Pasirinktinis vaidmuo gali pokalbiauti darbo srityse, į kurias pridėti jo vartotojai, ir turi pasirinktas teises. Vaidmenis gali tvarkyti tik administratoriai. Ištrynus pasirinktinį vaidmenį, jo vartotojai grįžta prie standartinio vaidmens.",
    "new-role": "Naujas vaidmuo",
    table: {
      role: "Vaidmuo",
      permissions: "Teisės",
      users: "Vartotojai",
    },
    "built-in": "Įmontuotas",
    "chat-only": "Tik pokalbiai.",
    edit: "Redaguoti",
    delete: "Ištrinti",
    "delete-confirm": "Ar tikrai norite ištrinti vaidmenį {{role}}?",
    "delete-users-note":
      "Šį vaidmenį turintys vartotojai: {{count}}. Jie taps standartiniais vartotojais.",
    "delete-irreversible": "Šis veiksmas negrįžtamas.",
    deleted: "Vaidmuo ištrintas.",
    builtin: {
      admin: {
        label: "Administratorius",
        summary: "Gali matyti ir atlikti visus veiksmus visoje sistemoje.",
      },
      manager: {
        label: "Vadybininkas",
        summary:
          "Turi visas darbo srities ir vartotojų teises. Negali keisti LLM, vektorių duomenų bazės, vektorių modelio ar kitų jungčių.",
      },
      default: {
        label: "Standartinis",
        summary:
          "Gali siųsti pokalbius su failų priedais tik į darbo sritis, į kurias yra pridėtas.",
      },
    },
    modal: {
      "create-title": "Sukurti vaidmenį",
      "edit-title": "Redaguoti vaidmenį {{role}}",
      name: "Vaidmens pavadinimas",
      "name-placeholder": "Dokumentų įkėlėjas",
      permissions: "Teisės",
      "permissions-hint":
        "Šį vaidmenį turintys vartotojai visada gali pokalbiauti darbo srityse, į kurias yra pridėti. Pasirinkite, ką dar jie gali daryti.",
      error: "Klaida: {{error}}",
      cancel: "Atšaukti",
      save: "Išsaugoti vaidmenį",
      create: "Sukurti vaidmenį",
    },
    hint: {
      title: "Teisės",
      chat: "Gali siųsti pokalbius darbo srityse, į kurias yra pridėtas.",
      "no-providers":
        "Negali keisti LLM, vektorių duomenų bazės, vektorių modelio ar kitų jungčių.",
    },
    groups: {
      workspace: {
        title: "Darbo sritys ir vartotojai",
        description:
          "Vadybininkas turi visas šias teises. Standartinis vartotojas tik prideda failus prie pokalbių.",
      },
      system: {
        title: "Sistemos administravimas",
        description:
          "Pagal numatytuosius nustatymus šias teises turi tik administratoriai. Suteikite jas atsargiai.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Pasiekti visas darbo sritis",
        description:
          "Atidaryti bet kurią darbo sritį, nesant jos narys. Be šios teisės vaidmuo pasiekia tik darbo sritis, kuriose vartotojas yra narys, o kitos darbo srities teisės galioja tik ten.",
      },
      workspacesCreate: {
        title: "Kurti darbo sritis",
        description: "Kurti naujas darbo sritis. Kūrėjas tampa nariu.",
      },
      workspacesManage: {
        title: "Tvarkyti darbo srities nustatymus",
        description:
          "Keisti darbo srities nustatymus ir užklausą, iš naujo nustatyti jos vektorių duomenų bazę arba ją ištrinti.",
      },
      workspacesMembers: {
        title: "Tvarkyti darbo srities narius",
        description: "Pasirinkti, kurie vartotojai priklauso darbo sričiai.",
      },
      documentsAttach: {
        title: "Pridėti failus prie pokalbių",
        description:
          "Pridėti failus ir paveikslėlius prie pokalbio. Jie perskaitomi tik tam pokalbiui ir nepridedami prie darbo srities dokumentų. Standartiniai vartotojai turi šią teisę.",
      },
      documentsManage: {
        title: "Valdyti darbo srities dokumentus",
        description:
          "Įkelti ir įterpti dokumentus į darbo srities žinių bazę, šalinti juos ir naudoti duomenų jungtis. Dokumentų biblioteka bendra, todėl šis vaidmuo mato visus sistemoje įkeltus dokumentus.",
      },
      usersManage: {
        title: "Tvarkyti vartotojus",
        description:
          "Kurti, redaguoti, sustabdyti ir ištrinti vartotojus. Jie gali suteikti tik tokius vaidmenis, kurių teisės neviršija jų pačių, ir niekada negali liesti administratoriaus.",
      },
      invitesManage: {
        title: "Tvarkyti kvietimus",
        description: "Kurti ir deaktyvuoti kvietimų nuorodas.",
      },
      chatsViewAll: {
        title: "Peržiūrėti visus pokalbius",
        description:
          "Peržiūrėti, eksportuoti ir ištrinti visų vartotojų pokalbius.",
      },
      customizationManage: {
        title: "Pritaikyti sistemą",
        description:
          "Keisti sistemos pavadinimą, logotipą, poraštės nuorodas ir kitus išvaizdos nustatymus.",
      },
      browserExtensionManage: {
        title: "Naudoti naršyklės plėtinį",
        description: "Kurti ir naudoti naršyklės plėtinio API raktus.",
      },
      localModelsManage: {
        title: "Tvarkyti įmontuotus modelius",
        description:
          "Atsisiųsti ir pašalinti modelius įmontuotam LLM varikliui, kai jis įjungtas.",
      },
      aiProvidersManage: {
        title: "Tvarkyti AI teikėjus",
        description:
          "Keisti LLM, vektorių duomenų bazės, vektorių modelio, teksto skaidymo, vaizdų generavimo, balso ir transkripcijos nustatymus bei modelių maršrutizatorius.",
        warning:
          "Tai nusprendžia, kur siunčiami visi sistemos pokalbiai ir dokumentai, ir atskleidžia teikėjų nustatymus.",
      },
      defaultSystemPromptManage: {
        title: "Tvarkyti numatytąją sistemos užklausą",
        description:
          "Keisti sistemos užklausą, su kuria pradeda naujos darbo sritys.",
      },
      promptVariablesManage: {
        title: "Tvarkyti sistemos užklausų kintamuosius",
        description:
          "Kurti, redaguoti ir ištrinti sistemos užklausų kintamuosius.",
      },
      agentSkillsManage: {
        title: "Tvarkyti agento įgūdžius",
        description:
          "Įjungti, išjungti ir konfigūruoti agento įgūdžius sistemai, taip pat tvarkyti agentų srautus, MCP serverius ir importuotus įgūdžius.",
        warning:
          "MCP serveriai ir importuoti įgūdžiai vykdo kodą serveryje, todėl tai beveik administratoriaus prieiga.",
      },
      communityHubManage: {
        title: "Naudoti Community Hub",
        description:
          "Prijungti sistemą prie Community Hub ir importuoti arba skelbti elementus.",
        warning: "Importuoti agento įgūdžiai vykdo kodą serveryje.",
      },
      embedsManage: {
        title: "Tvarkyti pokalbių įskiepius",
        description:
          "Kurti, redaguoti ir ištrinti pokalbių įskiepių valdiklius bet kuriai darbo sričiai, taip pat peržiūrėti ir eksportuoti jų pokalbius.",
      },
      eventLogsManage: {
        title: "Peržiūrėti įvykių žurnalus",
        description: "Peržiūrėti ir išvalyti sistemos įvykių žurnalus.",
      },
      apiKeysManage: {
        title: "Tvarkyti programuotojų API raktus",
        description: "Kurti ir ištrinti programuotojų API raktus.",
        warning:
          "Programuotojų API raktas gali viską, ką gali administratorius, įskaitant administratorių kūrimą.",
      },
      mobileManage: {
        title: "Tvarkyti AnythingLLM mobiliesiems",
        description:
          "Susieti ir pašalinti AnythingLLM mobiliuosius įrenginius. Susietas įrenginys veikia kaip vartotojas, kuris jį susiejo.",
      },
    },
  },
  retention: {
    title: "Saugojimo politika",
    description:
      "Pasirinkite, kiek laiko saugoma pokalbių istorija ir įvykių žurnalas. Kartą per dieną viskas, kas senesnė už nustatytą terminą, pašalinama visam laikui. Niekas nešalinama, kol neįjungiate kurios nors skilties.",
    "load-failed": "Nepavyko įkelti saugojimo politikos.",
    saved: "Saugojimo politika išsaugota.",
    "save-failed": "Nepavyko išsaugoti saugojimo politikos: {{error}}",
    expiry: {
      label: "Terminas",
      invalid:
        "Terminas turi būti sveikasis skaičius, nuo 1 dienos iki 100 metų.",
      units: {
        days: "Dienos",
        weeks: "Savaitės",
        months: "Mėnesiai",
        years: "Metai",
      },
      days_one: "{{count}} d.",
      days_other: "{{count}} d.",
    },
    chats: {
      title: "Pokalbių istorija",
      description:
        "Taikoma visiems darbo sričių pokalbiams, įskaitant gijas, API sesijų pokalbius, naudotojo išvalytus ar ištrintus pokalbius ir įterpto valdiklio pokalbius.",
      enable: "Šalinti senus pokalbius",
      "expiry-hint": "Pokalbiai, senesni už šį terminą, pašalinami.",
      mode: {
        label: "Saugojimo būdas",
        truncate: "Ištuštinti (rekomenduojama)",
        "truncate-hint":
          "Ištrina užklausą, atsakymą, šaltinius ir priedus. Pokalbis lieka kaip tuščias įrašas, todėl naudojimo duomenys ir metrikos išlieka tikslūs.",
        delete: "Ištrinti",
        "delete-hint":
          "Ištrina visą pokalbio įrašą, įskaitant anksčiau ištuštintus pokalbius.",
      },
      "memories-note":
        "Iš pokalbių išsaugotos atmintys nešalinamos. Naudotojai savo atmintis tvarko patys.",
    },
    "event-logs": {
      title: "Įvykių žurnalas",
      description:
        "Įvykių žurnale fiksuojami tokie veiksmai kaip prisijungimai, dokumentų įkėlimai ir nustatymų pakeitimai.",
      enable: "Šalinti senus įvykių žurnalo įrašus",
      "expiry-hint": "Įvykių žurnalo įrašai, senesni už šį terminą, ištrinami.",
    },
    confirm: {
      title: "Išsaugoti saugojimo politiką?",
      "chats-truncate":
        "Pokalbiai, senesni nei {{expiry}}, bus ištuštinti per kitą vykdymą.",
      "chats-delete":
        "Pokalbiai, senesni nei {{expiry}}, bus ištrinti per kitą vykdymą.",
      "event-logs":
        "Įvykių žurnalo įrašai, senesni nei {{expiry}}, bus ištrinti per kitą vykdymą.",
      irreversible: "Šio veiksmo negalima atšaukti.",
      counting: "Skaičiuojama, ką pašalintų kitas vykdymas...",
      "count-failed": "Nepavyko suskaičiuoti, ką pašalintų kitas vykdymas.",
      "affected-chats_one":
        "Pokalbių, kuriuos pašalintų kitas vykdymas: {{count}}.",
      "affected-chats_other":
        "Pokalbių, kuriuos pašalintų kitas vykdymas: {{count}}.",
      "affected-event-logs_one":
        "Įvykių žurnalo įrašų, kuriuos pašalintų kitas vykdymas: {{count}}.",
      "affected-event-logs_other":
        "Įvykių žurnalo įrašų, kuriuos pašalintų kitas vykdymas: {{count}}.",
      cancel: "Atšaukti",
      confirm: "Išsaugoti politiką",
    },
  },
};

export default TRANSLATIONS;
