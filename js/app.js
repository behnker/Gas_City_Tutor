(function () {
  'use strict';

  window.GCT = window.GCT || {};

  const STORAGE_KEY = 'gas_city_tutor_state_v2';
  const LEGACY_STORAGE_KEY = 'gas_city_tutor_state_v1';

  const utils = window.GCT.utils;
  const escapeHtml = utils.escapeHtml;
  const formatInlineCode = utils.formatInlineCode;
  const showToast = utils.showToast;
  const copyText = utils.copyText;

  function getCurriculum() {
    return window.GCT.CURRICULUM || { TRACKS: [], LESSONS: [], renderLessonWidget: function () {} };
  }

  function getReference() {
    return window.GCT.REFERENCE || {
      CLI_COMMANDS: [],
      WORKFLOW_TEMPLATES: [{ id: 'sling-formula', label: 'Sling Task with Formula' }],
      buildWorkflowSnippet: function () { return ''; },
      QUIZ_QUESTIONS: [],
      GUIDED_LABS: []
    };
  }

  function getPlaybooks() {
    return window.GCT.PLAYBOOKS || { MISSIONS: [], mountPlaybookWizard: function () {} };
  }

  function getCaseStudies() {
    return window.GCT.CASE_STUDIES || { CATEGORIES: ['All'], STUDIES: [], mountCaseStudies: function () {} };
  }

  function getFieldGuide() {
    return window.GCT.FIELD_GUIDE || { CATEGORIES: ['All'], ITEMS: [], mountFieldGuide: function () {} };
  }

  function getSimulators() {
    return window.GCT.SIMULATORS || { mountSimulators: function () {} };
  }

  function getTerminal() {
    return window.GCT.TERMINAL || { MISSIONS: [], mountTerminalSandbox: function () {} };
  }

  function defaultState() {
    const lessons = getCurriculum().LESSONS;
    const firstId = lessons.length > 0 ? lessons[0].id : 'welcome';
    return {
      activeTab: 'lessons',
      activeTrackId: 'all',
      activeLessonId: firstId,
      completedLessons: [],
      completedMissions: [],
      quizCurrent: 0,
      quizAnswers: {},
      quizBestScore: 0,
      quizAttempts: 0,
      completedLabs: []
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return Object.assign(base, parsed || {}, {
        completedLessons: Array.isArray(parsed && parsed.completedLessons) ? parsed.completedLessons : [],
        completedMissions: Array.isArray(parsed && parsed.completedMissions) ? parsed.completedMissions : [],
        completedLabs: Array.isArray(parsed && parsed.completedLabs) ? parsed.completedLabs : [],
        quizAnswers: (parsed && typeof parsed.quizAnswers === 'object' && parsed.quizAnswers) ? parsed.quizAnswers : {}
      });
    } catch (err) {
      return base;
    }
  }

  const VALID_TABS = [
    'lessons',
    'playbooks',
    'case-studies',
    'simulators',
    'terminal',
    'field-guide',
    'cli',
    'quiz',
    'labs'
  ];

  let state = loadState();
  let activeCliCat = 'All';
  let cliQuery = '';
  let isApplyingHashRoute = false;
  let lastSyncedHash = '';

  function safeDecodeURIComponent(str) {
    try {
      return decodeURIComponent(str);
    } catch (err) {
      return str;
    }
  }

  function parseHashRoute(hashStr) {
    if (typeof hashStr !== 'string') return null;
    const cleaned = hashStr.trim().replace(/^#\/?/, '').trim();
    if (!cleaned) return null;

    const eqIdx = cleaned.indexOf('=');
    if (eqIdx < 0) {
      const tab = cleaned.toLowerCase();
      if (VALID_TABS.includes(tab)) {
        return { tab: tab };
      }
      return null;
    }

    const key = cleaned.slice(0, eqIdx).trim().toLowerCase();
    const val = safeDecodeURIComponent(cleaned.slice(eqIdx + 1)).trim();

    if (key === 'lesson') {
      return val ? { tab: 'lessons', lessonId: val } : { tab: 'lessons' };
    }
    if (key === 'track') {
      return val ? { tab: 'lessons', trackId: val } : { tab: 'lessons' };
    }
    if (key === 'cli') {
      return { tab: 'cli', cliQuery: val };
    }
    if (key === 'quiz') {
      if (!/^\d+$/.test(val)) return null;
      const num = parseInt(val, 10);
      const questions = getReference().QUIZ_QUESTIONS || [];
      const maxQuiz = questions.length > 0 ? questions.length : 12;
      if (num >= 1 && num <= maxQuiz) {
        return { tab: 'quiz', quizIndex: num - 1, quizNumber: num };
      }
      return null;
    }

    return null;
  }

  function buildCurrentHash() {
    const tab = state.activeTab || 'lessons';
    if (tab === 'lessons' && state.activeLessonId) {
      return '#lesson=' + encodeURIComponent(state.activeLessonId);
    }
    if (tab === 'cli' && typeof cliQuery === 'string' && cliQuery.trim()) {
      return '#cli=' + encodeURIComponent(cliQuery.trim());
    }
    return '#' + tab;
  }

  function syncUrlHash() {
    if (isApplyingHashRoute) return;
    if (typeof window === 'undefined' || !window.location) return;
    const newHash = buildCurrentHash();
    if (window.location.hash === newHash) return;
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        lastSyncedHash = '';
        window.history.replaceState(null, '', newHash);
        return;
      }
    } catch (err) {
      // Fallback to location.hash when replaceState is restricted
    }
    try {
      lastSyncedHash = newHash;
      window.location.hash = newHash;
    } catch (err) {
      lastSyncedHash = '';
    }
  }

  function applyHashRoute(hashStr) {
    const route = parseHashRoute(hashStr);
    if (!route) return false;

    isApplyingHashRoute = true;
    try {
      if (route.lessonId) {
        const lessons = getCurriculum().LESSONS || [];
        const found = lessons.find(function (l) { return l.id === route.lessonId; });
        if (found) {
          state.activeLessonId = found.id;
          saveState();
          renderTrackStrip();
          renderLessonSidebar();
          renderLessonContent();
        }
        setActiveTab('lessons', { skipHashSync: true });
      } else if (route.trackId) {
        const lessons = getCurriculum().LESSONS || [];
        const firstInTrack = lessons.find(function (l) { return l.trackId === route.trackId; });
        if (firstInTrack) {
          state.activeTrackId = route.trackId;
          state.activeLessonId = firstInTrack.id;
          saveState();
          renderTrackStrip();
          renderLessonSidebar();
          renderLessonContent();
        }
        setActiveTab('lessons', { skipHashSync: true });
      } else if (route.tab === 'cli' && typeof route.cliQuery === 'string') {
        cliQuery = route.cliQuery;
        activeCliCat = 'All';
        const searchEl = document.getElementById('cli-search');
        if (searchEl) searchEl.value = cliQuery;
        renderCliCategories();
        renderCliGrid();
        setActiveTab('cli', { skipHashSync: true });
      } else if (route.tab === 'quiz' && typeof route.quizIndex === 'number') {
        const questions = getReference().QUIZ_QUESTIONS || [];
        if (questions.length > 0 && route.quizIndex >= 0 && route.quizIndex < questions.length) {
          state.quizCurrent = route.quizIndex;
          saveState();
          renderQuiz();
        }
        setActiveTab('quiz', { skipHashSync: true });
      } else {
        setActiveTab(route.tab, { skipHashSync: true });
      }
    } finally {
      isApplyingHashRoute = false;
    }

    return true;
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore quota / private browsing errors
    }
  }

  function computeQuizScore(answersObj) {
    const questions = getReference().QUIZ_QUESTIONS;
    let score = 0;
    questions.forEach(function (q, idx) {
      if (answersObj && answersObj[idx] === q.correct) score += 1;
    });
    return score;
  }

  function updateMetrics() {
    const lessons = getCurriculum().LESSONS;
    const questions = getReference().QUIZ_QUESTIONS;
    const labs = getReference().GUIDED_LABS;
    const missions = getTerminal().MISSIONS;
    const commands = getReference().CLI_COMMANDS;
    const fieldItems = getFieldGuide().ITEMS;
    const playbooks = getPlaybooks().MISSIONS;
    const caseStudies = getCaseStudies().STUDIES;

    const validLessonIds = new Set(lessons.map(function (l) { return l.id; }));
    const lessonsDone = state.completedLessons.filter(function (id) { return validLessonIds.has(id); }).length;
    const totalLessons = lessons.length || 1;

    const validMissionIds = new Set(missions.map(function (m) { return m.id; }));
    const missionsDone = state.completedMissions.filter(function (id) { return validMissionIds.has(id); }).length;
    const totalMissions = missions.length || 0;

    const quizBest = Math.min(state.quizBestScore || 0, questions.length);
    const totalQuiz = questions.length || 1;

    const allLabStepIds = new Set();
    labs.forEach(function (lab) {
      (lab.steps || []).forEach(function (s) { allLabStepIds.add(s.id); });
    });
    const labsDone = state.completedLabs.filter(function (id) { return allLabStepIds.has(id); }).length;
    const totalLabs = allLabStepIds.size || 0;

    const denom = lessons.length + totalMissions + questions.length + totalLabs;
    const numer = lessonsDone + missionsDone + quizBest + labsDone;
    const pct = denom > 0 ? Math.round((numer / denom) * 100) : 0;

    document.getElementById('pill-lessons').innerHTML = '<span class="dot dot-neon"></span>Lessons: ' + lessonsDone + '/' + lessons.length;
    document.getElementById('pill-missions').innerHTML = '<span class="dot dot-carbon"></span>Sandbox: ' + missionsDone + '/' + totalMissions;
    document.getElementById('pill-quiz').innerHTML = '<span class="dot dot-hydrogen"></span>Quiz Best: ' + quizBest + '/' + questions.length;
    document.getElementById('pill-labs').innerHTML = '<span class="dot dot-amber"></span>Labs: ' + labsDone + '/' + totalLabs;

    document.getElementById('badge-lessons').textContent = lessonsDone + '/' + lessons.length;
    const pbBadge = document.getElementById('badge-playbooks');
    if (pbBadge) pbBadge.textContent = (playbooks.length || 4) + ' Goals';
    const csBadge = document.getElementById('badge-case-studies');
    if (csBadge) csBadge.textContent = (caseStudies.length || 6) + ' Builds';
    const simBadge = document.getElementById('badge-simulators');
    if (simBadge) simBadge.textContent = '5 Sims';
    const termBadge = document.getElementById('badge-terminal');
    if (termBadge) termBadge.textContent = missionsDone + '/' + totalMissions;
    const fgBadge = document.getElementById('badge-field-guide');
    if (fgBadge) fgBadge.textContent = String(fieldItems.length || 'DO/DON\'T');
    document.getElementById('badge-cli').textContent = String(commands.length);
    document.getElementById('badge-quiz').textContent = quizBest + '/' + questions.length;
    document.getElementById('badge-labs').textContent = labsDone + '/' + totalLabs;

    document.getElementById('overall-pct').textContent = pct + '%';
    document.getElementById('overall-fill').style.width = pct + '%';
    document.getElementById('overall-detail').textContent =
      pct === 100 && denom > 0
        ? 'Gas City Master! Every lesson, sandbox mission, quiz scenario, and lab completed.'
        : lessonsDone + '/' + totalLessons + ' lessons · ' + missionsDone + '/' + totalMissions + ' sandbox missions · ' + quizBest + '/' + totalQuiz + ' quiz · ' + labsDone + '/' + totalLabs + ' lab steps';
  }

  function setActiveTab(tabId, opts) {
    state.activeTab = tabId;
    saveState();
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      const isMatch = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    document.querySelectorAll('.view-panel').forEach(function (panel) {
      panel.classList.toggle('active', panel.id === 'panel-' + tabId);
    });
    if (!(opts && opts.skipHashSync)) {
      syncUrlHash();
    }
  }

  const appApi = {
    getState: function () { return state; },
    navigateToTab: function (tabId, lessonId) {
      if (lessonId) {
        state.activeLessonId = lessonId;
        renderTrackStrip();
        renderLessonSidebar();
        renderLessonContent();
      }
      setActiveTab(tabId);
    },
    completeSandboxMission: function (missionId) {
      if (!state.completedMissions.includes(missionId)) {
        state.completedMissions.push(missionId);
        saveState();
        updateMetrics();
        showToast('Sandbox Mission Complete: ' + missionId);
        return true;
      }
      return false;
    },
    utils: utils
  };

  /* ---------------- TRACKS & LESSONS ---------------- */
  function renderTrackStrip() {
    const wrap = document.getElementById('track-strip');
    if (!wrap) return;
    const curr = getCurriculum();
    const tracks = curr.TRACKS || [];
    const lessons = curr.LESSONS || [];
    if (tracks.length === 0) {
      wrap.innerHTML = '';
      return;
    }

    const activeLesson = lessons.find(function (l) { return l.id === state.activeLessonId; }) || lessons[0];
    const currentTrackId = activeLesson ? activeLesson.trackId : tracks[0].id;

    wrap.innerHTML = tracks.map(function (t) {
      const trackLessons = lessons.filter(function (l) { return l.trackId === t.id; });
      const doneCount = trackLessons.filter(function (l) { return state.completedLessons.includes(l.id); }).length;
      const isActive = currentTrackId === t.id;
      return (
        '<button class="track-card ' + (isActive ? 'active' : '') + '" data-track-jump="' + escapeHtml(t.id) + '" type="button">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">' +
            '<span class="lesson-kicker" style="margin:0;">' + escapeHtml(t.num) + '</span>' +
            '<span class="tag ' + (doneCount === trackLessons.length && trackLessons.length > 0 ? 'tag-hydrogen' : 'tag-neon') + '">' +
              doneCount + '/' + trackLessons.length + ' · ' + escapeHtml(t.badge || '') +
            '</span>' +
          '</div>' +
          '<div style="font-weight:700;font-size:0.93rem;margin-bottom:4px;">' + escapeHtml(t.title) + '</div>' +
          '<div style="font-size:0.78rem;color:var(--text-2);">' + escapeHtml(t.desc || '') + '</div>' +
        '</button>'
      );
    }).join('');

    wrap.querySelectorAll('[data-track-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tid = btn.getAttribute('data-track-jump');
        const firstInTrack = lessons.find(function (l) { return l.trackId === tid; });
        if (firstInTrack) {
          state.activeLessonId = firstInTrack.id;
          saveState();
          renderTrackStrip();
          renderLessonSidebar();
          renderLessonContent();
          syncUrlHash();
        }
      });
    });
  }

  function renderLessonSidebar() {
    const container = document.getElementById('lesson-sidebar');
    if (!container) return;
    const curr = getCurriculum();
    const tracks = curr.TRACKS || [];
    const lessons = curr.LESSONS || [];

    if (tracks.length > 0) {
      container.innerHTML = tracks.map(function (track) {
        const group = lessons.filter(function (l) { return l.trackId === track.id; });
        return (
          '<div class="sidebar-track-heading">' + escapeHtml(track.num + ' · ' + track.title) + '</div>' +
          group.map(function (lesson) {
            const isDone = state.completedLessons.includes(lesson.id);
            const isActive = state.activeLessonId === lesson.id;
            return (
              '<button class="lesson-nav-btn ' + (isActive ? 'active' : '') + '" data-lesson-id="' + escapeHtml(lesson.id) + '" type="button">' +
                '<div class="lesson-nav-meta">' +
                  '<span class="lesson-nav-title">' + escapeHtml(lesson.num) + '. ' + escapeHtml(lesson.title) + '</span>' +
                  '<span class="lesson-nav-sub">' + escapeHtml(lesson.subtitle || '') + '</span>' +
                '</div>' +
                '<span class="check-pill ' + (isDone ? 'done' : '') + '">' + (isDone ? 'DONE' : (lesson.estMinutes ? lesson.estMinutes + 'm' : 'OPEN')) + '</span>' +
              '</button>'
            );
          }).join('')
        );
      }).join('');
    } else {
      container.innerHTML = lessons.map(function (lesson) {
        const isDone = state.completedLessons.includes(lesson.id);
        const isActive = state.activeLessonId === lesson.id;
        return (
          '<button class="lesson-nav-btn ' + (isActive ? 'active' : '') + '" data-lesson-id="' + escapeHtml(lesson.id) + '" type="button">' +
            '<div class="lesson-nav-meta">' +
              '<span class="lesson-nav-title">' + escapeHtml(lesson.num) + '. ' + escapeHtml(lesson.title) + '</span>' +
              '<span class="lesson-nav-sub">' + escapeHtml(lesson.subtitle || '') + '</span>' +
            '</div>' +
            '<span class="check-pill ' + (isDone ? 'done' : '') + '">' + (isDone ? 'DONE' : 'OPEN') + '</span>' +
          '</button>'
        );
      }).join('');
    }

    container.querySelectorAll('.lesson-nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeLessonId = btn.getAttribute('data-lesson-id');
        saveState();
        renderTrackStrip();
        renderLessonSidebar();
        renderLessonContent();
        syncUrlHash();
      });
    });
  }

  function renderLessonContent() {
    const container = document.getElementById('lesson-content');
    if (!container) return;
    const curr = getCurriculum();
    const lessons = curr.LESSONS || [];
    if (lessons.length === 0) {
      container.innerHTML = '<p>Loading curriculum...</p>';
      return;
    }

    let idx = lessons.findIndex(function (l) { return l.id === state.activeLessonId; });
    if (idx < 0) {
      idx = 0;
      state.activeLessonId = lessons[0].id;
    }
    const lesson = lessons[idx];
    const isDone = state.completedLessons.includes(lesson.id);
    const track = (curr.TRACKS || []).find(function (t) { return t.id === lesson.trackId; });

    const whyHtml = lesson.whyItMatters
      ? '<div class="why-box"><strong>Why this matters:</strong> ' + formatInlineCode(lesson.whyItMatters) + '</div>'
      : '';

    const takeawaysHtml = Array.isArray(lesson.keyTakeaways) && lesson.keyTakeaways.length > 0
      ? (
        '<div style="margin:14px 0 10px;">' +
          '<div class="lesson-kicker" style="margin-bottom:4px;">Key Takeaways</div>' +
          '<ul class="takeaways-list">' +
            lesson.keyTakeaways.map(function (item) {
              return '<li>' + formatInlineCode(item) + '</li>';
            }).join('') +
          '</ul>' +
        '</div>'
      )
      : '';

    const callout = lesson.callout || { type: 'info', title: 'Pro Tip', text: '' };

    container.innerHTML =
      '<div class="lesson-header">' +
        '<div>' +
          '<div class="lesson-kicker">' +
            (track ? escapeHtml(track.num) + ' · ' : '') +
            'Lesson ' + escapeHtml(lesson.num) + ' of ' + String(lessons.length).padStart(2, '0') +
            (lesson.estMinutes ? ' · ~' + escapeHtml(lesson.estMinutes) + ' min' : '') +
          '</div>' +
          '<h2>' + escapeHtml(lesson.title) + '</h2>' +
          '<div class="tag-row">' +
            (lesson.tags || []).map(function (t) { return '<span class="tag tag-neon">' + escapeHtml(t) + '</span>'; }).join('') +
          '</div>' +
        '</div>' +
        '<button class="btn ' + (isDone ? 'btn-success' : 'btn-primary') + '" id="toggle-lesson-done" type="button">' +
          (isDone ? '✓ Completed' : 'Mark Lesson Complete') +
        '</button>' +
      '</div>' +
      whyHtml +
      '<p style="margin:0 0 14px;color:var(--text-1);font-size:0.95rem;">' + formatInlineCode(lesson.summary || '') + '</p>' +
      takeawaysHtml +
      '<div id="lesson-widget-mount"></div>' +
      '<div style="margin:16px 0;">' +
        '<div class="lesson-kicker" style="margin-bottom:6px;">Essential Command</div>' +
        '<div class="cmd-code-wrap">' +
          '<pre><code>' + escapeHtml(lesson.command || '') + '</code></pre>' +
          '<button class="btn btn-sm copy-btn" id="lesson-copy-cmd" type="button">Copy</button>' +
        '</div>' +
      '</div>' +
      '<div class="callout callout-' + escapeHtml(callout.type || 'info') + '">' +
        '<strong>' + formatInlineCode(callout.title || 'Note') + ':</strong> ' + formatInlineCode(callout.text || '') +
      '</div>' +
      '<div class="lesson-footer">' +
        '<button class="btn" id="lesson-prev" type="button" ' + (idx <= 0 ? 'disabled' : '') + '>← Previous Lesson</button>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button class="btn" id="lesson-try-terminal" type="button">Practice in Sandbox</button>' +
          '<button class="btn btn-primary" id="lesson-next" type="button">' +
            (idx < lessons.length - 1 ? 'Next Lesson →' : 'Take Mastery Quiz →') +
          '</button>' +
        '</div>' +
      '</div>';

    const widgetMount = document.getElementById('lesson-widget-mount');
    if (widgetMount && typeof curr.renderLessonWidget === 'function') {
      curr.renderLessonWidget(widgetMount, lesson, appApi);
    }

    document.getElementById('toggle-lesson-done').addEventListener('click', function () {
      if (state.completedLessons.includes(lesson.id)) {
        state.completedLessons = state.completedLessons.filter(function (id) { return id !== lesson.id; });
      } else {
        state.completedLessons.push(lesson.id);
        showToast('Completed: ' + lesson.title);
      }
      saveState();
      updateMetrics();
      renderTrackStrip();
      renderLessonSidebar();
      renderLessonContent();
    });

    document.getElementById('lesson-copy-cmd').addEventListener('click', function (e) {
      copyText(lesson.command || '', e.currentTarget);
    });

    const tryTermBtn = document.getElementById('lesson-try-terminal');
    if (tryTermBtn) {
      tryTermBtn.addEventListener('click', function () {
        setActiveTab('terminal');
      });
    }

    const prevBtn = document.getElementById('lesson-prev');
    if (prevBtn && idx > 0) {
      prevBtn.addEventListener('click', function () {
        state.activeLessonId = lessons[idx - 1].id;
        saveState();
        renderTrackStrip();
        renderLessonSidebar();
        renderLessonContent();
        syncUrlHash();
      });
    }

    document.getElementById('lesson-next').addEventListener('click', function () {
      if (idx < lessons.length - 1) {
        state.activeLessonId = lessons[idx + 1].id;
        saveState();
        renderTrackStrip();
        renderLessonSidebar();
        renderLessonContent();
        syncUrlHash();
      } else {
        setActiveTab('quiz');
      }
    });
  }

  /* ---------------- CLI CHEAT SHEET & WORKFLOW BUILDER ---------------- */
  function populateBuilderTemplates() {
    const sel = document.getElementById('builder-template');
    if (!sel) return;
    const templates = getReference().WORKFLOW_TEMPLATES || [
      { id: 'sling-formula', label: 'Sling Task with Formula' }
    ];
    const prev = sel.value || 'sling-formula';
    sel.innerHTML = templates.map(function (t) {
      return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.label) + '</option>';
    }).join('');
    if (templates.some(function (t) { return t.id === prev; })) {
      sel.value = prev;
    }
  }

  function buildWorkflowSnippet() {
    const ref = getReference();
    const tplEl = document.getElementById('builder-template');
    const rigEl = document.getElementById('builder-rig');
    const agentEl = document.getElementById('builder-agent');
    const formulaEl = document.getElementById('builder-formula');
    const taskEl = document.getElementById('builder-task');
    return ref.buildWorkflowSnippet({
      template: (tplEl && tplEl.value) || 'sling-formula',
      rig: ((rigEl && rigEl.value) || 'Gas_City_Tutor').trim(),
      agent: (agentEl && agentEl.value) || 'agy-neon',
      formula: (formulaEl && formulaEl.value) || 'mol-do-work',
      task: ((taskEl && taskEl.value) || 'Implement feature').trim()
    });
  }

  function renderBuilder() {
    const out = document.getElementById('builder-output');
    if (out) out.textContent = buildWorkflowSnippet();
  }

  function getFilteredCommands(qOverride, catOverride) {
    if (typeof qOverride === 'string') cliQuery = qOverride;
    if (typeof catOverride === 'string') activeCliCat = catOverride;
    const commands = getReference().CLI_COMMANDS || [];
    const q = cliQuery.trim().toLowerCase();
    return commands.filter(function (item) {
      if (activeCliCat !== 'All' && item.cat !== activeCliCat) return false;
      if (!q) return true;
      const hay = (item.title + ' ' + item.cmd + ' ' + item.desc + ' ' + item.cat + ' ' + (item.tags || []).join(' ')).toLowerCase();
      return hay.includes(q);
    });
  }

  function renderCliCategories() {
    const commands = getReference().CLI_COMMANDS || [];
    const cats = ['All'].concat(Array.from(new Set(commands.map(function (c) { return c.cat; }))));
    const wrap = document.getElementById('cli-categories');
    if (!wrap) return;
    wrap.innerHTML = cats.map(function (c) {
      return '<button class="pill-btn ' + (activeCliCat === c ? 'active' : '') + '" data-cli-cat="' + escapeHtml(c) + '" type="button">' + escapeHtml(c) + '</button>';
    }).join('');

    wrap.querySelectorAll('[data-cli-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCliCat = btn.getAttribute('data-cli-cat');
        renderCliCategories();
        renderCliGrid();
      });
    });
  }

  function renderCliGrid() {
    const commands = getReference().CLI_COMMANDS || [];
    const list = getFilteredCommands();
    const countEl = document.getElementById('cli-count-label');
    if (countEl) countEl.textContent = 'Showing ' + list.length + ' of ' + commands.length + ' commands';
    const grid = document.getElementById('cli-grid');
    if (!grid) return;

    if (list.length === 0) {
      grid.innerHTML = '<div class="callout callout-warn" style="grid-column:1/-1;">No commands matched "<strong>' + escapeHtml(cliQuery) + '</strong>". Try searching for <code>init</code>, <code>hook</code>, <code>sling</code>, <code>order</code>, <code>converge</code>, <code>convoy</code>, <code>dolt</code>, or <code>agy-gc</code>.</div>';
      return;
    }

    grid.innerHTML = list.map(function (item) {
      return (
        '<div class="cmd-card" data-cmd-id="' + escapeHtml(item.id) + '">' +
          '<div class="cmd-card-head">' +
            '<h3>' + escapeHtml(item.title) + '</h3>' +
            '<span class="tag tag-neon">' + escapeHtml(item.cat) + '</span>' +
          '</div>' +
          '<p>' + formatInlineCode(item.desc) + '</p>' +
          '<div class="cmd-code-wrap">' +
            '<pre><code>' + escapeHtml(item.cmd) + '</code></pre>' +
            '<button class="btn btn-sm copy-btn" data-copy-cmd="' + escapeHtml(item.id) + '" type="button">Copy</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    grid.querySelectorAll('[data-copy-cmd]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-copy-cmd');
        const found = commands.find(function (c) { return c.id === id; });
        if (found) copyText(found.cmd, btn);
      });
    });
  }

  /* ---------------- MASTERY QUIZ ---------------- */
  function renderQuiz() {
    const questions = getReference().QUIZ_QUESTIONS || [];
    if (questions.length === 0) return;

    const idx = Math.max(0, Math.min(questions.length - 1, state.quizCurrent || 0));
    state.quizCurrent = idx;
    const q = questions[idx];
    const chosen = state.quizAnswers[idx];
    const answeredCount = Object.keys(state.quizAnswers).filter(function (k) {
      return Number(k) < questions.length;
    }).length;
    const currentScore = computeQuizScore(state.quizAnswers);

    document.getElementById('quiz-score-pill').textContent = 'Score: ' + currentScore + '/' + questions.length + ' (Best: ' + state.quizBestScore + '/' + questions.length + ')';

    const dotsWrap = document.getElementById('quiz-dots');
    dotsWrap.innerHTML = questions.map(function (item, i) {
      const ans = state.quizAnswers[i];
      let cls = 'quiz-dot';
      if (i === idx) cls += ' current';
      else if (ans !== undefined) cls += ans === item.correct ? ' correct' : ' wrong';
      return '<button class="' + cls + '" data-quiz-jump="' + i + '" type="button" aria-label="Question ' + (i + 1) + '">Q' + (i + 1) + '</button>';
    }).join('');

    dotsWrap.querySelectorAll('[data-quiz-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.quizCurrent = Number(btn.getAttribute('data-quiz-jump'));
        saveState();
        renderQuiz();
      });
    });

    const letters = ['A', 'B', 'C', 'D'];
    const levelTagClass = q.level === 'Beginner' ? 'tag-hydrogen' : (q.level === 'Operator' ? 'tag-amber' : 'tag-carbon');
    const body = document.getElementById('quiz-body');
    body.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
          '<span class="tag tag-carbon">Question ' + (idx + 1) + ' of ' + questions.length + '</span>' +
          (q.level ? '<span class="tag ' + levelTagClass + '">' + escapeHtml(q.level) + '</span>' : '') +
        '</div>' +
        '<span class="tag tag-neon">' + escapeHtml(q.topic || '') + '</span>' +
      '</div>' +
      '<div class="quiz-scenario">' + formatInlineCode(q.scenario) + '</div>' +
      '<div class="quiz-options">' +
        q.options.map(function (opt, optIdx) {
          let cls = 'quiz-opt';
          if (chosen !== undefined) {
            if (optIdx === chosen && chosen === q.correct) cls += ' selected-correct';
            else if (optIdx === chosen && chosen !== q.correct) cls += ' selected-wrong';
            else if (optIdx === q.correct) cls += ' reveal-correct';
          }
          return (
            '<button class="' + cls + '" data-quiz-opt="' + optIdx + '" type="button">' +
              '<span class="opt-letter">' + letters[optIdx] + '.</span>' +
              '<span>' + formatInlineCode(opt) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>' +
      (chosen !== undefined ? (
        '<div class="callout ' + (chosen === q.correct ? 'callout-success' : 'callout-danger') + '" style="margin-top:16px;">' +
          '<strong>' + (chosen === q.correct ? '✓ Correct!' : '✗ Not quite — review the Gas City contract:') + '</strong>' +
          '<div style="margin-top:5px;">' + formatInlineCode(q.explanation) + '</div>' +
        '</div>'
      ) : '') +
      '<div class="lesson-footer">' +
        '<button class="btn" id="quiz-prev" type="button" ' + (idx === 0 ? 'disabled' : '') + '>← Previous</button>' +
        '<button class="btn btn-primary" id="quiz-next" type="button" ' + (idx === questions.length - 1 ? 'disabled' : '') + '>Next Question →</button>' +
      '</div>';

    body.querySelectorAll('[data-quiz-opt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const optIdx = Number(btn.getAttribute('data-quiz-opt'));
        state.quizAnswers[idx] = optIdx;
        const newScore = computeQuizScore(state.quizAnswers);
        if (newScore > state.quizBestScore) {
          state.quizBestScore = newScore;
        }
        const totalAns = Object.keys(state.quizAnswers).filter(function (k) { return Number(k) < questions.length; }).length;
        if (totalAns === questions.length) {
          state.quizAttempts = (state.quizAttempts || 0) + 1;
          showToast('Quiz complete! Score: ' + newScore + '/' + questions.length + ' saved.');
        }
        saveState();
        updateMetrics();
        renderQuiz();
      });
    });

    const prevBtn = document.getElementById('quiz-prev');
    if (prevBtn && idx > 0) {
      prevBtn.addEventListener('click', function () {
        state.quizCurrent = idx - 1;
        saveState();
        renderQuiz();
      });
    }
    const nextBtn = document.getElementById('quiz-next');
    if (nextBtn && idx < questions.length - 1) {
      nextBtn.addEventListener('click', function () {
        state.quizCurrent = idx + 1;
        saveState();
        renderQuiz();
      });
    }

    const summary = document.getElementById('quiz-summary');
    summary.innerHTML =
      '<div>' +
        '<div style="font-weight:700;font-size:0.94rem;">' +
          (answeredCount === questions.length
            ? 'All ' + questions.length + ' scenarios answered — Final Score: ' + currentScore + '/' + questions.length
            : 'Progress: ' + answeredCount + ' of ' + questions.length + ' scenarios answered') +
        '</div>' +
        '<div style="font-size:0.79rem;color:var(--text-2);">' +
          'Best Score: ' + state.quizBestScore + '/' + questions.length + ' · Saved automatically in <code>localStorage</code> (' + STORAGE_KEY + ')' +
        '</div>' +
      '</div>' +
      '<span class="tag ' + (currentScore === questions.length ? 'tag-hydrogen' : 'tag-amber') + '">' +
        (currentScore === questions.length ? 'GAS CITY CERTIFIED' : 'KEEP PRACTICING') +
      '</span>';
  }

  /* ---------------- GUIDED HANDS-ON LABS ---------------- */
  function renderLabs() {
    const labs = getReference().GUIDED_LABS || [];
    const wrap = document.getElementById('labs-container');
    if (!wrap) return;

    wrap.innerHTML = labs.map(function (lab) {
      const badgeCls = lab.level === 'Beginner' ? 'tag-hydrogen' : (lab.level === 'Operator' ? 'tag-amber' : 'tag-neon');
      return (
        '<div class="lab-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">' +
            '<div class="lesson-kicker" style="margin:0;">Guided Live-Terminal Exercise</div>' +
            (lab.level ? '<span class="tag ' + badgeCls + '">' + escapeHtml(lab.level) + '</span>' : '') +
          '</div>' +
          '<h2 style="margin:0 0 6px;font-size:1.15rem;">' + escapeHtml(lab.title) + '</h2>' +
          '<p style="margin:0 0 12px;color:var(--text-2);font-size:0.89rem;">' + formatInlineCode(lab.desc || '') + '</p>' +
          (lab.steps || []).map(function (step) {
            const checked = state.completedLabs.includes(step.id);
            return (
              '<div class="lab-step ' + (checked ? 'done' : '') + '">' +
                '<input type="checkbox" id="chk-' + escapeHtml(step.id) + '" data-lab-step="' + escapeHtml(step.id) + '" ' + (checked ? 'checked' : '') + ' />' +
                '<div class="lab-step-body">' +
                  '<label for="chk-' + escapeHtml(step.id) + '" style="cursor:pointer;"><p>' + formatInlineCode(step.text) + '</p></label>' +
                  '<div class="cmd-code-wrap">' +
                    '<pre><code>' + escapeHtml(step.cmd) + '</code></pre>' +
                    '<button class="btn btn-sm copy-btn" data-copy-lab="' + escapeHtml(step.id) + '" type="button">Copy</button>' +
                  '</div>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      );
    }).join('');

    wrap.querySelectorAll('[data-lab-step]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        const id = chk.getAttribute('data-lab-step');
        if (chk.checked) {
          if (!state.completedLabs.includes(id)) state.completedLabs.push(id);
        } else {
          state.completedLabs = state.completedLabs.filter(function (x) { return x !== id; });
        }
        saveState();
        updateMetrics();
        renderLabs();
      });
    });

    wrap.querySelectorAll('[data-copy-lab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-copy-lab');
        for (let i = 0; i < labs.length; i++) {
          const step = (labs[i].steps || []).find(function (s) { return s.id === id; });
          if (step) {
            copyText(step.cmd, btn);
            break;
          }
        }
      });
    });
  }

  function mountRichViews() {
    const playbooksEl = document.getElementById('playbooks-root');
    if (playbooksEl && typeof getPlaybooks().mountPlaybookWizard === 'function') {
      getPlaybooks().mountPlaybookWizard(playbooksEl, appApi);
    }

    const casesEl = document.getElementById('case-studies-root');
    if (casesEl && typeof getCaseStudies().mountCaseStudies === 'function') {
      getCaseStudies().mountCaseStudies(casesEl, appApi);
    }

    const simsEl = document.getElementById('simulators-root');
    if (simsEl && typeof getSimulators().mountSimulators === 'function') {
      getSimulators().mountSimulators(simsEl, appApi);
    }

    const termEl = document.getElementById('terminal-root');
    if (termEl && typeof getTerminal().mountTerminalSandbox === 'function') {
      getTerminal().mountTerminalSandbox(termEl, appApi);
    }

    const fgEl = document.getElementById('field-guide-root');
    if (fgEl && typeof getFieldGuide().mountFieldGuide === 'function') {
      getFieldGuide().mountFieldGuide(fgEl, appApi);
    }
  }

  function bindGlobalCopyDelegation() {
    if (typeof document.addEventListener !== 'function') return;
    document.addEventListener('click', function (evt) {
      let el = evt && evt.target;
      while (el && el !== document.body) {
        if (el.getAttribute && el.getAttribute('data-copy-text') !== null) {
          copyText(el.getAttribute('data-copy-text'), el);
          return;
        }
        el = el.parentNode;
      }
    });
  }

  function init() {
    bindGlobalCopyDelegation();

    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveTab(btn.getAttribute('data-tab'));
      });
    });

    const heroZero = document.getElementById('hero-start-zero');
    if (heroZero) {
      heroZero.addEventListener('click', function () {
        const lessons = getCurriculum().LESSONS;
        if (lessons.length > 0) state.activeLessonId = lessons[0].id;
        saveState();
        renderTrackStrip();
        renderLessonSidebar();
        renderLessonContent();
        setActiveTab('lessons');
      });
    }

    const heroWizard = document.getElementById('hero-open-wizard');
    if (heroWizard) heroWizard.addEventListener('click', function () { setActiveTab('playbooks'); });

    const heroCases = document.getElementById('hero-open-cases');
    if (heroCases) heroCases.addEventListener('click', function () { setActiveTab('case-studies'); });

    const heroTerm = document.getElementById('hero-open-terminal');
    if (heroTerm) heroTerm.addEventListener('click', function () { setActiveTab('terminal'); });

    const heroSims = document.getElementById('hero-open-simulators');
    if (heroSims) heroSims.addEventListener('click', function () { setActiveTab('simulators'); });

    const searchEl = document.getElementById('cli-search');
    if (searchEl) {
      searchEl.addEventListener('input', function (e) {
        cliQuery = e.target.value;
        renderCliGrid();
        syncUrlHash();
      });
    }

    populateBuilderTemplates();
    ['builder-template', 'builder-rig', 'builder-agent', 'builder-formula', 'builder-task'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', renderBuilder);
        el.addEventListener('change', renderBuilder);
      }
    });

    const copyBuilderBtn = document.getElementById('builder-copy-btn');
    if (copyBuilderBtn) {
      copyBuilderBtn.addEventListener('click', function (e) {
        const out = document.getElementById('builder-output');
        copyText(out ? out.textContent : '', e.currentTarget);
      });
    }

    const retakeBtn = document.getElementById('quiz-retake-btn');
    if (retakeBtn) {
      retakeBtn.addEventListener('click', function () {
        state.quizAnswers = {};
        state.quizCurrent = 0;
        saveState();
        updateMetrics();
        renderQuiz();
        showToast('Quiz reset — best score preserved');
      });
    }

    const shareBtn = document.getElementById('share-link-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function (e) {
        const hash = buildCurrentHash();
        let shareUrl = hash;
        if (typeof window !== 'undefined' && window.location) {
          let baseUrl = '';
          if (typeof window.location.href === 'string' && window.location.href) {
            baseUrl = window.location.href.split('#')[0];
          } else if (window.location.origin && window.location.origin !== 'null') {
            baseUrl = window.location.origin + (window.location.pathname || '') + (window.location.search || '');
          }
          if (baseUrl) {
            shareUrl = baseUrl + hash;
          }
        }
        syncUrlHash();
        copyText(shareUrl, e.currentTarget);
        showToast('Copied share link: ' + hash);
        if (typeof Promise === 'function') {
          Promise.resolve().then(function () {
            showToast('Copied share link: ' + hash);
          });
        }
        if (typeof setTimeout === 'function') {
          setTimeout(function () {
            showToast('Copied share link: ' + hash);
          }, 50);
        }
      });
    }

    const resetBtn = document.getElementById('reset-progress-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state = defaultState();
        saveState();
        updateMetrics();
        setActiveTab(state.activeTab);
        renderTrackStrip();
        renderLessonSidebar();
        renderLessonContent();
        renderQuiz();
        renderLabs();
        mountRichViews();
        showToast('All saved progress cleared');
      });
    }

    const initialHash = (typeof window !== 'undefined' && window.location && typeof window.location.hash === 'string')
      ? window.location.hash
      : '';

    mountRichViews();
    updateMetrics();
    setActiveTab(state.activeTab || 'lessons', { skipHashSync: true });
    renderTrackStrip();
    renderLessonSidebar();
    renderLessonContent();
    renderBuilder();
    renderCliCategories();
    renderCliGrid();
    renderQuiz();
    renderLabs();

    if (initialHash) {
      applyHashRoute(initialHash);
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('hashchange', function () {
        if (!window.location || !window.location.hash) return;
        if (lastSyncedHash && window.location.hash === lastSyncedHash) {
          lastSyncedHash = '';
          return;
        }
        lastSyncedHash = '';
        applyHashRoute(window.location.hash);
      });
    }
  }

  // Expose comprehensive test handle for smoke-test.sh
  window.__GAS_CITY_TUTOR__ = {
    STORAGE_KEY: STORAGE_KEY,
    get TRACKS() { return getCurriculum().TRACKS; },
    get LESSONS() { return getCurriculum().LESSONS; },
    get PLAYBOOKS() { return getPlaybooks(); },
    get CASE_STUDIES() { return getCaseStudies(); },
    get FIELD_GUIDE() { return getFieldGuide(); },
    get SIMULATORS() { return getSimulators(); },
    get TERMINAL() { return getTerminal(); },
    get CLI_COMMANDS() { return getReference().CLI_COMMANDS; },
    get WORKFLOW_TEMPLATES() { return getReference().WORKFLOW_TEMPLATES; },
    get QUIZ_QUESTIONS() { return getReference().QUIZ_QUESTIONS; },
    get GUIDED_LABS() { return getReference().GUIDED_LABS; },
    getState: function () { return state; },
    appApi: appApi,
    buildWorkflowSnippet: buildWorkflowSnippet,
    getFilteredCommands: getFilteredCommands,
    computeQuizScore: computeQuizScore,
    parseHashRoute: parseHashRoute,
    applyHashRoute: applyHashRoute,
    buildCurrentHash: buildCurrentHash
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
