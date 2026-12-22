// Anything with "null" requires a translation. Contribute to translation via a PR!
const TRANSLATIONS = {
  onboarding: {
    home: {
      welcome: "Selamat Datang",
      getStarted: "Mulai",
    },
    llm: {
      title: "Preferensi LLM",
      description:
        "AnythingLLM dapat bekerja dengan banyak penyedia LLM. Ini akan menjadi layanan yang menangani obrolan.",
    },
    userSetup: {
      title: "Pengaturan Pengguna",
      description: "Konfigurasikan pengaturan pengguna Anda.",
      howManyUsers:
        "Berapa banyak pengguna yang akan menggunakan instance ini?",
      justMe: "Hanya saya",
      myTeam: "Tim saya",
      instancePassword: "Kata Sandi Instance",
      setPassword: "Apakah Anda ingin mengatur kata sandi?",
      passwordReq: "Kata sandi harus minimal 8 karakter.",
      passwordWarn:
        "Penting untuk menyimpan kata sandi ini karena tidak ada metode pemulihan.",
      adminUsername: "Nama pengguna akun admin",
      adminPassword: "Kata sandi akun admin",
      adminPasswordReq: "Kata sandi harus minimal 8 karakter.",
      teamHint:
        "Secara bawaan, Anda akan menjadi satu-satunya admin. Setelah onboarding selesai, Anda dapat membuat dan mengundang orang lain sebagai pengguna atau admin. Jangan kehilangan kata sandi Anda karena hanya admin yang dapat mereset kata sandi.",
    },
    data: {
      title: "Penanganan Data & Privasi",
      description:
        "Kami berkomitmen pada transparansi dan kontrol terkait data pribadi Anda.",
      settingsHint:
        "Pengaturan ini dapat dikonfigurasi ulang kapan saja di pengaturan.",
    },
    survey: {
      title: "Selamat Datang di AnythingLLM",
      description:
        "Bantu kami membuat AnythingLLM yang sesuai dengan kebutuhan Anda. Opsional.",
      email: "Apa email Anda?",
      useCase: "Untuk apa Anda akan menggunakan AnythingLLM?",
      useCaseWork: "Untuk pekerjaan",
      useCasePersonal: "Untuk penggunaan pribadi",
      useCaseOther: "Lainnya",
      comment: "Bagaimana Anda mengetahui AnythingLLM?",
      commentPlaceholder:
        "Reddit, Twitter, GitHub, YouTube, dll. - Beri tahu kami bagaimana Anda menemukan kami!",
      skip: "Lewati Survei",
      thankYou: "Terima kasih atas umpan balik Anda!",
    },
  },
  common: {
    "workspaces-name": "Nama Ruang Kerja",
    selection: "Pemilihan Model",
    saving: "Menyimpan...",
    saved: "Tersimpan",
    save: "Simpan perubahan",
    previous: "Halaman Sebelumnya",
    next: "Halaman Berikutnya",
    optional: "Opsional",
    yes: "Ya",
    no: "Tidak",
    on: "Aktif",
    none: "Tidak Ada",
    stopped: "Dihentikan",
    search: "Cari",
    username_requirements:
      "Nama pengguna harus 2-64 karakter, dimulai dengan huruf kecil, dan hanya boleh berisi huruf kecil, angka, garis bawah, tanda hubung, dan titik.",
    loading: "Memuat...",
    refresh: "Segarkan",
    noResults: "Tidak ditemukan hasil",
  },
  home: {
    welcome: "Selamat Datang",
    chooseWorkspace: "Pilih ruang kerja untuk mulai mengobrol!",
    notAssigned:
      "Anda saat ini tidak ditugaskan ke ruang kerja mana pun.\nSilakan hubungi administrator Anda untuk meminta akses ke ruang kerja.",
    goToWorkspace: 'Buka "{{workspace}}"',
  },
  settings: {
    title: "Pengaturan Instance",
    invites: "Undangan",
    users: "Pengguna",
    workspaces: "Ruang Kerja",
    "workspace-chats": "Obrolan Ruang Kerja",
    customization: "Kustomisasi",
    interface: "Preferensi UI",
    branding: "Branding & Whitelabeling",
    chat: "Obrolan",
    "api-keys": "API Pengembang",
    llm: "LLM",
    transcription: "Transkripsi",
    embedder: "Embedder",
    "text-splitting": "Pemisah Teks & Chunking",
    "voice-speech": "Suara & Ucapan",
    "vector-database": "Basis Data Vektor",
    embeds: "Chat Embed",
    security: "Keamanan",
    "event-logs": "Log Peristiwa",
    "scheduled-jobs": "Pekerjaan Terjadwal",
    privacy: "Privasi & Data",
    "ai-providers": "Penyedia AI",
    "agent-skills": "Keterampilan Agen",
    "model-router": "Router Model",
    "community-hub": {
      title: "Community Hub",
      trending: "Jelajahi Tren",
      "your-account": "Akun Anda",
      "import-item": "Impor Item",
    },
    admin: "Admin",
    tools: "Alat",
    "system-prompt-variables": "Variabel System Prompt",
    "experimental-features": "Fitur Eksperimental",
    contact: "Hubungi Dukungan",
    "browser-extension": "Ekstensi Browser",
    "mobile-app": "AnythingLLM Mobile",
    channels: "Saluran",
    "available-channels": {
      telegram: "Telegram",
    },
    "image-generation": "Pembuatan Gambar",
    roles: "Peran",
    "retention-policy": "Kebijakan Retensi",
  },
  login: {
    "multi-user": {
      welcome: "Selamat Datang",
      "placeholder-username": "Nama Pengguna",
      "placeholder-password": "Kata Sandi",
      login: "Masuk",
      validating: "Memvalidasi...",
      "forgot-pass": "Lupa kata sandi",
      reset: "Reset",
    },
    "sign-in":
      "Masukkan nama pengguna dan kata sandi Anda untuk mengakses instance {{appName}} Anda.",
    "password-reset": {
      title: "Reset Kata Sandi",
      description:
        "Berikan informasi yang diperlukan di bawah untuk mereset kata sandi Anda.",
      "recovery-codes": "Kode Pemulihan",
      "back-to-login": "Kembali ke Login",
    },
  },
  "main-page": {
    greeting: "Apa yang bisa saya bantu hari ini?",
    quickActions: {
      createAgent: "Buat Agen",
      editWorkspace: "Edit Ruang Kerja",
      uploadDocument: "Unggah Dokumen",
    },
    greetings: {
      anytime: {
        working_on: "Apa yang sedang kita kerjakan?",
        on_your_mind: "Apa yang sedang Anda pikirkan?",
        where_to_start: "Kita mulai dari mana?",
        ready: "Siap kapan pun Anda siap.",
        think_it_through: "Mari kita pikirkan baik-baik.",
      },
      morning: {
        good_morning: "Selamat pagi",
        first_today: "Selamat pagi. Apa yang pertama hari ini?",
        fresh_start: "Awal yang baru. Kita mulai dari mana?",
      },
      afternoon: {
        good_afternoon: "Selamat siang",
        tackling: "Selamat siang. Apa yang akan kita kerjakan?",
        next_on_list: "Apa berikutnya di daftar?",
        keep_moving: "Ayo terus melaju.",
      },
      evening: {
        good_evening: "Selamat malam",
        finish_strong: "Selamat malam. Mari kita tuntaskan dengan baik.",
      },
      night: {
        midnight_oil: "Lembur sampai larut?",
        late_one: "Malam yang panjang? Mari kita pikirkan baik-baik.",
        still_up: "Masih terjaga? Siap kapan pun Anda siap.",
      },
    },
  },
  "new-workspace": {
    title: "Ruang Kerja Baru",
    placeholder: "Ruang Kerja Saya",
  },
  "workspaces—settings": {
    general: "Pengaturan Umum",
    chat: "Pengaturan Obrolan",
    vector: "Basis Data Vektor",
    members: "Anggota",
    agent: "Konfigurasi Agen",
  },
  general: {
    vector: {
      title: "Jumlah Vektor",
      description: "Total jumlah vektor di basis data vektor Anda.",
    },
    names: {
      description: "Ini hanya akan mengubah nama tampilan ruang kerja Anda.",
    },
    message: {
      title: "Pesan Obrolan yang Disarankan",
      description:
        "Sesuaikan pesan yang akan disarankan kepada pengguna ruang kerja Anda.",
      add: "Tambah pesan baru",
      save: "Simpan Pesan",
      heading: "Jelaskan kepada saya",
      body: "manfaat AnythingLLM",
    },
    delete: {
      title: "Hapus Ruang Kerja",
      description:
        "Hapus ruang kerja ini dan semua datanya. Ini akan menghapus ruang kerja untuk semua pengguna.",
      delete: "Hapus Ruang Kerja",
      deleting: "Menghapus Ruang Kerja...",
      "confirm-start": "Anda akan menghapus seluruh",
      "confirm-end":
        "ruang kerja. Ini akan menghapus semua embedding vektor di basis data vektor Anda.\n\nBerkas sumber asli akan tetap tidak tersentuh. Tindakan ini tidak dapat dibatalkan.",
    },
  },
  chat: {
    llm: {
      title: "Penyedia LLM Ruang Kerja",
      description:
        "Penyedia & model LLM spesifik yang akan digunakan untuk ruang kerja ini. Secara bawaan, menggunakan penyedia dan pengaturan LLM sistem.",
      search: "Cari semua penyedia LLM",
    },
    model: {
      title: "Model Obrolan Ruang Kerja",
      description:
        "Model obrolan spesifik yang akan digunakan untuk ruang kerja ini. Jika kosong, akan menggunakan preferensi LLM sistem.",
    },
    mode: {
      title: "Mode Obrolan",
      automatic: {
        title: "Agen",
        description:
          "akan secara otomatis menggunakan alat jika model dan penyedia mendukung pemanggilan alat bawaan.<br />Jika pemanggilan alat bawaan tidak didukung, Anda perlu menggunakan perintah @agent untuk menggunakan alat.",
      },
      chat: {
        title: "Obrolan",
        description:
          "akan memberikan jawaban dengan pengetahuan umum LLM <b>dan</b> konteks dokumen yang ditemukan.<br />Anda perlu menggunakan perintah @agent untuk menggunakan alat.",
      },
      query: {
        title: "Kueri",
        description:
          "akan memberikan jawaban <b>hanya</b> jika konteks dokumen ditemukan.<br />Anda perlu menggunakan perintah @agent untuk menggunakan alat.",
      },
    },
    prompt: {
      title: "System Prompt",
      description:
        "Prompt yang akan digunakan pada ruang kerja ini. Tentukan konteks dan instruksi bagi AI untuk menghasilkan respons. Anda harus memberikan prompt yang disusun dengan cermat agar AI dapat menghasilkan respons yang relevan dan akurat.",
      history: {
        title: "Riwayat System Prompt",
        clearAll: "Bersihkan Semua",
        noHistory: "Tidak ada riwayat system prompt yang tersedia",
        restore: "Pulihkan",
        delete: "Hapus",
        publish: "Publikasikan ke Community Hub",
        deleteConfirm: "Apakah Anda yakin ingin menghapus item riwayat ini?",
        clearAllConfirm:
          "Apakah Anda yakin ingin membersihkan semua riwayat? Tindakan ini tidak dapat dibatalkan.",
        expand: "Perluas",
      },
    },
    refusal: {
      title: "Respons penolakan mode kueri",
      "desc-start": "Saat dalam mode",
      query: "kueri",
      "desc-end":
        ", Anda mungkin ingin mengembalikan respons penolakan kustom saat tidak ada konteks yang ditemukan.",
      "tooltip-title": "Mengapa saya melihat ini?",
      "tooltip-description":
        "Anda berada dalam mode kueri, yang hanya menggunakan informasi dari dokumen Anda. Beralihlah ke mode obrolan untuk percakapan yang lebih fleksibel, atau klik di sini untuk mengunjungi dokumentasi kami dan mempelajari lebih lanjut tentang mode obrolan.",
    },
    temperature: {
      title: "Temperature LLM",
      "desc-end":
        "Semakin tinggi angkanya, semakin kreatif. Untuk beberapa model, ini dapat menyebabkan respons yang tidak koheren jika diatur terlalu tinggi.",
      placeholder: "Default penyedia",
    },
    reasoning_effort: {
      title: "Upaya Penalaran",
      default: "Default penyedia",
      cannot_disable: "Model ini tidak dapat menonaktifkan penalaran.",
      levels: {
        off: "Mati",
        on: "Nyala",
        minimal: "Minimal",
        low: "Rendah",
        medium: "Sedang",
        high: "Tinggi",
        xhigh: "Sangat tinggi",
        max: "Maksimal",
      },
    },
    token_limit_reached:
      "Respons telah mencapai batas token keluaran maksimum. Tingkatkan batas token keluaran maksimum untuk model agar dapat menghasilkan respons yang lebih panjang.",
    no_response: "Model gagal merespons.",
    agent_session_exited: "Anda telah mengakhiri sesi agen.",
    history_overflow: {
      title: "Manajemen Konteks",
      description:
        "Apa yang terjadi saat obrolan tidak lagi muat di jendela konteks model.",
      compact: {
        title: "Ringkas pesan lama (disarankan)",
        description:
          "Pesan lama diganti dengan ringkasan, seperti yang dilakukan /compact.",
      },
      prune: {
        title: "Hapus pesan paling lama",
        description:
          "Pesan paling lama tidak disertakan dalam yang diberikan ke model. Tidak ada yang diringkas.",
      },
    },
    retention_prompt_removed:
      "Prompt ini dihapus karena kebijakan retensi admin Anda.",
    retention_response_removed:
      "Obrolan ini dihapus karena kebijakan retensi admin Anda.",
  },
  "vector-workspace": {
    identifier: "Pengenal basis data vektor",
    snippets: {
      title: "Cuplikan Konteks Maksimal",
      description:
        "Pengaturan ini mengontrol jumlah maksimum cuplikan konteks yang akan dikirim ke LLM per obrolan atau kueri.",
      recommend: "Direkomendasikan: 4",
    },
    doc: {
      title: "Ambang kesamaan dokumen",
      description:
        "Skor kesamaan minimum yang diperlukan agar sumber dianggap terkait dengan obrolan. Semakin tinggi angkanya, semakin mirip sumbernya dengan obrolan.",
      zero: "Tanpa batasan",
      low: "Rendah (skor kesamaan ≥ .25)",
      medium: "Sedang (skor kesamaan ≥ .50)",
      high: "Tinggi (skor kesamaan ≥ .75)",
    },
    reset: {
      reset: "Reset Basis Data Vektor",
      resetting: "Membersihkan vektor...",
      confirm:
        "Anda akan mereset basis data vektor ruang kerja ini. Ini akan menghapus semua embedding vektor yang saat ini tertanam.\n\nBerkas sumber asli akan tetap tidak tersentuh. Tindakan ini tidak dapat dibatalkan.",
      error: "Basis data vektor ruang kerja tidak dapat direset!",
      success: "Basis data vektor ruang kerja berhasil direset!",
    },
  },
  agent: {
    "performance-warning":
      "Kinerja LLM yang tidak secara eksplisit mendukung pemanggilan alat sangat bergantung pada kemampuan dan akurasi model. Beberapa kemampuan mungkin terbatas atau tidak berfungsi.",
    provider: {
      title: "Penyedia LLM Agen Ruang Kerja",
      description:
        "Penyedia & model LLM spesifik yang akan digunakan untuk agen @agent ruang kerja ini.",
    },
    mode: {
      chat: {
        title: "Model Obrolan Agen Ruang Kerja",
        description:
          "Model obrolan spesifik yang akan digunakan untuk agen @agent ruang kerja ini.",
      },
      title: "Model Agen Ruang Kerja",
      description:
        "Model LLM spesifik yang akan digunakan untuk agen @agent ruang kerja ini.",
      wait: "-- menunggu model --",
    },
    skill: {
      contextSearch: {
        title: "Pencarian konteks",
        description:
          "Izinkan agen mencari dokumen tertanam dan memori Anda untuk membantu menjawab kueri, serta menyimpan memori baru saat Anda memintanya.",
        skills: {
          "search-documents": {
            title: "Dokumen tertanam",
            description: "Cari dokumen yang tertanam di ruang kerja",
          },
          "search-memories": {
            title: "Memori",
            description: "Cari memori global dan memori ruang kerja Anda",
          },
          "save-memory": {
            title: "Simpan memori",
            description:
              "Simpan memori ruang kerja saat Anda meminta agen untuk mengingat sesuatu",
          },
        },
      },
      view: {
        title: "Lihat & ringkas dokumen",
        description:
          "Izinkan agen untuk mendaftar dan meringkas konten berkas ruang kerja yang saat ini tertanam.",
      },
      scrape: {
        title: "Scrape situs web",
        description:
          "Izinkan agen untuk mengunjungi dan men-scrape konten situs web.",
      },
      generate: {
        title: "Hasilkan bagan",
        description:
          "Aktifkan agen bawaan untuk menghasilkan berbagai jenis bagan dari data yang diberikan atau diberikan dalam obrolan.",
      },
      web: {
        title: "Pencarian Web",
        description:
          "Aktifkan agen Anda untuk mencari di web guna menjawab pertanyaan Anda dengan menghubungkan ke penyedia pencarian web (SERP).",
      },
      sql: {
        title: "Konektor SQL",
        description:
          "Aktifkan agen Anda untuk dapat memanfaatkan SQL untuk menjawab pertanyaan Anda dengan menghubungkan ke berbagai penyedia basis data SQL.",
      },
      scheduledJob: {
        title: "Buat pekerjaan terjadwal",
        description:
          'Izinkan agen untuk membuat Pekerjaan Terjadwal berulang dari obrolan (mis. "setiap hari kerja jam 9 pagi ringkas kotak masuk saya dan emailkan ke saya"). Hanya tersedia dalam mode pengguna tunggal.',
      },
      filesystem: {
        title: "Akses Sistem Berkas",
        description:
          "Aktifkan agen Anda untuk membaca, menulis, mencari, dan mengelola berkas dalam direktori yang ditentukan. Mendukung pengeditan berkas, navigasi direktori, dan pencarian konten.",
        learnMore:
          "Pelajari lebih lanjut tentang cara menggunakan keterampilan ini",
        configuration: "Konfigurasi",
        readActions: "Tindakan Baca",
        writeActions: "Tindakan Tulis",
        warning:
          "Akses sistem berkas bisa berbahaya karena dapat mengubah atau menghapus berkas. Silakan lihat <a>dokumentasi</a> sebelum mengaktifkan.",
        skills: {
          "read-text-file": {
            title: "Baca Berkas",
            description: "Baca konten berkas (teks, kode, PDF, gambar, dll.)",
          },
          "read-multiple-files": {
            title: "Baca Beberapa Berkas",
            description: "Baca beberapa berkas sekaligus",
          },
          "list-directory": {
            title: "Daftar Direktori",
            description: "Daftar berkas dan direktori dalam folder",
          },
          "search-files": {
            title: "Cari Berkas",
            description: "Cari berkas berdasarkan nama atau konten",
          },
          "get-file-info": {
            title: "Info Berkas",
            description: "Dapatkan metadata detail tentang berkas",
          },
          "write-text-file": {
            title: "Tulis Berkas Teks",
            description:
              "Buat berkas teks baru atau timpa berkas teks yang ada",
          },
          "edit-file": {
            title: "Edit Berkas",
            description: "Lakukan pengeditan berbasis baris pada berkas teks",
          },
          "create-directory": {
            title: "Buat Direktori",
            description: "Buat direktori baru",
          },
          "copy-file": {
            title: "Salin Berkas",
            description: "Salin berkas dan direktori",
          },
          "move-file": {
            title: "Pindahkan/Ganti Nama Berkas",
            description: "Pindahkan atau ganti nama berkas dan direktori",
          },
        },
      },
      createFiles: {
        title: "Pembuatan Dokumen",
        description:
          "Aktifkan agen Anda untuk membuat format dokumen biner seperti presentasi PowerPoint, spreadsheet Excel, dokumen Word, dan PDF. Berkas dapat diunduh langsung dari jendela obrolan.",
        configuration: "Tipe Dokumen yang Tersedia",
        skills: {
          "create-text-file": {
            title: "Berkas Teks",
            description:
              "Buat berkas teks dengan konten dan ekstensi apa pun (.txt, .md, .json, .csv, dll.)",
          },
          "create-pptx": {
            title: "Presentasi PowerPoint",
            description:
              "Buat presentasi PowerPoint baru dengan slide, judul, dan poin-poin",
          },
          "create-pdf": {
            title: "Dokumen PDF",
            description:
              "Buat dokumen PDF dari markdown atau teks biasa dengan gaya dasar",
          },
          "create-xlsx": {
            title: "Spreadsheet Excel",
            description:
              "Buat dokumen Excel untuk data tabular dengan lembar dan gaya",
          },
          "create-docx": {
            title: "Dokumen Word",
            description: "Buat dokumen Word dengan gaya dan pemformatan dasar",
          },
        },
      },
      gmail: {
        title: "GMail",
        description:
          "Aktifkan agen Anda untuk berinteraksi dengan Gmail - mencari email, membaca thread, menyusun draft, mengirim email, dan mengelola kotak masuk Anda. <a>Baca dokumentasi</a>.",
        multiUserWarning:
          "Integrasi Gmail tidak tersedia dalam mode multi-pengguna karena alasan keamanan. Silakan nonaktifkan mode multi-pengguna untuk menggunakan fitur ini.",
        configuration: "Konfigurasi Gmail",
        deploymentId: "ID Deployment",
        deploymentIdHelp:
          "ID deployment dari aplikasi web Google Apps Script Anda",
        apiKey: "Kunci API",
        apiKeyHelp:
          "Kunci API yang Anda konfigurasikan di deployment Google Apps Script Anda",
        configurationRequired:
          "Silakan konfigurasikan ID Deployment dan Kunci API untuk mengaktifkan keterampilan Gmail.",
        configured: "Terkonfigurasi",
        searchSkills: "Cari keterampilan...",
        noSkillsFound:
          "Tidak ada keterampilan yang cocok dengan pencarian Anda.",
        categories: {
          search: {
            title: "Cari & Baca Email",
            description: "Cari dan baca email dari kotak masuk Gmail Anda",
          },
          drafts: {
            title: "Draft Email",
            description: "Buat, edit, dan kelola draft email",
          },
          send: {
            title: "Kirim & Balas Email",
            description: "Kirim email dan balas thread segera",
          },
          threads: {
            title: "Kelola Thread Email",
            description:
              "Kelola thread email - tandai sudah/belum dibaca, arsipkan, buang",
          },
          account: {
            title: "Statistik Integrasi",
            description: "Lihat statistik kotak masuk dan informasi akun",
          },
        },
        skills: {
          getInbox: {
            title: "Dapatkan Kotak Masuk",
            description:
              "Cara efisien untuk mendapatkan email kotak masuk dari Gmail",
          },
          search: {
            title: "Cari Email",
            description: "Cari email menggunakan sintaks kueri Gmail",
          },
          readThread: {
            title: "Baca Thread",
            description: "Baca thread email lengkap berdasarkan ID",
          },
          createDraft: {
            title: "Buat Draft",
            description: "Buat draft email baru",
          },
          createDraftReply: {
            title: "Buat Balasan Draft",
            description: "Buat draft balasan ke thread yang ada",
          },
          updateDraft: {
            title: "Perbarui Draft",
            description: "Perbarui draft email yang ada",
          },
          getDraft: {
            title: "Dapatkan Draft",
            description: "Ambil draft spesifik berdasarkan ID",
          },
          listDrafts: {
            title: "Daftar Draft",
            description: "Daftar semua draft email",
          },
          deleteDraft: {
            title: "Hapus Draft",
            description: "Hapus draft email",
          },
          sendDraft: {
            title: "Kirim Draft",
            description: "Kirim draft email yang ada",
          },
          sendEmail: {
            title: "Kirim Email",
            description: "Kirim email segera",
          },
          replyToThread: {
            title: "Balas Thread",
            description: "Balas thread email segera",
          },
          markRead: {
            title: "Tandai Sudah Dibaca",
            description: "Tandai thread sebagai sudah dibaca",
          },
          markUnread: {
            title: "Tandai Belum Dibaca",
            description: "Tandai thread sebagai belum dibaca",
          },
          moveToTrash: {
            title: "Pindahkan ke Tempat Sampah",
            description: "Pindahkan thread ke tempat sampah",
          },
          moveToArchive: {
            title: "Arsipkan",
            description: "Arsipkan thread",
          },
          moveToInbox: {
            title: "Pindahkan ke Kotak Masuk",
            description: "Pindahkan thread ke kotak masuk",
          },
          getMailboxStats: {
            title: "Statistik Kotak Masuk",
            description:
              "Dapatkan jumlah belum dibaca dan statistik kotak masuk",
          },
        },
      },
      googleCalendar: {
        title: "Google Calendar",
        description:
          "Aktifkan agen Anda untuk berinteraksi dengan Google Calendar - melihat kalender, mendapatkan acara, membuat dan memperbarui acara, dan mengelola RSVP. <a>Baca dokumentasi</a>.",
        multiUserWarning:
          "Integrasi Google Calendar tidak tersedia dalam mode multi-pengguna karena alasan keamanan. Silakan nonaktifkan mode multi-pengguna untuk menggunakan fitur ini.",
        configuration: "Konfigurasi Google Calendar",
        deploymentId: "ID Deployment",
        deploymentIdHelp:
          "ID deployment dari aplikasi web Google Apps Script Anda",
        apiKey: "Kunci API",
        apiKeyHelp:
          "Kunci API yang Anda konfigurasikan di deployment Google Apps Script Anda",
        configurationRequired:
          "Silakan konfigurasikan ID Deployment dan Kunci API untuk mengaktifkan keterampilan Google Calendar.",
        configured: "Terkonfigurasi",
        searchSkills: "Cari keterampilan...",
        noSkillsFound:
          "Tidak ada keterampilan yang cocok dengan pencarian Anda.",
        categories: {
          calendars: {
            title: "Kalender",
            description: "Lihat dan kelola Google Calendar Anda",
          },
          readEvents: {
            title: "Baca Acara",
            description: "Lihat dan cari acara kalender",
          },
          writeEvents: {
            title: "Buat & Perbarui Acara",
            description: "Buat acara baru dan ubah yang sudah ada",
          },
          rsvp: {
            title: "Manajemen RSVP",
            description: "Kelola status respons Anda untuk acara",
          },
        },
        skills: {
          listCalendars: {
            title: "Daftar Kalender",
            description: "Daftar semua kalender yang Anda miliki atau langgani",
          },
          getCalendar: {
            title: "Detail Kalender",
            description: "Dapatkan informasi detail tentang kalender tertentu",
          },
          getEvent: {
            title: "Dapatkan Acara",
            description: "Dapatkan informasi detail tentang acara tertentu",
          },
          getEventsForDay: {
            title: "Acara untuk Hari",
            description:
              "Dapatkan semua acara yang dijadwalkan untuk hari tertentu",
          },
          getEvents: {
            title: "Dapatkan Acara (Rentang Tanggal)",
            description: "Dapatkan acara dalam rentang tanggal kustom",
          },
          getUpcomingEvents: {
            title: "Acara Mendatang",
            description:
              "Dapatkan acara untuk hari ini, minggu ini, atau bulan ini menggunakan kata kunci sederhana",
          },
          quickAdd: {
            title: "Tambah Cepat Acara",
            description:
              "Buat acara dari bahasa alami (mis., 'Rapat besok jam 3 sore')",
          },
          createEvent: {
            title: "Buat Acara",
            description:
              "Buat acara baru dengan kontrol penuh atas semua properti",
          },
          updateEvent: {
            title: "Perbarui Acara",
            description: "Perbarui acara kalender yang ada",
          },
          setMyStatus: {
            title: "Atur Status RSVP",
            description: "Terima, tolak, atau terima sementara sebuah acara",
          },
        },
      },
      outlook: {
        title: "Outlook",
        description:
          "Aktifkan agen Anda untuk berinteraksi dengan Microsoft Outlook - mencari email, membaca thread, menyusun draft, mengirim email, dan mengelola kotak masuk melalui Microsoft Graph API. <a>Baca dokumentasi</a>.",
        multiUserWarning:
          "Integrasi Outlook tidak tersedia dalam mode multi-pengguna karena alasan keamanan. Silakan nonaktifkan mode multi-pengguna untuk menggunakan fitur ini.",
        configuration: "Konfigurasi Outlook",
        authType: "Tipe Akun",
        authTypeHelp:
          "Pilih tipe akun Microsoft yang dapat diautentikasi. 'Semua akun' mendukung akun pribadi dan kerja/sekolah. 'Hanya pribadi' membatasi ke akun Microsoft pribadi. 'Hanya organisasi' membatasi ke akun kerja/sekolah dari tenant Azure AD tertentu.",
        authTypeCommon: "Semua akun (pribadi & kerja/sekolah)",
        authTypeConsumers: "Hanya akun Microsoft pribadi",
        authTypeOrganization: "Hanya akun organisasi (memerlukan Tenant ID)",
        clientId: "ID Aplikasi (Klien)",
        clientIdHelp:
          "ID Aplikasi (Klien) dari pendaftaran aplikasi Azure AD Anda",
        tenantId: "ID Direktori (Tenant)",
        tenantIdHelp:
          "ID Direktori (Tenant) dari pendaftaran aplikasi Azure AD Anda. Hanya diperlukan untuk autentikasi khusus organisasi.",
        clientSecret: "Client Secret",
        clientSecretHelp:
          "Nilai client secret dari pendaftaran aplikasi Azure AD Anda",
        configurationRequired:
          "Silakan konfigurasikan Client ID dan Client Secret untuk mengaktifkan keterampilan Outlook.",
        authRequired:
          "Simpan kredensial Anda terlebih dahulu, lalu autentikasi dengan Microsoft untuk menyelesaikan pengaturan.",
        authenticateWithMicrosoft: "Autentikasi dengan Microsoft",
        authenticated: "Berhasil diautentikasi dengan Microsoft Outlook.",
        revokeAccess: "Cabut Akses",
        configured: "Terkonfigurasi",
        searchSkills: "Cari keterampilan...",
        noSkillsFound:
          "Tidak ada keterampilan yang cocok dengan pencarian Anda.",
        categories: {
          search: {
            title: "Cari & Baca Email",
            description: "Cari dan baca email dari kotak masuk Outlook Anda",
          },
          drafts: {
            title: "Draft Email",
            description: "Buat, edit, dan kelola draft email",
          },
          send: {
            title: "Kirim Email",
            description: "Kirim email baru atau balas pesan segera",
          },
          account: {
            title: "Statistik Integrasi",
            description: "Lihat statistik kotak masuk dan informasi akun",
          },
        },
        skills: {
          getInbox: {
            title: "Dapatkan Kotak Masuk",
            description: "Dapatkan email terbaru dari kotak masuk Outlook Anda",
          },
          search: {
            title: "Cari Email",
            description: "Cari email menggunakan sintaks Microsoft Search",
          },
          readThread: {
            title: "Baca Percakapan",
            description: "Baca thread percakapan email lengkap",
          },
          createDraft: {
            title: "Buat Draft",
            description:
              "Buat draft email baru atau draft balasan ke pesan yang ada",
          },
          updateDraft: {
            title: "Perbarui Draft",
            description: "Perbarui draft email yang ada",
          },
          listDrafts: {
            title: "Daftar Draft",
            description: "Daftar semua draft email",
          },
          deleteDraft: {
            title: "Hapus Draft",
            description: "Hapus draft email",
          },
          sendDraft: {
            title: "Kirim Draft",
            description: "Kirim draft email yang ada",
          },
          sendEmail: {
            title: "Kirim Email",
            description: "Kirim email baru atau balas pesan yang ada segera",
          },
          getMailboxStats: {
            title: "Statistik Kotak Masuk",
            description: "Dapatkan jumlah folder dan statistik kotak masuk",
          },
        },
      },
      generateImage: {
        title: "Menghasilkan gambar",
        description:
          "Izinkan agen untuk menghasilkan gambar dari percakapan, atau mengedit gambar yang terlampir dalam percakapan, menggunakan penyedia pembuatan gambar yang telah Anda konfigurasi.",
        noProvider:
          "Belum ada penyedia pembuatan gambar yang disiapkan, sehingga keterampilan ini akan gagal saat digunakan oleh agen. <a>Siapkan penyedia</a> terlebih dahulu.",
      },
    },
    mcp: {
      title: "Server MCP",
      "loading-from-config": "Memuat Server MCP dari berkas konfigurasi",
      "learn-more": "Pelajari lebih lanjut tentang Server MCP.",
      "no-servers-found": "Tidak ada server MCP ditemukan",
      "tool-warning":
        "Untuk kinerja terbaik, pertimbangkan untuk menonaktifkan alat yang tidak diinginkan untuk menghemat konteks.",
      "tools-enabled": "alat diaktifkan",
      "stop-server": "Hentikan Server MCP",
      "start-server": "Mulai Server MCP",
      "delete-server": "Hapus Server MCP",
      "tool-count-warning":
        "Server MCP ini memiliki <b>{{count}} alat yang diaktifkan</b> yang akan mengonsumsi konteks di setiap obrolan.<br />Pertimbangkan untuk menonaktifkan alat yang tidak diinginkan untuk menghemat konteks.",
      "startup-command": "Perintah Startup",
      command: "Perintah",
      arguments: "Argumen",
      "not-running-warning":
        "Server MCP ini tidak berjalan - mungkin dihentikan atau mengalami kesalahan saat startup.",
      "tool-call-arguments": "Argumen panggilan alat",
    },
    settings: {
      title: "Pengaturan Keterampilan Agen",
      "max-tool-calls": {
        title: "Panggilan Alat Maksimal Per Respons",
        description:
          "Jumlah maksimum alat yang dapat dirantai agen untuk menghasilkan satu respons. Ini mencegah panggilan alat yang tak terkendali dan loop tak terbatas.",
      },
      "intelligent-skill-selection": {
        title: "Pemilihan Keterampilan Cerdas",
        description:
          "Aktifkan alat tanpa batas dan kurangi penggunaan token hingga 80% per kueri — AnythingLLM secara otomatis memilih keterampilan yang tepat untuk setiap prompt.",
        "max-tools": {
          title: "Alat Maksimal",
          description:
            "Jumlah maksimum alat yang dipilih untuk setiap kueri. Kami merekomendasikan pengaturan ini ke nilai yang lebih tinggi untuk model konteks besar.",
        },
      },
      "clarifying-questions": {
        title: "Izinkan agen mengajukan pertanyaan klarifikasi",
        "beta-badge": "BETA",
        description:
          "Saat diaktifkan, agen dapat berhenti sejenak untuk mengajukan pertanyaan klarifikasi singkat jika prompt Anda ambigu.",
        "max-per-turn": {
          title: "Pertanyaan maksimal per giliran",
          description:
            "Berapa banyak pertanyaan klarifikasi yang boleh diajukan agen dalam satu survei.",
        },
      },
    },
  },
  recorded: {
    title: "Obrolan Ruang Kerja",
    description:
      "Ini adalah semua obrolan dan pesan yang direkam yang telah dikirim oleh pengguna, diurutkan berdasarkan tanggal pembuatannya.",
    export: "Ekspor",
    table: {
      id: "ID",
      by: "Dikirim Oleh",
      workspace: "Ruang Kerja",
      prompt: "Prompt",
      response: "Respons",
      at: "Dikirim Pada",
    },
  },
  customization: {
    interface: {
      title: "Preferensi UI",
      description: "Atur preferensi UI Anda untuk AnythingLLM.",
    },
    branding: {
      title: "Branding & Whitelabeling",
      description:
        "White-label instance AnythingLLM Anda dengan branding kustom.",
      tabs: {
        identity: "Identitas",
        colors: "Warna",
        sidebar: "Bilah sisi",
        browser: "Peramban web",
      },
    },
    chat: {
      title: "Obrolan",
      description: "Atur preferensi obrolan Anda untuk AnythingLLM.",
      auto_submit: {
        title: "Kirim Otomatis Input Suara",
        description:
          "Secara otomatis mengirim input suara setelah periode hening",
      },
      auto_speak: {
        title: "Bicara Otomatis Respons",
        description: "Secara otomatis membacakan respons dari AI",
      },
      spellcheck: {
        title: "Aktifkan Pemeriksa Ejaan",
        description:
          "Aktifkan atau nonaktifkan pemeriksa ejaan di kolom input obrolan",
      },
    },
    items: {
      theme: {
        title: "Tema",
        description: "Pilih tema warna pilihan Anda untuk aplikasi.",
      },
      "show-scrollbar": {
        title: "Tampilkan Scrollbar",
        description: "Aktifkan atau nonaktifkan scrollbar di jendela obrolan.",
      },
      "support-email": {
        title: "Email Dukungan",
        description:
          "Atur alamat email dukungan yang harus dapat diakses oleh pengguna saat mereka membutuhkan bantuan.",
      },
      "app-name": {
        title: "Nama",
        description:
          "Atur nama yang ditampilkan di halaman login untuk semua pengguna.",
      },
      "display-language": {
        title: "Bahasa Tampilan",
        description:
          "Pilih bahasa pilihan untuk merender UI AnythingLLM - saat terjemahan tersedia.",
      },
      logo: {
        title: "Logo Merek",
        description:
          "Unggah logo kustom Anda untuk ditampilkan di semua halaman.",
        add: "Tambah logo kustom",
        recommended: "Ukuran yang direkomendasikan: 800 x 200",
        remove: "Hapus",
        replace: "Ganti",
      },
      "browser-appearance": {
        title: "Tampilan Browser",
        description:
          "Sesuaikan tampilan tab browser dan judul saat aplikasi terbuka.",
        tab: {
          title: "Judul",
          description:
            "Atur judul tab kustom saat aplikasi terbuka di browser.",
        },
        favicon: {
          title: "Favicon",
          description: "Gunakan favicon kustom untuk tab browser.",
        },
      },
      "sidebar-footer": {
        title: "Item Footer Sidebar",
        description:
          "Sesuaikan item footer yang ditampilkan di bagian bawah sidebar.",
        icon: "Ikon",
        link: "Tautan",
      },
      "render-html": {
        title: "Render HTML dalam obrolan",
        description:
          "Render respons HTML dalam respons asisten.\nIni dapat menghasilkan kualitas respons yang jauh lebih tinggi, tetapi juga dapat menyebabkan potensi risiko keamanan.",
      },
      "disable-auto-scroll": {
        title: "Nonaktifkan Pengguliran Otomatis",
        description:
          "Matikan fungsi otomatis untuk menggulir ke bagian bawah jendela obrolan saat pesan baru diterima.",
      },
      palette: {
        title: "Palet warna",
        description:
          "Pilih palet warna. Ini berlaku untuk mode terang maupun gelap.",
        enforced:
          "Administrator Anda telah menetapkan palet warna untuk instance ini.",
        "default-badge": "Bawaan",
      },
      "instance-palettes": {
        title: "Palet warna",
        description:
          "Klik palet untuk membuatnya menjadi default bagi semua pengguna pada instance ini. Palet khusus terdiri dari warna utama, yang digunakan untuk mewarnai latar belakang, sidebar, dan konten, serta warna aksen untuk tombol dan tautan.",
        new: "Palet baru",
        edit: "Edit palet",
        delete: "Hapus palet",
        name: "Nama palet",
        "name-required": "Berikan nama untuk palet tersebut.",
        colors: {
          main: "Warna utama",
          accent: "Aksen",
        },
        "preview-note":
          'Perubahan ditampilkan di seluruh aplikasi dan disimpan saat Anda mengklik "Selesai".',
        done: "Selesai",
        cancel: "Batalkan",
        enforce: "Terapkan palet warna standar",
        "enforce-description":
          "Semua orang dalam instance ini menggunakan palet standar dan tidak dapat mengubahnya.",
        "save-failed": "Gagal menyimpan palet warna: {{error}}",
      },
    },
  },
  api: {
    title: "Kunci API",
    description:
      "Kunci API memungkinkan pemegangnya untuk mengakses dan mengelola instance AnythingLLM ini secara terprogram.",
    link: "Baca dokumentasi API",
    generate: "Hasilkan Kunci API Baru",
    empty: "Tidak ada kunci API ditemukan",
    actions: "Tindakan",
    messages: {
      error: "Kesalahan: {{error}}",
    },
    modal: {
      title: "Buat kunci API baru",
      cancel: "Batal",
      close: "Tutup",
      create: "Buat Kunci API",
      helper:
        "Setelah dibuat, kunci API dapat digunakan untuk mengakses dan mengonfigurasi instance AnythingLLM ini secara terprogram.",
      name: {
        label: "Nama",
        placeholder: "Integrasi produksi",
        helper:
          "Opsional. Gunakan nama yang mudah dikenali sehingga Anda dapat mengidentifikasi kunci ini nanti.",
      },
      editTitle: "Edit cakupan kunci API",
      save: "Simpan",
      scope: {
        label: "Cakupan",
        helper: {
          full: "Dapat mengakses dan mengelola semua hal di instans ini.",
          chat: "Mengobrol dengan ruang kerja dan di utas, memulai utas baru, dan membaca riwayat obrolan.",
          workspace:
            'Memperbarui atau menghapus ruang kerja beserta dokumen tersemat dan utasnya. Mengobrol memerlukan "Obrolan".',
          documents:
            "Mengunggah, membaca, dan mengatur dokumen di penyimpanan dokumen bersama. Kunci yang dibatasi ke ruang kerja tertentu hanya dapat mengunggah ke ruang kerja tersebut.",
          openai:
            "Menggunakan endpoint yang kompatibel dengan OpenAI, termasuk Chat completions dengan ruang kerja milik kunci.",
          embeds: "Mengelola sematan obrolan dan membaca obrolannya.",
          mcp: 'Menampilkan, memulai, menghentikan, dan menghapus server MCP serta mengaktifkan atau menonaktifkan alatnya. Menambah atau mengedit server memerlukan "Akses penuh".',
          users:
            "Mengelola pengguna, undangan, dan keanggotaan ruang kerja. Tidak dapat membuat atau mengubah admin.",
          sso: "Menerbitkan token masuk yang dapat masuk sebagai pengguna mana pun, termasuk admin. Perlakukan kunci ini seperti kunci akses penuh.",
        },
      },
      workspaces: {
        label: "Batasi ke ruang kerja tertentu",
        placeholder: "Pilih ruang kerja",
        empty: "Tidak ada ruang kerja yang ditemukan",
        helper:
          "Jika tidak dibatasi, cakupan kunci berlaku untuk semua ruang kerja.",
        instanceWide:
          "Cakupan ini berlaku untuk seluruh instans dan tidak terbatas pada ruang kerja yang dipilih: {{scopes}}",
      },
    },
    row: {
      copy: "Salin Kunci API",
      copied: "Tersalin!",
      unnamed: "--",
      deleteConfirm:
        "Apakah Anda yakin ingin menonaktifkan kunci api ini?\nSetelah Anda melakukannya, kunci ini tidak akan dapat digunakan lagi.\n\nTindakan ini tidak dapat dibatalkan.",
      edit: "Edit cakupan",
      noScopes: "Tidak ada cakupan",
      noWorkspaces: "Tidak ada ruang kerja",
    },
    table: {
      name: "Nama",
      key: "Kunci API",
      by: "Dibuat Oleh",
      created: "Dibuat",
      scope: "Cakupan",
    },
    scopes: {
      full: "Akses penuh",
      chat: "Obrolan",
      workspace: "Ruang Kerja",
      documents: "Dokumen",
      openai: "Kompatibel dengan OpenAI",
      embeds: "Sematan obrolan",
      mcp: "Server MCP",
      users: "Pengguna",
      sso: "SSO",
    },
  },
  llm: {
    title: "Preferensi LLM",
    description:
      "Ini adalah kredensial dan pengaturan untuk penyedia obrolan & embedding LLM pilihan Anda. Penting bahwa kunci ini terkini dan benar, atau AnythingLLM tidak akan berfungsi dengan baik.",
    provider: "Penyedia LLM",
    providers: {
      azure_openai: {
        azure_service_endpoint: "Azure Service Endpoint",
        api_key: "Kunci API",
        chat_deployment_name: "Nama Deployment Obrolan",
        chat_model_token_limit: "Batas Token Model Obrolan",
        model_type: "Tipe Model",
        model_type_tooltip:
          'Jika deployment Anda menggunakan model reasoning (o1, o1-mini, o3-mini, dll.), atur ini ke "Reasoning". Jika tidak, permintaan obrolan Anda mungkin gagal.',
        default: "Default",
        reasoning: "Reasoning",
        agent_api: "API Agen",
        agent_api_tooltip:
          "API yang digunakan untuk panggilan agen. Tetap gunakan Chat Completions kecuali deployment Anda memerlukan Responses API (mis. GPT-6 dengan tools). Tidak semua model atau region mendukung Responses API.",
        chat_completions: "Chat Completions",
        responses: "Responses API",
      },
    },
  },
  "model-router": {
    title: "Router Model",
    description:
      "Router model memungkinkan Anda mendefinisikan aturan untuk secara otomatis merutekan pesan obrolan ke penyedia dan model LLM yang berbeda berdasarkan kondisi.",
    table: {
      name: "Nama",
      fallback: "Fallback",
      rules: "Aturan",
      workspaces: "Ruang Kerja",
    },
    "no-routers": "Belum ada router model",
    "empty-description":
      "Belum ada router model yang dikonfigurasi. Buat satu untuk memulai.",
    "new-router-button": "Router Baru",
    "delete-confirm":
      'Apakah Anda yakin ingin menghapus router "{{name}}"?\nIni akan menghapus semua aturannya dan melepaskan ruang kerja yang menggunakannya.\n\nTindakan ini tidak dapat dibatalkan.',
    "toast-deleted": "Router dihapus",
    "toast-delete-failed": "Gagal menghapus router: {{error}}",
    "new-router": {
      title: "Buat Router Model Baru",
      name: "Nama",
      "name-placeholder": "mis. Cost Optimizer",
      description: "Deskripsi",
      "description-placeholder": "Deskripsi opsional",
      "fallback-label": "Penyedia & Model Utama",
      "fallback-description":
        "Digunakan saat tidak ada aturan routing yang cocok. Juga digunakan untuk mengevaluasi aturan yang diklasifikasikan LLM.",
      "cooldown-label": "Cache Cooldown (detik)",
      "cooldown-help":
        "Berapa lama keputusan routing di-cache sebelum mengevaluasi ulang aturan. Atur ke 0 untuk menonaktifkan caching.",
      "name-required": "Nama diperlukan.",
      "fallback-required": "Penyedia dan model utama diperlukan.",
      cancel: "Batal",
      create: "Buat Router",
    },
    "edit-router": {
      "back-to-routers": "Kembali ke Router Model",
      title: "Edit Router: {{name}}",
      save: "Simpan Perubahan",
      "toast-update-failed": "Gagal memperbarui router",
    },
    rules: {
      title: "Aturan Routing",
      "title-with-name": "Aturan Router: {{name}}",
      description:
        "Tentukan aturan yang menentukan kapan dan bagaimana pesan obrolan dikirim ke penyedia dan model tertentu.",
      "add-rule": "Tambah Aturan",
      "delete-confirm": 'Hapus aturan "{{title}}"?',
      "toast-delete-failed": "Gagal menghapus aturan",
      "toast-reorder-failed": "Gagal mengurutkan ulang aturan",
      "no-rules": "Belum ada aturan",
      "empty-description":
        "Tambahkan aturan untuk mulai merutekan pesan obrolan ke penyedia dan model tertentu.",
      "new-rule-button": "Aturan Baru",
      "calculated-section-label":
        "Aturan kalkulasi — dievaluasi terlebih dahulu, dalam urutan prioritas",
      "llm-section-label":
        "Aturan LLM — dievaluasi sebagai batch jika tidak ada aturan kalkulasi yang cocok",
      "llm-rule-body":
        'Cocokkan <desc>"{{description}}"</desc> lalu rute ke <route>{{route}}</route>',
      "calculated-no-conditions":
        "Tanpa kondisi — rute ke <route>{{route}}</route>",
      "calculated-single-condition":
        'Jika <prop>{{property}}</prop> {{comparator}} <val>"{{value}}"</val> lalu rute ke <route>{{route}}</route>',
      "calculated-multi-condition":
        "Jika {{quantifier}} dari <cond>{{conditions}}</cond> lalu rute ke <route>{{route}}</route>",
      "comparator-contains": "mengandung",
      "comparator-matches": "cocok",
      "comparator-between": "antara",
      "badge-llm": "LLM",
      "badge-calculated": "Kalkulasi",
      "aria-drag-to-reorder": "Seret untuk mengurutkan ulang",
      "aria-edit-rule": "Edit aturan",
      "aria-delete-rule": "Hapus aturan",
      "quantifier-any": "ANY",
      "quantifier-all": "ALL",
    },
    "rule-form": {
      "title-label": "Judul",
      "rule-type": "Tipe Aturan",
      "property-label": "Properti",
      "property-select": "Pilih",
      "comparator-label": "Pembanding",
      "comparator-select": "Pilih",
      "value-label": "Nilai",
      "add-condition": "Tambah kondisi",
      "remove-condition": "Hapus kondisi",
      "conditions-incomplete":
        "Kondisi {{index}} tidak lengkap — isi properti, pembanding, dan nilai.",
      "match-description-label": "Deskripsi Kecocokan",
      "match-description-placeholder":
        "mis. Pengguna bertanya tentang topik hukum, kontrak, atau kepatuhan",
      "match-description-help":
        "Jelaskan situasi saat Anda ingin aturan ini cocok. Ini dievaluasi oleh LLM Anda untuk menentukan apakah harus digunakan.",
      "route-to-label": "Rute ke Penyedia & Model",
      "route-to-description":
        "Saat aturan ini cocok, gunakan penyedia/model ini",
      cancel: "Batal",
      saving: "Menyimpan...",
      "update-rule": "Perbarui Aturan",
      "create-rule": "Buat Aturan",
      "title-required": "Judul diperlukan",
      "toast-save-failed": "Gagal menyimpan aturan",
      "type-calculated-label": "Kalkulasi",
      "type-calculated-description":
        "Cocokkan berdasarkan properti pesan seperti konten, jumlah token, atau waktu.",
      "type-llm-label": "Klasifikasi LLM",
      "type-llm-description":
        "Gunakan LLM untuk mengklasifikasikan pesan berdasarkan deskripsi yang Anda berikan.",
      "prop-prompt-content": "Konten Prompt",
      "prop-token-count": "Jumlah Token Percakapan",
      "prop-message-count": "Jumlah Pesan Percakapan",
      "prop-current-hour": "Jam Saat Ini (0-23)",
      "prop-has-image": "Memiliki Lampiran Gambar",
      "cmp-contains": "mengandung",
      "cmp-matches-regex": "cocok (regex)",
      "cmp-equals": "sama dengan",
      "cmp-not-equals": "tidak sama dengan",
      "cmp-greater-than": "lebih besar dari",
      "cmp-greater-than-or-equal": "lebih besar dari atau sama dengan",
      "cmp-less-than": "kurang dari",
      "cmp-less-than-or-equal": "kurang dari atau sama dengan",
      "cmp-between": "antara (inklusif)",
      "placeholder-between-hour": "mis. 9,17 (9 pagi hingga 5 sore)",
      "placeholder-between-numeric": "mis. 10,50",
      "placeholder-hour": "mis. 18 (0-23)",
      "placeholder-message-count": "mis. 10",
      "placeholder-numeric": "mis. 4000",
      "placeholder-contains": "mis. kode, python, rust",
      "placeholder-matches": "mis. /\\bpython\\b/i",
      "placeholder-default": "mis. kode",
      "help-contains":
        "Daftar yang dipisahkan koma — cocok jika prompt mengandung salah satu nilai (tidak sensitif huruf besar/kecil).",
      "help-matches":
        "Pola regex. Gunakan /pola/bendera untuk sensitivitas huruf (bawaan tidak sensitif huruf).",
      "bool-true": "True",
      "bool-false": "False",
    },
    "provider-picker": {
      "select-provider": "Pilih penyedia",
      "setup-required": "(diperlukan pengaturan)",
      "loading-models": "Memuat model...",
      "select-model": "Pilih model",
      "enter-model": "Masukkan nama model",
      "select-provider-first": "Pilih penyedia terlebih dahulu",
      "configure-to-continue": "Konfigurasikan {{name}} untuk melanjutkan",
      "configure-provider": "Konfigurasikan {{name}}",
      "setup-credentials":
        "Masukkan kredensial yang diperlukan untuk menggunakan {{name}} sebagai target routing.",
      cancel: "Batal",
      "save-settings": "Simpan pengaturan",
      "toast-save-failed": "Gagal menyimpan pengaturan: {{error}}",
    },
    "router-selection": {
      "loading-routers": "Memuat router kustom...",
      "no-routers-prefix-settings":
        "Belum ada router model yang dikonfigurasi.",
      "no-routers-prefix-workspace":
        "Tidak ada router model yang dikonfigurasi.",
      "no-routers-link": "Buat satu di pengaturan Router Model",
      "model-router-label": "Router Model",
      "select-router": "Pilih router",
      "select-description":
        "Pilih router mana yang akan digunakan untuk ruang kerja ini.",
      "no-routers-chat":
        "Tidak ada router yang dikonfigurasi. Buat satu di Pengaturan > Penyedia AI > Router Model.",
      "rule-count": "({{count}} aturan)",
    },
    metrics: {
      "model-router-default": "Router Model",
    },
    chat: {
      "select-router-error": "Pilih router",
      "invalid-model": "Pemilihan model tidak valid",
      "routed-to": "Dirutekan ke <route>{{model}}</route>",
      "routed-to-rule":
        "Dirutekan ke <route>{{model}}</route> melalui <rule>{{ruleTitle}}</rule>",
    },
  },
  transcription: {
    title: "Preferensi Model Transkripsi",
    description:
      "Ini adalah kredensial dan pengaturan untuk penyedia model transkripsi pilihan Anda. Penting bahwa kunci ini terkini dan benar, atau berkas media dan audio tidak akan ditranskripsikan.",
    provider: "Penyedia Transkripsi",
    "warn-start":
      "Menggunakan model whisper lokal pada mesin dengan RAM atau CPU terbatas dapat membuat AnythingLLM terhenti saat memproses berkas media.",
    "warn-recommend":
      "Kami merekomendasikan setidaknya 2GB RAM dan mengunggah berkas <10Mb.",
    "warn-end":
      "Model bawaan akan diunduh secara otomatis pada penggunaan pertama.",
  },
  embedding: {
    title: "Preferensi Embedding",
    "desc-start":
      "Saat menggunakan LLM yang tidak secara bawaan mendukung mesin embedding - Anda mungkin perlu menentukan kredensial tambahan untuk embedding teks.",
    "desc-end":
      "Embedding adalah proses mengubah teks menjadi vektor. Kredensial ini diperlukan untuk mengubah berkas dan prompt Anda menjadi format yang dapat diproses oleh AnythingLLM.",
    provider: {
      title: "Penyedia Embedding",
    },
  },
  text: {
    title: "Preferensi Pemisahan Teks & Chunking",
    "desc-start":
      "Terkadang, Anda mungkin ingin mengubah cara bawaan dokumen baru dipisah dan di-chunk sebelum dimasukkan ke basis data vektor Anda.",
    "desc-end":
      "Anda hanya boleh mengubah pengaturan ini jika Anda memahami cara kerja pemisahan teks dan efek sampingnya.",
    size: {
      title: "Ukuran Chunk Teks",
      description:
        "Ini adalah panjang maksimum karakter yang dapat ada dalam satu vektor.",
      recommend: "Panjang maksimum model embed adalah",
    },
    overlap: {
      title: "Overlap Chunk Teks",
      description:
        "Ini adalah overlap maksimum karakter yang terjadi selama chunking antara dua chunk teks yang berdekatan.",
    },
  },
  vector: {
    title: "Basis Data Vektor",
    description:
      "Ini adalah kredensial dan pengaturan untuk bagaimana instance AnythingLLM Anda akan berfungsi. Penting bahwa kunci ini terkini dan benar.",
    provider: {
      title: "Penyedia Basis Data Vektor",
      description: "Tidak ada konfigurasi yang diperlukan untuk LanceDB.",
    },
  },
  embeddable: {
    title: "Widget Obrolan yang Dapat Disematkan",
    description:
      "Widget obrolan yang dapat disematkan adalah antarmuka obrolan publik yang terikat pada satu ruang kerja. Ini memungkinkan Anda membangun ruang kerja yang kemudian dapat Anda publikasikan ke dunia.",
    create: "Buat embed",
    table: {
      workspace: "Ruang Kerja",
      chats: "Obrolan Terkirim",
      active: "Domain Aktif",
      created: "Dibuat",
    },
  },
  "embed-chats": {
    title: "Riwayat Obrolan Embed",
    export: "Ekspor",
    description:
      "Ini adalah semua obrolan dan pesan yang direkam dari embed apa pun yang telah Anda publikasikan.",
    table: {
      embed: "Embed",
      sender: "Pengirim",
      message: "Pesan",
      response: "Respons",
      at: "Dikirim Pada",
      feedback: "Umpan balik",
    },
  },
  telegram: {
    title: "Bot Telegram",
    description:
      "Hubungkan instance AnythingLLM Anda ke Telegram sehingga Anda dapat mengobrol dengan ruang kerja Anda dari perangkat apa pun.",
    setup: {
      step1: {
        title: "Langkah 1: Buat bot Telegram Anda",
        description:
          "Buka @BotFather di Telegram, kirim <code>/newbot</code> ke <code>@BotFather</code>, ikuti petunjuknya, dan salin token API.",
        "open-botfather": "Buka BotFather",
        "instruction-1": "1. Buka tautan atau pindai kode QR",
        "instruction-2":
          "2. Kirim <code>/newbot</code> ke <code>@BotFather</code>",
        "instruction-3": "3. Pilih nama dan nama pengguna untuk bot Anda",
        "instruction-4": "4. Salin token API yang Anda terima",
      },
      step2: {
        title: "Langkah 2: Hubungkan bot Anda",
        description:
          "Tempel token API yang Anda terima dari @BotFather untuk menghubungkan bot Anda.",
        "bot-token": "Token Bot",
        connecting: "Menghubungkan...",
        "connect-bot": "Hubungkan Bot",
      },
      security: {
        title: "Pengaturan Keamanan yang Direkomendasikan",
        description:
          "Untuk keamanan tambahan, konfigurasikan pengaturan ini di @BotFather.",
        "disable-groups": "— Cegah penambahan bot ke grup",
        "disable-inline": "— Cegah bot digunakan dalam pencarian inline",
        "obscure-username":
          "Gunakan nama pengguna bot yang tidak mudah ditebak untuk mengurangi kemungkinan ditemukan",
      },
      "toast-enter-token": "Silakan masukkan token bot.",
      "toast-connect-failed": "Gagal menghubungkan bot.",
    },
    connected: {
      status: "Terhubung",
      "status-disconnected":
        "Terputus — token mungkin kedaluwarsa atau tidak valid",
      "placeholder-token": "Tempel token bot baru...",
      reconnect: "Hubungkan Ulang",
      workspace: "Ruang Kerja",
      "bot-link": "Tautan Bot",
      "voice-response": "Respons Suara",
      disconnecting: "Memutuskan...",
      disconnect: "Putuskan",
      "voice-text-only": "Hanya teks",
      "voice-mirror":
        "Mirror (balas dengan suara saat pengguna mengirim suara)",
      "voice-always": "Selalu suara (kirim audio dengan setiap balasan)",
      "toast-disconnect-failed": "Gagal memutuskan bot.",
      "toast-reconnect-failed": "Gagal menghubungkan ulang bot.",
      "toast-voice-failed": "Gagal memperbarui mode suara.",
      "toast-approve-failed": "Gagal menyetujui pengguna.",
      "toast-deny-failed": "Gagal menolak pengguna.",
      "toast-revoke-failed": "Gagal mencabut pengguna.",
    },
    users: {
      "pending-description":
        "Pengguna yang menunggu untuk diverifikasi. Cocokkan kode pairing yang ditampilkan di sini dengan yang ditampilkan di obrolan Telegram mereka.",
      unknown: "Tidak Diketahui",
    },
  },
  security: {
    title: "Keamanan",
    multiuser: {
      title: "Mode Multi-Pengguna",
      description:
        "Atur instance Anda untuk mendukung tim Anda dengan mengaktifkan Mode Multi-Pengguna.",
      enable: {
        "is-enable": "Mode Multi-Pengguna Diaktifkan",
        enable: "Aktifkan Mode Multi-Pengguna",
        description:
          "Secara bawaan, Anda akan menjadi satu-satunya admin. Sebagai admin, Anda perlu membuat akun untuk semua pengguna atau admin baru. Jangan kehilangan kata sandi Anda karena hanya pengguna Admin yang dapat mereset kata sandi.",
        username: "Nama pengguna akun admin",
        password: "Kata sandi akun admin",
      },
    },
    password: {
      title: "Perlindungan Kata Sandi",
      description:
        "Lindungi instance AnythingLLM Anda dengan kata sandi. Jika Anda lupa, tidak ada metode pemulihan, jadi pastikan Anda menyimpan kata sandi ini.",
      "password-label": "Kata Sandi Instance",
    },
  },
  event: {
    title: "Log Peristiwa",
    description:
      "Lihat semua tindakan dan peristiwa yang terjadi di instance ini untuk pemantauan.",
    clear: "Bersihkan Log Peristiwa",
    table: {
      type: "Tipe Peristiwa",
      user: "Pengguna",
      occurred: "Terjadi Pada",
    },
  },
  privacy: {
    title: "Privasi & Penanganan Data",
    description:
      "Ini adalah konfigurasi Anda tentang bagaimana penyedia pihak ketiga yang terhubung dan AnythingLLM menangani data Anda.",
    anonymous: "Telemetri Anonim Diaktifkan",
  },
  connectors: {
    "search-placeholder": "Cari konektor data",
    "no-connectors": "Tidak ada konektor data ditemukan.",
    obsidian: {
      vault_location: "Lokasi Vault",
      vault_description:
        "Pilih folder vault Obsidian Anda untuk mengimpor semua catatan dan koneksinya.",
      selected_files: "Ditemukan {{count}} berkas markdown",
      importing: "Mengimpor vault...",
      import_vault: "Impor Vault",
      processing_time:
        "Ini mungkin memakan waktu tergantung pada ukuran vault Anda.",
      vault_warning:
        "Untuk menghindari konflik, pastikan vault Obsidian Anda tidak sedang terbuka.",
    },
    github: {
      name: "GitHub Repo",
      description:
        "Impor seluruh repositori GitHub publik atau privat dalam satu klik.",
      URL: "URL GitHub Repo",
      URL_explained: "URL repositori GitHub yang ingin Anda kumpulkan.",
      token: "GitHub Access Token",
      optional: "opsional",
      token_explained: "Access Token untuk mencegah pembatasan laju.",
      token_explained_start: "Tanpa ",
      token_explained_link1: "Personal Access Token",
      token_explained_middle:
        ", API GitHub dapat membatasi jumlah berkas yang dapat dikumpulkan karena pembatasan laju. Anda dapat ",
      token_explained_link2: "membuat Access Token sementara",
      token_explained_end: " untuk menghindari masalah ini.",
      ignores: "Pengabaian Berkas",
      git_ignore:
        "Daftar dalam format .gitignore untuk mengabaikan berkas tertentu selama pengumpulan. Tekan enter setelah setiap entri yang ingin Anda simpan.",
      task_explained:
        "Setelah selesai, semua berkas akan tersedia untuk embedding ke ruang kerja di pemilih dokumen.",
      branch: "Cabang yang ingin Anda kumpulkan berkasnya.",
      branch_loading: "-- memuat cabang yang tersedia --",
      branch_explained: "Cabang yang ingin Anda kumpulkan berkasnya.",
      token_information:
        "Tanpa mengisi <b>GitHub Access Token</b>, konektor data ini hanya dapat mengumpulkan berkas <b>tingkat atas</b> dari repo karena pembatasan laju API publik GitHub.",
      token_personal:
        "Dapatkan Personal Access Token gratis dengan akun GitHub di sini.",
    },
    gitlab: {
      name: "GitLab Repo",
      description:
        "Impor seluruh repositori GitLab publik atau privat dalam satu klik.",
      URL: "URL GitLab Repo",
      URL_explained: "URL repositori GitLab yang ingin Anda kumpulkan.",
      token: "GitLab Access Token",
      optional: "opsional",
      token_description:
        "Pilih entitas tambahan untuk diambil dari GitLab API.",
      token_explained_start: "Tanpa ",
      token_explained_link1: "Personal Access Token",
      token_explained_middle:
        ", API GitLab dapat membatasi jumlah berkas yang dapat dikumpulkan karena pembatasan laju. Anda dapat ",
      token_explained_link2: "membuat Access Token sementara",
      token_explained_end: " untuk menghindari masalah ini.",
      fetch_issues: "Ambil Issues sebagai Dokumen",
      ignores: "Pengabaian Berkas",
      git_ignore:
        "Daftar dalam format .gitignore untuk mengabaikan berkas tertentu selama pengumpulan. Tekan enter setelah setiap entri yang ingin Anda simpan.",
      task_explained:
        "Setelah selesai, semua berkas akan tersedia untuk embedding ke ruang kerja di pemilih dokumen.",
      branch: "Cabang yang ingin Anda kumpulkan berkasnya",
      branch_loading: "-- memuat cabang yang tersedia --",
      branch_explained: "Cabang yang ingin Anda kumpulkan berkasnya.",
      token_information:
        "Tanpa mengisi <b>GitLab Access Token</b>, konektor data ini hanya dapat mengumpulkan berkas <b>tingkat atas</b> dari repo karena pembatasan laju API publik GitLab.",
      token_personal:
        "Dapatkan Personal Access Token gratis dengan akun GitLab di sini.",
    },
    youtube: {
      name: "Transkrip YouTube",
      description: "Impor transkripsi seluruh video YouTube dari tautan.",
      URL: "URL Video YouTube",
      URL_explained_start:
        "Masukkan URL video YouTube apa pun untuk mengambil transkripnya. Video harus memiliki ",
      URL_explained_link: "closed captions",
      URL_explained_end: " yang tersedia.",
      task_explained:
        "Setelah selesai, transkrip akan tersedia untuk embedding ke ruang kerja di pemilih dokumen.",
    },
    "website-depth": {
      name: "Bulk Link Scraper",
      description:
        "Scrape situs web dan sub-tautannya hingga kedalaman tertentu.",
      URL: "URL Situs Web",
      URL_explained: "URL situs web yang ingin Anda scrape.",
      depth: "Kedalaman Crawl",
      depth_explained:
        "Ini adalah jumlah tautan anak yang harus diikuti worker dari URL asal.",
      max_pages: "Halaman Maksimal",
      max_pages_explained: "Jumlah maksimum tautan untuk di-scrape.",
      task_explained:
        "Setelah selesai, semua konten yang di-scrape akan tersedia untuk embedding ke ruang kerja di pemilih dokumen.",
    },
    confluence: {
      name: "Confluence",
      description: "Impor seluruh halaman Confluence dalam satu klik.",
      deployment_type: "Tipe deployment Confluence",
      deployment_type_explained:
        "Tentukan apakah instance Confluence Anda dihosting di Atlassian cloud atau self-hosted.",
      base_url: "URL dasar Confluence",
      base_url_explained: "Ini adalah URL dasar dari ruang Confluence Anda.",
      space_key: "Kunci ruang Confluence",
      space_key_explained:
        "Ini adalah kunci ruang dari instance Confluence Anda yang akan digunakan. Biasanya dimulai dengan ~",
      username: "Nama Pengguna Confluence",
      username_explained: "Nama pengguna Confluence Anda",
      auth_type: "Tipe Auth Confluence",
      auth_type_explained:
        "Pilih tipe autentikasi yang ingin Anda gunakan untuk mengakses halaman Confluence Anda.",
      auth_type_username: "Nama Pengguna dan Access Token",
      auth_type_personal: "Personal Access Token",
      token: "Confluence Access Token",
      token_explained_start:
        "Anda perlu memberikan access token untuk autentikasi. Anda dapat membuat access token",
      token_explained_link: "di sini",
      token_desc: "Access token untuk autentikasi",
      pat_token: "Confluence Personal Access Token",
      pat_token_explained: "Personal access token Confluence Anda.",
      bypass_ssl: "Abaikan Validasi Sertifikat SSL",
      bypass_ssl_explained:
        "Aktifkan opsi ini untuk mengabaikan validasi sertifikat SSL untuk instance Confluence self-hosted dengan sertifikat self-signed",
      task_explained:
        "Setelah selesai, konten halaman akan tersedia untuk embedding ke ruang kerja di pemilih dokumen.",
    },
    manage: {
      documents: "Dokumen",
      "data-connectors": "Konektor Data",
    },
    directory: {
      "my-documents": "Dokumen Saya",
      "new-folder": "Folder Baru",
      "total-documents_one": "{{count}} dokumen",
      "total-documents_other": "{{count}} dokumen",
      "search-document": "Cari dokumen",
      "no-documents": "Tidak Ada Dokumen",
      "move-workspace": "Pindahkan ke Ruang Kerja",
      "delete-confirmation":
        "Apakah Anda yakin ingin menghapus berkas dan folder ini?\nIni akan menghapus berkas dari sistem dan menghapusnya dari ruang kerja yang ada secara otomatis.\nTindakan ini tidak dapat dibatalkan.",
      "removing-message":
        "Menghapus {{count}} dokumen dan {{folderCount}} folder. Harap tunggu.",
      "move-success": "Berhasil memindahkan {{count}} dokumen.",
      no_docs: "Tidak Ada Dokumen",
      select_all: "Pilih Semua",
      deselect_all: "Batal Pilih Semua",
      remove_selected: "Hapus yang Dipilih",
      save_embed: "Simpan dan Embed",
      "search-results_one": "{{count}} hasil",
      "search-results_other": "{{count}} hasil",
      "in-workspace": "Di area kerja",
      "upload-files": "Unggah berkas",
      "add-link": "Tambahkan tautan",
      "selected-count_one": "{{count}} telah dipilih",
      "selected-count_other": "{{count}} telah dipilih",
      "move-to-folder": "Pindahkan ke folder",
      "ready-to-embed_one": "{{count}} sudah siap untuk dimasukkan.",
      "ready-to-embed_other":
        "File-file {{count}} sudah siap untuk dimasukkan.",
      "add-to-queue": "Tambahkan ke antrian",
      staged: "Siap untuk dipasang",
      pinned: "Ditandai",
      watching: "Menonton",
      pin: "Simpan ke area kerja",
      unpin: "Lepas dari area kerja",
      watch: "Perhatikan perubahan",
      unwatch: "Berhentilah mencari perubahan",
      "remove-from-workspace": "Lepaskan dari area kerja",
    },
    upload: {
      "processor-offline": "Pemroses Dokumen Tidak Tersedia",
      "processor-offline-desc":
        "Kami tidak dapat mengunggah berkas Anda saat ini karena pemroses dokumen sedang offline. Silakan coba lagi nanti.",
      "click-upload": "Klik untuk mengunggah atau seret dan lepas",
      "file-types":
        "mendukung berkas teks, csv, spreadsheet, berkas audio, dan lainnya!",
      "or-submit-link": "atau kirim tautan",
      "placeholder-link": "https://example.com",
      fetching: "Mengambil...",
      "fetch-website": "Ambil situs web",
      "privacy-notice":
        "Berkas ini akan diunggah ke pemroses dokumen yang berjalan di instance AnythingLLM ini. Berkas ini tidak dikirim atau dibagikan dengan pihak ketiga.",
    },
    pinning: {
      what_pinning: "Apa itu pinning dokumen?",
      pin_explained_block1:
        "Saat Anda <b>pin</b> dokumen di AnythingLLM, kami akan menyuntikkan seluruh konten dokumen ke dalam jendela prompt Anda agar LLM Anda dapat memahaminya sepenuhnya.",
      pin_explained_block2:
        "Ini bekerja paling baik dengan <b>model konteks besar</b> atau berkas kecil yang penting untuk basis pengetahuannya.",
      pin_explained_block3:
        "Jika Anda tidak mendapatkan jawaban yang Anda inginkan dari AnythingLLM secara bawaan, maka pinning adalah cara yang bagus untuk mendapatkan jawaban berkualitas lebih tinggi dalam satu klik.",
      accept: "Oke, mengerti",
    },
    watching: {
      what_watching: "Apa fungsi memantau dokumen?",
      watch_explained_block1:
        "Saat Anda <b>memantau</b> dokumen di AnythingLLM, kami akan <i>secara otomatis</i> menyinkronkan konten dokumen Anda dari sumber aslinya secara berkala. Ini akan secara otomatis memperbarui konten di setiap ruang kerja tempat berkas ini dikelola.",
      watch_explained_block2:
        "Fitur ini saat ini mendukung konten berbasis online dan tidak akan tersedia untuk dokumen yang diunggah secara manual.",
      watch_explained_block3_start:
        "Anda dapat mengelola dokumen apa yang dipantau dari tampilan admin ",
      watch_explained_block3_link: "Manajer Berkas",
      watch_explained_block3_end: ".",
      accept: "Oke, mengerti",
    },
    gitea: {
      name: "Repositori Gitea",
      description:
        "Impor seluruh repositori publik atau pribadi dari setiap instance Gitea hanya dengan satu klik.",
      URL: "URL Repositori Gitea",
      URL_explained:
        "URL repositori yang ingin Anda kumpulkan di instance Gitea Anda – instance yang dihosting sendiri didukung.",
      token: "Token Akses Gitea",
      optional: "opsional",
      token_explained:
        "Token akses diperlukan untuk mengumpulkan repositori pribadi atau repositori pada instance yang memerlukan otentikasi.",
      token_explained_start: "Tanpa",
      token_explained_link1: "Token Akses",
      token_explained_end:
        "Hanya repositori yang dapat diakses secara publik oleh instansi Gitea Anda yang dapat dikumpulkan.",
      ignores: "Berkas Diabaikan",
      git_ignore:
        'Buat daftar dalam format `.gitignore` untuk mengabaikan file-file tertentu selama proses pengumpulan. Tekan tombol "Enter" setelah setiap entri yang ingin Anda simpan.',
      task_explained:
        "Setelah selesai, semua file akan tersedia untuk dimasukkan ke dalam ruang kerja melalui fitur pemilihan dokumen.",
      branch: "Cabang tempat Anda ingin mengambil file.",
      branch_loading: "— cabang yang tersedia sedang dimuat —",
      branch_explained: "Cabang tempat Anda ingin mengambil file.",
      token_information:
        "Tanpa mengisi <b>Token Akses Gitea</b>, konektor data ini hanya akan dapat mengumpulkan file dari repositori yang bersifat <b>dapat dibaca secara publik</b> pada instansi Gitea Anda.",
    },
  },
  chat_window: {
    preset_compact_description:
      "Ringkas obrolan ini untuk mengosongkan jendela konteksnya",
    compaction: {
      compact_chat: "Ringkas obrolan untuk menghemat ruang",
      summarized: "Obrolan diringkas",
      tokens: "~{{tokens}} token",
      summarizing: "Meringkas obrolan...",
      summarizing_step: "Meringkas obrolan ({{step}} dari {{steps}})...",
      title: "Ringkasan obrolan",
      description:
        "Pesan-pesan di atas titik ini masih ditampilkan, tetapi model diberikan ringkasan ini sebagai gantinya.",
      chats_summarized: "Pesan yang diringkas",
      tokens_saved: "Token yang dihemat",
      before: "Sebelum",
      after: "Setelah",
      stopped: "Peringkasan dihentikan. Obrolan Anda tidak diubah.",
      failed: "Obrolan tidak dapat diringkas.",
    },
    loading_chat_history: "Memuat riwayat obrolan...",
    loading_chat_recalling: "Memanggil kembali percakapan kita...",
    loading_chat_remembering: "Mengingat apa yang kita bicarakan...",
    attachments_processing: "Lampiran sedang diproses. Harap tunggu...",
    send_message: "Kirim pesan",
    attach_file: "Lampirkan berkas ke obrolan ini",
    text_size: "Ubah ukuran teks.",
    export: "Ekspor obrolan sebagai...",
    exporting: "Mengekspor...",
    microphone: "Ucapkan prompt Anda.",
    stt_unsupported: "Akses mikrofon tidak didukung di browser ini.",
    stt_mic_denied:
      "Tidak dapat mengakses mikrofon. Silakan berikan izin dan coba lagi.",
    stt_transcription_failed: "Transkripsi gagal: {{error}}",
    send: "Kirim pesan prompt ke ruang kerja",
    tts_speak_message: "TTS Bacakan pesan",
    copy: "Salin",
    regenerate: "Regenerasi",
    regenerate_response: "Regenerasi respons",
    good_response: "Respons bagus",
    more_actions: "Tindakan lainnya",
    sources: "Sumber",
    source_count_one: "{{count}} referensi",
    source_count_other: "{{count}} referensi",
    document: "Dokumen",
    similarity_match: "cocok",
    fork: "Fork",
    delete: "Hapus",
    cancel: "Batal",
    submit: "Kirim",
    edit_prompt: "Edit prompt",
    edit_response: "Edit respons",
    edit_info_user:
      '"Kirim" meregenerasi respons AI. "Simpan" hanya memperbarui pesan Anda.',
    edit_info_assistant:
      "Perubahan Anda akan disimpan langsung ke respons ini.",
    see_less: "Lihat Lebih Sedikit",
    see_more: "Lihat Lebih Banyak",
    preset_reset_description:
      "Bersihkan riwayat obrolan Anda dan mulai obrolan baru",
    add_new_preset: " Tambah Preset Baru",
    add_new: "Tambah baru",
    edit: "Edit",
    publish: "Publikasikan",
    stop_generating: "Hentikan menghasilkan respons",
    command: "Perintah",
    your_command: "perintah-anda",
    placeholder_prompt:
      "Ini adalah konten yang akan disuntikkan di depan prompt Anda.",
    description: "Deskripsi",
    placeholder_description: "Merespons dengan puisi tentang LLM.",
    save: "Simpan",
    small: "Kecil",
    normal: "Normal",
    large: "Besar",
    tools: "Alat",
    text_size_label: "Ukuran Teks",
    select_model: "Pilih Model",
    slash_commands: "Slash Commands",
    agent_skills: "Keterampilan Agen",
    manage_agent_skills: "Kelola Keterampilan Agen",
    app_integrations: "Integrasi Aplikasi",
    custom_skills: "Keterampilan Kustom",
    agent_flows: "Alur Agen",
    sub_skills: "Sub-keterampilan",
    no_tools_found: "Tidak ada alat yang cocok ditemukan",
    loading_mcp_servers: "Memuat server MCP...",
    start_agent_session: "Mulai Sesi Agen",
    agent_skills_disabled_in_session:
      "Tidak dapat mengubah keterampilan selama sesi agen aktif. Gunakan /exit untuk mengakhiri sesi terlebih dahulu.",
    use_agent_session_to_use_tools:
      "Anda dapat menggunakan alat dalam obrolan dengan memulai sesi agen dengan '@agent' di awal prompt Anda.",
    workspace_llm_manager: {
      search: "Cari",
      loading_workspace_settings: "Memuat pengaturan ruang kerja...",
      available_models: "Model Tersedia untuk {{provider}}",
      available_models_description:
        "Pilih model untuk digunakan pada ruang kerja ini.",
      save: "Gunakan model ini",
      saving: "Mengatur model sebagai bawaan ruang kerja...",
      missing_credentials: "Penyedia ini tidak memiliki kredensial!",
      missing_credentials_description: "Atur sekarang",
    },
    agent_invocation: {
      model_wants_to_call: "Model ingin memanggil",
      approve: "Setujui",
      reject: "Tolak",
      always_allow: "Selalu izinkan {{skillName}}",
      tool_call_was_approved: "Panggilan alat disetujui",
      tool_call_was_rejected: "Panggilan alat ditolak",
      clarifying_skip: "Biarkan agen memutuskan",
      clarifying_submit: "Kirim",
      clarifying_skipped: "Anda membiarkan agen memutuskan.",
      clarifying_timeout: "Tidak ada respons yang dikirim tepat waktu.",
      clarifying_pagination: "{{current}} dari {{total}}",
      clarifying_prev_aria: "Pertanyaan sebelumnya",
      clarifying_next_aria: "Pertanyaan berikutnya",
      clarifying_close_aria: "Tutup dan lewati",
      clarifying_other: "Lainnya",
      clarifying_other_placeholder: "Ketik jawaban Anda",
      batch_progress: "{{answered}} dari {{total}} terjawab",
      batch_skip_this: "Lewati",
      batch_submit_all: "Kirim semua",
      batch_next: "Berikutnya",
      answer_skipped: "[pengguna melewatkan]",
      email: {
        send_title: "Kirim email",
        reply_title: "Kirim balasan",
        draft_title: "Buat draf",
        draft_reply_title: "Buat draf balasan",
        update_draft_title: "Perbarui draf",
        send_draft_title: "Kirim draf",
        via_provider: "melalui {{provider}}",
        to: "Kepada:",
        subject: "Subjek:",
        add_recipient: "Tambah penerima",
        remove_recipient: "Hapus {{email}}",
        edit: "Edit",
        done: "Selesai",
        deny: "Tolak",
        sent_to: "Kepada {{recipients}}",
        sent: "Terkirim",
        saved_to: "Draf disimpan · Kepada {{recipients}}",
        saved: "Draf disimpan",
        attachment_one: "{{count}} lampiran",
        attachment_other: "{{count}} lampiran",
        not_sent_denied: "Tidak terkirim · agen diminta berhenti",
        not_sent_timeout: "Tidak terkirim · tidak ada respons tepat waktu",
        not_saved_denied: "Tidak disimpan · agen diminta berhenti",
        not_saved_timeout: "Tidak disimpan · tidak ada respons tepat waktu",
        show_preview: "Tampilkan email",
        hide_preview: "Sembunyikan email",
      },
    },
    memories: {
      title: "Memori",
      empty: "Belum ada memori. Minta agen untuk mengingat sesuatu, atau",
      empty_cta: "buat memori baru",
      tab_workspace: "Ruang Kerja",
      tab_global: "Global",
      auto_extraction: {
        label: "Memori Otomatis",
        description:
          "Biarkan asisten Anda secara otomatis membuat memori di latar belakang",
      },
      menu: {
        edit: "Edit",
        delete: "Hapus",
        move_to_global: "Pindahkan ke Global",
        move_to_workspace: "Pindahkan ke Ruang Kerja",
      },
      modal: {
        create_title: "Buat Memori",
        edit_title: "Edit Memori",
        create_description:
          'Memori harus berupa pernyataan tunggal yang ringkas. mis. "Pengguna lebih suka Python daripada JavaScript"',
        edit_description: "Perbarui konten memori ini.",
        label: "Memori",
        placeholder:
          "mis. Nama pengguna adalah Joe, Pengguna bekerja pada AnythingLLM, dll.",
        create: "Buat",
        save: "Simpan",
        cancel: "Batal",
      },
    },
    preset_img_description: "Hasilkan gambar berdasarkan teks yang diberikan.",
    generating_response: "Menghasilkan respons",
    response_failed: "Tidak dapat membalas pesan tersebut.",
    response_failed_reason: "Alasan: {{reason}}",
    thought_in_progress: "Model sedang berpikir...",
    thoughts: "Pemikiran",
    leave_generating: {
      title: "Berhenti menghasilkan respons?",
      description:
        "Anda akan segera keluar dari obrolan ini, hal ini akan menghentikan model untuk menghasilkan respons dan tidak dapat dipulihkan.",
      cancel: "Batalkan",
      confirm: "Lanjutkan",
    },
    context_window: {
      title: "Jendela konteks",
      usage: "{{used}} / {{window}} token",
      estimates: "Jumlah token hanyalah perkiraan.",
      parts: {
        system: "System Prompt",
        tools: "Definisi alat",
        chat: "Pesan obrolan",
        files: "File dan dokumen",
        other: "Lainnya (hasil alat dan pencarian, memori)",
      },
      attached_files: "File terlampir ({{count}})",
      tokens: "{{tokens}} token",
      no_files: "Tidak ada file terlampir",
    },
  },
  profile_settings: {
    edit_account: "Edit Akun",
    profile_picture: "Foto Profil",
    remove_profile_picture: "Hapus Foto Profil",
    username: "Nama Pengguna",
    new_password: "Kata Sandi Baru",
    password_description: "Kata sandi harus minimal 8 karakter",
    cancel: "Batal",
    update_account: "Perbarui Akun",
    theme: "Preferensi Tema",
    language: "Bahasa pilihan",
    failed_upload: "Gagal mengunggah foto profil: {{error}}",
    upload_success: "Foto profil berhasil diunggah.",
    failed_remove: "Gagal menghapus foto profil: {{error}}",
    profile_updated: "Profil diperbarui.",
    failed_update_user: "Gagal memperbarui pengguna: {{error}}",
    account: "Akun",
    support: "Dukungan",
    signout: "Keluar",
  },
  "keyboard-shortcuts": {
    title: "Pintasan Keyboard",
    shortcuts: {
      settings: "Buka Pengaturan",
      workspaceSettings: "Buka Pengaturan Ruang Kerja Saat Ini",
      home: "Buka Beranda",
      workspaces: "Kelola Ruang Kerja",
      apiKeys: "Pengaturan Kunci API",
      llmPreferences: "Preferensi LLM",
      chatSettings: "Pengaturan Obrolan",
      help: "Tampilkan bantuan pintasan keyboard",
      showLLMSelector: "Tampilkan Pemilih LLM Ruang Kerja",
    },
  },
  community_hub: {
    publish: {
      system_prompt: {
        success_title: "Berhasil!",
        success_description:
          "System Prompt Anda telah dipublikasikan ke Community Hub!",
        success_thank_you: "Terima kasih telah berbagi ke Komunitas!",
        view_on_hub: "Lihat di Community Hub",
        modal_title: "Publikasikan System Prompt",
        name_label: "Nama",
        name_description: "Ini adalah nama tampilan system prompt Anda.",
        name_placeholder: "System Prompt Saya",
        description_label: "Deskripsi",
        description_description:
          "Ini adalah deskripsi system prompt Anda. Gunakan ini untuk menjelaskan tujuan system prompt Anda.",
        tags_label: "Tag",
        tags_description:
          "Tag digunakan untuk melabeli system prompt Anda agar lebih mudah dicari. Anda dapat menambahkan beberapa tag. Maks 5 tag. Maks 20 karakter per tag.",
        tags_placeholder: "Ketik dan tekan Enter untuk menambahkan tag",
        visibility_label: "Visibilitas",
        public_description:
          "System prompt publik dapat dilihat oleh semua orang.",
        private_description:
          "System prompt privat hanya dapat dilihat oleh Anda.",
        publish_button: "Publikasikan ke Community Hub",
        submitting: "Mempublikasikan...",
        prompt_label: "Prompt",
        prompt_description:
          "Ini adalah system prompt aktual yang akan digunakan untuk memandu LLM.",
        prompt_placeholder: "Masukkan system prompt Anda di sini...",
      },
      agent_flow: {
        success_title: "Berhasil!",
        success_description:
          "Agent Flow Anda telah dipublikasikan ke Community Hub!",
        success_thank_you: "Terima kasih telah berbagi ke Komunitas!",
        view_on_hub: "Lihat di Community Hub",
        modal_title: "Publikasikan Agent Flow",
        name_label: "Nama",
        name_description: "Ini adalah nama tampilan agent flow Anda.",
        name_placeholder: "Agent Flow Saya",
        description_label: "Deskripsi",
        description_description:
          "Ini adalah deskripsi agent flow Anda. Gunakan ini untuk menjelaskan tujuan agent flow Anda.",
        tags_label: "Tag",
        tags_description:
          "Tag digunakan untuk melabeli agent flow Anda agar lebih mudah dicari. Anda dapat menambahkan beberapa tag. Maks 5 tag. Maks 20 karakter per tag.",
        tags_placeholder: "Ketik dan tekan Enter untuk menambahkan tag",
        visibility_label: "Visibilitas",
        submitting: "Mempublikasikan...",
        submit: "Publikasikan ke Community Hub",
        privacy_note:
          "Agent flow selalu diunggah sebagai privat untuk melindungi data sensitif. Anda dapat mengubah visibilitas di Community Hub setelah publikasi. Harap verifikasi flow Anda tidak mengandung informasi sensitif atau pribadi sebelum menerbitkan.",
      },
      slash_command: {
        success_title: "Berhasil!",
        success_description:
          "Slash Command Anda telah dipublikasikan ke Community Hub!",
        success_thank_you: "Terima kasih telah berbagi ke Komunitas!",
        view_on_hub: "Lihat di Community Hub",
        modal_title: "Publikasikan Slash Command",
        name_label: "Nama",
        name_description: "Ini adalah nama tampilan slash command Anda.",
        name_placeholder: "Slash Command Saya",
        description_label: "Deskripsi",
        description_description:
          "Ini adalah deskripsi slash command Anda. Gunakan ini untuk menjelaskan tujuan slash command Anda.",
        tags_label: "Tag",
        tags_description:
          "Tag digunakan untuk melabeli slash command Anda agar lebih mudah dicari. Anda dapat menambahkan beberapa tag. Maks 5 tag. Maks 20 karakter per tag.",
        tags_placeholder: "Ketik dan tekan Enter untuk menambahkan tag",
        visibility_label: "Visibilitas",
        public_description:
          "Slash command publik dapat dilihat oleh semua orang.",
        private_description:
          "Slash command privat hanya dapat dilihat oleh Anda.",
        publish_button: "Publikasikan ke Community Hub",
        submitting: "Mempublikasikan...",
        prompt_label: "Prompt",
        prompt_description:
          "Ini adalah prompt yang akan digunakan saat slash command dipicu.",
        prompt_placeholder: "Masukkan prompt Anda di sini...",
      },
      generic: {
        unauthenticated: {
          title: "Autentikasi Diperlukan",
          description:
            "Anda perlu mengautentikasi dengan Community Hub AnythingLLM sebelum mempublikasikan item.",
          button: "Hubungkan ke Community Hub",
        },
      },
    },
  },
  scheduledJobs: {
    title: "Pekerjaan Terjadwal",
    enableNotifications: "Aktifkan notifikasi browser untuk hasil pekerjaan",
    description:
      "Buat tugas AI berulang yang berjalan sesuai jadwal. Setiap pekerjaan menjalankan prompt dengan alat opsional dan menyimpan hasilnya untuk ditinjau.",
    newJob: "Pekerjaan Baru",
    loading: "Memuat...",
    emptyTitle: "Belum ada Pekerjaan Terjadwal",
    emptySubtitle: "Buat satu untuk memulai.",
    table: {
      name: "Nama",
      schedule: "Jadwal",
      status: "Status",
      lastRun: "Terakhir Berjalan",
      nextRun: "Berikutnya Berjalan",
      actions: "Tindakan",
    },
    confirmDelete: "Apakah Anda yakin ingin menghapus pekerjaan terjadwal ini?",
    status: {
      completed: "Selesai",
      failed: "Gagal",
      timed_out: "Waktu habis",
      running: "Berjalan",
      queued: "Dalam Antrian",
    },
    toast: {
      deleted: "Pekerjaan dihapus",
      triggered: "Pekerjaan berhasil dipicu",
      triggerFailed: "Gagal memicu pekerjaan",
      triggerSkipped: "Proses berjalan sudah berlangsung untuk pekerjaan ini",
      killed: "Pekerjaan berhasil dihentikan",
      killFailed: "Gagal menghentikan pekerjaan",
    },
    row: {
      neverRun: "Belum pernah berjalan",
      viewRuns: "Lihat proses",
      runNow: "Jalankan sekarang",
      enable: "Aktifkan",
      disable: "Nonaktifkan",
      edit: "Edit",
      delete: "Hapus",
    },
    modal: {
      titleEdit: "Edit Pekerjaan Terjadwal",
      titleNew: "Pekerjaan Terjadwal Baru",
      nameLabel: "Nama",
      namePlaceholder: "mis. Ringkasan Berita Harian",
      promptLabel: "Prompt",
      promptPlaceholder:
        "Instruksi yang akan dijalankan pada setiap eksekusi...",
      scheduleLabel: "Jadwal",
      modeBuilder: "Builder",
      modeCustom: "Kustom",
      cronPlaceholder: "Ekspresi cron (mis. 0 9 * * *)",
      currentSchedule: "Jadwal saat ini:",
      toolsLabel: "Alat (Opsional)",
      toolsDescription:
        "Pilih alat agen yang dapat digunakan pekerjaan ini. Jika tidak ada yang dipilih, pekerjaan berjalan tanpa alat.",
      toolsSearch: "Cari",
      toolsNoResults: "Tidak ada alat yang cocok",
      required: "Wajib",
      requiredFieldsBanner:
        "Silakan isi semua kolom yang wajib untuk membuat pekerjaan.",
      cancel: "Batal",
      saving: "Menyimpan...",
      updateJob: "Perbarui Pekerjaan",
      createJob: "Buat Pekerjaan",
      jobUpdated: "Pekerjaan diperbarui",
      jobCreated: "Pekerjaan dibuat",
    },
    builder: {
      fallbackWarning:
        "Ekspresi ini tidak dapat diedit secara visual. Beralih ke Kustom untuk menyimpannya, atau ubah apa pun di bawah untuk menimpanya.",
      run: "Jalankan",
      frequency: {
        minute: "setiap menit",
        hour: "setiap jam",
        day: "setiap hari",
        week: "setiap minggu",
        month: "setiap bulan",
      },
      every: "Setiap",
      minuteOne: "1 menit",
      minuteOther: "{{count}} menit",
      atMinute: "Pada menit",
      pastEveryHour: "setelah setiap jam",
      at: "Pada",
      on: "Pada",
      onDay: "Pada hari",
      ofEveryMonth: "setiap bulan",
      weekdays: {
        sun: "Min",
        mon: "Sen",
        tue: "Sel",
        wed: "Rab",
        thu: "Kam",
        fri: "Jum",
        sat: "Sab",
      },
    },
    runHistory: {
      back: "Kembali ke pekerjaan",
      title: "Riwayat Proses: {{name}}",
      schedule: "Jadwal:",
      emptyTitle: "Belum ada proses untuk pekerjaan ini",
      emptySubtitle: "Jalankan pekerjaan sekarang dan lihat hasilnya.",
      runNow: "Jalankan Sekarang",
      stopJob: "Hentikan pekerjaan",
      table: {
        status: "Status",
        started: "Dimulai",
        duration: "Durasi",
        error: "Kesalahan",
      },
    },
    runDetail: {
      loading: "Memuat detail proses...",
      notFound: "Proses tidak ditemukan.",
      back: "Kembali",
      unknownJob: "Pekerjaan Tidak Dikenal",
      runHeading: "{{name}} — Proses #{{id}}",
      duration: "Durasi: {{value}}",
      continueInThread: "Lanjutkan di Obrolan",
      creating: "Membuat...",
      threadFailed: "Gagal membuat thread",
      stopJob: "Hentikan Pekerjaan",
      killing: "Menghentikan...",
      sections: {
        prompt: "Prompt",
        error: "Kesalahan",
        thinking: "Pemikiran ({{count}})",
        toolCalls: "Panggilan Alat ({{count}})",
        files: "Berkas ({{count}})",
        response: "Respons",
        metrics: "Metrik",
      },
      metrics: {
        promptTokens: "Token prompt:",
        completionTokens: "Token penyelesaian:",
      },
    },
    toolCall: {
      arguments: "Argumen:",
      showResult: "Tampilkan hasil",
      hideResult: "Sembunyikan hasil",
    },
    file: {
      unknown: "Berkas tidak dikenal",
      download: "Unduh",
      downloadFailed: "Gagal mengunduh berkas",
      types: {
        powerpoint: "PowerPoint",
        pdf: "Dokumen PDF",
        word: "Dokumen Word",
        spreadsheet: "Spreadsheet",
        generic: "Berkas",
      },
    },
  },
  imageGeneration: {
    title: "Preferensi dalam menghasilkan gambar",
    description:
      "Konfigurasikan penyedia yang digunakan untuk menghasilkan gambar dari perintah `/img`.",
    provider: "Penyedia Pembuatan Gambar",
    card: {
      "failed-to-load": "Gambar gagal dimuat",
      "alt-text": "Gambar yang dihasilkan",
      edit: "Sunting",
      download: "Unduh",
    },
    pending: {
      heading: "Menghasilkan gambar Anda…",
      description:
        "Ini mungkin membutuhkan waktu beberapa saat. Informasi ini akan muncul di sini segera setelah tersedia.",
      aborted: "Pembuatan gambar telah dihentikan.",
    },
  },
  roles: {
    title: "Peran",
    description:
      "Setiap pengguna memiliki satu peran. Peran bawaan tidak dapat diubah. Peran kustom dapat mengobrol di ruang kerja tempat penggunanya ditambahkan, ditambah izin yang Anda pilih. Hanya admin yang dapat mengelola peran. Menghapus peran kustom akan memindahkan penggunanya kembali ke peran Standar.",
    "new-role": "Peran baru",
    table: {
      role: "Peran",
      permissions: "Izin",
      users: "Pengguna",
    },
    "built-in": "Bawaan",
    "chat-only": "Hanya obrolan.",
    edit: "Edit",
    delete: "Hapus",
    "delete-confirm": "Yakin ingin menghapus peran {{role}}?",
    "delete-users-note":
      "Pengguna dengan peran ini: {{count}}. Mereka akan menjadi pengguna Standar.",
    "delete-irreversible": "Tindakan ini tidak dapat dibatalkan.",
    deleted: "Peran dihapus.",
    builtin: {
      admin: {
        label: "Administrator",
        summary: "Dapat melihat dan melakukan semua hal di seluruh sistem.",
      },
      manager: {
        label: "Manajer",
        summary:
          "Memiliki semua izin ruang kerja dan pengguna. Tidak dapat mengubah koneksi LLM, vectorDB, embedding, atau koneksi lainnya.",
      },
      default: {
        label: "Standar",
        summary:
          "Hanya dapat mengirim obrolan, dengan lampiran file, di ruang kerja tempat mereka ditambahkan.",
      },
    },
    modal: {
      "create-title": "Buat peran",
      "edit-title": "Edit peran {{role}}",
      name: "Nama peran",
      "name-placeholder": "Pengunggah dokumen",
      permissions: "Izin",
      "permissions-hint":
        "Pengguna dengan peran ini selalu dapat mengobrol di ruang kerja tempat mereka ditambahkan. Pilih apa lagi yang boleh mereka lakukan.",
      error: "Error: {{error}}",
      cancel: "Batal",
      save: "Simpan peran",
      create: "Buat peran",
    },
    hint: {
      title: "Izin",
      chat: "Dapat mengirim obrolan di ruang kerja tempat mereka ditambahkan.",
      "no-providers":
        "Tidak dapat mengubah koneksi LLM, vectorDB, embedding, atau koneksi lainnya.",
    },
    groups: {
      workspace: {
        title: "Ruang kerja dan pengguna",
        description:
          "Manajer memiliki semua ini. Pengguna Standar hanya melampirkan file ke obrolan.",
      },
      system: {
        title: "Administrasi sistem",
        description:
          "Secara default hanya administrator yang memiliki ini. Berikan dengan hati-hati.",
      },
    },
    permission: {
      workspacesViewAll: {
        title: "Akses semua ruang kerja",
        description:
          "Buka setiap ruang kerja tanpa harus ditambahkan ke dalamnya. Tanpa ini, peran hanya menjangkau ruang kerja tempat pengguna menjadi anggota, dan izin ruang kerja lainnya hanya berlaku di sana.",
      },
      workspacesCreate: {
        title: "Buat ruang kerja",
        description: "Membuat ruang kerja baru. Pembuatnya menjadi anggota.",
      },
      workspacesManage: {
        title: "Kelola pengaturan ruang kerja",
        description:
          "Ubah pengaturan dan prompt ruang kerja, reset basis data vektornya, atau hapus ruang kerja.",
      },
      workspacesMembers: {
        title: "Kelola anggota ruang kerja",
        description: "Pilih pengguna mana yang menjadi anggota ruang kerja.",
      },
      documentsAttach: {
        title: "Lampirkan file ke obrolan",
        description:
          "Lampirkan file dan gambar ke obrolan. File dibaca hanya untuk obrolan tersebut dan tidak ditambahkan ke dokumen ruang kerja. Pengguna Standar memiliki izin ini.",
      },
      documentsManage: {
        title: "Kelola dokumen ruang kerja",
        description:
          "Unggah dan embed dokumen ke basis pengetahuan ruang kerja, hapus dokumen, dan gunakan konektor data. Pustaka dokumen bersifat bersama, jadi peran ini melihat setiap dokumen yang diunggah di instance.",
      },
      usersManage: {
        title: "Kelola pengguna",
        description:
          "Buat, edit, tangguhkan, dan hapus pengguna. Mereka hanya dapat memberikan peran yang tidak memiliki izin lebih banyak dari miliknya, dan tidak pernah dapat mengubah administrator.",
      },
      invitesManage: {
        title: "Kelola undangan",
        description: "Buat dan nonaktifkan tautan undangan.",
      },
      chatsViewAll: {
        title: "Lihat semua obrolan",
        description: "Lihat, ekspor, dan hapus obrolan dari setiap pengguna.",
      },
      customizationManage: {
        title: "Sesuaikan instance",
        description:
          "Ubah nama instance, logo, tautan footer, dan pengaturan tampilan lainnya.",
      },
      browserExtensionManage: {
        title: "Gunakan ekstensi browser",
        description: "Buat dan gunakan kunci API ekstensi browser.",
      },
      localModelsManage: {
        title: "Kelola model bawaan",
        description:
          "Unduh dan hapus model untuk mesin LLM bawaan, jika diaktifkan.",
      },
      aiProvidersManage: {
        title: "Kelola penyedia AI",
        description:
          "Ubah pengaturan LLM, basis data vektor, embedder, pemecahan teks, pembuatan gambar, suara dan transkripsi, serta model router.",
        warning:
          "Ini menentukan ke mana setiap obrolan dan dokumen di instance dikirim, dan menampilkan pengaturan penyedia.",
      },
      defaultSystemPromptManage: {
        title: "Kelola system prompt default",
        description:
          "Ubah system prompt yang digunakan ruang kerja baru saat dimulai.",
      },
      promptVariablesManage: {
        title: "Kelola variabel system prompt",
        description: "Buat, edit, dan hapus variabel system prompt.",
      },
      agentSkillsManage: {
        title: "Kelola keterampilan agen",
        description:
          "Aktifkan dan nonaktifkan keterampilan agen untuk instance serta konfigurasinya, dan kelola alur agen, server MCP, dan keterampilan yang diimpor.",
        warning:
          "Server MCP dan keterampilan yang diimpor menjalankan kode di server, sehingga ini mendekati akses administrator.",
      },
      communityHubManage: {
        title: "Gunakan Community Hub",
        description:
          "Hubungkan instance ke Community Hub dan impor atau publikasikan item.",
        warning: "Keterampilan agen yang diimpor menjalankan kode di server.",
      },
      embedsManage: {
        title: "Kelola chat embed",
        description:
          "Buat, edit, dan hapus widget chat embed untuk ruang kerja mana pun, serta lihat dan ekspor obrolannya.",
      },
      eventLogsManage: {
        title: "Lihat log peristiwa",
        description: "Lihat dan hapus log peristiwa instance.",
      },
      apiKeysManage: {
        title: "Kelola API key pengembang",
        description: "Buat dan hapus API key pengembang.",
        warning:
          "API key pengembang dapat melakukan semua yang dapat dilakukan administrator, termasuk membuat administrator.",
      },
      mobileManage: {
        title: "Kelola AnythingLLM Mobile",
        description:
          "Pasangkan dan hapus perangkat AnythingLLM Mobile. Perangkat yang dipasangkan bertindak sebagai pengguna yang memasangkannya.",
      },
    },
  },
  retention: {
    title: "Kebijakan Retensi",
    description:
      "Pilih berapa lama riwayat obrolan dan log peristiwa disimpan. Sekali sehari, semua yang lebih lama dari masa simpan akan dihapus secara permanen. Tidak ada yang dihapus sampai Anda mengaktifkan salah satu bagian.",
    "load-failed": "Tidak dapat memuat kebijakan retensi.",
    saved: "Kebijakan retensi disimpan.",
    "save-failed": "Tidak dapat menyimpan kebijakan retensi: {{error}}",
    expiry: {
      label: "Masa simpan",
      invalid:
        "Masa simpan harus berupa bilangan bulat, dari 1 hari hingga 100 tahun.",
      units: {
        days: "Hari",
        weeks: "Minggu",
        months: "Bulan",
        years: "Tahun",
      },
      days_one: "{{count}} hari",
      days_other: "{{count}} hari",
    },
    chats: {
      title: "Riwayat obrolan",
      description:
        "Berlaku untuk semua obrolan ruang kerja, termasuk utas, obrolan sesi API, obrolan yang dibersihkan atau dihapus oleh pengguna, dan obrolan widget sematan.",
      enable: "Hapus obrolan lama",
      "expiry-hint": "Obrolan yang lebih lama dari ini akan dihapus.",
      mode: {
        label: "Perilaku retensi",
        truncate: "Kosongkan (disarankan)",
        "truncate-hint":
          "Menghapus prompt, respons, sumber, dan lampiran. Obrolan tetap ada sebagai catatan kosong sehingga penggunaan dan metrik tetap sesuai.",
        delete: "Hapus",
        "delete-hint":
          "Menghapus seluruh catatan obrolan, termasuk obrolan yang sebelumnya dikosongkan.",
      },
      "memories-note":
        "Memori yang disimpan dari obrolan tidak dihapus. Pengguna mengelola memori mereka sendiri.",
    },
    "event-logs": {
      title: "Log peristiwa",
      description:
        "Log peristiwa mencatat tindakan seperti login, unggahan dokumen, dan perubahan pengaturan.",
      enable: "Hapus log peristiwa lama",
      "expiry-hint": "Log peristiwa yang lebih lama dari ini akan dihapus.",
    },
    confirm: {
      title: "Simpan kebijakan retensi?",
      "chats-truncate":
        "Obrolan yang lebih lama dari {{expiry}} akan dikosongkan pada proses berikutnya.",
      "chats-delete":
        "Obrolan yang lebih lama dari {{expiry}} akan dihapus pada proses berikutnya.",
      "event-logs":
        "Log peristiwa yang lebih lama dari {{expiry}} akan dihapus pada proses berikutnya.",
      irreversible: "Tindakan ini tidak dapat dibatalkan.",
      counting: "Menghitung apa yang akan dihapus oleh proses berikutnya...",
      "count-failed":
        "Tidak dapat menghitung apa yang akan dihapus oleh proses berikutnya.",
      "affected-chats_one":
        "{{count}} obrolan akan dihapus oleh proses berikutnya.",
      "affected-chats_other":
        "{{count}} obrolan akan dihapus oleh proses berikutnya.",
      "affected-event-logs_one":
        "{{count}} log peristiwa akan dihapus oleh proses berikutnya.",
      "affected-event-logs_other":
        "{{count}} log peristiwa akan dihapus oleh proses berikutnya.",
      cancel: "Batal",
      confirm: "Simpan kebijakan",
    },
  },
};

export default TRANSLATIONS;
