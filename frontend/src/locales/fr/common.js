// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    survey: {
      email: "Adresse e-mail",
      useCase: "Pour quel usage utiliserez-vous AnythingLLM ?",
      useCaseWork: "Pour le travail",
      useCasePersonal: "Pour un usage personnel",
      useCaseOther: "Autre",
      comment: "Comment avez-vous découvert AnythingLLM ?",
      commentPlaceholder: "Recherche, recommandation, Twitter, YouTube, etc.",
      skip: "Ignorer l'enquête",
      thankYou: "Merci pour votre retour !",
      title: "Bienvenue",
      description:
        "Aidez-nous à améliorer AnythingLLM en répondant à quelques questions.",
    },
    home: {
      getStarted: "Commencer",
      welcome: "Bienvenue",
    },
    llm: {
      title: "Préférence LLM",
      description:
        "AnythingLLM peut fonctionner avec de nombreux fournisseurs LLM. Ce sera le service qui traitera vos discussions.",
    },
    userSetup: {
      title: "Configuration utilisateur",
      description: "Configurez votre accès utilisateur.",
      howManyUsers: "Combien de personnes utiliseront cette instance ?",
      justMe: "Juste moi",
      myTeam: "Mon équipe",
      instancePassword: "Mot de passe de l'instance",
      setPassword: "Définir un mot de passe",
      passwordReq: "Le mot de passe doit contenir au moins 8 caractères.",
      passwordWarn:
        "Conservez ce mot de passe, il n'y a pas de récupération possible.",
      adminUsername: "Nom d'utilisateur administrateur",
      adminPassword: "Mot de passe administrateur",
      adminPasswordReq: "Le mot de passe doit contenir au moins 8 caractères.",
      teamHint:
        "Vous pourrez ajouter d'autres utilisateurs après la configuration initiale.",
    },
    data: {
      title: "Gestion des données",
      description:
        "Configurez comment AnythingLLM stocke et traite vos données.",
      settingsHint:
        "Ces paramètres peuvent être modifiés ultérieurement dans les paramètres.",
    },
  },
  common: {
    "workspaces-name": "Nom des espaces de travail",
    selection: "Sélection du modèle",
    saving: "Enregistrement...",
    saved: "Enregistré",
    save: "Enregistrer les modifications",
    previous: "Page précédente",
    next: "Page suivante",
    optional: "Optionnel",
    yes: "Oui",
    no: "Non",
    search: "Rechercher",
    username_requirements:
      "Le nom d'utilisateur doit comporter entre 2 et 64 caractères, commencer par une lettre minuscule et ne contenir que des lettres minuscules, des chiffres, des tirets bas, des tirets et des points.",
    on: "Sur",
    none: "Aucun",
    stopped: "Arrêté",
    loading: "Chargement",
    refresh: "Rafraîchir",
    noResults: "Aucun résultat trouvé",
  },
  settings: {
    title: "Paramètres de l'instance",
    invites: "Invitation",
    users: "Utilisateurs",
    workspaces: "Espaces de travail",
    "workspace-chats": "Chat de l'espace de travail",
    customization: "Apparence",
    "api-keys": "Clés API",
    llm: "Préférence LLM",
    transcription: "Modèle de transcription",
    embedder: "Préférences d'intégration",
    "text-splitting": "Diviseur de texte et découpage",
    "voice-speech": "Voix et Parole",
    "vector-database": "Base de données vectorielle",
    embeds: "Widgets de chat intégrés",
    security: "Sécurité",
    "event-logs": "Journaux d'événements",
    privacy: "Confidentialité et données",
    "ai-providers": "Fournisseurs d'IA",
    "agent-skills": "Compétences de l'agent",
    admin: "Admin",
    tools: "Outils",
    "experimental-features": "Fonctionnalités Expérimentales",
    contact: "Contacter le Support",
    "browser-extension": "Extension de navigateur",
    "system-prompt-variables": "Variables de prompt système",
    interface: "Interface",
    branding: "Personnalisation",
    chat: "Chat",
    "mobile-app": "AnythingLLM Mobile",
    "community-hub": {
      title: "Centre communautaire",
      trending: "Découvrez les tendances",
      "your-account": "Votre compte",
      "import-item": "Importer",
    },
    channels: "Canaux",
    "available-channels": {
      telegram: "Telegram",
    },
    "scheduled-jobs": "Tâches planifiées",
    "model-router": "Routeur modèle",
    "image-generation": "Génération d'images",
    roles: "Rôles",
    "retention-policy": "Politique de rétention",
  },
  login: {
    "multi-user": {
      welcome: "Bienvenue",
      "placeholder-username": "Nom d'utilisateur",
      "placeholder-password": "Mot de passe",
      login: "Connexion",
      validating: "Validation...",
      "forgot-pass": "Mot de passe oublié",
      reset: "Réinitialiser",
    },
    "sign-in": "Connectez-vous à votre compte {{appName}}.",
    "password-reset": {
      title: "Réinitialisation du mot de passe",
      description:
        "Fournissez les informations nécessaires ci-dessous pour réinitialiser votre mot de passe.",
      "recovery-codes": "Codes de récupération",
      "back-to-login": "Retour à la connexion",
    },
  },
  "new-workspace": {
    title: "Nouvel Espace de Travail",
    placeholder: "Mon Espace de Travail",
  },
  "workspaces—settings": {
    general: "Paramètres généraux",
    chat: "Paramètres du chat",
    vector: "Base de données vectorielle",
    members: "Membres",
    agent: "Configuration de l'agent",
  },
  general: {
    vector: {
      title: "Nombre de vecteurs",
      description:
        "Nombre total de vecteurs dans votre base de données vectorielle.",
    },
    names: {
      description:
        "Cela ne changera que le nom d'affichage de votre espace de travail.",
    },
    message: {
      title: "Messages de chat suggérés",
      description:
        "Personnalisez les messages qui seront suggérés aux utilisateurs de votre espace de travail.",
      add: "Ajouter un nouveau message",
      save: "Enregistrer les messages",
      heading: "Expliquez-moi",
      body: "les avantages de AnythingLLM",
    },
    delete: {
      title: "Supprimer l'Espace de Travail",
      description:
        "Supprimer cet espace de travail et toutes ses données. Cela supprimera l'espace de travail pour tous les utilisateurs.",
      delete: "Supprimer l'espace de travail",
      deleting: "Suppression de l'espace de travail...",
      "confirm-start": "Vous êtes sur le point de supprimer votre",
      "confirm-end":
        "espace de travail. Cela supprimera toutes les intégrations vectorielles dans votre base de données vectorielle.\n\nLes fichiers source originaux resteront intacts. Cette action est irréversible.",
    },
  },
  chat: {
    llm: {
      title: "Fournisseur LLM de l'espace de travail",
      description:
        "Le fournisseur et le modèle LLM spécifiques qui seront utilisés pour cet espace de travail. Par défaut, il utilise le fournisseur et les paramètres LLM du système.",
      search: "Rechercher tous les fournisseurs LLM",
    },
    model: {
      title: "Modèle de chat de l'espace de travail",
      description:
        "Le modèle de chat spécifique qui sera utilisé pour cet espace de travail. Si vide, utilisera la préférence LLM du système.",
    },
    mode: {
      title: "Mode de chat",
      chat: {
        title: "Chat",
        description:
          'fournira des réponses en utilisant les connaissances générales de l\'LLM et le contexte du document, <b>et</b>. Vous devrez utiliser la commande "@agent" pour utiliser les outils.',
      },
      query: {
        title: "Requête",
        description:
          'fournira des réponses <b>uniquement</b> si le contexte du document est trouvé.<br />Vous devrez utiliser la commande "@agent" pour utiliser les outils.',
      },
      automatic: {
        description:
          "utilisera automatiquement les outils si le modèle et le fournisseur prennent en charge l'appel de fonctions natives. <br />Si l'utilisation de fonctions natives n'est pas prise en charge, vous devrez utiliser la commande \"@agent\" pour utiliser les outils.",
        title: "Agent",
      },
    },
    prompt: {
      title: "Invite",
      description:
        "L'invite qui sera utilisée sur cet espace de travail. Définissez le contexte et les instructions pour que l'IA génère une réponse. Vous devez fournir une invite soigneusement conçue pour que l'IA puisse générer une réponse pertinente et précise.",
      history: {
        title: "Historique des prompts",
        clearAll: "Tout effacer",
        noHistory: "Aucun historique",
        restore: "Restaurer",
        delete: "Supprimer",
        deleteConfirm: "Êtes-vous sûr de vouloir supprimer ce prompt ?",
        clearAllConfirm: "Êtes-vous sûr de vouloir effacer tout l'historique ?",
        expand: "Développer",
        publish: "Publier",
      },
    },
    refusal: {
      title: "Réponse de refus en mode requête",
      "desc-start": "En mode",
      query: "requête",
      "desc-end":
        ", vous pouvez souhaiter retourner une réponse de refus personnalisée lorsque aucun contexte n'est trouvé.",
      "tooltip-title": "Personnaliser la réponse de refus",
      "tooltip-description":
        "Personnalisez la réponse qui sera affichée lorsque aucun contexte pertinent n'est trouvé dans vos documents.",
    },
    temperature: {
      title: "Température LLM",
      "desc-end":
        "Plus le nombre est élevé, plus la réponse sera créative. Pour certains modèles, cela peut entraîner des réponses incohérentes si la valeur est trop élevée.",
      placeholder: "Valeur par défaut du fournisseur",
    },
    reasoning_effort: {
      title: "Effort de raisonnement",
      default: "Valeur par défaut du fournisseur",
      cannot_disable: "Ce modèle ne peut pas désactiver le raisonnement.",
      levels: {
        off: "Désactivé",
        on: "Activé",
        minimal: "Minimal",
        low: "Faible",
        medium: "Moyen",
        high: "Élevé",
        xhigh: "Très élevé",
        max: "Maximal",
      },
    },
    token_limit_reached:
      "La réponse a atteint la limite maximale de tokens de sortie. Augmentez le nombre maximal de tokens de sortie autorisés pour le modèle afin de permettre des réponses plus longues.",
    no_response: "Le modèle n'a pas pu répondre.",
    agent_session_exited: "Vous avez mis fin à la session de l'agent.",
    history_overflow: {
      title: "Gestion du contexte",
      description:
        "Ce qui se passe lorsqu'une conversation ne tient plus dans la fenêtre de contexte du modèle.",
      compact: {
        title: "Résumer les anciens messages (recommandé)",
        description:
          "Les anciens messages sont remplacés par un résumé, comme le fait /compact.",
      },
      prune: {
        title: "Supprimer les messages les plus anciens",
        description:
          "Les messages les plus anciens ne sont plus transmis au modèle. Rien n'est résumé.",
      },
    },
    retention_prompt_removed:
      "Ce prompt a été supprimé en raison de la politique de rétention de votre administrateur.",
    retention_response_removed:
      "Ce chat a été supprimé en raison de la politique de rétention de votre administrateur.",
  },
  "vector-workspace": {
    identifier: "Identifiant de la base de données vectorielle",
    snippets: {
      title: "Nombre maximum de contextes",
      description:
        "Ce paramètre contrôle le nombre maximum de contextes qui seront envoyés au LLM par chat ou requête.",
      recommend: "Recommandé: 4",
    },
    doc: {
      title: "Seuil de similarité des documents",
      description:
        "Le score de similarité minimum requis pour qu'une source soit considérée comme liée au chat. Plus le nombre est élevé, plus la source doit être similaire au chat.",
      zero: "Aucune restriction",
      low: "Bas (score de similarité ≥ .25)",
      medium: "Moyen (score de similarité ≥ .50)",
      high: "Élevé (score de similarité ≥ .75)",
    },
    reset: {
      reset: "Réinitialiser la base de données vectorielle",
      resetting: "Effacement des vecteurs...",
      confirm:
        "Vous êtes sur le point de réinitialiser la base de données vectorielle de cet espace de travail. Cela supprimera toutes les intégrations vectorielles actuellement intégrées.\n\nLes fichiers source originaux resteront intacts. Cette action est irréversible.",
      error:
        "La base de données vectorielle de l'espace de travail n'a pas pu être réinitialisée !",
      success:
        "La base de données vectorielle de l'espace de travail a été réinitialisée !",
    },
  },
  agent: {
    "performance-warning":
      "La performance des LLM qui ne supportent pas explicitement l'appel d'outils dépend fortement des capacités et de la précision du modèle. Certaines capacités peuvent être limitées ou non fonctionnelles.",
    provider: {
      title: "Fournisseur LLM de l'agent de l'espace de travail",
      description:
        "Le fournisseur et le modèle LLM spécifiques qui seront utilisés pour l'agent @agent de cet espace de travail.",
    },
    mode: {
      chat: {
        title: "Modèle de chat de l'agent de l'espace de travail",
        description:
          "Le modèle de chat spécifique qui sera utilisé pour l'agent @agent de cet espace de travail.",
      },
      title: "Modèle de l'agent de l'espace de travail",
      description:
        "Le modèle LLM spécifique qui sera utilisé pour l'agent @agent de cet espace de travail.",
      wait: "-- en attente des modèles --",
    },
    skill: {
      contextSearch: {
        title: "Recherche de contexte",
        description:
          "Permettez à l'agent de rechercher dans vos documents intégrés et vos souvenirs pour aider à répondre à une requête, et d'enregistrer de nouveaux souvenirs lorsque vous le demandez.",
        skills: {
          "search-documents": {
            title: "Documents intégrés",
            description:
              "Rechercher dans les documents intégrés à l'espace de travail",
          },
          "search-memories": {
            title: "Souvenirs",
            description:
              "Rechercher dans vos souvenirs globaux et ceux de l'espace de travail",
          },
          "save-memory": {
            title: "Enregistrer des souvenirs",
            description:
              "Enregistrer un souvenir de l'espace de travail lorsque vous demandez à l'agent de retenir quelque chose",
          },
        },
      },
      view: {
        title: "Voir et résumer des documents",
        description:
          "Permettez à l'agent de lister et de résumer le contenu des fichiers de l'espace de travail actuellement intégrés.",
      },
      scrape: {
        title: "Récupérer des sites web",
        description:
          "Permettez à l'agent de visiter et de récupérer le contenu des sites web.",
      },
      generate: {
        title: "Générer des graphiques",
        description:
          "Activez l'agent par défaut pour générer différents types de graphiques à partir des données fournies ou données dans le chat.",
      },
      web: {
        title: "Recherche web en direct et navigation",
        description:
          "Permettez à votre agent de rechercher sur le web pour répondre à vos questions en vous connectant à un fournisseur de recherche web (SERP).",
      },
      sql: {
        title: "Connecteur SQL",
        description:
          "Permettez à votre agent d'utiliser SQL pour répondre à vos questions en lui fournissant un accès à divers fournisseurs de bases de données SQL.",
      },
      filesystem: {
        title: "Accès au système de fichiers",
        description:
          "Permettez à votre agent de lire, écrire, rechercher et gérer des fichiers dans un répertoire spécifié. Prend en charge la modification de fichiers, la navigation dans les répertoires et la recherche de contenu.",
        learnMore: "En savoir plus sur la manière d'utiliser cette compétence.",
        configuration: "Configuration",
        readActions: "Lire les actions",
        writeActions: "Actions à effectuer",
        warning:
          "L'accès au système de fichiers peut être dangereux, car il peut modifier ou supprimer des fichiers. Veuillez consulter la <a>documentation</a> avant de l'activer.",
        skills: {
          "read-text-file": {
            title: "Ouvrir le fichier",
            description:
              "Lire le contenu des fichiers (texte, code, PDF, images, etc.)",
          },
          "read-multiple-files": {
            title: "Lire plusieurs fichiers",
            description: "Lire plusieurs fichiers simultanément.",
          },
          "list-directory": {
            title: "Annuaire",
            description:
              "Énumérer les fichiers et les répertoires d'un dossier.",
          },
          "search-files": {
            title: "Rechercher des fichiers",
            description: "Rechercher des fichiers par nom ou par contenu",
          },
          "get-file-info": {
            title: "Obtenir des informations sur le fichier",
            description: "Obtenez des métadonnées détaillées sur les fichiers.",
          },
          "edit-file": {
            title: "Modifier le fichier",
            description:
              "Effectuez des modifications basées sur des lignes dans les fichiers de texte.",
          },
          "create-directory": {
            title: "Créer un répertoire",
            description: "Créer de nouveaux répertoires",
          },
          "move-file": {
            title: "Déplacer/Renommer le fichier",
            description:
              "Déplacez ou renommez des fichiers et des répertoires.",
          },
          "copy-file": {
            title: "Copier le fichier",
            description: "Copier des fichiers et des répertoires",
          },
          "write-text-file": {
            title: "Créer un fichier texte",
            description:
              "Créer de nouveaux fichiers texte ou remplacer des fichiers texte existants.",
          },
        },
      },
      createFiles: {
        title: "Création de documents",
        description:
          "Permettez à votre agent de créer des documents au format binaire, tels que des présentations PowerPoint, des feuilles de calcul Excel, des documents Word et des fichiers PDF. Les fichiers peuvent être téléchargés directement depuis la fenêtre de chat.",
        configuration: "Types de documents disponibles",
        skills: {
          "create-text-file": {
            title: "Fichiers de texte",
            description:
              "Créez des fichiers texte avec n'importe quel contenu et extension (par exemple, .txt, .md, .json, .csv, etc.)",
          },
          "create-pptx": {
            title: "Présentations PowerPoint",
            description:
              "Créez de nouvelles présentations PowerPoint avec des diapositives, des titres et des puces.",
          },
          "create-pdf": {
            title: "Documents au format PDF",
            description:
              "Créez des documents PDF à partir de fichiers Markdown ou de texte brut, avec un style de base.",
          },
          "create-xlsx": {
            title: "Feuilles de calcul Excel",
            description:
              "Créez des documents Excel pour les données tabulaires, avec des feuilles et un style.",
          },
          "create-docx": {
            title: "Documents au format Word",
            description:
              "Créez des documents Word avec un style et une mise en page de base.",
          },
        },
      },
      gmail: {
        title: "Connecteur GMail",
        description:
          "Permettez à votre agent d'interagir avec Gmail : rechercher des e-mails, lire les conversations, rédiger des brouillons, envoyer des e-mails et gérer votre boîte de réception. <a>Consultez la documentation</a>.",
        multiUserWarning:
          "L'intégration avec Gmail n'est pas disponible en mode multi-utilisateurs pour des raisons de sécurité. Veuillez désactiver le mode multi-utilisateurs pour utiliser cette fonctionnalité.",
        configuration: "Configuration de Gmail",
        deploymentId: "Identifiant de déploiement",
        deploymentIdHelp:
          "L'identifiant de déploiement de votre application web Google Apps Script",
        apiKey: "Clé API",
        apiKeyHelp:
          "La clé API que vous avez configurée lors de votre déploiement de Google Apps Script",
        configurationRequired:
          "Veuillez configurer l'ID de déploiement et la clé API pour activer les fonctionnalités de Gmail.",
        configured: "Configuré",
        searchSkills: "Compétences de recherche...",
        noSkillsFound: "Aucune compétence ne correspond à votre recherche.",
        categories: {
          search: {
            title: "Rechercher et lire des e-mails",
            description:
              "Recherchez et lisez vos e-mails dans votre boîte de réception Gmail.",
          },
          drafts: {
            title: "Modèles de courriels",
            description: "Créer, modifier et gérer des brouillons d'e-mails.",
          },
          send: {
            title: "Envoyer et répondre aux e-mails",
            description:
              "Envoyez des e-mails et répondez immédiatement aux discussions.",
          },
          threads: {
            title: "Gérer les conversations par e-mail",
            description:
              "Gérer les conversations par e-mail : marquer comme lu/non lu, archiver, supprimer",
          },
          account: {
            title: "Statistiques d'intégration",
            description:
              "Consultez les statistiques de votre boîte de réception et les informations de votre compte.",
          },
        },
        skills: {
          search: {
            title: "Rechercher dans les e-mails",
            description:
              "Rechercher des e-mails en utilisant la syntaxe de recherche de Gmail",
          },
          readThread: {
            title: "Lire le fil de discussion",
            description: "Lire l'intégralité d'une conversation par ID",
          },
          createDraft: {
            title: "Créer une version préliminaire",
            description: "Créez une nouvelle version de l'e-mail.",
          },
          createDraftReply: {
            title: "Créer une réponse brouillon",
            description:
              "Rédiger une réponse préliminaire à un fil de discussion existant.",
          },
          updateDraft: {
            title: "Mise à jour de la version préliminaire",
            description: "Mettre à jour un brouillon de courriel existant",
          },
          getDraft: {
            title: "Obtenir la version préliminaire",
            description:
              "Récupérer une version spécifique par son identifiant.",
          },
          listDrafts: {
            title: "Propositions/Brouillons",
            description: "Énumérer tous les courriels en brouillon.",
          },
          deleteDraft: {
            title: "Supprimer la version brouillon",
            description: "Supprimer une brouillon de courriel",
          },
          sendDraft: {
            title: "Envoyer une version préliminaire",
            description: "Envoyer une version existante d'un courriel",
          },
          sendEmail: {
            title: "Envoyer un e-mail",
            description: "Envoyez un courriel immédiatement.",
          },
          replyToThread: {
            title: "Répondre à la discussion",
            description:
              "Répondre immédiatement à une conversation par e-mail.",
          },
          markRead: {
            title: "Mark Read",
            description: "Indiquer qu'un fil de discussion a été lu",
          },
          markUnread: {
            title: "Signaler comme non lu",
            description: "Indiquer qu'un fil de discussion est non lu",
          },
          moveToTrash: {
            title: "Envoyer à la poubelle",
            description: "Déplacer un fil dans la corbeille d'ordures",
          },
          moveToArchive: {
            title: "Archives",
            description: "Archiver une discussion",
          },
          moveToInbox: {
            title: "Envoyer vers la boîte de réception",
            description:
              "Déplacer un fil de discussion dans la boîte de réception",
          },
          getMailboxStats: {
            title: "Statistiques de la boîte de réception",
            description:
              "Obtenez le nombre d'emails non lus et les statistiques de votre boîte de réception.",
          },
          getInbox: {
            title: "Accéder à la boîte de réception",
            description:
              "Une méthode simple et efficace pour récupérer les e-mails de votre boîte de réception Gmail.",
          },
        },
      },
      outlook: {
        title: "Connecteur Outlook",
        description:
          "Permettez à votre agent d'interagir avec Microsoft Outlook : rechercher des e-mails, lire les fils de discussion, rédiger des brouillons, envoyer des e-mails et gérer votre boîte de réception via l'API Microsoft Graph. <a>Consultez la documentation</a>.",
        multiUserWarning:
          "L'intégration avec Outlook n'est pas disponible en mode multi-utilisateurs pour des raisons de sécurité. Veuillez désactiver le mode multi-utilisateurs afin d'utiliser cette fonctionnalité.",
        configuration: "Configuration de Outlook",
        authType: "Type de compte",
        authTypeHelp:
          "Choisissez quels types de comptes Microsoft peuvent être utilisés pour l'authentification. « Tous les comptes » prend en charge à la fois les comptes personnels et les comptes professionnels/scolaires. « Seulement les comptes personnels » limite l'utilisation aux comptes Microsoft personnels. « Seulement les comptes professionnels/scolaires » limite l'utilisation aux comptes provenant d'un tenant Azure AD spécifique.",
        authTypeCommon:
          "Tous les comptes (personnels et professionnels/scolaires)",
        authTypeConsumers: "Seuls les comptes Microsoft personnels",
        authTypeOrganization:
          "Comptes d'organisations uniquement (nécessite l'identifiant du locataire)",
        clientId: "Identifiant (Client)",
        clientIdHelp:
          "L'identifiant de l'application (client) provenant de votre enregistrement d'application dans Azure AD.",
        tenantId: "Identifiant (locataire)",
        tenantIdHelp:
          "L'ID du répertoire (utilisateur) provenant de votre inscription d'application dans Azure AD. Nécessaire uniquement pour l'authentification au sein d'une seule organisation.",
        clientSecret: "Clé secrète",
        clientSecretHelp:
          "La valeur secrète du client provenant de l'enregistrement de votre application Azure AD.",
        configurationRequired:
          "Veuillez configurer l'ID client et le secret client afin d'activer les fonctionnalités Outlook.",
        authRequired:
          "Enregistrez d'abord vos informations d'identification, puis authentifiez-vous auprès de Microsoft pour finaliser la configuration.",
        authenticateWithMicrosoft: "S'authentifier auprès de Microsoft",
        authenticated: "Connexion réussie avec Microsoft Outlook.",
        revokeAccess: "Retirer l'accès",
        configured: "Configuré",
        searchSkills: "Compétences de recherche...",
        noSkillsFound: "Aucun résultat correspondant à votre recherche.",
        categories: {
          search: {
            title: "Rechercher et lire des e-mails",
            description:
              "Recherchez et lisez vos e-mails dans votre boîte de réception Outlook.",
          },
          drafts: {
            title: "Modèles de courriels",
            description:
              "Créer, modifier et gérer des brouillons de courriels.",
          },
          send: {
            title: "Envoyer des e-mails",
            description:
              "Envoyer de nouveaux courriels ou répondre immédiatement aux messages.",
          },
          account: {
            title: "Statistiques d'intégration",
            description:
              "Consultez les statistiques de votre boîte de réception et les informations de votre compte.",
          },
        },
        skills: {
          getInbox: {
            title: "Accéder à la boîte de réception",
            description:
              "Récupérez les e-mails récents de votre boîte de réception Outlook.",
          },
          search: {
            title: "Rechercher des e-mails",
            description:
              "Recherchez des e-mails à l'aide de la syntaxe de recherche de Microsoft.",
          },
          readThread: {
            title: "Lire la conversation",
            description: "Lire l'intégralité d'une conversation par e-mail.",
          },
          createDraft: {
            title: "Créer une version préliminaire",
            description:
              "Créez une nouvelle version d'un courriel ou une réponse à un courriel existant.",
          },
          updateDraft: {
            title: "Version actuelle",
            description: "Mettre à jour un brouillon de courriel existant",
          },
          listDrafts: {
            title: "Propositions préliminaires",
            description: "Énumérez tous les courriels en brouillon.",
          },
          deleteDraft: {
            title: "Supprimer la version brouillon",
            description: "Supprimer une brouillon de courriel",
          },
          sendDraft: {
            title: "Envoyer une version préliminaire",
            description: "Envoyer une version existante d'un e-mail",
          },
          sendEmail: {
            title: "Envoyer un e-mail",
            description:
              "Envoyez un nouvel e-mail ou répondez immédiatement à un message existant.",
          },
          getMailboxStats: {
            title: "Statistiques de la boîte de réception",
            description:
              "Obtenez le nombre de dossiers et les statistiques des boîtes aux lettres.",
          },
        },
      },
      googleCalendar: {
        title: "Connecteur Google Calendar",
        description:
          "Permettez à votre agent d'interagir avec Google Calendar : consulter les calendriers, afficher les événements, créer et modifier des événements, et gérer les confirmations de présence. <a>Consultez la documentation</a>.",
        multiUserWarning:
          "L'intégration avec Google Calendar n'est pas disponible en mode multi-utilisateurs pour des raisons de sécurité. Veuillez désactiver le mode multi-utilisateurs pour utiliser cette fonctionnalité.",
        configuration: "Configuration de Google Calendar",
        deploymentId: "ID de déploiement",
        deploymentIdHelp:
          "L'identifiant de déploiement de votre application web Google Apps Script",
        apiKey: "Clé API",
        apiKeyHelp:
          "La clé API que vous avez configurée dans votre déploiement de Google Apps Script",
        configurationRequired:
          "Veuillez configurer l'ID de déploiement et la clé API pour activer les fonctionnalités Google Calendar.",
        configured: "Configuré",
        searchSkills: "Compétences de recherche...",
        noSkillsFound: "Aucun résultat correspondant à votre recherche.",
        categories: {
          calendars: {
            title: "Calendriers",
            description: "Visualisez et gérez vos calendriers Google.",
          },
          readEvents: {
            title: "Lire les événements",
            description:
              "Visualiser et rechercher les événements du calendrier",
          },
          writeEvents: {
            title: "Créer et mettre à jour des événements",
            description:
              "Créer de nouveaux événements et modifier les événements existants.",
          },
          rsvp: {
            title: "Gestion des réponses",
            description: "Gérez votre statut de réponse pour les événements.",
          },
        },
        skills: {
          listCalendars: {
            title: "Calendriers",
            description:
              "Énumérez tous les calendriers que vous possédez ou auxquels vous êtes abonné.",
          },
          getCalendar: {
            title: "Obtenir les détails du calendrier",
            description:
              "Obtenez des informations détaillées sur un calendrier spécifique.",
          },
          getEvent: {
            title: "Obtenir l'événement",
            description:
              "Obtenez des informations détaillées sur un événement spécifique.",
          },
          getEventsForDay: {
            title: "Obtenir les événements pour la journée",
            description:
              "Consultez tous les événements prévus pour une date spécifique.",
          },
          getEvents: {
            title: "Événements (période)",
            description:
              "Récupérer des événements dans une plage de dates personnalisée",
          },
          getUpcomingEvents: {
            title: "Consulter les événements à venir",
            description:
              "Trouvez des événements pour aujourd'hui, cette semaine ou ce mois en utilisant des mots-clés simples.",
          },
          quickAdd: {
            title: "Ajouter un événement rapidement",
            description:
              "Créer un événement à partir d'une description en langage naturel (par exemple, « Réunion demain à 15h »)",
          },
          createEvent: {
            title: "Créer un événement",
            description:
              "Créez un nouvel événement avec un contrôle total sur toutes les propriétés.",
          },
          updateEvent: {
            title: "Mise à jour de l'événement",
            description:
              "Mettre à jour un événement existant dans le calendrier",
          },
          setMyStatus: {
            title: "Définir le statut de réponse",
            description:
              "Accepter, refuser ou accepter provisoirement un événement.",
          },
        },
      },
      scheduledJob: {
        title: "Créer des tâches planifiées",
        description:
          "Permettez à l'agent de créer des tâches planifiées récurrentes à partir des conversations (par exemple : « tous les jours ouvrables à 9h, résumez ma boîte de réception et envoyez-moi un e-mail »). Fonctionnalité disponible uniquement en mode utilisateur unique.",
      },
      generateImage: {
        title: "Générer des images",
        description:
          "Permettez à l'agent de générer des images à partir du contenu de la conversation, ou d'éditer les images jointes à la conversation, en utilisant le fournisseur de génération d'images que vous avez configuré.",
        noProvider:
          "Aucun fournisseur de génération d'images n'est configuré : cette compétence échouera lorsque l'agent l'utilisera. <a>Configurez d'abord un fournisseur</a>.",
      },
    },
    mcp: {
      title: "Serveurs MCP",
      "loading-from-config":
        "Chargement des serveurs MCP à partir du fichier de configuration",
      "learn-more": "En savoir plus sur les serveurs MCP.",
      "no-servers-found": "Aucun serveur MCP n'a été trouvé.",
      "tool-warning":
        "Pour obtenir les meilleures performances, envisagez de désactiver les outils inutiles afin de préserver le contexte.",
      "stop-server": "Arrêter le serveur MCP",
      "start-server": "Démarrer le serveur MCP",
      "delete-server": "Supprimer le serveur MCP",
      "tool-count-warning":
        "Ce serveur MCP a <b> des outils {{count}} activés</b> qui consommeront du contexte dans chaque conversation.<br /> Envisagez de désactiver les outils inutiles pour préserver le contexte.",
      "startup-command": "Commande de démarrage",
      command: "Ordre",
      arguments: "Arguments",
      "not-running-warning":
        "Ce serveur MCP n'est pas en cours de fonctionnement ; il peut être arrêté ou rencontrer une erreur lors du démarrage.",
      "tool-call-arguments": "Arguments des appels de fonctions/outils",
      "tools-enabled": "outils activés",
    },
    settings: {
      title: "Paramètres des compétences des agents",
      "max-tool-calls": {
        title: "Nombre maximal de requêtes Max Tool par réponse",
        description:
          "Le nombre maximal d'outils qu'un agent peut utiliser en chaîne pour générer une seule réponse. Cela empêche les appels excessifs aux outils et les boucles infinies.",
      },
      "intelligent-skill-selection": {
        title: "Sélection de compétences basée sur l'intelligence",
        description:
          "Permettez l'utilisation illimitée d'outils et réduisez la consommation de jetons jusqu'à 80 % par requête – AnythingLLM sélectionne automatiquement les compétences appropriées pour chaque requête.",
        "max-tools": {
          title: "Max Tools",
          description:
            "Le nombre maximal d'outils à sélectionner pour chaque requête. Nous recommandons de définir cette valeur sur une valeur plus élevée pour les modèles de contexte plus importants.",
        },
      },
      "clarifying-questions": {
        title:
          "Permettre à l'agent de poser des questions pour clarifier les points.",
        "beta-badge": "Bêta",
        description:
          "Lorsque cette fonctionnalité est activée, les agents peuvent faire des pauses pour poser des questions de clarification si votre demande est ambiguë.",
        "max-per-turn": {
          title: "Nombre maximal de questions par tour",
          description:
            "Combien de questions de clarification un agent peut poser lors d'une seule enquête ?",
        },
      },
    },
  },
  recorded: {
    title: "Chats de l'espace de travail",
    description:
      "Voici tous les chats et messages enregistrés qui ont été envoyés par les utilisateurs, classés par date de création.",
    export: "Exporter",
    table: {
      id: "Id",
      by: "Envoyé par",
      workspace: "Espace de travail",
      prompt: "Invite",
      response: "Réponse",
      at: "Envoyé à",
    },
  },
  api: {
    title: "Clés API",
    description:
      "Les clés API permettent au titulaire d'accéder et de gérer de manière programmatique cette instance AnythingLLM.",
    link: "Lisez la documentation de l'API",
    generate: "Générer une nouvelle clé API",
    empty: "Aucune clé API trouvée",
    actions: "Actions",
    messages: {
      error: "Erreur : {{error}}",
    },
    modal: {
      title: "Créer une nouvelle clé API",
      cancel: "Annuler",
      close: "Fermer",
      create: "Créer une clé API",
      helper:
        "Une fois créée, la clé API peut être utilisée pour accéder à cette instance AnythingLLM et la configurer de manière programmatique.",
      name: {
        label: "Nom",
        placeholder: "Intégration de production",
        helper:
          "Facultatif. Utilisez un nom explicite pour pouvoir retrouver facilement cette clé plus tard.",
      },
      editTitle: "Modifier les portées de la clé API",
      save: "Enregistrer",
      scope: {
        label: "Portées",
        helper: {
          full: "Peut accéder à tout et tout gérer sur cette instance.",
          chat: "Discuter avec les espaces de travail et dans les fils, créer de nouveaux fils et lire l'historique des discussions.",
          workspace:
            "Mettre à jour ou supprimer des espaces de travail, leurs documents intégrés et leurs fils. Discuter nécessite « Chat ».",
          documents:
            "Téléverser, lire et organiser les documents de la bibliothèque partagée. Une clé limitée à certains espaces de travail ne peut téléverser que dans ces espaces de travail.",
          openai:
            "Utiliser les points de terminaison compatibles OpenAI, y compris Chat completions avec les espaces de travail de la clé.",
          embeds: "Gérer les widgets de chat et lire leurs conversations.",
          mcp: "Lister, démarrer, arrêter et supprimer des serveurs MCP, et activer ou désactiver leurs outils. Ajouter ou modifier un serveur nécessite « Accès complet ».",
          users:
            "Gérer les utilisateurs, les invitations et l'appartenance aux espaces de travail. Ne peut pas créer ni modifier d'administrateurs.",
          sso: "Émettre des jetons de connexion permettant de se connecter en tant que n'importe quel utilisateur, administrateurs compris. Traitez cette clé comme une clé à accès complet.",
        },
      },
      workspaces: {
        label: "Limiter à certains espaces de travail",
        placeholder: "Sélectionner des espaces de travail",
        empty: "Aucun espace de travail trouvé",
        helper:
          "Sans limite, les portées de la clé s'appliquent à tous les espaces de travail.",
        instanceWide:
          "Ces portées agissent sur toute l'instance et ne sont pas limitées aux espaces de travail sélectionnés : {{scopes}}",
      },
    },
    row: {
      copy: "Copier la clé API",
      copied: "Copiée",
      unnamed: "--",
      deleteConfirm:
        "Voulez-vous vraiment désactiver cette clé API ?\nAprès cela, elle ne pourra plus être utilisée.\n\nCette action est irréversible.",
      edit: "Modifier les portées",
      noScopes: "Aucune portée",
      noWorkspaces: "Aucun espace de travail",
    },
    table: {
      name: "Nom",
      key: "Clé API",
      by: "Créé par",
      created: "Créé",
      scope: "Portée",
    },
    scopes: {
      full: "Accès complet",
      chat: "Chat",
      workspace: "Espaces de travail",
      documents: "Documents",
      openai: "Compatible OpenAI",
      embeds: "Widgets de chat",
      mcp: "Serveurs MCP",
      users: "Utilisateurs",
      sso: "SSO",
    },
  },
  llm: {
    title: "Préférence LLM",
    description:
      "Voici les identifiants et les paramètres de votre fournisseur LLM de chat et d'intégration préféré. Il est important que ces clés soient actuelles et correctes, sinon AnythingLLM ne fonctionnera pas correctement.",
    provider: "Fournisseur LLM",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Point de terminaison du service Azure",
        api_key: "Clé API",
        chat_deployment_name: "Nom du déploiement de chat",
        chat_model_token_limit: "Limite de tokens du modèle de chat",
        model_type: "Type de modèle",
        default: "Par défaut",
        reasoning: "Raisonnement",
        agent_api: "API de l'agent",
        agent_api_tooltip:
          "L'API utilisée pour les appels de l'agent. Conservez Chat Completions sauf si votre déploiement exige la Responses API (ex. : GPT-6 avec des outils). Tous les modèles et toutes les régions ne prennent pas en charge la Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
        model_type_tooltip:
          "Si votre déploiement utilise un modèle de raisonnement (o1, o1-mini, o3-mini, etc.), veuillez définir cette option sur « Raisonnement ». Sinon, vos requêtes de conversation pourraient échouer.",
      },
    },
  },
  transcription: {
    title: "Préférence du modèle de transcription",
    description:
      "Voici les identifiants et les paramètres de votre fournisseur de modèle de transcription préféré. Il est important que ces clés soient actuelles et correctes, sinon les fichiers multimédias et audio ne seront pas transcrits.",
    provider: "Fournisseur de transcription",
    "warn-start":
      "L'utilisation du modèle local whisper sur des machines avec une RAM ou un CPU limités peut bloquer AnythingLLM lors du traitement des fichiers multimédias.",
    "warn-recommend":
      "Nous recommandons au moins 2 Go de RAM et des fichiers téléchargés <10 Mo.",
    "warn-end":
      "Le modèle intégré se téléchargera automatiquement lors de la première utilisation.",
  },
  embedding: {
    title: "Préférence d'intégration",
    "desc-start":
      "Lorsque vous utilisez un LLM qui ne supporte pas nativement un moteur d'intégration - vous devrez peut-être spécifier en plus des identifiants pour intégrer le texte.",
    "desc-end":
      "L'intégration est le processus de transformation du texte en vecteurs. Ces identifiants sont nécessaires pour transformer vos fichiers et invites en un format que AnythingLLM peut utiliser pour traiter.",
    provider: {
      title: "Fournisseur d'intégration",
    },
  },
  text: {
    title: "Préférences de division et de découpage du texte",
    "desc-start":
      "Parfois, vous voudrez peut-être changer la façon dont les nouveaux documents sont divisés et découpés avant d'être insérés dans votre base de données vectorielle.",
    "desc-end":
      "Vous ne devez modifier ce paramètre que si vous comprenez comment fonctionne la division du texte et ses effets secondaires.",
    size: {
      title: "Taille des segments de texte",
      description:
        "C'est la longueur maximale de caractères pouvant être présents dans un seul vecteur.",
      recommend: "Longueur maximale du modèle d'intégration est",
    },
    overlap: {
      title: "Chevauchement des segments de texte",
      description:
        "C'est le chevauchement maximal de caractères qui se produit pendant le découpage entre deux segments de texte adjacents.",
    },
  },
  vector: {
    title: "Base de données vectorielle",
    description:
      "Voici les identifiants et les paramètres de fonctionnement de votre instance AnythingLLM. Il est important que ces clés soient actuelles et correctes.",
    provider: {
      title: "Fournisseur de base de données vectorielle",
      description: "Aucune configuration n'est nécessaire pour LanceDB.",
    },
  },
  embeddable: {
    title: "Widgets de chat intégrables",
    description:
      "Les widgets de chat intégrables sont des interfaces de chat publiques associées à un espace de travail unique. Ils vous permettent de créer des espaces de travail que vous pouvez ensuite publier dans le monde entier.",
    create: "Créer un widget intégré",
    table: {
      workspace: "Espace de travail",
      chats: "Chats envoyés",
      active: "Domaines actifs",
      created: "Créé le",
    },
  },
  "embed-chats": {
    title: "Chats intégrés",
    export: "Exporter",
    description:
      "Voici tous les chats et messages enregistrés de tout widget intégré que vous avez publié.",
    table: {
      embed: "Intégration",
      sender: "Expéditeur",
      message: "Message",
      response: "Réponse",
      at: "Envoyé à",
      feedback: "Commentaires",
    },
  },
  event: {
    title: "Journaux d'événements",
    description:
      "Consultez toutes les actions et événements se produisant sur cette instance pour la surveillance.",
    clear: "Effacer les journaux d'événements",
    table: {
      type: "Type d'événement",
      user: "Utilisateur",
      occurred: "Survenu à",
    },
  },
  privacy: {
    title: "Confidentialité et gestion des données",
    description:
      "Voici votre configuration pour la gestion des données et des fournisseurs tiers connectés avec AnythingLLM.",
    anonymous: "Télémétrie anonyme activée",
  },
  connectors: {
    "search-placeholder": "Rechercher des connecteurs de données",
    "no-connectors": "Aucun connecteur de données trouvé.",
    github: {
      name: "Dépôt GitHub",
      description: "Importez un dépôt GitHub entier en un seul clic.",
      URL: "URL du dépôt GitHub",
      URL_explained: "URL du dépôt GitHub que vous souhaitez collecter.",
      token: "Jeton d'accès GitHub",
      optional: "Optionnel",
      token_explained: "Jeton d'accès pour les dépôts privés.",
      token_explained_start:
        "Sans jeton d'accès, vous ne pourrez collecter que les dépôts publics. Vous pouvez",
      token_explained_link1: "créer un jeton d'accès temporaire",
      token_explained_middle: "ou",
      token_explained_link2: "en créer un ici",
      token_explained_end: "avec la portée 'repo'.",
      ignores: "Exclusions de fichiers",
      git_ignore:
        "Liste au format .gitignore pour exclure des fichiers de la collecte. Appuyez sur Entrée après chaque entrée.",
      task_explained:
        "Une fois terminé, tous les fichiers seront disponibles pour être intégrés dans les espaces de travail dans le menu de documents.",
      branch: "Branche",
      branch_loading: "-- chargement des branches disponibles --",
      branch_explained: "Branche à collecter.",
      token_information: "Informations sur le jeton",
      token_personal:
        "Créez un jeton d'accès personnel sur GitHub pour accéder aux dépôts privés.",
    },
    gitlab: {
      name: "Dépôt GitLab",
      description: "Importez un dépôt GitLab entier en un seul clic.",
      URL: "URL du dépôt GitLab",
      URL_explained: "URL du dépôt GitLab que vous souhaitez collecter.",
      token: "Jeton d'accès GitLab",
      optional: "Optionnel",
      token_description:
        "Sélectionnez les portées d'accès au dépôt lors de la création du jeton.",
      token_explained_start:
        "Sans jeton d'accès, vous ne pourrez collecter que les dépôts publics. Vous pouvez",
      token_explained_link1: "créer un jeton d'accès temporaire",
      token_explained_middle: "ou",
      token_explained_link2: "en créer un ici",
      token_explained_end: "avec la portée 'read_repository'.",
      fetch_issues: "Récupérer les issues GitLab",
      ignores: "Exclusions de fichiers",
      git_ignore:
        "Liste au format .gitignore pour exclure des fichiers de la collecte. Appuyez sur Entrée après chaque entrée.",
      task_explained:
        "Une fois terminé, tous les fichiers seront disponibles pour être intégrés dans les espaces de travail dans le menu de documents.",
      branch: "Branche",
      branch_loading: "-- chargement des branches disponibles --",
      branch_explained: "Branche à collecter.",
      token_information: "Informations sur le jeton",
      token_personal:
        "Créez un jeton d'accès personnel sur GitLab pour accéder aux dépôts privés.",
    },
    youtube: {
      name: "Transcription YouTube",
      description:
        "Importez la transcription d'une vidéo YouTube à partir d'un lien.",
      URL: "URL de la vidéo YouTube",
      URL_explained_start:
        "Entrez l'URL d'une vidéo YouTube pour récupérer sa transcription. La vidéo doit avoir les",
      URL_explained_link: "sous-titres activés",
      URL_explained_end: ".",
      task_explained:
        "Une fois terminé, la transcription sera disponible pour être intégrée dans les espaces de travail dans le menu de documents.",
    },
    "website-depth": {
      name: "Récupération de site web en masse",
      description:
        "Récupérez un site web et ses sous-liens jusqu'à une certaine profondeur.",
      URL: "URL du site web",
      URL_explained: "URL du site web que vous souhaitez récupérer.",
      depth: "Profondeur de récupération",
      depth_explained:
        "Nombre de niveaux de sous-liens à suivre à partir de l'URL de base.",
      max_pages: "Nombre maximum de pages",
      max_pages_explained: "Nombre maximum de pages à récupérer.",
      task_explained:
        "Une fois terminé, toutes les pages récupérées seront disponibles pour être intégrées dans les espaces de travail dans le menu de documents.",
    },
    confluence: {
      name: "Confluence",
      description: "Importez un espace Confluence entier en un seul clic.",
      deployment_type: "Type de déploiement Confluence",
      deployment_type_explained:
        "Choisissez si votre instance Confluence est hébergée dans le cloud ou sur serveur.",
      base_url: "URL de base Confluence",
      base_url_explained: "L'URL de base de votre instance Confluence.",
      space_key: "Clé de l'espace Confluence",
      space_key_explained:
        "La clé de l'espace que vous souhaitez importer. Se trouve généralement dans l'URL de l'espace.",
      username: "Nom d'utilisateur Confluence",
      username_explained:
        "Votre nom d'utilisateur ou adresse e-mail Confluence.",
      auth_type: "Type d'authentification",
      auth_type_explained:
        "Choisissez le type de jeton utilisé pour l'authentification.",
      auth_type_username: "Jeton API (nom d'utilisateur + jeton)",
      auth_type_personal: "Jeton d'accès personnel (PAT)",
      token: "Jeton API Confluence",
      token_explained_start:
        "Un jeton API est requis pour l'authentification. Vous pouvez",
      token_explained_link: "générer un jeton API ici",
      token_desc: "Jeton API pour l'authentification.",
      pat_token: "Jeton d'accès personnel",
      pat_token_explained:
        "Jeton d'accès personnel pour l'authentification sur les déploiements serveur.",
      task_explained:
        "Une fois terminé, toutes les pages de l'espace seront disponibles pour être intégrées dans les espaces de travail dans le menu de documents.",
      bypass_ssl: "Ignorer la vérification SSL",
      bypass_ssl_explained:
        "Ignorez la vérification des certificats SSL pour les instances auto-hébergées avec des certificats auto-signés.",
    },
    manage: {
      documents: "Documents",
      "data-connectors": "Connecteurs de données",
    },
    directory: {
      "my-documents": "Mes documents",
      "new-folder": "Nouveau dossier",
      "search-document": "Rechercher un document",
      "no-documents": "Aucun document",
      "move-workspace": "Déplacer vers l'espace de travail",
      "delete-confirmation":
        "Êtes-vous sûr de vouloir supprimer ces fichiers et dossiers ?\nCela supprimera les fichiers du système et les retirera automatiquement de tout espace de travail existant.\nCette action est irréversible.",
      "removing-message":
        "Suppression de {{count}} documents et {{folderCount}} dossiers. Veuillez patienter.",
      "move-success": "{{count}} documents déplacés avec succès.",
      no_docs: "Aucun document",
      select_all: "Tout sélectionner",
      deselect_all: "Tout désélectionner",
      remove_selected: "Supprimer la sélection",
      save_embed: "Sauvegarder et intégrer",
      "total-documents_one": "{{count}}",
      "total-documents_other": "{{count}} documents",
      "search-results_one": "{{count}} résultat",
      "search-results_other": "{{count}} résultats",
      "in-workspace": "Dans le bureau",
      "upload-files": "Télécharger des fichiers",
      "add-link": "Ajouter un lien",
      "selected-count_one": "{{count}} sélectionné",
      "selected-count_other": "{{count}} sélectionné",
      "move-to-folder": "Déplacer vers le dossier",
      "ready-to-embed_one": "Fichier {{count}} prêt à être intégré",
      "ready-to-embed_other": "Fichiers {{count}} prêts à être intégrés",
      "add-to-queue": "Ajouter à la file d'attente",
      staged: "Prêt à être intégré",
      pinned: "Marqué",
      watching: "Regarder",
      pin: "Attacher à l'espace de travail",
      unpin: "Retirer de l'espace de travail",
      watch: "Soyez attentif aux changements.",
      unwatch: "Arrêtez de surveiller les changements.",
      "remove-from-workspace": "Retirer de l'espace de travail",
    },
    upload: {
      "processor-offline": "Processeur de documents hors ligne",
      "processor-offline-desc":
        "Nous ne pouvons pas télécharger vos fichiers pour le moment. Veuillez réessayer plus tard.",
      "click-upload": "Cliquez pour télécharger ou glissez-déposez",
      "file-types":
        "prend en charge les fichiers texte, CSV, feuilles de calcul, fichiers audio, et plus encore !",
      "or-submit-link": "ou soumettre un lien",
      "placeholder-link": "https://exemple.com",
      fetching: "Récupération...",
      "fetch-website": "Récupérer le site web",
      "privacy-notice":
        "Ces fichiers seront téléchargés sur cette instance AnythingLLM uniquement.",
    },
    pinning: {
      what_pinning: "Qu'est-ce que l'épinglage de documents ?",
      pin_explained_block1:
        "Lorsque vous épinglez un document, AnythingLLM injectera le contenu intégral du document dans votre fenêtre de prompt comme contexte préalable pour chaque interaction.",
      pin_explained_block2:
        "Ceci est idéal pour les documents que vous souhaitez référencer fréquemment ou pour fournir un contexte constant à l'IA.",
      pin_explained_block3:
        "L'épinglage fonctionne mieux avec des documents plus petits. Les documents volumineux peuvent affecter les performances.",
      accept: "J'ai compris",
    },
    watching: {
      what_watching: "Qu'est-ce que la surveillance de documents ?",
      watch_explained_block1:
        "Lorsque vous surveillez un document, AnythingLLM re-synchronisera automatiquement le contenu du document depuis sa source de manière périodique.",
      watch_explained_block2:
        "Cela gardera le contenu à jour si le fichier source change.",
      watch_explained_block3_start:
        "Cette fonctionnalité est actuellement limitée à",
      watch_explained_block3_link: "certains types de fichiers",
      watch_explained_block3_end: ".",
      accept: "J'ai compris",
    },
    obsidian: {
      vault_location: "Emplacement du coffre",
      vault_description:
        "Sélectionnez le dossier racine de votre coffre Obsidian.",
      selected_files: "{{count}} fichiers markdown trouvés",
      importing: "Importation...",
      import_vault: "Importer le coffre",
      processing_time:
        "Le traitement peut prendre quelques minutes selon la taille du coffre.",
      vault_warning:
        "Assurez-vous de sélectionner le dossier racine contenant le dossier .obsidian.",
    },
    gitea: {
      name: "Dépôt Git",
      description:
        "Importer un référentiel public ou privé entier depuis n'importe quelle instance Gitea en un seul clic.",
      URL: "URL du dépôt Gitea",
      URL_explained:
        "URL du dépôt que vous souhaitez récupérer sur votre instance Gitea – les instances auto-hébergées sont prises en charge.",
      token: "Token d'accès Gitea",
      optional: "facultatif",
      token_explained:
        "Un jeton d'accès est nécessaire pour récupérer les dépôts privés ou les dépôts situés sur des instances qui nécessitent une authentification.",
      token_explained_start: "Sans",
      token_explained_link1: "Jeton d'accès",
      token_explained_end:
        "Seules les dépôts que votre instance Gitea expose publiquement peuvent être récupérés.",
      ignores: "Le fichier est ignoré",
      git_ignore:
        'Créez un fichier au format ".gitignore" pour ignorer des fichiers spécifiques lors de la collecte. Appuyez sur Entrée après chaque entrée que vous souhaitez enregistrer.',
      task_explained:
        "Une fois terminés, tous les fichiers seront disponibles pour être intégrés dans des espaces de travail via le sélecteur de documents.",
      branch:
        "Branche à partir de laquelle vous souhaitez récupérer les fichiers.",
      branch_loading: "– Chargement des branches disponibles –",
      branch_explained:
        "Branche à partir de laquelle vous souhaitez récupérer les fichiers.",
      token_information:
        "Sans saisir le jeton d'accès <b>Gitea</b>, ce connecteur de données ne pourra collecter que les fichiers provenant de dépôts accessibles publiquement sur votre instance Gitea.",
    },
  },
  chat_window: {
    preset_compact_description:
      "Résumez cette conversation pour libérer sa fenêtre de contexte",
    compaction: {
      compact_chat: "Résumer la conversation pour libérer de l'espace",
      summarized: "Conversation résumée",
      tokens: "~{{tokens}} tokens",
      summarizing: "Résumé de la conversation en cours...",
      summarizing_step: "Résumé de la conversation ({{step}} sur {{steps}})...",
      title: "Résumé de la conversation",
      description:
        "Les messages au-dessus de ce point restent affichés, mais le modèle reçoit ce résumé à leur place.",
      chats_summarized: "Messages résumés",
      tokens_saved: "Tokens économisés",
      before: "Avant",
      after: "Après",
      stopped:
        "Le résumé a été interrompu. Votre conversation n'a pas été modifiée.",
      failed: "Impossible de résumer la conversation.",
    },
    loading_chat_history: "Chargement de l'historique du chat...",
    loading_chat_recalling: "Je retrouve notre conversation...",
    loading_chat_remembering: "Je me souviens de ce dont nous avons parlé...",
    send_message: "Envoyer un message",
    attach_file: "Joindre un fichier",
    text_size: "Modifier la taille du texte",
    microphone: "Enregistrer un message vocal",
    send: "Envoyer le message au chatbot",
    attachments_processing:
      "Les pièces jointes sont en cours de traitement. Veuillez attendre avant d'envoyer un autre message.",
    tts_speak_message: "Écouter le message",
    copy: "Copier",
    regenerate: "Régénérer",
    regenerate_response: "Régénérer la réponse",
    good_response: "Bonne réponse",
    more_actions: "Plus d'actions",
    fork: "Dupliquer",
    delete: "Supprimer",
    cancel: "Annuler",
    edit_prompt: "Modifier le prompt",
    edit_response: "Modifier la réponse",
    preset_reset_description:
      "Efface l'historique du chat actuel et commence une nouvelle conversation.",
    add_new_preset: "Ajouter une nouvelle commande preset",
    command: "Commande",
    your_command: "Votre commande",
    placeholder_prompt: "Quel est le prompt pour cette commande ?",
    description: "Description",
    placeholder_description: "Décrivez ce que fait cette commande",
    save: "Sauvegarder",
    small: "Petit",
    normal: "Normal",
    large: "Grand",
    workspace_llm_manager: {
      search: "Rechercher des modèles",
      loading_workspace_settings:
        "Chargement des paramètres de l'espace de travail...",
      available_models: "Modèles disponibles pour {{provider}}",
      available_models_description:
        "Sélectionnez un modèle à utiliser pour cet espace de travail.",
      save: "Sauvegarder",
      saving: "Sauvegarde...",
      missing_credentials: "Identifiants manquants",
      missing_credentials_description:
        "Vous devez configurer vos identifiants de fournisseur LLM avant de pouvoir sélectionner un modèle.",
    },
    submit: "Soumettre",
    edit_info_user:
      '"Soumettre" permet de régénérer la réponse de l\'IA. "Enregistrer" met uniquement à jour votre message.',
    edit_info_assistant:
      "Vos modifications seront enregistrées directement dans cette réponse.",
    see_less: "Voir moins",
    see_more: "Voir plus",
    tools: "Outils",
    text_size_label: "Taille du texte",
    select_model: "Sélectionner le modèle",
    sources: "Sources",
    document: "Document",
    similarity_match: "match",
    source_count_one: "{{count}} référence",
    source_count_other: "Références à {{count}}",
    add_new: "Ajouter",
    edit: "Modifier",
    publish: "Publier",
    stop_generating: "Arrêtez de générer des réponses",
    slash_commands: "Commandes abrégées",
    agent_skills: "Compétences des agents",
    manage_agent_skills: "Gérer les compétences des agents",
    agent_skills_disabled_in_session:
      "Il n'est pas possible de modifier les compétences pendant une session avec un agent actif. Utilisez la commande `/exit` pour terminer la session en premier.",
    start_agent_session: "Démarrer la session de l'agent",
    use_agent_session_to_use_tools:
      'Vous pouvez utiliser des outils via le chat en lançant une session avec un agent en utilisant le préfixe "@agent" au début de votre requête.',
    agent_invocation: {
      model_wants_to_call: "Le modèle souhaite passer un appel.",
      approve: "Approuver",
      reject: "Refuser",
      always_allow: "Il est toujours important de {{skillName}}",
      tool_call_was_approved: "La demande d'outils a été approuvée.",
      tool_call_was_rejected:
        "La demande d'utilisation de l'outil a été rejetée.",
      clarifying_skip: "Laissez l'agent décider.",
      clarifying_submit: "Soumettre",
      clarifying_skipped: "Vous laissez l'agent prendre la décision.",
      clarifying_timeout: "Aucune réponse n'a été soumise dans les délais.",
      clarifying_pagination: "{{current}} de {{total}}",
      clarifying_prev_aria: "Question précédente",
      clarifying_next_aria: "Prochaine question",
      clarifying_close_aria: "Fermer et passer au suivant",
      clarifying_other: "Autres",
      clarifying_other_placeholder: "Saisissez votre réponse",
      batch_progress: "{{answered}} de {{total}} a répondu",
      batch_skip_this: "Sautez/Ignorez",
      batch_submit_all: "Soumettre tout",
      batch_next: "Suivant",
      answer_skipped: "[l'utilisateur a manqué]",
      email: {
        send_title: "Envoyer l'e-mail",
        reply_title: "Envoyer la réponse",
        draft_title: "Créer un brouillon",
        draft_reply_title: "Créer un brouillon de réponse",
        update_draft_title: "Mettre à jour le brouillon",
        send_draft_title: "Envoyer le brouillon",
        via_provider: "via {{provider}}",
        to: "À :",
        subject: "Objet :",
        add_recipient: "Ajouter un destinataire",
        remove_recipient: "Retirer {{email}}",
        edit: "Modifier",
        done: "Terminé",
        deny: "Refuser",
        sent_to: "À {{recipients}}",
        sent: "Envoyé",
        saved_to: "Brouillon enregistré · À {{recipients}}",
        saved: "Brouillon enregistré",
        attachment_one: "{{count}} pièce jointe",
        attachment_other: "{{count}} pièces jointes",
        not_sent_denied: "Non envoyé · l'agent a reçu l'ordre d'arrêter",
        not_sent_timeout: "Non envoyé · aucune réponse à temps",
        not_saved_denied: "Non enregistré · l'agent a reçu l'ordre d'arrêter",
        not_saved_timeout: "Non enregistré · aucune réponse à temps",
        show_preview: "Afficher l'e-mail",
        hide_preview: "Masquer l'e-mail",
      },
    },
    custom_skills: "Compétences spécifiques",
    agent_flows: "Flux des agents",
    no_tools_found: "Aucun outil correspondant n'a été trouvé.",
    loading_mcp_servers: "Chargement des serveurs MCP...",
    app_integrations: "Intégrations d'applications",
    sub_skills: "Compétences spécifiques",
    memories: {
      title: "Souvenirs",
      empty:
        "Aucun souvenir pour le moment. Vous pouvez demander à l'agent de retenir quelque chose ou",
      empty_cta: "créer un nouveau souvenir",
      tab_workspace: "Espace de travail",
      tab_global: "Global",
      auto_extraction: {
        label: "Souvenirs automatisés",
        description:
          "Faites en sorte que votre assistant crée automatiquement des souvenirs en arrière-plan.",
      },
      menu: {
        edit: "Modifier",
        delete: "Supprimer",
        move_to_global: "Passer à l'échelle mondiale",
        move_to_workspace: "Passer à l'espace de travail",
      },
      modal: {
        create_title: "Créer un souvenir",
        edit_title: "Modifier la mémoire",
        create_description:
          "Les souvenirs doivent être exprimés sous une seule et concise phrase. Par exemple : « L'utilisateur préfère Python à JavaScript ».",
        edit_description: "Mettez à jour le contenu de cette mémoire.",
        label: "Mémoire",
        placeholder:
          "Par exemple, le nom de l'utilisateur est Joe, l'utilisateur travaille sur AnythingLLM, etc.",
        create: "Créer",
        save: "Enregistrer",
        cancel: "Annuler",
      },
    },
    stt_unsupported:
      "L'accès au microphone n'est pas pris en charge dans ce navigateur.",
    stt_mic_denied:
      "Impossible d'accéder au microphone. Veuillez accorder les autorisations et réessayer.",
    stt_transcription_failed: "La transcription a échoué : {{error}}",
    export: "Exporter la conversation au format...",
    exporting: "Exportation...",
    preset_img_description:
      "Générer une image à partir d'une requête textuelle.",
    generating_response: "Générer une réponse",
    response_failed: "Impossible de répondre au message.",
    response_failed_reason: "Raison : {{reason}}",
    thought_in_progress: "Le modèle réfléchit…",
    thoughts: "Réflexions",
    leave_generating: {
      title: "Arrêter de générer une réponse ?",
      description:
        "Vous allez bientôt quitter cette conversation. Cela empêchera le modèle de générer une réponse et il ne sera plus possible de récupérer la conversation.",
      cancel: "Annuler",
      confirm: "Continuer",
    },
    context_window: {
      title: "Fenêtre de contexte",
      usage: "{{used}} / {{window}} tokens",
      estimates: "Le nombre de tokens est une estimation.",
      parts: {
        system: "Prompt système",
        tools: "Définitions des outils",
        chat: "Messages de la conversation",
        files: "Fichiers et documents",
        other: "Autres (résultats des outils et de recherche, souvenirs)",
      },
      attached_files: "Fichiers joints ({{count}})",
      tokens: "{{tokens}} tokens",
      no_files: "Aucun fichier joint",
    },
  },
  profile_settings: {
    edit_account: "Modifier le compte",
    profile_picture: "Photo de profil",
    remove_profile_picture: "Supprimer la photo de profil",
    username: "Nom d'utilisateur",
    new_password: "Nouveau mot de passe",
    password_description:
      "Le mot de passe doit contenir au moins 8 caractères.",
    cancel: "Annuler",
    update_account: "Mettre à jour le compte",
    theme: "Thème",
    language: "Langue",
    failed_upload: "Échec du téléchargement de l'image : {{error}}",
    upload_success: "Image téléchargée avec succès.",
    failed_remove: "Échec de la suppression de l'image : {{error}}",
    profile_updated: "Profil mis à jour avec succès.",
    failed_update_user: "Échec de la mise à jour de l'utilisateur : {{error}}",
    account: "Compte",
    support: "Support",
    signout: "Déconnexion",
  },
  customization: {
    interface: {
      title: "Interface",
      description: "Personnalisez l'apparence de l'interface utilisateur.",
    },
    branding: {
      title: "Personnalisation de la marque",
      description: "Personnalisez les éléments de marque de votre instance.",
      tabs: {
        identity: "Identité",
        colors: "Couleurs",
        sidebar: "Barre latérale",
        browser: "Navigateur",
      },
    },
    chat: {
      title: "Chat",
      description: "Personnalisez le comportement du chat.",
      auto_submit: {
        title: "Soumission automatique",
        description:
          "Soumet automatiquement le message lorsque vous utilisez la reconnaissance vocale.",
      },
      auto_speak: {
        title: "Lecture automatique",
        description: "Lit automatiquement les réponses de l'IA à haute voix.",
      },
      spellcheck: {
        title: "Correction orthographique",
        description:
          "Active la correction orthographique dans la zone de saisie du chat.",
      },
    },
    items: {
      theme: {
        title: "Thème",
        description: "Sélectionnez votre thème d'interface préféré.",
      },
      "show-scrollbar": {
        title: "Afficher la barre de défilement",
        description: "Affiche la barre de défilement dans l'interface de chat.",
      },
      "support-email": {
        title: "E-mail de support",
        description:
          "Définissez l'adresse e-mail de support affichée aux utilisateurs.",
      },
      "app-name": {
        title: "Nom de l'application",
        description: "Définissez le nom affiché dans l'interface.",
      },
      "display-language": {
        title: "Langue d'affichage",
        description: "Sélectionnez la langue de l'interface utilisateur.",
      },
      logo: {
        title: "Logo",
        description: "Téléchargez votre logo personnalisé.",
        add: "Ajouter un logo personnalisé",
        recommended: "Taille recommandée : 800 x 200",
        remove: "Supprimer",
        replace: "Remplacer",
      },
      "browser-appearance": {
        title: "Apparence du navigateur",
        description: "Personnalisez l'apparence de l'onglet du navigateur.",
        tab: {
          title: "Titre de l'onglet",
          description:
            "Définissez le titre affiché dans l'onglet du navigateur.",
        },
        favicon: {
          title: "Favicon",
          description:
            "Définissez l'icône affichée dans l'onglet du navigateur.",
        },
      },
      "sidebar-footer": {
        title: "Pied de page de la barre latérale",
        description:
          "Ajoutez des icônes et des liens personnalisés au pied de page de la barre latérale.",
        icon: "URL de l'icône",
        link: "URL de destination",
      },
      "render-html": {
        title: "Rendu HTML",
        description:
          "Autorise le rendu du contenu HTML dans les réponses du chat.",
      },
      "disable-auto-scroll": {
        title: "Désactiver le défilement automatique",
        description:
          "Désactiver le défilement automatique vers la fin de la conversation lorsqu'un nouveau message est reçu.",
      },
      palette: {
        title: "Palette de couleurs",
        description:
          "Choisissez une palette de couleurs. Elle s'applique au mode clair comme au mode sombre.",
        enforced:
          "Votre administrateur a défini la palette de couleurs pour cette instance.",
        "default-badge": "Par défaut",
      },
      "instance-palettes": {
        title: "Palettes de couleurs",
        description:
          "Cliquez sur une palette pour la définir comme la palette par défaut pour tous les utilisateurs de cette instance. Les palettes personnalisées comprennent une couleur principale, qui colore l'arrière-plan, la barre latérale et le contenu, ainsi qu'une couleur d'accent pour les boutons et les liens.",
        new: "Nouvelle palette",
        edit: "Modifier la palette",
        delete: "Supprimer la palette",
        name: "Nom de la palette",
        "name-required": "Donnez un nom à la palette.",
        colors: {
          main: "Couleur principale",
          accent: "Couleur d'accent",
        },
        "preview-note":
          "Les modifications sont prévisualisées dans toute l'application et enregistrées lorsque vous cliquez sur « Terminé ».",
        done: "Terminé",
        cancel: "Annuler",
        enforce: "Appliquer la palette par défaut",
        "enforce-description":
          "Tous les utilisateurs de cette instance utilisent la palette par défaut et ne peuvent pas la modifier.",
        "save-failed":
          "Impossible d'enregistrer les palettes de couleurs : {{error}}",
      },
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "Créer un agent",
      editWorkspace: "Modifier l'espace de travail",
      uploadDocument: "Télécharger un document",
    },
    greeting: "Comment puis-je vous aider aujourd'hui ?",
    greetings: {
      anytime: {
        working_on: "Sur quoi travaillons-nous ?",
        on_your_mind: "Qu'avez-vous en tête ?",
        where_to_start: "Par où commençons-nous ?",
        ready: "Prêt quand vous l'êtes.",
        think_it_through: "Prenons le temps d'y réfléchir.",
      },
      morning: {
        good_morning: "Bonjour",
        first_today: "Bonjour. Par quoi commence-t-on aujourd'hui ?",
        fresh_start: "Nouveau départ. Par où commencer ?",
      },
      afternoon: {
        good_afternoon: "Bon après-midi",
        tackling: "Bon après-midi. À quoi s'attaque-t-on ?",
        next_on_list: "Quelle est la suite de la liste ?",
        keep_moving: "Gardons le rythme.",
      },
      evening: {
        good_evening: "Bonsoir",
        finish_strong: "Bonsoir. Finissons en beauté.",
      },
      night: {
        midnight_oil: "Vous travaillez tard ?",
        late_one: "Longue soirée ? Prenons le temps d'y réfléchir.",
        still_up: "Encore debout ? Prêt quand vous l'êtes.",
      },
    },
  },
  "keyboard-shortcuts": {
    title: "Raccourcis clavier",
    shortcuts: {
      settings: "Ouvrir les paramètres",
      workspaceSettings: "Paramètres de l'espace de travail",
      home: "Retour à l'accueil",
      workspaces: "Afficher les espaces de travail",
      apiKeys: "Gérer les clés API",
      llmPreferences: "Préférences LLM",
      chatSettings: "Paramètres du chat",
      help: "Afficher l'aide",
      showLLMSelector: "Afficher le sélecteur de LLM",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "Prompt publié avec succès !",
        success_description:
          "Votre prompt système a été publié sur le Community Hub.",
        success_thank_you: "Merci pour votre contribution !",
        view_on_hub: "Voir sur le Hub",
        modal_title: "Publier le prompt système",
        name_label: "Nom",
        name_description: "Un nom descriptif pour votre prompt.",
        name_placeholder: "Mon super prompt",
        description_label: "Description",
        description_description:
          "Décrivez ce que fait votre prompt et comment l'utiliser.",
        tags_label: "Tags",
        tags_description:
          "Ajoutez des tags pour aider les autres à trouver votre prompt.",
        tags_placeholder: "productivité, rédaction, code...",
        visibility_label: "Visibilité",
        public_description: "Visible par tous sur le Community Hub.",
        private_description: "Visible uniquement par vous.",
        publish_button: "Publier",
        submitting: "Publication...",
        prompt_label: "Prompt",
        prompt_description: "Le contenu de votre prompt système.",
        prompt_placeholder: "Vous êtes un assistant IA utile...",
      },
      agent_flow: {
        success_title: "Flux d'agent publié avec succès !",
        success_description:
          "Votre flux d'agent a été publié sur le Community Hub.",
        success_thank_you: "Merci pour votre contribution !",
        view_on_hub: "Voir sur le Hub",
        modal_title: "Publier le flux d'agent",
        name_label: "Nom",
        name_description: "Un nom descriptif pour votre flux d'agent.",
        name_placeholder: "Mon flux d'agent",
        description_label: "Description",
        description_description:
          "Décrivez ce que fait votre flux d'agent et comment l'utiliser.",
        tags_label: "Tags",
        tags_description:
          "Ajoutez des tags pour aider les autres à trouver votre flux.",
        tags_placeholder: "automatisation, productivité...",
        visibility_label: "Visibilité",
        submitting: "Publication...",
        submit: "Soumettre",
        privacy_note:
          "Les flux d'agents peuvent contenir des informations sensibles. Vérifiez le contenu avant de le rendre public.",
      },
      generic: {
        unauthenticated: {
          title: "Connexion requise",
          description:
            "Vous devez vous connecter à votre compte AnythingLLM pour publier sur le Community Hub.",
          button: "Se connecter",
        },
      },
      slash_command: {
        success_title: "Commande publiée avec succès !",
        success_description:
          "Votre commande slash a été publiée sur le Community Hub.",
        success_thank_you: "Merci pour votre contribution !",
        view_on_hub: "Voir sur le Hub",
        modal_title: "Publier la commande slash",
        name_label: "Nom",
        name_description: "Un nom descriptif pour votre commande.",
        name_placeholder: "Ma commande",
        description_label: "Description",
        description_description:
          "Décrivez ce que fait votre commande et comment l'utiliser.",
        tags_label: "Tags",
        tags_description:
          "Ajoutez des tags pour aider les autres à trouver votre commande.",
        tags_placeholder: "productivité, résumé...",
        visibility_label: "Visibilité",
        public_description: "Visible par tous sur le Community Hub.",
        private_description: "Visible uniquement par vous.",
        publish_button: "Publier",
        submitting: "Publication...",
        prompt_label: "Prompt",
        prompt_description: "Le prompt exécuté par cette commande.",
        prompt_placeholder: "Saisissez votre prompt ici...",
      },
    },
  },
  security: {
    title: "Sécurité",
    multiuser: {
      title: "Mode multi-utilisateurs",
      description:
        "Configurez votre instance pour prendre en charge votre équipe en activant le mode multi-utilisateurs.",
      enable: {
        "is-enable": "Le mode multi-utilisateurs est activé",
        enable: "Activer le mode multi-utilisateurs",
        description:
          "Par défaut, vous serez le seul administrateur. En tant qu'administrateur, vous devrez créer des comptes pour tous les nouveaux utilisateurs ou administrateurs. Ne perdez pas votre mot de passe car seul un utilisateur administrateur peut réinitialiser les mots de passe.",
        username: "Nom d'utilisateur du compte administrateur",
        password: "Mot de passe du compte administrateur",
      },
    },
    password: {
      title: "Protection par mot de passe",
      description:
        "Protégez votre instance AnythingLLM avec un mot de passe. Si vous oubliez ce mot de passe, il n'y a pas de méthode de récupération, donc assurez-vous de le sauvegarder.",
      "password-label": "Mot de passe de l'instance",
    },
  },
  home: {
    welcome: "Bienvenue",
    chooseWorkspace:
      "Choisissez un espace de travail pour commencer à chatter!",
    notAssigned:
      "Vous n'êtes actuellement pas affecté à aucun espace de travail.\nPour accéder à un espace de travail, veuillez contacter votre administrateur.",
    goToWorkspace: 'Aller à "{{workspace}}"',
  },
  telegram: {
    title: "Bot Telegram",
    description:
      "Connectez votre instance de AnythingLLM à Telegram afin de pouvoir communiquer avec vos espaces de travail depuis n'importe quel appareil.",
    setup: {
      step1: {
        title: "Étape 1 : Créez votre bot Telegram",
        description:
          "Ouvrez @BotFather sur Telegram, envoyez `/newbot` à <code>@BotFather</code>, suivez les instructions, et copiez le jeton API.",
        "open-botfather": "Ouvrir BotFather",
        "instruction-1": "1. Ouvrez le lien ou numérisez le code QR.",
        "instruction-2":
          "2. Envoyer <code>/newbot</code> à <code>@BotFather</code>",
        "instruction-3":
          "3. Choisissez un nom et un nom d'utilisateur pour votre bot.",
        "instruction-4": "4. Copiez le jeton API que vous recevez.",
      },
      step2: {
        title: "Étape 2 : Connectez votre bot",
        description:
          "Collez le jeton API que vous avez reçu de @BotFather et sélectionnez un espace de travail par défaut pour que votre bot puisse communiquer.",
        "bot-token": "Token Bot",
        connecting: "Connexion...",
        "connect-bot": "Bot de connexion",
      },
      security: {
        title: "Paramètres de sécurité recommandés",
        description:
          "Pour une sécurité supplémentaire, configurez ces paramètres via @BotFather.",
        "disable-groups": "— Empêcher l'ajout de bots aux groupes",
        "disable-inline":
          "— Empêcher l'utilisation de bots dans les recherches en ligne.",
        "obscure-username":
          "Utilisez un nom d'utilisateur de bot non évident pour réduire sa visibilité.",
      },
      "toast-enter-token": "Veuillez saisir un jeton de bot.",
      "toast-connect-failed": "Échec de la connexion du bot.",
    },
    connected: {
      status: "Connecté",
      "status-disconnected":
        "Non connecté – le jeton pourrait être expiré ou invalide.",
      "placeholder-token": "Coller le nouveau jeton de bot...",
      reconnect: "Reconnexion",
      workspace: "Espace de travail",
      "bot-link": "Lien vers le bot",
      "voice-response": "Réponse vocale",
      disconnecting: "Déconnexion...",
      disconnect: "Déconnecter",
      "voice-text-only": "Texte uniquement",
      "voice-mirror":
        "Écho (répondre par la voix lorsque l'utilisateur envoie une voix)",
      "voice-always":
        "Toujours inclure une voix (envoyer un enregistrement audio avec chaque réponse)",
      "toast-disconnect-failed": "Échec de la déconnexion du robot.",
      "toast-reconnect-failed": "Échec de la reconnexion du bot.",
      "toast-voice-failed": "Impossible de mettre à jour le mode vocal.",
      "toast-approve-failed": "Échec de la validation de l'utilisateur.",
      "toast-deny-failed": "Impossible de refuser l'accès à l'utilisateur.",
      "toast-revoke-failed": "Impossible de supprimer l'utilisateur.",
    },
    users: {
      "pending-description":
        "Utilisateurs en attente de vérification. Correspondez le code de correspondance affiché ici avec celui qui apparaît dans leur conversation Telegram.",
      unknown: "Inconnu",
    },
  },
  scheduledJobs: {
    title: "Tâches planifiées",
    enableNotifications:
      "Activer les notifications du navigateur pour les résultats de recherche d'emploi.",
    description:
      "Créez des tâches d'IA récurrentes qui s'exécutent selon un calendrier. Chaque tâche exécute une requête avec des outils optionnels et enregistre le résultat pour examen ultérieur.",
    newJob: "Nouvelle offre d'emploi",
    loading: "Chargement...",
    emptyTitle: "Aucune tâche planifiée pour le moment.",
    emptySubtitle: "Créez-en un pour commencer.",
    table: {
      name: "Nom",
      schedule: "Calendrier",
      status: "État",
      lastRun: "Dernière course",
      nextRun: "Prochaine course",
      actions: "Actions",
    },
    confirmDelete:
      "Êtes-vous certain de vouloir supprimer cette tâche planifiée ?",
    toast: {
      deleted: "Emploi supprimé",
      triggered: "La tâche a été exécutée avec succès.",
      triggerFailed: "N'a pas réussi à lancer la tâche",
      triggerSkipped: "Le projet est déjà en cours.",
      killed: "La tâche a été exécutée avec succès.",
      killFailed: "Impossible d'arrêter le travail.",
    },
    row: {
      neverRun: "Ne jamais courir",
      viewRuns: "Afficher les résultats",
      runNow: "Partons maintenant",
      enable: "Activer",
      disable: "Désactiver",
      edit: "Modifier",
      delete: "Supprimer",
    },
    modal: {
      titleEdit: "Modifier la tâche planifiée",
      titleNew: "Nouvelle tâche planifiée",
      nameLabel: "Nom",
      namePlaceholder: 'par exemple, "Résumé quotidien des actualités"',
      promptLabel: "Demande",
      promptPlaceholder: "L'instruction de s'exécuter à chaque exécution...",
      scheduleLabel: "Calendrier",
      modeBuilder: "Constructeur",
      modeCustom: "Personnalisé",
      cronPlaceholder: "Expression de temps (par exemple, 0 9 * * *)",
      currentSchedule: "Planning actuel :",
      toolsLabel: "Outils (facultatifs)",
      toolsDescription:
        "Sélectionnez les outils d'agent que cette tâche peut utiliser. Si aucun outil n'est sélectionné, la tâche s'exécutera sans aucun outil.",
      toolsSearch: "Rechercher",
      toolsNoResults: "Aucun outil ne correspond",
      required: "Nécessaire",
      requiredFieldsBanner:
        "Veuillez remplir tous les champs obligatoires afin de créer l'annonce.",
      cancel: "Annuler",
      saving: "Économiser...",
      updateJob: "Mettre à jour l'emploi",
      createJob: "Créer un emploi",
      jobUpdated: "Poste mis à jour",
      jobCreated: "Emploi créé",
    },
    builder: {
      fallbackWarning:
        'Cette expression ne peut pas être modifiée visuellement. Pour la conserver, passez en mode "Personnalisé". Sinon, modifiez tout ce qui se trouve en dessous pour la remplacer.',
      run: "Courir",
      frequency: {
        minute: "chaque minute",
        hour: "par heure",
        day: "quotidien",
        week: "hebdomadaire",
        month: "mensuel",
      },
      every: "Chaque",
      minuteOne: "1 minute",
      minuteOther: "{{count}} minutes",
      atMinute: "À la minute",
      pastEveryHour: "chaque heure",
      at: "À",
      on: "Sur",
      onDay: "Un jour",
      ofEveryMonth: "chaque mois",
      weekdays: {
        sun: "Soleil",
        mon: "Moi",
        tue: "Mardi",
        wed: "Mercredi",
        thu: "Jeudi",
        fri: "Vendredi",
        sat: "Samedi",
      },
    },
    runHistory: {
      back: "Retour à la liste des offres d'emploi",
      title: "Historique des exécutions : {{name}}",
      schedule: "Calendrier :",
      emptyTitle: "Aucun résultat pour cette tâche.",
      emptySubtitle:
        "Exécutez la tâche immédiatement et consultez les résultats.",
      runNow: "Partir maintenant",
      table: {
        status: "Statut",
        started: "Débuté",
        duration: "Durée",
        error: "Erreur",
      },
      stopJob: "Arrêter le travail",
    },
    runDetail: {
      loading: "Affichage des détails de la course...",
      notFound: "La commande n'a pas été trouvée.",
      back: "Retour",
      unknownJob: "Poste non spécifié",
      runHeading: "{{name}} — Exécution n°{{id}}",
      duration: "Durée : {{value}}",
      creating: "Créer...",
      threadFailed: "Impossible de créer le thread.",
      sections: {
        prompt: "Demande",
        error: "Erreur",
        thinking: "Pensées ({{count}})",
        toolCalls: "Appels aux outils ({{count}})",
        files: "Fichiers ({{count}})",
        response: "Réponse",
        metrics: "Indicateurs",
      },
      metrics: {
        promptTokens: "Mots-clés de requête:",
        completionTokens: "Jetons de complétion :",
      },
      stopJob: "Arrêter le travail",
      killing: "Arrêt...",
      continueInThread: "Continuer la conversation",
    },
    toolCall: {
      arguments: "Arguments:",
      showResult: "Afficher le résultat",
      hideResult: "Masquer le résultat",
    },
    file: {
      unknown: "Fichier inconnu",
      download: "Télécharger",
      downloadFailed: "Échec du téléchargement du fichier",
      types: {
        powerpoint: "PowerPoint",
        pdf: "Document au format PDF",
        word: "Document Word",
        spreadsheet: "Tableur",
        generic: "Fichier",
      },
    },
    status: {
      completed: "Terminé",
      failed: "Échoué",
      timed_out: "Temps écoulé",
      running: "Course à pied",
      queued: "En attente",
    },
  },
  "model-router": {
    title: "Routeurs modèles",
    description:
      "Les routeurs modèles vous permettent de définir des règles pour acheminer automatiquement les messages de chat vers différents fournisseurs et modèles de LLM, en fonction de conditions spécifiques.",
    table: {
      name: "Nom",
      fallback: "Plan de secours",
      rules: "Règles",
      workspaces: "Espaces de travail",
    },
    "no-routers": "Aucun routeur modèle disponible pour le moment.",
    "empty-description":
      "Aucun routeur n'est configuré pour le moment. Créez-en un pour commencer.",
    "new-router-button": "Nouveau routeur",
    "delete-confirm":
      'Êtes-vous certain de vouloir supprimer le routeur "{{name}}" ?\nCela supprimera toutes ses règles et déconnectera tous les espaces de travail qui l\'utilisent.\n\nCette action est irréversible.',
    "toast-deleted": "Routeur supprimé",
    "toast-delete-failed": "Échec de la suppression du routeur : {{error}}",
    "new-router": {
      title: "Créer un nouveau routeur",
      name: "Nom",
      "name-placeholder": "par exemple, Optimiseur de coûts",
      description: "Description",
      "description-placeholder": "Description facultative",
      "fallback-label": "Prestataire principal et modèle",
      "fallback-description":
        "Utilisé lorsque aucune règle de routage ne correspond. Il est également utilisé pour évaluer les règles classifiées par un modèle de langage.",
      "cooldown-label": "Durée de recharge (secondes)",
      "cooldown-help":
        "Combien de temps la décision de routage est-elle mise en cache avant de réévaluer les règles ? Définissez cette valeur sur 0 pour désactiver la mise en cache.",
      "name-required": "Le nom est obligatoire.",
      "fallback-required":
        "Le fournisseur principal et le modèle sont obligatoires.",
      cancel: "Annuler",
      create: "Créer un routeur",
    },
    "edit-router": {
      "back-to-routers": "Retour aux routeurs modèles",
      title: "Modifier le routeur : {{name}}",
      save: "Enregistrer les modifications",
      "toast-update-failed": "Impossible de mettre à jour le routeur.",
    },
    rules: {
      title: "Règles de routage",
      "title-with-name": "Règles du routeur : {{name}}",
      description:
        "Définir les règles qui déterminent quand et comment les messages de chat sont envoyés à des fournisseurs et des modèles spécifiques.",
      "add-rule": "Ajouter une règle",
      "delete-confirm": 'Supprimer la règle "{{title}}"?',
      "toast-delete-failed": "Impossible de supprimer la règle.",
      "toast-reorder-failed":
        "Erreur lors de la tentative de réappliquer les règles.",
      "no-rules": "Aucune règle établie pour le moment.",
      "empty-description":
        "Ajoutez une règle pour diriger automatiquement les messages de chat vers des fournisseurs et des modèles spécifiques.",
      "new-rule-button": "Nouvelle règle",
      "calculated-section-label": "Règles calculées – évaluées en priorité",
      "llm-section-label":
        "Règles LLM – évaluées par lots si aucune règle calculée ne correspond",
      "llm-rule-body":
        'Correspondance avec <desc>"{{description}}"</desc> puis redirection vers <route>{{route}}</route>',
      "calculated-no-conditions":
        "Aucune condition – itinéraire vers <route>{{route}}</route>",
      "calculated-single-condition":
        'Si <prop>{{property}}</prop> {{comparator}} <val>"{{value}}"</val> alors, rediriger vers <route>{{route}}</route>',
      "calculated-multi-condition":
        "Si {{quantifier}} de <cond>{{conditions}}</cond> alors, suivre le chemin vers <route>{{route}}</route>",
      "comparator-contains": "contient",
      "comparator-matches": "matchs",
      "comparator-between": "entre",
      "badge-llm": "Modèle de langage de grande taille",
      "badge-calculated": "Calculé",
      "aria-drag-to-reorder": "Faites glisser pour réorganiser",
      "aria-edit-rule": "Modifier la règle",
      "aria-delete-rule": "Supprimer la règle",
      "quantifier-any": "CHACUN",
      "quantifier-all": "TOUT",
    },
    "rule-form": {
      "title-label": "Titre",
      "rule-type": "Type de règle",
      "property-label": "Propriété",
      "property-select": "Sélectionner",
      "comparator-label": "Comparateur",
      "comparator-select": "Sélectionner",
      "value-label": "Valeur",
      "add-condition": "Ajouter une condition",
      "remove-condition": "Supprimer la condition",
      "conditions-incomplete":
        "La condition {{index}} est incomplète — veuillez remplir les champs propriété, comparateur et valeur.",
      "match-description-label": "Description du match",
      "match-description-placeholder":
        "Par exemple, l'utilisateur pose des questions sur des sujets juridiques, des contrats ou la conformité.",
      "match-description-help":
        "Décrivez la situation dans laquelle vous souhaitez que cette règle s'applique. Votre modèle de langage évaluera cette description pour déterminer si elle doit être utilisée.",
      "route-to-label": "Itinéraire vers le prestataire et modèle",
      "route-to-description":
        "Lorsque cette règle s'applique, utilisez ce fournisseur/modèle.",
      cancel: "Annuler",
      saving: "Économiser...",
      "update-rule": "Règle de mise à jour",
      "create-rule": "Créer une règle",
      "title-required": "Le titre est obligatoire.",
      "toast-save-failed": "Échec de la sauvegarde de la règle.",
      "type-calculated-label": "Calculé",
      "type-calculated-description":
        "Correspondance basée sur des propriétés du message, telles que le contenu, le nombre de tokens ou l'heure de la journée.",
      "type-llm-label": "Catégorisation LLM",
      "type-llm-description":
        "Utilisez un modèle de langage pour classer le message en fonction d'une description que vous fournissez.",
      "prop-prompt-content": "Contenu demandé",
      "prop-token-count": "Nombre de jetons de conversation",
      "prop-message-count": "Nombre de messages de conversation",
      "prop-current-hour": "Heure actuelle (de 0 à 23)",
      "prop-has-image": "Possède une image associée",
      "cmp-contains": "contient",
      "cmp-matches-regex": "expressions régulières (regex)",
      "cmp-equals": "égale à",
      "cmp-not-equals": "n'est pas égal à",
      "cmp-greater-than": "supérieur à",
      "cmp-greater-than-or-equal": "supérieur ou égal",
      "cmp-less-than": "inférieur à",
      "cmp-less-than-or-equal": "inférieur ou égal",
      "cmp-between": "entre (y compris)",
      "placeholder-between-hour": "par exemple, 9h17 (de 9h00 à 17h00)",
      "placeholder-between-numeric": "par exemple, 10,50",
      "placeholder-hour": "par exemple, 18 (0-23)",
      "placeholder-message-count": "par exemple, 10",
      "placeholder-numeric": "par exemple, 4000",
      "placeholder-contains": "par exemple, code, Python, Rust",
      "placeholder-matches": "par exemple, /\\bpython\\b/i",
      "placeholder-default": "par exemple, code",
      "help-contains":
        "Liste séparée par des virgules — correspond si la requête contient l'une des valeurs (sans tenir compte de la casse).",
      "help-matches":
        "Modèle d'expression régulière. Utilisez `/pattern/ et les drapeaux appropriés pour tenir compte de la casse (par défaut, la casse n'est pas prise en compte).",
      "bool-true": "Vrai",
      "bool-false": "Faux",
    },
    "provider-picker": {
      "select-provider": "Sélectionner le prestataire",
      "setup-required": "(nécessite une configuration préalable)",
      "loading-models": "Chargement des modèles...",
      "select-model": "Sélectionner le modèle",
      "enter-model": "Entrez le nom du modèle",
      "select-provider-first": "Choisissez d'abord un fournisseur.",
      "configure-to-continue": "Configurer {{name}} pour continuer",
      "configure-provider": "Configurer {{name}}",
      "setup-credentials":
        "Entrez les informations nécessaires pour utiliser {{name}} comme destination de routage.",
      cancel: "Annuler",
      "save-settings": "Enregistrer les paramètres",
      "toast-save-failed": "Échec de la sauvegarde des paramètres : {{error}}",
    },
    "router-selection": {
      "loading-routers": "Chargement des routeurs personnalisés...",
      "no-routers-prefix-settings": "Aucun routeur configuré pour le moment.",
      "no-routers-prefix-workspace": "Aucun routeur configuré.",
      "no-routers-link": "Créez-en un dans les paramètres du routeur.",
      "model-router-label": "Routeur modèle",
      "select-router": "Choisissez un routeur",
      "select-description":
        "Choisissez le routeur à utiliser pour cet espace de travail.",
      "no-routers-chat":
        "Aucun routeur n'est configuré. Créez-en un dans les paramètres > Fournisseurs d'IA > Routeur de modèle.",
      "rule-count": "({{count}} règles)",
    },
    metrics: {
      "model-router-default": "Routeur modèle",
    },
    chat: {
      "select-router-error": "Choisissez un routeur",
      "invalid-model": "Sélection de modèle non valide",
      "routed-to": "Dirigé vers <route>{{model}}</route>",
      "routed-to-rule":
        "Dirigé vers <route>{{model}}</route> via <rule>{{ruleTitle}}</rule>",
    },
  },
  imageGeneration: {
    title: "Préférences de génération d'images",
    description:
      "Configurer le fournisseur utilisé pour générer des images à partir de la commande `/img`.",
    provider: "Fournisseur de génération d'images",
    card: {
      "failed-to-load": "L'image n'a pas pu être chargée.",
      "alt-text": "Image générée",
      edit: "Modifier",
      download: "Télécharger",
    },
    pending: {
      heading: "Génération de votre image…",
      description:
        "Cela peut prendre un certain temps. Il apparaîtra ici dès qu'il sera prêt.",
      aborted: "La génération d'images a été interrompue.",
    },
  },
  roles: {
    title: "Rôles",
    description:
      "Chaque utilisateur a un rôle. Les rôles intégrés ne peuvent pas être modifiés. Un rôle personnalisé peut discuter dans les espaces de travail auxquels ses utilisateurs sont ajoutés, ainsi que selon les autorisations que vous choisissez. Seuls les administrateurs peuvent gérer les rôles. Supprimer un rôle personnalisé rattache ses utilisateurs au rôle standard.",
    "new-role": "Nouveau rôle",
    table: {
      role: "Rôle",
      permissions: "Autorisations",
      users: "Utilisateurs",
    },
    "built-in": "Intégré",
    "chat-only": "Chat uniquement.",
    edit: "Modifier",
    delete: "Supprimer",
    "delete-confirm": "Voulez-vous vraiment supprimer le rôle {{role}} ?",
    "delete-users-note":
      "Utilisateurs ayant ce rôle : {{count}}. Ils deviendront des utilisateurs standard.",
    "delete-irreversible": "Cette action est irréversible.",
    deleted: "Rôle supprimé.",
    builtin: {
      admin: {
        label: "Administrateur",
        summary: "Peut tout voir et tout faire dans le système.",
      },
      manager: {
        label: "Gestionnaire",
        summary:
          "Dispose de toutes les autorisations sur les espaces de travail et les utilisateurs. Ne peut pas modifier les connexions LLM, vectorDB, d'embedding ou d'autres connexions.",
      },
      default: {
        label: "Standard",
        summary:
          "Peut uniquement envoyer des chats, avec des fichiers joints, dans les espaces de travail auxquels il est ajouté.",
      },
    },
    modal: {
      "create-title": "Créer un rôle",
      "edit-title": "Modifier le rôle {{role}}",
      name: "Nom du rôle",
      "name-placeholder": "Importateur de documents",
      permissions: "Autorisations",
      "permissions-hint":
        "Les utilisateurs ayant ce rôle peuvent toujours discuter dans les espaces de travail auxquels ils sont ajoutés. Choisissez ce qu'ils peuvent faire d'autre.",
      error: "Erreur : {{error}}",
      cancel: "Annuler",
      save: "Enregistrer le rôle",
      create: "Créer le rôle",
    },
    hint: {
      title: "Autorisations",
      chat: "Peut envoyer des chats dans les espaces de travail auxquels il est ajouté.",
      "no-providers":
        "Ne peut pas modifier les connexions LLM, vectorDB, d'embedding ou d'autres connexions.",
    },
    groups: {
      workspace: {
        title: "Espaces de travail et utilisateurs",
        description:
          "Un gestionnaire dispose de toutes ces autorisations. Un utilisateur standard se contente de joindre des fichiers aux chats.",
      },
      system: {
        title: "Administration du système",
        description:
          "Seuls les administrateurs disposent de ces autorisations par défaut. Accordez-les avec prudence.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Accéder à tous les espaces de travail",
        description:
          "Ouvrir tous les espaces de travail sans y être ajouté. Sans cela, le rôle n'atteint que les espaces de travail dont l'utilisateur est membre, et ses autres autorisations sur les espaces de travail ne s'appliquent qu'à ceux-ci.",
      },
      workspacesCreate: {
        title: "Créer des espaces de travail",
        description:
          "Créer de nouveaux espaces de travail. Le créateur en devient membre.",
      },
      workspacesManage: {
        title: "Gérer les paramètres des espaces de travail",
        description:
          "Modifier les paramètres et le prompt d'un espace de travail, réinitialiser sa base de données vectorielle ou le supprimer.",
      },
      workspacesMembers: {
        title: "Gérer les membres des espaces de travail",
        description:
          "Choisir les utilisateurs qui appartiennent à un espace de travail.",
      },
      documentsAttach: {
        title: "Joindre des fichiers aux chats",
        description:
          "Joindre des fichiers et des images à un chat. Ils ne sont lus que pour ce chat et ne sont pas ajoutés aux documents de l'espace de travail. Les utilisateurs standard disposent de cette autorisation.",
      },
      documentsManage: {
        title: "Gérer les documents de l'espace de travail",
        description:
          "Importer et intégrer des documents dans la base de connaissances d'un espace de travail, les supprimer et utiliser les connecteurs de données. La bibliothèque de documents est partagée : ce rôle voit tous les documents importés sur l'instance.",
      },
      usersManage: {
        title: "Gérer les utilisateurs",
        description:
          "Créer, modifier, suspendre et supprimer des utilisateurs. Ils ne peuvent attribuer que des rôles qui ne disposent pas de plus d'autorisations que les leurs, et ne peuvent jamais modifier un administrateur.",
      },
      invitesManage: {
        title: "Gérer les invitations",
        description: "Créer et désactiver des liens d'invitation.",
      },
      chatsViewAll: {
        title: "Voir tous les chats",
        description:
          "Voir, exporter et supprimer les chats de tous les utilisateurs.",
      },
      customizationManage: {
        title: "Personnaliser l'instance",
        description:
          "Modifier le nom, le logo, les liens de pied de page et les autres paramètres d'apparence de l'instance.",
      },
      browserExtensionManage: {
        title: "Utiliser l'extension de navigateur",
        description:
          "Créer et utiliser des clés API d'extension de navigateur.",
      },
      localModelsManage: {
        title: "Gérer les modèles intégrés",
        description:
          "Télécharger et supprimer des modèles pour le moteur LLM intégré, lorsqu'il est activé.",
      },
      aiProvidersManage: {
        title: "Gérer les fournisseurs d'IA",
        description:
          "Modifier les paramètres du LLM, de la base de données vectorielle, de l'embedder, du découpage de texte, de la génération d'images, de la voix et de la transcription, ainsi que les routeurs de modèles.",
        warning:
          "Cela détermine où sont envoyés tous les chats et documents de l'instance, et expose les paramètres des fournisseurs.",
      },
      defaultSystemPromptManage: {
        title: "Gérer le prompt système par défaut",
        description:
          "Modifier le prompt système avec lequel démarrent les nouveaux espaces de travail.",
      },
      promptVariablesManage: {
        title: "Gérer les variables de prompt système",
        description:
          "Créer, modifier et supprimer des variables de prompt système.",
      },
      agentSkillsManage: {
        title: "Gérer les compétences de l'agent",
        description:
          "Activer et désactiver les compétences de l'agent pour l'instance et les configurer, et gérer les flux d'agents, les serveurs MCP et les compétences importées.",
        warning:
          "Les serveurs MCP et les compétences importées exécutent du code sur le serveur, ce qui se rapproche de l'accès administrateur.",
      },
      communityHubManage: {
        title: "Utiliser le Community Hub",
        description:
          "Connecter l'instance au Community Hub et importer ou publier des éléments.",
        warning:
          "Les compétences d'agent importées exécutent du code sur le serveur.",
      },
      embedsManage: {
        title: "Gérer les widgets de chat intégrés",
        description:
          "Créer, modifier et supprimer des widgets de chat intégrés pour n'importe quel espace de travail, et voir et exporter leurs chats.",
      },
      eventLogsManage: {
        title: "Voir les journaux d'événements",
        description: "Voir et effacer les journaux d'événements de l'instance.",
      },
      apiKeysManage: {
        title: "Gérer les clés API pour développeurs",
        description: "Créer et supprimer des clés API pour développeurs.",
        warning:
          "Une clé API pour développeurs peut tout ce qu'un administrateur peut faire, y compris créer des administrateurs.",
      },
      mobileManage: {
        title: "Gérer AnythingLLM Mobile",
        description:
          "Associer et supprimer des appareils AnythingLLM Mobile. Un appareil associé agit comme l'utilisateur qui l'a associé.",
      },
    },
  },
  retention: {
    title: "Politique de rétention",
    description:
      "Choisissez combien de temps l'historique des chats et les journaux d'événements sont conservés. Une fois par jour, tout ce qui dépasse le délai est supprimé définitivement. Rien n'est supprimé tant que vous n'activez pas une section.",
    "load-failed": "Impossible de charger la politique de rétention.",
    saved: "Politique de rétention enregistrée.",
    "save-failed":
      "Impossible d'enregistrer la politique de rétention : {{error}}",
    expiry: {
      label: "Délai",
      invalid: "Le délai doit être un nombre entier, de 1 jour à 100 ans.",
      units: {
        days: "Jours",
        weeks: "Semaines",
        months: "Mois",
        years: "Années",
      },
      days_one: "{{count}} jour",
      days_other: "{{count}} jours",
    },
    chats: {
      title: "Historique des chats",
      description:
        "S'applique à tous les chats des espaces de travail, y compris les fils, les chats de session API, les chats effacés ou supprimés par un utilisateur et les chats du widget intégré.",
      enable: "Supprimer les anciens chats",
      "expiry-hint": "Les chats plus anciens que ce délai sont supprimés.",
      mode: {
        label: "Comportement de rétention",
        truncate: "Vider (recommandé)",
        "truncate-hint":
          "Efface le prompt, la réponse, les sources et les pièces jointes. Le chat reste sous forme d'enregistrement vide afin que l'utilisation et les métriques restent exactes.",
        delete: "Supprimer",
        "delete-hint":
          "Supprime l'enregistrement complet du chat, y compris les chats qui ont été vidés auparavant.",
      },
      "memories-note":
        "Les souvenirs enregistrés à partir des chats ne sont pas supprimés. Chaque utilisateur gère ses propres souvenirs.",
    },
    "event-logs": {
      title: "Journaux d'événements",
      description:
        "Les journaux d'événements enregistrent des actions comme les connexions, les téléversements de documents et les modifications de paramètres.",
      enable: "Supprimer les anciens journaux d'événements",
      "expiry-hint":
        "Les journaux d'événements plus anciens que ce délai sont supprimés.",
    },
    confirm: {
      title: "Enregistrer la politique de rétention ?",
      "chats-truncate":
        "Les chats de plus de {{expiry}} seront vidés lors de la prochaine exécution.",
      "chats-delete":
        "Les chats de plus de {{expiry}} seront supprimés lors de la prochaine exécution.",
      "event-logs":
        "Les journaux d'événements de plus de {{expiry}} seront supprimés lors de la prochaine exécution.",
      irreversible: "Cette action est irréversible.",
      counting: "Calcul de ce que la prochaine exécution supprimerait...",
      "count-failed":
        "Impossible de calculer ce que la prochaine exécution supprimerait.",
      "affected-chats_one":
        "La prochaine exécution supprimerait {{count}} chat.",
      "affected-chats_other":
        "La prochaine exécution supprimerait {{count}} chats.",
      "affected-event-logs_one":
        "La prochaine exécution supprimerait {{count}} journal d'événements.",
      "affected-event-logs_other":
        "La prochaine exécution supprimerait {{count}} journaux d'événements.",
      cancel: "Annuler",
      confirm: "Enregistrer la politique",
    },
  },
};

export default TRANSLATIONS;
