const TRANSLATIONS = {
  "onboarding": {
    "home": {
      "welcome": "Ongi etorri",
      "getStarted": "Hasi"
    },
    "llm": {
      "title": "LLM hobespena",
      "description": "AnythingLLM LLM hornitzaile askorekin erabil daiteke. Hau izango da txata kudeatuko duen zerbitzua."
    },
    "userSetup": {
      "title": "Erabiltzailearen konfigurazioa",
      "description": "Konfiguratu zure erabiltzaile-ezarpenak.",
      "howManyUsers": "Zenbat erabiltzailek erabiliko dute instantzia hau?",
      "justMe": "Ni bakarrik",
      "myTeam": "Nire taldea",
      "instancePassword": "Instantziaren pasahitza",
      "setPassword": "Pasahitz bat ezarri nahi duzu?",
      "passwordReq": "Pasahitzek gutxienez 8 karaktere izan behar dituzte.",
      "passwordWarn": "Garrantzitsua da pasahitz hau gordetzea, ez baitago hura berreskuratzeko modurik.",
      "adminUsername": "Administratzaile-kontuaren erabiltzaile-izena",
      "adminPassword": "Administratzaile-kontuaren pasahitza",
      "adminPasswordReq": "Pasahitzek gutxienez 8 karaktere izan behar dituzte.",
      "teamHint": "Modu lehenetsian, zu izango zara administratzaile bakarra. Hasierako konfigurazioa amaitutakoan, beste pertsona batzuk sortu eta gonbidatu ahal izango dituzu erabiltzaile edo administratzaile izateko. Ez galdu zure pasahitza, administratzaileek bakarrik berrezar ditzaketelako pasahitzak."
    },
    "data": {
      "title": "Datuen kudeaketa eta pribatutasuna",
      "description": "Zure datu pertsonalei dagokienez, gardentasunarekin eta kontrolarekin konprometituta gaude.",
      "settingsHint": "Ezarpen hauek edozein unetan alda daitezke berriro ezarpenetan."
    },
    "survey": {
      "title": "Ongi etorri AnythingLLM-ra",
      "description": "Lagun iezaguzu AnythingLLM zure beharretara egokitzen. Aukerakoa.",
      "email": "Zein da zure helbide elektronikoa?",
      "useCase": "Zertarako erabiliko duzu AnythingLLM?",
      "useCaseWork": "Lanerako",
      "useCasePersonal": "Erabilera pertsonalerako",
      "useCaseOther": "Beste bat",
      "comment": "Nola izan zenuen AnythingLLM-ren berri?",
      "commentPlaceholder": "Reddit, Twitter, GitHub, YouTube, etab. - Esaguzu nola aurkitu gintuzun!",
      "skip": "Saltatu inkesta",
      "thankYou": "Eskerrik asko zure iritziagatik!"
    }
  },
  "common": {
    "workspaces-name": "Lan-eremuaren izena",
    "selection": "Eredu-hautapena",
    "saving": "Gordetzen...",
    "saved": "Gordeta",
    "save": "Gorde aldaketak",
    "previous": "Aurreko orria",
    "next": "Hurrengo orria",
    "optional": "Aukerakoa",
    "yes": "Bai",
    "no": "Ez",
    "on": "Aktibatuta",
    "none": "Bat ere ez",
    "stopped": "Geldituta",
    "search": "Bilatu",
    "username_requirements": "Erabiltzaile-izenak 2-64 karaktere izan behar ditu, letra xehe batez hasi behar du, eta letra xeheak, zenbakiak, azpimarrak, marratxoak eta puntuak soilik izan ditzake.",
    "loading": "Kargatzen",
    "refresh": "Freskatu",
    "noResults": "Ez da emaitzarik aurkitu"
  },
  "home": {
    "welcome": "Ongi etorri",
    "chooseWorkspace": "Aukeratu lan-eremu bat txateatzen hasteko!",
    "notAssigned": "Une honetan ez zaude lan-eremu bakar bati ere esleituta.\nJarri harremanetan zure administratzailearekin lan-eremu baterako sarbidea eskatzeko.",
    "goToWorkspace": "Joan \"{{workspace}}\" lan-eremura"
  },
  "settings": {
    "title": "Instantziaren ezarpenak",
    "invites": "Gonbidapenak",
    "users": "Erabiltzaileak",
    "roles": "Rolak",
    "workspaces": "Lan-eremuak",
    "workspace-chats": "Lan-eremuetako txatak",
    "customization": "Pertsonalizazioa",
    "interface": "Interfazearen hobespenak",
    "branding": "Marka eta marka zuria",
    "chat": "Txata",
    "api-keys": "Garatzaileentzako APIa",
    "llm": "LLM",
    "transcription": "Transkripzioa",
    "embedder": "Txertatzailea",
    "text-splitting": "Testu-zatitzailea eta zatikatzea",
    "image-generation": "Irudi-sorkuntza",
    "voice-speech": "Ahotsa eta hizketa",
    "vector-database": "Datu-base bektoriala",
    "embeds": "Txat txertagarria",
    "security": "Segurtasuna",
    "event-logs": "Gertaeren erregistroak",
    "scheduled-jobs": "Programatutako lanak",
    "privacy": "Pribatutasuna eta datuak",
    "ai-providers": "AA hornitzaileak",
    "agent-skills": "Agentearen trebetasunak",
    "model-router": "Eredu-bideratzailea",
    "community-hub": {
      "title": "Community Hub",
      "trending": "Arakatu joerak",
      "your-account": "Zure kontua",
      "import-item": "Inportatu elementua"
    },
    "admin": "Administrazioa",
    "tools": "Tresnak",
    "system-prompt-variables": "Sistema-gonbitaren aldagaiak",
    "experimental-features": "Eginbide esperimentalak",
    "contact": "Jarri harremanetan laguntzarekin",
    "browser-extension": "Nabigatzailearen luzapena",
    "mobile-app": "AnythingLLM Mobile",
    "channels": "Kanalak",
    "available-channels": {
      "telegram": "Telegram"
    }
  },
  "roles": {
    "title": "Rolak",
    "description": "Erabiltzaile bakoitzak rol bat du. Rol integratuak ezin dira aldatu. Rol pertsonalizatu batek bere erabiltzaileak gehituta dauden lan-eremuetan txatea dezake, eta zuk aukeratutako baimenak ere baditu. Administratzaileek bakarrik kudea ditzakete rolak. Rol pertsonalizatu bat ezabatzean, haren erabiltzaileak rol lehenetsira itzultzen dira.",
    "new-role": "Rol berria",
    "table": {
      "role": "Rola",
      "permissions": "Baimenak",
      "users": "Erabiltzaileak"
    },
    "built-in": "Integratua",
    "chat-only": "Txata soilik.",
    "edit": "Editatu",
    "delete": "Ezabatu",
    "delete-confirm": "Ziur {{role}} rola ezabatu nahi duzula?",
    "delete-users-note": "Rol hau duten erabiltzaileak: {{count}}. Erabiltzaile lehenetsi bihurtuko dira.",
    "delete-irreversible": "Ekintza hau ezin da desegin.",
    "deleted": "Rola ezabatu da.",
    "builtin": {
      "admin": {
        "label": "Administratzailea",
        "summary": "Sistema osoan dena ikus eta egin dezake."
      },
      "manager": {
        "label": "Kudeatzailea",
        "summary": "Lan-eremuen eta erabiltzaileen baimen guztiak ditu. Ezin ditu aldatu LLM, vectorDB, txertaketa edo bestelako konexioak."
      },
      "default": {
        "label": "Lehenetsia",
        "summary": "Txatak bidal ditzake soilik, fitxategi-eranskinekin, gehituta dagoen lan-eremuetan."
      }
    },
    "modal": {
      "create-title": "Sortu rol bat",
      "edit-title": "Editatu {{role}} rola",
      "name": "Rolaren izena",
      "name-placeholder": "Dokumentu-igotzailea",
      "permissions": "Baimenak",
      "permissions-hint": "Rol hau duten erabiltzaileek beti txatea dezakete gehituta dauden lan-eremuetan. Aukeratu zer gehiago egin dezaketen.",
      "error": "Errorea: {{error}}",
      "cancel": "Utzi",
      "save": "Gorde rola",
      "create": "Sortu rola"
    },
    "hint": {
      "title": "Baimenak",
      "chat": "Txatak bidal ditzake gehituta dagoen lan-eremuetan.",
      "no-providers": "Ezin ditu aldatu LLM, vectorDB, txertaketa edo bestelako konexioak."
    },
    "groups": {
      "workspace": {
        "title": "Lan-eremuak eta erabiltzaileak",
        "description": "Kudeatzaile batek baimen hauek guztiak ditu. Erabiltzaile lehenetsi batek txatetan fitxategiak erantsi besterik ez du egiten."
      },
      "system": {
        "title": "Sistemaren administrazioa",
        "description": "Modu lehenetsian, administratzaileek bakarrik dituzte baimen hauek. Eman itzazu kontuz."
      }
    },
    "permission": {
      "workspacesViewAll": {
        "title": "Sartu lan-eremu guztietara",
        "description": "Ireki edozein lan-eremu bertara gehitu gabe. Baimen hau gabe, rolak erabiltzailea kide den lan-eremuetara soilik iristen da, eta lan-eremuei buruzko beste baimenak bertan soilik aplikatzen dira."
      },
      "workspacesCreate": {
        "title": "Sortu lan-eremuak",
        "description": "Sortu lan-eremu berriak. Sortzailea kide bihurtzen da."
      },
      "workspacesManage": {
        "title": "Kudeatu lan-eremuaren ezarpenak",
        "description": "Aldatu lan-eremu baten ezarpenak eta gonbita, berrezarri haren datu-base bektoriala edo ezabatu lan-eremua."
      },
      "workspacesMembers": {
        "title": "Kudeatu lan-eremuko kideak",
        "description": "Aukeratu zein erabiltzaile diren lan-eremu bateko kide."
      },
      "documentsAttach": {
        "title": "Erantsi fitxategiak txatei",
        "description": "Erantsi fitxategiak eta irudiak txat bati. Txat horretarako soilik irakurtzen dira, eta ez dira lan-eremuaren dokumentuetara gehitzen. Erabiltzaile lehenetsiek baimen hau dute."
      },
      "documentsManage": {
        "title": "Kudeatu lan-eremuko dokumentuak",
        "description": "Igo dokumentuak eta txertatu lan-eremu baten ezagutza-basean, kendu dokumentuak eta erabili datu-konektoreak. Dokumentu-liburutegia partekatua da; beraz, rol honek instantzian igotako dokumentu guztiak ikusten ditu."
      },
      "usersManage": {
        "title": "Kudeatu erabiltzaileak",
        "description": "Sortu, editatu, eten eta ezabatu erabiltzaileak. Beren baimenak baino gehiago ez duten rolak bakarrik eman ditzakete, eta ezin dute inoiz administratzailerik ukitu."
      },
      "invitesManage": {
        "title": "Kudeatu gonbidapenak",
        "description": "Sortu eta desaktibatu gonbidapen-estekak."
      },
      "chatsViewAll": {
        "title": "Ikusi txat guztiak",
        "description": "Ikusi, esportatu eta ezabatu erabiltzaile guztien txatak."
      },
      "customizationManage": {
        "title": "Pertsonalizatu instantzia",
        "description": "Aldatu instantziaren izena, logotipoa, orri-oineko estekak eta itxurari buruzko beste ezarpen batzuk."
      },
      "browserExtensionManage": {
        "title": "Erabili nabigatzailearen luzapena",
        "description": "Sortu eta erabili nabigatzailearen luzapenaren API gakoak."
      },
      "localModelsManage": {
        "title": "Kudeatu eredu integratuak",
        "description": "Deskargatu eta kendu LLM motor integratuaren ereduak, gaituta dagoenean."
      },
      "aiProvidersManage": {
        "title": "Kudeatu AA hornitzaileak",
        "description": "Aldatu LLM, datu-base bektorial, txertatzaile, testu-zatiketa, irudi-sorkuntza, ahots eta transkripzio ezarpenak, baita eredu-bideratzaileak ere.",
        "warning": "Honek erabakitzen du instantziako txat eta dokumentu bakoitza nora bidaltzen den, eta hornitzaileen ezarpenak agerian uzten ditu."
      },
      "defaultSystemPromptManage": {
        "title": "Kudeatu sistema-gonbit lehenetsia",
        "description": "Aldatu lan-eremu berriek hasieran duten sistema-gonbita."
      },
      "promptVariablesManage": {
        "title": "Kudeatu sistema-gonbitaren aldagaiak",
        "description": "Sortu, editatu eta ezabatu sistema-gonbitaren aldagaiak."
      },
      "agentSkillsManage": {
        "title": "Kudeatu agentearen trebetasunak",
        "description": "Aktibatu eta desaktibatu instantziako agente-trebetasunak eta konfiguratu, eta kudeatu agente-fluxuak, MCP zerbitzariak eta inportatutako trebetasunak.",
        "warning": "MCP zerbitzariek eta inportatutako trebetasunek kodea exekutatzen dute zerbitzarian; beraz, baimen hau administratzaile-sarbidetik oso hurbil dago."
      },
      "communityHubManage": {
        "title": "Erabili Community Hub",
        "description": "Konektatu instantzia Community Hub-era eta inportatu edo argitaratu elementuak.",
        "warning": "Inportatutako agente-trebetasunek kodea exekutatzen dute zerbitzarian."
      },
      "embedsManage": {
        "title": "Kudeatu txat txertagarriak",
        "description": "Sortu, editatu eta ezabatu edozein lan-eremutarako txat-widget txertagarriak, eta ikusi eta esportatu haien txatak."
      },
      "eventLogsManage": {
        "title": "Ikusi gertaeren erregistroak",
        "description": "Ikusi eta garbitu instantziako gertaeren erregistroak."
      },
      "apiKeysManage": {
        "title": "Kudeatu garatzaileentzako API gakoak",
        "description": "Sortu eta ezabatu garatzaileentzako API gakoak.",
        "warning": "Garatzaileentzako API gako batek administratzaile batek egin dezakeen guztia egin dezake, administratzaileak sortzea barne."
      },
      "mobileManage": {
        "title": "Kudeatu AnythingLLM Mobile",
        "description": "Parekatu eta kendu AnythingLLM Mobile gailuak. Parekatutako gailu batek hura parekatu zuen erabiltzaile gisa jarduten du."
      }
    }
  },
  "login": {
    "multi-user": {
      "welcome": "Ongi etorri",
      "placeholder-username": "Erabiltzaile-izena",
      "placeholder-password": "Pasahitza",
      "login": "Hasi saioa",
      "validating": "Egiaztatzen...",
      "forgot-pass": "Pasahitza ahaztu dut",
      "reset": "Berrezarri"
    },
    "sign-in": "Idatzi zure erabiltzaile-izena eta pasahitza zure {{appName}} instantziara sartzeko.",
    "password-reset": {
      "title": "Pasahitza berrezartzea",
      "description": "Eman behean pasahitza berrezartzeko behar den informazioa.",
      "recovery-codes": "Berreskuratze-kodeak",
      "back-to-login": "Itzuli saio-hasierara"
    }
  },
  "main-page": {
    "greeting": "Zertan lagun zaitzaket gaur?",
    "greetings": {
      "anytime": {
        "working_on": "Zertan ari gara lanean?",
        "on_your_mind": "Zer duzu buruan?",
        "where_to_start": "Nondik hasiko gara?",
        "ready": "Zu prest zaudenean, ni ere prest.",
        "think_it_through": "Pentsa dezagun ondo."
      },
      "morning": {
        "good_morning": "Egun on",
        "first_today": "Egun on. Zer egingo dugu lehenik gaur?",
        "fresh_start": "Hasiera berria. Nondik hasiko gara?"
      },
      "afternoon": {
        "good_afternoon": "Arratsalde on",
        "tackling": "Arratsalde on. Zeri helduko diogu?",
        "next_on_list": "Zer dago hurrengo zerrendan?",
        "keep_moving": "Jarrai dezagun aurrera."
      },
      "evening": {
        "good_evening": "Gabon",
        "finish_strong": "Gabon. Amai dezagun indartsu."
      },
      "night": {
        "midnight_oil": "Berandu arte lanean?",
        "late_one": "Gau luzea? Pentsa dezagun ondo.",
        "still_up": "Oraindik esna? Zu prest zaudenean, ni ere prest."
      }
    },
    "quickActions": {
      "createAgent": "Sortu agente bat",
      "editWorkspace": "Editatu lan-eremua",
      "uploadDocument": "Igo dokumentu bat"
    }
  },
  "new-workspace": {
    "title": "Lan-eremu berria",
    "placeholder": "Nire lan-eremua"
  },
  "workspaces—settings": {
    "general": "Ezarpen orokorrak",
    "chat": "Txat-ezarpenak",
    "vector": "Datu-base bektoriala",
    "members": "Kideak",
    "agent": "Agentearen konfigurazioa"
  },
  "general": {
    "vector": {
      "title": "Bektore kopurua",
      "description": "Zure datu-base bektorialeko bektoreen guztizko kopurua."
    },
    "names": {
      "description": "Honek zure lan-eremuaren bistaratze-izena bakarrik aldatuko du."
    },
    "message": {
      "title": "Iradokitako txat-mezuak",
      "description": "Pertsonalizatu zure lan-eremuko erabiltzaileei iradokiko zaizkien mezuak.",
      "add": "Gehitu mezu berria",
      "save": "Gorde mezuak",
      "heading": "Azaldu iezadazu",
      "body": "AnythingLLM-ren abantailak"
    },
    "delete": {
      "title": "Ezabatu lan-eremua",
      "description": "Ezabatu lan-eremu hau eta haren datu guztiak. Honek erabiltzaile guztientzat ezabatuko du lan-eremua.",
      "delete": "Ezabatu lan-eremua",
      "deleting": "Lan-eremua ezabatzen...",
      "confirm-start": "Lan-eremu osoa ezabatzera zoaz:",
      "confirm-end": "lan-eremua. Honek zure datu-base bektorialeko txertaketa bektorial guztiak kenduko ditu.\n\nJatorrizko iturburu-fitxategiak ez dira ukituko. Ekintza hau ezin da desegin."
    }
  },
  "chat": {
    "llm": {
      "title": "Lan-eremuko LLM hornitzailea",
      "description": "Lan-eremu honetan erabiliko diren LLM hornitzaile eta eredu zehatzak. Modu lehenetsian, sistemaren LLM hornitzailea eta ezarpenak erabiltzen ditu.",
      "search": "Bilatu LLM hornitzaile guztietan"
    },
    "model": {
      "title": "Lan-eremuko txat-eredua",
      "description": "Lan-eremu honetan erabiliko den txat-eredu zehatza. Hutsik badago, sistemaren LLM hobespena erabiliko du."
    },
    "mode": {
      "title": "Txat modua",
      "automatic": {
        "title": "Agentea",
        "description": "— tresnak automatikoki erabiliko ditu, ereduak eta hornitzaileak tresna-dei natiboak onartzen badituzte.<br />Tresna-dei natiboak onartzen ez badira, @agent komandoa erabili beharko duzu tresnak erabiltzeko."
      },
      "chat": {
        "title": "Txata",
        "description": "— LLMaren ezagutza orokorra <b>eta</b> aurkitutako dokumentuen testuingurua erabiliz emango ditu erantzunak.<br />@agent komandoa erabili beharko duzu tresnak erabiltzeko."
      },
      "query": {
        "title": "Kontsulta",
        "description": "— dokumentuen testuingurua aurkitzen bada <b>soilik</b> emango ditu erantzunak.<br />@agent komandoa erabili beharko duzu tresnak erabiltzeko."
      }
    },
    "history": {
      "title": "Txat-historia",
      "desc-start": "Erantzunaren epe laburreko memorian sartuko den aurreko txat kopurua.",
      "recommend": "20 gomendatzen da. "
    },
    "prompt": {
      "title": "Sistema-gonbita",
      "description": "Lan-eremu honetan erabiliko den gonbita. Definitu AAk erantzun bat sortzeko testuingurua eta jarraibideak. Arretaz landutako gonbita eman beharko zenuke, AAk erantzun egoki eta zehatza sor dezan.",
      "history": {
        "title": "Sistema-gonbitaren historia",
        "clearAll": "Garbitu dena",
        "noHistory": "Ez dago sistema-gonbitaren historiarik",
        "restore": "Leheneratu",
        "delete": "Ezabatu",
        "publish": "Argitaratu Community Hub-en",
        "deleteConfirm": "Ziur historiako elementu hau ezabatu nahi duzula?",
        "clearAllConfirm": "Ziur historia osoa garbitu nahi duzula? Ekintza hau ezin da desegin.",
        "expand": "Zabaldu"
      }
    },
    "refusal": {
      "title": "Kontsulta moduko ukatze-erantzuna",
      "desc-start": "Testuingururik aurkitzen ez bada",
      "query": "kontsulta",
      "desc-end": "moduan, ukatze-erantzun pertsonalizatu bat itzul dezakezu.",
      "tooltip-title": "Zergatik ikusten dut hau?",
      "tooltip-description": "Kontsulta moduan zaude, eta modu horrek zure dokumentuetako informazioa bakarrik erabiltzen du. Aldatu txat modura elkarrizketa malguagoak izateko, edo egin klik hemen gure dokumentazioa bisitatu eta txat moduei buruz gehiago jakiteko."
    },
    "no_response": "Ereduak ez du erantzun.",
    "agent_session_exited": "Agentearen saioa amaitu duzu.",
    "token_limit_reached": "Erantzunak irteerako token kopuru maximoa gainditu du. Handitu ereduaren irteerako token kopuru maximoa erantzun luzeagoak ahalbidetzeko.",
    "temperature": {
      "title": "LLMaren tenperatura",
      "desc-end": "Zenbat eta zenbaki handiagoa, orduan eta sortzaileagoa. Eredu batzuetan, balio handiegia ezartzeak erantzun inkoherenteak eragin ditzake. Utzi hutsik zure eredu-hornitzailearen balio lehenetsia erabiltzeko.",
      "placeholder": "Hornitzailearen lehenetsia"
    },
    "reasoning_effort": {
      "title": "Arrazoitze-ahalegina",
      "default": "Hornitzailearen lehenetsia",
      "cannot_disable": "Eredu honek ezin du arrazoitzea desaktibatu.",
      "levels": {
        "off": "Desaktibatuta",
        "on": "Aktibatuta",
        "minimal": "Minimoa",
        "low": "Txikia",
        "medium": "Ertaina",
        "high": "Handia",
        "xhigh": "Oso handia",
        "max": "Maximoa"
      }
    }
  },
  "vector-workspace": {
    "identifier": "Datu-base bektorialaren identifikatzailea",
    "snippets": {
      "title": "Testuinguru-zati kopuru maximoa",
      "description": "Ezarpen honek txat edo kontsulta bakoitzeko LLMari bidaliko zaizkion testuinguru-zatien kopuru maximoa kontrolatzen du.",
      "recommend": "Gomendatua: 4"
    },
    "doc": {
      "title": "Dokumentuen antzekotasun-atalasea",
      "description": "Iturri bat txatarekin erlazionatutzat jotzeko behar den gutxieneko antzekotasun-puntuazioa. Zenbat eta zenbaki handiagoa, orduan eta antzekoagoa izan behar du iturriak txatarekiko.",
      "zero": "Murrizketarik gabe",
      "low": "Txikia (antzekotasun-puntuazioa ≥ .25)",
      "medium": "Ertaina (antzekotasun-puntuazioa ≥ .50)",
      "high": "Handia (antzekotasun-puntuazioa ≥ .75)"
    },
    "reset": {
      "reset": "Berrezarri datu-base bektoriala",
      "resetting": "Bektoreak garbitzen...",
      "confirm": "Lan-eremu honen datu-base bektoriala berrezartzera zoaz. Honek une honetan txertatuta dauden txertaketa bektorial guztiak kenduko ditu.\n\nJatorrizko iturburu-fitxategiak ez dira ukituko. Ekintza hau ezin da desegin.",
      "error": "Ezin izan da lan-eremuaren datu-base bektoriala berrezarri!",
      "success": "Lan-eremuaren datu-base bektoriala berrezarri da!"
    }
  },
  "agent": {
    "performance-warning": "Tresna-deiak berariaz onartzen ez dituzten LLMen errendimendua ereduaren gaitasunen eta zehaztasunaren mende dago neurri handi batean. Gaitasun batzuk mugatuak izan daitezke edo ez funtzionatu.",
    "provider": {
      "title": "Lan-eremuko agentearen LLM hornitzailea",
      "description": "Lan-eremu honetako @agent agenteak erabiliko dituen LLM hornitzaile eta eredu zehatzak."
    },
    "mode": {
      "chat": {
        "title": "Lan-eremuko agentearen txat-eredua",
        "description": "Lan-eremu honetako @agent agenteak erabiliko duen txat-eredu zehatza."
      },
      "title": "Lan-eremuko agentearen eredua",
      "description": "Lan-eremu honetako @agent agenteak erabiliko duen LLM eredu zehatza.",
      "wait": "-- ereduen zain --"
    },
    "skill": {
      "rag": {
        "title": "RAG eta epe luzeko memoria",
        "description": "Baimendu agenteari zure dokumentu lokalak erabiltzen kontsulta bati erantzuteko, edo eskatu agenteari edukiaren zatiak \"gogoratzeko\", epe luzeko memoriatik berreskuratu ahal izateko."
      },
      "view": {
        "title": "Ikusi eta laburbildu dokumentuak",
        "description": "Baimendu agenteari une honetan txertatuta dauden lan-eremuko fitxategien edukia zerrendatzen eta laburbiltzen."
      },
      "scrape": {
        "title": "Erauzi webguneak",
        "description": "Baimendu agenteari webguneak bisitatzen eta haien edukia erauzten."
      },
      "generate": {
        "title": "Sortu grafikoak",
        "description": "Gaitu agente lehenetsia emandako datuetatik edo txatean emandakoetatik hainbat motatako grafikoak sortzeko."
      },
      "generateImage": {
        "title": "Sortu irudiak",
        "description": "Baimendu agenteari txatetik irudiak sortzen edo elkarrizketari erantsitako irudiak editatzen, konfiguratuta duzun irudi-sorkuntzako hornitzailea erabiliz.",
        "noProvider": "Ez dago irudi-sorkuntzako hornitzailerik konfiguratuta; beraz, trebetasun honek huts egingo du agenteak erabiltzen duenean. <a>Konfiguratu hornitzaile bat</a> lehenik."
      },
      "web": {
        "title": "Web-bilaketa",
        "description": "Gaitu zure agentea sarean bilatzeko zure galderei erantzuteko, web-bilaketako (SERP) hornitzaile batera konektatuta."
      },
      "sql": {
        "title": "SQL konektorea",
        "description": "Gaitu zure agentea SQL erabiltzeko zure galderei erantzuteko, SQL datu-baseen hainbat hornitzailetara konektatuta."
      },
      "scheduledJob": {
        "title": "Sortu programatutako lanak",
        "description": "Baimendu agenteari programatutako lan errepikariak sortzen txatetik (adib. \"lanegun guztietan 9:00etan, laburbildu nire sarrera-ontzia eta bidali iezadazu posta elektronikoz\"). Erabiltzaile bakarreko moduan soilik dago erabilgarri."
      },
      "filesystem": {
        "title": "Fitxategi-sistemarako sarbidea",
        "description": "Gaitu zure agentea direktorio jakin batean fitxategiak irakurtzeko, idazteko, bilatzeko eta kudeatzeko. Fitxategiak editatzea, direktorioetan nabigatzea eta edukia bilatzea onartzen ditu.",
        "learnMore": "Lortu trebetasun hau erabiltzeko moduari buruzko informazio gehiago",
        "configuration": "Konfigurazioa",
        "readActions": "Irakurtzeko ekintzak",
        "writeActions": "Idazteko ekintzak",
        "warning": "Fitxategi-sistemarako sarbidea arriskutsua izan daiteke, fitxategiak alda edo ezaba ditzakeelako. Kontsultatu <a>dokumentazioa</a> gaitu aurretik.",
        "skills": {
          "read-text-file": {
            "title": "Irakurri fitxategia",
            "description": "Irakurri fitxategien edukia (testua, kodea, PDFak, irudiak, etab.)"
          },
          "read-multiple-files": {
            "title": "Irakurri hainbat fitxategi",
            "description": "Irakurri hainbat fitxategi aldi berean"
          },
          "list-directory": {
            "title": "Zerrendatu direktorioa",
            "description": "Zerrendatu karpeta bateko fitxategiak eta direktorioak"
          },
          "search-files": {
            "title": "Bilatu fitxategiak",
            "description": "Bilatu fitxategiak izenaren edo edukiaren arabera"
          },
          "get-file-info": {
            "title": "Lortu fitxategiaren informazioa",
            "description": "Lortu fitxategiei buruzko metadatu xehatuak"
          },
          "write-text-file": {
            "title": "Idatzi testu-fitxategia",
            "description": "Sortu testu-fitxategi berriak edo gainidatzi lehendik dauden testu-fitxategiak"
          },
          "edit-file": {
            "title": "Editatu fitxategia",
            "description": "Egin lerroetan oinarritutako edizioak testu-fitxategietan"
          },
          "create-directory": {
            "title": "Sortu direktorioa",
            "description": "Sortu direktorio berriak"
          },
          "copy-file": {
            "title": "Kopiatu fitxategia",
            "description": "Kopiatu fitxategiak eta direktorioak"
          },
          "move-file": {
            "title": "Lekuz aldatu / berrizendatu fitxategia",
            "description": "Aldatu lekuz edo berrizendatu fitxategiak eta direktorioak"
          }
        }
      },
      "createFiles": {
        "title": "Dokumentuak sortzea",
        "description": "Gaitu zure agentea dokumentu-formatu bitarrak sortzeko, hala nola PowerPoint aurkezpenak, Excel kalkulu-orriak, Word dokumentuak eta PDFak. Fitxategiak txat-leihotik zuzenean deskarga daitezke.",
        "configuration": "Dokumentu mota erabilgarriak",
        "skills": {
          "create-text-file": {
            "title": "Testu-fitxategiak",
            "description": "Sortu edozein eduki eta luzapen duten testu-fitxategiak (.txt, .md, .json, .csv, etab.)"
          },
          "create-pptx": {
            "title": "PowerPoint aurkezpenak",
            "description": "Sortu PowerPoint aurkezpen berriak diapositiba, izenburu eta buletekin"
          },
          "create-pdf": {
            "title": "PDF dokumentuak",
            "description": "Sortu PDF dokumentuak Markdown edo testu arrunt batetik, oinarrizko estiloarekin"
          },
          "create-xlsx": {
            "title": "Excel kalkulu-orriak",
            "description": "Sortu Excel dokumentuak datu tabularretarako, orri eta estiloekin"
          },
          "create-docx": {
            "title": "Word dokumentuak",
            "description": "Sortu Word dokumentuak oinarrizko estilo eta formatuarekin"
          }
        }
      },
      "gmail": {
        "title": "GMail",
        "description": "Gaitu zure agentea Gmail-ekin elkarreragiteko: bilatu mezu elektronikoak, irakurri hariak, idatzi zirriborroak, bidali mezu elektronikoak eta kudeatu zure sarrera-ontzia. <a>Irakurri dokumentazioa</a>.",
        "multiUserWarning": "Gmail integrazioa ez dago erabilgarri erabiltzaile anitzeko moduan, segurtasun-arrazoiengatik. Desgaitu erabiltzaile anitzeko modua eginbide hau erabiltzeko.",
        "configuration": "Gmail konfigurazioa",
        "deploymentId": "Hedapenaren IDa",
        "deploymentIdHelp": "Zure Google Apps Script web-aplikazioaren hedapen-IDa",
        "apiKey": "API gakoa",
        "apiKeyHelp": "Zure Google Apps Script hedapenean konfiguratu duzun API gakoa",
        "configurationRequired": "Konfiguratu hedapenaren IDa eta API gakoa Gmail trebetasunak gaitzeko.",
        "configured": "Konfiguratuta",
        "searchSkills": "Bilatu trebetasunak...",
        "noSkillsFound": "Ez dago zure bilaketarekin bat datorren trebetasunik.",
        "categories": {
          "search": {
            "title": "Bilatu eta irakurri mezuak",
            "description": "Bilatu eta irakurri zure Gmail sarrera-ontziko mezu elektronikoak"
          },
          "drafts": {
            "title": "Mezu-zirriborroak",
            "description": "Sortu, editatu eta kudeatu mezu elektronikoen zirriborroak"
          },
          "send": {
            "title": "Bidali mezuak eta erantzun",
            "description": "Bidali mezu elektronikoak eta erantzun hariei berehala"
          },
          "threads": {
            "title": "Kudeatu posta-hariak",
            "description": "Kudeatu posta-hariak: markatu irakurrita/irakurri gabe, artxibatu, bota zakarrontzira"
          },
          "account": {
            "title": "Integrazioaren estatistikak",
            "description": "Ikusi postontziaren estatistikak eta kontuaren informazioa"
          }
        },
        "skills": {
          "getInbox": {
            "title": "Lortu sarrera-ontzia",
            "description": "Gmail-eko sarrera-ontziko mezuak lortzeko modu erraztua"
          },
          "search": {
            "title": "Bilatu mezuak",
            "description": "Bilatu mezu elektronikoak Gmail-en kontsulta-sintaxia erabiliz"
          },
          "readThread": {
            "title": "Irakurri haria",
            "description": "Irakurri posta-hari oso bat IDaren bidez"
          },
          "createDraft": {
            "title": "Sortu zirriborroa",
            "description": "Sortu mezu elektroniko baten zirriborro berria"
          },
          "createDraftReply": {
            "title": "Sortu erantzun-zirriborroa",
            "description": "Sortu lehendik dagoen hari baterako erantzun-zirriborro bat"
          },
          "updateDraft": {
            "title": "Eguneratu zirriborroa",
            "description": "Eguneratu lehendik dagoen mezu-zirriborro bat"
          },
          "getDraft": {
            "title": "Lortu zirriborroa",
            "description": "Berreskuratu zirriborro jakin bat IDaren bidez"
          },
          "listDrafts": {
            "title": "Zerrendatu zirriborroak",
            "description": "Zerrendatu mezu-zirriborro guztiak"
          },
          "deleteDraft": {
            "title": "Ezabatu zirriborroa",
            "description": "Ezabatu mezu-zirriborro bat"
          },
          "sendDraft": {
            "title": "Bidali zirriborroa",
            "description": "Bidali lehendik dagoen mezu-zirriborro bat"
          },
          "sendEmail": {
            "title": "Bidali mezua",
            "description": "Bidali mezu elektroniko bat berehala"
          },
          "replyToThread": {
            "title": "Erantzun hariari",
            "description": "Erantzun posta-hari bati berehala"
          },
          "markRead": {
            "title": "Markatu irakurritzat",
            "description": "Markatu hari bat irakurritzat"
          },
          "markUnread": {
            "title": "Markatu irakurri gabetzat",
            "description": "Markatu hari bat irakurri gabetzat"
          },
          "moveToTrash": {
            "title": "Bota zakarrontzira",
            "description": "Bota hari bat zakarrontzira"
          },
          "moveToArchive": {
            "title": "Artxibatu",
            "description": "Artxibatu hari bat"
          },
          "moveToInbox": {
            "title": "Eraman sarrera-ontzira",
            "description": "Eraman hari bat sarrera-ontzira"
          },
          "getMailboxStats": {
            "title": "Postontziaren estatistikak",
            "description": "Lortu irakurri gabeko mezuen kopurua eta postontziaren estatistikak"
          }
        }
      },
      "googleCalendar": {
        "title": "Google Calendar",
        "description": "Gaitu zure agentea Google Calendar-ekin elkarreragiteko: ikusi egutegiak, lortu gertaerak, sortu eta eguneratu gertaerak, eta kudeatu asistentzia-erantzunak. <a>Irakurri dokumentazioa</a>.",
        "multiUserWarning": "Google Calendar integrazioa ez dago erabilgarri erabiltzaile anitzeko moduan, segurtasun-arrazoiengatik. Desgaitu erabiltzaile anitzeko modua eginbide hau erabiltzeko.",
        "configuration": "Google Calendar konfigurazioa",
        "deploymentId": "Hedapenaren IDa",
        "deploymentIdHelp": "Zure Google Apps Script web-aplikazioaren hedapen-IDa",
        "apiKey": "API gakoa",
        "apiKeyHelp": "Zure Google Apps Script hedapenean konfiguratu duzun API gakoa",
        "configurationRequired": "Konfiguratu hedapenaren IDa eta API gakoa Google Calendar trebetasunak gaitzeko.",
        "configured": "Konfiguratuta",
        "searchSkills": "Bilatu trebetasunak...",
        "noSkillsFound": "Ez dago zure bilaketarekin bat datorren trebetasunik.",
        "categories": {
          "calendars": {
            "title": "Egutegiak",
            "description": "Ikusi eta kudeatu zure Google egutegiak"
          },
          "readEvents": {
            "title": "Irakurri gertaerak",
            "description": "Ikusi eta bilatu egutegiko gertaerak"
          },
          "writeEvents": {
            "title": "Sortu eta eguneratu gertaerak",
            "description": "Sortu gertaera berriak eta aldatu lehendik daudenak"
          },
          "rsvp": {
            "title": "Asistentzia-erantzunen kudeaketa",
            "description": "Kudeatu gertaeretarako zure erantzunaren egoera"
          }
        },
        "skills": {
          "listCalendars": {
            "title": "Zerrendatu egutegiak",
            "description": "Zerrendatu zureak diren edo harpidetuta zauden egutegi guztiak"
          },
          "getCalendar": {
            "title": "Lortu egutegiaren xehetasunak",
            "description": "Lortu egutegi jakin bati buruzko informazio xehatua"
          },
          "getEvent": {
            "title": "Lortu gertaera",
            "description": "Lortu gertaera jakin bati buruzko informazio xehatua"
          },
          "getEventsForDay": {
            "title": "Lortu eguneko gertaerak",
            "description": "Lortu egun jakin baterako programatutako gertaera guztiak"
          },
          "getEvents": {
            "title": "Lortu gertaerak (data-tartea)",
            "description": "Lortu data-tarte pertsonalizatu bateko gertaerak"
          },
          "getUpcomingEvents": {
            "title": "Lortu hurrengo gertaerak",
            "description": "Lortu gaurko, aste honetako edo hilabete honetako gertaerak gako-hitz errazak erabiliz"
          },
          "quickAdd": {
            "title": "Gehitu gertaera azkar",
            "description": "Sortu gertaera bat hizkuntza naturaletik (adib. 'Bilera bihar 15:00etan')"
          },
          "createEvent": {
            "title": "Sortu gertaera",
            "description": "Sortu gertaera berri bat, propietate guztien gaineko kontrol osoarekin"
          },
          "updateEvent": {
            "title": "Eguneratu gertaera",
            "description": "Eguneratu lehendik dagoen egutegiko gertaera bat"
          },
          "setMyStatus": {
            "title": "Ezarri asistentzia-erantzuna",
            "description": "Onartu, baztertu edo behin-behinean onartu gertaera bat"
          }
        }
      },
      "outlook": {
        "title": "Outlook",
        "description": "Gaitu zure agentea Microsoft Outlook-ekin elkarreragiteko: bilatu mezu elektronikoak, irakurri hariak, idatzi zirriborroak, bidali mezu elektronikoak eta kudeatu zure sarrera-ontzia Microsoft Graph APIaren bidez. <a>Irakurri dokumentazioa</a>.",
        "multiUserWarning": "Outlook integrazioa ez dago erabilgarri erabiltzaile anitzeko moduan, segurtasun-arrazoiengatik. Desgaitu erabiltzaile anitzeko modua eginbide hau erabiltzeko.",
        "configuration": "Outlook konfigurazioa",
        "authType": "Kontu mota",
        "authTypeHelp": "Aukeratu zein Microsoft kontu motak autentifika daitezkeen. 'Kontu guztiak' aukerak kontu pertsonalak eta lan- edo ikastetxe-kontuak onartzen ditu. 'Pertsonalak soilik' aukerak Microsoft kontu pertsonaletara mugatzen du. 'Erakundekoak soilik' aukerak Azure AD maizter jakin bateko lan- edo ikastetxe-kontuetara mugatzen du.",
        "authTypeCommon": "Kontu guztiak (pertsonalak eta lan- edo ikastetxe-kontuak)",
        "authTypeConsumers": "Microsoft kontu pertsonalak soilik",
        "authTypeOrganization": "Erakundeko kontuak soilik (maizterraren IDa behar da)",
        "clientId": "Aplikazioaren (bezeroaren) IDa",
        "clientIdHelp": "Zure Azure AD aplikazio-erregistroko aplikazioaren (bezeroaren) IDa",
        "tenantId": "Direktorioaren (maizterraren) IDa",
        "tenantIdHelp": "Zure Azure AD aplikazio-erregistroko direktorioaren (maizterraren) IDa. Erakundeko autentifikazioa soilik erabiltzen denean bakarrik behar da.",
        "clientSecret": "Bezero-sekretua",
        "clientSecretHelp": "Zure Azure AD aplikazio-erregistroko bezero-sekretuaren balioa",
        "configurationRequired": "Konfiguratu bezeroaren IDa eta bezero-sekretua Outlook trebetasunak gaitzeko.",
        "authRequired": "Gorde zure kredentzialak lehenik, eta ondoren autentifikatu Microsoft-ekin konfigurazioa osatzeko.",
        "authenticateWithMicrosoft": "Autentifikatu Microsoft-ekin",
        "authenticated": "Microsoft Outlook-ekin behar bezala autentifikatu da.",
        "revokeAccess": "Baliogabetu sarbidea",
        "configured": "Konfiguratuta",
        "searchSkills": "Bilatu trebetasunak...",
        "noSkillsFound": "Ez dago zure bilaketarekin bat datorren trebetasunik.",
        "categories": {
          "search": {
            "title": "Bilatu eta irakurri mezuak",
            "description": "Bilatu eta irakurri zure Outlook sarrera-ontziko mezu elektronikoak"
          },
          "drafts": {
            "title": "Mezu-zirriborroak",
            "description": "Sortu, editatu eta kudeatu mezu elektronikoen zirriborroak"
          },
          "send": {
            "title": "Bidali mezuak",
            "description": "Bidali mezu elektroniko berriak edo erantzun mezuei berehala"
          },
          "account": {
            "title": "Integrazioaren estatistikak",
            "description": "Ikusi postontziaren estatistikak eta kontuaren informazioa"
          }
        },
        "skills": {
          "getInbox": {
            "title": "Lortu sarrera-ontzia",
            "description": "Lortu zure Outlook sarrera-ontziko azken mezu elektronikoak"
          },
          "search": {
            "title": "Bilatu mezuak",
            "description": "Bilatu mezu elektronikoak Microsoft Search sintaxia erabiliz"
          },
          "readThread": {
            "title": "Irakurri elkarrizketa",
            "description": "Irakurri posta-elkarrizketa baten hari osoa"
          },
          "createDraft": {
            "title": "Sortu zirriborroa",
            "description": "Sortu mezu elektroniko baten zirriborro berria edo lehendik dagoen mezu baterako erantzun-zirriborroa"
          },
          "updateDraft": {
            "title": "Eguneratu zirriborroa",
            "description": "Eguneratu lehendik dagoen mezu-zirriborro bat"
          },
          "listDrafts": {
            "title": "Zerrendatu zirriborroak",
            "description": "Zerrendatu mezu-zirriborro guztiak"
          },
          "deleteDraft": {
            "title": "Ezabatu zirriborroa",
            "description": "Ezabatu mezu-zirriborro bat"
          },
          "sendDraft": {
            "title": "Bidali zirriborroa",
            "description": "Bidali lehendik dagoen mezu-zirriborro bat"
          },
          "sendEmail": {
            "title": "Bidali mezua",
            "description": "Bidali mezu elektroniko berri bat edo erantzun lehendik dagoen mezu bati berehala"
          },
          "getMailboxStats": {
            "title": "Postontziaren estatistikak",
            "description": "Lortu karpeten kopuruak eta postontziaren estatistikak"
          }
        }
      }
    },
    "mcp": {
      "title": "MCP zerbitzariak",
      "loading-from-config": "MCP zerbitzariak konfigurazio-fitxategitik kargatzen",
      "learn-more": "Lortu MCP zerbitzariei buruzko informazio gehiago.",
      "no-servers-found": "Ez da MCP zerbitzaririk aurkitu",
      "tool-warning": "Errendimendu onena lortzeko, desgaitu behar ez dituzun tresnak testuingurua aurrezteko.",
      "tools-enabled": "tresna gaituta",
      "stop-server": "Gelditu MCP zerbitzaria",
      "start-server": "Abiarazi MCP zerbitzaria",
      "delete-server": "Ezabatu MCP zerbitzaria",
      "tool-count-warning": "MCP zerbitzari honek <b>{{count}} tresna gaituta</b> ditu, eta txat guztietan testuingurua kontsumituko dute.<br />Desgaitu behar ez dituzun tresnak testuingurua aurrezteko.",
      "startup-command": "Abiarazte-komandoa",
      "command": "Komandoa",
      "arguments": "Argumentuak",
      "not-running-warning": "MCP zerbitzari hau ez dago martxan: geldituta egon daiteke, edo errore bat izan du abiaraztean.",
      "tool-call-arguments": "Tresna-deiaren argumentuak"
    },
    "settings": {
      "title": "Agentearen trebetasunen ezarpenak",
      "max-tool-calls": {
        "title": "Tresna-dei kopuru maximoa erantzun bakoitzeko",
        "description": "Agente batek erantzun bakar bat sortzeko kate ditzakeen tresnen kopuru maximoa. Honek kontrolik gabeko tresna-deiak eta begizta infinituak saihesten ditu."
      },
      "intelligent-skill-selection": {
        "title": "Trebetasunen hautapen adimenduna",
        "description": "Gaitu tresna mugagabeak eta murriztu token-erabilera kontsulta bakoitzeko % 80raino: AnythingLLM-k automatikoki hautatzen ditu gonbit bakoitzerako trebetasun egokiak.",
        "max-tools": {
          "title": "Tresna kopuru maximoa",
          "description": "Kontsulta bakoitzerako hauta daitekeen tresnen kopuru maximoa. Testuinguru handiko ereduetarako balio handiagoak ezartzea gomendatzen dugu."
        }
      },
      "clarifying-questions": {
        "title": "Baimendu agenteari argitzeko galderak egiten",
        "beta-badge": "BETA",
        "description": "Gaituta dagoenean, agenteak eten egin daitezke argitzeko galdera laburrak egiteko, zure gonbita anbiguoa bada.",
        "max-per-turn": {
          "title": "Galdera kopuru maximoa txandako",
          "description": "Agenteak inkesta bakar batean egin ditzakeen argitzeko galderen kopurua."
        }
      }
    }
  },
  "recorded": {
    "title": "Lan-eremuetako txatak",
    "description": "Hauek dira erabiltzaileek bidalitako txat eta mezu erregistratu guztiak, sorrera-dataren arabera ordenatuta.",
    "export": "Esportatu",
    "table": {
      "id": "IDa",
      "by": "Bidaltzailea",
      "workspace": "Lan-eremua",
      "prompt": "Gonbita",
      "response": "Erantzuna",
      "at": "Bidalketa-data"
    }
  },
  "customization": {
    "interface": {
      "title": "Interfazearen hobespenak",
      "description": "Ezarri zure interfaze-hobespenak AnythingLLM-rako."
    },
    "branding": {
      "title": "Marka eta marka zuria",
      "description": "Pertsonalizatu zure AnythingLLM instantzia zure markarekin.",
      "tabs": {
        "identity": "Identitatea",
        "colors": "Koloreak",
        "sidebar": "Alboko barra",
        "browser": "Nabigatzailea"
      }
    },
    "chat": {
      "title": "Txata",
      "description": "Ezarri zure txat-hobespenak AnythingLLM-rako.",
      "auto_submit": {
        "title": "Bidali ahots-sarrera automatikoki",
        "description": "Bidali ahots-sarrera automatikoki isilune baten ondoren"
      },
      "auto_speak": {
        "title": "Irakurri erantzunak ozen automatikoki",
        "description": "Irakurri ozen AAren erantzunak automatikoki"
      },
      "spellcheck": {
        "title": "Gaitu zuzentzaile ortografikoa",
        "description": "Gaitu edo desgaitu zuzentzaile ortografikoa txataren idazteko eremuan"
      }
    },
    "items": {
      "theme": {
        "title": "Gaia",
        "description": "Hautatu aplikaziorako nahiago duzun kolore-gaia."
      },
      "palette": {
        "title": "Kolore-paleta",
        "description": "Aukeratu kolore-paleta bat. Modu argian zein ilunean aplikatzen da.",
        "enforced": "Zure administratzaileak ezarri du instantzia honen kolore-paleta.",
        "default-badge": "Lehenetsia"
      },
      "instance-palettes": {
        "title": "Kolore-paletak",
        "description": "Egin klik paleta batean instantzia honetako guztientzat lehenetsi bihurtzeko. Paleta pertsonalizatuek kolore nagusi bat dute, atzealdea, alboko barra eta edukia tindatzen dituena, eta azentu-kolore bat botoi eta estekentzat.",
        "new": "Paleta berria",
        "edit": "Editatu paleta",
        "delete": "Ezabatu paleta",
        "name": "Paletaren izena",
        "name-required": "Eman izen bat paletari.",
        "colors": {
          "main": "Kolore nagusia",
          "accent": "Azentua"
        },
        "preview-note": "Aldaketak aplikazio osoan aurreikusten dira, eta Eginda sakatzean gordetzen dira.",
        "done": "Eginda",
        "cancel": "Utzi",
        "enforce": "Derrigortu paleta lehenetsia",
        "enforce-description": "Instantzia honetako guztiek paleta lehenetsia erabiltzen dute, eta ezin dute aldatu.",
        "save-failed": "Ezin izan dira kolore-paletak gorde: {{error}}"
      },
      "show-scrollbar": {
        "title": "Erakutsi korritze-barra",
        "description": "Gaitu edo desgaitu korritze-barra txat-leihoan."
      },
      "disable-auto-scroll": {
        "title": "Desgaitu korritze automatikoa",
        "description": "Desgaitu txataren behealderako korritze automatikoa mezu berriak jasotzean."
      },
      "support-email": {
        "title": "Laguntzarako helbide elektronikoa",
        "description": "Ezarri erabiltzaileek laguntza behar dutenean erabil dezaketen laguntza-helbide elektronikoa."
      },
      "app-name": {
        "title": "Izena",
        "description": "Ezarri saio-hasierako orrian erabiltzaile guztiei erakutsiko zaien izena."
      },
      "display-language": {
        "title": "Bistaratze-hizkuntza",
        "description": "Hautatu AnythingLLM-ren interfazea erakusteko nahiago duzun hizkuntza, itzulpenak erabilgarri daudenean."
      },
      "logo": {
        "title": "Markaren logotipoa",
        "description": "Igo zure logotipo pertsonalizatua orri guztietan erakusteko.",
        "add": "Gehitu logotipo pertsonalizatua",
        "recommended": "Gomendatutako tamaina: 800 x 200",
        "remove": "Kendu",
        "replace": "Ordeztu"
      },
      "browser-appearance": {
        "title": "Nabigatzailearen itxura",
        "description": "Pertsonalizatu nabigatzaileko fitxaren eta izenburuaren itxura aplikazioa irekita dagoenean.",
        "tab": {
          "title": "Izenburua",
          "description": "Ezarri fitxaren izenburu pertsonalizatu bat aplikazioa nabigatzaile batean irekita dagoenean."
        },
        "favicon": {
          "title": "Favicona",
          "description": "Erabili favicon pertsonalizatu bat nabigatzaileko fitxarako."
        }
      },
      "sidebar-footer": {
        "title": "Alboko barraren orri-oineko elementuak",
        "description": "Pertsonalizatu alboko barraren behealdean erakusten diren orri-oineko elementuak.",
        "icon": "Ikonoa",
        "link": "Esteka"
      },
      "render-html": {
        "title": "Errendatu HTMLa txatean",
        "description": "Errendatu HTML erantzunak laguntzailearen erantzunetan.\nHonek erantzunen kalitatea nabarmen hobe dezake, baina segurtasun-arriskuak ere ekar ditzake."
      }
    }
  },
  "api": {
    "title": "API gakoak",
    "description": "API gakoei esker, haien jabeak AnythingLLM instantzia honetara programatikoki sar daitezke eta hura kudeatu.",
    "link": "Irakurri APIaren dokumentazioa",
    "generate": "Sortu API gako berria",
    "empty": "Ez da API gakorik aurkitu",
    "actions": "Ekintzak",
    "messages": {
      "error": "Errorea: {{error}}"
    },
    "scopes": {
      "full": "Sarbide osoa",
      "chat": "Txata",
      "workspace": "Lan-eremuak",
      "documents": "Dokumentuak",
      "openai": "OpenAI-rekin bateragarria",
      "embeds": "Txat txertagarriak",
      "mcp": "MCP zerbitzariak",
      "users": "Erabiltzaileak",
      "sso": "SSO"
    },
    "modal": {
      "title": "Sortu API gako berria",
      "cancel": "Utzi",
      "close": "Itxi",
      "create": "Sortu API gakoa",
      "helper": "Sortu ondoren, API gakoa erabil daiteke AnythingLLM instantzia honetara programatikoki sartzeko eta hura konfiguratzeko.",
      "name": {
        "label": "Izena",
        "placeholder": "Ekoizpeneko integrazioa",
        "helper": "Aukerakoa. Erabili izen deskribatzaile bat gako hau gero identifikatu ahal izateko."
      },
      "editTitle": "Editatu API gakoaren esparruak",
      "save": "Gorde",
      "scope": {
        "label": "Esparruak",
        "helper": {
          "full": "Instantzia honetako guztia atzitu eta kudea dezake.",
          "chat": "Txateatu lan-eremuekin eta harietan, hasi hari berriak eta irakurri txat-historia.",
          "workspace": "Eguneratu edo ezabatu lan-eremuak, haien dokumentu txertatuak eta hariak. Txateatzeko Txata esparrua behar da.",
          "documents": "Igo, irakurri eta antolatu dokumentuak dokumentu-biltegi partekatuan. Lan-eremu jakin batzuetara mugatutako gako batek lan-eremu horietara soilik igo ditzake dokumentuak.",
          "openai": "Erabili OpenAI-rekin bateragarriak diren amaiera-puntuak, gakoaren lan-eremuekin chat completions barne.",
          "embeds": "Kudeatu txat txertagarriak eta irakurri haien txatak.",
          "mcp": "Zerrendatu, abiarazi, gelditu eta kendu MCP zerbitzariak, eta aktibatu edo desaktibatu haien tresnak. Zerbitzari bat gehitzeko edo editatzeko sarbide osoa behar da.",
          "users": "Kudeatu erabiltzaileak, gonbidapenak eta lan-eremuetako kidetza. Ezin ditu administratzaileak sortu edo aldatu.",
          "sso": "Igorri edozein erabiltzaile gisa (administratzaileak barne) saioa hasten duten saio-hasierako tokenak. Tratatu gako hau sarbide osoko gako bat balitz bezala."
        }
      },
      "workspaces": {
        "label": "Mugatu lan-eremu jakin batzuetara",
        "placeholder": "Hautatu lan-eremuak",
        "empty": "Ez da lan-eremurik aurkitu",
        "helper": "Mugatzen ez bada, gakoaren esparruak lan-eremu guztiei aplikatzen zaizkie.",
        "instanceWide": "Esparru hauek instantzia osoan jarduten dute, eta ez daude hautatutako lan-eremuetara mugatuta: {{scopes}}"
      }
    },
    "row": {
      "copy": "Kopiatu API gakoa",
      "copied": "Kopiatuta",
      "unnamed": "--",
      "edit": "Editatu esparruak",
      "noScopes": "Esparrurik ez",
      "noWorkspaces": "Lan-eremurik ez",
      "deleteConfirm": "Ziur API gako hau desaktibatu nahi duzula?\nHori egin ondoren, ezin izango da erabili.\n\nEkintza hau ezin da desegin."
    },
    "table": {
      "name": "Izena",
      "key": "API gakoa",
      "scope": "Esparrua",
      "by": "Sortzailea",
      "created": "Sortze-data"
    }
  },
  "llm": {
    "title": "LLM hobespena",
    "description": "Hauek dira zure txat eta txertaketa LLM hornitzaile hobetsiaren kredentzialak eta ezarpenak. Garrantzitsua da gako hauek eguneratuta eta zuzen egotea; bestela, AnythingLLM-k ez du behar bezala funtzionatuko.",
    "provider": "LLM hornitzailea",
    "providers": {
      "azure_openai": {
        "azure_service_endpoint": "Azure zerbitzuaren amaiera-puntua",
        "api_key": "API gakoa",
        "chat_deployment_name": "Txat-hedapenaren izena",
        "chat_model_token_limit": "Txat-ereduaren token-muga",
        "model_type": "Eredu mota",
        "model_type_tooltip": "Zure hedapenak arrazoitze-eredu bat erabiltzen badu (o1, o1-mini, o3-mini, etab.), ezarri “Arrazoitzea” aukera. Bestela, zure txat-eskaerek huts egin dezakete.",
        "default": "Lehenetsia",
        "reasoning": "Arrazoitzea",
        "agent_api": "Agentearen APIa",
        "agent_api_tooltip": "Agente-deietarako erabiltzen den APIa. Mantendu Chat Completions, zure hedapenak Responses API behar ez badu behintzat (adib.: GPT-6 tresnekin). Eredu eta eskualde guztiek ez dute Responses API onartzen.",
        "chat_completions": "Chat Completions",
        "responses": "Responses API"
      }
    }
  },
  "model-router": {
    "title": "Eredu-bideratzaileak",
    "description": "Eredu-bideratzaileei esker, arauak defini ditzakezu txat-mezuak baldintzen arabera LLM hornitzaile eta eredu desberdinetara automatikoki bideratzeko.",
    "table": {
      "name": "Izena",
      "fallback": "Ordezkoa",
      "rules": "Arauak",
      "workspaces": "Lan-eremuak"
    },
    "no-routers": "Oraindik ez dago eredu-bideratzailerik",
    "empty-description": "Oraindik ez dago eredu-bideratzailerik konfiguratuta. Sortu bat hasteko.",
    "new-router-button": "Bideratzaile berria",
    "delete-confirm": "Ziur \"{{name}}\" bideratzailea ezabatu nahi duzula?\nHonek haren arau guztiak kenduko ditu eta hura erabiltzen duten lan-eremu guztiak deslotuko ditu.\n\nEkintza hau ezin da desegin.",
    "toast-deleted": "Bideratzailea ezabatu da",
    "toast-delete-failed": "Ezin izan da bideratzailea ezabatu: {{error}}",
    "new-router": {
      "title": "Sortu eredu-bideratzaile berria",
      "name": "Izena",
      "name-placeholder": "adib. Kostu-optimizatzailea",
      "description": "Deskribapena",
      "description-placeholder": "Aukerako deskribapena",
      "fallback-label": "Hornitzaile eta eredu nagusiak",
      "fallback-description": "Bideratze-araurik betetzen ez denean erabiltzen da. LLM bidez sailkatutako arauak ebaluatzeko ere erabiltzen da.",
      "cooldown-label": "Cachearen itxaronaldia (segundoak)",
      "cooldown-help": "Bideratze-erabaki bat zenbat denboraz gordetzen den cachean arauak berriro ebaluatu aurretik. Ezarri 0 cachea desgaitzeko.",
      "name-required": "Izena derrigorrezkoa da.",
      "fallback-required": "Hornitzaile eta eredu nagusiak derrigorrezkoak dira.",
      "cancel": "Utzi",
      "create": "Sortu bideratzailea"
    },
    "edit-router": {
      "back-to-routers": "Itzuli eredu-bideratzaileetara",
      "title": "Editatu bideratzailea: {{name}}",
      "save": "Gorde aldaketak",
      "toast-update-failed": "Ezin izan da bideratzailea eguneratu"
    },
    "rules": {
      "title": "Bideratze-arauak",
      "title-with-name": "Bideratzailearen arauak: {{name}}",
      "description": "Definitu txat-mezuak noiz eta nola bidaltzen diren hornitzaile eta eredu jakinetara zehazten duten arauak.",
      "add-rule": "Gehitu araua",
      "delete-confirm": "\"{{title}}\" araua ezabatu?",
      "toast-delete-failed": "Ezin izan da araua ezabatu",
      "toast-reorder-failed": "Ezin izan dira arauak berrordenatu",
      "no-rules": "Oraindik ez dago araurik",
      "empty-description": "Gehitu arau bat txat-mezuak hornitzaile eta eredu jakinetara bideratzen hasteko.",
      "new-rule-button": "Arau berria",
      "calculated-section-label": "Arau kalkulatuak — lehenik ebaluatzen dira, lehentasun-ordenan",
      "llm-section-label": "LLM arauak — multzoka ebaluatzen dira, arau kalkulaturik bete ez bada",
      "llm-rule-body": "<desc>\"{{description}}\"</desc> egoerarekin bat etorriz gero, bideratu hona: <route>{{route}}</route>",
      "calculated-no-conditions": "Baldintzarik ez — bideratu hona: <route>{{route}}</route>",
      "calculated-single-condition": "Baldintza: <prop>{{property}}</prop> {{comparator}} <val>\"{{value}}\"</val>. Orduan, bideratu hona: <route>{{route}}</route>",
      "calculated-multi-condition": "<cond>{{conditions}}</cond> baldintzetatik {{quantifier}} betez gero, bideratu hona: <route>{{route}}</route>",
      "comparator-contains": "dauka",
      "comparator-matches": "bat dator",
      "comparator-between": "tartean dago",
      "badge-llm": "LLM",
      "badge-calculated": "Kalkulatua",
      "aria-drag-to-reorder": "Arrastatu berrordenatzeko",
      "aria-edit-rule": "Editatu araua",
      "aria-delete-rule": "Ezabatu araua",
      "quantifier-any": "EDOZEIN",
      "quantifier-all": "GUZTIAK"
    },
    "rule-form": {
      "title-label": "Izenburua",
      "rule-type": "Arau mota",
      "property-label": "Propietatea",
      "property-select": "Hautatu",
      "comparator-label": "Konparatzailea",
      "comparator-select": "Hautatu",
      "value-label": "Balioa",
      "add-condition": "Gehitu baldintza",
      "remove-condition": "Kendu baldintza",
      "conditions-incomplete": "{{index}}. baldintza osatu gabe dago — bete propietatea, konparatzailea eta balioa.",
      "match-description-label": "Bat etortzeko deskribapena",
      "match-description-placeholder": "adib. Erabiltzailea gai juridikoei, kontratuei edo araudia betetzeari buruz galdetzen ari da",
      "match-description-help": "Deskribatu zer egoeratan nahi duzun arau hau betetzea. Zure LLMak ebaluatzen du hau, araua erabili behar den erabakitzeko.",
      "route-to-label": "Bideratu hornitzaile eta eredu honetara",
      "route-to-description": "Arau hau betetzen denean, erabili hornitzaile/eredu hau",
      "cancel": "Utzi",
      "saving": "Gordetzen...",
      "update-rule": "Eguneratu araua",
      "create-rule": "Sortu araua",
      "title-required": "Izenburua derrigorrezkoa da",
      "toast-save-failed": "Ezin izan da araua gorde",
      "type-calculated-label": "Kalkulatua",
      "type-calculated-description": "Mezuaren propietateetan oinarrituta bat egiten du, hala nola edukian, token kopuruan edo eguneko orduan.",
      "type-llm-label": "LLM bidez sailkatua",
      "type-llm-description": "Erabili LLM bat mezua sailkatzeko, zuk emandako deskribapen batean oinarrituta.",
      "prop-prompt-content": "Gonbitaren edukia",
      "prop-token-count": "Elkarrizketaren token kopurua",
      "prop-message-count": "Elkarrizketaren mezu kopurua",
      "prop-current-hour": "Uneko ordua (0-23)",
      "prop-has-image": "Irudi-eranskina du",
      "cmp-contains": "dauka",
      "cmp-matches-regex": "bat dator (regex)",
      "cmp-equals": "berdina da",
      "cmp-not-equals": "ez da berdina",
      "cmp-greater-than": "handiagoa da",
      "cmp-greater-than-or-equal": "handiagoa edo berdina da",
      "cmp-less-than": "txikiagoa da",
      "cmp-less-than-or-equal": "txikiagoa edo berdina da",
      "cmp-between": "tartean dago (muturrak barne)",
      "placeholder-between-hour": "adib. 9,17 (9:00etatik 17:00etara)",
      "placeholder-between-numeric": "adib. 10,50",
      "placeholder-hour": "adib. 18 (0-23)",
      "placeholder-message-count": "adib. 10",
      "placeholder-numeric": "adib. 4000",
      "placeholder-contains": "adib. code, python, rust",
      "placeholder-matches": "adib. /\\bpython\\b/i",
      "placeholder-default": "adib. code",
      "help-contains": "Komaz bereizitako zerrenda — bat egiten du gonbitak balioetako edozein badu (maiuskulak eta minuskulak bereizi gabe).",
      "help-matches": "Regex eredua. Erabili /eredua/banderak maiuskulak eta minuskulak bereizteko (modu lehenetsian ez dira bereizten).",
      "bool-true": "Egia",
      "bool-false": "Gezurra"
    },
    "provider-picker": {
      "select-provider": "Hautatu hornitzailea",
      "setup-required": "(konfigurazioa behar da)",
      "loading-models": "Ereduak kargatzen...",
      "select-model": "Hautatu eredua",
      "enter-model": "Idatzi ereduaren izena",
      "select-provider-first": "Hautatu hornitzaile bat lehenik",
      "configure-to-continue": "Konfiguratu {{name}} jarraitzeko",
      "configure-provider": "Konfiguratu {{name}}",
      "setup-credentials": "Idatzi beharrezko kredentzialak {{name}} bideratze-helmuga gisa erabiltzeko.",
      "cancel": "Utzi",
      "save-settings": "Gorde ezarpenak",
      "toast-save-failed": "Ezin izan dira ezarpenak gorde: {{error}}"
    },
    "router-selection": {
      "loading-routers": "Bideratzaile pertsonalizatuak kargatzen...",
      "no-routers-prefix-settings": "Oraindik ez dago eredu-bideratzailerik konfiguratuta.",
      "no-routers-prefix-workspace": "Ez dago eredu-bideratzailerik konfiguratuta.",
      "no-routers-link": "Sortu bat eredu-bideratzailearen ezarpenetan",
      "model-router-label": "Eredu-bideratzailea",
      "select-router": "Hautatu bideratzaile bat",
      "select-description": "Hautatu lan-eremu honetan erabili beharreko bideratzailea.",
      "no-routers-chat": "Ez dago bideratzailerik konfiguratuta. Sortu bat hemen: Ezarpenak > AA hornitzaileak > Eredu-bideratzailea.",
      "rule-count": "({{count}} arau)"
    },
    "metrics": {
      "model-router-default": "Eredu-bideratzailea"
    },
    "chat": {
      "select-router-error": "Hautatu bideratzaile bat",
      "invalid-model": "Eredu-hautapen baliogabea",
      "routed-to": "Hona bideratua: <route>{{model}}</route>",
      "routed-to-rule": "Hona bideratua: <route>{{model}}</route>, <rule>{{ruleTitle}}</rule> arauaren bidez"
    }
  },
  "transcription": {
    "title": "Transkripzio-ereduaren hobespena",
    "description": "Hauek dira zure transkripzio-eredu hornitzaile hobetsiaren kredentzialak eta ezarpenak. Garrantzitsua da gako hauek eguneratuta eta zuzen egotea; bestela, multimedia-fitxategiak eta audioa ez dira transkribatuko.",
    "provider": "Transkripzio-hornitzailea",
    "warn-start": "Whisper eredu lokala RAM edo PUZ mugatua duten makinetan erabiltzeak AnythingLLM blokea dezake multimedia-fitxategiak prozesatzean.",
    "warn-recommend": "Gutxienez 2GB RAM eta <10Mb-eko fitxategiak igotzea gomendatzen dugu.",
    "warn-end": "Eredu integratua automatikoki deskargatuko da lehen aldiz erabiltzean."
  },
  "embedding": {
    "title": "Txertaketa-hobespena",
    "desc-start": "Txertaketa-motorra natiboki onartzen ez duen LLM bat erabiltzean, baliteke testua txertatzeko kredentzialak gehigarri gisa zehaztu behar izatea.",
    "desc-end": "Txertaketa testua bektore bihurtzeko prozesua da. Kredentzial hauek behar dira zure fitxategiak eta gonbitak AnythingLLM-k prozesatzeko erabil dezakeen formatu bihurtzeko.",
    "provider": {
      "title": "Txertaketa-hornitzailea"
    }
  },
  "imageGeneration": {
    "title": "Irudi-sorkuntzaren hobespena",
    "description": "Konfiguratu /img txat-komandoaren bidez irudiak sortzeko erabiltzen den hornitzailea.",
    "provider": "Irudi-sorkuntzako hornitzailea",
    "card": {
      "failed-to-load": "Ezin izan da irudia kargatu",
      "alt-text": "Sortutako irudia",
      "edit": "Editatu",
      "download": "Deskargatu"
    },
    "pending": {
      "heading": "Zure irudia sortzen…",
      "description": "Honek denbora pixka bat har dezake. Prest dagoenean, hemen agertuko da.",
      "aborted": "Irudi-sorkuntza bertan behera utzi da"
    }
  },
  "text": {
    "title": "Testu-zatiketaren eta zatikatzearen hobespenak",
    "desc-start": "Batzuetan, baliteke dokumentu berriak zure datu-base bektorialean txertatu aurretik zatitzeko eta zatikatzeko modu lehenetsia aldatu nahi izatea.",
    "desc-end": "Ezarpen hau testu-zatiketak nola funtzionatzen duen eta haren albo-ondorioak ulertzen badituzu bakarrik aldatu beharko zenuke.",
    "size": {
      "title": "Testu-zatien tamaina",
      "description": "Bektore bakar batean egon daitekeen karaktere kopuru maximoa da hau.",
      "recommend": "Txertaketa-ereduaren gehieneko luzera:"
    },
    "overlap": {
      "title": "Testu-zatien gainjartzea",
      "description": "Zatikatzean ondoz ondoko bi testu-zatiren artean gertatzen den karaktere-gainjartze maximoa da hau."
    }
  },
  "vector": {
    "title": "Datu-base bektoriala",
    "description": "Hauek dira zure AnythingLLM instantziak nola funtzionatuko duen zehazten duten kredentzialak eta ezarpenak. Garrantzitsua da gako hauek eguneratuta eta zuzen egotea.",
    "provider": {
      "title": "Datu-base bektorialaren hornitzailea",
      "description": "LanceDB-k ez du konfiguraziorik behar."
    }
  },
  "embeddable": {
    "title": "Txat-widget txertagarriak",
    "description": "Txat-widget txertagarriak lan-eremu bakar bati lotutako txat-interfaze publikoak dira. Haiei esker, lan-eremuak sor ditzakezu eta gero mundu osoari argitaratu.",
    "create": "Sortu txertagarria",
    "table": {
      "workspace": "Lan-eremua",
      "chats": "Bidalitako txatak",
      "active": "Domeinu aktiboak",
      "created": "Sortze-data"
    }
  },
  "embed-chats": {
    "title": "Txat txertagarrien historia",
    "export": "Esportatu",
    "description": "Hauek dira argitaratu dituzun txertagarrietako txat eta mezu erregistratu guztiak.",
    "table": {
      "embed": "Txertagarria",
      "sender": "Bidaltzailea",
      "message": "Mezua",
      "response": "Erantzuna",
      "feedback": "Iritzia",
      "at": "Bidalketa-data"
    }
  },
  "telegram": {
    "title": "Telegram bota",
    "description": "Konektatu zure AnythingLLM instantzia Telegram-era, zure lan-eremuekin edozein gailutatik txateatu ahal izateko.",
    "setup": {
      "step1": {
        "title": "1. urratsa: sortu zure Telegram bota",
        "description": "Ireki @BotFather Telegram-en, bidali <code>/newbot</code> <code>@BotFather</code>-i, jarraitu argibideei eta kopiatu API tokena.",
        "open-botfather": "Ireki BotFather",
        "instruction-1": "1. Ireki esteka edo eskaneatu QR kodea",
        "instruction-2": "2. Bidali <code>/newbot</code> <code>@BotFather</code>-i",
        "instruction-3": "3. Aukeratu zure botaren izena eta erabiltzaile-izena",
        "instruction-4": "4. Kopiatu jasotzen duzun API tokena"
      },
      "step2": {
        "title": "2. urratsa: konektatu zure bota",
        "description": "Itsatsi @BotFather-engandik jaso duzun API tokena zure bota konektatzeko.",
        "bot-token": "Botaren tokena",
        "connecting": "Konektatzen...",
        "connect-bot": "Konektatu bota"
      },
      "security": {
        "title": "Gomendatutako segurtasun-ezarpenak",
        "description": "Segurtasun handiagoa izateko, konfiguratu ezarpen hauek @BotFather-en.",
        "disable-groups": "— Eragotzi bota taldeetara gehitzea",
        "disable-inline": "— Eragotzi bota lerroko bilaketan erabiltzea",
        "obscure-username": "Erabili botarentzat erraz asma ezin daitekeen erabiltzaile-izena, aurkitzeko zailagoa izan dadin"
      },
      "toast-enter-token": "Idatzi botaren token bat.",
      "toast-connect-failed": "Ezin izan da bota konektatu."
    },
    "connected": {
      "status": "Konektatuta",
      "status-disconnected": "Deskonektatuta — baliteke tokena iraungita edo baliogabea egotea",
      "placeholder-token": "Itsatsi botaren token berria...",
      "reconnect": "Berriro konektatu",
      "workspace": "Lan-eremua",
      "bot-link": "Botaren esteka",
      "voice-response": "Ahots bidezko erantzuna",
      "disconnecting": "Deskonektatzen...",
      "disconnect": "Deskonektatu",
      "voice-text-only": "Testua soilik",
      "voice-mirror": "Ispilua (erantzun ahotsez erabiltzaileak ahotsa bidaltzen duenean)",
      "voice-always": "Beti ahotsez (bidali audioa erantzun guztiekin)",
      "toast-disconnect-failed": "Ezin izan da bota deskonektatu.",
      "toast-reconnect-failed": "Ezin izan da bota berriro konektatu.",
      "toast-voice-failed": "Ezin izan da ahots modua eguneratu.",
      "toast-approve-failed": "Ezin izan da erabiltzailea onartu.",
      "toast-deny-failed": "Ezin izan da erabiltzailea ukatu.",
      "toast-revoke-failed": "Ezin izan zaio sarbidea baliogabetu erabiltzaileari."
    },
    "users": {
      "pending-description": "Egiaztatzeko zain dauden erabiltzaileak. Egiaztatu hemen ageri den parekatze-kodea haien Telegram txatean ageri denarekin bat datorrela.",
      "unknown": "Ezezaguna"
    }
  },
  "security": {
    "title": "Segurtasuna",
    "multiuser": {
      "title": "Erabiltzaile anitzeko modua",
      "description": "Konfiguratu zure instantzia zure taldeari laguntzeko, erabiltzaile anitzeko modua aktibatuta.",
      "enable": {
        "is-enable": "Erabiltzaile anitzeko modua gaituta dago",
        "enable": "Gaitu erabiltzaile anitzeko modua",
        "description": "Modu lehenetsian, zu izango zara administratzaile bakarra. Administratzaile gisa, erabiltzaile edo administratzaile berri guztien kontuak sortu beharko dituzu. Ez galdu zure pasahitza, administratzaile batek bakarrik berrezar ditzakeelako pasahitzak.",
        "username": "Administratzaile-kontuaren erabiltzaile-izena",
        "password": "Administratzaile-kontuaren pasahitza"
      }
    },
    "password": {
      "title": "Pasahitz bidezko babesa",
      "description": "Babestu zure AnythingLLM instantzia pasahitz batekin. Ahazten baduzu, ez dago hura berreskuratzeko modurik; beraz, ziurtatu pasahitz hau gordetzen duzula.",
      "password-label": "Instantziaren pasahitza"
    }
  },
  "event": {
    "title": "Gertaeren erregistroak",
    "description": "Ikusi instantzia honetan gertatzen diren ekintza eta gertaera guztiak, haien jarraipena egiteko.",
    "clear": "Garbitu gertaeren erregistroak",
    "table": {
      "type": "Gertaera mota",
      "user": "Erabiltzailea",
      "occurred": "Gertatze-data"
    }
  },
  "privacy": {
    "title": "Pribatutasuna eta datuen kudeaketa",
    "description": "Hau da konektatutako hirugarrenen hornitzaileek eta AnythingLLM-k zure datuak nola kudeatzen dituzten zehazten duen konfigurazioa.",
    "anonymous": "Telemetria anonimoa gaituta"
  },
  "connectors": {
    "search-placeholder": "Bilatu datu-konektoreak",
    "no-connectors": "Ez da datu-konektorerik aurkitu.",
    "obsidian": {
      "vault_location": "Vault karpetaren kokapena",
      "vault_description": "Hautatu zure Obsidian vault karpeta ohar guztiak eta haien loturak inportatzeko.",
      "selected_files": "{{count}} Markdown fitxategi aurkitu dira",
      "importing": "Vault karpeta inportatzen...",
      "import_vault": "Inportatu vault karpeta",
      "processing_time": "Honek denbora behar izan dezake, zure vault karpetaren tamainaren arabera.",
      "vault_warning": "Gatazkak saihesteko, ziurtatu zure Obsidian vault karpeta ez dagoela irekita une honetan."
    },
    "github": {
      "name": "GitHub biltegia",
      "description": "Inportatu GitHub biltegi publiko edo pribatu oso bat klik bakar batez.",
      "URL": "GitHub biltegiaren URLa",
      "URL_explained": "Bildu nahi duzun GitHub biltegiaren URLa.",
      "token": "GitHub sarbide-tokena",
      "optional": "aukerakoa",
      "token_explained": "Sarbide-tokena, eskaera-mugak saihesteko.",
      "token_explained_start": "Ez baduzu ",
      "token_explained_link1": "sarbide-token pertsonalik",
      "token_explained_middle": ", GitHub APIak bil daitezkeen fitxategien kopurua muga dezake, eskaera-mugak direla eta. ",
      "token_explained_link2": "Aldi baterako sarbide-token bat sor dezakezu",
      "token_explained_end": " arazo hori saihesteko.",
      "ignores": "Baztertutako fitxategiak",
      "git_ignore": "Zerrendatu .gitignore formatuan biltzean baztertu beharreko fitxategiak. Sakatu Sartu gorde nahi duzun sarrera bakoitzaren ondoren.",
      "task_explained": "Amaitutakoan, fitxategi guztiak erabilgarri egongo dira dokumentu-hautatzailean lan-eremuetan txertatzeko.",
      "branch": "Fitxategiak zein adarretatik bildu nahi dituzun.",
      "branch_loading": "-- adar erabilgarriak kargatzen --",
      "branch_explained": "Fitxategiak zein adarretatik bildu nahi dituzun.",
      "token_information": "<b>GitHub sarbide-tokena</b> bete gabe, datu-konektore honek biltegiaren <b>goi-mailako</b> fitxategiak soilik bildu ahal izango ditu, GitHub API publikoaren eskaera-mugak direla eta.",
      "token_personal": "Lortu doako sarbide-token pertsonal bat GitHub kontu batekin hemen."
    },
    "gitlab": {
      "name": "GitLab biltegia",
      "description": "Inportatu GitLab biltegi publiko edo pribatu oso bat klik bakar batez.",
      "URL": "GitLab biltegiaren URLa",
      "URL_explained": "Bildu nahi duzun GitLab biltegiaren URLa.",
      "token": "GitLab sarbide-tokena",
      "optional": "aukerakoa",
      "token_description": "Hautatu GitLab APItik eskuratu beharreko entitate gehigarriak.",
      "token_explained_start": "Ez baduzu ",
      "token_explained_link1": "sarbide-token pertsonalik",
      "token_explained_middle": ", GitLab APIak bil daitezkeen fitxategien kopurua muga dezake, eskaera-mugak direla eta. ",
      "token_explained_link2": "Aldi baterako sarbide-token bat sor dezakezu",
      "token_explained_end": " arazo hori saihesteko.",
      "fetch_issues": "Eskuratu issue-ak dokumentu gisa",
      "ignores": "Baztertutako fitxategiak",
      "git_ignore": "Zerrendatu .gitignore formatuan biltzean baztertu beharreko fitxategiak. Sakatu Sartu gorde nahi duzun sarrera bakoitzaren ondoren.",
      "task_explained": "Amaitutakoan, fitxategi guztiak erabilgarri egongo dira dokumentu-hautatzailean lan-eremuetan txertatzeko.",
      "branch": "Fitxategiak zein adarretatik bildu nahi dituzun",
      "branch_loading": "-- adar erabilgarriak kargatzen --",
      "branch_explained": "Fitxategiak zein adarretatik bildu nahi dituzun.",
      "token_information": "<b>GitLab sarbide-tokena</b> bete gabe, datu-konektore honek biltegiaren <b>goi-mailako</b> fitxategiak soilik bildu ahal izango ditu, GitLab API publikoaren eskaera-mugak direla eta.",
      "token_personal": "Lortu doako sarbide-token pertsonal bat GitLab kontu batekin hemen."
    },
    "gitea": {
      "name": "Gitea biltegia",
      "description": "Inportatu edozein Gitea instantziatako biltegi publiko edo pribatu oso bat klik bakar batez.",
      "URL": "Gitea biltegiaren URLa",
      "URL_explained": "Zure Gitea instantzian bildu nahi duzun biltegiaren URLa; norberak ostatatutako instantziak onartzen dira.",
      "token": "Gitea sarbide-tokena",
      "optional": "aukerakoa",
      "token_explained": "Sarbide-tokena behar da biltegi pribatuak edo autentifikazioa eskatzen duten instantzietako biltegiak biltzeko.",
      "token_explained_start": "Ez baduzu ",
      "token_explained_link1": "sarbide-tokenik",
      "token_explained_end": ", zure Gitea instantziak publikoki erakusten dituen biltegiak soilik bil daitezke.",
      "ignores": "Baztertutako fitxategiak",
      "git_ignore": "Zerrendatu .gitignore formatuan biltzean baztertu beharreko fitxategiak. Sakatu Sartu gorde nahi duzun sarrera bakoitzaren ondoren.",
      "task_explained": "Amaitutakoan, fitxategi guztiak erabilgarri egongo dira dokumentu-hautatzailean lan-eremuetan txertatzeko.",
      "branch": "Fitxategiak zein adarretatik bildu nahi dituzun.",
      "branch_loading": "-- adar erabilgarriak kargatzen --",
      "branch_explained": "Fitxategiak zein adarretatik bildu nahi dituzun.",
      "token_information": "<b>Gitea sarbide-tokena</b> bete gabe, datu-konektore honek zure Gitea instantzian <b>publikoki irakur daitezkeen</b> biltegietako fitxategiak soilik bildu ahal izango ditu."
    },
    "youtube": {
      "name": "YouTube transkripzioa",
      "description": "Inportatu YouTube bideo oso baten transkripzioa esteka batetik.",
      "URL": "YouTube bideoaren URLa",
      "URL_explained_start": "Idatzi edozein YouTube bideoren URLa haren transkripzioa eskuratzeko. Bideoak ",
      "URL_explained_link": "azpitituluak",
      "URL_explained_end": " erabilgarri izan behar ditu.",
      "task_explained": "Amaitutakoan, transkripzioa erabilgarri egongo da dokumentu-hautatzailean lan-eremuetan txertatzeko."
    },
    "website-depth": {
      "name": "Esteka-erauzle masiboa",
      "description": "Erauzi webgune bat eta haren azpiestekak sakonera jakin bateraino.",
      "URL": "Webgunearen URLa",
      "URL_explained": "Erauzi nahi duzun webgunearen URLa.",
      "depth": "Arakatze-sakonera",
      "depth_explained": "Langileak jatorrizko URLtik jarraitu behar dituen esteka umeen kopurua da hau.",
      "max_pages": "Orri kopuru maximoa",
      "max_pages_explained": "Erauzi beharreko esteken kopuru maximoa.",
      "task_explained": "Amaitutakoan, erauzitako eduki guztia erabilgarri egongo da dokumentu-hautatzailean lan-eremuetan txertatzeko."
    },
    "confluence": {
      "name": "Confluence",
      "description": "Inportatu Confluence orri oso bat klik bakar batez.",
      "deployment_type": "Confluence hedapen mota",
      "deployment_type_explained": "Zehaztu zure Confluence instantzia Atlassian-en hodeian ostatatuta dagoen ala norberak ostatatua den.",
      "base_url": "Confluence oinarrizko URLa",
      "base_url_explained": "Zure Confluence espazioaren oinarrizko URLa da hau.",
      "space_key": "Confluence espazioaren gakoa",
      "space_key_explained": "Erabiliko den Confluence instantziako espazioaren gakoa da hau. Normalean ~ karakterearekin hasten da",
      "username": "Confluence erabiltzaile-izena",
      "username_explained": "Zure Confluence erabiltzaile-izena",
      "auth_type": "Confluence autentifikazio mota",
      "auth_type_explained": "Hautatu zure Confluence orrietara sartzeko erabili nahi duzun autentifikazio mota.",
      "auth_type_username": "Erabiltzaile-izena eta sarbide-tokena",
      "auth_type_personal": "Sarbide-token pertsonala",
      "token": "Confluence sarbide-tokena",
      "token_explained_start": "Autentifikatzeko sarbide-token bat eman behar duzu. Sarbide-token bat sor dezakezu",
      "token_explained_link": "hemen",
      "token_desc": "Autentifikaziorako sarbide-tokena",
      "pat_token": "Confluence sarbide-token pertsonala",
      "pat_token_explained": "Zure Confluence sarbide-token pertsonala.",
      "bypass_ssl": "Saihestu SSL ziurtagirien balidazioa",
      "bypass_ssl_explained": "Gaitu aukera hau SSL ziurtagirien balidazioa saihesteko, norberak ostatatutako eta ziurtagiri autosinatua duten Confluence instantzietan",
      "task_explained": "Amaitutakoan, orriaren edukia erabilgarri egongo da dokumentu-hautatzailean lan-eremuetan txertatzeko."
    },
    "manage": {
      "documents": "Dokumentuak",
      "data-connectors": "Datu-konektoreak"
    },
    "directory": {
      "my-documents": "Nire dokumentuak",
      "new-folder": "Karpeta berria",
      "total-documents_one": "dokumentu {{count}}",
      "total-documents_other": "{{count}} dokumentu",
      "search-results_one": "emaitza {{count}}",
      "search-results_other": "{{count}} emaitza",
      "search-document": "Bilatu dokumentua",
      "no-documents": "Dokumenturik ez",
      "move-workspace": "Eraman lan-eremura",
      "delete-confirmation": "Ziur fitxategi eta karpeta hauek ezabatu nahi dituzula?\nHonek fitxategiak sistematik kenduko ditu, eta lehendik dauden lan-eremu guztietatik automatikoki kenduko ditu.\nEkintza hau ezin da desegin.",
      "removing-message": "{{count}} dokumentu eta {{folderCount}} karpeta kentzen. Itxaron, mesedez.",
      "move-success": "{{count}} dokumentu behar bezala eraman dira.",
      "no_docs": "Dokumenturik ez",
      "select_all": "Hautatu guztiak",
      "deselect_all": "Desautatu guztiak",
      "remove_selected": "Kendu hautatuak",
      "save_embed": "Gorde eta txertatu",
      "in-workspace": "Lan-eremuan",
      "upload-files": "Igo fitxategiak",
      "add-link": "Gehitu esteka",
      "selected-count_one": "{{count}} hautatuta",
      "selected-count_other": "{{count}} hautatuta",
      "move-to-folder": "Eraman karpetara",
      "ready-to-embed_one": "Fitxategi {{count}} txertatzeko prest",
      "ready-to-embed_other": "{{count}} fitxategi txertatzeko prest",
      "add-to-queue": "Gehitu ilarara",
      "staged": "Txertatzeko prest",
      "pinned": "Ainguratuta",
      "watching": "Jarraitzen",
      "pin": "Ainguratu lan-eremuan",
      "unpin": "Kendu aingura lan-eremutik",
      "watch": "Egin aldaketen jarraipena",
      "unwatch": "Utzi aldaketen jarraipena egiteari",
      "remove-from-workspace": "Kendu lan-eremutik"
    },
    "upload": {
      "processor-offline": "Dokumentu-prozesadorea ez dago erabilgarri",
      "processor-offline-desc": "Ezin ditugu zure fitxategiak orain igo, dokumentu-prozesadorea lineaz kanpo dagoelako. Saiatu berriro geroago.",
      "click-upload": "Egin klik igotzeko, edo arrastatu eta jaregin",
      "file-types": "testu-fitxategiak, CSVak, kalkulu-orriak, audio-fitxategiak eta beste hainbat onartzen ditu!",
      "or-submit-link": "edo bidali esteka bat",
      "placeholder-link": "https://example.com",
      "fetching": "Eskuratzen...",
      "fetch-website": "Eskuratu webgunea",
      "privacy-notice": "Fitxategi hauek AnythingLLM instantzia honetan exekutatzen ari den dokumentu-prozesadorera igoko dira. Fitxategi hauek ez zaizkie hirugarrenei bidaltzen, ezta haiekin partekatzen ere."
    },
    "pinning": {
      "what_pinning": "Zer da dokumentuak ainguratzea?",
      "pin_explained_block1": "AnythingLLM-n dokumentu bat <b>ainguratzen</b> duzunean, dokumentuaren eduki osoa zure gonbit-leihoan txertatuko dugu, zure LLMak guztiz uler dezan.",
      "pin_explained_block2": "Hau <b>testuinguru handiko ereduekin</b> edo ezagutza-baserako funtsezkoak diren fitxategi txikiekin dabil ondoen.",
      "pin_explained_block3": "AnythingLLM-k modu lehenetsian nahi dituzun erantzunak ematen ez badizkizu, ainguratzea klik bakar batez kalitate handiagoko erantzunak lortzeko modu bikaina da.",
      "accept": "Ados, ulertuta"
    },
    "watching": {
      "what_watching": "Zer egiten du dokumentu baten jarraipena egiteak?",
      "watch_explained_block1": "AnythingLLM-n dokumentu baten <b>jarraipena egiten</b> duzunean, zure dokumentuaren edukia <i>automatikoki</i> sinkronizatuko dugu jatorrizko iturritik, aldizka. Horrela, fitxategi hau kudeatzen den lan-eremu guztietan automatikoki eguneratuko da edukia.",
      "watch_explained_block2": "Eginbide honek sareko edukia onartzen du une honetan, eta ez dago erabilgarri eskuz igotako dokumentuetarako.",
      "watch_explained_block3_start": "Jarraipena egiten zaien dokumentuak ",
      "watch_explained_block3_link": "Fitxategi-kudeatzailearen",
      "watch_explained_block3_end": " administrazio-ikuspegitik kudea ditzakezu.",
      "accept": "Ados, ulertuta"
    }
  },
  "chat_window": {
    "loading_chat_history": "Txat-historia kargatzen...",
    "loading_chat_recalling": "Gure elkarrizketa berreskuratzen...",
    "loading_chat_remembering": "Zertaz hitz egin genuen gogoratzen...",
    "attachments_processing": "Eranskinak prozesatzen ari dira. Itxaron, mesedez...",
    "generating_response": "Erantzuna sortzen",
    "thought_in_progress": "Eredua pentsatzen ari da...",
    "thoughts": "Pentsamenduak",
    "response_failed": "Ezin izan zaio mezuari erantzun.",
    "response_failed_reason": "Arrazoia: {{reason}}",
    "send_message": "Bidali mezu bat",
    "attach_file": "Erantsi fitxategi bat txat honi",
    "text_size": "Aldatu testuaren tamaina.",
    "export": "Esportatu txata honela...",
    "exporting": "Esportatzen...",
    "microphone": "Esan zure gonbita ahoz.",
    "stt_unsupported": "Nabigatzaile honek ez du mikrofonorako sarbidea onartzen.",
    "stt_mic_denied": "Ezin izan da mikrofonora sartu. Eman baimena eta saiatu berriro.",
    "stt_transcription_failed": "Transkripzioak huts egin du: {{error}}",
    "send": "Bidali gonbit-mezua lan-eremura",
    "tts_speak_message": "Irakurri mezua ozen (TTS)",
    "copy": "Kopiatu",
    "regenerate": "Birsortu",
    "regenerate_response": "Birsortu erantzuna",
    "good_response": "Erantzun ona",
    "more_actions": "Ekintza gehiago",
    "sources": "Iturriak",
    "source_count_one": "erreferentzia {{count}}",
    "source_count_other": "{{count}} erreferentzia",
    "document": "Dokumentua",
    "similarity_match": "bat-etortzea",
    "fork": "Adarkatu",
    "delete": "Ezabatu",
    "cancel": "Utzi",
    "submit": "Bidali",
    "edit_prompt": "Editatu gonbita",
    "edit_response": "Editatu erantzuna",
    "edit_info_user": "\"Bidali\" aukerak AAren erantzuna birsortzen du. \"Gorde\" aukerak zure mezua bakarrik eguneratzen du.",
    "edit_info_assistant": "Zure aldaketak zuzenean gordeko dira erantzun honetan.",
    "see_less": "Ikusi gutxiago",
    "see_more": "Ikusi gehiago",
    "preset_reset_description": "Garbitu zure txat-historia eta hasi txat berri bat",
    "preset_img_description": "Sortu irudi bat testu-gonbit batetik",
    "add_new_preset": " Gehitu aurrezarpen berria",
    "add_new": "Gehitu berria",
    "edit": "Editatu",
    "publish": "Argitaratu",
    "stop_generating": "Gelditu erantzunaren sorrera",
    "command": "Komandoa",
    "your_command": "zure-komandoa",
    "placeholder_prompt": "Zure gonbitaren aurrean txertatuko den edukia da hau.",
    "description": "Deskribapena",
    "placeholder_description": "LLMei buruzko poema batekin erantzuten du.",
    "save": "Gorde",
    "small": "Txikia",
    "normal": "Normala",
    "large": "Handia",
    "tools": "Tresnak",
    "text_size_label": "Testuaren tamaina",
    "select_model": "Hautatu eredua",
    "slash_commands": "Barra-komandoak",
    "agent_skills": "Agentearen trebetasunak",
    "manage_agent_skills": "Kudeatu agentearen trebetasunak",
    "app_integrations": "Aplikazio-integrazioak",
    "custom_skills": "Trebetasun pertsonalizatuak",
    "agent_flows": "Agente-fluxuak",
    "sub_skills": "Azpitrebetasunak",
    "no_tools_found": "Ez da bat datorren tresnarik aurkitu",
    "loading_mcp_servers": "MCP zerbitzariak kargatzen...",
    "start_agent_session": "Hasi agente-saioa",
    "agent_skills_disabled_in_session": "Ezin dira trebetasunak aldatu agente-saio bat aktibo dagoen bitartean. Erabili /exit saioa amaitzeko lehenik.",
    "use_agent_session_to_use_tools": "Txatean tresnak erabil ditzakezu agente-saio bat hasita, zure gonbitaren hasieran '@agent' idatziz.",
    "workspace_llm_manager": {
      "search": "Bilatu",
      "loading_workspace_settings": "Lan-eremuaren ezarpenak kargatzen...",
      "available_models": "{{provider}} hornitzailearen eredu erabilgarriak",
      "available_models_description": "Hautatu lan-eremu honetan erabiltzeko eredu bat.",
      "save": "Erabili eredu hau",
      "saving": "Eredua lan-eremuaren lehenetsi gisa ezartzen...",
      "missing_credentials": "Hornitzaile honek ez ditu kredentzialak!",
      "missing_credentials_description": "Konfiguratu orain"
    },
    "agent_invocation": {
      "model_wants_to_call": "Ereduak hau deitu nahi du:",
      "approve": "Onartu",
      "reject": "Baztertu",
      "always_allow": "Baimendu beti {{skillName}}",
      "tool_call_was_approved": "Tresna-deia onartu da",
      "tool_call_was_rejected": "Tresna-deia baztertu da",
      "clarifying_skip": "Utzi agenteari erabakitzen",
      "clarifying_submit": "Bidali",
      "clarifying_skipped": "Agenteari erabakitzen utzi diozu.",
      "clarifying_timeout": "Ez da erantzunik bidali garaiz.",
      "clarifying_pagination": "{{current}} / {{total}}",
      "clarifying_prev_aria": "Aurreko galdera",
      "clarifying_next_aria": "Hurrengo galdera",
      "clarifying_close_aria": "Itxi eta saltatu",
      "clarifying_other": "Beste bat",
      "clarifying_other_placeholder": "Idatzi zure erantzuna",
      "batch_progress": "{{answered}} / {{total}} erantzunda",
      "batch_skip_this": "Saltatu",
      "batch_submit_all": "Bidali guztiak",
      "batch_next": "Hurrengoa",
      "answer_skipped": "[erabiltzaileak saltatu du]",
      "email": {
        "send_title": "Bidali mezua",
        "reply_title": "Bidali erantzuna",
        "draft_title": "Sortu zirriborroa",
        "draft_reply_title": "Sortu erantzun-zirriborroa",
        "update_draft_title": "Eguneratu zirriborroa",
        "send_draft_title": "Bidali zirriborroa",
        "via_provider": "{{provider}} bidez",
        "to": "Nori:",
        "subject": "Gaia:",
        "add_recipient": "Gehitu hartzailea",
        "remove_recipient": "Kendu {{email}}",
        "edit": "Editatu",
        "done": "Eginda",
        "deny": "Ukatu",
        "sent_to": "Nori: {{recipients}}",
        "sent": "Bidalita",
        "saved_to": "Zirriborroa gordeta · Nori: {{recipients}}",
        "saved": "Zirriborroa gordeta",
        "attachment_one": "eranskin {{count}}",
        "attachment_other": "{{count}} eranskin",
        "not_sent_denied": "Ez da bidali · agenteari gelditzeko esan zaio",
        "not_sent_timeout": "Ez da bidali · ez da erantzunik jaso garaiz",
        "not_saved_denied": "Ez da gorde · agenteari gelditzeko esan zaio",
        "not_saved_timeout": "Ez da gorde · ez da erantzunik jaso garaiz",
        "show_preview": "Erakutsi mezua",
        "hide_preview": "Ezkutatu mezua"
      }
    },
    "memories": {
      "title": "Oroitzapenak",
      "empty": "Oraindik ez dago oroitzapenik. Txatbotarekin gehiago elkarreragin ahala, oroitzapen gehiago agertuko dira, edo",
      "empty_cta": "sortu oroitzapen berri bat",
      "tab_workspace": "Lan-eremua",
      "tab_global": "Orokorra",
      "toggle": {
        "label": "Gaitu pertsonalizazioa",
        "description": "Baimendu zure laguntzaileari zuri edo lan-eremu honi buruzko datuak gogoratzen eta elkarrizketetan erabiltzen"
      },
      "auto_extraction": {
        "label": "Oroitzapen automatikoak",
        "description": "Utzi zure laguntzaileari oroitzapenak automatikoki sortzen atzeko planoan"
      },
      "menu": {
        "edit": "Editatu",
        "delete": "Ezabatu",
        "move_to_global": "Eraman orokorrera",
        "move_to_workspace": "Eraman lan-eremura"
      },
      "modal": {
        "create_title": "Sortu oroitzapena",
        "edit_title": "Editatu oroitzapena",
        "create_description": "Oroitzapenek adierazpen bakar eta labur bat izan behar dute. Adib.: \"Erabiltzaileak Python nahiago du JavaScript baino\"",
        "edit_description": "Eguneratu oroitzapen honen edukia.",
        "label": "Oroitzapena",
        "placeholder": "adib. Erabiltzailearen izena Joe da, Erabiltzaileak AnythingLLM-n egiten du lan, etab.",
        "create": "Sortu",
        "save": "Gorde",
        "cancel": "Utzi"
      }
    },
    "leave_generating": {
      "title": "Erantzunaren sorrera gelditu?",
      "description": "Txat honetatik irtetera zoaz; horrek eredua erantzuna sortzetik geldituko du, eta ezin izango da berreskuratu.",
      "cancel": "Utzi",
      "confirm": "Jarraitu"
    }
  },
  "profile_settings": {
    "edit_account": "Editatu kontua",
    "profile_picture": "Profileko irudia",
    "remove_profile_picture": "Kendu profileko irudia",
    "username": "Erabiltzaile-izena",
    "new_password": "Pasahitz berria",
    "password_description": "Pasahitzak gutxienez 8 karaktere izan behar ditu",
    "cancel": "Utzi",
    "update_account": "Eguneratu kontua",
    "theme": "Gai-hobespena",
    "language": "Hizkuntza hobetsia",
    "failed_upload": "Ezin izan da profileko irudia igo: {{error}}",
    "upload_success": "Profileko irudia igo da.",
    "failed_remove": "Ezin izan da profileko irudia kendu: {{error}}",
    "profile_updated": "Profila eguneratu da.",
    "failed_update_user": "Ezin izan da erabiltzailea eguneratu: {{error}}",
    "account": "Kontua",
    "support": "Laguntza",
    "signout": "Amaitu saioa"
  },
  "keyboard-shortcuts": {
    "title": "Lasterbideak",
    "shortcuts": {
      "settings": "Ireki ezarpenak",
      "workspaceSettings": "Ireki uneko lan-eremuaren ezarpenak",
      "home": "Joan hasierara",
      "workspaces": "Kudeatu lan-eremuak",
      "apiKeys": "API gakoen ezarpenak",
      "llmPreferences": "LLM hobespenak",
      "chatSettings": "Txat-ezarpenak",
      "help": "Erakutsi lasterbideen laguntza",
      "showLLMSelector": "Erakutsi lan-eremuko LLM hautatzailea"
    }
  },
  "community_hub": {
    "publish": {
      "system_prompt": {
        "success_title": "Ondo atera da!",
        "success_description": "Zure sistema-gonbita Community Hub-en argitaratu da!",
        "success_thank_you": "Eskerrik asko komunitatearekin partekatzeagatik!",
        "view_on_hub": "Ikusi Community Hub-en",
        "modal_title": "Argitaratu sistema-gonbita",
        "name_label": "Izena",
        "name_description": "Zure sistema-gonbitaren bistaratze-izena da hau.",
        "name_placeholder": "Nire sistema-gonbita",
        "description_label": "Deskribapena",
        "description_description": "Zure sistema-gonbitaren deskribapena da hau. Erabili zure sistema-gonbitaren helburua deskribatzeko.",
        "tags_label": "Etiketak",
        "tags_description": "Etiketak zure sistema-gonbita etiketatzeko erabiltzen dira, errazago bilatu ahal izateko. Hainbat etiketa gehi ditzakezu. Gehienez 5 etiketa. Gehienez 20 karaktere etiketa bakoitzeko.",
        "tags_placeholder": "Idatzi eta sakatu Sartu etiketak gehitzeko",
        "visibility_label": "Ikusgaitasuna",
        "public_description": "Sistema-gonbit publikoak guztientzat daude ikusgai.",
        "private_description": "Sistema-gonbit pribatuak zuretzat bakarrik daude ikusgai.",
        "publish_button": "Argitaratu Community Hub-en",
        "submitting": "Argitaratzen...",
        "prompt_label": "Gonbita",
        "prompt_description": "LLMa gidatzeko erabiliko den sistema-gonbita bera da hau.",
        "prompt_placeholder": "Idatzi zure sistema-gonbita hemen..."
      },
      "agent_flow": {
        "success_title": "Ondo atera da!",
        "success_description": "Zure agente-fluxua Community Hub-en argitaratu da!",
        "success_thank_you": "Eskerrik asko komunitatearekin partekatzeagatik!",
        "view_on_hub": "Ikusi Community Hub-en",
        "modal_title": "Argitaratu agente-fluxua",
        "name_label": "Izena",
        "name_description": "Zure agente-fluxuaren bistaratze-izena da hau.",
        "name_placeholder": "Nire agente-fluxua",
        "description_label": "Deskribapena",
        "description_description": "Zure agente-fluxuaren deskribapena da hau. Erabili zure agente-fluxuaren helburua deskribatzeko.",
        "tags_label": "Etiketak",
        "tags_description": "Etiketak zure agente-fluxua etiketatzeko erabiltzen dira, errazago bilatu ahal izateko. Hainbat etiketa gehi ditzakezu. Gehienez 5 etiketa. Gehienez 20 karaktere etiketa bakoitzeko.",
        "tags_placeholder": "Idatzi eta sakatu Sartu etiketak gehitzeko",
        "visibility_label": "Ikusgaitasuna",
        "submitting": "Argitaratzen...",
        "submit": "Argitaratu Community Hub-en",
        "privacy_note": "Agente-fluxuak beti pribatu gisa igotzen dira, datu sentikorrak babesteko. Argitaratu ondoren, ikusgaitasuna Community Hub-en alda dezakezu. Argitaratu aurretik, egiaztatu zure fluxuak ez duela informazio sentikor edo pribaturik."
      },
      "slash_command": {
        "success_title": "Ondo atera da!",
        "success_description": "Zure barra-komandoa Community Hub-en argitaratu da!",
        "success_thank_you": "Eskerrik asko komunitatearekin partekatzeagatik!",
        "view_on_hub": "Ikusi Community Hub-en",
        "modal_title": "Argitaratu barra-komandoa",
        "name_label": "Izena",
        "name_description": "Zure barra-komandoaren bistaratze-izena da hau.",
        "name_placeholder": "Nire barra-komandoa",
        "description_label": "Deskribapena",
        "description_description": "Zure barra-komandoaren deskribapena da hau. Erabili zure barra-komandoaren helburua deskribatzeko.",
        "tags_label": "Etiketak",
        "tags_description": "Etiketak zure barra-komandoa etiketatzeko erabiltzen dira, errazago bilatu ahal izateko. Hainbat etiketa gehi ditzakezu. Gehienez 5 etiketa. Gehienez 20 karaktere etiketa bakoitzeko.",
        "tags_placeholder": "Idatzi eta sakatu Sartu etiketak gehitzeko",
        "visibility_label": "Ikusgaitasuna",
        "public_description": "Barra-komando publikoak guztientzat daude ikusgai.",
        "private_description": "Barra-komando pribatuak zuretzat bakarrik daude ikusgai.",
        "publish_button": "Argitaratu Community Hub-en",
        "submitting": "Argitaratzen...",
        "prompt_label": "Gonbita",
        "prompt_description": "Barra-komandoa abiarazten denean erabiliko den gonbita da hau.",
        "prompt_placeholder": "Idatzi zure gonbita hemen..."
      },
      "generic": {
        "unauthenticated": {
          "title": "Autentifikazioa behar da",
          "description": "AnythingLLM Community Hub-en autentifikatu behar duzu elementuak argitaratu aurretik.",
          "button": "Konektatu Community Hub-era"
        }
      }
    }
  },
  "scheduledJobs": {
    "title": "Programatutako lanak",
    "enableNotifications": "Gaitu nabigatzailearen jakinarazpenak lanen emaitzetarako",
    "description": "Sortu programazio baten arabera exekutatzen diren AA zeregin errepikariak. Lan bakoitzak gonbit bat exekutatzen du, aukerako tresnekin, eta emaitza gordetzen du berrikusteko.",
    "newJob": "Lan berria",
    "loading": "Kargatzen...",
    "emptyTitle": "Oraindik ez dago programatutako lanik",
    "emptySubtitle": "Sortu bat hasteko.",
    "table": {
      "name": "Izena",
      "schedule": "Programazioa",
      "status": "Egoera",
      "lastRun": "Azken exekuzioa",
      "nextRun": "Hurrengo exekuzioa",
      "actions": "Ekintzak"
    },
    "confirmDelete": "Ziur programatutako lan hau ezabatu nahi duzula?",
    "status": {
      "completed": "Osatuta",
      "failed": "Huts egin du",
      "timed_out": "Denbora-muga gainditu da",
      "running": "Exekutatzen",
      "queued": "Ilaran"
    },
    "toast": {
      "deleted": "Lana ezabatu da",
      "triggered": "Lana behar bezala abiarazi da",
      "triggerFailed": "Ezin izan da lana abiarazi",
      "triggerSkipped": "Lan honen exekuzio bat abian dago dagoeneko",
      "killed": "Lana behar bezala gelditu da",
      "killFailed": "Ezin izan da lana gelditu"
    },
    "row": {
      "neverRun": "Inoiz ez da exekutatu",
      "viewRuns": "Ikusi exekuzioak",
      "runNow": "Exekutatu orain",
      "enable": "Gaitu",
      "disable": "Desgaitu",
      "edit": "Editatu",
      "delete": "Ezabatu"
    },
    "modal": {
      "titleEdit": "Editatu programatutako lana",
      "titleNew": "Programatutako lan berria",
      "nameLabel": "Izena",
      "namePlaceholder": "adib. Eguneko albisteen laburpena",
      "promptLabel": "Gonbita",
      "promptPlaceholder": "Exekuzio bakoitzean exekutatu beharreko jarraibidea...",
      "scheduleLabel": "Programazioa",
      "modeBuilder": "Eraikitzailea",
      "modeCustom": "Pertsonalizatua",
      "cronPlaceholder": "Cron adierazpena (adib. 0 9 * * *)",
      "currentSchedule": "Uneko programazioa:",
      "toolsLabel": "Tresnak (aukerakoa)",
      "toolsDescription": "Hautatu lan honek zein agente-tresna erabil ditzakeen. Bat ere hautatzen ez bada, lana tresnarik gabe exekutatzen da.",
      "toolsSearch": "Bilatu",
      "toolsNoResults": "Ez dago bat datorren tresnarik",
      "required": "Derrigorrezkoa",
      "requiredFieldsBanner": "Bete derrigorrezko eremu guztiak lana sortzeko.",
      "cancel": "Utzi",
      "saving": "Gordetzen...",
      "updateJob": "Eguneratu lana",
      "createJob": "Sortu lana",
      "jobUpdated": "Lana eguneratu da",
      "jobCreated": "Lana sortu da"
    },
    "builder": {
      "fallbackWarning": "Adierazpen hau ezin da modu bisualean editatu. Aldatu Pertsonalizatua modura hura mantentzeko, edo aldatu beheko edozer hura gainidazteko.",
      "run": "Exekutatu",
      "frequency": {
        "minute": "minuturo",
        "hour": "orduro",
        "day": "egunero",
        "week": "astero",
        "month": "hilero"
      },
      "every": "Maiztasuna:",
      "minuteOne": "minuturo",
      "minuteOther": "{{count}} minuturo",
      "atMinute": "Minutua:",
      "pastEveryHour": "ordu bakoitzean",
      "at": "Ordua:",
      "on": "Egunak:",
      "onDay": "Eguna:",
      "ofEveryMonth": "hil bakoitzean",
      "weekdays": {
        "sun": "Ig",
        "mon": "Al",
        "tue": "Ar",
        "wed": "Az",
        "thu": "Og",
        "fri": "Ol",
        "sat": "Lr"
      }
    },
    "runHistory": {
      "back": "Itzuli lanetara",
      "title": "Exekuzio-historia: {{name}}",
      "schedule": "Programazioa:",
      "emptyTitle": "Lan honek ez du exekuziorik oraindik",
      "emptySubtitle": "Exekutatu lana orain eta ikusi haren emaitzak.",
      "runNow": "Exekutatu orain",
      "stopJob": "Gelditu lana",
      "table": {
        "status": "Egoera",
        "started": "Hasiera",
        "duration": "Iraupena",
        "error": "Errorea"
      }
    },
    "runDetail": {
      "loading": "Exekuzioaren xehetasunak kargatzen...",
      "notFound": "Ez da exekuzioa aurkitu.",
      "back": "Atzera",
      "unknownJob": "Lan ezezaguna",
      "runHeading": "{{name}} — #{{id}} exekuzioa",
      "duration": "Iraupena: {{value}}",
      "continueInThread": "Jarraitu txatean",
      "creating": "Sortzen...",
      "threadFailed": "Ezin izan da haria sortu",
      "stopJob": "Gelditu lana",
      "killing": "Gelditzen...",
      "sections": {
        "prompt": "Gonbita",
        "error": "Errorea",
        "thinking": "Pentsamenduak ({{count}})",
        "toolCalls": "Tresna-deiak ({{count}})",
        "files": "Fitxategiak ({{count}})",
        "response": "Erantzuna",
        "metrics": "Metrikak"
      },
      "metrics": {
        "promptTokens": "Gonbitaren tokenak:",
        "completionTokens": "Osatze-tokenak:"
      }
    },
    "toolCall": {
      "arguments": "Argumentuak:",
      "showResult": "Erakutsi emaitza",
      "hideResult": "Ezkutatu emaitza"
    },
    "file": {
      "unknown": "Fitxategi ezezaguna",
      "download": "Deskargatu",
      "downloadFailed": "Ezin izan da fitxategia deskargatu",
      "types": {
        "powerpoint": "PowerPoint",
        "pdf": "PDF dokumentua",
        "word": "Word dokumentua",
        "spreadsheet": "Kalkulu-orria",
        "generic": "Fitxategia"
      }
    }
  }
};

export default TRANSLATIONS;
