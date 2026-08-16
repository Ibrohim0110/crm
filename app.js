// ============================================================
// LinguaQuest — Application Logic (Python REST API Backend Client)
// Clean Double-Quoted Strings to guarantee 100% working buttons & zero syntax errors
// ============================================================

const API_BASE = window.location.origin.startsWith('http') ? window.location.origin : 'http://localhost:8000';

const Store = {
  async getUsers() {
    try {
      const res = await fetch(`${API_BASE}/api/users`);
      if (res.ok) return await res.json();
    } catch(e) {}
    return DEFAULT_USERS;
  },
  getCurrentUser() {
    try {
      const data = localStorage.getItem('lq_current_user');
      return data ? JSON.parse(data) : null;
    } catch(e) {
      return null;
    }
  },
  setCurrentUser(user) {
    if (user) {
      localStorage.setItem('lq_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lq_current_user');
    }
  },
  async getUserProgress(userId) {
    try {
      const res = await fetch(`${API_BASE}/api/progress/${userId}`);
      if (res.ok) {
        const data = await res.json();
        return {
          xp: data.xp || 0,
          level: data.level || 1,
          streak: data.streak || 1,
          lastActive: data.last_active || new Date().toDateString(),
          dailyCompleted: data.daily_completed || 0,
          dailyDate: data.daily_date || new Date().toDateString(),
          completedTopics: data.completed_topics || {}
        };
      }
    } catch(e) {}

    const local = localStorage.getItem(`lq_progress_${userId}`);
    return local ? JSON.parse(local) : { xp: 0, level: 1, streak: 1, lastActive: new Date().toDateString(), dailyCompleted: 0, dailyDate: new Date().toDateString(), completedTopics: {} };
  },

  async saveUserProgress(userId, progress) {
    localStorage.setItem(`lq_progress_${userId}`, JSON.stringify(progress));
    try {
      await fetch(`${API_BASE}/api/progress/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          xp: progress.xp,
          level: progress.level,
          streak: progress.streak,
          completed_topics: progress.completedTopics
        })
      });
    } catch(e) {}
  },

  async getCustomTopics(langId) {
    try {
      const res = await fetch(`${API_BASE}/api/custom-topics/${langId}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) return data;
      }
    } catch(e) {}

    const local = localStorage.getItem('lq_custom_topics');
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed[langId]) return parsed[langId];
    }
    return window.DEFAULT_CUSTOM_TOPICS ? (window.DEFAULT_CUSTOM_TOPICS[langId] || []) : [];
  },

  async getLeaderboard() {
    try {
      const res = await fetch(`${API_BASE}/api/leaderboard`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) return data;
      }
    } catch(e) {}
    return DEFAULT_LEADERBOARD;
  }
};

const State = {
  user: null,
  progress: null,
  currentLanguage: null,
  currentLevel: 'beginner',
  currentTopic: null,
  currentModule: 'flashcards',

  fcIndex: 0,
  fcFlipped: false,
  fcSeen: new Set(),

  dialogAnswers: {},
  quizIndex: 0,
  quizScore: 0,

  speedTimer: null,
  speedTimeLeft: 60,
  speedWords: [],
  speedCurrentWord: '',
  speedScore: 0,
  speedActive: false
};

