// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    survey: {
      email: "Qual è il tuo indirizzo email?",
      useCase: "Quali utilizzi intende fare con AnythingLLM?",
      useCaseWork: "Per lavoro",
      useCasePersonal: "Per uso personale",
      useCaseOther: "Altro",
      comment: "Come ha saputo di AnythingLLM?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube, ecc. – Fateci sapere come ci avete trovato!",
      skip: "Salta la domanda",
      thankYou: "Grazie per il tuo feedback.",
      title: "Benvenuti in AnythingLLM",
      description:
        "Aiutaci a sviluppare AnythingLLM in base alle tue esigenze. Facoltativo.",
    },
    home: {
      getStarted: "Inizia",
      welcome: "Benvenuti",
    },
    llm: {
      title: "Preferenza per i modelli LLM",
      description:
        "AnythingLLM può collaborare con numerosi fornitori di modelli linguistici. Questo sarà il servizio che gestirà le conversazioni.",
    },
    userSetup: {
      title: "Configurazione dell'utente",
      description: "Configura le impostazioni del tuo account.",
      howManyUsers: "Quanti utenti utilizzeranno questa istanza?",
      justMe: "Solo io.",
      myTeam: "Il mio team",
      instancePassword: "Password dell'istanza",
      setPassword: "Vorresti creare una password?",
      passwordReq: "Le password devono essere di almeno 8 caratteri.",
      passwordWarn:
        "È importante salvare questa password, poiché non esiste alcun metodo di recupero.",
      adminUsername: "Nome utente dell'account amministratore",
      adminPassword: "Password per l'account amministratore",
      adminPasswordReq: "Le password devono essere di almeno 8 caratteri.",
      teamHint:
        "Per impostazione predefinita, sarai l'unico amministratore. Una volta completato il processo di registrazione, potrai creare nuovi utenti e invitarli, oppure nominare altri utenti come amministratori. Ricorda di non dimenticare la tua password, poiché solo gli amministratori possono reimpostarla.",
    },
    data: {
      title: "Gestione dei dati e privacy",
      description:
        "Ci impegniamo a garantire la trasparenza e il controllo in relazione ai vostri dati personali.",
      settingsHint:
        "Queste impostazioni possono essere riconfigurate in qualsiasi momento nelle impostazioni.",
    },
  },
  common: {
    "workspaces-name": "Nome delle aree di lavoro",
    selection: "Selezione del modello",
    saving: "Salvo...",
    saved: "Salvato",
    save: "Salva modifiche",
    previous: "Pagina precedente",
    next: "Pagina successiva",
    optional: "Opzionale",
    yes: "Sì",
    no: "No.",
    search: "Cerca",
    username_requirements:
      "Il nome utente deve essere compreso tra 2 e 64 caratteri, iniziare con una lettera minuscola e contenere solo lettere minuscole, numeri, trattini bassi, trattini e punti.",
    on: "Su",
    none: "Nessuno",
    stopped: "Fermato",
    loading: "Caricamento",
    refresh: "Aggiorna",
    noResults: "Nessun risultato trovato",
  },
  settings: {
    title: "Impostazioni istanza",
    invites: "Inviti",
    users: "Utenti",
    workspaces: "Aree di lavoro",
    "workspace-chats": "Chat dell'area di lavoro",
    customization: "Personalizzazione",
    "api-keys": "API Sviluppatore",
    llm: "LLM",
    transcription: "Trascrizione",
    embedder: "Embedder",
    "text-splitting": "Suddivisione di testo & Divisione in blocchi",
    "voice-speech": "Voce & discorso",
    "vector-database": "Database Vettoriale",
    embeds: "Chat incorporata",
    security: "Sicurezza",
    "event-logs": "Log degli eventi",
    privacy: "Privacy & Dati",
    "ai-providers": "Provider IA",
    "agent-skills": "Abilità dell'agente",
    admin: "Admin",
    tools: "Strumenti",
    "experimental-features": "Caratteristiche sperimentali",
    contact: "Contatta il Supporto",
    "browser-extension": "Estensione del browser",
    "system-prompt-variables": "Variabili del prompt di sistema",
    interface: "Preferenze dell'interfaccia utente",
    branding: "Branding e personalizzazione",
    chat: "Chat",
    "mobile-app": "AnythingLLM Mobile",
    "community-hub": {
      title: "Punto di riferimento della comunità",
      trending: "Esplora le tendenze",
      "your-account": "Il tuo account",
      "import-item": "Importa articolo",
    },
    channels: "Canali",
    "available-channels": {
      telegram: "Telegram",
    },
    "scheduled-jobs": "Lavori pianificati",
    "model-router": "Router dei modelli",
    "image-generation": "Generazione di immagini",
    roles: "Ruoli",
    "retention-policy": "Criterio di conservazione",
  },
  login: {
    "multi-user": {
      welcome: "Benvenuto in",
      "placeholder-username": "Username",
      "placeholder-password": "Password",
      login: "Login",
      validating: "Verifica in corso...",
      "forgot-pass": "Password dimenticata",
      reset: "Reset",
    },
    "sign-in": "Accedi al tuo {{appName}} account.",
    "password-reset": {
      title: "Reset Password",
      description:
        "Fornisci le informazioni necessarie qui sotto per reimpostare la tua password.",
      "recovery-codes": "Codici di recupero",
      "back-to-login": "Torna al Login",
    },
  },
  "new-workspace": {
    title: "Nuova area di lavoro",
    placeholder: "La mia area di lavoro",
  },
  "workspaces—settings": {
    general: "Impostazioni generali",
    chat: "Impostazioni Chat",
    vector: "Database vettoriale",
    members: "Membri",
    agent: "Configurazione dell'agente",
  },
  general: {
    vector: {
      title: "Contatore dei vettori",
      description: "Numero totale di vettori nel tuo database vettoriale.",
    },
    names: {
      description:
        "Questo cambierà solo il nome visualizzato della tua area di lavoro.",
    },
    message: {
      title: "Messaggi Chat suggeriti",
      description:
        "Personalizza i messaggi che verranno suggeriti agli utenti della tua area di lavoro.",
      add: "Aggiungi un nuovo messaggio",
      save: "Salva messaggi",
      heading: "Spiegami",
      body: "i vantaggi di AnythingLLM",
    },
    delete: {
      title: "Elimina area di lavoro",
      description:
        "Elimina quest'area di lavoro e tutti i suoi dati. Ciò eliminerà l'area di lavoro per tutti gli utenti.",
      delete: "Elimina area di lavoro",
      deleting: "Eliminazione dell'area di lavoro...",
      "confirm-start": "Stai per eliminare l'intera",
      "confirm-end":
        "area di lavoro. Verranno rimossi tutti gli embeddings vettoriali nel tuo database vettoriale.\n\nI file sorgente originali rimarranno intatti. Questa azione è irreversibile.",
    },
  },
  chat: {
    llm: {
      title: "LLM Provider dell'area di lavoro",
      description:
        "Il provider LLM e il modello specifici che verranno utilizzati per quest'area di lavoro. Per impostazione predefinita, utilizza il provider LLM e le impostazioni di sistema.",
      search: "Cerca tutti i provider LLM",
    },
    model: {
      title: "Modello di chat dell'area di lavoro",
      description:
        "Il modello di chat specifico che verrà utilizzato per quest'area di lavoro. Se vuoto, utilizzerà l'LLM di sistema.",
    },
    mode: {
      title: "Modalità chat",
      chat: {
        title: "Chat",
        description:
          'fornirà risposte basate sulla conoscenza generale dell\'LLM e sul contesto del documento <b>e</b> trovato.<br />Per utilizzare gli strumenti, sarà necessario utilizzare il comando "@agent".',
      },
      query: {
        title: "Query",
        description:
          'fornirà risposte <b>solo</b> se il contesto del documento viene trovato.<br />Sarà necessario utilizzare il comando "@agent" per utilizzare gli strumenti.',
      },
      automatic: {
        description:
          'utilizzerà automaticamente gli strumenti se il modello e il provider supportano la chiamata nativa agli strumenti. Se la chiamata nativa agli strumenti non è supportata, sarà necessario utilizzare il comando "@agent" per utilizzare gli strumenti.',
        title: "Agente",
      },
    },
    prompt: {
      title: "Prompt",
      description:
        "Il prompt che verrà utilizzato in quest'area di lavoro. Definisci il contesto e le istruzioni affinché l'AI generi una risposta. Dovresti fornire un prompt elaborato con cura in modo che l'IA possa generare una risposta pertinente e accurata.",
      history: {
        title: "Cronologia delle istruzioni del sistema",
        clearAll: "Cancella tutto",
        noHistory: "Non sono disponibili i log di sistema.",
        restore: "Ripristina",
        delete: "Elimina",
        deleteConfirm:
          "È sicuro che desideri eliminare questo elemento della cronologia?",
        clearAllConfirm:
          "È sicuro che desideri eliminare tutti i dati di cronologia? Questa operazione non può essere annullata.",
        expand: "Espandi",
        publish: "Pubblica su Community Hub",
      },
    },
    refusal: {
      title: "Risposta al rifiuto nella modalità di query",
      "desc-start": "Quando la modalità",
      query: "query",
      "desc-end":
        "è attiva, potresti voler restituire una risposta di rifiuto personalizzata quando non viene trovato alcun contesto.",
      "tooltip-title": "Perché lo sto vedendo?",
      "tooltip-description":
        "Si trova in modalità di interrogazione, che utilizza solo le informazioni presenti nei suoi documenti. Passare alla modalità di conversazione per discussioni più flessibili, oppure fare clic qui per consultare la nostra documentazione e saperne di più sulle modalità di conversazione.",
    },
    temperature: {
      title: "Temperatura LLM",
      "desc-end":
        "Più alto è il numero, più è creativo. Per alcuni modelli questo può portare a risposte incoerenti se troppo elevato.",
      placeholder: "Predefinito del provider",
    },
    reasoning_effort: {
      title: "Sforzo di ragionamento",
      default: "Predefinito del provider",
      cannot_disable: "Questo modello non può disattivare il ragionamento.",
      levels: {
        off: "Disattivato",
        on: "Attivato",
        minimal: "Minimo",
        low: "Basso",
        medium: "Medio",
        high: "Alto",
        xhigh: "Molto alto",
        max: "Massimo",
      },
    },
    token_limit_reached:
      "La risposta ha raggiunto il limite massimo di token di output consentito. Aumentare il limite massimo di token di output del modello per consentire risposte più lunghe.",
    no_response: "Il modello non è riuscito a rispondere.",
    agent_session_exited: "Hai terminato la sessione dell'agente.",
    history_overflow: {
      title: "Gestione del contesto",
      description:
        "Cosa succede quando una chat non entra più nella finestra di contesto del modello.",
      compact: {
        title: "Riassumi i messaggi meno recenti (consigliato)",
        description:
          "I messaggi meno recenti vengono sostituiti da un riepilogo, come fa /compact.",
      },
      prune: {
        title: "Elimina i messaggi più vecchi",
        description:
          "I messaggi più vecchi non vengono forniti al modello. Non viene riassunto nulla.",
      },
    },
    retention_prompt_removed:
      "Questo prompt è stato rimosso in base al criterio di conservazione del tuo amministratore.",
    retention_response_removed:
      "Questa chat è stata rimossa in base al criterio di conservazione del tuo amministratore.",
  },
  "vector-workspace": {
    identifier: "Identificatore del database vettoriale",
    snippets: {
      title: "Numero massimo di frammenti di contesto",
      description:
        "Questa impostazione controlla la quantità massima di frammenti di contesto che verranno inviati all'LLM per ogni chat o query.",
      recommend: "Raccomandato: 4",
    },
    doc: {
      title: "Soglia di similarità del documento",
      description:
        "Punteggio di similarità minimo richiesto affinché una fonte sia considerata correlata alla chat. Più alto è il numero, più la fonte deve essere simile alla chat.",
      zero: "Nessuna restrizione",
      low: "Basso (punteggio di similarità ≥ .25)",
      medium: "Medio (punteggio di similarità ≥ .50)",
      high: "Alto (punteggio di similarità ≥ .75)",
    },
    reset: {
      reset: "Reimposta database vettoriale",
      resetting: "Cancellazione vettori...",
      confirm:
        "Stai per reimpostare il database vettoriale di quest'area di lavoro. Questa operazione rimuoverà tutti gli embedding vettoriali attualmente incorporati.\n\nI file sorgente originali rimarranno intatti. Questa azione è irreversibile.",
      error:
        "Impossibile reimpostare il database vettoriale dell'area di lavoro!",
      success:
        "Il database vettoriale dell'area di lavoro è stato reimpostato!",
    },
  },
  agent: {
    "performance-warning":
      "Le prestazioni degli LLM che non supportano esplicitamente la chiamata degli strumenti dipendono in larga misura dalle capacità e dalla precisione del modello. Alcune capacità potrebbero essere limitate o non funzionali.",
    provider: {
      title: "Provider LLM dell'agente dell'area di lavoro",
      description:
        "Il provider e il modello LLM specifici che verranno utilizzati per l'agente @agent di quest'area di lavoro.",
    },
    mode: {
      chat: {
        title: "Modello di chat dell'agente dell'area di lavoro",
        description:
          "Il modello di chat specifico che verrà utilizzato per l'agente @agent di quest'area di lavoro.",
      },
      title: "Modello dell'agente dell'area di lavoro",
      description:
        "Il modello LLM specifico che verrà utilizzato per l'agente @agent di quest'area di lavoro.",
      wait: "-- in attesa dei modelli --",
    },
    skill: {
      contextSearch: {
        title: "Ricerca nel contesto",
        description:
          "Consenti all'agente di cercare nei documenti incorporati e nei ricordi per aiutare a rispondere a una query, e di salvare nuovi ricordi quando lo chiedi.",
        skills: {
          "search-documents": {
            title: "Documenti incorporati",
            description:
              "Cerca nei documenti incorporati nello spazio di lavoro",
          },
          "search-memories": {
            title: "Ricordi",
            description:
              "Cerca nei tuoi ricordi globali e in quelli dello spazio di lavoro",
          },
          "save-memory": {
            title: "Salva ricordi",
            description:
              "Salva un ricordo dello spazio di lavoro quando chiedi all'agente di ricordare qualcosa",
          },
        },
      },
      view: {
        title: "Visualizza e riepiloga i documenti",
        description:
          "Consenti all'agente di elencare e riepilogare il contenuto dei file dell'area di lavoro attualmente incorporati.",
      },
      scrape: {
        title: "Esplora siti Web",
        description:
          "Consenti all'agente di visitare ed eseguire lo scraping del contenuto dei siti Web.",
      },
      generate: {
        title: "Genera grafici",
        description:
          "Consenti all'agente predefinito di generare vari tipi di grafici dai dati forniti o forniti nella chat.",
      },
      web: {
        title: "Ricerca e navigazione web in tempo reale",
        description:
          "Permettere al vostro agente di effettuare ricerche sul web per rispondere alle vostre domande, collegandosi a un fornitore di servizi di ricerca (SERP).",
      },
      sql: {
        title: "Connettore SQL",
        description:
          "Permetti al tuo agente di utilizzare SQL per rispondere alle tue domande, collegandosi a diversi fornitori di database SQL.",
      },
      filesystem: {
        title: "Accesso al file system",
        description:
          "Permetti al tuo agente di leggere, scrivere, cercare e gestire file all'interno di una directory designata. Supporta la modifica dei file, la navigazione nelle directory e la ricerca di contenuti.",
        learnMore: "Scopri di più su come utilizzare questa competenza.",
        configuration: "Configurazione",
        readActions: "Leggi le azioni",
        writeActions: "Azioni da eseguire",
        warning:
          "L'accesso al file system può essere pericoloso, in quanto può modificare o eliminare file. Si prega di consultare la <a>documentazione</a> prima di abilitarlo.",
        skills: {
          "read-text-file": {
            title: "Apri file",
            description:
              "Leggi il contenuto dei file (testo, codice, PDF, immagini, ecc.)",
          },
          "read-multiple-files": {
            title: "Leggi più file",
            description: "Apri e leggi più file contemporaneamente.",
          },
          "list-directory": {
            title: "Elenca contenuto della cartella",
            description:
              "Elenca i file e le directory all'interno di una cartella.",
          },
          "search-files": {
            title: "Cerca file",
            description: "Cerca file per nome o contenuto",
          },
          "get-file-info": {
            title: "Ottieni informazioni sul file",
            description: "Ottenere metadati dettagliati sui file.",
          },
          "edit-file": {
            title: "Modifica file",
            description: "Applica modifiche basate su righe ai file di testo.",
          },
          "create-directory": {
            title: "Creare una directory",
            description: "Creare nuove directory",
          },
          "move-file": {
            title: "Sposta/Rinomina file",
            description: "Spostare o rinominare file e directory.",
          },
          "copy-file": {
            title: "Copia file",
            description: "Copia file e directory",
          },
          "write-text-file": {
            title: "Crea un file di testo",
            description:
              "Creare nuovi file di testo o sovrascrivere file di testo esistenti.",
          },
        },
      },
      createFiles: {
        title: "Creazione di documenti",
        description:
          "Permetti al tuo agente di creare file in formati binari come presentazioni PowerPoint, fogli di calcolo Excel, documenti Word e file PDF. I file possono essere scaricati direttamente dalla finestra di chat.",
        configuration: "Tipi di documenti disponibili",
        skills: {
          "create-text-file": {
            title: "File di testo",
            description:
              "Creare file di testo con qualsiasi contenuto ed estensione (ad esempio, .txt, .md, .json, .csv, ecc.)",
          },
          "create-pptx": {
            title: "Presentazioni PowerPoint",
            description:
              "Crea nuove presentazioni PowerPoint con diapositive, titoli e punti elenco.",
          },
          "create-pdf": {
            title: "Documenti in formato PDF",
            description:
              "Creare documenti PDF da file Markdown o testo semplice, con un'applicazione di formattazione di base.",
          },
          "create-xlsx": {
            title: "Fogli di calcolo Excel",
            description:
              "Crea documenti Excel per dati tabulari, con fogli e stili.",
          },
          "create-docx": {
            title: "Documenti in formato Word",
            description:
              "Creare documenti Word con un'impaginazione e formattazione di base.",
          },
        },
      },
      gmail: {
        title: "Connettore per GMail",
        description:
          "Permetti al tuo agente di interagire con Gmail: cercare email, leggere conversazioni, creare bozze, inviare email e gestire la tua casella di posta. <a>Consulta la documentazione</a>.",
        multiUserWarning:
          "L'integrazione con Gmail non è disponibile in modalità multi-utente per motivi di sicurezza. Per utilizzare questa funzione, è necessario disattivare la modalità multi-utente.",
        configuration: "Configurazione di Gmail",
        deploymentId: "ID di distribuzione",
        deploymentIdHelp:
          "L'ID di implementazione della tua applicazione web Google Apps Script",
        apiKey: "Chiave API",
        apiKeyHelp:
          "La chiave API che hai configurato nella tua implementazione di Google Apps Script",
        configurationRequired:
          "Si prega di configurare l'ID di distribuzione e la chiave API per abilitare le funzionalità di Gmail.",
        configured: "Configurato",
        searchSkills: "Competenze di ricerca...",
        noSkillsFound:
          "Non sono state trovate corrispondenze per la tua ricerca.",
        categories: {
          search: {
            title: "Cerca e leggi le email",
            description:
              "Cerca e leggi le email dalla tua casella di posta Gmail.",
          },
          drafts: {
            title: "Bozze di email",
            description: "Creare, modificare e gestire bozze di email.",
          },
          send: {
            title: "Invia e rispondi alle e-mail",
            description:
              "Invia e-mail e rispondi immediatamente ai thread di discussione.",
          },
          threads: {
            title: "Gestire le conversazioni via email",
            description:
              "Gestire le conversazioni via email: contrassegnare come lette/non lette, archiviare, eliminare",
          },
          account: {
            title: "Statistiche sull'integrazione",
            description:
              "Visualizza le statistiche della casella di posta e le informazioni sull'account.",
          },
        },
        skills: {
          search: {
            title: "Cerca email",
            description:
              "Cerca email utilizzando la sintassi di ricerca di Gmail",
          },
          readThread: {
            title: "Leggi la discussione",
            description:
              "Leggi l'intera conversazione via email, ordinata per ID.",
          },
          createDraft: {
            title: "Crea una bozza",
            description: "Crea una nuova bozza di e-mail",
          },
          createDraftReply: {
            title: "Crea una bozza di risposta",
            description: "Crea una bozza di risposta a un thread esistente.",
          },
          updateDraft: {
            title: "Versione aggiornata",
            description: "Aggiornare una bozza di email esistente",
          },
          getDraft: {
            title: "Visualizza la bozza",
            description: "Recupera una bozza specifica utilizzando l'ID.",
          },
          listDrafts: {
            title: "Proposte",
            description: "Elenca tutte le bozze di email.",
          },
          deleteDraft: {
            title: "Elimina bozza",
            description: "Elimina una bozza di e-mail",
          },
          sendDraft: {
            title: "Invia versione bozze",
            description: "Invia una bozza di email esistente.",
          },
          sendEmail: {
            title: "Invia e-mail",
            description: "Invia un'e-mail immediatamente.",
          },
          replyToThread: {
            title: "Rispondere al thread",
            description:
              "Rispondere immediatamente a una conversazione via email.",
          },
          markRead: {
            title: "Segna come letto",
            description: "Segna un thread come letto",
          },
          markUnread: {
            title: "Segna come non letto",
            description: "Segna un thread come non letto.",
          },
          moveToTrash: {
            title: "Elimina",
            description: "Sposta un thread nel cestino.",
          },
          moveToArchive: {
            title: "Archivio",
            description: "Archivia la conversazione",
          },
          moveToInbox: {
            title: "Sposta nella cartella di posta in arrivo",
            description:
              "Sposta la conversazione nella casella di posta in arrivo.",
          },
          getMailboxStats: {
            title: "Statistiche della casella di posta elettronica",
            description:
              "Ottieni il numero di email non lette e le statistiche della casella di posta.",
          },
          getInbox: {
            title: "Accedi alla casella di posta",
            description:
              "Un modo semplice ed efficiente per accedere alle email nella casella di posta di Gmail.",
          },
        },
      },
      outlook: {
        title: "Connettore Outlook",
        description:
          "Permetti al tuo agente di interagire con Microsoft Outlook: ricerca email, leggi conversazioni, crea bozze, invia email e gestisci la tua casella di posta elettronica tramite l'API Microsoft Graph. <a>Consulta la documentazione</a>.",
        multiUserWarning:
          "L'integrazione con Outlook non è disponibile in modalità multiutente per motivi di sicurezza. Per utilizzare questa funzione, è necessario disattivare la modalità multiutente.",
        configuration: "Configurazione di Outlook",
        authType: "Tipo di account",
        authTypeHelp:
          "Seleziona quali tipi di account Microsoft possono essere utilizzati per l'autenticazione. L'opzione \"Tutti gli account\" supporta sia account personali che account di lavoro/scuola. L'opzione \"Solo account personali\" limita l'autenticazione a soli account Microsoft personali. L'opzione \"Solo account di organizzazione\" limita l'autenticazione a soli account di lavoro/scuola appartenenti a un tenant specifico di Azure AD.",
        authTypeCommon: "Tutti i conti (personali e relativi al lavoro/scuola)",
        authTypeConsumers: "Solo account Microsoft personali",
        authTypeOrganization:
          "Solo account per organizzazioni (richiede l'ID del cliente)",
        clientId: "ID del cliente (richiesta)",
        clientIdHelp:
          "L'ID dell'applicazione (Client ID) dal registro della tua app in Azure AD.",
        tenantId: "ID directory (tenant)",
        tenantIdHelp:
          "L'ID del \"Tenant\" (inquilino) dal registro della tua applicazione Azure AD. È necessario solo per l'autenticazione all'interno di un'organizzazione.",
        clientSecret: "Chiave segreta del cliente",
        clientSecretHelp:
          "Il valore segreto fornito dall'applicazione registrata nel tuo Azure AD",
        configurationRequired:
          "Si prega di configurare l'ID del cliente e la chiave segreta per abilitare le funzionalità di Outlook.",
        authRequired:
          "Salva prima le tue credenziali, quindi effettua l'autenticazione con Microsoft per completare la configurazione.",
        authenticateWithMicrosoft: "Autenticarsi con Microsoft",
        authenticated: "Autenticazione riuscita con Microsoft Outlook.",
        revokeAccess: "Revoca l'accesso",
        configured: "Configurato",
        searchSkills: "Competenze di ricerca...",
        noSkillsFound:
          "Non sono state trovate corrispondenze per i tuoi criteri di ricerca.",
        categories: {
          search: {
            title: "Cerca e leggi le email",
            description:
              "Cerca e leggi le e-mail nella tua casella di posta di Outlook.",
          },
          drafts: {
            title: "Bozze di email",
            description: "Crea, modifica e gestisci bozze di email.",
          },
          send: {
            title: "Inviare e-mail",
            description:
              "Invia nuove email o rispondi immediatamente ai messaggi ricevuti.",
          },
          account: {
            title: "Statistiche sull'integrazione",
            description:
              "Visualizza le statistiche della casella di posta e le informazioni sull'account.",
          },
        },
        skills: {
          getInbox: {
            title: "Accedi alla casella di posta",
            description:
              "Recupera le ultime email dalla tua casella di posta di Outlook.",
          },
          search: {
            title: "Cerca nelle email",
            description:
              "Cerca email utilizzando la sintassi di ricerca di Microsoft",
          },
          readThread: {
            title: "Leggi la conversazione",
            description: "Leggi l'intera conversazione via email.",
          },
          createDraft: {
            title: "Crea una bozza",
            description:
              "Crea una nuova bozza di email o una bozza di risposta a un messaggio esistente.",
          },
          updateDraft: {
            title: "Versione aggiornata",
            description: "Aggiornare una bozza di email esistente",
          },
          listDrafts: {
            title: "Proposte",
            description: "Elenca tutte le email in bozza.",
          },
          deleteDraft: {
            title: "Elimina bozza",
            description: "Elimina una bozza di email",
          },
          sendDraft: {
            title: "Invia bozza",
            description: "Invia una bozza di email esistente.",
          },
          sendEmail: {
            title: "Invia e-mail",
            description:
              "Invia una nuova email o rispondi a un messaggio esistente immediatamente.",
          },
          getMailboxStats: {
            title: "Statistiche della casella di posta",
            description:
              "Ottieni il numero di cartelle e le statistiche della casella di posta.",
          },
        },
      },
      googleCalendar: {
        title: "Connettore per Google Calendar",
        description:
          "Permetti al tuo agente di interagire con Google Calendar: visualizza calendari, visualizza eventi, crea e aggiorna eventi, e gestisci le conferme di partecipazione. <a>Consulta la documentazione</a>.",
        multiUserWarning:
          "L'integrazione con Google Calendar non è disponibile in modalità multiutente per motivi di sicurezza. Per utilizzare questa funzione, è necessario disattivare la modalità multiutente.",
        configuration: "Configurazione del calendario Google",
        deploymentId: "ID di distribuzione",
        deploymentIdHelp:
          "L'ID di distribuzione dalla tua applicazione web Google Apps Script",
        apiKey: "Chiave API",
        apiKeyHelp:
          "La chiave API che hai configurato nella tua distribuzione di Google Apps Script",
        configurationRequired:
          "Si prega di configurare l'ID di distribuzione e la chiave API per abilitare le funzionalità di Google Calendar.",
        configured: "Configurato",
        searchSkills: "Competenze di ricerca...",
        noSkillsFound:
          "Non sono state trovate corrispondenze per la tua ricerca.",
        categories: {
          calendars: {
            title: "Calendari",
            description: "Visualizza e gestisci i tuoi calendari Google.",
          },
          readEvents: {
            title: "Leggi gli eventi",
            description: "Visualizza e cerca eventi nel calendario",
          },
          writeEvents: {
            title: "Creare e aggiornare eventi",
            description: "Creare nuovi eventi e modificare quelli esistenti.",
          },
          rsvp: {
            title: "Gestione delle conferme di partecipazione",
            description: "Gestisci lo stato della tua risposta per gli eventi.",
          },
        },
        skills: {
          listCalendars: {
            title: "Calendari personalizzati",
            description:
              "Elenca tutti i calendari che possiedi o a cui sei abbonato.",
          },
          getCalendar: {
            title: "Ottieni i dettagli del calendario",
            description:
              "Ottenere informazioni dettagliate su un calendario specifico.",
          },
          getEvent: {
            title: "Informazioni sull'evento",
            description:
              "Ottenere informazioni dettagliate su un evento specifico.",
          },
          getEventsForDay: {
            title: "Trova eventi per il giorno specifico",
            description:
              "Visualizza tutti gli eventi programmati per una data specifica.",
          },
          getEvents: {
            title: "Eventi (Intervallo di date)",
            description:
              "Recupera eventi all'interno di un intervallo di date personalizzato.",
          },
          getUpcomingEvents: {
            title: "Consulta gli eventi futuri",
            description:
              "Trova eventi per oggi, questa settimana o questo mese utilizzando parole chiave semplici.",
          },
          quickAdd: {
            title: "Aggiungi evento rapidamente",
            description:
              'Creare un evento a partire da un testo in linguaggio naturale (ad esempio, "Riunione domani alle 15:00")',
          },
          createEvent: {
            title: "Crea evento",
            description:
              "Crea un nuovo evento con il pieno controllo su tutte le proprietà.",
          },
          updateEvent: {
            title: "Aggiornamento evento",
            description: "Modificare un evento esistente nel calendario",
          },
          setMyStatus: {
            title: "Imposta lo stato della risposta",
            description:
              "Accettare, rifiutare o accettare con riserva un evento",
          },
        },
      },
      scheduledJob: {
        title: "Creare attività programmate",
        description:
          'Permetti all\'agente di creare attività ricorrenti programmate direttamente dalla chat (ad esempio, "ogni giorno feriale alle 9 del mattino, riassumi la mia casella di posta elettronica e inviami una copia"). Disponibile solo in modalità per singolo utente.',
      },
      generateImage: {
        title: "Generare immagini",
        description:
          "Permetti all'agente di generare immagini a partire dalla conversazione, oppure di modificare le immagini allegate alla conversazione, utilizzando il fornitore di generazione di immagini configurato.",
        noProvider:
          "Nessun provider di generazione immagini è configurato, quindi questa abilità fallirà quando l'agente la utilizza. <a>Configura prima un provider</a>.",
      },
    },
    mcp: {
      title: "Server MCP",
      "loading-from-config":
        "Caricamento dei server MCP da file di configurazione",
      "learn-more": "Scopri di più sui server MCP.",
      "no-servers-found": "Nessun server MCP trovato.",
      "tool-warning":
        "Per ottenere le migliori prestazioni, si consiglia di disattivare gli strumenti non necessari per preservare il contesto.",
      "stop-server": "Arrestare il server MCP",
      "start-server": "Avvia il server MCP",
      "delete-server": "Elimina il server MCP",
      "tool-count-warning":
        "Questo server MCP ha <b>{{count}} strumenti abilitati</b> che consumano contesto in ogni chat.<br />Considera di disabilitare gli strumenti indesiderati per preservare il contesto.",
      "startup-command": "Comando di avvio",
      command: "Ordine",
      arguments: "Argomentazioni",
      "not-running-warning":
        "Questo server MCP non è attivo; potrebbe essere stato interrotto o potrebbe essere in fase di avvio con errori.",
      "tool-call-arguments": "Argomenti delle chiamate di funzioni",
      "tools-enabled": "strumenti abilitati",
    },
    settings: {
      title: "Impostazioni delle competenze dell'agente",
      "max-tool-calls": {
        title: "Numero massimo di chiamate a funzioni Max Tool per risposta",
        description:
          "Il numero massimo di strumenti che un agente può concatenare per generare una singola risposta. Questo previene chiamate eccessive agli strumenti e cicli infiniti.",
      },
      "intelligent-skill-selection": {
        title: "Selezione intelligente delle competenze",
        description:
          "Abilita l'uso illimitato degli strumenti e riduci l'utilizzo dei token fino all'80% per ogni query — AnythingLLM seleziona automaticamente le competenze più appropriate per ogni richiesta.",
        "max-tools": {
          title: "Max Tools",
          description:
            "Il numero massimo di strumenti da selezionare per ogni query. Si raccomanda di impostare questo valore su un valore più elevato per i modelli con un contesto più ampio.",
        },
      },
      "clarifying-questions": {
        title:
          "Permettere all'agente di porre domande per chiarire i dettagli.",
        "beta-badge": "Fase di test",
        description:
          "Quando è abilitata, l'agente può mettere in pausa per porre domande brevi e chiarificatrici se la tua richiesta è ambigua.",
        "max-per-turn": {
          title: "Numero massimo di domande per turno",
          description:
            "Quante domande di chiarimento può porre l'agente durante un singolo questionario.",
        },
      },
    },
  },
  recorded: {
    title: "Chat dell'area di lavoro",
    description:
      "Queste sono tutte le chat e i messaggi registrati che sono stati inviati dagli utenti ordinati in base alla data di creazione.",
    export: "Esporta",
    table: {
      id: "Id",
      by: "Inviato da",
      workspace: "Area di lavoro",
      prompt: "Prompt",
      response: "Risposta",
      at: "Inviato a",
    },
  },
  api: {
    title: "Chiavi API",
    description:
      "Le chiavi API consentono al titolare di accedere e gestire in modo programmatico questa istanza AnythingLLM.",
    link: "Leggi la documentazione API",
    generate: "Genera nuova chiave API",
    empty: "Nessuna chiave API trovata",
    actions: "Azioni",
    messages: {
      error: "Errore: {{error}}",
    },
    modal: {
      title: "Crea una nuova chiave API",
      cancel: "Annulla",
      close: "Chiudi",
      create: "Crea chiave API",
      helper:
        "Una volta creata, la chiave API può essere usata per accedere e configurare questa istanza AnythingLLM in modo programmatico.",
      name: {
        label: "Nome",
        placeholder: "Integrazione di produzione",
        helper:
          "Facoltativo. Usa un nome descrittivo così potrai riconoscere questa chiave in seguito.",
      },
      editTitle: "Modifica gli ambiti della chiave API",
      save: "Salva",
      scope: {
        label: "Ambiti",
        helper: {
          full: "Può accedere a tutto e gestire tutto in questa istanza.",
          chat: "Chattare con le aree di lavoro e nei thread, avviare nuovi thread e leggere la cronologia della chat.",
          workspace:
            'Aggiornare o eliminare le aree di lavoro, i relativi documenti incorporati e i thread. Per chattare serve "Chat".',
          documents:
            "Caricare, leggere e organizzare i documenti nell'archivio condiviso. Una chiave limitata a determinate aree di lavoro può caricare solo in quelle aree di lavoro.",
          openai:
            "Usare gli endpoint compatibili con OpenAI, incluso Chat completions con le aree di lavoro della chiave.",
          embeds: "Gestire le chat incorporate e leggerne le conversazioni.",
          mcp: 'Elencare, avviare, arrestare e rimuovere server MCP e attivare o disattivare i loro strumenti. Aggiungere o modificare un server richiede "Accesso completo".',
          users:
            "Gestire utenti, inviti e appartenenza alle aree di lavoro. Non può creare né modificare amministratori.",
          sso: "Emettere token di accesso che consentono di entrare come qualsiasi utente, amministratori compresi. Tratta questa chiave come una chiave ad accesso completo.",
        },
      },
      workspaces: {
        label: "Limita a specifiche aree di lavoro",
        placeholder: "Seleziona aree di lavoro",
        empty: "Nessuna area di lavoro trovata",
        helper:
          "Se non è limitata, gli ambiti della chiave valgono per tutte le aree di lavoro.",
        instanceWide:
          "Questi ambiti agiscono sull'intera istanza e non sono limitati alle aree di lavoro selezionate: {{scopes}}",
      },
    },
    row: {
      copy: "Copia chiave API",
      copied: "Copiata",
      unnamed: "--",
      deleteConfirm:
        "Sei sicuro di voler disattivare questa chiave API?\nDopo questa azione non potrà più essere utilizzata.\n\nQuesta azione è irreversibile.",
      edit: "Modifica ambiti",
      noScopes: "Nessun ambito",
      noWorkspaces: "Nessuna area di lavoro",
    },
    table: {
      name: "Nome",
      key: "Chiave API",
      by: "Creato da",
      created: "Creato",
      scope: "Ambito",
    },
    scopes: {
      full: "Accesso completo",
      chat: "Chat",
      workspace: "Aree di lavoro",
      documents: "Documenti",
      openai: "Compatibile con OpenAI",
      embeds: "Chat incorporate",
      mcp: "Server MCP",
      users: "Utenti",
      sso: "SSO",
    },
  },
  llm: {
    title: "Preferenza LLM",
    description:
      "Queste sono le credenziali e le impostazioni per il tuo provider di chat e embedding LLM preferito. È importante che queste chiavi siano aggiornate e corrette, altrimenti AnythingLLM non funzionerà correttamente.",
    provider: "Provider LLM",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Endpoint di servizio Azure",
        api_key: "Chiave API",
        chat_deployment_name: "Nome dell'implementazione di chat",
        chat_model_token_limit: "Limite dei token per il modello di chat",
        model_type: "Tipo di modello",
        default: "Predefinito",
        reasoning: "Ragionamento",
        agent_api: "API dell'agente",
        agent_api_tooltip:
          "L'API usata per le chiamate dell'agente. Mantieni Chat Completions a meno che il tuo deployment non richieda la Responses API (es. GPT-6 con strumenti). Non tutti i modelli o le regioni supportano la Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
        model_type_tooltip:
          'Se il vostro sistema utilizza un modello di ragionamento (o1, o1-mini, o3-mini, ecc.), impostate questa opzione su "Ragionamento". In caso contrario, le vostre richieste potrebbero non essere elaborate correttamente.',
      },
    },
  },
  transcription: {
    title: "Preferenza del modello di trascrizione",
    description:
      "Queste sono le credenziali e le impostazioni per il tuo fornitore di modelli di trascrizione preferito. È importante che queste chiavi siano aggiornate e corrette, altrimenti i file multimediali e l'audio non verranno trascritti.",
    provider: "Provider di trascrizione",
    "warn-start":
      "L'utilizzo del modello whisper locale su macchine con RAM o CPU limitate può bloccare AnythingLLM durante l'elaborazione di file multimediali.",
    "warn-recommend":
      "Si consigliano almeno 2 GB di RAM e caricare file <10 Mb.",
    "warn-end":
      "Il modello integrato verrà scaricato automaticamente al primo utilizzo.",
  },
  embedding: {
    title: "Preferenza di embedding",
    "desc-start":
      "Quando si utilizza un LLM che non supporta nativamente un motore di embedding, potrebbe essere necessario specificare credenziali aggiuntive per l'embedding del testo.",
    "desc-end":
      "L'embedding è il processo di trasformazione del testo in vettori. Queste credenziali sono necessarie per trasformare i file e i prompt in un formato che AnythingLLM può utilizzare per l'elaborazione.",
    provider: {
      title: "Provider di embedding",
    },
  },
  text: {
    title: "Preferenze di suddivisione e suddivisione in blocchi del testo",
    "desc-start":
      "A volte, potresti voler cambiare il modo predefinito in cui i nuovi documenti vengono suddivisi e spezzettati in blocchi prima di essere inseriti nel tuo database vettoriale.",
    "desc-end":
      "Dovresti modificare questa impostazione solo se capisci come funziona la suddivisione del testo e i suoi effetti collaterali.",
    size: {
      title: "Dimensioni blocco di testo",
      description:
        "Questa è la lunghezza massima di caratteri che possono essere presenti in un singolo vettore.",
      recommend: "La lunghezza massima del modello di embedding è",
    },
    overlap: {
      title: "Sovrapposizione blocco di testo",
      description:
        "Questa è la sovrapposizione massima di caratteri che si verifica durante la suddivisione in blocchi tra due porzioni di testo adiacenti.",
    },
  },
  vector: {
    title: "Database vettoriale",
    description:
      "Queste sono le credenziali e le impostazioni per il funzionamento della tua istanza AnythingLLM. È importante che queste chiavi siano aggiornate e corrette.",
    provider: {
      title: "Provider del database vettoriale",
      description: "Non è richiesta alcuna configurazione per LanceDB.",
    },
  },
  embeddable: {
    title: "Widget di chat incorporabili",
    description:
      "I widget di chat incorporabili sono interfacce di chat pubbliche che sono collegate a una singola area di lavoro. Queste ti consentono di creare aree di lavoro che puoi poi pubblicare ovunque.",
    create: "Crea embedding",
    table: {
      workspace: "Area di lavoro",
      chats: "Chat inviate",
      active: "Domini attivi",
      created: "Creato",
    },
  },
  "embed-chats": {
    title: "Chat incorporate",
    export: "Esporta",
    description:
      "Queste sono tutte le chat e i messaggi registrati da qualsiasi embedding che hai pubblicato.",
    table: {
      embed: "Incorpora",
      sender: "Mittente",
      message: "Messaggio",
      response: "Risposta",
      at: "Inviato a",
      feedback: "Feedback",
    },
  },
  event: {
    title: "Registro eventi",
    description:
      "Visualizza tutte le azioni e gli eventi che si verificano su questa istanza per il monitoraggio.",
    clear: "Cancella registri eventi",
    table: {
      type: "Tipo di evento",
      user: "Utente",
      occurred: "Si è verificato alle",
    },
  },
  privacy: {
    title: "Privacy e gestione dei dati",
    description:
      "Questa è la tua configurazione per il modo in cui i provider terzi connessi e AnythingLLM gestiscono i tuoi dati.",
    anonymous: "Telemetria anonima abilitata",
  },
  connectors: {
    "search-placeholder": "Connettori di dati",
    "no-connectors": "Nessun connettore dati trovato.",
    github: {
      name: "Repository su GitHub",
      description:
        "Importa un intero repository pubblico o privato di GitHub con un solo clic.",
      URL: "URL del repository GitHub",
      URL_explained: "URL del repository di GitHub che desideri raccogliere.",
      token: "Token di accesso a GitHub",
      optional: "Opzionale",
      token_explained: "Token di accesso per prevenire il limite di velocità.",
      token_explained_start: "Senza un",
      token_explained_link1: "Token di accesso personale",
      token_explained_middle:
        ", a causa dei limiti di velocità imposti dall'API di GitHub, potrebbe essere necessario limitare il numero di file che possono essere raccolti.",
      token_explained_link2: "creare un token di accesso temporaneo",
      token_explained_end: "per evitare questo problema.",
      ignores: "File ignorato",
      git_ignore:
        "Elenco nel formato .gitignore per ignorare file specifici durante la raccolta. Premi invio dopo ogni voce che desideri salvare.",
      task_explained:
        "Una volta completato, tutti i file saranno disponibili per essere incorporati negli spazi di lavoro tramite il selettore di documenti.",
      branch: "Cartella da cui desideri recuperare i file.",
      branch_loading: "-- Caricamento dei rami disponibili --",
      branch_explained: "Cartella da cui desideri recuperare i file.",
      token_information:
        "Senza aver fornito il <b>token di accesso GitHub</b>, questo connettore dati sarà in grado di raccogliere solo i file di primo livello del repository, a causa dei limiti di velocità imposti dall'API pubblica di GitHub.",
      token_personal:
        "Ottenete un token di accesso personale gratuito creando un account su GitHub.",
    },
    gitlab: {
      name: "Repository di GitLab",
      description:
        "Importa un intero repository pubblico o privato di GitLab con un solo clic.",
      URL: "URL del repository di GitLab",
      URL_explained: "URL del repository di GitLab a cui desideri accedere.",
      token: "Token di accesso a GitLab",
      optional: "Opzionale",
      token_description:
        "Selezionare ulteriori entità da recuperare dall'API di GitLab.",
      token_explained_start: "Senza",
      token_explained_link1: "Token di accesso personale",
      token_explained_middle:
        ", l'API di GitLab potrebbe limitare il numero di file che possono essere raccolti a causa dei limiti di velocità. Potete",
      token_explained_link2: "creare un token di accesso temporaneo",
      token_explained_end: "per evitare questo problema.",
      fetch_issues: "Estrarre informazioni come documenti",
      ignores: "File ignorato",
      git_ignore:
        "Elenco nel formato .gitignore per ignorare file specifici durante la raccolta. Premi invio dopo ogni voce che desideri salvare.",
      task_explained:
        "Una volta completato, tutti i file saranno disponibili per l'incorporamento in spazi di lavoro tramite il selettore di documenti.",
      branch: "Cartella da cui desideri recuperare i file",
      branch_loading: "-- Caricamento dei rami disponibili --",
      branch_explained: "Cartella da cui desideri recuperare i file.",
      token_information:
        "Senza aver fornito il token di accesso di <b>GitLab</b>, questo connettore dati sarà in grado di raccogliere solo i file di primo livello del repository, a causa dei limiti di velocità imposti dall'API pubblica di GitLab.",
      token_personal:
        "Ottieni un token di accesso personale gratuito creando un account su GitLab qui.",
    },
    youtube: {
      name: "Trascrizione di YouTube",
      description:
        "Importa la trascrizione di un intero video di YouTube da un link.",
      URL: "URL del video di YouTube",
      URL_explained_start:
        "Inserire l'URL di qualsiasi video di YouTube per ottenere la trascrizione. Il video deve avere",
      URL_explained_link: "sottotitoli",
      URL_explained_end: "Disponibile.",
      task_explained:
        "Una volta completato, il transcript sarà disponibile per essere incorporato in spazi di lavoro all'interno del selettore di documenti.",
    },
    "website-depth": {
      name: "Scraping di link in blocco",
      description:
        "Scansiona un sito web e tutti i suoi link di profondità fino a un certo livello.",
      URL: "URL del sito web",
      URL_explained: "Indirizzo URL del sito web che desideri estrarre.",
      depth: "Profondità di immersione",
      depth_explained:
        "Questo è il numero di link per bambini che il lavoratore deve seguire a partire dall'URL di origine.",
      max_pages: "Numero massimo di pagine",
      max_pages_explained: "Numero massimo di link da analizzare.",
      task_explained:
        "Una volta completato, tutto il contenuto estratto sarà disponibile per l'incorporamento in spazi di lavoro tramite il selettore di documenti.",
    },
    confluence: {
      name: "Confluence",
      description: "Importa un'intera pagina di Confluence con un solo clic.",
      deployment_type: "Tipo di implementazione: Confluence",
      deployment_type_explained:
        "Verificare se la vostra istanza di Confluence è ospitata su un ambiente cloud di Atlassian o è auto-ospitata.",
      base_url: "URL di base di Confluence",
      base_url_explained: "Questa è l'URL di base del tuo spazio Confluence.",
      space_key: "Chiave di accesso allo spazio Confluence",
      space_key_explained:
        'Questo è il tasto "spazio" del tuo ambiente Confluence, che verrà utilizzato. Solitamente inizia con ~.',
      username: "Nome utente Confluence",
      username_explained: "Il tuo nome utente di Confluence",
      auth_type: "Tipo di autenticazione Confluence",
      auth_type_explained:
        "Seleziona il tipo di autenticazione che desideri utilizzare per accedere alle tue pagine di Confluence.",
      auth_type_username: "Nome utente e token di accesso",
      auth_type_personal: "Token di accesso personale",
      token: "Token di accesso a Confluence",
      token_explained_start:
        "È necessario fornire un token di accesso per l'autenticazione. È possibile generare un token di accesso.",
      token_explained_link: "Qui.",
      token_desc: "Token di accesso per l'autenticazione",
      pat_token: "Token di accesso personale Confluence",
      pat_token_explained: "Il tuo token di accesso personale per Confluence.",
      task_explained:
        "Una volta completato, il contenuto della pagina sarà disponibile per l'incorporamento in spazi di lavoro all'interno del selettore di documenti.",
      bypass_ssl: "Saltare la validazione del certificato SSL",
      bypass_ssl_explained:
        "Abilitare questa opzione per bypassare la validazione del certificato SSL per istanze di Confluence ospitate in modo autonomo con certificato auto-firmato.",
    },
    manage: {
      documents: "Documenti",
      "data-connectors": "Connettori dati",
    },
    directory: {
      "my-documents": "I miei documenti",
      "new-folder": "Nuova cartella",
      "search-document": "Cerca documento",
      "no-documents": "Nessun documento.",
      "move-workspace": "Vai a Workspace",
      "delete-confirmation":
        "È sicuro che desideri eliminare questi file e cartelle?\nQuesta operazione rimuoverà i file dal sistema e li eliminerà automaticamente da qualsiasi spazio di lavoro esistente.\nQuesta operazione non è reversibile.",
      "removing-message":
        "Eliminazione di {{count}} documenti e {{folderCount}} cartelle. Si prega di attendere.",
      "move-success": "Trasferiti con successo {{count}} documenti.",
      no_docs: "Nessun documento.",
      select_all: "Seleziona tutto",
      deselect_all: "Deseleziona tutto",
      remove_selected: "Elimina gli elementi selezionati",
      save_embed: "Salva e incorpora",
      "total-documents_one": "{{count}} documento",
      "total-documents_other": "{{count}} documenti",
      "search-results_one": "{{count}} risultato",
      "search-results_other": "{{count}} risultati",
      "in-workspace": "Nell'ambiente di lavoro",
      "upload-files": "Caricare file",
      "add-link": "Aggiungi link",
      "selected-count_one": "{{count}} selezionato",
      "selected-count_other": "{{count}} selezionato",
      "move-to-folder": "Sposta nella cartella",
      "ready-to-embed_one": "File {{count}} pronto per l'incorporazione.",
      "ready-to-embed_other": "File {{count}} pronti per essere incorporati",
      "add-to-queue": "Aggiungi alla coda",
      staged: "Pronti per l'implementazione",
      pinned: "Segnato",
      watching: "Guardare",
      pin: "Salva nel workspace",
      unpin: "Rimuovi dall'area di lavoro",
      watch: "Tenete d'occhio eventuali cambiamenti.",
      unwatch: "Smetta di aspettare cambiamenti",
      "remove-from-workspace": "Rimuovere dall'area di lavoro",
    },
    upload: {
      "processor-offline": "Il processore di documenti non è disponibile.",
      "processor-offline-desc":
        "Non possiamo caricare i tuoi file al momento, poiché il software di elaborazione dei documenti è temporaneamente non disponibile. Ti preghiamo di riprovare più tardi.",
      "click-upload": "Clicca per caricare o trascina e rilascia",
      "file-types":
        "Supporta file di testo, file CSV, fogli di calcolo, file audio e altro.",
      "or-submit-link": "oppure fornire un link",
      "placeholder-link": "https://example.com",
      fetching: "Caricamento...",
      "fetch-website": "Recupera il sito web",
      "privacy-notice":
        "Questi file verranno caricati nel processore di documenti in esecuzione su questa istanza di AnythingLLM. Questi file non vengono inviati o condivisi con terzi.",
    },
    pinning: {
      what_pinning: 'Cos\'è il "pinning" di un documento?',
      pin_explained_block1:
        'Quando si "fissa" un documento in AnythingLLM, caricheremo l\'intero contenuto del documento nella finestra di prompt per il tuo modello linguistico, in modo che possa comprenderlo appieno.',
      pin_explained_block2:
        "Questo funziona meglio con i modelli che gestiscono **ampie quantità di dati** o con file di piccole dimensioni che sono fondamentali per la loro base di conoscenza.",
      pin_explained_block3:
        'Se non ottenete le risposte desiderate da AnythingLLM per impostazione predefinita, allora l\'utilizzo del "pinning" è un ottimo modo per ottenere risposte di qualità superiore in pochi clic.',
      accept: "Ok, ho capito.",
    },
    watching: {
      what_watching: "Cosa si ottiene guardando un documentario?",
      watch_explained_block1:
        "Quando visualizzi un documento in AnythingLLM, il sistema <i>sincronizzerà automaticamente</i> il contenuto del documento dalla sua fonte originale a intervalli regolari. Ciò aggiornerà automaticamente il contenuto in tutti gli spazi di lavoro in cui questo file è gestito.",
      watch_explained_block2:
        "Questa funzionalità supporta attualmente i contenuti basati su internet e non sarà disponibile per i documenti caricati manualmente.",
      watch_explained_block3_start:
        "È possibile gestire quali documenti vengono visualizzati dall'applicazione.",
      watch_explained_block3_link: "Gestore di file",
      watch_explained_block3_end: "vista admin.",
      accept: "Ok, ho capito.",
    },
    obsidian: {
      vault_location: "Posizione del deposito",
      vault_description:
        "Seleziona la cartella del tuo archivio Obsidian per importare tutte le note e le loro relazioni.",
      selected_files: "Trovati {{count}} file Markdown",
      importing: "Importazione del vault...",
      import_vault: "Importa Vault",
      processing_time:
        "Questo potrebbe richiedere del tempo, a seconda delle dimensioni del vostro deposito.",
      vault_warning:
        "Per evitare qualsiasi conflitto, assicurarsi che la cartella Obsidian non sia attualmente aperta.",
    },
    gitea: {
      name: "Repository di Gitea",
      description:
        "Importare un intero repository pubblico o privato da qualsiasi istanza di Gitea con un singolo clic.",
      URL: "URL del repository di Gitea",
      URL_explained:
        "URL del repository che desideri raccogliere sulla tua istanza di Gitea – sono supportate anche le istanze ospitate da te.",
      token: "Token di accesso a Gitea",
      optional: "facoltativo",
      token_explained:
        "È necessario un token di accesso per accedere a repository privati o a repository presenti su istanze che richiedono l'autenticazione.",
      token_explained_start: "Senza",
      token_explained_link1: "Token di accesso",
      token_explained_end:
        "Solo i repository che la tua istanza di Gitea rende accessibili pubblicamente possono essere raccolti.",
      ignores: "Il file viene ignorato",
      git_ignore:
        'Crea un file nel formato ".gitignore" per escludere file specifici durante la raccolta. Premi Invio dopo ogni voce che desideri salvare.',
      task_explained:
        "Una volta completata la procedura, tutti i file saranno disponibili per essere incorporati negli spazi di lavoro tramite l'utilità di selezione documenti.",
      branch: "Ramo da cui desideri recuperare i file.",
      branch_loading: "– Caricamento dei rami disponibili –",
      branch_explained: "Ramo da cui desideri recuperare i file.",
      token_information:
        "Senza inserire il token di accesso <b>Gitea</b>, questo connettore dati sarà in grado di raccogliere file solo da repository che sono <b>accessibili pubblicamente</b> nella tua istanza di Gitea.",
    },
  },
  chat_window: {
    preset_compact_description:
      "Riassumi questa chat per liberare la finestra di contesto",
    compaction: {
      compact_chat: "Riassumi la chat per liberare spazio",
      summarized: "Chat riassunta",
      tokens: "~{{tokens}} token",
      summarizing: "Riassunto della chat in corso...",
      summarizing_step:
        "Riassunto della chat in corso ({{step}} di {{steps}})...",
      title: "Riepilogo della chat",
      description:
        "I messaggi precedenti a questo punto restano visibili, ma al loro posto il modello riceve questo riepilogo.",
      chats_summarized: "Messaggi riassunti",
      tokens_saved: "Token risparmiati",
      before: "Prima",
      after: "Dopo",
      stopped:
        "Il riepilogo è stato interrotto. La chat non è stata modificata.",
      failed: "Non è stato possibile riassumere la chat.",
    },
    loading_chat_history: "Caricamento della cronologia chat...",
    loading_chat_recalling: "Recupero la nostra conversazione...",
    loading_chat_remembering: "Ricordo di cosa abbiamo parlato...",
    send_message: "Invia un messaggio",
    attach_file: "Allega un file a questa chat.",
    text_size: "Modifica la dimensione del testo.",
    microphone: "Formula la tua richiesta.",
    send: "Invia un messaggio immediato allo spazio di lavoro",
    attachments_processing: "In attesa... Gli allegati sono in elaborazione.",
    tts_speak_message: "Messaggio TTS Speak",
    copy: "Copia",
    regenerate: "Rigenerare",
    regenerate_response: "Rigenera la risposta",
    good_response: "Ottima risposta.",
    more_actions: "Ulteriori azioni",
    fork: "Fork",
    delete: "Elimina",
    cancel: "Annulla",
    edit_prompt: "Suggerimento di modifica:",
    edit_response: "Modifica la risposta",
    preset_reset_description:
      "Elimina la cronologia delle chat e avvia una nuova chat",
    add_new_preset: "Aggiungi nuovo preset",
    command: "Comando",
    your_command: "il tuo comando",
    placeholder_prompt:
      "Questo è il contenuto che verrà inserito all'inizio della tua richiesta.",
    description: "Descrizione",
    placeholder_description:
      "Risponde con una poesia sui modelli linguistici di grandi dimensioni.",
    save: "Salva",
    small: "Piccolo",
    normal: "Normale",
    large: "Grande",
    workspace_llm_manager: {
      search: "Cerca fornitori di modelli linguistici di grandi dimensioni",
      loading_workspace_settings:
        "Caricamento delle impostazioni dell'ambiente di lavoro...",
      available_models: "Modelli disponibili per {{provider}}",
      available_models_description:
        "Seleziona un modello da utilizzare per questo ambiente di lavoro.",
      save: "Utilizza questo modello.",
      saving:
        "Impostazione del modello come impostazione predefinita per l'area di lavoro...",
      missing_credentials:
        "Questo fornitore non dispone delle credenziali necessarie.",
      missing_credentials_description:
        "Fare clic per configurare le credenziali",
    },
    submit: "Invia",
    edit_info_user:
      '"Invia" rigenera la risposta dell AI. "Salva" aggiorna solo il tuo messaggio.',
    edit_info_assistant:
      "Le modifiche verranno salvate direttamente in questa risposta.",
    see_less: "Visualizza meno",
    see_more: "Visualizza altro",
    tools: "Strumenti",
    text_size_label: "Dimensione del testo",
    select_model: "Seleziona il modello",
    sources: "Sorgente",
    document: "Documento",
    similarity_match: "partita",
    source_count_one: "Riferimento {{count}}",
    source_count_other: "Riferimenti a {{count}}",
    add_new: "Aggiungi nuovo",
    edit: "Modifica",
    publish: "Pubblicare",
    stop_generating: "Interrompi la generazione della risposta",
    slash_commands: "Comandi abbreviati",
    agent_skills: "Competenze dell'agente",
    manage_agent_skills: "Gestire le competenze degli agenti",
    agent_skills_disabled_in_session:
      "Non è possibile modificare le competenze durante una sessione di agente attivo. Per terminare la sessione, utilizzare il comando `/exit`.",
    start_agent_session: "Avvia sessione agente",
    use_agent_session_to_use_tools:
      'È possibile utilizzare gli strumenti disponibili tramite chat avviando una sessione con un agente utilizzando il prefisso "@agent" all\'inizio del messaggio.',
    agent_invocation: {
      model_wants_to_call: "Il modello desidera effettuare una chiamata.",
      approve: "Approvato",
      reject: "Rifiutare",
      always_allow: "Assicurarsi sempre di avere {{skillName}}",
      tool_call_was_approved:
        "La richiesta di fornitura di strumenti è stata approvata.",
      tool_call_was_rejected:
        "La richiesta di accesso all'attrezzatura è stata rifiutata.",
      clarifying_skip: "Lascia che l'agente prenda la decisione.",
      clarifying_submit: "Invia",
      clarifying_skipped: "Lasciate che l'agente prenda la decisione.",
      clarifying_timeout: "Nessuna risposta ricevuta in tempo.",
      clarifying_pagination: "{{current}} di {{total}}",
      clarifying_prev_aria: "Domanda precedente",
      clarifying_next_aria: "Prossima domanda",
      clarifying_close_aria: "Chiudi e salta",
      clarifying_other: "Altri",
      clarifying_other_placeholder: "Inserisci la tua risposta",
      batch_progress: "{{answered}} di {{total}} ha risposto",
      batch_skip_this: "Salta",
      batch_submit_all: "Inviare tutto",
      batch_next: "Prossimo",
      answer_skipped: "[utente ha saltato]",
      email: {
        send_title: "Invia email",
        reply_title: "Invia risposta",
        draft_title: "Crea bozza",
        draft_reply_title: "Crea bozza di risposta",
        update_draft_title: "Aggiorna bozza",
        send_draft_title: "Invia bozza",
        via_provider: "tramite {{provider}}",
        to: "A:",
        subject: "Oggetto:",
        add_recipient: "Aggiungi destinatario",
        remove_recipient: "Rimuovi {{email}}",
        edit: "Modifica",
        done: "Fatto",
        deny: "Rifiuta",
        sent_to: "A {{recipients}}",
        sent: "Inviata",
        saved_to: "Bozza salvata · A {{recipients}}",
        saved: "Bozza salvata",
        attachment_one: "{{count}} allegato",
        attachment_other: "{{count}} allegati",
        not_sent_denied: "Non inviata · all'agente è stato detto di fermarsi",
        not_sent_timeout: "Non inviata · nessuna risposta in tempo",
        not_saved_denied: "Non salvata · all'agente è stato detto di fermarsi",
        not_saved_timeout: "Non salvata · nessuna risposta in tempo",
        show_preview: "Mostra email",
        hide_preview: "Nascondi email",
      },
    },
    custom_skills: "Competenze personalizzate",
    agent_flows: "Flussi di agenti",
    no_tools_found: "Nessuno strumento corrispondente trovato.",
    loading_mcp_servers: "Inizio caricamento dei server MCP...",
    app_integrations: "Integrazioni di applicazioni",
    sub_skills: "Competenze specifiche",
    memories: {
      title: "Ricordi",
      empty:
        "Ancora nessun ricordo. Puoi chiedere all'agente di ricordare qualcosa oppure",
      empty_cta: "creare un nuovo ricordo",
      tab_workspace: "Spazio di lavoro",
      tab_global: "Globale",
      auto_extraction: {
        label: "Ricordi automatici",
        description:
          "Chiedete al vostro assistente di creare automaticamente ricordi in background.",
      },
      menu: {
        edit: "Modifica",
        delete: "Elimina",
        move_to_global: "Passa a Global",
        move_to_workspace: "Passa all'area di lavoro",
      },
      modal: {
        create_title: "Crea un ricordo",
        edit_title: "Modifica la memoria",
        create_description:
          'I ricordi dovrebbero essere espressi in una singola frase, concisa. Ad esempio: "L\'utente preferisce Python rispetto a JavaScript".',
        edit_description: "Aggiorna il contenuto di questa memoria.",
        label: "Memoria",
        placeholder:
          "ad esempio, il nome dell'utente è Joe, l'utente lavora su AnythingLLM, ecc.",
        create: "Creare",
        save: "Salva",
        cancel: "Annulla",
      },
    },
    stt_unsupported:
      "L'accesso al microfono non è supportato in questo browser.",
    stt_mic_denied:
      "Impossibile accedere al microfono. Si prega di concedere i permessi e riprovare.",
    stt_transcription_failed: "Errore di trascrizione: {{error}}",
    export: "Esporta la conversazione come...",
    exporting: "Esportazione...",
    preset_img_description: "Genera un'immagine a partire da un testo",
    generating_response: "Generare una risposta",
    response_failed: "Non è stato possibile rispondere al messaggio.",
    response_failed_reason: "Motivo: {{reason}}",
    thought_in_progress: "Il modello sta riflettendo…",
    thoughts: "Pensieri",
    leave_generating: {
      title: "Arresto della generazione di risposte?",
      description:
        "State per uscire da questa conversazione; questo impedirà al modello di generare una risposta e non sarà più possibile recuperarla.",
      cancel: "Annulla",
      confirm: "Continua",
    },
    context_window: {
      title: "Finestra di contesto",
      usage: "{{used}} / {{window}} token",
      estimates: "Il conteggio dei token è una stima.",
      parts: {
        system: "Prompt di sistema",
        tools: "Definizioni degli strumenti",
        chat: "Messaggi della chat",
        files: "File e documenti",
        other: "Altro (risultati di strumenti e ricerca, ricordi)",
      },
      attached_files: "File allegati ({{count}})",
      tokens: "{{tokens}} token",
      no_files: "Nessun file allegato",
    },
  },
  profile_settings: {
    edit_account: "Modifica account",
    profile_picture: "Immagine del profilo",
    remove_profile_picture: "Rimuovi la foto del profilo",
    username: "Username\n\n<|start_pad|>\nNome utente",
    new_password: "Nuova password",
    password_description: "La password deve essere lunga almeno 8 caratteri.",
    cancel: "Annulla",
    update_account: "Aggiorna il profilo",
    theme: "Preferenza per il tema",
    language: "Lingua preferita",
    failed_upload: "Impossibile caricare l'immagine del profilo: {{error}}",
    upload_success: "Immagine del profilo caricata.",
    failed_remove: "Impossibile rimuovere l'immagine del profilo: {{error}}",
    profile_updated: "Profilo aggiornato.",
    failed_update_user: "Errore nell'aggiornamento dell'utente: {{error}}",
    account: "Account",
    support: "Support\n\n\nAssistenza",
    signout: "Esci",
  },
  customization: {
    interface: {
      title: "Preferenze dell'interfaccia utente",
      description:
        "Configura le tue preferenze dell'interfaccia utente per AnythingLLM.",
    },
    branding: {
      title: "Branding e personalizzazione",
      description:
        "Personalizza la tua istanza di AnythingLLM con il tuo marchio.",
      tabs: {
        identity: "Identità",
        colors: "Colori",
        sidebar: "Barra laterale",
        browser: "Browser",
      },
    },
    chat: {
      title: "Chat",
      description: "Configura le tue preferenze di chat per AnythingLLM.",
      auto_submit: {
        title: "Inserimento automatico del testo della discorsione",
        description:
          "Invia automaticamente l'input vocale dopo un periodo di silenzio.",
      },
      auto_speak: {
        title: "Risposte automatiche",
        description:
          "Genera risposte automatiche basate su un modello di linguaggio.",
      },
      spellcheck: {
        title: "Abilita il controllo ortografico",
        description:
          "Abilitare o disabilitare il controllo ortografico nel campo di input della chat",
      },
    },
    items: {
      theme: {
        title: "Tema",
        description:
          "Seleziona la combinazione di colori che preferisci per l'applicazione.",
      },
      "show-scrollbar": {
        title: "Mostra barra di scorrimento",
        description:
          "Abilita o disabilita la barra di scorrimento nella finestra di chat.",
      },
      "support-email": {
        title: "Support Email\n\nSupport Email",
        description:
          "Definisci l'indirizzo email di supporto che sarà disponibile per gli utenti quando necessitano di assistenza.",
      },
      "app-name": {
        title: "Nome",
        description:
          "Definisci un nome che verrà visualizzato sulla pagina di accesso per tutti gli utenti.",
      },
      "display-language": {
        title: "Lingua da visualizzare",
        description:
          "Seleziona la lingua preferita per visualizzare l'interfaccia utente di AnythingLLM – quando sono disponibili le traduzioni.",
      },
      logo: {
        title: "Logo del marchio",
        description:
          "Carica il tuo logo personalizzato per visualizzarlo su tutte le pagine.",
        add: "Aggiungi un logo personalizzato",
        recommended: "Dimensioni consigliate: 800 x 200",
        remove: "Rimuovi",
        replace: "Sostituire",
      },
      "browser-appearance": {
        title: "Aspetto del browser",
        description:
          "Personalizza l'aspetto della scheda del browser e del titolo quando l'app è aperta.",
        tab: {
          title: "Titolo",
          description:
            "Imposta un titolo personalizzato per l'icona quando l'app è aperta in un browser.",
        },
        favicon: {
          title: "Favicon",
          description:
            "Utilizza un'icona personalizzata per la scheda del browser.",
        },
      },
      "sidebar-footer": {
        title: "Elementi del footer della barra laterale",
        description:
          "Personalizza gli elementi del footer visualizzati nella parte inferiore della barra laterale.",
        icon: "Icon",
        link: "Link",
      },
      "render-html": {
        title: "Visualizza codice HTML in chat",
        description:
          "Generare risposte HTML nelle risposte dell'assistente.\nQuesto può portare a una qualità di risposta molto più accurata, ma può anche comportare potenziali rischi per la sicurezza.",
      },
      "disable-auto-scroll": {
        title: "Disattivare lo scorrimento automatico",
        description:
          "Disabilita lo scorrimento automatico fino alla fine della finestra di chat quando vengono ricevute nuove messaggi.",
      },
      palette: {
        title: "Tavolozza di colori",
        description:
          "Scegli una tavolozza di colori. Si applica sia alla modalità chiara sia a quella scura.",
        enforced:
          "L'amministratore ha impostato la tavolozza di colori per questa istanza.",
        "default-badge": "Predefinita",
      },
      "instance-palettes": {
        title: "Tavolozze di colori",
        description:
          "Fai clic su una tavolozza per renderla predefinita per tutti gli utenti di questa istanza. Le tavolozze personalizzate sono composte da un colore principale, che tinge sfondo, barra laterale e contenuto, e da un colore di accento per pulsanti e link.",
        new: "Nuova tavolozza",
        edit: "Modifica tavolozza",
        delete: "Elimina la tavolozza",
        name: "Nome della tavolozza",
        "name-required": "Assegna un nome alla tavolozza.",
        colors: {
          main: "Colore principale",
          accent: "Colore di accento",
        },
        "preview-note":
          'Le modifiche vengono mostrate in anteprima in tutta l\'applicazione e salvate quando fai clic su "Fatto".',
        done: "Fatto",
        cancel: "Annulla",
        enforce: "Applica la tavolozza predefinita.",
        "enforce-description":
          "Tutti gli utenti di questa istanza usano la tavolozza predefinita e non possono modificarla.",
        "save-failed": "Impossibile salvare le tavolozze di colori: {{error}}",
      },
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "Creare un agente",
      editWorkspace: "Modifica l'area di lavoro",
      uploadDocument: "Caricare un documento",
    },
    greeting: "Come posso aiutarti oggi?",
    greetings: {
      anytime: {
        working_on: "Su cosa stiamo lavorando?",
        on_your_mind: "A cosa stai pensando?",
        where_to_start: "Da dove iniziamo?",
        ready: "Pronto quando lo sei tu.",
        think_it_through: "Ragioniamoci su.",
      },
      morning: {
        good_morning: "Buongiorno",
        first_today: "Buongiorno. Da cosa iniziamo oggi?",
        fresh_start: "Un nuovo inizio. Da dove partiamo?",
      },
      afternoon: {
        good_afternoon: "Buon pomeriggio",
        tackling: "Buon pomeriggio. Di cosa ci occupiamo?",
        next_on_list: "Qual è il prossimo punto della lista?",
        keep_moving: "Andiamo avanti.",
      },
      evening: {
        good_evening: "Buonasera",
        finish_strong: "Buonasera. Chiudiamo in bellezza.",
      },
      night: {
        midnight_oil: "Lavori fino a tardi?",
        late_one: "Serata lunga? Ragioniamoci su.",
        still_up: "Ancora al lavoro? Pronto quando lo sei tu.",
      },
    },
  },
  "keyboard-shortcuts": {
    title: "Combinazioni di tasti",
    shortcuts: {
      settings: "Apri le impostazioni",
      workspaceSettings: "Apri le impostazioni dello spazio di lavoro corrente",
      home: "Vai alla pagina principale",
      workspaces: "Gestire gli spazi di lavoro",
      apiKeys: "Impostazioni delle chiavi API",
      llmPreferences: "Preferenze LLM",
      chatSettings: "Impostazioni di chat",
      help: "Mostra le scorciatoie da tastiera",
      showLLMSelector: "Seleziona l'ambiente di lavoro LLM",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "Successo!",
        success_description:
          "Il tuo prompt di sistema è stato pubblicato nella Community Hub!",
        success_thank_you: "Grazie per aver condiviso con la comunità!",
        view_on_hub: "Visualizza su Community Hub",
        modal_title: "Richiesta di pubblicazione",
        name_label: "Nome",
        name_description:
          "Questo è il nome visualizzato per il prompt del sistema.",
        name_placeholder: "Il mio prompt di sistema",
        description_label: "Descrizione",
        description_description:
          "Questa è la descrizione del prompt del sistema. Utilizzala per descrivere lo scopo del tuo prompt.",
        tags_label: "Etichette",
        tags_description:
          "Le etichette vengono utilizzate per identificare il prompt del sistema in modo più semplice, facilitando la ricerca. È possibile aggiungere più etichette. Massimo 5 etichette. Massimo 20 caratteri per etichetta.",
        tags_placeholder: "Inserisci il testo e premi Invio per aggiungere tag",
        visibility_label: "Visibilità",
        public_description:
          "I prompt del sistema pubblico sono visibili a tutti.",
        private_description:
          "I messaggi di sistema privati sono visibili solo a te.",
        publish_button: "Pubblica su Community Hub",
        submitting: "Pubblicazione...",
        prompt_label: "Prompt",
        prompt_description:
          "Questo è il prompt di sistema effettivo che verrà utilizzato per guidare il modello linguistico.",
        prompt_placeholder: "Inserisci il prompt del tuo sistema qui...",
      },
      agent_flow: {
        success_title: "Successo!",
        success_description:
          "Il tuo flusso di lavoro è stato pubblicato nella Community Hub!",
        success_thank_you: "Grazie per aver condiviso con la comunità!",
        view_on_hub: "Visualizza su Community Hub",
        modal_title:
          "Publish Agent Flow\n\nPubblica il flusso di lavoro per gli agenti.",
        name_label: "Nome",
        name_description:
          "Questo è il nome visualizzato per il tuo flusso di lavoro.",
        name_placeholder: "Il mio agente, Flow",
        description_label: "Descrizione",
        description_description:
          "Questa è la descrizione del flusso di lavoro del tuo agente. Utilizzala per descrivere lo scopo del tuo flusso di lavoro.",
        tags_label: "Etichette",
        tags_description:
          "Le etichette vengono utilizzate per identificare il flusso di lavoro del tuo agente, facilitando la ricerca. È possibile aggiungere più etichette. Massimo 5 etichette. Massimo 20 caratteri per etichetta.",
        tags_placeholder: "Inserisci il testo e premi Invio per aggiungere tag",
        visibility_label: "Visibilità",
        submitting: "Pubblicazione...",
        submit: "Pubblica su Community Hub",
        privacy_note:
          "I flussi vengono sempre caricati in forma privata per proteggere eventuali dati sensibili. È possibile modificare la visibilità nel Centro Comunitario dopo la pubblicazione. Si prega di verificare che il flusso non contenga informazioni sensibili o private prima di pubblicarlo.",
      },
      generic: {
        unauthenticated: {
          title: "Richiesta di autenticazione",
          description:
            "È necessario autenticarsi tramite il Community Hub di AnythingLLM prima di pubblicare contenuti.",
          button: "Connettiti al centro comunitario",
        },
      },
      slash_command: {
        success_title: "Successo!",
        success_description:
          "Il tuo comando Slash è stato pubblicato nel Community Hub!",
        success_thank_you: "Grazie per aver condiviso con la comunità!",
        view_on_hub: "Visualizza su Community Hub",
        modal_title: "Pubblica il comando Slash",
        name_label: "Nome",
        name_description:
          "Questo è il nome visualizzato per il tuo comando slash.",
        name_placeholder: "Il mio comando Slash",
        description_label: "Descrizione",
        description_description:
          "Questa è la descrizione del tuo comando slash. Utilizzala per descrivere lo scopo del tuo comando slash.",
        tags_label: "Etichette",
        tags_description:
          "Le etichette vengono utilizzate per identificare il tuo comando slash, facilitando la ricerca. È possibile aggiungere più etichette. Massimo 5 etichette. Massimo 20 caratteri per etichetta.",
        tags_placeholder: "Inserisci il testo e premi Invio per aggiungere tag",
        visibility_label: "Visibilità",
        public_description: "I comandi slash pubblici sono visibili a tutti.",
        private_description: "I comandi privati sono visibili solo a te.",
        publish_button: "Pubblica su Community Hub",
        submitting: "Pubblicazione...",
        prompt_label:
          "Scrivi un breve testo che descriva le caratteristiche principali di un'azienda che opera nel settore dell'energia rinnovabile.\n\nScrivi un breve testo che descriva le caratteristiche principali di un'azienda che opera nel settore dell'energia rinnovabile.\n\nUn'azienda operante nel settore dell'energia rinnovabile si distingue per diversi aspetti chiave. Innanzitutto, si concentra sullo sviluppo e l'implementazione di soluzioni innovative per la produzione di energia da fonti rinnovabili, come l'energia solare, eolica, idroelettrica e geotermica. In secondo luogo, l'azienda è impegnata nella ricerca e nello sviluppo di nuove tecnologie per migliorare l'efficienza e l'affidabilità di questi sistemi. Inoltre, pone grande attenzione alla sostenibilità ambientale, cercando di ridurre al minimo l'impatto ambientale delle proprie attività. Infine, l'azienda opera nel rispetto delle normative e degli standard di sicurezza, garantendo la sicurezza e la qualità dei propri prodotti e servizi.\n\nUn'azienda operante nel settore dell'energia rinnovabile si distingue per diversi aspetti chiave. Innanzitutto, si concentra sullo sviluppo e l'implementazione di soluzioni innovative per la produzione di energia da fonti rinnovabili, come l'energia solare, eolica, idroelettrica e geotermica. In secondo luogo, l'azienda è impegnata nella ricerca e nello sviluppo di nuove tecnologie per migliorare l'efficienza e l'affidabilità di questi sistemi. Inoltre, pone grande attenzione alla sostenibilità ambientale, cercando di ridurre al minimo l'impatto ambientale delle proprie attività. Infine, l'azienda opera nel rispetto delle normative e degli standard di sicurezza, garantendo la sicurezza e la qualità dei propri prodotti e servizi.",
        prompt_description:
          "Questo è il comando che verrà utilizzato quando il comando con la barra verrà attivato.",
        prompt_placeholder: "Inserisci la tua richiesta qui...",
      },
    },
  },
  security: {
    title: "Sicurezza",
    multiuser: {
      title: "Modalità multi-utente",
      description:
        "Imposta la tua istanza per supportare il tuo team attivando la modalità multi-utente.",
      enable: {
        "is-enable": "La modalità multi-utente è abilitata",
        enable: "Abilita la modalità multi-utente",
        description:
          "Per impostazione predefinita, sarai l'unico amministratore. Come amministratore dovrai creare account per tutti i nuovi utenti o amministratori. Non perdere la tua password poiché solo un utente amministratore può reimpostare le password.",
        username: "Nome utente account amministratore",
        password: "Password account amministratore",
      },
    },
    password: {
      title: "Protezione password",
      description:
        "Proteggi la tua istanza AnythingLLM con una password. Se la dimentichi, non esiste un metodo di recupero, quindi assicurati di salvare questa password.",
      "password-label": "Password istanza",
    },
  },
  home: {
    welcome: "Benvenuto",
    chooseWorkspace: "Scegli uno spazio di lavoro per iniziare a chattare!",
    notAssigned:
      "Non sei assegnato a nessuno spazio di lavoro.\nContatta il tuo amministratore per richiedere l'accesso a uno spazio di lavoro.",
    goToWorkspace: 'Vai allo spazio di lavoro "{{workspace}}"',
  },
  telegram: {
    title: "Bot per Telegram",
    description:
      "Collega la tua istanza di AnythingLLM a Telegram in modo da poter chattare con i tuoi spazi di lavoro da qualsiasi dispositivo.",
    setup: {
      step1: {
        title: "Passo 1: Crea il tuo bot Telegram",
        description:
          "Apri il bot @BotFather su Telegram, invia `/newbot` a @BotFather, segui le istruzioni e copia il token API.",
        "open-botfather": "Avvia BotFather",
        "instruction-1": "1. Apri il link o scansiona il codice QR",
        "instruction-2":
          "2. Invia <code>/newbot</code> a <code>@BotFather</code>",
        "instruction-3": "3. Scegli un nome e un nome utente per il tuo bot.",
        "instruction-4": "4. Copiare il token API che riceverete",
      },
      step2: {
        title: "Passo 2: Collegare il tuo bot",
        description:
          "Incolla il token API che hai ricevuto da @BotFather e seleziona uno spazio di lavoro predefinito per il tuo bot, in modo che possa comunicare.",
        "bot-token": "Token Bot",
        connecting: "Connessione...",
        "connect-bot": "Bot di connessione",
      },
      security: {
        title: "Impostazioni di sicurezza consigliate",
        description:
          "Per una maggiore sicurezza, configurare queste impostazioni tramite @BotFather.",
        "disable-groups": "— Impedire l'aggiunta di bot ai gruppi",
        "disable-inline": "— Impedire l'uso di bot nelle ricerche inline",
        "obscure-username":
          "Utilizza un nome utente per il bot che non sia ovvio, per ridurre la sua visibilità.",
      },
      "toast-enter-token": "Si prega di inserire un token per il bot.",
      "toast-connect-failed":
        "Impossibile stabilire la connessione con il bot.",
    },
    connected: {
      status: "Collegato",
      "status-disconnected":
        "Non connesso – il token potrebbe essere scaduto o non valido",
      "placeholder-token": "Incolla il nuovo token del bot...",
      reconnect: "Riconnettersi",
      workspace: "Spazio di lavoro",
      "bot-link": "Link al bot",
      "voice-response": "Risposta vocale",
      disconnecting: "Disconnessione...",
      disconnect: "Disconnetti",
      "voice-text-only": "Solo testo",
      "voice-mirror":
        "Specchio (risposta vocale quando l'utente invia un messaggio vocale)",
      "voice-always":
        "Invia sempre un messaggio vocale (registra un audio con ogni risposta).",
      "toast-disconnect-failed": "Impossibile disconnettere il bot.",
      "toast-reconnect-failed":
        "Impossibile ristabilire la connessione con il bot.",
      "toast-voice-failed": "Impossibile aggiornare la modalità vocale.",
      "toast-approve-failed": "Impossibile approvare l'utente.",
      "toast-deny-failed": "Impossibile negare l'accesso all'utente.",
      "toast-revoke-failed": "Impossibile revocare l'accesso dell'utente.",
    },
    users: {
      "pending-description":
        "Utenti in attesa di verifica. Confrontare il codice di abbinamento visualizzato qui con quello visualizzato nella loro chat di Telegram.",
      unknown: "Sconosciuto",
    },
  },
  scheduledJobs: {
    title: "Lavori pianificati",
    enableNotifications:
      "Abilitare le notifiche del browser per i risultati delle ricerche di lavoro",
    description:
      "Definisci attività di intelligenza artificiale ricorrenti che vengono eseguite su un programma prestabilito. Ogni attività esegue un prompt con strumenti opzionali e salva il risultato per la revisione.",
    newJob: "Nuovo lavoro",
    loading: "Caricamento...",
    emptyTitle: "Al momento non ci sono attività pianificate.",
    emptySubtitle: "Crea uno per iniziare.",
    table: {
      name: "Nome",
      schedule: "Programma",
      status: "Stato",
      lastRun: "Ultima corsa",
      nextRun: "Prossima corsa",
      actions: "Azioni",
    },
    confirmDelete:
      "È sicuro che desideri eliminare questa attività programmata?",
    toast: {
      deleted: "Lavoro eliminato",
      triggered: "L'attività è stata avviata correttamente.",
      triggerFailed: "Non è stato possibile avviare il lavoro.",
      triggerSkipped: "Sono già in corso i lavori per questo progetto.",
      killed: "L'attività è stata interrotta con successo.",
      killFailed: "Non è stato possibile interrompere l'attività lavorativa.",
    },
    row: {
      neverRun: "Non correre mai",
      viewRuns: "Orari",
      runNow: "Inizia ora",
      enable: "Abilitare",
      disable: "Disattivare",
      edit: "Modifica",
      delete: "Elimina",
    },
    modal: {
      titleEdit: "Modifica attività programmata",
      titleNew: "Nuovo lavoro programmato",
      nameLabel: "Nome",
      namePlaceholder: 'ad esempio, "Rassegna giornalistica quotidiana"',
      promptLabel: "Suggerimento",
      promptPlaceholder:
        "L'istruzione per eseguire l'operazione ad ogni esecuzione...",
      scheduleLabel: "Programma",
      modeBuilder: "Costruttore",
      modeCustom: "Personalizzato",
      cronPlaceholder: "Espressione della cron (ad esempio, 0 9 * * *)",
      currentSchedule: "Orario attuale:",
      toolsLabel: "Strumenti (opzionali)",
      toolsDescription:
        "Seleziona quali strumenti di automazione possono essere utilizzati per questo lavoro. Se nessuno strumento è selezionato, il lavoro verrà eseguito senza l'utilizzo di alcun strumento.",
      toolsSearch: "Ricerca",
      toolsNoResults: "Non sono state trovate corrispondenze.",
      required: "Necessario",
      requiredFieldsBanner:
        "Si prega di compilare tutti i campi obbligatori per creare l'annuncio di lavoro.",
      cancel: "Annulla",
      saving: "Risparmio...",
      updateJob: "Aggiorna l'annuncio di lavoro",
      createJob: "Creare un'offerta di lavoro",
      jobUpdated: "Posizione aggiornata",
      jobCreated: "Posizione creata",
    },
    builder: {
      fallbackWarning:
        'Questa espressione non può essere modificata visivamente. Seleziona "Personalizzato" per mantenerla, oppure modifica qualsiasi elemento sottostante per sovrascriverla.',
      run: "Correre",
      frequency: {
        minute: "ogni minuto",
        hour: "a ore",
        day: "quotidiano",
        week: "settimanale",
        month: "mensile",
      },
      every: "Ogni",
      minuteOne: "1 minuto",
      minuteOther: "{{count}} minuti",
      atMinute: "A ogni minuto",
      pastEveryHour: "ogni ora",
      at: "A",
      on: "Su",
      onDay: "In un giorno",
      ofEveryMonth: "di ogni mese",
      weekdays: {
        sun: "Sole",
        mon: "Mon",
        tue: "Domenica",
        wed: "Mercoledì",
        thu: "Giovedì",
        fri: "Venerdì",
        sat: "Sabato",
      },
    },
    runHistory: {
      back: "Ritorna alle offerte di lavoro",
      title: "Cronologia: {{name}}",
      schedule: "Programma:",
      emptyTitle:
        "Al momento, non ci sono stati risultati positivi per questa posizione.",
      emptySubtitle: "Avvia l'operazione e visualizza i risultati.",
      runNow: "Inizia subito",
      table: {
        status: "Stato",
        started: "Iniziato",
        duration: "Durata",
        error: "Errore",
      },
      stopJob: "Interrompere l'attività lavorativa",
    },
    runDetail: {
      loading: "Caricamento dei dettagli dell'esecuzione...",
      notFound: "Comando non trovato.",
      back: "Indietro",
      unknownJob: "Posizione non specificata",
      runHeading: "{{name}} — Esecuzione #{{id}}",
      duration: "Durata: {{value}}",
      creating: "Creazione...",
      threadFailed: "Impossibile creare il thread.",
      sections: {
        prompt: "Richiesta",
        error: "Errore",
        thinking: "Pensieri ({{count}})",
        toolCalls: "Chiamate a strumenti ({{count}})",
        files: "File ({{count}})",
        response: "Risposta",
        metrics: "Metriche",
      },
      metrics: {
        promptTokens: "Parole chiave:",
        completionTokens: "Token di completamento:",
      },
      stopJob: "Interruzione del lavoro",
      killing: "Fermare...",
      continueInThread: "Continua la conversazione",
    },
    toolCall: {
      arguments: "Argomentazioni:",
      showResult: "Mostra risultato",
      hideResult: "Nascondi risultato",
    },
    file: {
      unknown: "File sconosciuto",
      download: "Scarica",
      downloadFailed: "Impossibile scaricare il file.",
      types: {
        powerpoint: "PowerPoint",
        pdf: "Documento in formato PDF",
        word: "Documento Word",
        spreadsheet: "Foglio di calcolo",
        generic: "File",
      },
    },
    status: {
      completed: "Completato",
      failed: "Fallito",
      timed_out: "Tempo scaduto",
      running: "Corsa",
      queued: "In attesa",
    },
  },
  "model-router": {
    title: "Router di modello",
    description:
      "I router di modelli consentono di definire regole per instradare automaticamente i messaggi di chat a diversi fornitori e modelli di modelli di linguaggio, in base a determinate condizioni.",
    table: {
      name: "Nome",
      fallback: "Opzione di ripristino",
      rules: "Regole",
      workspaces: "Spazi di lavoro",
    },
    "no-routers": "Al momento non sono disponibili router di questo tipo.",
    "empty-description":
      "Al momento non ci sono router configurati. Creare uno per iniziare.",
    "new-router-button": "Nuovo router",
    "delete-confirm":
      'È sicuro che desideri eliminare il router "{{name}}"?\nQuesto cancellerà tutte le sue regole e disconnetterà qualsiasi spazio di lavoro che lo utilizza.\n\nQuesta operazione è irreversibile.',
    "toast-deleted": "Router eliminato",
    "toast-delete-failed": "Impossibile eliminare il router: {{error}}",
    "new-router": {
      title: "Creare un nuovo router",
      name: "Nome",
      "name-placeholder": "ad esempio, Ottimizzatore dei costi",
      description: "Descrizione",
      "description-placeholder": "Descrizione opzionale",
      "fallback-label": "Fornitore principale e modello",
      "fallback-description":
        "Utilizzato quando non viene trovata alcuna regola di routing. Viene utilizzato anche per valutare le regole classificate dai modelli di linguaggio.",
      "cooldown-label": "Tempo di raffreddamento della cache (secondi)",
      "cooldown-help":
        "Per quanto tempo una decisione di routing viene memorizzata prima di essere rivalutata. Impostare a 0 per disabilitare la memorizzazione.",
      "name-required": "È necessario fornire il nome.",
      "fallback-required":
        "È necessario specificare il fornitore principale e il modello.",
      cancel: "Annulla",
      create: "Creare un router",
    },
    "edit-router": {
      "back-to-routers": "Ritorna ai router di esempio",
      title: "Modifica Router: {{name}}",
      save: "Salva modifiche",
      "toast-update-failed": "Impossibile aggiornare il router.",
    },
    rules: {
      title: "Regole di routing",
      "title-with-name": "Regole del router: {{name}}",
      description:
        "Definisci le regole che determinano quando e come i messaggi di chat vengono inviati a specifici fornitori e modelli.",
      "add-rule": "Aggiungi regola",
      "delete-confirm": 'Eliminare la regola "{{title}}"?',
      "toast-delete-failed": "Impossibile eliminare la regola.",
      "toast-reorder-failed": "Mancato rispetto delle regole di riordino",
      "no-rules": "Al momento non ci sono regole.",
      "empty-description":
        "Aggiungi una regola per indirizzare automaticamente i messaggi di chat a fornitori e modelli specifici.",
      "new-rule-button": "Nuova regola",
      "calculated-section-label":
        "Regole calcolate – valutate in ordine di priorità",
      "llm-section-label":
        "Regole LLM — valutate in blocco se nessuna regola calcolata corrisponde",
      "llm-rule-body":
        'Eseguire l\'operazione <desc>"{{description}}"</desc> e quindi indirizzare il risultato a <route>{{route}}</route>',
      "calculated-no-conditions":
        "Senza condizioni – percorso verso <route>{{route}}</route>",
      "calculated-single-condition":
        'Se <prop>{{property}}</prop> {{comparator}} <val>"{{value}}"</val> allora, procedere verso <route>{{route}}</route>',
      "calculated-multi-condition":
        "Se la condizione {{quantifier}} in <cond>{{conditions}}</cond> è vera, allora procedere verso <route>{{route}}</route>",
      "comparator-contains": "contiene",
      "comparator-matches": "partite",
      "comparator-between": "tra",
      "badge-llm": "Modello linguistico di grandi dimensioni",
      "badge-calculated": "Calcolato",
      "aria-drag-to-reorder": "Trascina per riordinare",
      "aria-edit-rule": "Regola da modificare",
      "aria-delete-rule": "Elimina regola",
      "quantifier-any": "QUALSIASI",
      "quantifier-all": "TUTTO",
    },
    "rule-form": {
      "title-label": "Titolo",
      "rule-type": "Tipo di regola",
      "property-label": "Immobile",
      "property-select": "Seleziona",
      "comparator-label": "Comparatore",
      "comparator-select": "Seleziona",
      "value-label": "Valore",
      "add-condition": "Aggiungi condizione",
      "remove-condition": "Eliminare la condizione",
      "conditions-incomplete":
        "La condizione {{index}} è incompleta: è necessario specificare la proprietà, il comparatore e il valore.",
      "match-description-label": "Descrizione della partita",
      "match-description-placeholder":
        "ad esempio, l'utente sta richiedendo informazioni su questioni legali, contratti o conformità.",
      "match-description-help":
        "Descrivi la situazione in cui desideri che questa regola si applichi. Questo viene valutato dal tuo modello linguistico per determinare se dovrebbe essere utilizzata.",
      "route-to-label": "Percorso verso il fornitore e modello",
      "route-to-description":
        "Quando questa regola corrisponde, utilizzare questo fornitore/modello.",
      cancel: "Annulla",
      saving: "Risparmio...",
      "update-rule": "Regola di aggiornamento",
      "create-rule": "Creare regola",
      "title-required": "È necessario specificare un titolo.",
      "toast-save-failed": "Impossibile salvare la regola.",
      "type-calculated-label": "Calcolato",
      "type-calculated-description":
        "Corrispondenza basata su proprietà del messaggio, come il contenuto, il numero di token o l'ora del giorno.",
      "type-llm-label": "Classificato secondo LLM",
      "type-llm-description":
        "Utilizza un modello di linguaggio (LLM) per classificare il messaggio in base a una descrizione che fornisci.",
      "prop-prompt-content": "Contenuto richiesto",
      "prop-token-count": "Numero di token nella conversazione",
      "prop-message-count": "Numero di messaggi nella conversazione",
      "prop-current-hour": "Ora corrente (da 0 a 23)",
      "prop-has-image": "Ha allegato un'immagine",
      "cmp-contains": "contiene",
      "cmp-matches-regex": "corrispondenze (espressioni regolari)",
      "cmp-equals": "è uguale a",
      "cmp-not-equals": "non uguale a",
      "cmp-greater-than": "superiore a",
      "cmp-greater-than-or-equal": "maggiore o uguale a",
      "cmp-less-than": "inferiore a",
      "cmp-less-than-or-equal": "minore o uguale a",
      "cmp-between": "tra (inclusi)",
      "placeholder-between-hour": "ad esempio, dalle 9:17 alle 17:00",
      "placeholder-between-numeric": "ad esempio, 10,50",
      "placeholder-hour": "ad esempio, 18 (0-23)",
      "placeholder-message-count": "ad esempio, 10",
      "placeholder-numeric": "ad esempio, 4000",
      "placeholder-contains": "ad esempio, codice, Python, Rust",
      "placeholder-matches": "ad esempio, `/\\bpython\\b/i`",
      "placeholder-default": "ad esempio, codice",
      "help-contains":
        "Elenco separato da virgole — corrisponde se la richiesta contiene uno qualsiasi dei valori (senza distinzione tra maiuscole e minuscole).",
      "help-matches":
        "Modello di espressione regolare. Utilizzare `/pattern/flags` per specificare la sensibilità alle maiuscole (il valore predefinito è l'assenza di sensibilità alle maiuscole).",
      "bool-true": "Vero",
      "bool-false": "Falso",
    },
    "provider-picker": {
      "select-provider": "Seleziona il fornitore",
      "setup-required": "(richiesto l'installazione)",
      "loading-models": "Caricamento dei modelli...",
      "select-model": "Seleziona il modello",
      "enter-model": "Inserisci il nome del modello",
      "select-provider-first": "Scegliere prima un fornitore.",
      "configure-to-continue": "Configura {{name}} per continuare",
      "configure-provider": "Configurare {{name}}",
      "setup-credentials":
        "Inserire le credenziali necessarie per utilizzare {{name}} come destinazione di routing.",
      cancel: "Annulla",
      "save-settings": "Salva le impostazioni",
      "toast-save-failed": "Impossibile salvare le impostazioni: {{error}}",
    },
    "router-selection": {
      "loading-routers": "Caricamento di router personalizzati...",
      "no-routers-prefix-settings":
        "Al momento, nessun router è stato configurato.",
      "no-routers-prefix-workspace": "Nessun router configurato.",
      "no-routers-link":
        "Creare una regola nel menu delle impostazioni del router.",
      "model-router-label": "Router di esempio",
      "select-router": "Seleziona un router",
      "select-description":
        "Seleziona il router da utilizzare per questo ambiente di lavoro.",
      "no-routers-chat":
        "Nessun router configurato. Creare uno nella sezione Impostazioni > Fornitori di AI > Router del modello.",
      "rule-count": "({{count}} regole)",
    },
    metrics: {
      "model-router-default": "Router di esempio",
    },
    chat: {
      "select-router-error": "Seleziona un router",
      "invalid-model": "Selezione del modello non valida",
      "routed-to": "Inviato a <route>{{model}}</route>",
      "routed-to-rule":
        "Instradato tramite <route>{{model}}</route> seguendo il percorso <rule>{{ruleTitle}}</rule>",
    },
  },
  imageGeneration: {
    title: "Preferenze per la generazione di immagini",
    description:
      "Configura il fornitore utilizzato per generare le immagini tramite il comando `/img`.",
    provider: "Fornitore di servizi di generazione di immagini",
    card: {
      "failed-to-load": "Immagine non caricata",
      "alt-text": "Immagine generata",
      edit: "Modifica",
      download: "Scarica",
    },
    pending: {
      heading: "Creazione dell'immagine...",
      description:
        "Questo potrebbe richiedere un po' di tempo. Apparirà qui non appena sarà disponibile.",
      aborted: "La generazione dell'immagine è stata interrotta.",
    },
  },
  roles: {
    title: "Ruoli",
    description:
      "Ogni utente ha un ruolo. I ruoli integrati non possono essere modificati. Un ruolo personalizzato può chattare nelle aree di lavoro a cui vengono aggiunti i suoi utenti, oltre ai permessi che scegli. Solo gli amministratori possono gestire i ruoli. Eliminando un ruolo personalizzato, i suoi utenti tornano al ruolo Standard.",
    "new-role": "Nuovo ruolo",
    table: {
      role: "Ruolo",
      permissions: "Permessi",
      users: "Utenti",
    },
    "built-in": "Integrato",
    "chat-only": "Solo chat.",
    edit: "Modifica",
    delete: "Elimina",
    "delete-confirm": "Sei sicuro di voler eliminare il ruolo {{role}}?",
    "delete-users-note":
      "Utenti con questo ruolo: {{count}}. Diventeranno utenti Standard.",
    "delete-irreversible": "Questa azione è irreversibile.",
    deleted: "Ruolo eliminato.",
    builtin: {
      admin: {
        label: "Amministratore",
        summary: "Può vedere e fare tutto nel sistema.",
      },
      manager: {
        label: "Gestore",
        summary:
          "Ha tutti i permessi su aree di lavoro e utenti. Non può modificare le connessioni LLM, vectorDB, embedding o altre connessioni.",
      },
      default: {
        label: "Standard",
        summary:
          "Può solo inviare chat, con allegati, nelle aree di lavoro a cui viene aggiunto.",
      },
    },
    modal: {
      "create-title": "Crea un ruolo",
      "edit-title": "Modifica il ruolo {{role}}",
      name: "Nome del ruolo",
      "name-placeholder": "Caricatore di documenti",
      permissions: "Permessi",
      "permissions-hint":
        "Gli utenti con questo ruolo possono sempre chattare nelle aree di lavoro a cui vengono aggiunti. Scegli cos'altro possono fare.",
      error: "Errore: {{error}}",
      cancel: "Annulla",
      save: "Salva ruolo",
      create: "Crea ruolo",
    },
    hint: {
      title: "Permessi",
      chat: "Può inviare chat nelle aree di lavoro a cui viene aggiunto.",
      "no-providers":
        "Non può modificare le connessioni LLM, vectorDB, embedding o altre connessioni.",
    },
    groups: {
      workspace: {
        title: "Aree di lavoro e utenti",
        description:
          "Un gestore ha tutti questi permessi. Un utente Standard allega solo file alle chat.",
      },
      system: {
        title: "Amministrazione del sistema",
        description:
          "Per impostazione predefinita, solo gli amministratori hanno questi permessi. Assegnali con cura.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Accedi a tutte le aree di lavoro",
        description:
          "Apri ogni area di lavoro senza esserne membro. Senza questo permesso, il ruolo raggiunge solo le aree di lavoro di cui l'utente è membro, e gli altri permessi sulle aree di lavoro valgono solo lì.",
      },
      workspacesCreate: {
        title: "Crea aree di lavoro",
        description:
          "Crea nuove aree di lavoro. Chi le crea ne diventa membro.",
      },
      workspacesManage: {
        title: "Gestisci le impostazioni delle aree di lavoro",
        description:
          "Modifica le impostazioni e il prompt di un'area di lavoro, reimposta il suo database vettoriale o eliminala.",
      },
      workspacesMembers: {
        title: "Gestisci i membri delle aree di lavoro",
        description: "Scegli quali utenti appartengono a un'area di lavoro.",
      },
      documentsAttach: {
        title: "Allega file alle chat",
        description:
          "Allega file e immagini a una chat. Vengono letti solo per quella chat e non vengono aggiunti ai documenti dell'area di lavoro. Gli utenti Standard hanno questo permesso.",
      },
      documentsManage: {
        title: "Gestisci i documenti dell'area di lavoro",
        description:
          "Carica e incorpora documenti nella base di conoscenza di un'area di lavoro, rimuovili e usa i connettori dati. La libreria dei documenti è condivisa, quindi questo ruolo vede ogni documento caricato sull'istanza.",
      },
      usersManage: {
        title: "Gestisci utenti",
        description:
          "Crea, modifica, sospendi ed elimina utenti. Possono assegnare solo ruoli che non hanno più permessi dei propri, e non possono mai intervenire su un amministratore.",
      },
      invitesManage: {
        title: "Gestisci inviti",
        description: "Crea e disattiva link di invito.",
      },
      chatsViewAll: {
        title: "Visualizza tutte le chat",
        description: "Visualizza, esporta ed elimina le chat di ogni utente.",
      },
      customizationManage: {
        title: "Personalizza l'istanza",
        description:
          "Modifica il nome, il logo, i link del footer e le altre impostazioni grafiche dell'istanza.",
      },
      browserExtensionManage: {
        title: "Usa l'estensione del browser",
        description: "Crea e usa chiavi API dell'estensione del browser.",
      },
      localModelsManage: {
        title: "Gestisci i modelli integrati",
        description:
          "Scarica e rimuovi i modelli per il motore LLM integrato, dove è abilitato.",
      },
      aiProvidersManage: {
        title: "Gestisci i provider AI",
        description:
          "Modifica le impostazioni di LLM, database vettoriale, embedder, suddivisione del testo, generazione di immagini, voce e trascrizione, e i router dei modelli.",
        warning:
          "Questo decide dove vengono inviate tutte le chat e i documenti dell'istanza, ed espone le impostazioni dei provider.",
      },
      defaultSystemPromptManage: {
        title: "Gestisci il prompt di sistema predefinito",
        description:
          "Modifica il prompt di sistema con cui partono le nuove aree di lavoro.",
      },
      promptVariablesManage: {
        title: "Gestisci le variabili del prompt di sistema",
        description:
          "Crea, modifica ed elimina le variabili del prompt di sistema.",
      },
      agentSkillsManage: {
        title: "Gestisci le abilità dell'agente",
        description:
          "Attiva e disattiva le abilità dell'agente per l'istanza e configurale, e gestisci i flussi degli agenti, i server MCP e le abilità importate.",
        warning:
          "I server MCP e le abilità importate eseguono codice sul server, quindi è quasi come avere accesso amministratore.",
      },
      communityHubManage: {
        title: "Usa il Community Hub",
        description:
          "Collega l'istanza al Community Hub e importa o pubblica elementi.",
        warning: "Le abilità dell'agente importate eseguono codice sul server.",
      },
      embedsManage: {
        title: "Gestisci le chat incorporate",
        description:
          "Crea, modifica ed elimina i widget di chat incorporate per qualsiasi area di lavoro, e visualizza ed esporta le loro chat.",
      },
      eventLogsManage: {
        title: "Visualizza i log degli eventi",
        description: "Visualizza e cancella i log degli eventi dell'istanza.",
      },
      apiKeysManage: {
        title: "Gestisci le chiavi API Sviluppatore",
        description: "Crea ed elimina le chiavi API Sviluppatore.",
        warning:
          "Una chiave API Sviluppatore può fare tutto ciò che può fare un amministratore, inclusa la creazione di amministratori.",
      },
      mobileManage: {
        title: "Gestisci AnythingLLM Mobile",
        description:
          "Associa e rimuovi i dispositivi AnythingLLM Mobile. Un dispositivo associato agisce come l'utente che lo ha associato.",
      },
    },
  },
  retention: {
    title: "Criterio di conservazione",
    description:
      "Scegli per quanto tempo conservare la cronologia delle chat e i log degli eventi. Una volta al giorno, tutto ciò che supera la scadenza viene rimosso definitivamente. Non viene rimosso nulla finché non attivi una sezione.",
    "load-failed": "Impossibile caricare il criterio di conservazione.",
    saved: "Criterio di conservazione salvato.",
    "save-failed":
      "Impossibile salvare il criterio di conservazione: {{error}}",
    expiry: {
      label: "Scadenza",
      invalid:
        "La scadenza deve essere un numero intero, da 1 giorno a 100 anni.",
      units: {
        days: "Giorni",
        weeks: "Settimane",
        months: "Mesi",
        years: "Anni",
      },
      days_one: "{{count}} giorno",
      days_other: "{{count}} giorni",
    },
    chats: {
      title: "Cronologia delle chat",
      description:
        "Si applica a tutte le chat delle aree di lavoro, inclusi i thread, le chat delle sessioni API, le chat cancellate o eliminate da un utente e le chat del widget incorporato.",
      enable: "Rimuovi le chat vecchie",
      "expiry-hint": "Le chat più vecchie di questa scadenza vengono rimosse.",
      mode: {
        label: "Comportamento di conservazione",
        truncate: "Svuota (consigliato)",
        "truncate-hint":
          "Cancella il prompt, la risposta, le fonti e gli allegati. La chat resta come record vuoto, così utilizzo e metriche continuano a tornare.",
        delete: "Elimina",
        "delete-hint":
          "Elimina l'intero record della chat, incluse le chat svuotate in precedenza.",
      },
      "memories-note":
        "I ricordi salvati dalle chat non vengono rimossi. Ogni utente gestisce i propri ricordi.",
    },
    "event-logs": {
      title: "Log degli eventi",
      description:
        "I log degli eventi registrano azioni come accessi, caricamenti di documenti e modifiche alle impostazioni.",
      enable: "Rimuovi i log degli eventi vecchi",
      "expiry-hint":
        "I log degli eventi più vecchi di questa scadenza vengono eliminati.",
    },
    confirm: {
      title: "Salvare il criterio di conservazione?",
      "chats-truncate":
        "Le chat più vecchie di {{expiry}} verranno svuotate alla prossima esecuzione.",
      "chats-delete":
        "Le chat più vecchie di {{expiry}} verranno eliminate alla prossima esecuzione.",
      "event-logs":
        "I log degli eventi più vecchi di {{expiry}} verranno eliminati alla prossima esecuzione.",
      irreversible: "Questa operazione non può essere annullata.",
      counting: "Conteggio di ciò che la prossima esecuzione rimuoverebbe...",
      "count-failed":
        "Impossibile contare ciò che la prossima esecuzione rimuoverebbe.",
      "affected-chats_one":
        "La prossima esecuzione rimuoverebbe {{count}} chat.",
      "affected-chats_other":
        "La prossima esecuzione rimuoverebbe {{count}} chat.",
      "affected-event-logs_one":
        "La prossima esecuzione rimuoverebbe {{count}} log degli eventi.",
      "affected-event-logs_other":
        "La prossima esecuzione rimuoverebbe {{count}} log degli eventi.",
      cancel: "Annulla",
      confirm: "Salva criterio",
    },
  },
};

export default TRANSLATIONS;
