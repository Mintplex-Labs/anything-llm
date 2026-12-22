// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      getStarted: "Comenzar",
      welcome: "Bienvenido",
    },
    llm: {
      title: "Preferencia de LLM",
      description:
        "AnythingLLM puede funcionar con muchos proveedores de LLM. Este será el servicio que gestionará el chat.",
    },
    userSetup: {
      title: "Configuración de usuario",
      description: "Configura los ajustes de tu usuario.",
      howManyUsers: "¿Cuántos usuarios utilizarán esta instancia?",
      justMe: "Solo yo",
      myTeam: "Mi equipo",
      instancePassword: "Contraseña de la instancia",
      setPassword: "¿Deseas establecer una contraseña?",
      passwordReq: "Las contraseñas deben tener al menos 8 caracteres.",
      passwordWarn:
        "Es importante guardar esta contraseña porque no hay método de recuperación.",
      adminUsername: "Nombre de usuario del administrador",
      adminPassword: "Contraseña de la cuenta de administrador",
      adminPasswordReq: "Las contraseñas deben tener al menos 8 caracteres.",
      teamHint:
        "Por defecto, serás el único administrador. Una vez completada la incorporación, puedes crear e invitar a otros a ser usuarios o administradores. No pierdas tu contraseña, ya que solo los administradores pueden restablecer las contraseñas.",
    },
    data: {
      title: "Manejo de datos y privacidad",
      description:
        "Estamos comprometidos con la transparencia y el control en lo que respecta a tus datos personales.",
      settingsHint:
        "Estos ajustes se pueden reconfigurar en cualquier momento en la configuración.",
    },
    survey: {
      title: "Bienvenido a AnythingLLM",
      description:
        "Ayúdanos a hacer que AnythingLLM se adapte a tus necesidades. Opcional.",
      email: "¿Cuál es tu correo electrónico?",
      useCase: "¿Para qué usarás AnythingLLM?",
      useCaseWork: "Para el trabajo",
      useCasePersonal: "Para uso personal",
      useCaseOther: "Otro",
      comment: "¿Cómo te enteraste de AnythingLLM?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube, etc. - ¡Haznos saber cómo nos encontraste!",
      skip: "Omitir encuesta",
      thankYou: "¡Gracias por tus comentarios!",
    },
  },
  common: {
    "workspaces-name": "Nombre de los espacios de trabajo",
    selection: "Selección de modelo",
    saving: "Guardando...",
    saved: "Guardado",
    save: "Guardar cambios",
    previous: "Página anterior",
    next: "Página siguiente",
    optional: "Opcional",
    yes: "Sí",
    no: "No",
    search: "Buscar",
    username_requirements:
      "El nombre de usuario debe tener entre 2 y 64 caracteres, comenzar con una letra minúscula y solo contener letras minúsculas, números, guiones bajos, guiones y puntos.",
    on: "Sobre",
    none: "Ninguno",
    stopped: "Parado",
    loading: "Cargando",
    refresh: "Renovar; revitalizar",
    noResults: "No se encontraron resultados",
  },
  settings: {
    title: "Ajustes de la instancia",
    invites: "Invitaciones",
    users: "Usuarios",
    workspaces: "Espacios de trabajo",
    "workspace-chats": "Chats del espacio de trabajo",
    customization: "Personalización",
    interface: "Preferencias de la interfaz de usuario",
    branding: "Marca y marca blanca",
    chat: "Chat",
    "api-keys": "API de desarrollador",
    llm: "LLM",
    transcription: "Transcripción",
    embedder: "Incrustador (Embedder)",
    "text-splitting": "División de texto y fragmentación",
    "voice-speech": "Voz y habla",
    "vector-database": "Base de datos vectorial",
    embeds: "Incrustaciones de chat",
    security: "Seguridad",
    "event-logs": "Registros de eventos",
    privacy: "Privacidad y datos",
    "ai-providers": "Proveedores de IA",
    "agent-skills": "Habilidades del agente",
    admin: "Administrador",
    tools: "Herramientas",
    "system-prompt-variables": "Variables de prompt del sistema",
    "experimental-features": "Funciones experimentales",
    contact: "Contactar con soporte",
    "browser-extension": "Extensión del navegador",
    "mobile-app": "AnythingLLM Móvil",
    "community-hub": {
      title: "Centro comunitario",
      trending: "Explora las tendencias más populares",
      "your-account": "Su cuenta",
      "import-item": "Importar artículo",
    },
    channels: "Canales",
    "available-channels": {
      telegram: "Telegram",
    },
    "scheduled-jobs": "Tareas programadas",
    "model-router": "Router de ejemplo",
    "image-generation": "Generación de imágenes",
    roles: "Roles",
    "retention-policy": "Política de retención",
  },
  login: {
    "multi-user": {
      welcome: "Bienvenido a",
      "placeholder-username": "Nombre de usuario",
      "placeholder-password": "Contraseña",
      login: "Iniciar sesión",
      validating: "Validando...",
      "forgot-pass": "Olvidé mi contraseña",
      reset: "Restablecer",
    },
    "sign-in": "Inicia sesión en tu cuenta de {{appName}}.",
    "password-reset": {
      title: "Restablecimiento de contraseña",
      description:
        "Proporciona la información necesaria a continuación para restablecer tu contraseña.",
      "recovery-codes": "Códigos de recuperación",
      "back-to-login": "Volver al inicio de sesión",
    },
  },
  "main-page": {
    quickActions: {
      createAgent: "Crear un agente",
      editWorkspace: "Editar espacio de trabajo",
      uploadDocument: "Cargar un documento",
    },
    greeting: "¿Cómo puedo ayudarte hoy?",
    greetings: {
      anytime: {
        working_on: "¿En qué estamos trabajando?",
        on_your_mind: "¿Qué tienes en mente?",
        where_to_start: "¿Por dónde empezamos?",
        ready: "Listo cuando tú lo estés.",
        think_it_through: "Pensémoslo bien.",
      },
      morning: {
        good_morning: "Buenos días",
        first_today: "Buenos días. ¿Qué hacemos primero hoy?",
        fresh_start: "Un nuevo comienzo. ¿Por dónde arrancamos?",
      },
      afternoon: {
        good_afternoon: "Buenas tardes",
        tackling: "Buenas tardes. ¿Qué abordamos?",
        next_on_list: "¿Qué sigue en la lista?",
        keep_moving: "Sigamos avanzando.",
      },
      evening: {
        good_evening: "Buenas noches",
        finish_strong: "Buenas noches. Terminemos con fuerza.",
      },
      night: {
        midnight_oil: "¿Trabajando hasta tarde?",
        late_one: "¿Noche larga? Pensémoslo bien.",
        still_up: "¿Todavía por aquí? Listo cuando tú lo estés.",
      },
    },
  },
  "new-workspace": {
    title: "Nuevo espacio de trabajo",
    placeholder: "Mi espacio de trabajo",
  },
  "workspaces—settings": {
    general: "Ajustes generales",
    chat: "Ajustes de chat",
    vector: "Base de datos vectorial",
    members: "Miembros",
    agent: "Configuración del agente",
  },
  general: {
    vector: {
      title: "Recuento de vectores",
      description: "Número total de vectores en tu base de datos vectorial.",
    },
    names: {
      description:
        "Esto solo cambiará el nombre para mostrar de tu espacio de trabajo.",
    },
    message: {
      title: "Mensajes de chat sugeridos",
      description:
        "Personaliza los mensajes que se sugerirán a los usuarios de tu espacio de trabajo.",
      add: "Agregar nuevo mensaje",
      save: "Guardar mensajes",
      heading: "Explícame",
      body: "los beneficios de AnythingLLM",
    },
    delete: {
      title: "Eliminar espacio de trabajo",
      description:
        "Elimina este espacio de trabajo y todos sus datos. Esto eliminará el espacio de trabajo para todos los usuarios.",
      delete: "Eliminar espacio de trabajo",
      deleting: "Eliminando espacio de trabajo...",
      "confirm-start": "Estás a punto de eliminar todo tu",
      "confirm-end":
        "espacio de trabajo. Esto eliminará todas las incrustaciones de vectores en tu base de datos vectorial.\n\nLos archivos fuente originales permanecerán intactos. Esta acción es irreversible.",
    },
  },
  chat: {
    llm: {
      title: "Proveedor de LLM del espacio de trabajo",
      description:
        "El proveedor y modelo de LLM específico que se utilizará para este espacio de trabajo. Por defecto, utiliza el proveedor y la configuración de LLM del sistema.",
      search: "Buscar todos los proveedores de LLM",
    },
    model: {
      title: "Modelo de chat del espacio de trabajo",
      description:
        "El modelo de chat específico que se utilizará para este espacio de trabajo. Si está vacío, utilizará la preferencia de LLM del sistema.",
    },
    mode: {
      title: "Modo de chat",
      chat: {
        title: "Chat",
        description:
          'proporcionará respuestas utilizando el conocimiento general del LLM y el contexto del documento encontrado.<br />Deberá utilizar el comando "@agent" para utilizar las herramientas.',
      },
      query: {
        title: "Consulta",
        description:
          'proporcionará respuestas <b>solo</b> si se encuentra el contexto del documento.<br />Deberá utilizar el comando "@agent" para utilizar las herramientas.',
      },
      automatic: {
        description:
          'utilizará automáticamente las herramientas si el modelo y el proveedor admiten la llamada a herramientas nativas. Si no se admite la llamada a herramientas nativas, deberá utilizar el comando "@agent" para utilizar las herramientas.',
        title: "Agente",
      },
    },
    prompt: {
      title: "Prompt del sistema",
      description:
        "El prompt que se utilizará en este espacio de trabajo. Define el contexto y las instrucciones para que la IA genere una respuesta. Debes proporcionar un prompt cuidadosamente elaborado para que la IA pueda generar una respuesta relevante y precisa.",
      history: {
        title: "Historial de prompts del sistema",
        clearAll: "Borrar todo",
        noHistory: "No hay historial de prompts del sistema disponible",
        restore: "Restaurar",
        delete: "Eliminar",
        publish: "Publicar en el Centro de la Comunidad",
        deleteConfirm:
          "¿Estás seguro de que quieres eliminar este elemento del historial?",
        clearAllConfirm:
          "¿Estás seguro de que quieres borrar todo el historial? Esta acción no se puede deshacer.",
        expand: "Expandir",
      },
    },
    refusal: {
      title: "Respuesta de rechazo en modo de consulta",
      "desc-start": "Cuando estés en modo de",
      query: "consulta",
      "desc-end":
        ", es posible que desees devolver una respuesta de rechazo personalizada cuando no se encuentre contexto.",
      "tooltip-title": "¿Por qué veo esto?",
      "tooltip-description":
        "Estás en modo de consulta, que solo utiliza información de tus documentos. Cambia al modo de chat para conversaciones más flexibles, o haz clic aquí para visitar nuestra documentación y obtener más información sobre los modos de chat.",
    },
    temperature: {
      title: "Temperatura del LLM",
      "desc-end":
        "Cuanto mayor sea el número, más creativo. Para algunos modelos, esto puede llevar a respuestas incoherentes si se establece un valor demasiado alto.",
      placeholder: "Predeterminado del proveedor",
    },
    reasoning_effort: {
      title: "Esfuerzo de razonamiento",
      default: "Predeterminado del proveedor",
      cannot_disable: "Este modelo no puede desactivar el razonamiento.",
      levels: {
        off: "Desactivado",
        on: "Activado",
        minimal: "Mínimo",
        low: "Bajo",
        medium: "Medio",
        high: "Alto",
        xhigh: "Muy alto",
        max: "Máximo",
      },
    },
    token_limit_reached:
      "La respuesta alcanzó el límite máximo de tokens de salida. Aumente el número máximo de tokens de salida del modelo para permitir respuestas más largas.",
    no_response: "El modelo no pudo responder.",
    agent_session_exited: "Has finalizado la sesión del agente.",
    history_overflow: {
      title: "Gestión del contexto",
      description:
        "Qué ocurre cuando un chat ya no cabe en la ventana de contexto del modelo.",
      compact: {
        title: "Resumir los mensajes antiguos (recomendado)",
        description:
          "Los mensajes antiguos se sustituyen por un resumen, como hace /compact.",
      },
      prune: {
        title: "Descartar los mensajes más antiguos",
        description:
          "Los mensajes más antiguos no se envían al modelo. No se resume nada.",
      },
    },
    retention_prompt_removed:
      "Este mensaje se eliminó debido a la política de retención de tu administrador.",
    retention_response_removed:
      "Este chat se eliminó debido a la política de retención de tu administrador.",
  },
  "vector-workspace": {
    identifier: "Identificador de la base de datos vectorial",
    snippets: {
      title: "Fragmentos de contexto máximos",
      description:
        "Esta configuración controla la cantidad máxima de fragmentos de contexto que se enviarán al LLM por chat o consulta.",
      recommend: "Recomendado: 4",
    },
    doc: {
      title: "Umbral de similitud de documentos",
      description:
        "La puntuación de similitud mínima requerida para que una fuente se considere relacionada con el chat. Cuanto mayor sea el número, más similar debe ser la fuente al chat.",
      zero: "Sin restricción",
      low: "Bajo (puntuación de similitud ≥ .25)",
      medium: "Medio (puntuación de similitud ≥ .50)",
      high: "Alto (puntuación de similitud ≥ .75)",
    },
    reset: {
      reset: "Restablecer base de datos vectorial",
      resetting: "Borrando vectores...",
      confirm:
        "Estás a punto de restablecer la base de datos vectorial de este espacio de trabajo. Esto eliminará todas las incrustaciones de vectores actualmente incrustadas.\n\nLos archivos fuente originales permanecerán intactos. Esta acción es irreversible.",
      error:
        "¡No se pudo restablecer la base de datos vectorial del espacio de trabajo!",
      success:
        "¡La base de datos vectorial del espacio de trabajo se restableció!",
    },
  },
  agent: {
    "performance-warning":
      "El rendimiento de los LLM que no admiten explícitamente la llamada a herramientas depende en gran medida de las capacidades y la precisión del modelo. Algunas habilidades pueden ser limitadas o no funcionales.",
    provider: {
      title: "Proveedor de LLM del agente del espacio de trabajo",
      description:
        "El proveedor y modelo de LLM específico que se utilizará para el agente @agent de este espacio de trabajo.",
    },
    mode: {
      chat: {
        title: "Modelo de chat del agente del espacio de trabajo",
        description:
          "El modelo de chat específico que se utilizará para el agente @agent de este espacio de trabajo.",
      },
      title: "Modelo de agente del espacio de trabajo",
      description:
        "El modelo de LLM específico que se utilizará para el agente @agent de este espacio de trabajo.",
      wait: "-- esperando modelos --",
    },
    skill: {
      contextSearch: {
        title: "Búsqueda de contexto",
        description:
          "Permite que el agente busque en tus documentos incrustados y en tus recuerdos para ayudar a responder una consulta, y que guarde recuerdos nuevos cuando se lo pidas.",
        skills: {
          "search-documents": {
            title: "Documentos incrustados",
            description:
              "Busca en los documentos incrustados en el espacio de trabajo",
          },
          "search-memories": {
            title: "Recuerdos",
            description:
              "Busca en tus recuerdos globales y en los del espacio de trabajo",
          },
          "save-memory": {
            title: "Guardar recuerdos",
            description:
              "Guarda un recuerdo del espacio de trabajo cuando le pides al agente que recuerde algo",
          },
        },
      },
      view: {
        title: "Ver y resumir documentos",
        description:
          "Permite que el agente liste y resuma el contenido de los archivos del espacio de trabajo actualmente incrustados.",
      },
      scrape: {
        title: "Extraer sitios web",
        description:
          "Permite que el agente visite y extraiga el contenido de los sitios web.",
      },
      generate: {
        title: "Generar gráficos",
        description:
          "Habilita al agente predeterminado para generar varios tipos de gráficos a partir de datos proporcionados o dados en el chat.",
      },
      web: {
        title: "Búsqueda y navegación web en vivo",
        description:
          "Permita que su agente acceda a internet para responder a sus preguntas, conectándolo a un proveedor de búsqueda web (SERP).",
      },
      sql: {
        title: "Conector SQL",
        description:
          "Permita que su agente pueda utilizar SQL para responder a sus preguntas, conectándose con diferentes proveedores de bases de datos SQL.",
      },
      filesystem: {
        title: "Acceso al sistema de archivos",
        description:
          "Permita que su agente pueda leer, escribir, buscar y administrar archivos dentro de un directorio específico. Soporta la edición de archivos, la navegación por directorios y la búsqueda de contenido.",
        learnMore: "Aprenda más sobre cómo utilizar esta habilidad.",
        configuration: "Configuración",
        readActions: "Leer acciones",
        writeActions: "Acciones a realizar",
        warning:
          "El acceso al sistema de archivos puede ser peligroso, ya que puede modificar o eliminar archivos. Consulte la <a>documentación</a> antes de habilitarlo.",
        skills: {
          "read-text-file": {
            title: "Abrir archivo",
            description:
              "Leer el contenido de archivos (texto, código, archivos PDF, imágenes, etc.)",
          },
          "read-multiple-files": {
            title: "Leer varios archivos",
            description: "Leer varios archivos a la vez.",
          },
          "list-directory": {
            title: "Directorio",
            description:
              "Enumera los archivos y directorios dentro de una carpeta.",
          },
          "search-files": {
            title: "Buscar archivos",
            description: "Busque archivos por nombre o contenido.",
          },
          "get-file-info": {
            title: "Obtener información del archivo",
            description:
              "Obtenga información detallada sobre los metadatos de los archivos.",
          },
          "edit-file": {
            title: "Editar archivo",
            description:
              "Realiza modificaciones basadas en líneas en archivos de texto.",
          },
          "create-directory": {
            title: "Crear directorio",
            description: "Crear nuevas carpetas",
          },
          "move-file": {
            title: "Mover/Cambiar el nombre del archivo",
            description: "Mover o renombrar archivos y directorios.",
          },
          "copy-file": {
            title: "Copiar archivo",
            description: "Copiar archivos y directorios",
          },
          "write-text-file": {
            title: "Crear un archivo de texto",
            description:
              "Cree nuevos archivos de texto o sobrescriba archivos de texto existentes.",
          },
        },
      },
      createFiles: {
        title: "Creación de documentos",
        description:
          "Permita que su agente cree formatos de documentos binarios como presentaciones de PowerPoint, hojas de cálculo de Excel, documentos de Word y archivos PDF. Los archivos se pueden descargar directamente desde la ventana de chat.",
        configuration: "Tipos de documentos disponibles",
        skills: {
          "create-text-file": {
            title: "Archivos de texto",
            description:
              "Cree archivos de texto con cualquier contenido y extensión (por ejemplo, .txt, .md, .json, .csv, etc.).",
          },
          "create-pptx": {
            title: "Presentaciones en PowerPoint",
            description:
              "Crea nuevas presentaciones de PowerPoint con diapositivas, títulos y viñetas.",
          },
          "create-pdf": {
            title: "Documentos en formato PDF",
            description:
              "Cree documentos PDF a partir de archivos Markdown o texto plano, con un estilo básico.",
          },
          "create-xlsx": {
            title: "Hojas de cálculo de Excel",
            description:
              "Cree documentos de Excel para datos tabulares, con hojas y opciones de formato.",
          },
          "create-docx": {
            title: "Documentos de Microsoft Word",
            description:
              "Crea documentos de Word con un estilo y formato básicos.",
          },
        },
      },
      gmail: {
        title: "Conector de GMail",
        description:
          "Permita que su agente interactúe con Gmail: buscar correos electrónicos, leer hilos, redactar borradores, enviar correos electrónicos y gestionar su bandeja de entrada. <a>Consulte la documentación</a>.",
        multiUserWarning:
          "La integración con Gmail no está disponible en el modo para múltiples usuarios por razones de seguridad. Para utilizar esta función, por favor, desactive el modo para múltiples usuarios.",
        configuration: "Configuración de Gmail",
        deploymentId: "ID de despliegue",
        deploymentIdHelp:
          "El ID de implementación de tu aplicación web de Google Apps Script",
        apiKey: "Clave API",
        apiKeyHelp:
          "La clave de API que configuraste en la implementación de tu Google Apps Script.",
        configurationRequired:
          "Por favor, configure el ID de implementación y la clave de API para habilitar las funciones de Gmail.",
        configured: "Configurado",
        searchSkills: "Habilidades de búsqueda...",
        noSkillsFound: "No se encontraron coincidencias con tu búsqueda.",
        categories: {
          search: {
            title: "Buscar y leer correos electrónicos",
            description:
              "Busque y lea correos electrónicos de su bandeja de entrada de Gmail.",
          },
          drafts: {
            title: "Plantillas de correos electrónicos",
            description:
              "Crea, edita y gestiona borradores de correo electrónico.",
          },
          send: {
            title: "Enviar y responder a correos electrónicos",
            description:
              "Envía correos electrónicos y responde a las conversaciones de inmediato.",
          },
          threads: {
            title: "Gestionar hilos de correo electrónico",
            description:
              "Gestionar hilos de correo electrónico: marcar como leído/no leído, archivar, eliminar",
          },
          account: {
            title: "Estadísticas de integración",
            description:
              "Visualice estadísticas de la bandeja de entrada y información de la cuenta.",
          },
        },
        skills: {
          search: {
            title: "Buscar correos electrónicos",
            description:
              "Busque correos electrónicos utilizando la sintaxis de consulta de Gmail.",
          },
          readThread: {
            title: "Leer el hilo",
            description:
              "Lee la conversación completa de correo electrónico, ordenada por ID.",
          },
          createDraft: {
            title: "Crear borrador",
            description: "Crea un nuevo borrador de correo electrónico.",
          },
          createDraftReply: {
            title: "Crear respuesta preliminar",
            description:
              "Cree una respuesta preliminar a un hilo de discusión existente.",
          },
          updateDraft: {
            title: "Versión actualizada del borrador",
            description:
              "Actualizar un borrador de correo electrónico existente",
          },
          getDraft: {
            title: "Obtener borrador",
            description: "Recuperar un borrador específico mediante su ID.",
          },
          listDrafts: {
            title: "Borradores",
            description: "Enumera todos los correos electrónicos en proyecto.",
          },
          deleteDraft: {
            title: "Eliminar borrador",
            description: "Eliminar un borrador de correo electrónico",
          },
          sendDraft: {
            title: "Enviar borrador",
            description: "Enviar una versión previa de un correo electrónico.",
          },
          sendEmail: {
            title: "Enviar correo electrónico",
            description: "Envía un correo electrónico inmediatamente.",
          },
          replyToThread: {
            title: "Responder a la discusión",
            description:
              "Responder a una conversación por correo electrónico de inmediato.",
          },
          markRead: {
            title: "Mark Read",
            description: "Indicar que un hilo ha sido leído.",
          },
          markUnread: {
            title: "Marcar como no leído",
            description: "Indicar que un hilo está sin leer.",
          },
          moveToTrash: {
            title: "Mover a la papelera",
            description: "Mover un hilo a la papelera",
          },
          moveToArchive: {
            title: "Archivo",
            description: "Archivar un hilo de conversación",
          },
          moveToInbox: {
            title: "Mover a la bandeja de entrada",
            description: "Mover un hilo a la bandeja de entrada",
          },
          getMailboxStats: {
            title: "Estadísticas de la bandeja de entrada",
            description:
              "Obtén el número de correos no leídos y estadísticas de la bandeja de entrada.",
          },
          getInbox: {
            title: "Acceder a la bandeja de entrada",
            description:
              "Una forma sencilla de acceder a los correos electrónicos de la bandeja de entrada de Gmail.",
          },
        },
      },
      outlook: {
        title: "Conector de Outlook",
        description:
          "Permita que su agente interactúe con Microsoft Outlook: buscar correos electrónicos, leer hilos, redactar borradores, enviar correos electrónicos y administrar su bandeja de entrada a través de la API de Microsoft Graph. <a>Consulte la documentación</a>.",
        multiUserWarning:
          "La integración con Outlook no está disponible en el modo multiusuario por razones de seguridad. Para utilizar esta función, por favor, desactive el modo multiusuario.",
        configuration: "Configuración de Outlook",
        authType: "Tipo de cuenta",
        authTypeHelp:
          'Seleccione qué tipos de cuentas de Microsoft pueden autenticarse. "Todas las cuentas" admite tanto cuentas personales como cuentas de trabajo/escuela. "Solo cuentas personales" se limita a cuentas personales de Microsoft. "Solo cuentas de organización" se limita a cuentas de trabajo/escuela de un inquilino específico de Azure AD.',
        authTypeCommon: "Todas las cuentas (personales y de trabajo/escuela)",
        authTypeConsumers: "Cuentas personales de Microsoft únicamente.",
        authTypeOrganization:
          "Cuentas de organizaciones únicamente (requiere el ID del inquilino)",
        clientId: "Identificador del cliente (solicitante)",
        clientIdHelp:
          "El ID de la aplicación (cliente) de su registro de aplicación en Azure AD",
        tenantId: "ID del inquilino",
        tenantIdHelp:
          "El ID del directorio (del inquilino) de su registro de aplicación en Azure AD. Es necesario únicamente para la autenticación dentro de una organización.",
        clientSecret: "Clave secreta",
        clientSecretHelp:
          "El valor secreto del cliente de su registro de aplicación en Azure AD.",
        configurationRequired:
          "Por favor, configure el ID del cliente y la clave secreta para habilitar las funciones de Outlook.",
        authRequired:
          "Primero, guarde sus credenciales, y luego, utilice las credenciales para autenticarse con Microsoft y completar la configuración.",
        authenticateWithMicrosoft: "Autenticarse con Microsoft",
        authenticated: "Autenticación exitosa con Microsoft Outlook.",
        revokeAccess: "Revocar el acceso",
        configured: "Configurado",
        searchSkills: "Habilidades de búsqueda...",
        noSkillsFound:
          "No se encontraron resultados que coincidan con tu búsqueda.",
        categories: {
          search: {
            title: "Buscar y leer correos electrónicos",
            description:
              "Busque y lea correos electrónicos desde su bandeja de entrada de Outlook.",
          },
          drafts: {
            title: "Borradores de correos electrónicos",
            description:
              "Crea, edita y gestiona borradores de correos electrónicos.",
          },
          send: {
            title: "Enviar correos electrónicos",
            description:
              "Envía nuevos correos electrónicos o responde a los mensajes de inmediato.",
          },
          account: {
            title: "Estadísticas de integración",
            description:
              "Visualice las estadísticas de la bandeja de entrada y la información de la cuenta.",
          },
        },
        skills: {
          getInbox: {
            title: "Acceder a la bandeja de entrada",
            description:
              "Consigue los últimos correos electrónicos de tu bandeja de entrada de Outlook.",
          },
          search: {
            title: "Buscar correos electrónicos",
            description:
              "Busque correos electrónicos utilizando la sintaxis de búsqueda de Microsoft.",
          },
          readThread: {
            title: "Leer la conversación",
            description: "Leer toda la conversación por correo electrónico.",
          },
          createDraft: {
            title: "Crear borrador",
            description:
              "Cree un nuevo borrador de correo electrónico o un borrador de respuesta a un mensaje existente.",
          },
          updateDraft: {
            title: "Versión actualizada del borrador",
            description:
              "Actualizar un borrador de correo electrónico existente",
          },
          listDrafts: {
            title: "Borradores",
            description: "Enumere todas las correos electrónicos en borrador.",
          },
          deleteDraft: {
            title: "Eliminar borrador",
            description: "Eliminar un borrador de correo electrónico",
          },
          sendDraft: {
            title: "Enviar borrador",
            description: "Enviar un borrador de correo electrónico existente",
          },
          sendEmail: {
            title: "Enviar correo electrónico",
            description:
              "Envía un nuevo correo electrónico o responde a un mensaje existente de inmediato.",
          },
          getMailboxStats: {
            title: "Estadísticas de la bandeja de entrada",
            description:
              "Obtén el número de carpetas y estadísticas de la bandeja de entrada.",
          },
        },
      },
      googleCalendar: {
        title: "Conector para Google Calendar",
        description:
          "Permita que su agente interactúe con Google Calendar: visualice calendarios, obtenga información sobre eventos, cree y actualice eventos, y gestione las confirmaciones de asistencia. <a>Consulte la documentación</a>.",
        multiUserWarning:
          "La integración con Google Calendar no está disponible en el modo de varios usuarios por razones de seguridad. Para utilizar esta función, por favor, desactive el modo de varios usuarios.",
        configuration: "Configuración de Google Calendar",
        deploymentId: "ID de implementación",
        deploymentIdHelp:
          "El ID de implementación de su aplicación web de Google Apps Script",
        apiKey: "Clave de API",
        apiKeyHelp:
          "La clave API que configuraste en tu implementación de Google Apps Script.",
        configurationRequired:
          "Por favor, configure el ID de implementación y la clave de API para habilitar las funciones de Google Calendar.",
        configured: "Configurado",
        searchSkills: "Habilidades de búsqueda...",
        noSkillsFound:
          "No se encontraron resultados que coincidan con tu búsqueda.",
        categories: {
          calendars: {
            title: "Calendarios",
            description: "Visualiza y administra tus calendarios de Google.",
          },
          readEvents: {
            title: "Leer eventos",
            description: "Visualice y busque eventos en el calendario.",
          },
          writeEvents: {
            title: "Crear y actualizar eventos",
            description: "Crear nuevos eventos y modificar los existentes.",
          },
          rsvp: {
            title: "Gestión de confirmaciones de asistencia",
            description: "Gestiona el estado de tus respuestas para eventos.",
          },
        },
        skills: {
          listCalendars: {
            title: "Calendarios",
            description:
              "Enumere todos los calendarios que posee o a los que esté suscrito.",
          },
          getCalendar: {
            title: "Obtén los detalles del calendario",
            description:
              "Obtenga información detallada sobre un calendario específico.",
          },
          getEvent: {
            title: "Obtener información del evento",
            description:
              "Obtenga información detallada sobre un evento específico.",
          },
          getEventsForDay: {
            title: "Encuentra eventos para el día.",
            description:
              "Obtén todos los eventos programados para una fecha específica.",
          },
          getEvents: {
            title: "Obtener eventos (rango de fechas)",
            description:
              "Obtener eventos dentro de un rango de fechas personalizado.",
          },
          getUpcomingEvents: {
            title: "Consulta los próximos eventos",
            description:
              "Encuentre eventos para hoy, esta semana o este mes utilizando palabras clave sencillas.",
          },
          quickAdd: {
            title: "Añadir evento rápidamente",
            description:
              'Crear un evento a partir de lenguaje natural (por ejemplo, "Reunión mañana a las 3 de la tarde")',
          },
          createEvent: {
            title: "Crear evento",
            description:
              "Cree un nuevo evento con control total sobre todas las propiedades.",
          },
          updateEvent: {
            title: "Actualización del evento",
            description: "Actualizar un evento existente en el calendario",
          },
          setMyStatus: {
            title: "Establecer estado de confirmación",
            description:
              "Aceptar, rechazar o aceptar provisionalmente un evento.",
          },
        },
      },
      scheduledJob: {
        title: "Crear tareas programadas",
        description:
          'Permita que el agente cree tareas programadas recurrentes a partir de las conversaciones (por ejemplo, "todos los días laborables a las 9:00 am, resume mi bandeja de entrada y envíame un correo electrónico"). Disponible únicamente en modo para un solo usuario.',
      },
      generateImage: {
        title: "Generar imágenes",
        description:
          "Permita que el agente genere imágenes a partir de la conversación, o edite las imágenes adjuntas a la misma, utilizando el proveedor de generación de imágenes que haya configurado.",
        noProvider:
          "No hay ningún proveedor de generación de imágenes configurado, por lo que esta habilidad fallará cuando el agente la use. <a>Configura un proveedor</a> primero.",
      },
    },
    mcp: {
      title: "Servidores MCP",
      "loading-from-config":
        "Cargar servidores MCP desde el archivo de configuración",
      "learn-more": "Aprenda más sobre los servidores MCP.",
      "no-servers-found": "No se encontraron servidores MCP.",
      "tool-warning":
        "Para obtener el mejor rendimiento, considere desactivar las herramientas innecesarias para conservar el contexto.",
      "stop-server": "Detener el servidor MCP",
      "start-server": "Iniciar el servidor MCP",
      "delete-server": "Eliminar el servidor MCP",
      "tool-count-warning":
        "Este servidor de MCP tiene <b>{{count}} herramientas habilitadas</b> que consumirán contexto en cada conversación.<br />Considere desactivar las herramientas no deseadas para ahorrar contexto.",
      "startup-command": "Comando inicial",
      command: "Órden",
      arguments: "Argumentos",
      "not-running-warning":
        "Este servidor de MCP no está funcionando; podría estar detenido o estar experimentando un error al iniciarse.",
      "tool-call-arguments": "Argumentos de llamada de función",
      "tools-enabled": "herramientas habilitadas",
    },
    settings: {
      title: "Configuración de habilidades del agente",
      "max-tool-calls": {
        title: "Número máximo de llamadas a funciones Max Tool por respuesta",
        description:
          "El número máximo de herramientas que un agente puede encadenar para generar una única respuesta. Esto evita que se realicen llamadas a herramientas de forma descontrolada y que se produzcan bucles infinitos.",
      },
      "intelligent-skill-selection": {
        title: "Selección inteligente de habilidades",
        description:
          "Permite el uso ilimitado de herramientas y reduce el consumo de tokens hasta en un 80% por consulta: AnythingLLM selecciona automáticamente las habilidades adecuadas para cada solicitud.",
        "max-tools": {
          title: "Herramientas Max",
          description:
            "El número máximo de herramientas que se pueden seleccionar para cada consulta. Recomendamos establecer este valor en un número más alto para modelos con un contexto más amplio.",
        },
      },
      "clarifying-questions": {
        title: "Permitir que el agente formule preguntas para aclarar.",
        "beta-badge": "Versión de prueba",
        description:
          "Cuando esté activado, los agentes podrán hacer pausas para formular preguntas aclaratorias breves si su solicitud es ambigua.",
        "max-per-turn": {
          title: "Número máximo de preguntas por turno.",
          description:
            "¿Cuántas preguntas de aclaración puede hacer el agente en una única encuesta?",
        },
      },
    },
  },
  recorded: {
    title: "Chats del espacio de trabajo",
    description:
      "Estos son todos los chats y mensajes grabados que han sido enviados por los usuarios, ordenados por su fecha de creación.",
    export: "Exportar",
    table: {
      id: "ID",
      by: "Enviado por",
      workspace: "Espacio de trabajo",
      prompt: "Prompt",
      response: "Respuesta",
      at: "Enviado el",
    },
  },
  customization: {
    interface: {
      title: "Preferencias de la interfaz de usuario",
      description:
        "Establece tus preferencias de la interfaz de usuario para AnythingLLM.",
    },
    branding: {
      title: "Marca y marca blanca",
      description:
        "Personaliza tu instancia de AnythingLLM con tu propia marca.",
      tabs: {
        identity: "Identidad",
        colors: "Colores",
        sidebar: "Barra lateral",
        browser: "Navegador",
      },
    },
    chat: {
      title: "Chat",
      description: "Establece tus preferencias de chat para AnythingLLM.",
      auto_submit: {
        title: "Envío automático de entrada de voz",
        description:
          "Enviar automáticamente la entrada de voz después de un período de silencio",
      },
      auto_speak: {
        title: "Hablar respuestas automáticamente",
        description: "Hablar automáticamente las respuestas de la IA",
      },
      spellcheck: {
        title: "Habilitar corrector ortográfico",
        description:
          "Habilitar o deshabilitar el corrector ortográfico en el campo de entrada del chat",
      },
    },
    items: {
      theme: {
        title: "Tema",
        description:
          "Selecciona tu tema de color preferido para la aplicación.",
      },
      "show-scrollbar": {
        title: "Mostrar barra de desplazamiento",
        description:
          "Habilitar o deshabilitar la barra de desplazamiento en la ventana de chat.",
      },
      "support-email": {
        title: "Correo electrónico de soporte",
        description:
          "Establece la dirección de correo electrónico de soporte a la que los usuarios pueden acceder cuando necesiten ayuda.",
      },
      "app-name": {
        title: "Nombre",
        description:
          "Establece un nombre que se mostrará en la página de inicio de sesión para todos los usuarios.",
      },
      "display-language": {
        title: "Idioma de visualización",
        description:
          "Selecciona el idioma preferido para renderizar la interfaz de usuario de AnythingLLM, cuando las traducciones estén disponibles.",
      },
      logo: {
        title: "Logotipo de la marca",
        description:
          "Sube tu logotipo personalizado para mostrarlo en todas las páginas.",
        add: "Agregar un logotipo personalizado",
        recommended: "Tamaño recomendado: 800 x 200",
        remove: "Eliminar",
        replace: "Reemplazar",
      },
      "browser-appearance": {
        title: "Apariencia del navegador",
        description:
          "Personaliza la apariencia de la pestaña y el título del navegador cuando la aplicación está abierta.",
        tab: {
          title: "Título",
          description:
            "Establece un título de pestaña personalizado cuando la aplicación está abierta en un navegador.",
        },
        favicon: {
          title: "Favicon",
          description:
            "Usa un favicon personalizado para la pestaña del navegador.",
        },
      },
      "sidebar-footer": {
        title: "Elementos del pie de página de la barra lateral",
        description:
          "Personaliza los elementos del pie de página que se muestran en la parte inferior de la barra lateral.",
        icon: "Icono",
        link: "Enlace",
      },
      "render-html": {
        title: "Renderizar HTML en el chat",
        description:
          "Generar respuestas en HTML en las respuestas del asistente.\nEsto puede resultar en una mayor calidad de las respuestas, pero también puede generar posibles riesgos de seguridad.",
      },
      "disable-auto-scroll": {
        title: "Desactivar el desplazamiento automático",
        description:
          "Desactivar la función de desplazamiento automático hacia el final del chat cuando se reciben nuevos mensajes.",
      },
      palette: {
        title: "Paleta de colores",
        description:
          "Seleccione una paleta de colores. Esto se aplica tanto al modo claro como al modo oscuro.",
        enforced:
          "El administrador ha configurado la paleta de colores para esta instancia.",
        "default-badge": "Predeterminada",
      },
      "instance-palettes": {
        title: "Paletas de colores",
        description:
          "Haga clic en una paleta para que se convierta en la predeterminada para todos en esta instancia. Las paletas personalizadas incluyen un color principal, que se aplica al fondo, la barra lateral y el contenido, y un color de acento para los botones y los enlaces.",
        new: "Nueva paleta",
        edit: "Editar paleta",
        delete: "Eliminar paleta",
        name: "Nombre de la paleta",
        "name-required": "Asigne un nombre a la paleta.",
        colors: {
          main: "Color principal",
          accent: "Color de acento",
        },
        "preview-note":
          'Los cambios se muestran en toda la aplicación y se guardan al hacer clic en "Listo".',
        done: "Listo",
        cancel: "Cancelar",
        enforce: "Aplicar la paleta predeterminada",
        "enforce-description":
          "En esta instancia, todos utilizan la paleta predeterminada y no pueden modificarla.",
        "save-failed":
          "No se pudieron guardar las paletas de colores: {{error}}",
      },
    },
  },
  api: {
    title: "Claves de API",
    description:
      "Las claves de API permiten al titular acceder y administrar programáticamente esta instancia de AnythingLLM.",
    link: "Leer la documentación de la API",
    generate: "Generar nueva clave de API",
    empty: "No se encontraron claves API",
    actions: "Acciones",
    messages: {
      error: "Error: {{error}}",
    },
    modal: {
      title: "Crear nueva clave API",
      cancel: "Cancelar",
      close: "Cerrar",
      create: "Crear clave API",
      helper:
        "Una vez creada, la clave API se puede usar para acceder y configurar esta instancia de AnythingLLM mediante programación.",
      name: {
        label: "Nombre",
        placeholder: "Integración de producción",
        helper:
          "Opcional. Usa un nombre descriptivo para poder identificar esta clave más adelante.",
      },
      editTitle: "Editar los ámbitos de la clave de API",
      save: "Guardar",
      scope: {
        label: "Ámbitos",
        helper: {
          full: "Puede acceder y gestionar todo en esta instancia.",
          chat: "Chatear con espacios de trabajo y en hilos, iniciar hilos nuevos y leer el historial del chat.",
          workspace:
            "Actualizar o eliminar espacios de trabajo, sus documentos incrustados y sus hilos. Para chatear se necesita «Chat».",
          documents:
            "Subir, leer y organizar documentos en el almacén de documentos compartido. Una clave limitada a espacios de trabajo concretos solo puede subir a esos espacios de trabajo.",
          openai:
            "Usar los endpoints compatibles con OpenAI, incluido Chat completions con los espacios de trabajo de la clave.",
          embeds: "Gestionar las incrustaciones de chat y leer sus chats.",
          mcp: "Listar, iniciar, detener y eliminar servidores MCP, y activar o desactivar sus herramientas. Añadir o editar un servidor requiere «Acceso completo».",
          users:
            "Gestionar usuarios, invitaciones y la pertenencia a espacios de trabajo. No puede crear ni modificar administradores.",
          sso: "Emitir tokens de inicio de sesión que permiten entrar como cualquier usuario, incluidos los administradores. Trate esta clave como una clave de acceso completo.",
        },
      },
      workspaces: {
        label: "Limitar a espacios de trabajo concretos",
        placeholder: "Seleccionar espacios de trabajo",
        empty: "No se encontraron espacios de trabajo",
        helper:
          "Si no se limita, los ámbitos de la clave se aplican a todos los espacios de trabajo.",
        instanceWide:
          "Estos ámbitos actúan sobre toda la instancia y no se limitan a los espacios de trabajo seleccionados: {{scopes}}",
      },
    },
    row: {
      copy: "Copiar clave API",
      copied: "Copiada",
      unnamed: "--",
      deleteConfirm:
        "¿Seguro que deseas desactivar esta clave API?\nDespués de hacerlo ya no se podrá usar.\n\nEsta acción es irreversible.",
      edit: "Editar ámbitos",
      noScopes: "Sin ámbitos",
      noWorkspaces: "Sin espacios de trabajo",
    },
    table: {
      name: "Nombre",
      key: "Clave de API",
      by: "Creado por",
      created: "Creado",
      scope: "Ámbito",
    },
    scopes: {
      full: "Acceso completo",
      chat: "Chat",
      workspace: "Espacios de trabajo",
      documents: "Documentos",
      openai: "Compatible con OpenAI",
      embeds: "Incrustaciones de chat",
      mcp: "Servidores MCP",
      users: "Usuarios",
      sso: "SSO",
    },
  },
  llm: {
    title: "Preferencia de LLM",
    description:
      "Estas son las credenciales y la configuración de tu proveedor preferido de chat e incrustación de LLM. Es importante que estas claves estén actualizadas y sean correctas, de lo contrario, AnythingLLM no funcionará correctamente.",
    provider: "Proveedor de LLM",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Punto de conexión del servicio de Azure",
        api_key: "Clave de API",
        chat_deployment_name: "Nombre de la implementación del chat",
        chat_model_token_limit: "Límite de tokens del modelo de chat",
        model_type: "Tipo de modelo",
        default: "Predeterminado",
        reasoning: "Razonamiento",
        agent_api: "API del agente",
        agent_api_tooltip:
          "La API que se usa para las llamadas del agente. Mantén Chat Completions a menos que tu despliegue requiera la Responses API (p. ej., GPT-6 con herramientas). No todos los modelos ni regiones admiten la Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
        model_type_tooltip:
          'Si su implementación utiliza un modelo de razonamiento (o1, o1-mini, o3-mini, etc.), configure esto como "Razonamiento". De lo contrario, sus solicitudes de chat podrían fallar.',
      },
    },
  },
  transcription: {
    title: "Preferencia del modelo de transcripción",
    description:
      "Estas son las credenciales y la configuración de tu proveedor de modelo de transcripción preferido. Es importante que estas claves estén actualizadas y sean correctas, de lo contrario, los archivos multimedia y el audio no se transcribirán.",
    provider: "Proveedor de transcripción",
    "warn-start":
      "El uso del modelo local de Whisper en máquinas con RAM o CPU limitadas puede detener AnythingLLM al procesar archivos multimedia.",
    "warn-recommend":
      "Recomendamos al menos 2 GB de RAM y subir archivos de menos de 10 MB.",
    "warn-end":
      "El modelo integrado se descargará automáticamente en el primer uso.",
  },
  embedding: {
    title: "Preferencia de incrustación",
    "desc-start":
      "Cuando se utiliza un LLM que no admite de forma nativa un motor de incrustación, es posible que debas especificar credenciales adicionales para la incrustación de texto.",
    "desc-end":
      "La incrustación es el proceso de convertir texto en vectores. Estas credenciales son necesarias para convertir tus archivos y prompts en un formato que AnythingLLM pueda usar para procesar.",
    provider: {
      title: "Proveedor de incrustación",
    },
  },
  text: {
    title: "Preferencias de división de texto y fragmentación",
    "desc-start":
      "A veces, es posible que desees cambiar la forma predeterminada en que se dividen y fragmentan los nuevos documentos antes de insertarlos en tu base de datos vectorial.",
    "desc-end":
      "Solo debes modificar esta configuración si comprendes cómo funciona la división de texto y sus efectos secundarios.",
    size: {
      title: "Tamaño del fragmento de texto",
      description:
        "Esta es la longitud máxima de caracteres que puede estar presente en un solo vector.",
      recommend: "La longitud máxima del modelo de incrustación es",
    },
    overlap: {
      title: "Superposición de fragmentos de texto",
      description:
        "Esta es la superposición máxima de caracteres que se produce durante la fragmentación entre dos fragmentos de texto adyacentes.",
    },
  },
  vector: {
    title: "Base de datos vectorial",
    description:
      "Estas son las credenciales y la configuración de cómo funcionará tu instancia de AnythingLLM. Es importante que estas claves estén actualizadas y sean correctas.",
    provider: {
      title: "Proveedor de base de datos vectorial",
      description: "No se necesita configuración para LanceDB.",
    },
  },
  embeddable: {
    title: "Widgets de chat incrustables",
    description:
      "Los widgets de chat incrustables son interfaces de chat de cara al público que están vinculadas a un único espacio de trabajo. Estos te permiten crear espacios de trabajo que luego puedes publicar para todo el mundo.",
    create: "Crear incrustación",
    table: {
      workspace: "Espacio de trabajo",
      chats: "Chats enviados",
      active: "Dominios activos",
      created: "Creado",
    },
  },
  "embed-chats": {
    title: "Historial de chat incrustado",
    export: "Exportar",
    description:
      "Estos son todos los chats y mensajes grabados de cualquier incrustación que hayas publicado.",
    table: {
      embed: "Incrustación",
      sender: "Remitente",
      message: "Mensaje",
      response: "Respuesta",
      at: "Enviado el",
      feedback: "Retroalimentación",
    },
  },
  event: {
    title: "Registros de eventos",
    description:
      "Ve todas las acciones y eventos que ocurren en esta instancia para su supervisión.",
    clear: "Borrar registros de eventos",
    table: {
      type: "Tipo de evento",
      user: "Usuario",
      occurred: "Ocurrido el",
    },
  },
  privacy: {
    title: "Privacidad y manejo de datos",
    description:
      "Esta es tu configuración sobre cómo los proveedores de terceros conectados y AnythingLLM manejan tus datos.",
    anonymous: "Telemetría anónima habilitada",
  },
  connectors: {
    "search-placeholder": "Buscar conectores de datos",
    "no-connectors": "No se encontraron conectores de datos.",
    obsidian: {
      vault_location: "Ubicación del vault",
      vault_description:
        "Selecciona la carpeta de tu vault de Obsidian para importar todas las notas y sus conexiones.",
      selected_files: "Se encontraron {{count}} archivos markdown",
      importing: "Importando vault...",
      import_vault: "Importar vault",
      processing_time:
        "Esto puede llevar un tiempo dependiendo del tamaño de tu vault.",
      vault_warning:
        "Para evitar conflictos, asegúrate de que tu vault de Obsidian no esté abierto actualmente.",
    },
    github: {
      name: "Repositorio de GitHub",
      description:
        "Importa un repositorio completo de GitHub, público o privado, con un solo clic.",
      URL: "URL del repositorio de GitHub",
      URL_explained: "URL del repositorio de GitHub que deseas recopilar.",
      token: "Token de acceso de GitHub",
      optional: "opcional",
      token_explained:
        "Token de acceso para evitar la limitación de velocidad.",
      token_explained_start: "Sin un ",
      token_explained_link1: "Token de acceso personal",
      token_explained_middle:
        ", la API de GitHub puede limitar el número de archivos que se pueden recopilar debido a los límites de velocidad. Puedes ",
      token_explained_link2: "crear un token de acceso temporal",
      token_explained_end: " para evitar este problema.",
      ignores: "Archivos ignorados",
      git_ignore:
        "Lista en formato .gitignore para ignorar archivos específicos durante la recopilación. Presiona Intro después de cada entrada que quieras guardar.",
      task_explained:
        "Una vez completado, todos los archivos estarán disponibles para incrustar en los espacios de trabajo en el selector de documentos.",
      branch: "Rama de la que deseas recopilar archivos.",
      branch_loading: "-- cargando ramas disponibles --",
      branch_explained: "Rama de la que deseas recopilar archivos.",
      token_information:
        "Sin completar el <b>Token de acceso de GitHub</b>, este conector de datos solo podrá recopilar los archivos de <b>nivel superior</b> del repositorio debido a los límites de velocidad de la API pública de GitHub.",
      token_personal:
        "Obtén un token de acceso personal gratuito con una cuenta de GitHub aquí.",
    },
    gitlab: {
      name: "Repositorio de GitLab",
      description:
        "Importa un repositorio completo de GitLab, público o privado, con un solo clic.",
      URL: "URL del repositorio de GitLab",
      URL_explained: "URL del repositorio de GitLab que deseas recopilar.",
      token: "Token de acceso de GitLab",
      optional: "opcional",
      token_description:
        "Selecciona entidades adicionales para obtener de la API de GitLab.",
      token_explained_start: "Sin un ",
      token_explained_link1: "Token de acceso personal",
      token_explained_middle:
        ", la API de GitLab puede limitar el número de archivos que se pueden recopilar debido a los límites de velocidad. Puedes ",
      token_explained_link2: "crear un token de acceso temporal",
      token_explained_end: " para evitar este problema.",
      fetch_issues: "Obtener issues como documentos",
      ignores: "Archivos ignorados",
      git_ignore:
        "Lista en formato .gitignore para ignorar archivos específicos durante la recopilación. Presiona Intro después de cada entrada que quieras guardar.",
      task_explained:
        "Una vez completado, todos los archivos estarán disponibles para incrustar en los espacios de trabajo en el selector de documentos.",
      branch: "Rama de la que deseas recopilar archivos",
      branch_loading: "-- cargando ramas disponibles --",
      branch_explained: "Rama de la que deseas recopilar archivos.",
      token_information:
        "Sin completar el <b>Token de acceso de GitLab</b>, este conector de datos solo podrá recopilar los archivos de <b>nivel superior</b> del repositorio debido a los límites de velocidad de la API pública de GitLab.",
      token_personal:
        "Obtén un token de acceso personal gratuito con una cuenta de GitLab aquí.",
    },
    youtube: {
      name: "Transcripción de YouTube",
      description:
        "Importa la transcripción de un vídeo completo de YouTube desde un enlace.",
      URL: "URL del vídeo de YouTube",
      URL_explained_start:
        "Introduce la URL de cualquier vídeo de YouTube para obtener su transcripción. El vídeo debe tener ",
      URL_explained_link: "subtítulos",
      URL_explained_end: " disponibles.",
      task_explained:
        "Una vez completada, la transcripción estará disponible para incrustar en los espacios de trabajo en el selector de documentos.",
    },
    "website-depth": {
      name: "Extractor de enlaces en masa",
      description:
        "Extrae un sitio web y sus subenlaces hasta una cierta profundidad.",
      URL: "URL del sitio web",
      URL_explained: "URL del sitio web que deseas extraer.",
      depth: "Profundidad de rastreo",
      depth_explained:
        "Este es el número de enlaces secundarios que el trabajador debe seguir desde la URL de origen.",
      max_pages: "Páginas máximas",
      max_pages_explained: "Número máximo de enlaces a extraer.",
      task_explained:
        "Una vez completado, todo el contenido extraído estará disponible para incrustar en los espacios de trabajo en el selector de documentos.",
    },
    confluence: {
      name: "Confluence",
      description:
        "Importa una página completa de Confluence con un solo clic.",
      deployment_type: "Tipo de implementación de Confluence",
      deployment_type_explained:
        "Determina si tu instancia de Confluence está alojada en la nube de Atlassian o es autohospedada.",
      base_url: "URL base de Confluence",
      base_url_explained: "Esta es la URL base de tu espacio de Confluence.",
      space_key: "Clave del espacio de Confluence",
      space_key_explained:
        "Esta es la clave de los espacios de tu instancia de Confluence que se utilizará. Generalmente comienza con ~",
      username: "Nombre de usuario de Confluence",
      username_explained: "Tu nombre de usuario de Confluence",
      auth_type: "Tipo de autenticación de Confluence",
      auth_type_explained:
        "Selecciona el tipo de autenticación que deseas usar para acceder a tus páginas de Confluence.",
      auth_type_username: "Nombre de usuario y token de acceso",
      auth_type_personal: "Token de acceso personal",
      token: "Token de acceso de Confluence",
      token_explained_start:
        "Necesitas proporcionar un token de acceso para la autenticación. Puedes generar un token de acceso",
      token_explained_link: "aquí",
      token_desc: "Token de acceso para la autenticación",
      pat_token: "Token de acceso personal de Confluence",
      pat_token_explained: "Tu token de acceso personal de Confluence.",
      task_explained:
        "Una vez completado, el contenido de la página estará disponible para incrustar en los espacios de trabajo en el selector de documentos.",
      bypass_ssl: "Omitir la validación del certificado SSL",
      bypass_ssl_explained:
        "Habilite esta opción para omitir la validación del certificado SSL para instancias de Confluence autohospedadas con certificados auto-firmados.",
    },
    manage: {
      documents: "Documentos",
      "data-connectors": "Conectores de datos",
    },
    directory: {
      "my-documents": "Mis documentos",
      "new-folder": "Nueva carpeta",
      "search-document": "Buscar documento",
      "no-documents": "Sin documentos",
      "move-workspace": "Mover al espacio de trabajo",
      "delete-confirmation":
        "¿Estás seguro de que quieres eliminar estos archivos y carpetas?\nEsto eliminará los archivos del sistema y los eliminará de cualquier espacio de trabajo existente automáticamente.\nEsta acción no es reversible.",
      "removing-message":
        "Eliminando {{count}} documentos y {{folderCount}} carpetas. Por favor, espera.",
      "move-success": "Se movieron {{count}} documentos con éxito.",
      no_docs: "Sin documentos",
      select_all: "Seleccionar todo",
      deselect_all: "Deseleccionar todo",
      remove_selected: "Eliminar seleccionados",
      save_embed: "Guardar e incrustar",
      "total-documents_one": "{{count}} documento",
      "total-documents_other": "{{count}} documentos",
      "search-results_one": "{{count}} resultado",
      "search-results_other": "Resultados de {{count}}",
      "in-workspace": "En el lugar de trabajo",
      "upload-files": "Subir archivos",
      "add-link": "Añadir enlace",
      "selected-count_one": "{{count}} elegido",
      "selected-count_other": "{{count}} elegido",
      "move-to-folder": "Mover a la carpeta",
      "ready-to-embed_one": "Archivo {{count}} listo para insertar",
      "ready-to-embed_other": "Archivos {{count}} listos para insertar",
      "add-to-queue": "Añadir a la cola",
      staged: "Listo para insertar",
      pinned: "Destacado",
      watching: "Observar",
      pin: "Guardar en el área de trabajo",
      unpin: "Eliminar del área de trabajo",
      watch: "Tenga en cuenta los cambios.",
      unwatch: "Deja de estar atento a los cambios.",
      "remove-from-workspace": "Retirar del área de trabajo",
    },
    upload: {
      "processor-offline": "Procesador de documentos no disponible",
      "processor-offline-desc":
        "No podemos subir tus archivos en este momento porque el procesador de documentos no está disponible. Por favor, inténtalo de nuevo más tarde.",
      "click-upload": "Haz clic para subir o arrastra y suelta",
      "file-types":
        "¡soporta archivos de texto, csv, hojas de cálculo, archivos de audio y más!",
      "or-submit-link": "o envía un enlace",
      "placeholder-link": "https://ejemplo.com",
      fetching: "Obteniendo...",
      "fetch-website": "Obtener sitio web",
      "privacy-notice":
        "Estos archivos se subirán al procesador de documentos que se ejecuta en esta instancia de AnythingLLM. Estos archivos no se envían ni se comparten con terceros.",
    },
    pinning: {
      what_pinning: "¿Qué es fijar documentos?",
      pin_explained_block1:
        "Cuando <b>fijas</b> un documento en AnythingLLM, inyectaremos todo el contenido del documento en tu ventana de prompt para que tu LLM lo comprenda por completo.",
      pin_explained_block2:
        "Esto funciona mejor con <b>modelos de gran contexto</b> o archivos pequeños que son críticos para su base de conocimientos.",
      pin_explained_block3:
        "Si no obtienes las respuestas que deseas de AnythingLLM por defecto, fijar es una excelente manera de obtener respuestas de mayor calidad con un clic.",
      accept: "Ok, entendido",
    },
    watching: {
      what_watching: "¿Qué hace observar un documento?",
      watch_explained_block1:
        "Cuando <b>observas</b> un documento en AnythingLLM, sincronizaremos <i>automáticamente</i> el contenido de tu documento desde su fuente original a intervalos regulares. Esto actualizará automáticamente el contenido en cada espacio de trabajo donde se gestione este archivo.",
      watch_explained_block2:
        "Esta función actualmente admite contenido en línea y no estará disponible para documentos subidos manualmente.",
      watch_explained_block3_start:
        "Puedes administrar qué documentos se observan desde la vista de administrador del ",
      watch_explained_block3_link: "Administrador de archivos",
      watch_explained_block3_end: ".",
      accept: "Ok, entendido",
    },
    gitea: {
      name: "Repositorio de Gitea",
      description:
        "Importe todo un repositorio público o privado desde cualquier instancia de Gitea con un solo clic.",
      URL: "URL del repositorio de Gitea",
      URL_explained:
        "URL del repositorio que desea obtener en su instancia de Gitea – se admiten instancias autohospedadas.",
      token: "Token de acceso de Gitea",
      optional: "opcional",
      token_explained:
        "Se requiere un token de acceso para acceder a repositorios privados o a repositorios en instancias que requieran autenticación.",
      token_explained_start: "Sin",
      token_explained_link1: "Token de acceso",
      token_explained_end:
        "Solo se pueden recopilar repositorios que tu instancia de Gitea expone públicamente.",
      ignores: "El archivo se ignora",
      git_ignore:
        "Cree un archivo en formato `.gitignore` para excluir archivos específicos durante la recopilación. Pulse Intro después de cada entrada que desee guardar.",
      task_explained:
        "Una vez completado el proceso, todos los archivos estarán disponibles para incorporarlos en las áreas de trabajo a través del selector de documentos.",
      branch: "La rama a la que desea acceder para obtener los archivos.",
      branch_loading: "– Cargando las ramas disponibles –",
      branch_explained: "La rama de la que desea obtener los archivos.",
      token_information:
        "Sin completar el token de acceso de <b>Gitea</b>, este conector de datos solo podrá recopilar archivos de repositorios que sean accesibles públicamente en su instancia de <b>Gitea.</b>",
    },
  },
  chat_window: {
    preset_compact_description:
      "Resume este chat para liberar su ventana de contexto",
    compaction: {
      compact_chat: "Resumir el chat para liberar espacio",
      summarized: "Chat resumido",
      tokens: "~{{tokens}} tokens",
      summarizing: "Resumiendo el chat...",
      summarizing_step: "Resumiendo el chat ({{step}} de {{steps}})...",
      title: "Resumen del chat",
      description:
        "Los mensajes anteriores a este punto se siguen mostrando, pero el modelo recibe este resumen en su lugar.",
      chats_summarized: "Mensajes resumidos",
      tokens_saved: "Tokens ahorrados",
      before: "Antes",
      after: "Después",
      stopped: "Se detuvo el resumen. Tu chat no se ha modificado.",
      failed: "No se pudo resumir el chat.",
    },
    loading_chat_history: "Cargando historial del chat...",
    loading_chat_recalling: "Recuperando nuestra conversación...",
    loading_chat_remembering: "Recordando de qué hablamos...",
    attachments_processing:
      "Los archivos adjuntos se están procesando. Por favor, espera...",
    send_message: "Enviar un mensaje",
    attach_file: "Adjuntar un archivo a este chat",
    text_size: "Cambiar tamaño del texto.",
    microphone: "Habla tu prompt.",
    send: "Enviar mensaje de prompt al espacio de trabajo",
    tts_speak_message: "Mensaje de voz TTS",
    copy: "Copiar",
    regenerate: "Regenerar",
    regenerate_response: "Regenerar respuesta",
    good_response: "Buena respuesta",
    more_actions: "Más acciones",
    fork: "Bifurcar",
    delete: "Eliminar",
    cancel: "Cancelar",
    edit_prompt: "Editar prompt",
    edit_response: "Editar respuesta",
    preset_reset_description:
      "Borra tu historial de chat y comienza un nuevo chat",
    add_new_preset: " Agregar nuevo preajuste",
    command: "Comando",
    your_command: "tu-comando",
    placeholder_prompt:
      "Este es el contenido que se inyectará delante de tu prompt.",
    description: "Descripción",
    placeholder_description: "Responde con un poema sobre los LLMs.",
    save: "Guardar",
    small: "Pequeño",
    normal: "Normal",
    large: "Grande",
    workspace_llm_manager: {
      search: "Buscar proveedores de LLM",
      loading_workspace_settings:
        "Cargando la configuración del espacio de trabajo...",
      available_models: "Modelos disponibles para {{provider}}",
      available_models_description:
        "Selecciona un modelo para usar en este espacio de trabajo.",
      save: "Usar este modelo",
      saving:
        "Estableciendo el modelo como predeterminado del espacio de trabajo...",
      missing_credentials: "¡A este proveedor le faltan credenciales!",
      missing_credentials_description:
        "Haz clic para configurar las credenciales",
    },
    submit: "Enviar",
    edit_info_user:
      '"Enviar" regenera la respuesta de la IA. "Guardar" actualiza solo tu mensaje.',
    edit_info_assistant:
      "Los cambios que realice se guardarán directamente en esta respuesta.",
    see_less: "Ver menos",
    see_more: "Ver más",
    tools: "Herramientas",
    text_size_label: "Tamaño del texto",
    select_model: "Seleccionar modelo",
    sources: "Fuentes",
    document: "Documento",
    similarity_match: "partido",
    source_count_one: "{{count}} de referencia",
    source_count_other: "{{count}} referencias",
    add_new: "Añadir nuevo",
    edit: "Editar",
    publish: "Publicar",
    stop_generating: "Dejar de generar respuestas",
    slash_commands: "Comandos abreviados",
    agent_skills: "Habilidades del agente",
    manage_agent_skills: "Gestionar las habilidades del agente.",
    agent_skills_disabled_in_session:
      "No es posible modificar las habilidades durante una sesión con un agente activo. Primero, utilice el comando `/exit` para finalizar la sesión.",
    start_agent_session: "Iniciar sesión como agente",
    use_agent_session_to_use_tools:
      "Puede utilizar las herramientas disponibles en el chat iniciando una sesión con un agente utilizando el prefijo '@agent' al principio de su mensaje.",
    agent_invocation: {
      model_wants_to_call: "El modelo quiere llamar",
      approve: "Aprobar",
      reject: "Rechazar",
      always_allow: "Siempre asegúrese de que haya {{skillName}}",
      tool_call_was_approved: "La solicitud de herramientas ha sido aprobada.",
      tool_call_was_rejected: "La solicitud de herramienta fue rechazada.",
      clarifying_skip: "Deje que el agente decida.",
      clarifying_submit: "Enviar",
      clarifying_skipped: "Deje que el agente tome la decisión.",
      clarifying_timeout: "No se recibió la respuesta a tiempo.",
      clarifying_pagination: "{{current}} de {{total}}",
      clarifying_prev_aria: "Pregunta anterior",
      clarifying_next_aria: "Siguiente pregunta",
      clarifying_close_aria: "Cerrar y saltar",
      clarifying_other: "Otros",
      clarifying_other_placeholder: "Escribe tu respuesta",
      batch_progress: "{{answered}} de {{total}} respondió",
      batch_skip_this: "Saltar",
      batch_submit_all: "Enviar todo",
      batch_next: "Siguiente",
      answer_skipped: "[el usuario saltó la sección]",
      email: {
        send_title: "Enviar correo",
        reply_title: "Enviar respuesta",
        draft_title: "Crear borrador",
        draft_reply_title: "Crear borrador de respuesta",
        update_draft_title: "Actualizar borrador",
        send_draft_title: "Enviar borrador",
        via_provider: "vía {{provider}}",
        to: "Para:",
        subject: "Asunto:",
        add_recipient: "Añadir destinatario",
        remove_recipient: "Quitar {{email}}",
        edit: "Editar",
        done: "Listo",
        deny: "Rechazar",
        sent_to: "Para {{recipients}}",
        sent: "Enviado",
        saved_to: "Borrador guardado · Para {{recipients}}",
        saved: "Borrador guardado",
        attachment_one: "{{count}} adjunto",
        attachment_other: "{{count}} adjuntos",
        not_sent_denied: "No enviado · se indicó al agente que se detuviera",
        not_sent_timeout: "No enviado · sin respuesta a tiempo",
        not_saved_denied: "No guardado · se indicó al agente que se detuviera",
        not_saved_timeout: "No guardado · sin respuesta a tiempo",
        show_preview: "Mostrar correo",
        hide_preview: "Ocultar correo",
      },
    },
    custom_skills: "Habilidades personalizadas",
    agent_flows: "Flujos de agentes",
    no_tools_found: "No se encontraron herramientas coincidentes.",
    loading_mcp_servers: "Cargando servidores de MCP...",
    app_integrations: "Integraciones de aplicaciones",
    sub_skills: "Habilidades específicas",
    memories: {
      title: "Recuerdos",
      empty:
        "Todavía no hay recuerdos. Puedes pedirle al agente que recuerde algo o",
      empty_cta: "crear un nuevo recuerdo",
      tab_workspace: "Espacio de trabajo",
      tab_global: "Global",
      auto_extraction: {
        label: "Memorias automáticas",
        description:
          "Deje que su asistente cree recuerdos automáticamente en segundo plano.",
      },
      menu: {
        edit: "Editar",
        delete: "Eliminar",
        move_to_global: "Pasar a nivel global",
        move_to_workspace: "Ir a la pantalla de trabajo",
      },
      modal: {
        create_title: "Crear recuerdos",
        edit_title: "Editar memoria",
        create_description:
          'Las memorias deben ser una declaración concisa y única. Por ejemplo: "El usuario prefiere Python a JavaScript".',
        edit_description: "Actualiza el contenido de esta memoria.",
        label: "Memoria",
        placeholder:
          "Por ejemplo, el nombre del usuario es Joe, el usuario trabaja en AnythingLLM, etc.",
        create: "Crear",
        save: "Guardar",
        cancel: "Cancelar",
      },
    },
    stt_unsupported:
      "El acceso al micrófono no está soportado en este navegador.",
    stt_mic_denied:
      "No se pudo acceder al micrófono. Por favor, conceda los permisos y vuelva a intentarlo.",
    stt_transcription_failed: "No se pudo realizar la transcripción: {{error}}",
    export: "Exportar la conversación como...",
    exporting: "Exportando...",
    preset_img_description:
      "Generar una imagen a partir de una descripción textual.",
    generating_response: "Generar respuesta",
    response_failed: "No fue posible responder al mensaje.",
    response_failed_reason: "Razón: {{reason}}",
    thought_in_progress: "El modelo está pensando…",
    thoughts: "Ideas, reflexiones",
    leave_generating: {
      title: "¿Debe dejar de generar respuestas?",
      description:
        "A continuación, finalizará esta conversación, lo que impedirá que el modelo genere una respuesta y no podrá recuperarse.",
      cancel: "Cancelar",
      confirm: "Continúa",
    },
    context_window: {
      title: "Ventana de contexto",
      usage: "{{used}} / {{window}} tokens",
      estimates: "El recuento de tokens es una estimación.",
      parts: {
        system: "Prompt del sistema",
        tools: "Definiciones de herramientas",
        chat: "Mensajes del chat",
        files: "Archivos y documentos",
        other: "Otros (resultados de herramientas y de búsqueda, recuerdos)",
      },
      attached_files: "Archivos adjuntos ({{count}})",
      tokens: "{{tokens}} tokens",
      no_files: "Ningún archivo adjunto",
    },
  },
  profile_settings: {
    edit_account: "Editar cuenta",
    profile_picture: "Foto de perfil",
    remove_profile_picture: "Eliminar foto de perfil",
    username: "Nombre de usuario",
    new_password: "Nueva contraseña",
    password_description: "La contraseña debe tener al menos 8 caracteres",
    cancel: "Cancelar",
    update_account: "Actualizar cuenta",
    theme: "Preferencia de tema",
    language: "Idioma preferido",
    failed_upload: "Error al subir la foto de perfil: {{error}}",
    upload_success: "Foto de perfil subida.",
    failed_remove: "Error al eliminar la foto de perfil: {{error}}",
    profile_updated: "Perfil actualizado.",
    failed_update_user: "Error al actualizar el usuario: {{error}}",
    account: "Cuenta",
    support: "Soporte",
    signout: "Cerrar sesión",
  },
  "keyboard-shortcuts": {
    title: "Atajos de teclado",
    shortcuts: {
      settings: "Abrir configuración",
      workspaceSettings: "Abrir configuración del espacio de trabajo actual",
      home: "Ir a Inicio",
      workspaces: "Administrar espacios de trabajo",
      apiKeys: "Configuración de claves de API",
      llmPreferences: "Preferencias de LLM",
      chatSettings: "Configuración del chat",
      help: "Mostrar ayuda de atajos de teclado",
      showLLMSelector: "Mostrar selector de LLM del espacio de trabajo",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "¡Éxito!",
        success_description:
          "¡Tu prompt del sistema ha sido publicado en el Centro de la Comunidad!",
        success_thank_you: "¡Gracias por compartir con la Comunidad!",
        view_on_hub: "Ver en el Centro de la Comunidad",
        modal_title: "Publicar prompt del sistema",
        name_label: "Nombre",
        name_description:
          "Este es el nombre para mostrar de tu prompt del sistema.",
        name_placeholder: "Mi prompt del sistema",
        description_label: "Descripción",
        description_description:
          "Esta es la descripción de tu prompt del sistema. Úsala para describir el propósito de tu prompt del sistema.",
        tags_label: "Etiquetas",
        tags_description:
          "Las etiquetas se utilizan para identificar tu prompt del sistema para una búsqueda más fácil. Puedes agregar varias etiquetas. Máximo 5 etiquetas. Máximo 20 caracteres por etiqueta.",
        tags_placeholder: "Escribe y presiona Enter para agregar etiquetas",
        visibility_label: "Visibilidad",
        public_description:
          "Los prompts del sistema públicos son visibles para todos.",
        private_description:
          "Los prompts del sistema privados solo son visibles para ti.",
        publish_button: "Publicar en el Centro de la Comunidad",
        submitting: "Publicando...",
        prompt_label: "Prompt",
        prompt_description:
          "Este es el prompt del sistema real que se utilizará para guiar al LLM.",
        prompt_placeholder: "Ingresa tu prompt del sistema aquí...",
      },
      agent_flow: {
        success_title: "¡Éxito!",
        success_description:
          "¡Tu flujo de agente ha sido publicado en el Centro de la Comunidad!",
        success_thank_you: "¡Gracias por compartir con la Comunidad!",
        view_on_hub: "Ver en el Centro de la Comunidad",
        modal_title: "Publicar flujo de agente",
        name_label: "Nombre",
        name_description:
          "Este es el nombre para mostrar de tu flujo de agente.",
        name_placeholder: "Mi flujo de agente",
        description_label: "Descripción",
        description_description:
          "Esta es la descripción de tu flujo de agente. Úsala para describir el propósito de tu flujo de agente.",
        tags_label: "Etiquetas",
        tags_description:
          "Las etiquetas se utilizan para identificar tu flujo de agente para una búsqueda más fácil. Puedes agregar varias etiquetas. Máximo 5 etiquetas. Máximo 20 caracteres por etiqueta.",
        tags_placeholder: "Escribe y presiona Enter para agregar etiquetas",
        visibility_label: "Visibilidad",
        submitting: "Publicando...",
        submit: "Publicar en el Centro de la Comunidad",
        privacy_note:
          "Los flujos de agente siempre se suben como privados para proteger cualquier dato sensible. Puedes cambiar la visibilidad en el Centro de la Comunidad después de publicar. Por favor, verifica que tu flujo no contenga ninguna información sensible o privada antes de publicar.",
      },
      slash_command: {
        success_title: "¡Éxito!",
        success_description:
          "¡Tu comando de barra ha sido publicado en el Centro de la Comunidad!",
        success_thank_you: "¡Gracias por compartir con la Comunidad!",
        view_on_hub: "Ver en el Centro de la Comunidad",
        modal_title: "Publicar comando de barra",
        name_label: "Nombre",
        name_description:
          "Este es el nombre para mostrar de tu comando de barra.",
        name_placeholder: "Mi comando de barra",
        description_label: "Descripción",
        description_description:
          "Esta es la descripción de tu comando de barra. Úsala para describir el propósito de tu comando de barra.",
        tags_label: "Etiquetas",
        tags_description:
          "Las etiquetas se utilizan para identificar tu comando de barra para una búsqueda más fácil. Puedes agregar varias etiquetas. Máximo 5 etiquetas. Máximo 20 caracteres por etiqueta.",
        tags_placeholder: "Escribe y presiona Enter para agregar etiquetas",
        visibility_label: "Visibilidad",
        public_description:
          "Los comandos de barra públicos son visibles para todos.",
        private_description:
          "Los comandos de barra privados solo son visibles para ti.",
        publish_button: "Publicar en el Centro de la Comunidad",
        submitting: "Publicando...",
        prompt_label: "Prompt",
        prompt_description:
          "Este es el prompt que se utilizará cuando se active el comando de barra.",
        prompt_placeholder: "Ingresa tu prompt aquí...",
      },
      generic: {
        unauthenticated: {
          title: "Se requiere autenticación",
          description:
            "Necesitas autenticarte con el Centro de la Comunidad de AnythingLLM antes de publicar elementos.",
          button: "Conectar al Centro de la Comunidad",
        },
      },
    },
  },
  security: {
    title: "Seguridad",
    multiuser: {
      title: "Modo multiusuario",
      description:
        "Configura tu instancia para que sea compatible con tu equipo activando el modo multiusuario.",
      enable: {
        "is-enable": "El modo multiusuario está habilitado",
        enable: "Habilitar modo multiusuario",
        description:
          "Por defecto, serás el único administrador. Como administrador, deberás crear cuentas para todos los nuevos usuarios o administradores. No pierdas tu contraseña, ya que solo un usuario administrador puede restablecer las contraseñas.",
        username: "Nombre de usuario de la cuenta de administrador",
        password: "Contraseña de la cuenta de administrador",
      },
    },
    password: {
      title: "Protección con contraseña",
      description:
        "Protege tu instancia de AnythingLLM con una contraseña. Si la olvidas, no hay método de recuperación, así que asegúrate de guardar esta contraseña.",
      "password-label": "Contraseña de la instancia",
    },
  },
  home: {
    welcome: "Bienvenido",
    chooseWorkspace: "Elige un espacio de trabajo para comenzar a chatear!",
    notAssigned:
      "Actualmente no estás asignado a ningún espacio de trabajo.\nPor favor, contacta a tu administrador para solicitar acceso a un espacio de trabajo.",
    goToWorkspace: 'Ir a "{{workspace}}"',
  },
  telegram: {
    title: "Bot de Telegram",
    description:
      "Conecte su instancia de AnythingLLM a Telegram para poder conversar con sus espacios de trabajo desde cualquier dispositivo.",
    setup: {
      step1: {
        title: "Paso 1: Crea tu bot de Telegram.",
        description:
          "Abra el bot @BotFather en Telegram, envíe /newbot al chat con <code>@BotFather, siga las instrucciones y copie el token de la API.",
        "open-botfather": "Iniciar BotFather",
        "instruction-1": "1. Abra el enlace o escanee el código QR.",
        "instruction-2":
          "2. Enviar <code>/newbot</code> a <code>@BotFather</code>",
        "instruction-3":
          "3. Elija un nombre y un nombre de usuario para su bot.",
        "instruction-4": "4. Copie el token de la API que reciba.",
      },
      step2: {
        title: "Paso 2: Conecte su bot.",
        description:
          "Copia el token de API que recibiste de @BotFather y selecciona un espacio de trabajo predeterminado para que tu bot pueda comunicarse.",
        "bot-token": "Token de Bot",
        connecting: "Conectando...",
        "connect-bot": "Bot de conexión",
      },
      security: {
        title: "Configuraciones de seguridad recomendadas",
        description:
          "Para una mayor seguridad, configure estas opciones a través de @BotFather.",
        "disable-groups": "— Evitar que se añadan bots a los grupos",
        "disable-inline":
          "— Evitar que los bots se utilicen en búsquedas dentro de la página.",
        "obscure-username":
          "Utiliza un nombre de usuario para el bot que no sea obvio para reducir su visibilidad.",
      },
      "toast-enter-token": "Por favor, introduzca un token de bot.",
      "toast-connect-failed": "No se pudo establecer la conexión con el bot.",
    },
    connected: {
      status: "Conectado",
      "status-disconnected":
        "Desconectado — el token puede estar caducado o ser inválido.",
      "placeholder-token": "Pegar nuevo token de bot...",
      reconnect: "Restablecer la conexión",
      workspace: "Espacio de trabajo",
      "bot-link": "Enlace a bot",
      "voice-response": "Respuesta por voz",
      disconnecting: "Desconectando...",
      disconnect: "Desconectar",
      "voice-text-only": "Solo texto",
      "voice-mirror":
        "Espejo (responder con voz cuando el usuario envía una grabación de voz)",
      "voice-always":
        "Siempre incluir una grabación de voz (enviar audio con cada respuesta).",
      "toast-disconnect-failed": "No se pudo desconectar el robot.",
      "toast-reconnect-failed":
        "No se pudo restablecer la conexión con el bot.",
      "toast-voice-failed": "No se pudo actualizar el modo de voz.",
      "toast-approve-failed": "No se pudo aprobar el usuario.",
      "toast-deny-failed": "No se pudo negar la solicitud del usuario.",
      "toast-revoke-failed": "No se pudo revocar el acceso del usuario.",
    },
    users: {
      "pending-description":
        "Usuarios que están esperando la verificación. Compara el código de emparejamiento que se muestra aquí con el que aparece en su conversación de Telegram.",
      unknown: "Desconocido",
    },
  },
  scheduledJobs: {
    title: "Tareas programadas",
    enableNotifications:
      "Activar las notificaciones del navegador para los resultados de búsqueda de empleo.",
    description:
      "Cree tareas de IA recurrentes que se ejecuten según un horario. Cada tarea ejecuta una instrucción con herramientas opcionales y guarda el resultado para su revisión.",
    newJob: "Nuevo trabajo",
    loading: "Cargando...",
    emptyTitle: "Aún no hay tareas programadas.",
    emptySubtitle: "Cree uno para empezar.",
    table: {
      name: "Nombre",
      schedule: "Horario",
      status: "Estado",
      lastRun: "Última carrera",
      nextRun: "Próxima carrera",
      actions: "Acciones",
    },
    confirmDelete: "¿Está seguro de que desea eliminar esta tarea programada?",
    toast: {
      deleted: "Trabajo eliminado",
      triggered: "La tarea se ha completado con éxito.",
      triggerFailed: "No se pudo iniciar la tarea.",
      triggerSkipped: "Ya se ha iniciado el trabajo.",
      killed: "La tarea se completó con éxito.",
      killFailed: "No logró detener el trabajo.",
    },
    row: {
      neverRun: "Nunca corras",
      viewRuns: "Ejecución de pruebas",
      runNow: "¡Corre ahora!",
      enable: "Habilitar",
      disable: "Desactivar",
      edit: "Editar",
      delete: "Eliminar",
    },
    modal: {
      titleEdit: "Modificar tarea programada",
      titleNew: "Nueva tarea programada",
      nameLabel: "Nombre",
      namePlaceholder: "p. ej., Resumen diario de noticias",
      promptLabel: "Solicitud",
      promptPlaceholder: "La instrucción para ejecutarlo en cada ejecución...",
      scheduleLabel: "Horario",
      modeBuilder: "Constructor",
      modeCustom: "Personalizado",
      cronPlaceholder: "Expresión de cron (por ejemplo, 0 9 * * *)",
      currentSchedule: "Horario actual:",
      toolsLabel: "Herramientas (opcional)",
      toolsDescription:
        "Seleccione las herramientas disponibles para esta tarea. Si ninguna herramienta está seleccionada, la tarea se ejecutará sin utilizar ninguna herramienta.",
      toolsSearch: "Buscar",
      toolsNoResults: "No se encontraron herramientas que coincidan.",
      required: "Requerido",
      requiredFieldsBanner:
        "Por favor, complete todos los campos obligatorios para crear el anuncio de empleo.",
      cancel: "Cancelar",
      saving: "Ahorrando...",
      updateJob: "Actualizar puesto de trabajo",
      createJob: "Crear empleo",
      jobUpdated: "Puesto actualizado",
      jobCreated: "Puesto creado",
    },
    builder: {
      fallbackWarning:
        'Esta expresión no se puede modificar visualmente. Cambie a "Personalizado" para mantenerla, o modifique cualquier cosa debajo para reemplazarla.',
      run: "Correr",
      frequency: {
        minute: "cada minuto",
        hour: "por hora",
        day: "diario",
        week: "semanal",
        month: "mensual",
      },
      every: "Cada",
      minuteOne: "1 minuto",
      minuteOther: "{{count}} minutos",
      atMinute: "En el minuto",
      pastEveryHour: "cada hora",
      at: "A partir de",
      on: "Sobre",
      onDay: "En un día",
      ofEveryMonth: "de cada mes",
      weekdays: {
        sun: "Sol",
        mon: "Una",
        tue: "Martes",
        wed: "Miércoles",
        thu: "Jueves",
        fri: "Viernes",
        sat: "Sábado",
      },
    },
    runHistory: {
      back: "Volver a las ofertas de empleo",
      title: "Historial de ejecuciones: {{name}}",
      schedule: "Horario:",
      emptyTitle: "Aún no hay candidatos para este puesto.",
      emptySubtitle: "Ejecute la tarea ahora y vea los resultados.",
      runNow: "¡Corre ahora!",
      table: {
        status: "Estado",
        started: "Comenzó",
        duration: "Duración",
        error: "Error",
      },
      stopJob: "Suspender el empleo",
    },
    runDetail: {
      loading: "Cargando detalles de la ejecución...",
      notFound: "No se encontró la ejecución.",
      back: "Regreso; Atrás",
      unknownJob: "Puesto sin especificar",
      runHeading: "{{name}} — Ejecutar la prueba #{{id}}",
      duration: "Duración: {{value}}",
      creating: "Creando...",
      threadFailed: "No se pudo crear el hilo.",
      sections: {
        prompt: "Indicación",
        error: "Error",
        thinking: "Ideas ({{count}})",
        toolCalls: "Llamadas a herramientas ({{count}})",
        files: "Archivos ({{count}})",
        response: "Respuesta",
        metrics: "Indicadores",
      },
      metrics: {
        promptTokens: "Palabras clave:",
        completionTokens: "Tokens de finalización:",
      },
      stopJob: "Suspender el empleo",
      killing: "Detener...",
      continueInThread: "Continuar en el chat",
    },
    toolCall: {
      arguments: "Argumentos:",
      showResult: "Mostrar resultado",
      hideResult: "Ocultar resultado",
    },
    file: {
      unknown: "Archivo desconocido",
      download: "Descargar",
      downloadFailed: "No se pudo descargar el archivo.",
      types: {
        powerpoint: "Presentación de diapositivas",
        pdf: "Documento en formato PDF",
        word: "Documento de Word",
        spreadsheet: "Hoja de cálculo",
        generic: "Archivo",
      },
    },
    status: {
      completed: "Completado",
      failed: "Fracasado",
      timed_out: "Tiempo agotado",
      running: "Correr",
      queued: "En cola",
    },
  },
  "model-router": {
    title: "Enrutadores modelo",
    description:
      "Los enrutadores de modelos le permiten definir reglas para dirigir automáticamente los mensajes de chat a diferentes proveedores y modelos de LLM, según las condiciones.",
    table: {
      name: "Nombre",
      fallback:
        "Plan de contingencia\nOpción alternativa\nSolución alternativa\nRecurso alternativo",
      rules: "Reglas",
      workspaces: "Espacios de trabajo",
    },
    "no-routers": "Aún no existen modelos de routers.",
    "empty-description":
      "Ningún enrutador ha sido configurado aún. Cree uno para comenzar.",
    "new-router-button": "Nuevo router",
    "delete-confirm":
      '¿Está seguro de que desea eliminar el enrutador "{{name}}"?\nEsto eliminará todas sus reglas y desconectará cualquier espacio de trabajo que lo utilice.\n\nEsta acción es irreversible.',
    "toast-deleted": "Enrutador eliminado",
    "toast-delete-failed": "No se pudo eliminar el router: {{error}}",
    "new-router": {
      title: "Crear un nuevo router",
      name: "Nombre",
      "name-placeholder": "p. ej., Optimizador de costes",
      description: "Descripción",
      "description-placeholder": "Descripción opcional",
      "fallback-label": "Proveedor principal y modelo",
      "fallback-description":
        "Se utiliza cuando no se encuentra ninguna regla de enrutamiento que coincida. También se utiliza para evaluar las reglas clasificadas por modelos de lenguaje.",
      "cooldown-label": "Tiempo de enfriamiento (segundos)",
      "cooldown-help":
        "Durante cuánto tiempo se guarda la decisión de enrutamiento antes de volver a evaluar las reglas. Establecer en 0 para desactivar el almacenamiento en caché.",
      "name-required": "Se requiere el nombre.",
      "fallback-required": "Se requiere el proveedor principal y el modelo.",
      cancel: "Cancelar",
      create: "Crear enrutador",
    },
    "edit-router": {
      "back-to-routers": "Volver a los enrutadores modelo",
      title: "Editar enrutador: {{name}}",
      save: "Guardar cambios",
      "toast-update-failed": "No se pudo actualizar el router.",
    },
    rules: {
      title: "Reglas de enrutamiento",
      "title-with-name": "Reglas del enrutador: {{name}}",
      description:
        "Defina las reglas que determinan cuándo y cómo se envían los mensajes de chat a proveedores y modelos específicos.",
      "add-rule": "Añadir regla",
      "delete-confirm": 'Eliminar la regla "{{title}}"?',
      "toast-delete-failed": "No se pudo eliminar la regla.",
      "toast-reorder-failed": "No se pudieron aplicar las reglas.",
      "no-rules": "Aún no hay reglas.",
      "empty-description":
        "Agrega una regla para dirigir específicamente los mensajes de chat a ciertos proveedores y modelos.",
      "new-rule-button": "Nueva regla",
      "calculated-section-label":
        "Reglas calculadas — evaluadas en primer lugar, siguiendo un orden de prioridad.",
      "llm-section-label":
        "Reglas de LLM: evaluadas por lotes si ninguna regla calculada coincide.",
      "llm-rule-body":
        'Coincide con "<desc>"{{description}}"</desc>" y luego redirige a <route>{{route}}</route>',
      "calculated-no-conditions":
        "Sin condiciones — ruta a <route>{{route}}</route>",
      "calculated-single-condition":
        'Si [<prop>] [{{property}}] [</prop>] [{{comparator}}] [<val>] "[{{value}}]" [</val>], entonces dirigir a [<route>] [{{route}}] [</route>].',
      "calculated-multi-condition":
        "Si {{quantifier}} de <cond>{{conditions}}</cond> entonces, dirigir a <route>{{route}}</route>",
      "comparator-contains": "contiene",
      "comparator-matches": "partidos",
      "comparator-between": "entre",
      "badge-llm": "Modelo de lenguaje grande (LLM)",
      "badge-calculated": "Calculado",
      "aria-drag-to-reorder": "Arrastra para reordenar",
      "aria-edit-rule": "Regla de edición",
      "aria-delete-rule": "Eliminar regla",
      "quantifier-any": "CUALQUIERA",
      "quantifier-all": "TODO",
    },
    "rule-form": {
      "title-label": "Título",
      "rule-type": "Tipo de regla",
      "property-label": "Propiedad",
      "property-select": "Seleccionar",
      "comparator-label": "Comparador",
      "comparator-select": "Seleccionar",
      "value-label": "Valor",
      "add-condition": "Añadir condición",
      "remove-condition": "Eliminar la condición",
      "conditions-incomplete":
        "La condición {{index}} está incompleta: complete con la propiedad, el comparador y el valor.",
      "match-description-label": "Descripción del partido",
      "match-description-placeholder":
        "Por ejemplo, el usuario está preguntando sobre temas legales, contratos o cumplimiento normativo.",
      "match-description-help":
        "Describa la situación en la que desea que esta regla se aplique. Su modelo de lenguaje evaluará esta descripción para determinar si debe utilizarse.",
      "route-to-label": "Ruta hacia el proveedor y modelo",
      "route-to-description":
        "Cuando esta regla se cumple, utilice este proveedor/modelo.",
      cancel: "Cancelar",
      saving: "Ahorrando...",
      "update-rule": "Regla de actualización",
      "create-rule": "Crear regla",
      "title-required": "El título es obligatorio.",
      "toast-save-failed": "No se pudo guardar la regla.",
      "type-calculated-label": "Calculado",
      "type-calculated-description":
        "Coincide en función de las propiedades del mensaje, como el contenido, el número de tokens o la hora del día.",
      "type-llm-label": "Clasificación de LLM",
      "type-llm-description":
        "Utilice un modelo de lenguaje para clasificar el mensaje según una descripción que usted proporcione.",
      "prop-prompt-content": "Contenido solicitado",
      "prop-token-count": "Número de tokens en la conversación",
      "prop-message-count": "Número de mensajes de conversación",
      "prop-current-hour": "Hora actual (0-23)",
      "prop-has-image": "¿Tiene adjunto una imagen?",
      "cmp-contains": "contiene",
      "cmp-matches-regex": "coincidencias (expresiones regulares)",
      "cmp-equals": "igual a",
      "cmp-not-equals": "no es igual a",
      "cmp-greater-than": "mayor que",
      "cmp-greater-than-or-equal": "mayor o igual que",
      "cmp-less-than": "menor que",
      "cmp-less-than-or-equal": "menor o igual que",
      "cmp-between": "entre (incluyendo)",
      "placeholder-between-hour": "p.ej., 9:17 (de 9:00 a 17:00)",
      "placeholder-between-numeric": "p. ej. 10,50",
      "placeholder-hour": "p.ej. 18 (0-23)",
      "placeholder-message-count": "p. ej. 10",
      "placeholder-numeric": "p.ej. 4000",
      "placeholder-contains": "p. ej., código, Python, Rust",
      "placeholder-matches": "p. ej. /\\bpython\\b/i",
      "placeholder-default": "p. ej., código",
      "help-contains":
        "Lista separada por comas — coincide si la consulta contiene alguno de los valores (sin distinguir mayúsculas y minúsculas).",
      "help-matches":
        "Patrón de expresión regular. Utilice `/patrón/flags` para habilitar o deshabilitar la sensibilidad a mayúsculas y minúsculas (por defecto, la sensibilidad a mayúsculas y minúsculas está desactivada).",
      "bool-true": "Verdadero",
      "bool-false": "Falso",
    },
    "provider-picker": {
      "select-provider": "Seleccionar proveedor",
      "setup-required": "(requiere configuración)",
      "loading-models": "Cargando modelos...",
      "select-model": "Seleccionar modelo",
      "enter-model": "Introduzca el nombre del modelo",
      "select-provider-first": "Primero, elija un proveedor.",
      "configure-to-continue": "Configure {{name}} para continuar",
      "configure-provider": "Configurar {{name}}",
      "setup-credentials":
        "Ingrese las credenciales necesarias para utilizar {{name}} como destino de enrutamiento.",
      cancel: "Cancelar",
      "save-settings": "Guardar ajustes",
      "toast-save-failed": "No se pudo guardar la configuración: {{error}}",
    },
    "router-selection": {
      "loading-routers": "Cargando enrutadores personalizados...",
      "no-routers-prefix-settings":
        "Ningún enrutador ha sido configurado todavía.",
      "no-routers-prefix-workspace": "No se han configurado enrutadores.",
      "no-routers-link": "Cree uno en la configuración del enrutador.",
      "model-router-label": "Router de ejemplo",
      "select-router": "Seleccione un enrutador.",
      "select-description":
        "Seleccione el enrutador que desea utilizar para este espacio de trabajo.",
      "no-routers-chat":
        "No hay enrutadores configurados. Cree uno en la sección Configuración > Proveedores de IA > Enrutador de Modelo.",
      "rule-count": "({{count}} reglas)",
    },
    metrics: {
      "model-router-default": "Router de modelo",
    },
    chat: {
      "select-router-error": "Seleccione un router",
      "invalid-model": "Selección de modelo no válida",
      "routed-to": "Dirigido a <route>{{model}}</route>",
      "routed-to-rule":
        "Enviado a <route>{{model}}</route> a través de <rule>{{ruleTitle}}</rule>",
    },
  },
  imageGeneration: {
    title: "Preferencias para la generación de imágenes",
    description:
      "Configurar el proveedor que se utiliza para generar imágenes a partir del comando `/img`.",
    provider: "Proveedor de generación de imágenes",
    card: {
      "failed-to-load": "No se pudo cargar la imagen.",
      "alt-text": "Imagen generada",
      edit: "Editar",
      download: "Descargar",
    },
    pending: {
      heading: "Generando su imagen...",
      description:
        "Esto puede tardar un poco. Aparecerá aquí en cuanto esté listo.",
      aborted: "La generación de imágenes se ha cancelado.",
    },
  },
  roles: {
    title: "Roles",
    description:
      "Cada usuario tiene un rol. Los roles integrados no se pueden cambiar. Un rol personalizado puede chatear en los espacios de trabajo a los que se añadan sus usuarios, además de los permisos que elijas. Solo los administradores pueden gestionar roles. Al eliminar un rol personalizado, sus usuarios pasan al rol predeterminado.",
    "new-role": "Nuevo rol",
    table: {
      role: "Rol",
      permissions: "Permisos",
      users: "Usuarios",
    },
    "built-in": "Integrado",
    "chat-only": "Solo chat.",
    edit: "Editar",
    delete: "Eliminar",
    "delete-confirm": "¿Seguro que quieres eliminar el rol {{role}}?",
    "delete-users-note":
      "Usuarios con este rol: {{count}}. Pasarán a ser usuarios predeterminados.",
    "delete-irreversible": "Esta acción es irreversible.",
    deleted: "Rol eliminado.",
    builtin: {
      admin: {
        label: "Administrador",
        summary: "Puede ver y hacer todo en el sistema.",
      },
      manager: {
        label: "Gestor",
        summary:
          "Tiene todos los permisos de espacios de trabajo y usuarios. No puede modificar las conexiones de LLM, vectorDB, embedder ni otras.",
      },
      default: {
        label: "Predeterminado",
        summary:
          "Solo puede enviar chats, con archivos adjuntos, en los espacios de trabajo a los que se le añade.",
      },
    },
    modal: {
      "create-title": "Crear un rol",
      "edit-title": "Editar el rol {{role}}",
      name: "Nombre del rol",
      "name-placeholder": "Cargador de documentos",
      permissions: "Permisos",
      "permissions-hint":
        "Los usuarios con este rol siempre pueden chatear en los espacios de trabajo a los que se les añade. Elige qué más pueden hacer.",
      error: "Error: {{error}}",
      cancel: "Cancelar",
      save: "Guardar rol",
      create: "Crear rol",
    },
    hint: {
      title: "Permisos",
      chat: "Puede enviar chats con los espacios de trabajo a los que se le añade.",
      "no-providers":
        "No puede modificar las conexiones de LLM, vectorDB, embedder ni otras.",
    },
    groups: {
      workspace: {
        title: "Espacios de trabajo y usuarios",
        description:
          "Un gestor tiene todos estos permisos. Un usuario predeterminado solo adjunta archivos a los chats.",
      },
      system: {
        title: "Administración del sistema",
        description:
          "Solo los administradores tienen estos permisos por defecto. Concédelos con cuidado.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Acceder a todos los espacios de trabajo",
        description:
          "Abrir cualquier espacio de trabajo sin ser miembro. Sin este permiso, el rol solo llega a los espacios de trabajo de los que el usuario es miembro, y sus demás permisos de espacio de trabajo solo se aplican allí.",
      },
      workspacesCreate: {
        title: "Crear espacios de trabajo",
        description:
          "Crear nuevos espacios de trabajo. El creador pasa a ser miembro.",
      },
      workspacesManage: {
        title: "Gestionar la configuración del espacio de trabajo",
        description:
          "Cambiar la configuración y el prompt de un espacio de trabajo, restablecer su base de datos vectorial o eliminarlo.",
      },
      workspacesMembers: {
        title: "Gestionar los miembros del espacio de trabajo",
        description: "Elegir qué usuarios pertenecen a un espacio de trabajo.",
      },
      documentsAttach: {
        title: "Adjuntar archivos a los chats",
        description:
          "Adjuntar archivos e imágenes a un chat. Solo se leen para ese chat y no se añaden a los documentos del espacio de trabajo. Los usuarios predeterminados tienen este permiso.",
      },
      documentsManage: {
        title: "Gestionar los documentos del espacio de trabajo",
        description:
          "Subir e incrustar documentos en la base de conocimiento de un espacio de trabajo, eliminarlos y usar conectores de datos. La biblioteca de documentos es compartida, así que este rol ve todos los documentos subidos en la instancia.",
      },
      usersManage: {
        title: "Gestionar usuarios",
        description:
          "Crear, editar, suspender y eliminar usuarios. Solo pueden asignar roles que no tengan más permisos que los suyos, y nunca pueden tocar a un administrador.",
      },
      invitesManage: {
        title: "Gestionar invitaciones",
        description: "Crear y desactivar enlaces de invitación.",
      },
      chatsViewAll: {
        title: "Ver todos los chats",
        description:
          "Ver, exportar y eliminar los chats de todos los usuarios.",
      },
      customizationManage: {
        title: "Personalizar la instancia",
        description:
          "Cambiar el nombre, el logotipo, los enlaces del pie de página y otros ajustes de apariencia de la instancia.",
      },
      browserExtensionManage: {
        title: "Usar la extensión del navegador",
        description: "Crear y usar claves API de la extensión del navegador.",
      },
      localModelsManage: {
        title: "Gestionar modelos integrados",
        description:
          "Descargar y eliminar modelos del motor LLM integrado, cuando esté habilitado.",
      },
      aiProvidersManage: {
        title: "Gestionar proveedores de IA",
        description:
          "Cambiar la configuración de LLM, base de datos vectorial, embedder, división de texto, generación de imágenes, voz y transcripción, y los enrutadores de modelos.",
        warning:
          "Esto decide adónde se envía cada chat y documento de la instancia, y expone la configuración de los proveedores.",
      },
      defaultSystemPromptManage: {
        title: "Gestionar el prompt del sistema predeterminado",
        description:
          "Cambiar el prompt del sistema con el que empiezan los nuevos espacios de trabajo.",
      },
      promptVariablesManage: {
        title: "Gestionar variables del prompt del sistema",
        description:
          "Crear, editar y eliminar variables del prompt del sistema.",
      },
      agentSkillsManage: {
        title: "Gestionar habilidades del agente",
        description:
          "Activar y desactivar las habilidades del agente para la instancia y configurarlas, y gestionar flujos de agentes, servidores MCP y habilidades importadas.",
        warning:
          "Los servidores MCP y las habilidades importadas ejecutan código en el servidor, por lo que esto equivale casi al acceso de administrador.",
      },
      communityHubManage: {
        title: "Usar el Community Hub",
        description:
          "Conectar la instancia al Community Hub e importar o publicar elementos.",
        warning:
          "Las habilidades del agente importadas ejecutan código en el servidor.",
      },
      embedsManage: {
        title: "Gestionar incrustaciones de chat",
        description:
          "Crear, editar y eliminar widgets de incrustación de chat para cualquier espacio de trabajo, y ver y exportar sus chats.",
      },
      eventLogsManage: {
        title: "Ver registros de eventos",
        description: "Ver y borrar los registros de eventos de la instancia.",
      },
      apiKeysManage: {
        title: "Gestionar claves API de desarrollador",
        description: "Crear y eliminar claves API de desarrollador.",
        warning:
          "Una clave API de desarrollador puede hacer todo lo que puede un administrador, incluido crear administradores.",
      },
      mobileManage: {
        title: "Gestionar AnythingLLM Mobile",
        description:
          "Vincular y eliminar dispositivos de AnythingLLM Mobile. Un dispositivo vinculado actúa como el usuario que lo vinculó.",
      },
    },
  },
  retention: {
    title: "Política de retención",
    description:
      "Elige cuánto tiempo se conservan el historial de chats y los registros de eventos. Una vez al día, todo lo que supere el plazo se elimina de forma permanente. No se elimina nada hasta que actives una sección.",
    "load-failed": "No se pudo cargar la política de retención.",
    saved: "Política de retención guardada.",
    "save-failed": "No se pudo guardar la política de retención: {{error}}",
    expiry: {
      label: "Plazo",
      invalid: "El plazo debe ser un número entero, de 1 día a 100 años.",
      units: {
        days: "Días",
        weeks: "Semanas",
        months: "Meses",
        years: "Años",
      },
      days_one: "{{count}} día",
      days_other: "{{count}} días",
    },
    chats: {
      title: "Historial de chats",
      description:
        "Se aplica a todos los chats de los espacios de trabajo, incluidos los hilos, los chats de sesiones de la API, los chats que un usuario borró o eliminó y los chats del widget integrado.",
      enable: "Eliminar chats antiguos",
      "expiry-hint": "Los chats más antiguos que este plazo se eliminan.",
      mode: {
        label: "Comportamiento de retención",
        truncate: "Vaciar (recomendado)",
        "truncate-hint":
          "Borra el mensaje, la respuesta, las fuentes y los adjuntos. El chat se conserva como un registro vacío para que el uso y las métricas sigan cuadrando.",
        delete: "Eliminar",
        "delete-hint":
          "Elimina el registro completo del chat, incluidos los chats que se vaciaron antes.",
      },
      "memories-note":
        "Los recuerdos guardados a partir de los chats no se eliminan. Cada usuario gestiona sus propios recuerdos.",
    },
    "event-logs": {
      title: "Registros de eventos",
      description:
        "Los registros de eventos guardan acciones como inicios de sesión, cargas de documentos y cambios de configuración.",
      enable: "Eliminar registros de eventos antiguos",
      "expiry-hint":
        "Los registros de eventos más antiguos que este plazo se eliminan.",
    },
    confirm: {
      title: "¿Guardar la política de retención?",
      "chats-truncate":
        "Los chats con más de {{expiry}} se vaciarán en la próxima ejecución.",
      "chats-delete":
        "Los chats con más de {{expiry}} se eliminarán en la próxima ejecución.",
      "event-logs":
        "Los registros de eventos con más de {{expiry}} se eliminarán en la próxima ejecución.",
      irreversible: "Esta acción no se puede deshacer.",
      counting: "Contando lo que eliminaría la próxima ejecución...",
      "count-failed":
        "No se pudo contar lo que eliminaría la próxima ejecución.",
      "affected-chats_one": "La próxima ejecución eliminaría {{count}} chat.",
      "affected-chats_other":
        "La próxima ejecución eliminaría {{count}} chats.",
      "affected-event-logs_one":
        "La próxima ejecución eliminaría {{count}} registro de eventos.",
      "affected-event-logs_other":
        "La próxima ejecución eliminaría {{count}} registros de eventos.",
      cancel: "Cancelar",
      confirm: "Guardar política",
    },
  },
};

export default TRANSLATIONS;