const App = {
  async init() {
    State.user = Store.getCurrentUser();

    if (State.user) {
      State.progress = await Store.getUserProgress(State.user.id);
      this.updateStreak();

      if (State.user.role === 'teacher') {
        TeacherPanel.init();
        this.showView('view-teacher');
      } else {
        await this.renderDashboard();
        this.showView('view-dashboard');
      }
    } else {
      this.showView('view-auth');
    }

    this.bindEvents();
  },

  updateStreak() {
    if (!State.progress) return;
    const today = new Date().toDateString();
    const last = State.progress.lastActive;

    if (last !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (last === yesterday) {
        State.progress.streak += 1;
      } else if (last) {
        State.progress.streak = 1;
      } else {
        State.progress.streak = 1;
      }
      State.progress.lastActive = today;
    }

    if (State.progress.dailyDate !== today) {
      State.progress.dailyCompleted = 0;
      State.progress.dailyDate = today;
    }

    Store.saveUserProgress(State.user.id, State.progress);
  },

  bindEvents() {
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.onclick = (e) => {
        e.preventDefault();
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

        tab.classList.add('active');
        const targetForm = tab.dataset.tab === 'login' ? 'form-login' : 'form-register';
        const formEl = document.getElementById(targetForm);
        if (formEl) formEl.classList.add('active');

        const err = document.getElementById('auth-error');
        if (err) err.classList.remove('visible');
      };
    });

    document.querySelectorAll('.role-option').forEach(opt => {
      opt.onclick = () => {
        document.querySelectorAll('.role-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');

        const isTeacher = opt.dataset.role === 'teacher';
        const langGroup = document.getElementById('teacher-lang-select');
        const regLang = document.getElementById('reg-language');
        if (isTeacher) {
          if (langGroup) langGroup.classList.add('visible');
          if (regLang) regLang.required = true;
        } else {
          if (langGroup) langGroup.classList.remove('visible');
          if (regLang) regLang.required = false;
        }
      };
    });

    const loginForm = document.getElementById('form-login');
    if (loginForm) {
      loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value.trim();
        await this.performLogin(email, password);
      };
    }

    const regForm = document.getElementById('form-register');
    if (regForm) {
      regForm.onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const password = document.getElementById('reg-password').value.trim();
        const selectedRoleEl = document.querySelector('.role-option.selected');
        const role = selectedRoleEl ? selectedRoleEl.dataset.role : 'student';
        const language = role === 'teacher' ? document.getElementById('reg-language').value : null;

        if (role === 'teacher' && !language) {
          this.showAuthError("Ustoz uchun tilni tanlash majburiy!");
          return;
        }

        try {
          const res = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, role, language })
          });
          const data = await res.json();

          if (res.ok && data.success) {
            this.toast("Ro'yxatdan o'tish muvaffaqiyatli!", "success");
            this.login(data.user);
          } else {
            this.showAuthError(data.message || "Xatolik yuz berdi");
          }
        } catch(e) {
          this.showAuthError("Server bilan aloqa bog'lanmadi");
        }
      };
    }
  },

  async quickLogin(email, password) {
    document.getElementById('login-email').value = email;
    document.getElementById('login-password').value = password;
    await this.performLogin(email, password);
  },

  async performLogin(email, password) {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        this.login(data.user);
      } else {
        this.showAuthError(data.message || "Email yoki parol xato!");
      }
    } catch(e) {
      const users = await Store.getUsers();
      const user = users.find(u => u.email === email && u.password === password);
      if (user) this.login(user);
      else this.showAuthError("Email yoki parol xato!");
    }
  },

  showAuthError(msg) {
    const err = document.getElementById('auth-error');
    if (err) {
      err.textContent = msg;
      err.classList.add('visible');
    }
  },

  async login(user) {
    State.user = user;
    Store.setCurrentUser(user);
    State.progress = await Store.getUserProgress(user.id);
    this.updateStreak();

    this.toast(`Xush kelibsiz, ${user.name}! 👋`, "info");

    if (user.role === 'teacher') {
      TeacherPanel.init();
      this.showView('view-teacher');
    } else {
      await this.renderDashboard();
      this.showView('view-dashboard');
    }
  },

  logout() {
    State.user = null;
    State.progress = null;
    Store.setCurrentUser(null);
    this.showView('view-auth');
    this.toast("Tizimdan chiqdingiz", "info");
  },

  showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  goHome() {
    if (State.user && State.user.role === 'teacher') {
      this.showView('view-teacher');
    } else {
      this.renderDashboard();
      this.showView('view-dashboard');
    }
  },

  async renderDashboard() {
    if (!State.user || !State.progress) return;

    const navName = document.getElementById('nav-name');
    const navLevel = document.getElementById('nav-level');
    const navAvatar = document.getElementById('nav-avatar');
    if (navName) navName.textContent = State.user.name;
    if (navLevel) navLevel.textContent = `Lv ${State.progress.level}`;
    if (navAvatar) navAvatar.textContent = State.user.name.charAt(0).toUpperCase();

    const statXp = document.getElementById('stat-xp');
    const statLevel = document.getElementById('stat-level');
    const statStreak = document.getElementById('stat-streak');
    const statDaily = document.getElementById('stat-daily');

    if (statXp) statXp.textContent = State.progress.xp;
    if (statLevel) statLevel.textContent = State.progress.level;
    if (statStreak) statStreak.textContent = `${State.progress.streak} kun`;
    if (statDaily) statDaily.textContent = `${Math.min(State.progress.dailyCompleted || 0, 3)}/3`;

    const grid = document.getElementById('lang-grid');
    if (!grid) return;
    grid.innerHTML = '';

    for (const lang of Object.values(LANGUAGES)) {
      const progressPercent = await this.calcLanguageProgress(lang.id);

      const card = document.createElement('div');
      card.className = 'glass-card lang-card';
      card.dataset.lang = lang.id;
      card.addEventListener('click', () => App.selectLanguage(lang.id));

      card.innerHTML = `
        <span class="lang-flag">${lang.flag}</span>
        <div class="lang-name">
          ${lang.name}
          <span style="display:block;font-size:0.8rem;color:var(--text-secondary);font-weight:normal;margin-top:2px">(${lang.translationUz || lang.name})</span>
        </div>
        <div class="lang-progress-bar">
          <div class="lang-progress-fill" style="width: ${progressPercent}%; background: ${lang.gradient}"></div>
        </div>
        <div class="lang-progress-text">${progressPercent}% yakunlandi</div>
      `;
      grid.appendChild(card);
    }
  },

  async calcLanguageProgress(langId) {
    const custom = await Store.getCustomTopics(langId);
    const langData = LANGUAGES[langId];
    if (!langData) return 0;

    let totalModules = 0;
    let completedModules = 0;

    langData.levels.forEach(lvl => {
      lvl.topics.forEach(top => {
        totalModules += 4;
        const topicProg = State.progress?.completedTopics?.[top.id] || {};
        if (topicProg.flashcards) completedModules++;
        if (topicProg.dialog) completedModules++;
        if (topicProg.quiz) completedModules++;
        if (topicProg.speed) completedModules++;
      });
    });

    custom.forEach(top => {
      totalModules += 4;
      const topicProg = State.progress?.completedTopics?.[top.id] || {};
      if (topicProg.flashcards) completedModules++;
      if (topicProg.dialog) completedModules++;
      if (topicProg.quiz) completedModules++;
      if (topicProg.speed) completedModules++;
    });

    return totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;
  },

  async selectLanguage(langId) {
    State.currentLanguage = LANGUAGES[langId];
    State.currentLevel = 'beginner';

    const navName2 = document.getElementById('nav-name2');
    const navLevel2 = document.getElementById('nav-level2');
    if (navName2) navName2.textContent = State.user.name;
    if (navLevel2) navLevel2.textContent = `Lv ${State.progress.level}`;

    document.getElementById('breadcrumb-lang').textContent = State.currentLanguage.name;
    document.getElementById('lang-title').textContent = `${State.currentLanguage.flag} ${State.currentLanguage.name} (${State.currentLanguage.translationUz})`;
    document.getElementById('lang-subtitle').textContent = `Darslar ${State.currentLanguage.name} tilida, ostida o'zbekcha tarjimasi bilan berilgan.`;

    this.renderLevelTabs();
    await this.renderTopics();
    this.showView('view-language');
  },

  renderLevelTabs() {
    const container = document.getElementById('level-tabs');
    if (!container) return;
    container.innerHTML = '';

    State.currentLanguage.levels.forEach(lvl => {
      const btn = document.createElement('button');
      btn.className = `level-tab ${lvl.id === State.currentLevel ? 'active' : ''}`;
      btn.textContent = `${lvl.name} (${lvl.nameUz || lvl.name})`;
      btn.addEventListener('click', async () => {
        State.currentLevel = lvl.id;
        document.querySelectorAll('.level-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        await App.renderTopics();
      });
      container.appendChild(btn);
    });
  },

  async renderTopics() {
    const grid = document.getElementById('topics-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const currentLvlData = State.currentLanguage.levels.find(l => l.id === State.currentLevel);
    let topics = currentLvlData ? [...currentLvlData.topics] : [];

    const customTopics = await Store.getCustomTopics(State.currentLanguage.id);
    const levelCustoms = customTopics.filter(t => t.level === State.currentLevel);
    topics = [...topics, ...levelCustoms];

    if (topics.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1">
          <span class="empty-icon">📭</span>
          <p>Ushbu darajada hozircha mavzular yo'q.</p>
        </div>
      `;
      return;
    }

    topics.forEach(top => {
      const topicProg = State.progress?.completedTopics?.[top.id] || {};
      const completedCount = Object.keys(topicProg).filter(k => topicProg[k]).length;

      let statusBadge = '';
      if (completedCount === 4) {
        statusBadge = '<span class="topic-completion completed">✓ 100%</span>';
      } else if (completedCount > 0) {
        statusBadge = `<span class="topic-completion in-progress">${completedCount}/4</span>`;
      }

      const card = document.createElement('div');
      card.className = 'glass-card topic-card';
      card.addEventListener('click', () => App.startTopic(top));

      card.innerHTML = `
        ${statusBadge}
        <span class="topic-icon">${top.icon || '📖'}</span>
        <div class="topic-title">
          ${top.title}
          ${top.titleUz ? `<span style="display:block;font-size:0.82rem;color:var(--text-secondary);font-weight:normal;margin-top:2px">(${top.titleUz})</span>` : ''}
        </div>
        <div class="topic-desc">
          ${top.description || ''}
          ${top.descriptionUz ? `<span style="display:block;font-size:0.78rem;color:var(--text-muted);margin-top:4px">(${top.descriptionUz})</span>` : ''}
        </div>
        <div class="topic-modules">
          <span class="topic-module-tag">📇 Flashcard</span>
          <span class="topic-module-tag">🎬 Video</span>
          <span class="topic-module-tag">💬 Dialog</span>
          <span class="topic-module-tag">❓ Quiz</span>
          <span class="topic-module-tag">⚡ Speed</span>
        </div>

      `;
      grid.appendChild(card);
    });
  },

  startTopic(topic) {
    State.currentTopic = topic;
    State.currentModule = 'flashcards';

    const navName3 = document.getElementById('nav-name3');
    const navLevel3 = document.getElementById('nav-level3');
    if (navName3) navName3.textContent = State.user.name;
    if (navLevel3) navLevel3.textContent = `Lv ${State.progress.level}`;

    document.getElementById('breadcrumb-lang2').textContent = State.currentLanguage.name;
    document.getElementById('breadcrumb-topic').textContent = topic.title;
    document.getElementById('lesson-title').innerHTML = `${topic.icon || '📖'} ${topic.title} ${topic.titleUz ? `<span style="font-size:1.1rem;color:var(--text-secondary);font-weight:normal">(${topic.titleUz})</span>` : ''}`;
    document.getElementById('lesson-desc').innerHTML = `${topic.description || ''} ${topic.descriptionUz ? `<span style="color:var(--text-muted);display:block">(${topic.descriptionUz})</span>` : ''}`;

    document.getElementById('lesson-back-btn').onclick = () => App.backToLanguage();

    this.switchModule('flashcards');
    this.showView('view-lesson');
  },

  backToLanguage() {
    this.renderTopics();
    this.showView('view-language');
  },

  switchModule(modName) {
    State.currentModule = modName;

    document.querySelectorAll('.module-btn').forEach(b => {
      if (b.dataset.module === modName) b.classList.add('active');
      else b.classList.remove('active');
    });

    const area = document.getElementById('module-content');
    if (!area) return;
    area.innerHTML = '';
    if (modName === 'flashcards') this.renderFlashcardsModule(area);
    else if (modName === 'video') this.renderVideoModule(area);
    else if (modName === 'dialog') this.renderDialogModule(area);
    else if (modName === 'quiz') this.renderQuizModule(area);
    else if (modName === 'speed') this.renderSpeedModule(area);
  },

  formatYoutubeEmbedUrl(url) {
    if (!url) return 'https://www.youtube.com/embed/Nj97sKnitKM';
    let cleaned = url.trim();
    if (cleaned.includes('youtu.be/')) {
      const id = cleaned.split('youtu.be/')[1].split('?')[0].split('&')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (cleaned.includes('watch?v=')) {
      const id = cleaned.split('watch?v=')[1].split('&')[0].split('?')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    return cleaned;
  },

  renderVideoModule(container) {
    const video = State.currentTopic ? State.currentTopic.videoLesson : null;
    if (!video) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🎬</span>
          <p>Ushbu mavzu uchun video dars hali joylanmagan.</p>
        </div>
      `;
      return;
    }

    const embedUrl = this.formatYoutubeEmbedUrl(video.embedUrl || video.videoUrl);
    const langName = State.currentLanguage ? State.currentLanguage.name : '';
    const langFlag = State.currentLanguage ? State.currentLanguage.flag : '';

    container.innerHTML = `
      <div class="video-container">
        <!-- In-App Header -->
        <div class="glass-card" style="padding:16px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px">
          <div class="video-title-text" style="font-size:1.15rem">
            <span>${langFlag} 🎬</span>
            <span>${video.title}</span>
          </div>
          <span class="topic-module-tag" style="background:rgba(239,68,68,0.2);color:#fca5a5;border:1px solid rgba(239,68,68,0.4)">
            📺 ${langName} Video Darsi
          </span>
        </div>

        <!-- 100% In-App Embedded YouTube Video Player -->
        <div class="video-wrapper" id="video-wrapper-box" style="border-radius:16px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.6)">
          <iframe 
            src="${embedUrl}?autoplay=0&rel=0&modestbranding=1&enablejsapi=1" 
            title="${video.title || 'Video dars'}" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
            allowfullscreen 
            style="width:100%;height:100%;border:0;display:block">
          </iframe>
        </div>

        <!-- Video Metadata Card -->
        <div class="glass-card video-meta-card" style="margin-top:16px">
          ${video.titleUz ? `<div style="font-size:1rem;color:var(--text-primary);font-weight:600">(${video.titleUz})</div>` : ''}

          <div class="video-desc-text" style="margin-top:8px">${video.description || ''}</div>
          ${video.descriptionUz ? `<div style="font-size:0.85rem;color:var(--text-muted);margin-top:4px">(${video.descriptionUz})</div>` : ''}

          ${video.notes && video.notes.length > 0 ? `
            <div class="video-notes-list">
              <div style="font-weight:600;font-size:0.9rem;color:var(--accent-blue)">💡 Dars bo'yicha ko'rsatmalar:</div>
              ${video.notes.map(note => `
                <div class="video-note-item">
                  <span class="video-note-bullet">•</span>
                  <span>${note}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div style="text-align:center;margin-top:24px">
            <button type="button" class="btn btn-success btn-lg" onclick="App.completeModule('video', 30)">
              ✓ Videoni ko'rib bo'ldim (+30 XP) →
            </button>
          </div>
        </div>
      </div>
    `;
  },



  switchVideoPlayer(type) {
    const box = document.getElementById('video-wrapper-box');
    const btnNative = document.getElementById('btn-player-native');
    const btnEmbed = document.getElementById('btn-player-embed');
    const video = State.currentTopic ? State.currentTopic.videoLesson : null;
    if (!box || !video) return;

    if (type === 'embed') {
      const embedUrl = video.embedUrl || "https://www.youtube.com/embed/p17i8oJ3u7c";
      box.innerHTML = `
        <iframe src="${embedUrl}?rel=0" title="${video.title || 'Video dars'}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="width:100%;height:100%;border:0"></iframe>
      `;
      if (btnEmbed) btnEmbed.className = 'btn btn-primary btn-sm';
      if (btnNative) btnNative.className = 'btn btn-outline btn-sm';
    } else {
      const mp4Url = video.videoMp4 || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
      box.innerHTML = `
        <video controls controlsList="nodownload" playsinline style="width:100%;height:100%;object-fit:contain;background:#000">
          <source src="${mp4Url}" type="video/mp4">
          Brauzeringiz video pleyerni qo'llab-quvvatlamaydi.
        </video>
      `;
      if (btnNative) btnNative.className = 'btn btn-primary btn-sm';
      if (btnEmbed) btnEmbed.className = 'btn btn-outline btn-sm';
    }
  },


  renderFlashcardsModule(container) {
    const cards = State.currentTopic.flashcards || [];
    if (cards.length === 0) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">📇</span><p>Ushbu mavzu uchun flashcard yo'q.</p></div>`;
      return;
    }

    State.fcIndex = 0;
    State.fcFlipped = false;
    State.fcSeen = new Set([0]);

    container.innerHTML = `
      <div class="flashcard-container">
        <div class="flashcard-progress">
          <span id="fc-current-num">1</span> / ${cards.length}
        </div>

        <div class="flashcard-wrapper" onclick="App.flipFlashcard()">
          <div class="flashcard" id="flashcard">
            <div class="flashcard-face flashcard-front">
              <h3 id="fc-front-text">${cards[0].front}</h3>
              <p class="flip-hint">👆 Aylantirish uchun bosing</p>
            </div>
            <div class="flashcard-face flashcard-back">
              <p id="fc-back-text" style="font-weight:600">${cards[0].back}</p>
              ${cards[0].backUz ? `<div id="fc-back-uz" style="font-size:0.9rem;color:var(--text-secondary);margin-top:4px;font-style:italic">(${cards[0].backUz})</div>` : '<div id="fc-back-uz"></div>'}
              ${cards[0].example ? `<div class="example" id="fc-example" style="margin-top:12px">"${cards[0].example}"</div>` : '<div class="example" id="fc-example" style="display:none"></div>'}
            </div>
          </div>
        </div>

        <div class="flashcard-nav">
          <button type="button" class="btn btn-outline btn-sm" onclick="App.prevFlashcard()">← Oldingi</button>
          <div class="flashcard-dots" id="fc-dots">
            ${cards.map((_, i) => `<div class="flashcard-dot ${i === 0 ? 'active' : ''}"></div>`).join('')}
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="App.nextFlashcard()">Keyingi →</button>
        </div>
      </div>
    `;
  },

  flipFlashcard() {
    const card = document.getElementById('flashcard');
    if (!card) return;
    State.fcFlipped = !State.fcFlipped;
    card.classList.toggle('flipped', State.fcFlipped);
  },

  updateFlashcardView() {
    const cards = State.currentTopic.flashcards;
    const curr = cards[State.fcIndex];

    const cardEl = document.getElementById('flashcard');
    if (!cardEl) return;

    State.fcFlipped = false;
    cardEl.classList.remove('flipped');

    setTimeout(() => {
      document.getElementById('fc-front-text').textContent = curr.front;
      document.getElementById('fc-back-text').textContent = curr.back;

      const uzEl = document.getElementById('fc-back-uz');
      if (uzEl) {
        if (curr.backUz) {
          uzEl.textContent = `(${curr.backUz})`;
          uzEl.style.display = 'block';
        } else {
          uzEl.style.display = 'none';
        }
      }

      const exEl = document.getElementById('fc-example');
      if (exEl) {
        if (curr.example) {
          exEl.textContent = `"${curr.example}"`;
          exEl.style.display = 'block';
        } else {
          exEl.style.display = 'none';
        }
      }

      document.getElementById('fc-current-num').textContent = State.fcIndex + 1;

      document.querySelectorAll('.flashcard-dot').forEach((d, i) => {
        d.classList.toggle('active', i === State.fcIndex);
        d.classList.toggle('seen', State.fcSeen.has(i));
      });
    }, 150);
  },

  nextFlashcard() {
    const cards = State.currentTopic.flashcards;
    if (State.fcIndex < cards.length - 1) {
      State.fcIndex++;
      State.fcSeen.add(State.fcIndex);
      this.updateFlashcardView();
    } else {
      this.completeModule('flashcards', 30);
    }
  },

  prevFlashcard() {
    if (State.fcIndex > 0) {
      State.fcIndex--;
      this.updateFlashcardView();
    }
  },

  renderDialogModule(container) {
    const dialogData = State.currentTopic.dialog;
    if (!dialogData || !dialogData.lines || dialogData.lines.length === 0) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">💬</span><p>Ushbu mavzu uchun dialog yo'q.</p></div>`;
      return;
    }

    State.dialogAnswers = {};

    container.innerHTML = `
      <div class="dialog-container">
        <div class="dialog-header">
          <h3>${dialogData.title || 'Muloqot'}</h3>
          <p>Muloqotni diqqat bilan o'qing va savollarga javob bering</p>
        </div>

        <div class="dialog-messages">
          ${dialogData.lines.map(line => `
            <div class="dialog-message ${line.speaker === 'A' ? 'speaker-a' : 'speaker-b'}">
              <div class="dialog-avatar">${line.name ? line.name.charAt(0) : line.speaker}</div>
              <div>
                <div class="dialog-speaker-name">${line.name || 'Spiker ' + line.speaker}</div>
                <div class="dialog-bubble">${line.text}</div>
              </div>
            </div>
          `).join('')}
        </div>

        ${dialogData.questions && dialogData.questions.length > 0 ? `
          <h4 style="margin-bottom:16px;text-align:center">❓ Savollar</h4>
          <div class="dialog-questions">
            ${dialogData.questions.map((q, qIdx) => `
              <div class="dialog-question-block">
                <div class="dialog-question-text">${qIdx + 1}. ${q.question}</div>
                <div class="dialog-options">
                  ${q.options.map((opt, optIdx) => `
                    <button type="button" class="dialog-option" onclick="App.answerDialogQuestion(${qIdx}, ${optIdx}, ${q.correct}, this)">
                      ${opt}
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
          <div style="text-align:center;margin-top:24px">
            <button type="button" class="btn btn-success btn-lg" id="submit-dialog-btn" onclick="App.checkDialogCompletion()" disabled>
              Yakunlash va XP olish →
            </button>
          </div>
        ` : ''}
      </div>
    `;
  },

  answerDialogQuestion(qIdx, optIdx, correctIdx, btnEl) {
    const parentBlock = btnEl.closest('.dialog-question-block');
    const options = parentBlock.querySelectorAll('.dialog-option');

    options.forEach(o => o.classList.add('disabled'));
    const correctText = options[correctIdx].textContent.trim();

    if (optIdx === correctIdx) {
      btnEl.classList.add('correct');
      State.dialogAnswers[qIdx] = true;
      this.toast(`✅ To'g'ri! (+10 XP)\nJavob: ${correctText}`, "xp");
    } else {
      btnEl.classList.add('wrong');
      options[correctIdx].classList.add('correct');
      State.dialogAnswers[qIdx] = false;
      this.toast(`❌ Noto'g'ri. To'g'ri javob: ${correctText}`, "error");
    }

    const totalQuestions = State.currentTopic.dialog.questions.length;
    if (Object.keys(State.dialogAnswers).length === totalQuestions) {
      const submitBtn = document.getElementById('submit-dialog-btn');
      if (submitBtn) submitBtn.disabled = false;
    }
  },

  checkDialogCompletion() {
    const correctCount = Object.values(State.dialogAnswers).filter(Boolean).length;
    const total = State.currentTopic.dialog.questions.length;
    const xpEarned = 30 + (correctCount * 10);

    this.completeModule('dialog', xpEarned, {
      title: 'Dialog tugatildi! 💬',
      subtitle: `${total} ta savoldan ${correctCount} tasiga to'g'ri javob berdingiz.`
    });
  },

  renderQuizModule(container) {
    const quizList = State.currentTopic.quiz || [];
    if (quizList.length === 0) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">❓</span><p>Ushbu mavzu uchun quiz mavjud emas.</p></div>`;
      return;
    }

    State.quizIndex = 0;
    State.quizScore = 0;

    this.renderQuizQuestion(container);
  },

  renderQuizQuestion(container) {
    const quizList = State.currentTopic.quiz;
    const q = quizList[State.quizIndex];
    const progressPercent = ((State.quizIndex) / quizList.length) * 100;

    container.innerHTML = `
      <div class="quiz-container">
        <div class="quiz-progress-bar">
          <div class="quiz-progress-fill" style="width:${progressPercent}%"></div>
        </div>

        <div class="glass-card quiz-question-card">
          <div class="quiz-question-number">Savol ${State.quizIndex + 1} / ${quizList.length}</div>
          <div class="quiz-question-text">${q.question}</div>
          <div class="quiz-options">
            ${q.options.map((opt, i) => `
              <button type="button" class="quiz-option" onclick="App.answerQuiz(${i}, ${q.correct}, this)">
                ${opt}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  answerQuiz(optIdx, correctIdx, btnEl) {
    const container = btnEl.closest('.quiz-options');
    const options = container.querySelectorAll('.quiz-option');
    options.forEach(o => o.style.pointerEvents = 'none');

    const correctText = options[correctIdx].textContent.trim();

    if (optIdx === correctIdx) {
      btnEl.classList.add('correct');
      State.quizScore++;
      this.toast(`✅ To'g'ri! (+10 XP)\nJavob: ${correctText}`, "xp");
    } else {
      btnEl.classList.add('wrong');
      options[correctIdx].classList.add('correct');
      this.toast(`❌ Noto'g'ri. To'g'ri javob: ${correctText}`, "error");
    }

    setTimeout(() => {
      State.quizIndex++;
      const quizList = State.currentTopic.quiz;

      if (State.quizIndex < quizList.length) {
        this.renderQuizQuestion(document.getElementById('module-content'));
      } else {
        const xpEarned = 20 + (State.quizScore * 15);
        this.completeModule('quiz', xpEarned, {
          title: 'Quiz yakunlandi! 🏆',
          subtitle: `${quizList.length} ta savoldan ${State.quizScore} tasini to'g'ri topdingiz.`
        });
      }
    }, 1500);
  },


  renderSpeedModule(container) {
    const words = State.currentTopic.speedWords || [];
    if (words.length === 0) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">⚡</span><p>Ushbu mavzu uchun speed game so'zlari yo'q.</p></div>`;
      return;
    }

    State.speedActive = false;
    State.speedTimeLeft = 60;
    State.speedScore = 0;
    State.speedWords = [...words].sort(() => Math.random() - 0.5);

    container.innerHTML = `
      <div class="speed-container">
        <div class="speed-stats">
          <div class="speed-stat">
            <div class="speed-stat-value" id="speed-timer-display">60</div>
            <div class="speed-stat-label">Soniya</div>
          </div>
          <div class="speed-stat">
            <div class="speed-stat-value" id="speed-score-display" style="color:var(--accent-blue)">0</div>
            <div class="speed-stat-label">To'g'ri so'zlar</div>
          </div>
        </div>

        <div class="speed-timer-bar">
          <div class="speed-timer-fill" id="speed-timer-fill" style="width:100%"></div>
        </div>

        <div class="glass-card speed-word-display" id="speed-word-box">
          <span style="color:var(--text-muted)">"Boshlash" tugmasini bosing!</span>
        </div>

        <input type="text" id="speed-input-field" class="speed-input" placeholder="So'zni shu yerga yozing..." disabled autocomplete="off" spellcheck="false">

        <div style="margin-top:20px">
          <button type="button" class="btn btn-primary btn-lg speed-start-btn" id="speed-start-btn" onclick="App.startSpeedGame()">
            ⚡ Boshlash!
          </button>
        </div>
      </div>
    `;
  },

  startSpeedGame() {
    if (State.speedActive) return;

    State.speedActive = true;
    State.speedTimeLeft = 60;
    State.speedScore = 0;

    const startBtn = document.getElementById('speed-start-btn');
    if (startBtn) startBtn.style.display = 'none';

    const input = document.getElementById('speed-input-field');
    if (input) {
      input.disabled = false;
      input.value = '';
      input.focus();

      input.oninput = () => {
        const typed = input.value.trim().toLowerCase();
        const target = State.speedCurrentWord.toLowerCase();

        if (typed === target) {
          State.speedScore++;
          const scoreDisp = document.getElementById('speed-score-display');
          if (scoreDisp) scoreDisp.textContent = State.speedScore;

          input.classList.add('correct');
          setTimeout(() => input.classList.remove('correct'), 300);
          input.value = '';
          this.nextSpeedWord();
        }
      };
    }

    this.nextSpeedWord();

    clearInterval(State.speedTimer);
    State.speedTimer = setInterval(() => {
      State.speedTimeLeft--;
      const timerDisp = document.getElementById('speed-timer-display');
      if (timerDisp) timerDisp.textContent = State.speedTimeLeft;

      const fill = document.getElementById('speed-timer-fill');
      if (fill) {
        const pct = (State.speedTimeLeft / 60) * 100;
        fill.style.width = `${pct}%`;

        if (pct < 30) fill.className = 'speed-timer-fill danger';
        else if (pct < 60) fill.className = 'speed-timer-fill warning';
      }

      if (State.speedTimeLeft <= 0) {
        clearInterval(State.speedTimer);
        this.endSpeedGame();
      }
    }, 1000);
  },

  nextSpeedWord() {
    if (State.speedWords.length === 0) {
      const orig = State.currentTopic.speedWords || [];
      State.speedWords = [...orig].sort(() => Math.random() - 0.5);
    }
    State.speedCurrentWord = State.speedWords.pop();
    const wordBox = document.getElementById('speed-word-box');
    if (wordBox) wordBox.textContent = State.speedCurrentWord;
  },

  endSpeedGame() {
    State.speedActive = false;
    const input = document.getElementById('speed-input-field');
    if (input) input.disabled = true;

    const xpEarned = State.speedScore * 10 + 20;

    this.completeModule('speed', xpEarned, {
      title: 'Speed Game tugadi! ⚡',
      subtitle: `60 soniyada ${State.speedScore} ta so'zni to'g'ri yozdingiz!`
    });
  },

  completeModule(moduleName, xpAmount, customResult) {
    if (!State.progress) return;

    this.addXP(xpAmount);

    if (!State.progress.completedTopics[State.currentTopic.id]) {
      State.progress.completedTopics[State.currentTopic.id] = {};
    }
    State.progress.completedTopics[State.currentTopic.id][moduleName] = true;

    State.progress.dailyCompleted = (State.progress.dailyCompleted || 0) + 1;
    Store.saveUserProgress(State.user.id, State.progress);

    const container = document.getElementById('module-content');
    if (!container) return;

    container.innerHTML = `
      <div class="results-container">
        <div class="glass-card results-card">
          <span class="results-icon">🌟</span>
          <h2 class="results-title">${customResult ? customResult.title : 'Modul yakunlandi!'}</h2>
          <p class="results-subtitle">${customResult ? customResult.subtitle : 'Ajoyib natija!'}</p>

          <div class="results-xp">
            ⚡ +${xpAmount} XP olindi!
          </div>

          <div class="results-buttons">
            <button type="button" class="btn btn-primary" onclick="App.switchModule('${moduleName}')">🔄 Qayta o'ynash</button>
            <button type="button" class="btn btn-success" onclick="App.backToLanguage()">📚 Boshqa darslar</button>
          </div>
        </div>
      </div>
    `;
  },

  addXP(amount) {
    State.progress.xp += amount;
    const oldLevel = State.progress.level;
    const newLevel = Math.floor(State.progress.xp / 100) + 1;

    if (newLevel > oldLevel) {
      State.progress.level = newLevel;
      this.showLevelUpModal(newLevel);
    }

    Store.saveUserProgress(State.user.id, State.progress);
  },

  showLevelUpModal(newLevel) {
    const textEl = document.getElementById('level-up-text');
    const overlay = document.getElementById('level-up-overlay');
    if (textEl) textEl.textContent = `Tabriklaymiz! Siz ${newLevel}-darajaga ko'tarildingiz! 🎉`;
    if (overlay) overlay.classList.add('active');
  },

  async showLeaderboard() {
    const container = document.getElementById('leaderboard-container');
    if (!container) return;
    const lb = await Store.getLeaderboard();

    const top3 = lb.slice(0, 3);

    container.innerHTML = `
      <div class="leaderboard-podium">
        ${top3[1] ? `
          <div class="glass-card podium-item">
            <div class="podium-rank">🥈</div>
            <div class="podium-avatar">🧑</div>
            <div class="podium-name">${top3[1].name}</div>
            <div class="podium-xp">⚡ ${top3[1].xp} XP</div>
          </div>
        ` : ''}

        ${top3[0] ? `
          <div class="glass-card podium-item">
            <div class="podium-rank">👑</div>
            <div class="podium-avatar">🧑</div>
            <div class="podium-name">${top3[0].name}</div>
            <div class="podium-xp">⚡ ${top3[0].xp} XP</div>
          </div>
        ` : ''}

        ${top3[2] ? `
          <div class="glass-card podium-item">
            <div class="podium-rank">🥉</div>
            <div class="podium-avatar">🧑</div>
            <div class="podium-name">${top3[2].name}</div>
            <div class="podium-xp">⚡ ${top3[2].xp} XP</div>
          </div>
        ` : ''}
      </div>

      <div class="leaderboard-list">
        ${lb.map((item, idx) => `
          <div class="leaderboard-item ${State.user && item.name === State.user.name ? 'you' : ''}">
            <span class="lb-rank">#${idx + 1}</span>
            <span class="lb-avatar">🧑</span>
            <span class="lb-name">${item.name} ${State.user && item.name === State.user.name ? '(Siz)' : ''}</span>
            <span class="lb-level">Lv ${item.level || 1}</span>
            <span class="lb-xp">⚡ ${item.xp} XP</span>
          </div>
        `).join('')}
      </div>
    `;

    this.showView('view-leaderboard');
  },

  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.textContent = message;
    container.appendChild(t);

    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(-10px)';
      setTimeout(() => t.remove(), 400);
    }, 3000);
  }
};

