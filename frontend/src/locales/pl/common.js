// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      getStarted: "Rozpocznij",
      welcome: "Witaj",
    },
    llm: {
      title: "Preferencje modeli językowych",
      description:
        "AnythingLLM może współpracować z wieloma dostawcami modeli językowych",
    },
    userSetup: {
      title: "Konfiguracja użytkownika",
      description: "Skonfiguruj ustawienia użytkownika.",
      howManyUsers: "Ilu użytkowników będzie korzystać z tej instancji?",
      justMe: "Tylko ja",
      myTeam: "Mój zespół",
      instancePassword: "Hasło instancji",
      setPassword: "Czy chcesz ustawić hasło?",
      passwordReq: "Hasła muszą składać się z co najmniej 8 znaków.",
      passwordWarn:
        "Ważne jest, aby zapisać to hasło, ponieważ nie ma metody jego odzyskania.",
      adminUsername: "Nazwa użytkownika konta administratora",
      adminPassword: "Hasło konta administratora",
      adminPasswordReq: "Hasła muszą składać się z co najmniej 8 znaków.",
      teamHint:
        "Domyślnie będziesz jedynym administratorem. Po zakończeniu wdrażania możesz tworzyć i zapraszać innych użytkowników lub administratorów. Nie zgub hasła, ponieważ tylko administratorzy mogą je resetować.",
    },
    data: {
      title: "Obsługa danych i prywatność",
      description:
        "Dbamy o przejrzystość i kontrolę danych osobowych użytkowników.",
      settingsHint:
        "Ustawienia te można zmienić w dowolnym momencie w ustawieniach.",
    },
    survey: {
      title: "Witamy w AnythingLLM",
      description:
        "Pomóż nam stworzyć AnythingLLM dostosowany do Twoich potrzeb. Opcjonalnie.",
      email: "Jaki jest Twój adres e-mail?",
      useCase: "Do czego będziesz używać AnythingLLM?",
      useCaseWork: "Do pracy",
      useCasePersonal: "Do użytku osobistego",
      useCaseOther: "Inne",
      comment: "Skąd dowiedziałeś się o AnythingLLM?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube itp. - Daj nam znać, jak nas znalazłeś!",
      skip: "Pomiń ankietę",
      thankYou: "Dziękujemy za opinię!",
    },
  },
  common: {
    "workspaces-name": "Nazwa obszaru roboczego",
    selection: "Wybór modelu",
    saving: "Zapisywanie...",
    saved: "Zapisano",
    save: "Zapisz zmiany",
    previous: "Poprzednia strona",
    next: "Następna strona",
    optional: "Opcjonalnie",
    yes: "Tak",
    no: "Nie",
    search: "Wyszukaj",
    username_requirements:
      "Nazwa użytkownika musi mieć od 2 do 64 znaków, zaczynać się małą literą i zawierać tylko małe litery, cyfry, podkreślenia, myślniki i kropki.",
    on: "Na",
    none: "Brak",
    stopped: "Zatrzymano",
    loading: "Ładowanie",
    refresh: "Odświeżyć",
    noResults: "Nie znaleziono żadnych wyników",
  },
  settings: {
    title: "Ustawienia instancji",
    invites: "Zaproszenia",
    users: "Użytkownicy",
    workspaces: "Obszary robocze",
    "workspace-chats": "Czaty w obszarach roboczych",
    customization: "Personalizacja",
    interface: "Preferencje interfejsu użytkownika",
    branding: "Branding i white-labeling",
    chat: "Czat",
    "api-keys": "Interfejs API dla programistów",
    llm: "LLM",
    transcription: "Transkrypcja",
    embedder: "Embeddings",
    "text-splitting": "Dzielenie tekstu",
    "voice-speech": "Głos i mowa",
    "vector-database": "Wektorowa baza danych",
    embeds: "Osadzone czaty",
    security: "Bezpieczeństwo",
    "event-logs": "Dzienniki zdarzeń",
    privacy: "Prywatność i dane",
    "ai-providers": "Dostawcy AI",
    "agent-skills": "Umiejętności agenta",
    admin: "Administrator",
    tools: "Narzędzia",
    "system-prompt-variables": "Zmienne instrukcji systemowej",
    "experimental-features": "Funkcje eksperymentalne",
    contact: "Kontakt z pomocą techniczną",
    "browser-extension": "Rozszerzenie przeglądarki",
    "mobile-app": "AnythingLLM Mobile",
    "community-hub": {
      title: "Centrum Społeczności",
      trending: "Odkryj popularne",
      "your-account": "Twój profil",
      "import-item": "Importuj element",
    },
    channels: "Kanały",
    "available-channels": {
      telegram: "Telegram",
    },
    "scheduled-jobs": "Zaplanowane zadania",
    "model-router": "Przykładowy router",
    "image-generation": "Generowanie obrazów",
    roles: "Role",
    "retention-policy": "Polityka retencji",
  },
  login: {
    "multi-user": {
      welcome: "Witamy w",
      "placeholder-username": "Nazwa użytkownika",
      "placeholder-password": "Hasło",
      login: "Logowanie",
      validating: "Weryfikacja...",
      "forgot-pass": "Nie pamiętam hasła",
      reset: "Reset",
    },
    "sign-in": "Zaloguj się do {{appName}}.",
    "password-reset": {
      title: "Resetowanie hasła",
      description: "Podaj poniżej niezbędne informacje, aby zresetować hasło.",
      "recovery-codes": "Kody odzyskiwania",
      "back-to-login": "Powrót do logowania",
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "Utwórz agenta",
      editWorkspace: "Edytuj przestrzeń roboczą",
      uploadDocument: "Załaduj dokument",
    },
    greeting: "W czym mogę Ci dzisiaj pomóc?",
    greetings: {
      anytime: {
        working_on: "Nad czym pracujemy?",
        on_your_mind: "O czym myślisz?",
        where_to_start: "Od czego zaczniemy?",
        ready: "Jestem gotowy, gdy tylko zechcesz.",
        think_it_through: "Przemyślmy to.",
      },
      morning: {
        good_morning: "Dzień dobry",
        first_today: "Dzień dobry. Od czego dziś zaczynamy?",
        fresh_start: "Nowy początek. Od czego zaczniemy?",
      },
      afternoon: {
        good_afternoon: "Dzień dobry",
        tackling: "Dzień dobry. Czym się zajmiemy?",
        next_on_list: "Co następne na liście?",
        keep_moving: "Działajmy dalej.",
      },
      evening: {
        good_evening: "Dobry wieczór",
        finish_strong: "Dobry wieczór. Zakończmy dzień mocnym akcentem.",
      },
      night: {
        midnight_oil: "Pracujesz do późna?",
        late_one: "Długi wieczór? Przemyślmy to.",
        still_up: "Jeszcze nie śpisz? Jestem gotowy, gdy tylko zechcesz.",
      },
    },
  },
  "new-workspace": {
    title: "Nowy obszar roboczy",
    placeholder: "Mój obszar roboczy",
  },
  "workspaces—settings": {
    general: "Ustawienia ogólne",
    chat: "Ustawienia czatu",
    vector: "Wektorowa baza danych",
    members: "Członkowie",
    agent: "Konfiguracja agenta",
  },
  general: {
    vector: {
      title: "Liczba wektorów",
      description: "Całkowita liczba wektorów w bazie danych wektorów.",
    },
    names: {
      description:
        "Spowoduje to jedynie zmianę wyświetlanej nazwy obszaru roboczego.",
    },
    message: {
      title: "Sugerowane wiadomości na czacie",
      description: "Dostosuj wiadomości, które będą sugerowane użytkownikom.",
      add: "Dodaj nową wiadomość",
      save: "Zapisz wiadomości",
      heading: "Wyjaśnij mi",
      body: "Korzyści z AnythingLLM",
    },
    delete: {
      title: "Usuń obszar roboczy",
      description:
        "Usuń ten obszar roboczy i wszystkie jego dane. Spowoduje to usunięcie obszaru roboczego dla wszystkich użytkowników.",
      delete: "Usuń obszar roboczy",
      deleting: "Usuwanie obszaru roboczego...",
      "confirm-start": "Zamierzasz usunąć cały swój",
      "confirm-end":
        "obszar roboczy. Spowoduje to usunięcie wszystkich danych z wektorowej bazy danych. Oryginalne pliki źródłowe pozostaną nietknięte. Działanie to jest nieodwracalne.",
    },
  },
  chat: {
    llm: {
      title: "Dostawca modeli językowych dla obszaru roboczego",
      description:
        "Konkretny dostawca i model LLM, który będzie używany dla tego obszaru roboczego. Domyślnie używany jest dostawca i model z preferencji systemowych.",
      search: "Wyszukaj wszystkich dostawców LLM",
    },
    model: {
      title: "Model językowy dla obszaru roboczego",
      description:
        "Określony model, który będzie używany w tym obszarze roboczym. Jeśli pole jest puste, użyty zostanie model z preferencji systemowych.",
    },
    mode: {
      title: "Tryb czatu",
      chat: {
        title: "Czat",
        description:
          "zapewni odpowiedzi oparte na ogólnym zasobie wiedzy LLM i kontekście dokumentu, który zostanie znaleziony. <br />Będziesz musiał użyć polecenia `@agent`, aby korzystać z narzędzi.",
      },
      query: {
        title: "Zapytanie (wyszukiwanie)",
        description:
          "będzie dostarczać odpowiedzi <b>tylko</b>, jeśli zostanie zidentyfikowany kontekst dokumentu.<br />Będziesz musiał użyć komendy @agent, aby korzystać z narzędzi.",
      },
      automatic: {
        description:
          "automatycznie będzie korzystać z narzędzi, jeśli model i dostawca obsługują natywne wywoływanie narzędzi. <br />Jeśli natywne wywoływanie narzędzi nie jest obsługiwane, konieczne będzie użycie komendy `@agent` w celu korzystania z narzędzi.",
        title: "Agencja",
      },
    },
    prompt: {
      title: "Instrukcja systemowa",
      description:
        "Instrukcja, która będzie używana w tym obszarze roboczym. Zdefiniuj kontekst i instrukcje dla AI. Powinieneś dostarczyć starannie opracowaną instrukcję, aby AI mogło wygenerować odpowiednią i dokładną odpowiedź.",
      history: {
        title: "Historia instrukcji systemowych",
        clearAll: "Wyczyść wszystko",
        noHistory: "Historia instrukcji systemowych nie jest dostępna",
        restore: "Przywróć",
        delete: "Usuń",
        publish: "Opublikuj w Community Hub",
        deleteConfirm: "Czy na pewno chcesz usunąć ten element historii?",
        clearAllConfirm:
          "Czy na pewno chcesz wyczyścić całą historię? Tej czynności nie można cofnąć.",
        expand: "Rozwiń",
      },
    },
    refusal: {
      title: "Tryb zapytania - odpowiedź odmowna",
      "desc-start": "W trybie",
      query: "zapytania (wyszukiwanie)",
      "desc-end":
        "istnieje możliwość zwrócenia niestandardowej odpowiedzi odmownej, w sytuacji gdy nie znaleziono odpowiedniego kontekstu.",
      "tooltip-title": "Dlaczego to widzę?",
      "tooltip-description":
        "Jesteś w trybie zapytań, który wykorzystuje tylko informacje z Twoich dokumentów. Przełącz się do trybu czatu, aby uzyskać bardziej elastyczne rozmowy, lub kliknij tutaj, aby odwiedzić naszą dokumentację i dowiedzieć się więcej o trybach czatu.",
    },
    temperature: {
      title: "Temperatura modelu",
      "desc-end":
        "Im wyższa liczba, tym większa kreatywność. W przypadku niektórych modeli może to prowadzić do niespójnych odpowiedzi przy zbyt wysokich ustawieniach.",
      placeholder: "Domyślna wartość dostawcy",
    },
    reasoning_effort: {
      title: "Wysiłek rozumowania",
      default: "Domyślna wartość dostawcy",
      cannot_disable: "Ten model nie może wyłączyć rozumowania.",
      levels: {
        off: "Wyłączone",
        on: "Włączone",
        minimal: "Minimalny",
        low: "Niski",
        medium: "Średni",
        high: "Wysoki",
        xhigh: "Bardzo wysoki",
        max: "Maksymalny",
      },
    },
    token_limit_reached:
      "Odpowiedź osiągnęła maksymalną dopuszczalną liczbę tokenów. Zwiększ limit maksymalnej liczby tokenów, które model może wygenerować, aby uzyskać dłuższe odpowiedzi.",
    no_response: "Model nie odpowiedział.",
    agent_session_exited: "Sesja agenta została zakończona.",
    history_overflow: {
      title: "Zarządzanie kontekstem",
      description:
        "Co się dzieje, gdy rozmowa nie mieści się już w oknie kontekstowym modelu.",
      compact: {
        title: "Podsumuj starsze wiadomości (zalecane)",
        description:
          "Starsze wiadomości są zastępowane podsumowaniem, tak jak robi to /compact.",
      },
      prune: {
        title: "Pomiń najstarsze wiadomości",
        description:
          "Najstarsze wiadomości nie są przekazywane modelowi. Nic nie jest podsumowywane.",
      },
    },
    retention_prompt_removed:
      "Ten prompt został usunięty zgodnie z polityką retencji Twojego administratora.",
    retention_response_removed:
      "Ten czat został usunięty zgodnie z polityką retencji Twojego administratora.",
  },
  "vector-workspace": {
    identifier: "Identyfikator wektorowej bazy danych",
    snippets: {
      title: "Maksymalna liczba fragmentów",
      description:
        "To ustawienie kontroluje maksymalną ilość fragmentów kontekstu, które zostaną wysłane do modelu językowego.",
      recommend: "Zalecane: 4",
    },
    doc: {
      title: "Próg podobieństwa dokumentów",
      description:
        "Minimalny wynik podobieństwa wymagany do uznania źródła za powiązane z czatem. Im wyższa liczba, tym bardziej źródło musi być powiązane z czatem.",
      zero: "Brak ograniczeń",
      low: "Niski (wynik podobieństwa ≥ .25)",
      medium: "Średni (wynik podobieństwa ≥ .50)",
      high: "Wysoki (wynik podobieństwa ≥ .75)",
    },
    reset: {
      reset: "Resetuj bazę wektorową",
      resetting: "Czyszczenie wektorów...",
      confirm:
        "Baza danych wektorów tego obszaru roboczego zostanie zresetowana. Spowoduje to usunięcie wszystkich aktualnie osadzonych wektorów. Oryginalne pliki źródłowe pozostaną nietknięte. Ta czynność jest nieodwracalna.",
      error: "Nie można zresetować bazy danych wektorów obszaru roboczego!",
      success: "Baza danych wektorów obszaru roboczego została zresetowana!",
    },
  },
  agent: {
    "performance-warning":
      "Wydajność modeli LLM, które nie obsługują bezpośrednio wywoływania narzędzi, zależy w dużym stopniu od możliwości i dokładności modelu. Niektóre możliwości mogą być ograniczone lub niefunkcjonalne.",
    provider: {
      title: "Dostawca LLM dla agenta",
      description:
        "Konkretny dostawca i model LLM, który będzie używany dla agenta @agent, w tym obszarze roboczym.",
    },
    mode: {
      chat: {
        title: "Model czatu agenta",
        description:
          "Konkretny model czatu, który będzie używany dla agenta @agent tego obszaru roboczego.",
      },
      title: "Model agenta",
      description:
        "Konkretny model LLM, który będzie używany dla agenta @agent tego obszaru roboczego.",
      wait: "-- oczekiwanie na modele",
    },
    skill: {
      contextSearch: {
        title: "Wyszukiwanie kontekstu",
        description:
          "Pozwól agentowi przeszukiwać osadzone dokumenty i wspomnienia, aby pomóc odpowiedzieć na zapytanie, oraz zapisywać nowe wspomnienia na Twoją prośbę.",
        skills: {
          "search-documents": {
            title: "Osadzone dokumenty",
            description: "Przeszukuj dokumenty osadzone w przestrzeni roboczej",
          },
          "search-memories": {
            title: "Wspomnienia",
            description:
              "Przeszukuj globalne wspomnienia i wspomnienia przestrzeni roboczej",
          },
          "save-memory": {
            title: "Zapisuj wspomnienia",
            description:
              "Zapisuj wspomnienie przestrzeni roboczej, gdy poprosisz agenta, aby coś zapamiętał",
          },
        },
      },
      view: {
        title: "Wyświetlanie i podsumowywanie dokumentów",
        description:
          "Umożliwienie agentowi wyświetlenia listy i podsumowania zawartości aktualnie osadzonych plików obszaru roboczego.",
      },
      scrape: {
        title: "Pobieranie treści stron internetowych",
        description:
          "Zezwalaj agentowi na odwiedzanie i pobieranie zawartości stron internetowych.",
      },
      generate: {
        title: "Generowanie wykresów",
        description:
          "Pozwól domyślnemu agentowi generować różne typy wykresów na podstawie danych dostarczonych lub podanych na czacie.",
      },
      web: {
        title: "Wyszukiwanie i przeglądanie stron internetowych na żywo",
        description:
          "Pozwól swojemu agentowi na wyszukiwanie informacji w Internecie, aby odpowiadał na Twoje pytania, poprzez połączenie z dostawcą usług wyszukiwania (SERP).",
      },
      sql: {
        title: "Połączenie z bazą danych SQL",
        description:
          "Umożliw agentowi korzystanie z języka SQL, aby odpowiadał na Twoje pytania, poprzez połączenie z różnymi dostawcami baz danych SQL.",
      },
      filesystem: {
        title: "Dostęp do systemu plików",
        description:
          "Pozwól swoim agentom na odczytywanie, zapisywanie, wyszukiwanie i zarządzanie plikami w określonym katalogu. Obsługuje edycję plików, nawigację po katalogach oraz wyszukiwanie zawartości.",
        learnMore:
          "Dowiedz się więcej na temat tego, jak wykorzystać tę umiejętność.",
        configuration: "Konfiguracja",
        readActions: "Czytać akcje",
        writeActions: "Działania",
        warning:
          "Dostęp do systemu plików może być niebezpieczny, ponieważ może modyfikować lub usuwać pliki. Prosimy o zapoznanie się z <a>dokumentacją</a> przed włączeniem tej funkcji.",
        skills: {
          "read-text-file": {
            title: "Otwórz plik",
            description:
              "Otwórz i przeczytaj zawartość plików (tekst, kod, pliki PDF, obrazy itp.)",
          },
          "read-multiple-files": {
            title: "Odczytaj wiele plików",
            description: "Otwórz i przetwórz wiele plików jednocześnie.",
          },
          "list-directory": {
            title: "Lista kontaktów",
            description: "Wyświetl pliki i katalogi w określonym folderze.",
          },
          "search-files": {
            title: "Wyszukaj pliki",
            description: "Wyszukaj pliki według nazwy lub zawartości",
          },
          "get-file-info": {
            title: "Pobierz informacje o pliku",
            description: "Uzyskaj szczegółowe metadane dotyczące plików.",
          },
          "edit-file": {
            title: "Edytuj plik",
            description:
              "Wprowadzaj zmiany w plikach tekstowych, działając w oparciu o linie.",
          },
          "create-directory": {
            title: "Utwórz katalog",
            description: "Utwórz nowe katalogi",
          },
          "move-file": {
            title: "Przenieś/Przekształć nazwę pliku",
            description: "Przenieś lub zmień nazwę plików i katalogów",
          },
          "copy-file": {
            title: "Skopiuj plik",
            description: "Kopiuj pliki i katalogi",
          },
          "write-text-file": {
            title: "Utwórz plik tekstowy",
            description:
              "Utwórz nowe pliki tekstowe lub nadpisz istniejące pliki tekstowe.",
          },
        },
      },
      createFiles: {
        title: "Tworzenie dokumentów",
        description:
          "Pozwól swojemu agentowi tworzyć pliki w formatach binarnych, takich jak prezentacje PowerPoint, arkusze kalkulacyjne Excel, dokumenty Word i pliki PDF. Pliki można pobrać bezpośrednio z okna czatu.",
        configuration: "Dostępne typy dokumentów",
        skills: {
          "create-text-file": {
            title: "Pliki tekstowe",
            description:
              "Utwórz pliki tekstowe z dowolnym zawartością i rozszerzeniem (np. .txt, .md, .json, .csv).",
          },
          "create-pptx": {
            title: "Prezentacje w formacie PowerPoint",
            description:
              "Stwórz nowe prezentacje w formacie PowerPoint, zawierające slajdy, nagłówki i punkty.",
          },
          "create-pdf": {
            title: "Dokumenty w formacie PDF",
            description:
              "Tworzenie dokumentów PDF z plików w formacie Markdown lub zwykłego tekstu, z podstawowymi możliwościami stylizacji.",
          },
          "create-xlsx": {
            title: "Arkusze kalkulacyjne w programie Excel",
            description:
              "Stwórz arkusze kalkulacyjne w programie Excel, zawierające dane w formie tabel, z różnymi arkuszami i stylami.",
          },
          "create-docx": {
            title: "Dokumenty w formacie Word",
            description:
              "Stwórz dokumenty Word z podstawowymi stylami i formatowaniem.",
          },
        },
      },
      gmail: {
        title: "Połączenie z GMail",
        description:
          "Pozwól swojemu agentowi na interakcję z Gmail – wyszukiwanie wiadomości e-mail, czytanie wątków, tworzenie projektów, wysyłanie wiadomości e-mail oraz zarządzanie skrzynką odbiorczą. <a>Przeczytaj dokumentację</a>.",
        multiUserWarning:
          "Integracja z Gmailem nie jest dostępna w trybie wieloosobowym z powodów bezpieczeństwa. Aby korzystać z tej funkcji, należy wyłączyć tryb wieloosobowy.",
        configuration: "Konfiguracja Gmaila",
        deploymentId: "Identyfikator wdrażania",
        deploymentIdHelp:
          "ID aplikacji webowej z Google Apps Script, której używasz",
        apiKey: "Klucz API",
        apiKeyHelp:
          "Klucz API, który skonfigurowałeś w swoim projekcie Google Apps Script",
        configurationRequired:
          "Prosimy o skonfigurowanie identyfikatora wdrażania i klucza API, aby włączyć funkcje związane z Gmail.",
        configured: "Skonfigurowany",
        searchSkills: "Umiejętności wyszukiwania...",
        noSkillsFound:
          "Nie znaleziono żadnych kandydatów, którzy spełniałyby Twoje kryteria.",
        categories: {
          search: {
            title: "Wyszukaj i przeczytaj wiadomości e-mail",
            description:
              "Wyszukaj i przeczytaj e-maile z swojej skrzynki odbiorczej Gmail.",
          },
          drafts: {
            title: "Proponowane wiadomości e-mail",
            description: "Twórz, edytuj i zarządzaj wersjami e-maili.",
          },
          send: {
            title: "Wysyłanie i odpowiadanie na e-maile",
            description:
              "Wysyłaj e-maile i odpowiadaj na dyskusje natychmiast.",
          },
          threads: {
            title: "Zarządzaj wątkami wiadomości e-mail",
            description:
              "Zarządzaj wątkami e-maili – oznaczaj jako przeczytane/nieprzeczytane, archiwizuj, usuwaj",
          },
          account: {
            title: "Statystyki dotyczące integracji",
            description:
              "Przejrzyj statystyki skrzynki pocztowej oraz informacje dotyczące konta.",
          },
        },
        skills: {
          search: {
            title: "Wyszukaj wiadomości",
            description:
              "Wyszukaj wiadomości e-mail, używając składni zapytań w Gmail.",
          },
          readThread: {
            title: "Przeczytaj wątek",
            description:
              "Przeczytaj pełną sekcję korespondencji e-mail według identyfikatora.",
          },
          createDraft: {
            title: "Utwórz wersję roboczą",
            description: "Utwórz nowy projekt wiadomości e-mail",
          },
          createDraftReply: {
            title: "Stwórz wersję odpowiedzi",
            description: "Stwórz wstępną odpowiedź do istniejącego wątku.",
          },
          updateDraft: {
            title: "Aktualizacja wersji roboczej",
            description: "Zaktualizuj istniejący projekt e-maila",
          },
          getDraft: {
            title: "Otrzymaj wersję roboczą",
            description:
              "Pobierz konkretny wers dokumentu po jego identyfikatorze.",
          },
          listDrafts: {
            title: "Proponowane wersje",
            description: "Wyświetl wszystkie wersje e-maili.",
          },
          deleteDraft: {
            title: "Usuń wersję roboczą",
            description: "Usuń wersję roboczą wiadomości e-mail",
          },
          sendDraft: {
            title: "Wyślij wersję roboczą",
            description: "Wyślij istniejący projekt wiadomości e-mail",
          },
          sendEmail: {
            title: "Wyślij e-mail",
            description: "Wyślij e-mail natychmiast",
          },
          replyToThread: {
            title: "Odpowiedź na wątek",
            description: "Odpowiedz na wątek wiadomości e-mail natychmiast",
          },
          markRead: {
            title: "Mark Read",
            description: "Oznacz wątek jako przeczytany",
          },
          markUnread: {
            title: "Oznacz jako nieprzeczytane",
            description: "Oznacz wątek jako nieprzeczytany",
          },
          moveToTrash: {
            title: "Przenieś do kosza",
            description: "Przenieś wątek do kosza",
          },
          moveToArchive: {
            title: "Archiwum",
            description: "Zarchiwizuj wątek",
          },
          moveToInbox: {
            title: 'Przenieś do folderu "Otrzymane"',
            description: "Przenieś wątek do folderu „Ostatnie wiadomości”",
          },
          getMailboxStats: {
            title: "Statystyki skrzynki pocztowej",
            description:
              "Uzyskaj informacje o liczbie nieprzeczytanych wiadomości oraz statystyki dotyczące skrzynki pocztowej.",
          },
          getInbox: {
            title: "Otwórz skrzynkę odbiorczą",
            description:
              "Sprawne rozwiązanie, dzięki któremu można łatwo pobierać wiadomości z skrzynki odbiorczej z Gmaila.",
          },
        },
      },
      outlook: {
        title: "Łącznik Outlook",
        description:
          "Pozwól swojemu agentowi na interakcję z Microsoft Outlook – wyszukiwanie wiadomości e-mail, czytanie wątków, tworzenie projektów, wysyłanie wiadomości e-mail oraz zarządzanie skrzynką odbiorczą za pomocą Microsoft Graph API. <a>Przeczytaj dokumentację</a>.",
        multiUserWarning:
          "Integracja z Outlookiem nie jest dostępna w trybie wieloosobowym z powodów bezpieczeństwa. Aby skorzystać z tej funkcji, należy wyłączyć tryb wieloosobowy.",
        configuration: "Konfiguracja Outlooka",
        authType: "Typ konta",
        authTypeHelp:
          "Wybierz, które typy kont Microsoft mogą być używane do logowania. Opcja „Wszystkie konta” obsługuje zarówno konta osobiste, jak i konta związane z pracą/szkołą. Opcja „Tylko konta osobiste” ogranicza się do kont Microsoft stworzonych przez użytkowników. Opcja „Tylko konta organizacji” ogranicza się do kont z określonego tenanta Azure AD.",
        authTypeCommon: "Wszystkie konta (osobiste i związane z pracą/szkołą)",
        authTypeConsumers:
          "Tylko konta Microsoft dla pojedynczych użytkowników.",
        authTypeOrganization:
          "Konta tylko dla organizacji (wymaga identyfikatora najemcy)",
        clientId: "Identyfikator klienta (zwrócony przez aplikację)",
        clientIdHelp:
          "Identyfikator aplikacji (klienta) z rejestracji w Azure AD",
        tenantId: "Identyfikator (osoby wynajmującej)",
        tenantIdHelp:
          "Identyfikator (dla najemcy) z rejestracji aplikacji w Azure AD. Wymagany tylko w przypadku uwierzytelniania tylko dla danej organizacji.",
        clientSecret: "Klucz API",
        clientSecretHelp:
          "Wartość klienta, którą podali podczas rejestracji aplikacji w Azure AD",
        configurationRequired:
          "Prosimy o skonfigurowanie identyfikatora klienta i sekretu klienta, aby włączyć funkcje Outlook.",
        authRequired:
          "Najpierw zapisz swoje dane, a następnie zaloguj się przez Microsoft, aby dokończyć konfigurację.",
        authenticateWithMicrosoft: "Zaloguj się przy użyciu konta Microsoft",
        authenticated: "Pomyślnie uwierzytelniono w Microsoft Outlook.",
        revokeAccess: "Wydać uprawnienia",
        configured: "Skonfigurowany",
        searchSkills: "Umiejętności wyszukiwania...",
        noSkillsFound:
          "Nie znaleziono żadnych kandydatów, którzy spełniałyby Twoje kryteria.",
        categories: {
          search: {
            title: "Wyszukaj i przeczytaj wiadomości e-mail",
            description: "Wyszukuj i czytaj e-maile z swojej poczty Outlook.",
          },
          drafts: {
            title: "Proponowane wiadomości e-mail",
            description: "Twórz, edytuj i zarządzaj wersjami e-maili.",
          },
          send: {
            title: "Wysyłaj e-maile",
            description:
              "Wysyłaj nowe wiadomości e-mail lub odpowiadaj na wiadomości natychmiast.",
          },
          account: {
            title: "Statystyki dotyczące integracji",
            description:
              "Przejrzyj statystyki skrzynki pocztowej oraz informacje dotyczące konta.",
          },
        },
        skills: {
          getInbox: {
            title: "Otwórz skrzynkę odbiorczą",
            description:
              "Otrzymuj najnowsze wiadomości e-mail ze swojej poczty Outlook.",
          },
          search: {
            title: "Wyszukaj wiadomości",
            description:
              "Wyszukuj wiadomości e-mail, używając składni wyszukiwania Microsoft",
          },
          readThread: {
            title: "Przeczytaj rozmowę",
            description: "Przeczytaj pełną korespondencję mailową.",
          },
          createDraft: {
            title: "Stwórz wersję roboczą",
            description:
              "Utwórz nowy projekt wiadomości e-mail lub zaproponowany odpowiedź na istniejącą wiadomość.",
          },
          updateDraft: {
            title: "Aktualizacja wersji roboczej",
            description: "Zaktualizuj istniejący projekt wiadomości e-mail",
          },
          listDrafts: {
            title: "Proponowane wersje",
            description:
              "Wyświetl wszystkie wersje e-maili w trakcie tworzenia.",
          },
          deleteDraft: {
            title: "Usuń wersję roboczą",
            description: "Usuń wersję roboczą wiadomości e-mail",
          },
          sendDraft: {
            title: "Wyślij wersję roboczą",
            description: "Wyślij istniejący projekt wiadomości e-mail",
          },
          sendEmail: {
            title: "Wyślij e-mail",
            description:
              "Wyślij nową wiadomość e-mail lub odpowiedz na istniejącą wiadomość natychmiast.",
          },
          getMailboxStats: {
            title: "Statystyki skrzynki pocztowej",
            description:
              "Uzyskaj liczbę folderów oraz statystyki dotyczące skrzynki pocztowej.",
          },
        },
      },
      googleCalendar: {
        title: "Łącznik do Google Kalendarza",
        description:
          "Pozwól swojemu agentowi na interakcję z Google Calendar – przeglądaj kalendarze, sprawdzaj wydarzenia, twórz i aktualizuj wydarzenia oraz zarządzaj potwierdzeniami obecności. <a>Przeczytaj dokumentację</a>.",
        multiUserWarning:
          "Integracja z Google Calendar nie jest dostępna w trybie wieloosobowym z powodów bezpieczeństwa. Aby korzystać z tej funkcji, należy wyłączyć tryb wieloosobowy.",
        configuration: "Konfiguracja kalendarza Google",
        deploymentId: "Identyfikator wdrożenia",
        deploymentIdHelp:
          "ID aplikacji webowej z Google Apps Script, której używasz.",
        apiKey: "Klucz API",
        apiKeyHelp:
          "Klucz API, który skonfigurowałeś w swoim projekcie Google Apps Script",
        configurationRequired:
          "Prosimy o skonfigurowanie ID wdrażania i klucza API, aby włączyć funkcje związane z Google Calendar.",
        configured: "Skonfigurowane",
        searchSkills: "Umiejętności wyszukiwania...",
        noSkillsFound:
          "Nie znaleziono żadnych kandydatów, którzy spełniałyby Twoje kryteria.",
        categories: {
          calendars: {
            title: "Kalendarze",
            description: "Przeglądaj i zarządzaj swoimi kalendarzami Google.",
          },
          readEvents: {
            title: "Sprawdź wydarzenia",
            description: "Przeglądaj i wyszukuj wydarzenia w kalendarzu",
          },
          writeEvents: {
            title: "Tworzenie i aktualizacja wydarzeń",
            description: "Twórz nowe wydarzenia i modyfikuj istniejące.",
          },
          rsvp: {
            title: "Zarządzanie rezerwacjami",
            description: "Zarządzaj statusem odpowiedzi dla wydarzeń",
          },
        },
        skills: {
          listCalendars: {
            title: "Kalendarze",
            description:
              "Wypisz wszystkie kalendarze, które posiadasz lub do których subskrybujesz.",
          },
          getCalendar: {
            title: "Uzyskaj szczegółowe informacje o kalendarzu",
            description:
              "Uzyskaj szczegółowe informacje na temat konkretnego kalendarza.",
          },
          getEvent: {
            title: "Uzyskaj informacje o wydarzeniu",
            description:
              "Uzyskaj szczegółowe informacje na temat konkretnego wydarzenia",
          },
          getEventsForDay: {
            title: "Sprawdź wydarzenia na dany dzień",
            description:
              "Pobierz wszystkie wydarzenia zaplanowane na konkretny dzień.",
          },
          getEvents: {
            title: "Wyszukaj wydarzenia (zakres dat)",
            description: "Pobierz wydarzenia w określonym przedziale dat.",
          },
          getUpcomingEvents: {
            title: "Sprawdź nadchodzące wydarzenia",
            description:
              "Znajdź wydarzenia na dzisiaj, w tym tygodniu lub w tym miesiącu, używając prostych słów kluczowych.",
          },
          quickAdd: {
            title: "Szybkie dodanie wydarzenia",
            description:
              "Utwórz wydarzenie na podstawie opisu w języku naturalnym (np. „Spotkanie jutro o 15:00”)",
          },
          createEvent: {
            title: "Utwórz wydarzenie",
            description:
              "Utwórz nowe wydarzenie, mając pełną kontrolę nad wszystkimi jego właściwościami.",
          },
          updateEvent: {
            title: "Aktualizacja wydarzenia",
            description: "Zaktualizuj istniejącą wydarzenie w kalendarzu",
          },
          setMyStatus: {
            title: "Ustaw status odpowiedzi",
            description:
              "Przyjęć, odrzucić lub wyrazić wstępne zainteresowanie udziałem w wydarzeniu",
          },
        },
      },
      scheduledJob: {
        title: "Twórz zdefiniowane harmonogramy zadań",
        description:
          "Umożliw agentowi tworzenie powtarzalnych zadań w harmonogramie bezpośrednio z czatu (np. „codziennie w poniedziałek o 9:00, podsumuj zawartość mojej skrzynki pocztowej i wyślij mi e-mail”). Funkcja dostępna tylko w trybie dla jednego użytkownika.",
      },
      generateImage: {
        title: "Generuj obrazy",
        description:
          "Pozwól przedstawicielowi generować obrazy na podstawie rozmowy lub edytować dołączone obrazy, korzystając z wybranego dostawcy usług generowania obrazów.",
        noProvider:
          "Nie skonfigurowano dostawcy generowania obrazów, więc ta umiejętność zakończy się błędem, gdy agent jej użyje. Najpierw <a>skonfiguruj dostawcę</a>.",
      },
    },
    mcp: {
      title: "Serwery MCP",
      "loading-from-config": "Ładowanie serwerów MCP z pliku konfiguracyjnego",
      "learn-more": "Dowiedz się więcej o serwerach MCP.",
      "no-servers-found": "Nie znaleziono serwerów MCP.",
      "tool-warning":
        "Aby uzyskać najlepsze wyniki, rozważ wyłączenie niepotrzebnych narzędzi, aby zminimalizować zakłócenia.",
      "stop-server": "Zatrzymaj serwer MCP",
      "start-server": "Uruchom serwer MCP",
      "delete-server": "Usuń serwer MCP",
      "tool-count-warning":
        "Ten serwer MCP ma <b>włączone narzędzia ({{count}})</b>, które będą zużywać kontekst w każdej rozmowie.<br />Rozważ wyłączenie niepotrzebnych narzędzi, aby oszczędzać kontekst.",
      "startup-command": "Polecenie uruchamiające",
      command: "Rozkaz",
      arguments: "Argumenty",
      "not-running-warning":
        "Ten serwer MCP nie działa – może być zatrzymany lub może występować w nim błąd podczas uruchamiania.",
      "tool-call-arguments": "Argumenty wywoływania funkcji",
      "tools-enabled": "narzędzia są aktywne",
    },
    settings: {
      title: "Ustawienia umiejętności agenta",
      "max-tool-calls": {
        title: "Maksymalna liczba żądań narzędzi na odpowiedź",
        description:
          "Maksymalna liczba narzędzi, które agent może łączyć, aby wygenerować pojedynczą odpowiedź. Zapobiega to niekontrolowanemu wywoływaniu narzędzi i tworzeniu nieskończonych pętli.",
      },
      "intelligent-skill-selection": {
        title: "Inteligentny wybór umiejętności",
        description:
          "Umożliwia korzystanie z nieograniczonej liczby narzędzi oraz redukcję zużycia tokenów o do 80% na każde zapytanie – EverythingLLM automatycznie wybiera odpowiednie umiejętności dla każdego zapytania.",
        "max-tools": {
          title: "Narzędzia Max",
          description:
            "Maksymalna liczba narzędzi, które można wybrać dla każdego zapytania. Zalecamy ustawienie tej wartości na wyższe poziomy dla modeli o większym kontekście.",
        },
      },
      "clarifying-questions": {
        title:
          "Pozwól agentowi zadawać pytania, które pomogą wyjaśnić sytuację.",
        "beta-badge": "BEETA",
        description:
          "Po włączeniu, agenci mogą wstrzymać działanie, aby zadać krótkie, wyjaśniające pytania, jeśli zapytanie jest niejednoznaczne.",
        "max-per-turn": {
          title: "Maksymalna liczba pytań na turę",
          description:
            "Ile pytań wyjaśniających może zadać agent podczas jednej ankiety?",
        },
      },
    },
  },
  recorded: {
    title: "Czaty w obszarach roboczych",
    description:
      "Są to wszystkie czaty i wiadomości wysłane przez użytkowników uporządkowane według daty utworzenia.",
    export: "Eksport",
    table: {
      id: "ID",
      by: "Wysłane przez",
      workspace: "Obszar roboczy",
      prompt: "Prompt",
      response: "Odpowiedź",
      at: "Wysłane o",
    },
  },
  customization: {
    interface: {
      title: "Preferencje interfejsu użytkownika",
      description: "Ustaw preferencje interfejsu użytkownika dla AnythingLLM.",
    },
    branding: {
      title: "Branding i white-labeling",
      description:
        "Oznakuj swoją instancję AnythingLLM niestandardowym brandingiem.",
      tabs: {
        identity: "Tożsamość",
        colors: "Kolory",
        sidebar: "Pasek boczny",
        browser: "Przeglądarka",
      },
    },
    chat: {
      title: "Czat",
      description: "Ustaw preferencje czatu dla AnythingLLM.",
      auto_submit: {
        title: "Automatyczne przesyłanie mowy",
        description: "Automatyczne przesyłanie mowy po wykryciu ciszy.",
      },
      auto_speak: {
        title: "Automatyczne wypowiadanie odpowiedzi",
        description: "Automatycznie wypowiadaj odpowiedzi AI.",
      },
      spellcheck: {
        title: "Włącz sprawdzanie pisowni",
        description:
          "Włącz lub wyłącz sprawdzanie pisowni w polu wprowadzania tekstu.",
      },
    },
    items: {
      theme: {
        title: "Motyw",
        description: "Wybierz preferowany motyw kolorystyczny dla aplikacji.",
      },
      "show-scrollbar": {
        title: "Pokaż pasek przewijania",
        description: "Włącz lub wyłącz pasek przewijania w oknie czatu.",
      },
      "support-email": {
        title: "E-mail wsparcia",
        description:
          "Ustaw adres e-mail, który będzie dostępny dla użytkowników, gdy potrzebują pomocy.",
      },
      "app-name": {
        title: "Nazwa",
        description:
          "Ustawienie nazwy wyświetlanej na stronie logowania dla wszystkich użytkowników.",
      },
      "display-language": {
        title: "Język",
        description:
          "Wybierz preferowany język interfejsu użytkownika AnythingLLM - jeśli dostępne są tłumaczenia.",
      },
      logo: {
        title: "Logo",
        description:
          "Prześlij swoje niestandardowe logo, aby wyświetlić je na wszystkich stronach.",
        add: "Dodaj niestandardowe logo",
        recommended: "Zalecany rozmiar: 800 x 200",
        remove: "Usuń",
        replace: "Zmień",
      },
      "browser-appearance": {
        title: "Wygląd przeglądarki",
        description:
          "Dostosuj wygląd karty przeglądarki, gdy aplikacja jest otwarta.",
        tab: {
          title: "Tytuł",
          description:
            "Ustawienie niestandardowego tytułu karty, gdy aplikacja jest otwarta w przeglądarce.",
        },
        favicon: {
          title: "Favicon",
          description:
            "Użyj niestandardowej ikony favicon dla karty przeglądarki.",
        },
      },
      "sidebar-footer": {
        title: "Linki w stopce",
        description: "Dostosuj linki wyświetlane w stopce paska bocznego.",
        icon: "Ikona",
        link: "Link",
      },
      "render-html": {
        title: "Renderowanie HTML w czacie",
        description:
          "Wyświetlanie odpowiedzi w formacie HTML w odpowiedziach asystenta.\nMoże to prowadzić do znacznie wyższej jakości odpowiedzi, ale również wiąże się z potencjalnymi zagrożeniami bezpieczeństwa.",
      },
      "disable-auto-scroll": {
        title: "Wyłącz automatyczne przewijanie",
        description:
          "Wyłącz automatyczne przewijanie do końca okna czatu po otrzymaniu nowych wiadomości.",
      },
      palette: {
        title: "Paleta kolorów",
        description:
          "Wybierz paletę kolorów. Dotyczy zarówno trybu jasnego, jak i ciemnego.",
        enforced:
          "Twój administrator ustawił paletę kolorów dla tej konkretnej instancji.",
        "default-badge": "Domyślne",
      },
      "instance-palettes": {
        title: "Palety kolorów",
        description:
          "Kliknij paletę, aby ustawić ją jako domyślną dla wszystkich w tej instancji. Niestandardowe palety składają się z koloru głównego, który barwi tło, pasek boczny i zawartość, oraz koloru akcentu dla przycisków i linków.",
        new: "Nowa paleta",
        edit: "Edytuj paletę",
        delete: "Usuń paletę",
        name: "Nazwa palety",
        "name-required": "Nadaj palecie nazwę.",
        colors: {
          main: "Główny kolor",
          accent: "Kolor akcentu",
        },
        "preview-note":
          "Zmiany są widoczne w podglądzie w całej aplikacji i zostaną zapisane po kliknięciu „Gotowe”.",
        done: "Gotowe",
        cancel: "Anuluj",
        enforce: "Wymuś domyślną paletę",
        "enforce-description":
          "Wszyscy w tej instancji używają domyślnej palety i nie mogą jej zmienić.",
        "save-failed": "Nie udało się zapisać palet kolorów: {{error}}",
      },
    },
  },
  api: {
    title: "Klucze API",
    description:
      "Klucze API umożliwiają dostęp do instancji AnythingLLM i zarządzanie nią.",
    link: "Przeczytaj dokumentację API",
    generate: "Generuj nowy klucz API",
    empty: "Nie znaleziono kluczy API",
    actions: "Akcje",
    messages: {
      error: "Błąd: {{error}}",
    },
    modal: {
      title: "Utwórz nowy klucz API",
      cancel: "Anuluj",
      close: "Zamknij",
      create: "Utwórz klucz API",
      helper:
        "Po utworzeniu klucz API może być używany do programowego dostępu do tej instancji AnythingLLM i jej konfiguracji.",
      name: {
        label: "Nazwa",
        placeholder: "Integracja produkcyjna",
        helper:
          "Opcjonalne. Użyj przyjaznej nazwy, aby później łatwo rozpoznać ten klucz.",
      },
      editTitle: "Edytuj zakresy klucza API",
      save: "Zapisz",
      scope: {
        label: "Zakresy",
        helper: {
          full: "Może uzyskiwać dostęp do wszystkiego w tej instancji i wszystkim zarządzać.",
          chat: "Czatowanie z obszarami roboczymi i w wątkach, tworzenie nowych wątków i czytanie historii czatu.",
          workspace:
            "Aktualizowanie lub usuwanie obszarów roboczych, ich osadzonych dokumentów i wątków. Do czatowania potrzebny jest zakres „Czat”.",
          documents:
            "Przesyłanie, czytanie i porządkowanie dokumentów we wspólnym magazynie dokumentów. Klucz ograniczony do wybranych obszarów roboczych może przesyłać tylko do tych obszarów.",
          openai:
            "Korzystanie z punktów końcowych zgodnych z OpenAI, w tym z Chat completions w obszarach roboczych klucza.",
          embeds: "Zarządzanie osadzonymi czatami i czytanie ich rozmów.",
          mcp: "Wyświetlanie, uruchamianie, zatrzymywanie i usuwanie serwerów MCP oraz włączanie i wyłączanie ich narzędzi. Dodanie lub edycja serwera wymaga „Pełnego dostępu”.",
          users:
            "Zarządzanie użytkownikami, zaproszeniami i członkostwem w obszarach roboczych. Nie może tworzyć ani zmieniać administratorów.",
          sso: "Wydawanie tokenów logowania, które logują jako dowolny użytkownik, także administrator. Traktuj ten klucz jak klucz z pełnym dostępem.",
        },
      },
      workspaces: {
        label: "Ogranicz do wybranych obszarów roboczych",
        placeholder: "Wybierz obszary robocze",
        empty: "Nie znaleziono obszarów roboczych",
        helper:
          "Bez ograniczenia zakresy klucza obejmują wszystkie obszary robocze.",
        instanceWide:
          "Te zakresy działają na całą instancję i nie są ograniczone do wybranych obszarów roboczych: {{scopes}}",
      },
    },
    row: {
      copy: "Kopiuj klucz API",
      copied: "Skopiowano",
      unnamed: "--",
      deleteConfirm:
        "Czy na pewno chcesz dezaktywować ten klucz API?\nPo tej operacji nie będzie już można go używać.\n\nTej akcji nie można cofnąć.",
      edit: "Edytuj zakresy",
      noScopes: "Brak zakresów",
      noWorkspaces: "Brak obszarów roboczych",
    },
    table: {
      name: "Nazwa",
      key: "Klucz API",
      by: "Utworzony przez",
      created: "Utworzony o",
      scope: "Zakres",
    },
    scopes: {
      full: "Pełny dostęp",
      chat: "Czat",
      workspace: "Obszary robocze",
      documents: "Dokumenty",
      openai: "Zgodne z OpenAI",
      embeds: "Osadzone czaty",
      mcp: "Serwery MCP",
      users: "Użytkownicy",
      sso: "SSO",
    },
  },
  llm: {
    title: "Preferencje LLM",
    description:
      "Tutaj skonfigurujesz dostawcę modeli językowych używanych do czatów i embeddingów. Upewnij się, że wszystkie klucze są aktualne i poprawne - bez tego AnythingLLM nie będzie działać.",
    provider: "Dostawca LLM",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Punkt końcowy usługi Azure",
        api_key: "Klucz API",
        chat_deployment_name: "Nazwa wdrożenia czatu",
        chat_model_token_limit: "Limit tokenów modelu czatu",
        model_type: "Typ modelu",
        default: "Domyślne",
        reasoning: "Uzasadnienie",
        agent_api: "API agenta",
        agent_api_tooltip:
          "API używane do wywołań agenta. Pozostaw Chat Completions, chyba że Twoje wdrożenie wymaga Responses API (np. GPT-6 z narzędziami). Nie każdy model ani region obsługuje Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
        model_type_tooltip:
          "Jeśli w Państwa systemie używany jest model rozumowania (np. o1, o1-mini, o3-mini), ustaw tę opcję na „Rozumowanie”. W przeciwnym razie, Państwa zapytania w czacie mogą nie działać.",
      },
    },
  },
  transcription: {
    title: "Preferencje modelu transkrypcji",
    description:
      "Tutaj skonfigurujesz dostawcę modeli używanych do transkrypcji plików audio i wideo. Upewnij się, że klucze są poprawne - bez tego pliki audio nie będą transkrybowane.",
    provider: "Dostawca usług transkrypcji",
    "warn-start":
      "Korzystanie z lokalnego modelu Whisper na komputerach z ograniczoną pamięcią RAM lub procesorem może spowodować przerwanie pracy AnythingLLM podczas przetwarzania plików multimedialnych.",
    "warn-recommend":
      "Zalecana konfiguracja to co najmniej 2 GB pamięci RAM, przesyłaj pliki <10 MB.",
    "warn-end":
      "Wbudowany model zostanie automatycznie pobrany przy pierwszym użyciu.",
  },
  embedding: {
    title: "Preferencje dot. embeddingów",
    "desc-start":
      "W przypadku korzystania z LLM, który nie obsługuje natywnie silnika embeddingów - może być konieczna dodatkowa konfiguracja poświadczeń.",
    "desc-end":
      "Embedding to proces przekształcania tekstu na wektory. Poświadczenia są wymagane do przekształcenia plików i tekstu za pomocą wybranego modelu.",
    provider: {
      title: "Model używany do tworzenia embeddingów",
    },
  },
  text: {
    title: "Preferencje dot. podziału tekstu i dzielenia na fragmenty",
    "desc-start":
      "Czasami może zaistnieć potrzeba zmiany domyślnego sposobu, w jaki nowe dokumenty są dzielone i fragmentowane przed wstawieniem ich do wektorowej bazy danych.",
    "desc-end":
      "Powinieneś modyfikować to ustawienie tylko wtedy, gdy rozumiesz, jak działa dzielenie tekstu i jakie są jego skutki uboczne.",
    size: {
      title: "Rozmiar fragmentu tekstu",
      description:
        "Jest to maksymalna długość znaków, które mogą występować w pojedynczym wektorze.",
      recommend: "Maksymalna długość modelu osadzonego wynosi",
    },
    overlap: {
      title: "Nakładanie się fragmentów tekstu",
      description:
        "Jest to maksymalna liczba nakładających się znaków, które występuje podczas fragmentacji między dwoma sąsiednimi fragmentami tekstu.",
    },
  },
  vector: {
    title: "Wektorowa baza danych",
    description:
      "Tutaj skonfigurujesz wektorową bazę danych dla AnythingLLM. Upewnij się, że wszystkie ustawienia są poprawne.",
    provider: {
      title: "Wektorowa baza danych",
      description: "LanceDB nie wymaga żadnej konfiguracji.",
    },
  },
  embeddable: {
    title: "Osadzone widżety czatu",
    description:
      "Osadzane widżety czatu to publiczne interfejsy czatu, które są powiązane z pojedynczym obszarem roboczym. Umożliwiają one tworzenie przestrzeni roboczych, które następnie można publikować na całym świecie.",
    create: "Utwórz osadzenie",
    table: {
      workspace: "Obszar roboczy",
      chats: "Wysłane wiadomości",
      active: "Aktywne domeny",
      created: "Utworzony",
    },
  },
  "embed-chats": {
    title: "Historia czatu",
    export: "Eksport",
    description:
      "Są to wszystkie czaty i wiadomości z dowolnego opublikowanego widżetu czatu.",
    table: {
      embed: "Obszar roboczy",
      sender: "Nadawca",
      message: "Wiadomość",
      response: "Odpowiedź",
      at: "Wysłane o",
      feedback: "Opinia",
    },
  },
  event: {
    title: "Dzienniki zdarzeń",
    description: "Wyświetl wszystkie akcje i zdarzenia.",
    clear: "Wyczyść dzienniki zdarzeń",
    table: {
      type: "Typ zdarzenia",
      user: "Użytkownik",
      occurred: "Wystąpiło o",
    },
  },
  privacy: {
    title: "Prywatność i obsługa danych",
    description:
      "Jest to konfiguracja sposobu, w jaki połączeni dostawcy zewnętrzni i AnythingLLM przetwarzają dane użytkownika.",
    anonymous: "Włączona anonimowa telemetria",
  },
  connectors: {
    "search-placeholder": "Wyszukaj źródła danych",
    "no-connectors": "Nie znaleziono źródeł danych.",
    obsidian: {
      vault_location: "Lokalizacja folderu Obsidian",
      vault_description:
        "Wybierz folder Obsidian, aby zaimportować wszystkie notatki i ich połączenia.",
      selected_files: "Znaleziono {{count}} plików markdown",
      importing: "Importowanie folderu Obsidian...",
      import_vault: "Importuj folder",
      processing_time:
        "Może to trochę potrwać w zależności od wielkości folderu.",
      vault_warning:
        "Aby uniknąć konfliktów, upewnij się, że folder Obsidian nie jest aktualnie otwarty.",
    },
    github: {
      name: "GitHub Repo",
      description:
        "Zaimportuj całe publiczne lub prywatne repozytorium GitHub jednym kliknięciem.",
      URL: "Adres URL repozytorium GitHub",
      URL_explained: "Adres URL repozytorium GitHub, które chcesz pobrać.",
      token: "Token dostępu GitHub",
      optional: "opcjonalny",
      token_explained: "Token dostępu, zapobiegający ograniczeniu szybkości.",
      token_explained_start: "Bez ",
      token_explained_link1: "Osobistego tokenu dostępu ",
      token_explained_middle:
        "API GitHub może ograniczać liczbę plików, które mogą zostać pobrane ze względu na limity szybkości. Utwórz",
      token_explained_link2: " tymczasowy token dostępu",
      token_explained_end: " aby uniknąć tego problemu.",
      ignores: "Ignorowane pliki",
      git_ignore:
        "Lista w formacie .gitignore. Naciśnij enter po każdym wpisie, aby go zapisać.",
      task_explained:
        "Po zakończeniu wszystkie pliki będą dostępne do osadzenia w obszarach roboczych w selektorze dokumentów.",
      branch: "Gałąź, z której mają być pobierane pliki.",
      branch_loading: "-- ładowanie dostępnych gałęzi",
      branch_explained: "Gałąź, z której mają być pobierane pliki.",
      token_information:
        "Bez wypełnienia <b>GitHub Access Token</b> ten konektor danych będzie mógł pobierać tylko pliki <b>z głównego katalogu</b> repozytorium ze względu na ograniczenia szybkości publicznego API GitHub.",
      token_personal:
        "Uzyskaj bezpłatny osobisty token dostępu do konta GitHub tutaj.",
    },
    gitlab: {
      name: "GitLab Repo",
      description:
        "Zaimportuj całe publiczne lub prywatne repozytorium GitLab jednym kliknięciem.",
      URL: "Adres URL repozytorium GitLab",
      URL_explained: "Adres URL repozytorium GitLab, które chcesz pobrać.",
      token: "Token dostępu GitLab",
      optional: "opcjonalny",
      token_description:
        "Wybierz dodatkowe elementy do pobrania z interfejsu API GitLab.",
      token_explained_start: "Bez ",
      token_explained_link1: "Osobistego tokenu dostępu ",
      token_explained_middle:
        "API GitLab może ograniczyć liczbę plików, które mogą zostać pobrane ze względu na limity szybkości. Utwórz",
      token_explained_link2: " tymczasowy token dostępu",
      token_explained_end: " aby uniknąć tego problemu.",
      fetch_issues: "Pobierz Issues jako Dokumenty",
      ignores: "Ignorowane pliki",
      git_ignore:
        "Lista w formacie .gitignore. Naciśnij enter po każdym wpisie, aby go zapisać.",
      task_explained:
        "Po zakończeniu wszystkie pliki będą dostępne do osadzenia w obszarach roboczych w selektorze dokumentów.",
      branch: "Gałąź, z której chcesz pobierać pliki",
      branch_loading: "-- ładowanie dostępnych gałęzi",
      branch_explained: "Gałąź, z której mają być pobierane pliki.",
      token_information:
        "Bez wypełnienia <b>GitLab Access Token</b> ten konektor danych będzie mógł pobierać tylko pliki <b>z głównego katalogu</b> repozytorium ze względu na ograniczenia szybkości publicznego API GitLab.",
      token_personal:
        "Uzyskaj bezpłatny osobisty token dostępu do konta GitLab tutaj.",
    },
    youtube: {
      name: "Transkrypcja YouTube",
      description: "Zaimportuj transkrypcję całego filmu YouTube z łącza.",
      URL: "Adres URL filmu YouTube",
      URL_explained_start:
        "Wprowadź adres URL dowolnego filmu z YouTube, aby pobrać jego transkrypcję. Film musi zawierać",
      URL_explained_link: " napisy",
      URL_explained_end: ".",
      task_explained:
        "Po zakończeniu transkrypcja będzie dostępna do osadzenia w obszarach roboczych w selektorze dokumentów.",
    },
    "website-depth": {
      name: "Masowe pobieranie zawartości web",
      description:
        "Pobiera treści ze strony internetowej wraz z jej podstronami do określonej głębokości (liczby podstron).",
      URL: "Adres URL witryny",
      URL_explained:
        "Adres URL strony internetowej, z której chcesz pobrać treści.",
      depth: "Głębokość przeszukiwania",
      depth_explained:
        "Określa ile poziomów podstron zostanie przeszukanych począwszy od głównego adresu URL.",
      max_pages: "Maksymalna liczba stron",
      max_pages_explained: "Maksymalna liczba stron do pobrania.",
      task_explained:
        "Po zakończeniu cała pobrana zawartość będzie dostępna do dodania w obszarach roboczych w oknie dodawania danych.",
    },
    confluence: {
      name: "Confluence",
      description: "Zaimportuj całą stronę Confluence jednym kliknięciem.",
      deployment_type: "Rodzaj wdrożenia Confluence",
      deployment_type_explained:
        "Określ, czy instancja Confluence jest hostowana w chmurze Atlassian, czy samodzielnie.",
      base_url: "Bazowy adres URL Confluence",
      base_url_explained: "Jest to podstawowy adres URL Confluence.",
      space_key: "Klucz przestrzeni Confluence",
      space_key_explained:
        "Jest to klucz instancji Confluence. Zwykle zaczyna się od ~",
      username: "Nazwa użytkownika Confluence",
      username_explained: "Nazwa użytkownika Confluence",
      auth_type: "Typ autoryzacji Confluence",
      auth_type_explained:
        "Wybierz typ uwierzytelniania, którego chcesz użyć do uzyskania dostępu do Confluence.",
      auth_type_username: "Nazwa użytkownika i token dostępu",
      auth_type_personal: "Osobisty token dostępu",
      token: "Token dostępu do Confluence",
      token_explained_start:
        "W celu uwierzytelnienia należy podać token dostępu. Token dostępu można wygenerować ",
      token_explained_link: "tutaj",
      token_desc: "Token dostępu",
      pat_token: "Osobisty token dostępu do Confluence",
      pat_token_explained: "Osobisty token dostępu do Confluence.",
      task_explained:
        "Po zakończeniu zawartość strony będzie dostępna do osadzenia w obszarach roboczych w selektorze dokumentów.",
      bypass_ssl: "Omijanie weryfikacji certyfikatu SSL",
      bypass_ssl_explained:
        "Włącz tę opcję, aby ominąć weryfikację certyfikatu SSL dla instancji Confluence, które są samodzielnie hostowane i posiadają certyfikat samodzielnie podpisany.",
    },
    manage: {
      documents: "Dokumenty",
      "data-connectors": "Źródła danych",
    },
    directory: {
      "my-documents": "Moje dokumenty",
      "new-folder": "Nowy folder",
      "search-document": "Wyszukiwanie dokumentu",
      "no-documents": "Brak dokumentów",
      "move-workspace": "Przenieś do obszaru roboczego",
      "delete-confirmation":
        "Czy na pewno chcesz usunąć te pliki i foldery? Spowoduje to usunięcie plików z systemu i automatyczne usunięcie ich z istniejących obszarów roboczych. Działanie to nie jest odwracalne.",
      "removing-message":
        "Usuwanie dokumentów {{count}} i folderów {{folderCount}}. Proszę czekać.",
      "move-success": "Pomyślnie przeniesiono {{count}} dokumentów.",
      no_docs: "Brak dokumentów",
      select_all: "Wybierz wszystko",
      deselect_all: "Odznacz wszystko",
      remove_selected: "Usuń wybrane",
      save_embed: "Zapisz",
      "total-documents_one": "{{count}} dokument",
      "total-documents_other": "{{count}} dokumenty",
      "search-results_one": "{{count}} wynik",
      "search-results_other": "Wyniki {{count}}",
      "in-workspace": "W miejscu pracy",
      "upload-files": "Prześlij pliki",
      "add-link": "Dodaj link",
      "selected-count_one": "{{count}} został wybrany",
      "selected-count_other": "{{count}} wybrano",
      "move-to-folder": "Przenieś do folderu",
      "ready-to-embed_one": "Plik {{count}} gotowy do wstawienia",
      "ready-to-embed_other": "Pliki {{count}} gotowe do wstawienia",
      "add-to-queue": "Dodaj do kolejki",
      staged: "Gotowy do włączenia",
      pinned: "Oznaczony",
      watching: "Oglądanie",
      pin: "Dodaj do pulpitu",
      unpin: "Usuń z obszaru roboczego",
      watch: "Uważaj na zmiany",
      unwatch: "Przestań czekać na zmiany",
      "remove-from-workspace": "Usunięcie z obszaru roboczego",
    },
    upload: {
      "processor-offline": "Procesor dokumentów niedostępny",
      "processor-offline-desc":
        "Nie możemy teraz przesłać plików, ponieważ procesor dokumentów jest w trybie offline. Spróbuj ponownie później.",
      "click-upload": "Kliknij, aby przesłać lub przeciągnij i upuść",
      "file-types":
        "obsługuje pliki tekstowe, csv, arkusze kalkulacyjne, pliki audio i wiele więcej!",
      "or-submit-link": "lub prześlij link",
      "placeholder-link": "https://example.com",
      fetching: "Pobieranie...",
      "fetch-website": "Pobierz zawartość strony",
      "privacy-notice":
        "Pliki zostaną przetworzone w obrębie danej instancji AnythingLLM. Pliki te nie będą udostępniane innym podmiotom.",
    },
    pinning: {
      what_pinning: "Czym jest przypinanie dokumentów?",
      pin_explained_block1:
        "Kiedy <b>przypinasz</b> dokument w AnythingLLM, dodamy całą zawartość dokumentu do okna promptu, aby LLM mógł w pełni zrozumieć jego treść.",
      pin_explained_block2:
        "Działa to najlepiej w przypadku <b>dużych modeli kontekstowych</b> lub małych plików, które są krytyczne dla bazy wiedzy.",
      pin_explained_block3:
        "Jeśli domyślnie nie otrzymujesz pożądanych odpowiedzi z AnythingLLM, przypinanie jest świetnym sposobem na uzyskanie wyższej jakości odpowiedzi za jednym kliknięciem.",
      accept: "Ok, rozumiem",
    },
    watching: {
      what_watching: "Do czego służy oglądanie dokumentu?",
      watch_explained_block1:
        "Podczas <b>obserwowania</b> dokumentu w AnythingLLM będziemy <i>automatycznie</i> synchronizować zawartość dokumentu z jego oryginalnym źródłem w regularnych odstępach czasu. Spowoduje to automatyczną aktualizację zawartości w każdym obszarze roboczym, w którym ten plik jest zarządzany.",
      watch_explained_block2:
        "Ta funkcja obsługuje obecnie treści online i nie będzie dostępna dla dokumentów przesyłanych ręcznie.",
      watch_explained_block3_start:
        "Możesz zarządzać obserwowanymi dokumentami z poziomu",
      watch_explained_block3_link: "Menedżer plików",
      watch_explained_block3_end: " widok administratora.",
      accept: "Ok, rozumiem",
    },
    gitea: {
      name: "Repozytorium Gitea",
      description:
        "Zaimportuj całą publiczną lub prywatną repozytorium z dowolnej instancji Gitea w jednym kliknięciu.",
      URL: "Adres repozytorium Gitea",
      URL_explained:
        "Adres URL repozytorium, które chcesz pobrać na swojej instancji Gitea – wspierane są również instancje samodzielnie zarządzane.",
      token: "Token dostępu do Gitea",
      optional: "opcjonalne",
      token_explained:
        "Token dostępu jest wymagany do pobierania prywatnych repozytoriów lub repozytoriów na serwerach, które wymagają uwierzytelniania.",
      token_explained_start: "Bez",
      token_explained_link1: "Token dostępu",
      token_explained_end:
        "Można pobierać tylko repozytoria, które są publicznie dostępne przez Twoją instancję Gitea.",
      ignores: "Plik ignoruje",
      git_ignore:
        "Utwórz plik w formacie `.gitignore`, aby wykluczyć określone pliki podczas pobierania. Po wprowadzeniu nazwy każdego pliku, który chcesz pominąć, naciśnij Enter.",
      task_explained:
        "Po zakończeniu procesu, wszystkie pliki będą dostępne do włączenia w obszary robocze za pomocą narzędzia wyboru dokumentów.",
      branch: "Główna gałąź, z której chcesz pobrać pliki.",
      branch_loading: "– Wczytywanie dostępnych gałęzi –",
      branch_explained: "Główna gałąź, z której chcesz pobrać pliki.",
      token_information:
        "Bez wprowadzenia wartości tokenu dostępu do <b>Gitea</b>, ten adapter danych będzie mógł pobierać tylko pliki z repozytoriów, które są <b>dostępne publicznie</b> w Twojej instancji Gitea.",
    },
  },
  chat_window: {
    preset_compact_description:
      "Podsumuj tę rozmowę, aby zwolnić miejsce w oknie kontekstowym.",
    compaction: {
      compact_chat: "Podsumuj rozmowę, aby zwolnić miejsce",
      summarized: "Rozmowa podsumowana",
      tokens: "~{{tokens}} tokenów",
      summarizing: "Podsumowywanie rozmowy...",
      summarizing_step: "Podsumowywanie rozmowy ({{step}} z {{steps}})...",
      title: "Podsumowanie rozmowy",
      description:
        "Wiadomości znajdujące się powyżej tego punktu nadal są wyświetlane, ale model otrzymuje zamiast nich podsumowanie.",
      chats_summarized: "Podsumowane rozmowy",
      tokens_saved: "Zaoszczędzone tokeny",
      before: "Przed",
      after: "Po",
      stopped:
        "Podsumowywanie zostało zatrzymane. Twoja rozmowa nie została zmieniona.",
      failed: "Nie udało się podsumować rozmowy.",
    },
    loading_chat_history: "Ładowanie historii czatu...",
    loading_chat_recalling: "Odtwarzam naszą rozmowę...",
    loading_chat_remembering: "Przypominam sobie, o czym rozmawialiśmy...",
    attachments_processing: "Załączniki są przetwarzane. Proszę czekać...",
    send_message: "Wyślij wiadomość",
    attach_file: "Dołącz plik do tego czatu",
    text_size: "Zmiana rozmiaru tekstu.",
    microphone: "Wypowiedz swoją prośbę.",
    send: "Wyślij wiadomość do obszaru roboczego",
    tts_speak_message: "Wypowiedz komunikat głosowo",
    copy: "Kopiuj",
    regenerate: "Generuj ponownie",
    regenerate_response: "Wygeneruj ponownie odpowiedź",
    good_response: "Dobra odpowiedź",
    more_actions: "Więcej działań",
    fork: "Utwórz rozgałęzienie",
    delete: "Usuń",
    cancel: "Anuluj",
    edit_prompt: "Edytuj prompt",
    edit_response: "Edytuj odpowiedź",
    preset_reset_description: "Wyczyść historię czatu i rozpocznij nowy czat",
    add_new_preset: " Dodaj nowe polecenie slash",
    command: "Polecenie",
    your_command: "twoje-polecenie",
    placeholder_prompt: "Ta treść zostanie dodana przed Twoim pytaniem.",
    description: "Opis",
    placeholder_description: "Stwórz opis swojego polecenia slash.",
    save: "Zapisz",
    small: "Mały",
    normal: "Normalny",
    large: "Duży",
    workspace_llm_manager: {
      search: "Wyszukaj dostawców LLM",
      loading_workspace_settings: "Ładowanie ustawień obszaru roboczego...",
      available_models: "Dostępne modele dla {{provider}}",
      available_models_description:
        "Wybierz model, który będzie używany w tym obszarze roboczym.",
      save: "Użyj tego modelu",
      saving: "Ustawienie modelu jako domyślnego dla obszaru roboczego...",
      missing_credentials: "Temu dostawcy brakuje poświadczeń!",
      missing_credentials_description:
        "Kliknij, aby skonfigurować poświadczenia",
    },
    submit: "Prześlij",
    edit_info_user:
      '"Wyślij" powoduje ponowne wygenerowanie odpowiedzi przez sztuczną inteligencję. "Zapisz" aktualizuje tylko Twoje wiadomości.',
    edit_info_assistant:
      "Twoje zmiany zostaną zapisane bezpośrednio w tej odpowiedzi.",
    see_less: "Zobacz mniej",
    see_more: "Zobacz więcej",
    tools: "Narzędzia",
    text_size_label: "Rozmiar czcionki",
    select_model: "Wybierz model",
    sources: "Źródła",
    document: "Dokument",
    similarity_match: "mecz",
    source_count_one: "{{count}} – odniesienie",
    source_count_other: "{{count}} – odnośniki",
    add_new: "Dodaj nowe",
    edit: "Edytuj",
    publish: "Opublikować",
    stop_generating: "Przestań generować odpowiedź",
    slash_commands: "Polecenia skrótowe",
    agent_skills: "Umiejętności agenta",
    manage_agent_skills: "Zarządzanie umiejętnościami agentów",
    agent_skills_disabled_in_session:
      "Nie można modyfikować umiejętności podczas trwającej sesji. Aby zakończyć sesję, należy najpierw użyć komendy /exit.",
    start_agent_session: "Rozpocznij sesję dla agenta",
    use_agent_session_to_use_tools:
      "Możesz korzystać z narzędzi w czacie, inicjując sesję z agentem, wpisując '@agent' na początku swojego zapytania.",
    agent_invocation: {
      model_wants_to_call: "Model chce zadzwonić",
      approve: "Zaakceptować",
      reject: "Odrzucić",
      always_allow: "Zawsze należy uwzględnić {{skillName}}",
      tool_call_was_approved:
        "Zgłoszenie dotyczące narzędzia zostało zatwierdzone.",
      tool_call_was_rejected: "Żądanie użycia narzędzia zostało odrzucone.",
      clarifying_skip: "Pozwól agentowi podjąć decyzję",
      clarifying_submit: "Prześlij",
      clarifying_skipped: "Pozwól agencji podjąć decyzję.",
      clarifying_timeout: "Brak odpowiedzi złożonej w odpowiednim terminie.",
      clarifying_pagination: "{{current}} w {{total}}",
      clarifying_prev_aria: "Poprzednie pytanie",
      clarifying_next_aria: "Następne pytanie",
      clarifying_close_aria: "Zamknij i pomiń",
      clarifying_other: "Inne",
      clarifying_other_placeholder: "Wprowadź swoją odpowiedź",
      batch_progress: "{{answered}} z {{total}} odpowiedział",
      batch_skip_this: "Przełączyć",
      batch_submit_all: "Prześlij wszystkie",
      batch_next: "Następne",
      answer_skipped: "[użytkownik pominął]",
      email: {
        send_title: "Wyślij e-mail",
        reply_title: "Wyślij odpowiedź",
        draft_title: "Utwórz wersję roboczą",
        draft_reply_title: "Utwórz wersję roboczą odpowiedzi",
        update_draft_title: "Zaktualizuj wersję roboczą",
        send_draft_title: "Wyślij wersję roboczą",
        via_provider: "przez {{provider}}",
        to: "Do:",
        subject: "Temat:",
        add_recipient: "Dodaj odbiorcę",
        remove_recipient: "Usuń {{email}}",
        edit: "Edytuj",
        done: "Gotowe",
        deny: "Odrzuć",
        sent_to: "Do {{recipients}}",
        sent: "Wysłano",
        saved_to: "Zapisano wersję roboczą · Do {{recipients}}",
        saved: "Zapisano wersję roboczą",
        attachment_one: "Załączniki: {{count}}",
        attachment_other: "Załączniki: {{count}}",
        not_sent_denied: "Nie wysłano · agentowi polecono przerwać",
        not_sent_timeout: "Nie wysłano · brak odpowiedzi na czas",
        not_saved_denied: "Nie zapisano · agentowi polecono przerwać",
        not_saved_timeout: "Nie zapisano · brak odpowiedzi na czas",
        show_preview: "Pokaż e-mail",
        hide_preview: "Ukryj e-mail",
      },
    },
    custom_skills: "Dostosowane umiejętności",
    agent_flows: "Przepływy agencji",
    no_tools_found: "Nie znaleziono odpowiadających narzędzi.",
    loading_mcp_servers: "Ładowanie serwerów MCP...",
    app_integrations: "Integracje z aplikacjami",
    sub_skills: "Specyficzne umiejętności",
    memories: {
      title: "Wspomnienia",
      empty:
        "Na razie nie ma wspomnień. Możesz poprosić agenta, aby coś zapamiętał, lub",
      empty_cta: "stworzyć nową pamięć",
      tab_workspace: "Przestrzeń robocza",
      tab_global: "Globalny",
      auto_extraction: {
        label: "Automatyczne wspomnienia",
        description:
          "Poproś swojego asystenta o automatyczne tworzenie wspomnień w tle.",
      },
      menu: {
        edit: "Edytuj",
        delete: "Usuń",
        move_to_global: "Przejdź do globalnego widoku",
        move_to_workspace: "Przejdź do przestrzeni roboczej",
      },
      modal: {
        create_title: "Stwórz wspomnienie",
        edit_title: "Edytuj pamięć",
        create_description:
          "Pamiętnik powinien zawierać jedno, zwięzłe stwierdzenie. Na przykład: „Użytkownik preferuje Python zamiast JavaScript”.",
        edit_description: "Zaktualizuj zawartość tej pamięci.",
        label: "Pamięć",
        placeholder:
          "np. Imię użytkownika to Joe, użytkownik pracuje w firmie AnythingLLM, itp.",
        create: "Stwórz",
        save: "Zapisz",
        cancel: "Anuluj",
      },
    },
    stt_unsupported:
      "Dostęp do mikrofonu nie jest obsługiwany w tym przeglądarce.",
    stt_mic_denied:
      "Nie udało się uzyskać dostępu do mikrofonu. Prosimy o przyznanie uprawnień i ponowne próby.",
    stt_transcription_failed: "Błąd transkrypcji: {{error}}",
    export: "Eksportuj czat jako…",
    exporting: "Eksportowanie...",
    preset_img_description: "Wygeneruj obraz na podstawie tekstu",
    generating_response: "Generowanie odpowiedzi",
    response_failed: "Nie udało się odpowiedzieć na wiadomość.",
    response_failed_reason: "Powód: {{reason}}",
    thought_in_progress: "Model myśli…",
    thoughts: "Myśli",
    leave_generating: {
      title: "Przestań generować odpowiedź?",
      description:
        "Wkrótce opuścisz tę rozmowę, co spowoduje zatrzymanie działania modelu i uniemożliwi jego odtworzenie.",
      cancel: "Anuluj",
      confirm: "Kontynuuj",
    },
    context_window: {
      title: "Okno kontekstowe",
      usage: "{{used}} / {{window}} tokenów",
      estimates: "Liczby tokenów są szacunkowe.",
      parts: {
        system: "Prompt systemowy",
        tools: "Definicje narzędzi",
        chat: "Wiadomości czatu",
        files: "Pliki i dokumenty",
        other: "Pozostałe (narzędzia i wyniki wyszukiwania, wspomnienia)",
      },
      attached_files: "Dołączone pliki ({{count}})",
      tokens: "{{tokens}} tokenów",
      no_files: "Brak załączonych plików",
    },
  },
  profile_settings: {
    edit_account: "Edytuj konto",
    profile_picture: "Zdjęcie profilowe",
    remove_profile_picture: "Usuń zdjęcie profilowe",
    username: "Nazwa użytkownika",
    new_password: "Nowe hasło",
    password_description: "Hasz do 8 znaków.",
    cancel: "Anuluj",
    update_account: "Zaktualizuj konto",
    theme: "Preferencje dotyczące motywu",
    language: "Preferowany język",
    failed_upload: "Nie udało się przesłać zdjęcia profilowego: {{error}}.",
    upload_success: "Dodano zdjęcie profilowe.",
    failed_remove: "Nie udało się usunąć zdjęcia profilowego: {{error}}.",
    profile_updated: "Profil został zaktualizowany.",
    failed_update_user: "Nie udało się zaktualizować użytkownika: {{error}}.",
    account: "Konto",
    support: "Wsparcie",
    signout: "Wyloguj się",
  },
  "keyboard-shortcuts": {
    title: "Skróty klawiaturowe",
    shortcuts: {
      settings: "Otwórz ustawienia",
      workspaceSettings: "Otwórz ustawienia bieżącego obszaru roboczego",
      home: "Przejdź do strony głównej",
      workspaces: "Zarządzanie obszarami roboczymi",
      apiKeys: "Ustawienia kluczy API",
      llmPreferences: "Preferencje LLM",
      chatSettings: "Ustawienia czatu",
      help: "Pokaż pomoc dotyczącą skrótów klawiaturowych",
      showLLMSelector: "Pokaż selektor LLM obszaru roboczego",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "Sukces!",
        success_description:
          "Twoja instrukcja systemowa została opublikowana w centrum społeczności!",
        success_thank_you: "Dziękujemy za udostępnienie społeczności!",
        view_on_hub: "Zobacz w Community Hub",
        modal_title: "Opublikuj instrukcję systemową",
        name_label: "Nazwa",
        name_description: "Jest to wyświetlana nazwa instrukcji systemowej.",
        name_placeholder: "Moja instrukcja systemowa",
        description_label: "Opis",
        description_description:
          "To jest opis instrukcji systemowej. Użyj tego, aby opisać cel instrukcji systemowej.",
        tags_label: "Tagi",
        tags_description:
          "Tagi służą do oznaczania instrukcji systemowych w celu łatwiejszego wyszukiwania. Można dodać wiele tagów. Maksymalnie 5 tagów. Maksymalnie 20 znaków na tag.",
        tags_placeholder: "Wpisz i naciśnij Enter, aby dodać tagi",
        visibility_label: "Widoczność",
        public_description:
          "Publiczne instrukcje systemowe są widoczne dla wszystkich.",
        private_description:
          "Prywatne instrukcje systemowe są widoczne tylko dla użytkownika.",
        publish_button: "Opublikuj w Community Hub",
        submitting: "Publikacja...",
        prompt_label: "Prompt",
        prompt_description:
          "Jest to rzeczywista instrukcja systemowa, która będzie używana do kierowania LLM.",
        prompt_placeholder: "Wprowadź tutaj instrukcję systemową...",
      },
      agent_flow: {
        success_title: "Sukces!",
        success_description:
          "Twój Agent Flow został opublikowany w Community Hub!",
        success_thank_you: "Dziękujemy za udostępnienie społeczności!",
        view_on_hub: "Zobacz w Community Hub",
        modal_title: "Publikowanie przepływu agenta",
        name_label: "Nazwa",
        name_description: "Jest to wyświetlana nazwa przepływu agenta.",
        name_placeholder: "Mój przepływ agenta",
        description_label: "Opis",
        description_description:
          "To jest opis przepływu agenta. Użyj tego, aby opisać cel przepływu agenta.",
        tags_label: "Tagi",
        tags_description:
          "Tagi służą do oznaczania przepływów agentów w celu łatwiejszego wyszukiwania. Można dodać wiele tagów. Maksymalnie 5 tagów. Maksymalnie 20 znaków na tag.",
        tags_placeholder: "Wpisz i naciśnij Enter, aby dodać tagi",
        visibility_label: "Widoczność",
        submitting: "Publikacja...",
        submit: "Opublikuj w Community Hub",
        privacy_note:
          "Przepływy agenta są zawsze przesyłane jako prywatne, aby chronić wszelkie poufne dane. Widoczność można zmienić w Community Hub po opublikowaniu. Przed opublikowaniem upewnij się, że przepływ nie zawiera żadnych poufnych lub prywatnych informacji.",
      },
      slash_command: {
        success_title: "Sukces!",
        success_description:
          "Twoje polecenie slash zostało opublikowane w centrum społeczności!",
        success_thank_you: "Dziękujemy za udostępnienie społeczności!",
        view_on_hub: "Zobacz w Community Hub",
        modal_title: "Publikuj polecenie slash",
        name_label: "Nazwa",
        name_description: "Jest to wyświetlana nazwa polecenia slash.",
        name_placeholder: "Moje polecenie slash",
        description_label: "Opis",
        description_description:
          "To jest opis polecenia slash. Użyj tego, aby opisać cel polecenia slash.",
        tags_label: "Tagi",
        tags_description:
          "Tagi są używane do oznaczania poleceń slash w celu łatwiejszego wyszukiwania. Można dodać wiele tagów. Maksymalnie 5 tagów. Maksymalnie 20 znaków na tag.",
        tags_placeholder: "Wpisz i naciśnij Enter, aby dodać tagi",
        visibility_label: "Widoczność",
        public_description:
          "Publiczne polecenia slash są widoczne dla wszystkich.",
        private_description:
          "Prywatne polecenia slash są widoczne tylko dla użytkownika.",
        publish_button: "Opublikuj w Community Hub",
        submitting: "Publikacja...",
        prompt_label: "Prompt",
        prompt_description:
          "Jest to tekst zachęty, który zostanie użyty po uruchomieniu polecenia slash.",
        prompt_placeholder: "Wprowadź tutaj swój prompt...",
      },
      generic: {
        unauthenticated: {
          title: "Wymagane uwierzytelnienie",
          description:
            "Przed opublikowaniem elementów należy uwierzytelnić się w centrum społeczności AnythingLLM.",
          button: "Połączenie z centrum społeczności",
        },
      },
    },
  },
  security: {
    title: "Bezpieczeństwo",
    multiuser: {
      title: "Tryb wielu użytkowników",
      description:
        "Skonfiguruj swoją instancję do obsługi zespołu, aktywując tryb wielu użytkowników.",
      enable: {
        "is-enable": "Tryb wielu użytkowników jest włączony",
        enable: "Włącz tryb wielu użytkowników",
        description:
          "Domyślnie będziesz jedynym administratorem. Jako administrator będziesz musiał utworzyć konta dla wszystkich nowych użytkowników lub administratorów. Nie zgub hasła, ponieważ tylko administrator może je zresetować.",
        username: "Nazwa użytkownika konta administratora",
        password: "Hasło konta administratora",
      },
    },
    password: {
      title: "Ochrona hasłem",
      description:
        "Chroń swoją instancję AnythingLLM hasłem. Jeśli go zapomnisz, nie ma metody odzyskiwania, więc upewnij się, że zapisałeś to hasło.",
      "password-label": "Hasło instancji",
    },
  },
  home: {
    welcome: "Witamy",
    chooseWorkspace: "Wybierz obszar roboczy, aby rozpocząć czat!",
    notAssigned:
      "Nie jesteś przypisany do żadnego obszaru roboczego.\nSkontaktuj się z administratorem, aby poprosić o dostęp do obszaru roboczego.",
    goToWorkspace: 'Przejdź do obszaru roboczego "{{workspace}}"',
  },
  telegram: {
    title: "Bot na Telegramie",
    description:
      "Połącz swoją instancję AnythingLLM z Telegramem, aby móc rozmawiać z przestrzeniami roboczymi z dowolnego urządzenia.",
    setup: {
      step1: {
        title: "Krok 1: Utwórz swojego bota w Telegramie",
        description:
          "Otwórz aplikację @BotFather w Telegramie, wyślij wiadomość <code>/newbot</code> do <code>@BotFather</code>, postępuj zgodnie z instrukcjami i skopiuj token API.",
        "open-botfather": "Otwórz BotFather",
        "instruction-1": "1. Otwórz link lub zeskanuj kod QR",
        "instruction-2":
          "2. Wyślij <code>/newbot</code> na adres <code>@BotFather</code>",
        "instruction-3":
          "3. Wybierz nazwę i nazwę użytkownika dla swojego robota.",
        "instruction-4": "4. Skopiuj token API, który otrzymasz.",
      },
      step2: {
        title: "Krok 2: Połącz swojego robota",
        description:
          "Wklej token API, który otrzymałeś od @BotFather, i wybierz domyślny przestrzeń roboczą, z której Twój bot będzie mógł komunikować się.",
        "bot-token": "Token Bot",
        connecting: "Połączenie...",
        "connect-bot": "Bot łączący",
      },
      security: {
        title: "Zalecane ustawienia bezpieczeństwa",
        description:
          "W celu zwiększenia bezpieczeństwa, skonfiguruj te ustawienia w kanale @BotFather.",
        "disable-groups": "— Zapobiegaj dodawaniu botów do grup",
        "disable-inline":
          "— Zapobieg użyciu robota w wyszukiwaniach w czasie rzeczywistym.",
        "obscure-username":
          "Użyj nietypowej nazwy użytkownika dla bota, aby zmniejszyć jego widoczność.",
      },
      "toast-enter-token": "Prosimy o wprowadzenie tokena dla bota.",
      "toast-connect-failed": "Nie udało się nawiązać połączenia z botem.",
    },
    connected: {
      status: "Połączony",
      "status-disconnected":
        "Brak połączenia – token może być nieprawidłowy lub wygasł",
      "placeholder-token": "Wklej nowy token dla bota...",
      reconnect: "Ponowne połączenie",
      workspace: "Przestrzeń robocza",
      "bot-link": "Link do bota",
      "voice-response": "Reakcja na głos",
      disconnecting: "Odłączanie...",
      disconnect: "Odłączyć",
      "voice-text-only": "Tylko tekst",
      "voice-mirror":
        "Odbiór (odpowiedź za pomocą głosu, gdy użytkownik wysyła głos)",
      "voice-always":
        "Zawsze dołączaj nagranie (wysyłaj dźwięk wraz z każdą odpowiedzią)",
      "toast-disconnect-failed": "Nie udało się odłączyć bota.",
      "toast-reconnect-failed": "Nie udało się nawiązać połączenia z botem.",
      "toast-voice-failed": "Nie udało się zaktualizować trybu głosu.",
      "toast-approve-failed": "Nie udało się zatwierdzić użytkownika.",
      "toast-deny-failed": "Nie udało się odrzucić żądania użytkownika.",
      "toast-revoke-failed": "Nie udało się odwołać konta użytkownika.",
    },
    users: {
      "pending-description":
        "Użytkownicy, którzy czekają na weryfikację. Dopasuj kod parowania, który znajduje się tutaj, z tym, który widnieje w ich rozmowie na Telegramie.",
      unknown: "Nieznany",
    },
  },
  scheduledJobs: {
    title: "Zaplanowane zadania",
    enableNotifications:
      "Włącz powiadomienia w przeglądarce dotyczące wyników rekrutacji",
    description:
      "Stwórz powtarzalne zadania oparte na sztucznej inteligencji, które będą wykonywane według zadanego harmonogramu. Każde zadanie będzie zawierało zapytanie oraz opcjonalne narzędzia, a także zapisze wynik, który będzie można później przejrzeć.",
    newJob: "Nowa praca",
    loading: "Ładowanie...",
    emptyTitle: "Na razie nie ma zaplanowanych zadań.",
    emptySubtitle: "Stwórz jeden, aby zacząć.",
    table: {
      name: "Imię",
      schedule: "Harmonogram",
      status: "Stan",
      lastRun: "Ostatnia przejażdżka",
      nextRun: "Następna rozgrywka",
      actions: "Działania",
    },
    confirmDelete: "Czy na pewno chcesz usunąć tę zaplanowaną czynność?",
    toast: {
      deleted: "Usunięto pracę",
      triggered: "Zlecenie zostało pomyślnie uruchomione.",
      triggerFailed: "Nie udało się uruchomić zadania.",
      triggerSkipped: "Prace nad tym projektem są już w toku.",
      killed: "Praca została pomyślnie zakończona.",
      killFailed: "Nie udało się zatrzymać pracy",
    },
    row: {
      neverRun: "Nigdy nie należy jechać zbyt szybko.",
      viewRuns: "Wyświetlanie/Odtwarzanie",
      runNow: "Zacznij od razu",
      enable: "Włącz",
      disable: "Wyłączyć",
      edit: "Edytuj",
      delete: "Usuń",
    },
    modal: {
      titleEdit: "Edytuj zaplanowaną pracę",
      titleNew: "Nowe zaplanowane zadanie",
      nameLabel: "Imię",
      namePlaceholder: "np. Codzienne podsumowanie wiadomości",
      promptLabel: "Instrukcja",
      promptPlaceholder:
        "Instrukcja dotycząca uruchamiania w każdym przypadku...",
      scheduleLabel: "Harmonogram",
      modeBuilder: "Budowniczy",
      modeCustom: "Dostosowane",
      cronPlaceholder: "Wyrażenie crona (np. 0 9 * * *)",
      currentSchedule: "Obecny harmonogram:",
      toolsLabel: "Narzędzia (opcjonalne)",
      toolsDescription:
        "Wybierz, które narzędzia dla agentów mogą być używane w tym przypadku. Jeśli żadne narzędzia nie zostaną wybrane, praca będzie wykonywana bez żadnych narzędzi.",
      toolsSearch: "Wyszukaj",
      toolsNoResults: "Żaden z dostępnych narzędzi nie pasuje.",
      required: "Wymagane",
      requiredFieldsBanner:
        "Prosimy o wypełnienie wszystkich wymaganych pól, aby utworzyć ogłoszenie o pracę.",
      cancel: "Anuluj",
      saving: "Oszczędzanie...",
      updateJob: "Aktualizacja oferty pracy",
      createJob: "Utwórz ofertę pracy",
      jobUpdated: "Informacja o aktualizacji oferty pracy",
      jobCreated: "Utworzono stanowisko",
    },
    builder: {
      fallbackWarning:
        'To wyrażenie nie można edytować graficznie. Jeśli chcesz je zachować, przejdź do opcji "Custom". W przeciwnym razie możesz zmienić dowolne elementy poniżej, aby je zastąpić.',
      run: "Bieg",
      frequency: {
        minute: "co minutę",
        hour: "godzinne",
        day: "codzienny",
        week: "tygodniowy",
        month: "miesięczny",
      },
      every: "Każdy",
      minuteOne: "1 minuta",
      minuteOther: "{{count}} minut",
      atMinute: "W określonym momencie",
      pastEveryHour: "przeszłe, co godzinę",
      at: "W",
      on: "Na",
      onDay: "W dniu",
      ofEveryMonth: "każdego miesiąca",
      weekdays: {
        sun: "Słońce",
        mon: "Monety",
        tue: "Wtorek",
        wed: "Środa",
        thu: "Czwartek",
        fri: "Piątek",
        sat: "Sobota",
      },
    },
    runHistory: {
      back: "Powrót do ofert pracy",
      title: "Historia uruchomień: {{name}}",
      schedule: "Harmonogram:",
      emptyTitle: "Na razie nie udało się wykonać żadnych zadań.",
      emptySubtitle: "Uruchom teraz zadanie i sprawdź jego wyniki.",
      runNow: "Rozpocznij teraz",
      table: {
        status: "Stan",
        started: "Zaczęto",
        duration: "Czas trwania",
        error: "Błąd",
      },
      stopJob: "Zakończ pracę",
    },
    runDetail: {
      loading: "Wczytywanie szczegółów przebiegu...",
      notFound: "Nie znaleziono.",
      back: "Wstecz",
      unknownJob: "Nieznane stanowisko",
      runHeading: "{{name}} – Uruchom {{id}}",
      duration: "Czas trwania: {{value}}",
      creating: "Tworzenie...",
      threadFailed: "Nie udało się utworzyć wątku.",
      sections: {
        prompt: "Instrukcja",
        error: "Błąd",
        thinking: "Przemyślenia ({{count}})",
        toolCalls: "Wywoływanie narzędzi ({{count}})",
        files: "Pliki ({{count}})",
        response: "Odpowiedź",
        metrics: "Wskaźniki",
      },
      metrics: {
        promptTokens: "Słowa kluczowe:",
        completionTokens: "Tokeny zakończenia:",
      },
      stopJob: "Zakończ pracę",
      killing: "Przestań...",
      continueInThread: "Kontynuuj rozmowę",
    },
    toolCall: {
      arguments: "Argumenty:",
      showResult: "Wyświetl wynik",
      hideResult: "Ukryj wynik",
    },
    file: {
      unknown: "Nieznany plik",
      download: "Pobierz",
      downloadFailed: "Nie udało się pobrać pliku",
      types: {
        powerpoint: "Prezentacja w programie PowerPoint",
        pdf: "Dokument w formacie PDF",
        word: "Dokument w formacie Word",
        spreadsheet: "Arkusz kalkulacyjny",
        generic: "Plik",
      },
    },
    status: {
      completed: "Zakończone",
      failed: "Nie udało się",
      timed_out: "Czas wymarł",
      running: "Bieganie",
      queued: "W kolejce",
    },
  },
  "model-router": {
    title: "Przykładowe routery",
    description:
      "Routery modelu pozwalają na zdefiniowanie reguł, które automatycznie kierują wiadomości z czatu do różnych dostawców i modeli LLM, w oparciu o określone warunki.",
    table: {
      name: "Imię",
      fallback: "Opcja awaryjna",
      rules: "Zasady",
      workspaces: "Przestrzenie robocze",
    },
    "no-routers": "Na razie nie dostępne są żadne routery tego typu.",
    "empty-description":
      "Na razie nie skonfigurowano żadnych routerów. Stwórz jeden, aby zacząć.",
    "new-router-button": "Nowy router",
    "delete-confirm":
      'Czy jesteś pewien, że chcesz usunąć router "{{name}}"?\nTo spowoduje usunięcie wszystkich jego ustawień i odłączenie wszystkich przestrzeni roboczych, które z nim korzystają.\n\nTa akcja jest nieodwracalna.',
    "toast-deleted": "Router usunięto",
    "toast-delete-failed": "Nie udało się usunąć routera: {{error}}",
    "new-router": {
      title: "Utwórz nowy model routera",
      name: "Imię",
      "name-placeholder": "np. Narzędzie do optymalizacji kosztów",
      description: "Opis",
      "description-placeholder": "Opcjonalny opis",
      "fallback-label": "Główny dostawca i model",
      "fallback-description":
        "Stosowane, gdy nie ma żadnej reguły routingu, która pasuje. Używane również do oceny reguł klasyfikowanych przez LLM (Large Language Models).",
      "cooldown-label": "Czas odświeżania pamięci podręcznej (sekundy)",
      "cooldown-help":
        "Jak długo decyzja o routingu jest przechowywana w pamięci przed ponownym sprawdzeniem zasad. Ustawienie na 0 wyłącza pamięć podręczną.",
      "name-required": "Imię jest wymagane.",
      "fallback-required":
        "Wymagana jest podanie głównego dostawcy oraz modelu.",
      cancel: "Anuluj",
      create: "Stwórz router",
    },
    "edit-router": {
      "back-to-routers": "Powrót do routerów",
      title: "Edytuj router: {{name}}",
      save: "Zapisz zmiany",
      "toast-update-failed": "Nie udało się zaktualizować routera.",
    },
    rules: {
      title: "Reguły routingu",
      "title-with-name": "Reguły routingu: {{name}}",
      description:
        "Określ zasady, które określają, kiedy i w jaki sposób wiadomości w czacie są przekazywane do konkretnych dostawców i modeli.",
      "add-rule": "Dodaj regułę",
      "delete-confirm": 'Czy chcesz usunąć regułę "{{title}}"?',
      "toast-delete-failed": "Nie udało się usunąć reguły.",
      "toast-reorder-failed": "Nie udało się zaktualizować zasad.",
      "no-rules": "Na razie nie obowiązują żadne regulacje.",
      "empty-description":
        "Dodaj regułę, która będzie kierować wiadomościami z czatu do określonych dostawców i modeli.",
      "new-rule-button": "Nowe zasady",
      "calculated-section-label":
        "Określone zasady – oceniane w pierwszej kolejności, zgodnie z ustalonym priorytetem",
      "llm-section-label":
        "Zasady LLM – oceniane w partii, jeśli żadna z obliczonych zasad nie pasuje",
      "llm-rule-body":
        'Wybierz <desc>"{{description}}"</desc>, a następnie przejdź do <route>{{route}}</route>',
      "calculated-no-conditions":
        "Brak warunków — trasa do <route>{{route}}</route>",
      "calculated-single-condition":
        'Jeśli <prop> spełnia warunek {{property}} i </prop>, to przejdź do {{comparator}} i <val>"{{value}}"</val>; w przeciwnym razie, przejdź do <route>{{route}}</route>',
      "calculated-multi-condition":
        "Jeśli {{quantifier}} w <cond>{{conditions}}</cond> to przejdź do <route>{{route}}</route>",
      "comparator-contains": "zawiera",
      "comparator-matches": "mecze",
      "comparator-between": "między",
      "badge-llm": "Duże modele językowe",
      "badge-calculated": "Obliczone",
      "aria-drag-to-reorder": "Przeciągnij, aby zmienić kolejność",
      "aria-edit-rule": "Zasada (do edycji)",
      "aria-delete-rule": "Usuń regułę",
      "quantifier-any": "JAKIEKOLWIEK",
      "quantifier-all": "WSZYSTKO",
    },
    "rule-form": {
      "title-label": "Tytuł",
      "rule-type": "Typ reguły",
      "property-label": "Własność",
      "property-select": "Wybierz",
      "comparator-label": "Porównywacz",
      "comparator-select": "Wybierz",
      "value-label": "Wartość",
      "add-condition": "Dodaj warunek",
      "remove-condition": "Usunąć warunek",
      "conditions-incomplete":
        "Stan {{index}} jest niekompletny – należy podać właściwość, porównywane wartości oraz wartość.",
      "match-description-label": "Opis meczu",
      "match-description-placeholder":
        "np. Użytkownik pyta o zagadnienia prawne, umowy lub kwestie związane z przestrzeganiem przepisów.",
      "match-description-help":
        "Opisz sytuację, w której chcesz, aby to reguła była stosowana. Twoje LLM oceni tę sytuację, aby ustalić, czy powinna być wykorzystana.",
      "route-to-label": "Trasa do dostawcy i model",
      "route-to-description":
        "Gdy to zasada zostanie spełniona, należy użyć tego dostawcy/modelu.",
      cancel: "Anuluj",
      saving: "Oszczędzanie...",
      "update-rule": "Zasada aktualizacji",
      "create-rule": "Utwórz regułę",
      "title-required": "Tytuł jest wymagany",
      "toast-save-failed": "Nie udało się zapisać reguły.",
      "type-calculated-label": "Obliczone",
      "type-calculated-description":
        "Dostosuj dopasowanie na podstawie właściwości wiadomości, takich jak treść, liczba tokenów lub godzina dnia.",
      "type-llm-label": "Klasyfikacja LLM",
      "type-llm-description":
        "Wykorzystaj model językowy (LLM) do klasyfikacji wiadomości na podstawie opisu, który podasz.",
      "prop-prompt-content": "Treść z prośby",
      "prop-token-count": "Liczba tokenów w rozmowie",
      "prop-message-count": "Liczba wiadomości w rozmowie",
      "prop-current-hour": "Aktualny czas (0-23)",
      "prop-has-image": "Czy dołączono obraz?",
      "cmp-contains": "zawiera",
      "cmp-matches-regex": "odpowiednio (wyrażenia regularne)",
      "cmp-equals": "jest równe",
      "cmp-not-equals": "różne",
      "cmp-greater-than": "większe niż",
      "cmp-greater-than-or-equal": "większe lub równe",
      "cmp-less-than": "mniej niż",
      "cmp-less-than-or-equal": "mniej niż lub równe",
      "cmp-between": "włącznie z",
      "placeholder-between-hour": "np. 9:17 (od 9:00 do 17:00)",
      "placeholder-between-numeric": "np. 10,50",
      "placeholder-hour": "np. 18 (0-23)",
      "placeholder-message-count": "np. 10",
      "placeholder-numeric": "np. 4000",
      "placeholder-contains": "np. kod, Python, Rust",
      "placeholder-matches": "np. `/\\bpython\\b/i`",
      "placeholder-default": "np. kod",
      "help-contains":
        "Lista oddzielona przecinkami – dopasowuje się, jeśli zapytanie zawiera którykolwiek z podanych wartości (bez uwzględniania wielkości liter).",
      "help-matches":
        "Szablon wyrażenia regularnego. Użyj `/pattern/ oraz flag, aby włączyć lub wyłączyć uwzględnianie wielkości liter (domyślnie wielkość liter nie ma znaczenia).",
      "bool-true": "Prawda",
      "bool-false": "Fałszywe",
    },
    "provider-picker": {
      "select-provider": "Wybierz dostawcę",
      "setup-required": "(wymagane przygotowanie)",
      "loading-models": "Wczytywanie modeli...",
      "select-model": "Wybierz model",
      "enter-model": "Wprowadź nazwę modelu",
      "select-provider-first": "Najpierw wybierz dostawcę.",
      "configure-to-continue": "Skonfiguruj {{name}}, aby kontynuować.",
      "configure-provider": "Skonfiguruj {{name}}",
      "setup-credentials":
        "Wprowadź wymagane dane logowania, aby używać {{name}} jako celu routingu.",
      cancel: "Anuluj",
      "save-settings": "Zapisz ustawienia",
      "toast-save-failed": "Nie udało się zapisać ustawień: {{error}}",
    },
    "router-selection": {
      "loading-routers": "Wczytywanie niestandardowych routerów...",
      "no-routers-prefix-settings":
        "Na razie nie są skonfigurowane żadne routery.",
      "no-routers-prefix-workspace": "Brak skonfigurowanych routerów.",
      "no-routers-link": "Utwórz go w ustawieniach routera.",
      "model-router-label": "Przykładowy router",
      "select-router": "Wybierz router",
      "select-description":
        "Wybierz, który router ma być używany w tym miejscu pracy.",
      "no-routers-chat":
        "Brak skonfigurowanych routerów. Utwórz nowy router w ustawieniach > Dostawcy AI > Router modelu.",
      "rule-count": "({{count}} zasady)",
    },
    metrics: {
      "model-router-default": "Model routera",
    },
    chat: {
      "select-router-error": "Wybierz router",
      "invalid-model": "Nieprawidłowy wybór modelu",
      "routed-to": "Przekazane do <route>{{model}}</route>",
      "routed-to-rule":
        "Przekazane do <route>{{model}}</route> przez <rule>{{ruleTitle}}</rule>",
    },
  },
  imageGeneration: {
    title: "Preferowane metody generowania obrazów",
    description:
      "Skonfiguruj dostawcę, którego używasz do generowania obrazów z polecenia `/img`.",
    provider: "Dostawca usług generowania obrazów",
    card: {
      "failed-to-load": "Nie udało się załadować obrazu.",
      "alt-text": "Wygenerowane zdjęcie",
      edit: "Edytuj",
      download: "Pobierz",
    },
    pending: {
      heading: "Tworzenie obrazu…",
      description:
        "To może zająć trochę czasu. Będzie dostępne tutaj, gdy tylko zostanie przygotowane.",
      aborted: "Generowanie obrazu zostało przerwane.",
    },
  },
  roles: {
    title: "Role",
    description:
      "Każdy użytkownik ma jedną rolę. Wbudowanych ról nie można zmieniać. Niestandardowa rola może prowadzić czaty w obszarach roboczych, do których dodano jej użytkowników, oraz w ramach wybranych uprawnień. Zarządzać rolami mogą tylko administratorzy. Usunięcie niestandardowej roli przenosi jej użytkowników z powrotem do roli domyślnej.",
    "new-role": "Nowa rola",
    table: {
      role: "Rola",
      permissions: "Uprawnienia",
      users: "Użytkownicy",
    },
    "built-in": "Wbudowana",
    "chat-only": "Tylko czat.",
    edit: "Edytuj",
    delete: "Usuń",
    "delete-confirm": "Czy na pewno chcesz usunąć rolę {{role}}?",
    "delete-users-note":
      "Użytkownicy z tą rolą: {{count}}. Staną się zwykłymi użytkownikami.",
    "delete-irreversible": "Tej operacji nie można cofnąć.",
    deleted: "Rola została usunięta.",
    builtin: {
      admin: {
        label: "Administrator",
        summary: "Może widzieć i robić wszystko w systemie.",
      },
      manager: {
        label: "Menedżer",
        summary:
          "Ma wszystkie uprawnienia do obszarów roboczych i użytkowników. Nie może zmieniać połączeń LLM, wektorowej bazy danych (vectorDB), embeddings ani innych.",
      },
      default: {
        label: "Standardowa",
        summary:
          "Może wysyłać tylko czaty z załącznikami w obszarach roboczych, do których został dodany.",
      },
    },
    modal: {
      "create-title": "Utwórz rolę",
      "edit-title": "Edytuj rolę {{role}}",
      name: "Nazwa roli",
      "name-placeholder": "Osoba przesyłająca dokumenty",
      permissions: "Uprawnienia",
      "permissions-hint":
        "Użytkownicy z tą rolą zawsze mogą czatować w obszarach roboczych, do których zostali dodani. Wybierz, co jeszcze mogą robić.",
      error: "Błąd: {{error}}",
      cancel: "Anuluj",
      save: "Zapisz rolę",
      create: "Utwórz rolę",
    },
    hint: {
      title: "Uprawnienia",
      chat: "Mogą prowadzić czaty w obszarach roboczych, do których zostali dodani.",
      "no-providers":
        "Nie można zmieniać połączeń LLM, wektorowej bazy danych (vectorDB), embeddings ani innych.",
    },
    groups: {
      workspace: {
        title: "Obszary robocze i użytkownicy",
        description:
          "Menedżer ma wszystkie te uprawnienia. Zwykły użytkownik tylko dołącza pliki do czatów.",
      },
      system: {
        title: "Administracja systemem",
        description:
          "Domyślnie tylko administratorzy mają te uprawnienia. Przydzielaj je ostrożnie.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Dostęp do wszystkich obszarów roboczych",
        description:
          "Otwieranie każdego obszaru roboczego bez bycia jego członkiem. Bez tego uprawnienia rola obejmuje tylko obszary, których użytkownik jest członkiem, a pozostałe uprawnienia do obszarów roboczych działają tylko tam.",
      },
      workspacesCreate: {
        title: "Tworzenie obszarów roboczych",
        description:
          "Tworzenie nowych obszarów roboczych. Twórca staje się członkiem.",
      },
      workspacesManage: {
        title: "Zarządzanie ustawieniami obszaru roboczego",
        description:
          "Zmiana ustawień i promptu obszaru roboczego, resetowanie jego wektorowej bazy danych (vectorDB) lub usuwanie go.",
      },
      workspacesMembers: {
        title: "Zarządzanie członkami obszaru roboczego",
        description: "Wybór użytkowników należących do obszaru roboczego.",
      },
      documentsAttach: {
        title: "Dołączanie plików do czatów",
        description:
          "Dołączanie plików i obrazów do czatu. Są odczytywane tylko na potrzeby tego czatu i nie są dodawane do dokumentów obszaru roboczego. Domyślni użytkownicy mają to uprawnienie.",
      },
      documentsManage: {
        title: "Zarządzanie dokumentami obszaru roboczego",
        description:
          "Przesyłanie dokumentów i osadzanie ich w bazie wiedzy obszaru roboczego, usuwanie ich i korzystanie z konektorów danych. Biblioteka dokumentów jest wspólna, więc ta rola widzi wszystkie przesłane dokumenty w instancji.",
      },
      usersManage: {
        title: "Zarządzanie użytkownikami",
        description:
          "Tworzenie, edytowanie, zawieszanie i usuwanie użytkowników. Mogą nadawać tylko role, które nie mają więcej uprawnień niż ich własna, i nigdy nie mogą zmieniać administratora.",
      },
      invitesManage: {
        title: "Zarządzanie zaproszeniami",
        description: "Tworzenie i dezaktywowanie linków zaproszeń.",
      },
      chatsViewAll: {
        title: "Wyświetlanie wszystkich czatów",
        description:
          "Wyświetlanie, eksportowanie i usuwanie czatów wszystkich użytkowników.",
      },
      customizationManage: {
        title: "Dostosowywanie instancji",
        description:
          "Zmiana nazwy instancji, logo, linków w stopce i innych ustawień wyglądu.",
      },
      browserExtensionManage: {
        title: "Korzystanie z rozszerzenia przeglądarki",
        description:
          "Tworzenie i używanie kluczy API rozszerzenia przeglądarki.",
      },
      localModelsManage: {
        title: "Zarządzanie wbudowanymi modelami",
        description:
          "Pobieranie i usuwanie modeli dla wbudowanego silnika LLM, jeśli jest włączony.",
      },
      aiProvidersManage: {
        title: "Zarządzanie dostawcami AI",
        description:
          "Zmiana ustawień LLM, wektorowej bazy danych (vectorDB), embeddings, dzielenia tekstu, generowania obrazów, głosu i transkrypcji oraz routerów modeli.",
        warning:
          "Określa to, dokąd wysyłany jest każdy czat i dokument w instancji, i ujawnia ustawienia dostawców.",
      },
      defaultSystemPromptManage: {
        title: "Zarządzanie domyślną instrukcją systemową",
        description:
          "Zmiana instrukcji systemowej, od której zaczynają się nowe obszary robocze.",
      },
      promptVariablesManage: {
        title: "Zarządzanie zmiennymi instrukcji systemowej",
        description:
          "Tworzenie, edytowanie i usuwanie zmiennych instrukcji systemowej.",
      },
      agentSkillsManage: {
        title: "Zarządzanie umiejętnościami agenta",
        description:
          "Włączanie i wyłączanie umiejętności agenta dla instancji oraz ich konfigurowanie, a także zarządzanie przepływami agentów, serwerami MCP i zaimportowanymi umiejętnościami.",
        warning:
          "Serwery MCP i zaimportowane umiejętności uruchamiają kod na serwerze, więc to niemal dostęp administratora.",
      },
      communityHubManage: {
        title: "Korzystanie z Centrum Społeczności",
        description:
          "Połączenie instancji z Centrum Społeczności oraz importowanie lub publikowanie elementów.",
        warning:
          "Zaimportowane umiejętności agenta uruchamiają kod na serwerze.",
      },
      embedsManage: {
        title: "Zarządzanie osadzonymi czatami",
        description:
          "Tworzenie, edytowanie i usuwanie widżetów osadzonych czatów dla dowolnego obszaru roboczego oraz wyświetlanie i eksportowanie ich czatów.",
      },
      eventLogsManage: {
        title: "Wyświetlanie dzienników zdarzeń",
        description: "Wyświetlanie i czyszczenie dzienników zdarzeń instancji.",
      },
      apiKeysManage: {
        title: "Zarządzanie kluczami API dla programistów",
        description: "Tworzenie i usuwanie kluczy API dla programistów.",
        warning:
          "Klucz API dla programistów może robić wszystko, co administrator, w tym tworzyć administratorów.",
      },
      mobileManage: {
        title: "Zarządzanie AnythingLLM Mobile",
        description:
          "Parowanie i usuwanie urządzeń AnythingLLM Mobile. Sparowane urządzenie działa jako użytkownik, który je sparował.",
      },
    },
  },
  retention: {
    title: "Polityka retencji",
    description:
      "Wybierz, jak długo przechowywane są historia czatów i dzienniki zdarzeń. Raz dziennie wszystko, co jest starsze niż ustawiony okres, jest trwale usuwane. Nic nie jest usuwane, dopóki nie włączysz sekcji.",
    "load-failed": "Nie udało się wczytać polityki retencji.",
    saved: "Zapisano politykę retencji.",
    "save-failed": "Nie udało się zapisać polityki retencji: {{error}}",
    expiry: {
      label: "Okres przechowywania",
      invalid: "Okres musi być liczbą całkowitą, od 1 dnia do 100 lat.",
      units: {
        days: "Dni",
        weeks: "Tygodnie",
        months: "Miesiące",
        years: "Lata",
      },
      days_one: "{{count}} dzień",
      days_other: "{{count}} dni",
    },
    chats: {
      title: "Historia czatów",
      description:
        "Dotyczy wszystkich czatów w obszarach roboczych, w tym wątków, czatów z sesji API, czatów wyczyszczonych lub usuniętych przez użytkownika oraz czatów z osadzonego widżetu.",
      enable: "Usuwaj stare czaty",
      "expiry-hint": "Czaty starsze niż ten okres są usuwane.",
      mode: {
        label: "Sposób retencji",
        truncate: "Opróżnij (zalecane)",
        "truncate-hint":
          "Usuwa prompt, odpowiedź, źródła i załączniki. Czat pozostaje jako pusty rekord, dzięki czemu użycie i metryki nadal się zgadzają.",
        delete: "Usuń",
        "delete-hint":
          "Usuwa cały rekord czatu, w tym czaty opróżnione wcześniej.",
      },
      "memories-note":
        "Wspomnienia zapisane z czatów nie są usuwane. Użytkownicy sami zarządzają swoimi wspomnieniami.",
    },
    "event-logs": {
      title: "Dzienniki zdarzeń",
      description:
        "Dzienniki zdarzeń rejestrują działania takie jak logowania, przesyłanie dokumentów i zmiany ustawień.",
      enable: "Usuwaj stare dzienniki zdarzeń",
      "expiry-hint": "Dzienniki zdarzeń starsze niż ten okres są usuwane.",
    },
    confirm: {
      title: "Zapisać politykę retencji?",
      "chats-truncate":
        "Czaty starsze niż {{expiry}} zostaną opróżnione przy następnym uruchomieniu.",
      "chats-delete":
        "Czaty starsze niż {{expiry}} zostaną usunięte przy następnym uruchomieniu.",
      "event-logs":
        "Dzienniki zdarzeń starsze niż {{expiry}} zostaną usunięte przy następnym uruchomieniu.",
      irreversible: "Tego nie można cofnąć.",
      counting: "Liczenie tego, co usunie następne uruchomienie...",
      "count-failed":
        "Nie udało się policzyć, co usunie następne uruchomienie.",
      "affected-chats_one":
        "Czaty, które usunie następne uruchomienie: {{count}}.",
      "affected-chats_other":
        "Czaty, które usunie następne uruchomienie: {{count}}.",
      "affected-event-logs_one":
        "Wpisy dziennika zdarzeń, które usunie następne uruchomienie: {{count}}.",
      "affected-event-logs_other":
        "Wpisy dziennika zdarzeń, które usunie następne uruchomienie: {{count}}.",
      cancel: "Anuluj",
      confirm: "Zapisz politykę",
    },
  },
};

export default TRANSLATIONS;