const TeacherPanel = {
  async init() {
    const user = State.user;
    if (!user || user.role !== 'teacher') return;

    const langData = LANGUAGES[user.language];
    if (!langData) return;

    const tName = document.getElementById('teacher-nav-name');
    const tBadge = document.getElementById('teacher-lang-badge');

    if (tName) tName.textContent = user.name;
    if (tBadge) tBadge.textContent = `${langData.flag} ${langData.name} (${langData.translationUz})`;

    await this.renderStats();
    await this.renderTopicsList();
  },

  async renderStats() {
    const user = State.user;
    const langId = user.language;
    const langData = LANGUAGES[langId];

    let totalDefaultTopics = 0;
    langData.levels.forEach(l => totalDefaultTopics += l.topics.length);

    const customTopics = await Store.getCustomTopics(langId);

    const stats = document.getElementById('teacher-stats');
    if (!stats) return;

    stats.innerHTML = `
      <div class="glass-card stat-card xp">
        <span class="stat-icon">${langData.flag}</span>
        <div class="stat-value">${langData.name}</div>
        <div class="stat-label">Biriktirilgan til</div>
      </div>
      <div class="glass-card stat-card level">
        <span class="stat-icon">📚</span>
        <div class="stat-value">${totalDefaultTopics + customTopics.length}</div>
        <div class="stat-label">Jami mavzular</div>
      </div>
      <div class="glass-card stat-card streak">
        <span class="stat-icon">✨</span>
        <div class="stat-value">${customTopics.length}</div>
        <div class="stat-label">Siz qo'shgan mavzular</div>
      </div>
    `;
  },

  async renderTopicsList() {
    const user = State.user;
    const langId = user.language;
    const langData = LANGUAGES[langId];
    const container = document.getElementById('teacher-topics-list');
    if (!container) return;
    container.innerHTML = '';

    langData.levels.forEach(lvl => {
      lvl.topics.forEach(top => {
        const item = document.createElement('div');
        item.className = 'teacher-topic-item';
        item.innerHTML = `
          <div class="teacher-topic-info">
            <span class="teacher-topic-icon">${top.icon || '📖'}</span>
            <div>
              <div class="teacher-topic-title">${top.title} ${top.titleUz ? `<span style="font-size:0.8rem;color:var(--text-secondary)">(${top.titleUz})</span>` : ''}</div>
              <div class="teacher-topic-level">Standart dars • ${lvl.name}</div>
            </div>
          </div>
          <div class="teacher-topic-actions">
            <button type="button" class="btn btn-danger btn-sm" onclick="TeacherPanel.deleteTopic('${top.id}')">🗑️ O'chirish</button>
          </div>
        `;
        container.appendChild(item);
      });
    });

    const customTopics = await Store.getCustomTopics(langId);
    customTopics.forEach(top => {
      const item = document.createElement('div');
      item.className = 'teacher-topic-item';
      item.innerHTML = `
        <div class="teacher-topic-info">
          <span class="teacher-topic-icon">${top.icon || '📖'}</span>
          <div>
            <div class="teacher-topic-title">${top.title} ${top.titleUz ? `<span style="font-size:0.8rem;color:var(--text-secondary)">(${top.titleUz})</span>` : ''}</div>
            <div class="teacher-topic-level">Siz yaratgan dars • ${top.level}</div>
          </div>
        </div>
        <div class="teacher-topic-actions">
          <button type="button" class="btn btn-danger btn-sm" onclick="TeacherPanel.deleteTopic('${top.id}')">🗑️ O'chirish</button>
        </div>
      `;
      container.appendChild(item);
    });
  },

  showAddForm() {
    const form = document.getElementById('add-topic-form');
    if (!form) return;
    form.style.display = 'block';
    form.scrollIntoView({ behavior: 'smooth' });

    document.getElementById('new-topic-title').value = '';
    document.getElementById('new-topic-desc').value = '';
    document.getElementById('new-topic-icon').value = '📖';

    document.getElementById('flashcards-list').innerHTML = '';
    this.addFlashcardField();
    this.addFlashcardField();

    document.getElementById('dialog-lines-list').innerHTML = '';
    document.getElementById('dialog-questions-list').innerHTML = '';
    this.addDialogLine('A', 'Person A', '');
    this.addDialogLine('B', 'Person B', '');
    this.addDialogQuestion();

    document.getElementById('quiz-list').innerHTML = '';
    this.addQuizField();
    this.addQuizField();

    document.getElementById('speed-words-input').value = '';
  },

  hideAddForm() {
    const form = document.getElementById('add-topic-form');
    if (form) form.style.display = 'none';
  },

  switchFormTab(tabId, btnEl) {
    document.querySelectorAll('.form-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.form-tab-content').forEach(c => c.classList.remove('active'));

    if (btnEl) btnEl.classList.add('active');
    const target = document.getElementById(tabId);
    if (target) target.classList.add('active');
  },

  addFlashcardField() {
    const container = document.getElementById('flashcards-list');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.innerHTML = `
      <div style="flex:1;display:flex;flex-direction:column;gap:8px">
        <input type="text" class="form-input fc-front" placeholder="Old tomoni (So'z)">
        <input type="text" class="form-input fc-back" placeholder="Orqa tomoni (Ma'nosi)">
        <input type="text" class="form-input fc-backuz" placeholder="O'zbekcha tarjimasi (ixtiyoriy)">
        <input type="text" class="form-input fc-example" placeholder="Misol jumlasi (ixtiyoriy)">
      </div>
      <button type="button" class="remove-item-btn" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
  },

  addDialogLine(defaultSpeaker = 'A', defaultName = '', defaultText = '') {
    const container = document.getElementById('dialog-lines-list');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.innerHTML = `
      <select class="form-input dl-speaker" style="width:70px">
        <option value="A" ${defaultSpeaker === 'A' ? 'selected' : ''}>A</option>
        <option value="B" ${defaultSpeaker === 'B' ? 'selected' : ''}>B</option>
      </select>
      <input type="text" class="form-input dl-name" placeholder="Ism" value="${defaultName}" style="width:120px">
      <input type="text" class="form-input dl-text" placeholder="Gap matni" value="${defaultText}" style="flex:1">
      <button type="button" class="remove-item-btn" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
  },

  addDialogQuestion() {
    const container = document.getElementById('dialog-questions-list');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.innerHTML = `
      <div style="flex:1;display:flex;flex-direction:column;gap:8px">
        <input type="text" class="form-input dq-text" placeholder="Savol matni">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <input type="text" class="form-input dq-opt0" placeholder="Variant 1 (To'g'ri!)">
          <input type="text" class="form-input dq-opt1" placeholder="Variant 2">
          <input type="text" class="form-input dq-opt2" placeholder="Variant 3">
          <input type="text" class="form-input dq-opt3" placeholder="Variant 4">
        </div>
      </div>
      <button type="button" class="remove-item-btn" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
  },

  addQuizField() {
    const container = document.getElementById('quiz-list');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'dynamic-item';
    div.innerHTML = `
      <div style="flex:1;display:flex;flex-direction:column;gap:8px">
        <input type="text" class="form-input qz-text" placeholder="Quiz savoli">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <input type="text" class="form-input qz-opt0" placeholder="Variant 1 (To'g'ri javob!)">
          <input type="text" class="form-input qz-opt1" placeholder="Variant 2">
          <input type="text" class="form-input qz-opt2" placeholder="Variant 3">
          <input type="text" class="form-input qz-opt3" placeholder="Variant 4">
        </div>
      </div>
      <button type="button" class="remove-item-btn" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(div);
  },

  async saveTopic() {
    const title = document.getElementById('new-topic-title').value.trim();
    const level = document.getElementById('new-topic-level').value;
    const desc = document.getElementById('new-topic-desc').value.trim();
    const icon = document.getElementById('new-topic-icon').value.trim() || '📖';

    if (!title) {
      App.toast("Mavzu nomini kiriting!", "error");
      return;
    }

    const flashcards = [];
    document.querySelectorAll('#flashcards-list .dynamic-item').forEach(item => {
      const front = item.querySelector('.fc-front').value.trim();
      const back = item.querySelector('.fc-back').value.trim();
      const backUzInput = item.querySelector('.fc-backuz');
      const backUz = backUzInput ? backUzInput.value.trim() : '';
      const example = item.querySelector('.fc-example').value.trim();
      if (front && back) {
        flashcards.push({ front, back, backUz, example });
      }
    });

    const dialogLines = [];
    document.querySelectorAll('#dialog-lines-list .dynamic-item').forEach(item => {
      const speaker = item.querySelector('.dl-speaker').value;
      const name = item.querySelector('.dl-name').value.trim();
      const text = item.querySelector('.dl-text').value.trim();
      if (text) {
        dialogLines.push({ speaker, name, text });
      }
    });

    const dialogQuestions = [];
    document.querySelectorAll('#dialog-questions-list .dynamic-item').forEach(item => {
      const qText = item.querySelector('.dq-text').value.trim();
      const o0 = item.querySelector('.dq-opt0').value.trim();
      const o1 = item.querySelector('.dq-opt1').value.trim();
      const o2 = item.querySelector('.dq-opt2').value.trim();
      const o3 = item.querySelector('.dq-opt3').value.trim();
      if (qText && o0 && o1) {
        const opts = [o0, o1];
        if (o2) opts.push(o2);
        if (o3) opts.push(o3);
        dialogQuestions.push({ question: qText, options: opts, correct: 0 });
      }
    });

    const quiz = [];
    document.querySelectorAll('#quiz-list .dynamic-item').forEach(item => {
      const qText = item.querySelector('.qz-text').value.trim();
      const o0 = item.querySelector('.qz-opt0').value.trim();
      const o1 = item.querySelector('.qz-opt1').value.trim();
      const o2 = item.querySelector('.qz-opt2').value.trim();
      const o3 = item.querySelector('.qz-opt3').value.trim();
      if (qText && o0 && o1) {
        const opts = [o0, o1];
        if (o2) opts.push(o2);
        if (o3) opts.push(o3);
        quiz.push({ question: qText, options: opts, correct: 0 });
      }
    });

    const rawSpeed = document.getElementById('speed-words-input').value.trim();
    const speedWords = rawSpeed ? rawSpeed.split(',').map(w => w.trim()).filter(Boolean) : [];

    const teacherLang = State.user.language;

    const videoUrlInput = document.getElementById('video-url-input');
    const videoTitleInput = document.getElementById('video-title-input');
    const videoDescInput = document.getElementById('video-desc-input');

    const videoUrl = videoUrlInput ? videoUrlInput.value.trim() : '';
    const videoTitle = videoTitleInput ? videoTitleInput.value.trim() : '';
    const videoDesc = videoDescInput ? videoDescInput.value.trim() : '';

    const videoLesson = videoUrl ? {
      title: videoTitle || title,
      embedUrl: App.formatYoutubeEmbedUrl(videoUrl),
      description: videoDesc || desc,
      notes: ["Videoni diqqat bilan tomosha qiling va mashqlarni bajaring."]
    } : null;


    const payload = {
      teacher_id: State.user.id,
      language: teacherLang,
      level,
      title,
      description: desc,
      icon,
      content: {
        videoLesson,
        flashcards,
        dialog: { title, lines: dialogLines, questions: dialogQuestions },
        quiz,
        speedWords
      }
    };


    try {
      const res = await fetch(`${API_BASE}/api/teacher/add-topic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok && data.success) {
        App.toast("Yangi mavzu saqlandi! 🎉", "success");
        this.hideAddForm();
        await this.renderStats();
        await this.renderTopicsList();
      } else {
        App.toast(data.message || "Xatolik yuz berdi", "error");
      }
    } catch(e) {
      const newTopic = {
        id: `custom_${Date.now()}`,
        title,
        level,
        description: desc,
        icon,
        flashcards,
        dialog: { title, lines: dialogLines, questions: dialogQuestions },
        quiz,
        speedWords
      };
      const allCustoms = JSON.parse(localStorage.getItem('lq_custom_topics') || '{}');
      if (!allCustoms[teacherLang]) allCustoms[teacherLang] = [];
      allCustoms[teacherLang].push(newTopic);
      localStorage.setItem('lq_custom_topics', JSON.stringify(allCustoms));

      App.toast("Yangi mavzu saqlandi! 🎉", "success");
      this.hideAddForm();
      await this.renderStats();
      await this.renderTopicsList();
    }
  },

  async deleteTopic(topicId) {
    const modal = document.getElementById('delete-modal');
    if (modal) modal.classList.add('active');

    const confirmBtn = document.getElementById('confirm-delete-btn');
    if (confirmBtn) {
      confirmBtn.onclick = async () => {
        const teacherLang = State.user.language;
        try {
          await fetch(`${API_BASE}/api/teacher/delete-topic/${topicId}`, { method: 'DELETE' });
        } catch(e) {}

        try {
          const allCustoms = JSON.parse(localStorage.getItem('lq_custom_topics') || '{}');
          if (allCustoms[teacherLang]) {
            allCustoms[teacherLang] = allCustoms[teacherLang].filter(t => t.id !== topicId);
            localStorage.setItem('lq_custom_topics', JSON.stringify(allCustoms));
          }

          if (LANGUAGES[teacherLang]) {
            LANGUAGES[teacherLang].levels.forEach(lvl => {
              lvl.topics = lvl.topics.filter(t => t.id !== topicId);
            });
          }
        } catch(e) {}

        TeacherPanel.closeDeleteModal();
        App.toast("Mavzu o'chirildi! 🗑️", "info");
        await TeacherPanel.renderStats();
        await TeacherPanel.renderTopicsList();
      };
    }
  },

  closeDeleteModal() {
    const modal = document.getElementById('delete-modal');
    if (modal) modal.classList.remove('active');
  }
};

window.Store = Store;
window.State = State;
window.App = App;
window.TeacherPanel = TeacherPanel;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}
