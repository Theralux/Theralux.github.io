/* =========================================================
   MySQL 语法全书 — application
   ========================================================= */
(function () {
  'use strict';

  var CHAPTERS = (window.MYSQL_CHAPTERS || []).slice().sort(function (a, b) {
    return String(a.num).localeCompare(String(b.num));
  });
  var CHAPTER_MAP = {};
  CHAPTERS.forEach(function (c) { CHAPTER_MAP[c.id] = c; });

  var UNITS = [
    { id: 'prepare', label: '准备篇', en: 'PREPARE', short: '准备篇', desc: '装好环境、认识 8.0，拿到贯穿全书的 shop_db。', accent: 'teal' },
    { id: 'basics', label: '基础篇', en: 'FOUNDATION', short: '基础篇', desc: '从字段类型到单表查询，把 SELECT 的地基打牢。', accent: 'amber' },
    { id: 'query', label: '查询篇', en: 'QUERY', short: '查询篇', desc: 'JOIN、子查询、集合运算与窗口函数，解决复杂取数。', accent: 'teal' },
    { id: 'objects', label: '变更与对象篇', en: 'OBJECTS', short: '对象篇', desc: '增删改、索引、视图与存储程序，开始写数据库对象。', accent: 'amber' },
    { id: 'advanced', label: '进阶篇', en: 'ADVANCED', short: '进阶篇', desc: '事务锁、权限、JSON 与运维，进入生产环境。', accent: 'teal' },
    { id: 'practice', label: '实战篇', en: 'PRACTICE', short: '实战篇', desc: '优化、分区、诊断与总复习，把知识连成体系。', accent: 'amber' }
  ];
  var UNIT_MAP = {};
  UNITS.forEach(function (u) { UNIT_MAP[u.id] = u; });

  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19"/>',
    exam: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.2 1-1.2 1.8"/><path d="M12 17h.01"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    bolt: '<path d="m13 2-8 11h7l-1 9 8-12h-7l1-8Z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12 4.2 4.2L19 6.5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M8.3 14.5A6 6 0 1 1 15.7 14.5c-.8.7-1.2 1.5-1.2 2.5H9.5c0-1-.4-1.8-1.2-2.5Z"/>',
    alert: '<path d="M12 3 2.7 20h18.6L12 3Z"/><path d="M12 9v4.5M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    sparkles: '<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z"/><path d="m19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6L19 16Z"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1" fill="currentColor" stroke="none"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    play: '<path d="M8 5v14l11-7L8 5Z"/>',
    shield: '<path d="M12 3 4.5 6v6c0 5 3.2 7.8 7.5 9 4.3-1.2 7.5-4 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    flag: '<path d="M5 21V4M5 4h11l-1.5 4L16 12H5"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15 9-2 5-4 1 2-5 4-1Z"/>',
    file: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
  };

  function icon(name, cls) {
    var path = ICONS[name] || ICONS.info;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function formatInline(text) {
    if (text == null) return '';
    var out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, href) {
      return '<a href="' + href + '">' + label + '</a>';
    });
    return out;
  }

  function storageGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw == null ? fallback : raw;
    } catch (err) { return fallback; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* file:// or private mode */ }
  }

  var STORE = {
    theme: 'mysql-book-theme',
    done: 'mysql-book-done-v1',
    last: 'mysql-book-last-v1',
    examBest: 'mysql-book-exam-best-v1'
  };

  function getDone() {
    try {
      var arr = JSON.parse(storageGet(STORE.done, '[]'));
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (id) { return !!CHAPTER_MAP[id]; });
    } catch (err) { return []; }
  }
  var doneSet = new Set(getDone());

  var state = {
    lastChapter: storageGet(STORE.last, ''),
    searchIndex: [],
    searchResults: [],
    searchSelected: 0,
    refQuery: '',
    refCat: '全部',
    pendingPick: null,
    examAnswers: {},
    examSubmitted: false,
    examBest: Number(storageGet(STORE.examBest, '0')) || 0
  };

  /* ================= Shared renderers ================= */

  function renderCodeBlock(block) {
    var code = block.sql || block.code || '';
    var title = block.caption || 'SQL 示例';
    var type = block.kind || 'SQL';
    var out = block.out ? '<div class="code-out"><span class="code-out-label">执行结果</span>' + escapeHtml(block.out) + '</div>' : '';
    return '<div class="code-card' + (block.kind === 'syntax' ? ' is-syntax' : '') + '">' +
      '<div class="code-head">' + icon('code') +
        '<span class="code-title">' + escapeHtml(title) + '</span>' +
        '<span class="code-type">' + escapeHtml(type) + '</span>' +
        '<button class="copy-btn" type="button" data-copy="1" aria-label="复制代码">' + icon('copy') + '复制</button>' +
      '</div>' +
      '<pre><code>' + window.highlightSQL(code) + '</code></pre>' + out +
    '</div>';
  }

  function renderTable(block) {
    var head = (block.head || []).map(function (h) { return '<th>' + formatInline(h) + '</th>'; }).join('');
    var rows = (block.rows || []).map(function (row) {
      return '<tr>' + row.map(function (cell) { return '<td>' + formatInline(cell) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return (block.caption ? '<div class="table-caption">' + formatInline(block.caption) + '</div>' : '') +
      '<div class="table-wrap"><table class="content-table"><thead><tr>' + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function renderNote(block) {
    var tone = block.tone || 'info';
    var iconName = tone === 'warn' || tone === 'danger' ? 'alert' : (tone === 'tip' ? 'bulb' : 'info');
    var title = block.title || ({ tip: '小技巧', warn: '注意', danger: '易错点', info: '说明' }[tone] || '说明');
    return '<div class="note ' + tone + '">' +
      '<div class="note-icon">' + icon(iconName) + '</div>' +
      '<div class="note-body"><div class="note-title">' + formatInline(title) + '</div>' +
      (block.text ? '<p>' + formatInline(block.text) + '</p>' : '') +
      (block.html || '') +
      '</div></div>';
  }

  function renderBlock(block) {
    if (!block) return '';
    switch (block.type) {
      case 'p':
        return '<p>' + formatInline(block.text) + '</p>';
      case 'h3':
        return '<h3>' + formatInline(block.text) + '</h3>';
      case 'code':
        return renderCodeBlock(block);
      case 'note':
        return renderNote(block);
      case 'table':
        return renderTable(block);
      case 'list':
        return '<ul class="content-list' + (block.ordered ? ' ordered' : '') + '">' +
          (block.items || []).map(function (item) { return '<li>' + formatInline(item) + '</li>'; }).join('') + '</ul>';
      case 'cards':
        return '<div class="mini-grid">' + (block.items || []).map(function (item) {
          return '<div class="mini-card"><h4>' + formatInline(item.title) + '</h4><p>' + formatInline(item.text) + '</p></div>';
        }).join('') + '</div>';
      case 'result':
        return renderTable({ head: block.head, rows: block.rows, caption: block.caption || '预期结果' });
      case 'html':
        return block.html || '';
      default:
        return '';
    }
  }

  function renderSections(chapter) {
    return chapter.sections.map(function (section, index) {
      var blocks = (section.blocks || []).map(renderBlock).join('');
      return '<section class="section" id="' + escapeHtml(section.id) + '" data-section="' + escapeHtml(section.id) + '">' +
        '<div class="section-heading"><span class="sec-index">' + String(index + 1).padStart(2, '0') + '</span><h2>' + formatInline(section.title) + '</h2></div>' +
        blocks +
      '</section>';
    }).join('');
  }

  function difficultyMark(level) {
    var n = Number(level) || 1;
    var dots = '';
    for (var i = 0; i < 3; i++) dots += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    var labels = { 1: '基础', 2: '进阶', 3: '挑战' };
    return '<span class="exercise-level">' + (labels[n] || '基础') + ' <span class="diff-dots">' + dots + '</span></span>';
  }

  function renderExercises(chapter) {
    var exercises = chapter.exercises || [];
    var items = exercises.map(function (ex, index) {
      var ansId = chapter.id + '-answer-' + index;
      var hintId = chapter.id + '-hint-' + index;
      var answer = '';
      if (ex.answer) {
        answer += renderCodeBlock({ sql: ex.answer, caption: '参考答案', kind: 'SOLUTION' });
      } else if (ex.answerText) {
        answer += '<p class="answer-explain">' + formatInline(ex.answerText) + '</p>';
      }
      if (ex.result) {
        answer += '<div class="answer-result"><b>预期结果</b><span>' + escapeHtml(ex.result) + '</span></div>';
      }
      if (ex.explain) {
        answer += '<div class="answer-explain">' + formatInline(ex.explain) + '</div>';
      }
      return '<article class="exercise" data-ex-index="' + index + '">' +
        '<div class="exercise-top"><span class="exercise-no">Q' + String(index + 1).padStart(2, '0') + '</span>' +
          (ex.tag ? '<span class="badge">' + escapeHtml(ex.tag) + '</span>' : '') +
          difficultyMark(ex.level) +
        '</div>' +
        '<div class="exercise-q">' + formatInline(ex.q) + '</div>' +
        '<div class="exercise-actions">' +
          (ex.hint ? '<button class="ex-action" type="button" data-toggle-target="' + hintId + '" aria-expanded="false">' + icon('bulb') + '提示</button>' : '') +
          '<button class="ex-action" type="button" data-toggle-target="' + ansId + '" aria-expanded="false">' + icon('code') + '查看答案</button>' +
        '</div>' +
        (ex.hint ? '<div class="exercise-hint" id="' + hintId + '" hidden><strong>提示：</strong>' + formatInline(ex.hint) + '</div>' : '') +
        '<div class="exercise-answer" id="' + ansId + '" hidden>' +
          '<div class="answer-label">' + icon('check') + '答案与解析</div>' + answer +
        '</div>' +
      '</article>';
    }).join('');

    return '<section class="exercises" id="exercises">' +
      '<div class="exercises-head"><div class="exercises-title"><h2>配套练习</h2><span>' + exercises.length + ' QUESTIONS</span></div>' +
        '<div class="exercises-tools">' +
          '<button class="btn btn-ghost btn-sm" type="button" data-expand="all">展开全部</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-expand="none">收起全部</button>' +
        '</div></div>' +
      '<div class="exercise-intro">' + icon('info') + '先自己写，再展开答案。所有题目都可以在 shop_db 中运行；参考答案只展示一种写法，SQL 通常不止一条路。</div>' +
      '<div class="exercise-list">' + (items || '<p>本章暂无练习。</p>') + '</div>' +
    '</section>';
  }

  function chapterIndex(id) {
    for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) return i;
    return -1;
  }

  function renderChapter(chapter, targetSection) {
    var idx = chapterIndex(chapter.id);
    var prev = CHAPTERS[idx - 1];
    var next = CHAPTERS[idx + 1];
    var unit = UNIT_MAP[chapter.unit] || { label: '教程', short: '教程' };
    var done = doneSet.has(chapter.id);
    var exercises = chapter.exercises || [];
    var toc = chapter.sections.map(function (s, i) {
      return '<a class="toc-link" href="#/chapter/' + chapter.id + '/' + s.id + '" data-toc="' + s.id + '">' +
        String(i + 1).padStart(2, '0') + ' · ' + escapeHtml(s.title) + '</a>';
    }).join('');

    var objectives = (chapter.objectives || []).map(function (o) { return '<li>' + formatInline(o) + '</li>'; }).join('');

    return '<div class="page chapter-layout">' +
      '<article class="chapter-main">' +
        '<header class="chapter-head">' +
          '<div class="chapter-kicker"><span>' + escapeHtml(unit.label) + '</span><span class="slash">/</span><strong>CHAPTER ' + escapeHtml(chapter.num) + '</strong><span>·</span><span>' + escapeHtml(chapter.level || '核心') + '</span></div>' +
          '<h1>' + formatInline(chapter.title) + '</h1>' +
          '<p class="chapter-sub">' + formatInline(chapter.subtitle) + '</p>' +
          '<div class="chapter-meta">' +
            '<span class="meta-item">' + icon('clock') + (chapter.minutes || 30) + ' 分钟</span>' +
            '<span class="meta-item">' + icon('target') + exercises.length + ' 道练习</span>' +
            '<span class="meta-item">' + icon('book') + chapter.sections.length + ' 个小节</span>' +
            '<a class="meta-item meta-jump" href="#/chapter/' + chapter.id + '/exercises" data-toc="exercises">' + icon('arrow') + '跳到练习</a>' +
            (done ? '<span class="badge badge-done">' + icon('check') + ' 已完成</span>' : '') +
          '</div>' +
          (objectives ? '<div class="objectives"><div class="objectives-head">' + icon('flag') + '学完这一章，你将能够</div><ul>' + objectives + '</ul></div>' : '') +
        '</header>' +
        '<div class="chapter-body">' + renderSections(chapter) + '</div>' +
        renderExercises(chapter) +
        '<div class="chapter-finish">' +
          '<div class="finish-top">' +
            '<div class="finish-icon">' + icon(done ? 'check' : 'flag') + '</div>' +
            '<div class="finish-copy"><strong>' + (done ? '这一章已经拿下' : '学完了？给这一章盖个章') + '</strong><span>' + (done ? '进度已保存到本地，可随时取消。' : '标记完成会更新侧边栏与首页进度。') + '</span></div>' +
            '<button class="btn ' + (done ? 'finish-btn is-done' : 'btn-primary finish-btn') + '" type="button" data-complete="' + chapter.id + '">' + icon(done ? 'check' : 'flag') + (done ? '已完成' : '标记完成') + '</button>' +
          '</div>' +
        '</div>' +
        '<nav class="chapter-nav" aria-label="章节导航">' +
          (prev ? '<a href="#/chapter/' + prev.id + '"><span>← 上一章 · ' + prev.num + '</span><strong>' + formatInline(prev.title) + '</strong></a>' : '<span></span>') +
          (next ? '<a class="next" href="#/chapter/' + next.id + '"><span>下一章 · ' + next.num + ' →</span><strong>' + formatInline(next.title) + '</strong></a>' : '<a class="next" href="#/home"><span>返回</span><strong>学习路线</strong></a>') +
        '</nav>' +
      '</article>' +
      '<aside class="chapter-toc" aria-label="本页目录">' +
        '<div class="toc-label">On this page</div>' +
        '<nav class="toc-list">' + toc +
          '<a class="toc-link" href="#/chapter/' + chapter.id + '/exercises" data-toc="exercises">练习 · ' + exercises.length + ' 题</a>' +
        '</nav>' +
        '<div class="toc-progress"><span>本章进度</span><strong>' + (done ? '已完成' : '待完成') + '</strong><div class="toc-mini-bar"><i style="width:' + (done ? '100' : '0') + '%"></i></div></div>' +
      '</aside>' +
    '</div>';
  }

  /* ================= Home ================= */

  function renderHome() {
    var totalExercises = CHAPTERS.reduce(function (sum, c) { return sum + (c.exercises || []).length; }, 0);
    var doneCount = doneSet.size;
    var percent = CHAPTERS.length ? Math.round(doneCount / CHAPTERS.length * 100) : 0;
    var last = CHAPTER_MAP[state.lastChapter] || CHAPTERS[0];
    var hasLast = !!CHAPTER_MAP[state.lastChapter];
    var circumference = 163.36;
    var offset = circumference * (1 - percent / 100);

    var unitCards = UNITS.map(function (unit, index) {
      var list = CHAPTERS.filter(function (c) { return c.unit === unit.id; });
      if (!list.length) return '';
      return '<article class="unit-card accent-' + unit.accent + ' reveal">' +
        '<div class="unit-top"><span class="unit-index">UNIT ' + String(index + 1).padStart(2, '0') + '</span><span class="unit-count">' + list.length + ' CHAPTERS</span></div>' +
        '<h3>' + unit.label + '</h3>' +
        '<p class="unit-desc">' + unit.desc + '</p>' +
        '<div class="unit-links">' + list.map(function (c) {
          return '<a class="unit-link" href="#/chapter/' + c.id + '"><span class="u-num">' + c.num + '</span><span>' + c.title + '</span>' +
            (doneSet.has(c.id) ? '<span class="badge badge-done">已学</span>' : '<span class="u-arrow">' + icon('arrow') + '</span>') + '</a>';
        }).join('') + '</div>' +
      '</article>';
    }).join('');

    var demoSQL = 'SELECT status,\n       COUNT(*) AS orders,\n       SUM(total_amount - discount) AS revenue\nFROM orders\nGROUP BY status\nORDER BY revenue DESC;';
    var demoRows = [
      ['completed', '4', '18351.00'],
      ['shipped', '1', '6158.00'],
      ['pending', '2', '4266.00'],
      ['paid', '3', '2976.00'],
      ['cancelled', '2', '458.00']
    ].map(function (r) { return '<tr>' + r.map(function (v, i) { return i === 0 ? '<td>' + v + '</td>' : '<td>' + v + '</td>'; }).join('') + '</tr>'; }).join('');

    return '<div class="page home-page">' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<span class="kicker">MySQL 8.0 · 系统复习手册</span>' +
          '<h1><span class="hero-title-line">把 MySQL</span><span class="hero-title-line"><em>语法</em>一次学透。</span></h1>' +
          '<p class="hero-lead">从一条 SELECT 到存储过程、事务与执行计划：22 章教程把语法串成知识网，130+ 道配套习题即时检验。所有示例共用一套可下载的 shop_db，离线也能读。</p>' +
          '<div class="hero-actions">' +
            '<a class="btn btn-primary" href="#/chapter/' + (hasLast ? last.id : CHAPTERS[0].id) + '">' + icon('play') + (hasLast ? '继续学习' : '从第 1 章开始') + '</a>' +
            '<a class="btn btn-secondary" href="#/exam">' + icon('exam') + '先做一套测验</a>' +
          '</div>' +
          '<div class="hero-stats">' +
            '<div class="hero-stat"><strong>' + CHAPTERS.length + '</strong><span>章节 / CHAPTERS</span></div>' +
            '<div class="hero-stat"><strong>' + totalExercises + '+</strong><span>练习题 / EXERCISES</span></div>' +
            '<div class="hero-stat"><strong>' + ((window.MYSQL_EXAM && window.MYSQL_EXAM.questions.length) || 24) + '</strong><span>综合测验 / QUIZ</span></div>' +
            '<div class="hero-stat"><strong>100%</strong><span>离线可用 / OFFLINE</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="hero-visual">' +
          '<div class="terminal-stamp">SHOP<br>DB</div>' +
          '<div class="terminal">' +
            '<div class="term-bar"><span class="term-dot"></span><span class="term-dot"></span><span class="term-dot"></span><span class="term-name">shop_db / query.sql</span></div>' +
            '<div class="term-body">' +
              '<pre class="term-code"><code>' + window.highlightSQL(demoSQL) + '</code></pre>' +
              '<div class="term-result">' +
                '<div class="term-result-head">' + icon('check') + '查询成功 · 5 行 · 0.002s</div>' +
                '<table><thead><tr><th>status</th><th>orders</th><th>revenue</th></tr></thead><tbody>' + demoRows + '</tbody></table>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="home-section">' +
        '<div class="home-section-head"><div><span class="kicker">Learning path</span><h2>六段路线，一张完整的语法地图</h2></div><p>按顺序学，或直接跳到最薄弱的部分。每一章都包含可运行示例、易错点和配套练习。</p></div>' +
        '<div class="unit-grid">' + unitCards + '</div>' +
      '</section>' +

      '<section class="home-section">' +
        '<div class="home-section-head"><div><span class="kicker">Practice database</span><h2>先有一张能查的表</h2></div><p>教程里的每条 SQL 都基于这套电商示例库，下载后即可逐条复现。</p></div>' +
        '<div class="sample-banner reveal">' +
          '<div><h3>shop_db · 电商示例数据库</h3><p>10 张互相关联的表：用户、商品、订单、支付、评论、员工与每日统计。覆盖一对多、多对多、自关联与 JSON 字段，足够练习 JOIN、窗口函数和索引。</p>' +
            '<div class="schema-chips"><span class="schema-chip">users</span><span class="schema-chip">categories</span><span class="schema-chip">products</span><span class="schema-chip">orders</span><span class="schema-chip">order_items</span><span class="schema-chip">payments</span><span class="schema-chip">reviews</span><span class="schema-chip">employees</span><span class="schema-chip">departments</span><span class="schema-chip">daily_stats</span></div>' +
          '</div>' +
          '<div class="sample-side">' +
            '<div class="sample-stat"><span class="dotmark"></span>InnoDB · utf8mb4<i>8.0+</i></div>' +
            '<div class="sample-stat"><span class="dotmark"></span>10 张表 · 60+ 行种子数据<i>SEED</i></div>' +
            '<div class="sample-stat"><span class="dotmark"></span>一键导入 · 可反复重建<i>SQL</i></div>' +
            '<div class="sample-side-actions"><a class="btn btn-secondary btn-sm" href="assets/shop-schema.sql" download>' + icon('download') + '下载建库脚本</a> <a class="btn btn-ghost btn-sm" href="#/chapter/sample-database">查看表结构 →</a></div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="home-section">' +
        '<div class="home-section-head"><div><span class="kicker">Built for review</span><h2>为复习而设计，而不是为读完而设计</h2></div><p>每一处交互都服务于一个目标：让你更快找到盲点，并把它练会。</p></div>' +
        '<div class="feature-grid reveal">' +
          '<div class="feature"><div class="feature-icon">' + icon('compass') + '</div><h3>语法地图</h3><p>从 DDL 到窗口函数，从权限到复制，22 章覆盖 MySQL 8.0 的常用与进阶语法。</p></div>' +
          '<div class="feature"><div class="feature-icon">' + icon('code') + '</div><h3>即学即练</h3><p>每章 5–7 道题，答案含代码、解析与预期结果，先写再看。</p></div>' +
          '<div class="feature"><div class="feature-icon">' + icon('search') + '</div><h3>全文搜索</h3><p>按 <code>/</code> 或 Ctrl K，直接搜语法、函数或题目，比翻目录快。</p></div>' +
          '<div class="feature"><div class="feature-icon">' + icon('shield') + '</div><h3>进度与离线</h3><p>完成标记保存在本地；无需联网、无需构建，双击 index.html 就能读。</p></div>' +
        '</div>' +
        '<div class="continue-panel reveal">' +
          '<div class="big-ring"><svg viewBox="0 0 64 64"><circle class="ring-track" cx="32" cy="32" r="26"/><circle class="ring-fill" cx="32" cy="32" r="26" style="stroke-dashoffset:' + offset.toFixed(2) + '"/></svg><span>' + percent + '%</span></div>' +
          '<div class="continue-copy"><span>' + (hasLast ? 'Continue where you left off' : 'Start here') + '</span><strong>' + (hasLast ? '继续：' + last.title : '还没有开始，从第 1 章出发') + '</strong><small>' + doneCount + ' / ' + CHAPTERS.length + ' 章已完成 · 学习进度只保存在当前浏览器</small></div>' +
          '<a class="btn btn-primary" href="#/chapter/' + last.id + '">' + icon('arrow') + '继续</a>' +
        '</div>' +
        '<div class="home-note">' + icon('info') + '建议手边准备一个 MySQL 8.0 实例。没有环境也可以先读示例，再到第 2 章按脚本建库。</div>' +
      '</section>' +
    '</div>';
  }

  /* ================= Exam ================= */

  function examData() {
    return window.MYSQL_EXAM || { title: 'MySQL 综合测验', intro: '', questions: [] };
  }

  function renderExam() {
    var data = examData();
    var questions = data.questions || [];
    var answered = Object.keys(state.examAnswers).filter(function (k) { return state.examAnswers[k] !== undefined; }).length;
    var qs = questions.map(function (q, index) {
      var options = q.options.map(function (opt, oi) {
        var letter = String.fromCharCode(65 + oi);
        var cls = 'exam-option';
        if (state.examSubmitted) {
          cls += ' is-locked';
          if (oi === q.answer) cls += ' is-correct';
          if (state.examAnswers[index] === oi && oi !== q.answer) cls += ' is-wrong';
        }
        return '<label class="' + cls + '" data-option="' + oi + '">' +
          '<input type="radio" name="q' + index + '" value="' + oi + '" data-q="' + index + '"' + (state.examAnswers[index] === oi ? ' checked' : '') + (state.examSubmitted ? ' disabled' : '') + '>' +
          '<span class="option-letter">' + letter + '</span><span>' + formatInline(opt) + '</span></label>';
      }).join('');
      return '<article class="exam-q" data-exam-q="' + index + '">' +
        '<div class="exam-q-head"><span class="exam-q-no">Q' + String(index + 1).padStart(2, '0') + '</span><span class="exam-q-topic">' + escapeHtml(q.topic || 'MySQL') + '</span></div>' +
        '<div class="exam-q-text">' + formatInline(q.q) + '</div>' +
        '<div class="exam-options">' + options + '</div>' +
        '<div class="exam-explain"' + (state.examSubmitted ? '' : ' hidden') + '><strong>解析：</strong>' + formatInline(q.explain || '') + '</div>' +
      '</article>';
    }).join('');

    return '<div class="page exam-page">' +
      '<section class="exam-hero">' +
        '<span class="kicker">Final check</span>' +
        '<h1>' + formatInline(data.title) + '</h1>' +
        '<p>' + formatInline(data.intro) + '</p>' +
        '<div class="exam-meta"><span class="badge badge-teal">' + questions.length + ' 道选择题</span><span class="badge">不限时</span><span class="badge badge-amber">最佳成绩 ' + (state.examBest || '—') + '</span></div>' +
        '<div class="exam-score-panel" id="exam-result">' +
          '<div class="exam-score"><strong id="exam-score-num">' + (state.examSubmitted ? calculateExamScore() : '—') + '</strong><span>分</span></div>' +
          '<div class="exam-score-copy"><strong id="exam-score-title">' + (state.examSubmitted ? examMessage(calculateExamScore()) : '准备好就开始') + '</strong><span id="exam-score-sub">' + (state.examSubmitted ? '答案与解析已展开，可重做一次巩固。' : '交卷后会立即显示得分、正确答案和解析。') + '</span></div>' +
          '<a class="btn btn-ghost btn-sm" href="#/home">返回首页</a>' +
        '</div>' +
      '</section>' +
      '<div class="exam-list">' + qs + '</div>' +
      '<div class="exam-submit">' +
        '<div class="exam-submit-info"><b id="exam-answered">' + answered + '</b> / ' + questions.length + ' 已作答 · 交卷后逐题解析</div>' +
        '<div class="exam-submit-actions">' +
          '<button class="btn btn-secondary" type="button" data-exam-retry>' + icon('dice') + '重做</button>' +
          '<button class="btn btn-primary" type="button" data-exam-submit' + (state.examSubmitted ? ' disabled' : '') + '>' + icon('check') + (state.examSubmitted ? '已交卷' : '交卷并查看解析') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function calculateExamScore() {
    var questions = examData().questions || [];
    var correct = 0;
    questions.forEach(function (q, i) {
      if (state.examAnswers[i] === q.answer) correct++;
    });
    return questions.length ? Math.round(correct / questions.length * 100) : 0;
  }

  function examMessage(score) {
    if (score >= 90) return '语法掌握得很扎实。';
    if (score >= 75) return '基础不错，再补几个盲点。';
    if (score >= 60) return '及格了，建议回看错题所在章节。';
    return '别急，按章节重新过一遍再来。';
  }

  function submitExam() {
    if (state.examSubmitted) return;
    var questions = examData().questions || [];
    state.examSubmitted = true;
    var score = calculateExamScore();
    if (score > state.examBest) {
      state.examBest = score;
      storageSet(STORE.examBest, String(score));
    }
    document.querySelectorAll('.exam-q').forEach(function (card, qIndex) {
      var q = questions[qIndex];
      if (!q) return;
      card.querySelectorAll('.exam-option').forEach(function (label) {
        var oi = Number(label.getAttribute('data-option'));
        label.classList.add('is-locked');
        var input = label.querySelector('input');
        if (input) input.disabled = true;
        if (oi === q.answer) label.classList.add('is-correct');
        if (state.examAnswers[qIndex] === oi && oi !== q.answer) label.classList.add('is-wrong');
      });
      var explain = card.querySelector('.exam-explain');
      if (explain) explain.hidden = false;
    });
    var num = document.getElementById('exam-score-num');
    var title = document.getElementById('exam-score-title');
    var sub = document.getElementById('exam-score-sub');
    if (num) num.textContent = score;
    if (title) title.textContent = examMessage(score);
    if (sub) sub.textContent = '最佳成绩 ' + state.examBest + ' 分。答案与解析已展开，可重做一次巩固。';
    var submitBtn = document.querySelector('[data-exam-submit]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.innerHTML = icon('check') + '已交卷'; }
    var bestBadge = document.querySelector('.exam-meta .badge-amber');
    if (bestBadge) bestBadge.textContent = '最佳成绩 ' + state.examBest;
    showToast('交卷完成：' + score + ' 分');
    var hero = document.querySelector('.exam-hero');
    if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function retryExam() {
    state.examAnswers = {};
    state.examSubmitted = false;
    renderRoute(false);
    showToast('已重置，重新开始');
  }

  /* ================= Reference ================= */

  function referenceData() { return window.MYSQL_REFERENCE || []; }

  function renderReferencePage() {
    var data = referenceData();
    var categories = ['全部'].concat(Array.from(new Set(data.map(function (r) { return r.category; }))));
    var chips = categories.map(function (cat) {
      return '<button class="filter-chip' + (state.refCat === cat ? ' is-active' : '') + '" type="button" data-ref-cat="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</button>';
    }).join('');
    return '<div class="page ref-page">' +
      '<header class="page-head"><span class="kicker">Statement index</span><h1>MySQL 语句索引</h1><p>把 MySQL 8.0 的语句按用途收进一张表：查语法、认分类、跳到对应章节。索引不等于逐条教学，但能帮你确认“这个功能到底叫什么、归哪一类”。</p></header>' +
      '<div class="ref-toolbar">' +
        '<div class="ref-search">' + icon('search') + '<input id="ref-search-input" type="search" placeholder="筛选语句，例如 CREATE、JSON、GRANT…" value="' + escapeHtml(state.refQuery) + '" autocomplete="off"></div>' +
        '<div class="filter-chips">' + chips + '</div>' +
      '</div>' +
      '<p class="ref-count" id="ref-count"></p>' +
      '<div class="table-wrap"><table class="content-table ref-table"><thead><tr><th>语句 / 关键字</th><th>分类</th><th>用途</th><th>章节</th></tr></thead><tbody id="ref-tbody"></tbody></table></div>' +
      '<div class="ref-empty" id="ref-empty" hidden>没有匹配的语句，换个关键词试试。</div>' +
    '</div>';
  }

  function renderReferenceRows() {
    var tbody = document.getElementById('ref-tbody');
    if (!tbody) return;
    var q = state.refQuery.trim().toLowerCase();
    var rows = referenceData().filter(function (r) {
      var catOk = state.refCat === '全部' || r.category === state.refCat;
      var textOk = !q || (r.name + ' ' + r.category + ' ' + r.desc + ' ' + (r.chapter || '')).toLowerCase().indexOf(q) !== -1;
      return catOk && textOk;
    });
    tbody.innerHTML = rows.map(function (r) {
      var ch = r.chapter ? CHAPTER_MAP[r.chapter] : null;
      return '<tr><td><code>' + escapeHtml(r.name) + '</code></td><td>' + escapeHtml(r.category) + '</td><td>' + formatInline(r.desc) + '</td><td>' +
        (ch ? '<a href="#/chapter/' + ch.id + '">' + ch.num + ' · ' + escapeHtml(ch.title) + '</a>' : '—') + '</td></tr>';
    }).join('');
    var count = document.getElementById('ref-count');
    if (count) count.textContent = rows.length + ' 条语句 / ' + referenceData().length + ' 条总数';
    var empty = document.getElementById('ref-empty');
    if (empty) empty.hidden = rows.length > 0;
    document.querySelectorAll('[data-ref-cat]').forEach(function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-ref-cat') === state.refCat);
    });
  }

  /* ================= Cheatsheet ================= */

  function renderCheatsheet() {
    var cards = (window.MYSQL_CHEATSHEET || []).map(function (card, index) {
      var blocks = (card.blocks || []).map(renderBlock).join('');
      return '<section class="cheat-card' + (card.wide ? ' wide' : '') + '">' +
        '<h2><span class="cheat-no">' + String(index + 1).padStart(2, '0') + '</span>' + formatInline(card.title) + '</h2>' +
        (card.desc ? '<p>' + formatInline(card.desc) + '</p>' : '') + blocks +
      '</section>';
    }).join('');
    return '<div class="page ref-page">' +
      '<header class="page-head"><span class="kicker">One page, before the exam</span><h1>MySQL 语法速查</h1><p>考前十分钟、写 SQL 卡住时翻这一页：执行顺序、连接方式、窗口函数、索引与 EXPLAIN、事务、权限、建表类型。可打印，也可按 <code>/</code> 搜索完整教程。</p></header>' +
      '<div class="cheat-grid">' + cards + '</div>' +
    '</div>';
  }

  /* ================= Sidebar & chrome ================= */

  function buildSidebar() {
    var nav = UNITS.map(function (unit) {
      var list = CHAPTERS.filter(function (c) { return c.unit === unit.id; });
      if (!list.length) return '';
      return '<div class="nav-unit"><div class="nav-unit-label">' + unit.label + ' · ' + unit.en + '</div>' +
        list.map(function (c) {
          return '<a class="nav-link" href="#/chapter/' + c.id + '" data-nav="' + c.id + '">' +
            '<span class="nav-num">' + c.num + '</span><span class="nav-title">' + escapeHtml(c.title) + '</span>' +
            '<span class="nav-check">' + icon('check') + '</span></a>';
        }).join('') + '</div>';
    }).join('');
    document.getElementById('side-nav').innerHTML = nav;
    document.getElementById('side-extra').innerHTML =
      '<div class="side-extra-label">TOOLS & REVIEW</div>' +
      '<a class="nav-link" href="final-review.html"><span class="nav-num">FT</span><span class="nav-title">期末总复习</span></a>' +
      '<a class="nav-link" href="non-dql.html"><span class="nav-num">ND</span><span class="nav-title">非 DQL 语句</span></a>' +
      '<a class="nav-link" href="#/exam" data-nav-route="exam">' + icon('exam') + '<span class="nav-title">综合测验</span></a>' +
      '<a class="nav-link" href="#/reference" data-nav-route="reference">' + icon('grid') + '<span class="nav-title">语法索引</span></a>' +
      '<a class="nav-link" href="#/cheatsheet" data-nav-route="cheatsheet">' + icon('bolt') + '<span class="nav-title">速查表</span></a>';
    updateSidebarProgress();
  }

  function updateSidebarProgress() {
    var total = CHAPTERS.length || 1;
    var done = doneSet.size;
    var percent = Math.round(done / total * 100);
    var fill = document.getElementById('sidebar-ring-fill');
    if (fill) fill.style.strokeDashoffset = (97.4 * (1 - percent / 100)).toFixed(2);
    var pct = document.getElementById('sidebar-percent');
    if (pct) pct.textContent = percent + '%';
    var label = document.getElementById('sidebar-progress-label');
    if (label) label.textContent = done ? done + ' / ' + total + ' 章完成' : '尚未开始';
    var sub = document.getElementById('sidebar-progress-sub');
    if (sub) sub.textContent = done === total ? '全部章节已完成，去测验吧' : '完成一章，前进一步';
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      link.classList.toggle('is-done', doneSet.has(link.getAttribute('data-nav')));
    });
  }

  function setActiveNav(routeName, chapterId) {
    document.querySelectorAll('[data-nav]').forEach(function (link) {
      var active = chapterId && link.getAttribute('data-nav') === chapterId;
      link.classList.toggle('is-active', !!active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-nav-route]').forEach(function (link) {
      var active = link.getAttribute('data-nav-route') === routeName;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
    });
  }

  function setActiveNavInView() {
    window.requestAnimationFrame(function () {
      var scroller = document.querySelector('.sidebar-scroll');
      if (!scroller) return;
      var active = scroller.querySelector('.nav-link.is-active');
      if (!active) { scroller.scrollTop = 0; return; }
      var sRect = scroller.getBoundingClientRect();
      var aRect = active.getBoundingClientRect();
      var padding = 18;
      if (aRect.top < sRect.top + padding || aRect.bottom > sRect.bottom - padding) {
        scroller.scrollTop += aRect.top - sRect.top - (sRect.height / 2 - aRect.height / 2);
      }
    });
  }

  function renderCrumbs(routeName, chapter) {    var crumbs = document.getElementById('crumbs');
    var parts = ['<a href="#/home">首页</a>'];
    if (chapter) {
      var unit = UNIT_MAP[chapter.unit];
      parts.push('<span class="crumb-sep">/</span><span>' + escapeHtml(unit ? unit.short : '教程') + '</span>');
      parts.push('<span class="crumb-sep">/</span><span class="crumb-current">' + escapeHtml(chapter.title) + '</span>');
    } else if (routeName === 'exam') {
      parts.push('<span class="crumb-sep">/</span><span class="crumb-current">综合测验</span>');
    } else if (routeName === 'reference') {
      parts.push('<span class="crumb-sep">/</span><span class="crumb-current">语法索引</span>');
    } else if (routeName === 'cheatsheet') {
      parts.push('<span class="crumb-sep">/</span><span class="crumb-current">速查表</span>');
    } else {
      parts.push('<span class="crumb-sep">/</span><span class="crumb-current">学习路线</span>');
    }
    crumbs.innerHTML = parts.join('');
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('sidebar-scrim').hidden = true;
    document.getElementById('menu-btn').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  }

  function openSidebar() {
    document.getElementById('sidebar').classList.add('is-open');
    document.getElementById('sidebar-scrim').hidden = false;
    document.getElementById('menu-btn').setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
  }

  /* ================= Routing ================= */

  var currentSections = [];

  function parseHash() {
    var raw = window.location.hash.replace(/^#\/?/, '');
    if (!raw) return { name: 'home', parts: [] };
    var parts = raw.split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (err) { return p; }
    });
    if (parts[0] === 'chapter' && parts[1]) {
      return { name: 'chapter', chapterId: parts[1], sectionId: parts[2] || '', parts: parts };
    }
    if (parts[0] === 'exam') return { name: 'exam', parts: parts };
    if (parts[0] === 'reference') return { name: 'reference', parts: parts };
    if (parts[0] === 'cheatsheet') return { name: 'cheatsheet', parts: parts };
    return { name: 'home', parts: parts };
  }

  function renderRoute(keepScroll) {
    var route = parseHash();
    var app = document.getElementById('app');
    var scrolledSection = '';

    if (route.name === 'chapter') {
      var chapter = CHAPTER_MAP[route.chapterId];
      if (!chapter) {
        app.innerHTML = '<div class="page"><header class="page-head"><span class="kicker">404</span><h1>这一章不存在</h1><p>可能链接不完整。回到 <a href="#/home">学习路线</a> 重新选择。</p></header></div>';
        renderCrumbs('home', null);
        setActiveNav('home', null);
        document.title = '页面不存在 · MySQL 语法全书';
        return;
      }
      app.innerHTML = renderChapter(chapter, route.sectionId);
      renderCrumbs('chapter', chapter);
      setActiveNav('chapter', chapter.id);
      document.title = chapter.title + ' · MySQL 语法全书';
      state.lastChapter = chapter.id;
      storageSet(STORE.last, chapter.id);
      scrolledSection = route.sectionId;
      currentSections = Array.from(app.querySelectorAll('.section[id]'));
      initTocSections();
    } else if (route.name === 'exam') {
      app.innerHTML = renderExam();
      renderCrumbs('exam', null);
      setActiveNav('exam', null);
      document.title = '综合测验 · MySQL 语法全书';
      currentSections = [];
    } else if (route.name === 'reference') {
      app.innerHTML = renderReferencePage();
      renderReferenceRows();
      renderCrumbs('reference', null);
      setActiveNav('reference', null);
      document.title = 'MySQL 语句索引 · 语法全书';
      currentSections = [];
    } else if (route.name === 'cheatsheet') {
      app.innerHTML = renderCheatsheet();
      renderCrumbs('cheatsheet', null);
      setActiveNav('cheatsheet', null);
      document.title = 'MySQL 语法速查 · 语法全书';
      currentSections = [];
    } else {
      app.innerHTML = renderHome();
      renderCrumbs('home', null);
      setActiveNav('home', null);
      document.title = 'MySQL 语法全书 · 教程与习题';
      currentSections = [];
    }

    updateBackToTop();
    updateReadingProgress();
    setActiveNavInView();
    closeSidebar();
    initReveal();

    if (!keepScroll) {
      if (scrolledSection) {
        window.requestAnimationFrame(function () {
          var target = scrolledSection === 'exercises' ? document.getElementById('exercises') : document.getElementById(scrolledSection);
          if (target) target.scrollIntoView({ block: 'start' });
          else window.scrollTo(0, 0);
          applyPendingPick();
        });
      } else {
        window.scrollTo(0, 0);
        applyPendingPick();
      }
    } else {
      applyPendingPick();
    }
  }

  function initTocSections() {
    updateTocActive();
    var bar = document.querySelector('.toc-mini-bar i');
    if (bar) {
      var chapterId = parseHash().chapterId;
      bar.style.width = doneSet.has(chapterId) ? '100%' : '0';
    }
  }

  function updateTocActive() {
    if (!currentSections.length) return;
    var offset = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h'), 10) || 64) + 90;
    var activeId = currentSections[0].id;
    for (var i = 0; i < currentSections.length; i++) {
      if (currentSections[i].getBoundingClientRect().top <= offset) activeId = currentSections[i].id;
    }
    var exerciseEl = document.getElementById('exercises');
    if (exerciseEl && exerciseEl.getBoundingClientRect().top <= offset) activeId = 'exercises';
    document.querySelectorAll('[data-toc]').forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-toc') === activeId);
    });
  }

  /* ================= Scroll / theme ================= */

  var scrollScheduled = false;
  function onScroll() {
    if (scrollScheduled) return;
    scrollScheduled = true;
    window.requestAnimationFrame(function () {
      updateReadingProgress();
      updateBackToTop();
      updateTocActive();
      scrollScheduled = false;
    });
  }

  function updateReadingProgress() {
    var bar = document.getElementById('reading-progress-bar');
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    bar.style.width = pct.toFixed(2) + '%';
  }

  function updateBackToTop() {
    var btn = document.getElementById('back-to-top');
    if (!btn) return;
    btn.classList.toggle('is-visible', window.scrollY > 600);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1412' : '#10201d');
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.setAttribute('aria-label', theme === 'dark' ? '切换浅色模式' : '切换深色模式');
    storageSet(STORE.theme, theme);
  }

  function initTheme() {
    var saved = storageGet(STORE.theme, '');
    if (saved === 'dark' || saved === 'light') { applyTheme(saved); return; }
    applyTheme(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  var revealObserver = null;
  function initReveal() {
    if (revealObserver) revealObserver.disconnect();
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });
  }

  /* ================= Search ================= */

  function collectText(blocks) {
    return (blocks || []).map(function (b) {
      if (!b) return '';
      if (b.type === 'p' || b.type === 'h3') return b.text || '';
      if (b.type === 'code') return (b.caption || '') + ' ' + (b.sql || b.code || '');
      if (b.type === 'note') return (b.title || '') + ' ' + (b.text || '');
      if (b.type === 'list') return (b.items || []).join(' ');
      if (b.type === 'table' || b.type === 'result') {
        return (b.head || []).join(' ') + ' ' + (b.rows || []).map(function (r) { return r.join(' '); }).join(' ');
      }
      if (b.type === 'cards') return (b.items || []).map(function (i) { return i.title + ' ' + i.text; }).join(' ');
      return '';
    }).join(' ').replace(/[`*#]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function buildSearchIndex() {
    var index = [];
    CHAPTERS.forEach(function (chapter) {
      index.push({
        chapterId: chapter.id,
        chapterNum: chapter.num,
        chapterTitle: chapter.title,
        sectionId: '',
        title: chapter.title,
        text: (chapter.subtitle || '') + ' ' + (chapter.objectives || []).join(' ')
      });
      chapter.sections.forEach(function (section) {
        index.push({
          chapterId: chapter.id,
          chapterNum: chapter.num,
          chapterTitle: chapter.title,
          sectionId: section.id,
          title: section.title,
          text: collectText(section.blocks)
        });
      });
      (chapter.exercises || []).forEach(function (ex, i) {
        index.push({
          chapterId: chapter.id,
          chapterNum: chapter.num,
          chapterTitle: chapter.title,
          sectionId: 'exercises',
          title: '练习 Q' + String(i + 1).padStart(2, '0'),
          text: (ex.q || '') + ' ' + (ex.answer || '') + ' ' + (ex.explain || '') + ' ' + (ex.hint || '')
        });
      });
    });
    state.searchIndex = index;
  }

  function snippetFor(text, terms) {
    var lower = text.toLowerCase();
    var pos = -1;
    terms.forEach(function (term) {
      var p = lower.indexOf(term.toLowerCase());
      if (p !== -1 && (pos === -1 || p < pos)) pos = p;
    });
    if (pos === -1) pos = 0;
    var start = Math.max(0, pos - 30);
    var end = Math.min(text.length, pos + 90);
    var snippet = (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    var safe = escapeHtml(snippet);
    terms.forEach(function (term) {
      if (!term) return;
      safe = safe.replace(new RegExp('(' + escapeRegExp(escapeHtml(term)) + ')', 'gi'), '<mark>$1</mark>');
    });
    return safe;
  }

  function runSearch(query) {
    var resultsEl = document.getElementById('search-results');
    var meta = document.getElementById('search-meta');
    if (!resultsEl) return;
    var q = query.trim();
    if (!q) {
      meta.textContent = '热门主题';
      resultsEl.innerHTML = '<div class="search-empty" style="padding:26px 16px;text-align:left">' +
        ['SELECT 执行顺序', 'JOIN', '窗口函数', '索引', '事务', 'JSON', '存储过程', 'EXPLAIN', '权限', '分区'].map(function (topic) {
          return '<button class="filter-chip" type="button" data-query="' + escapeHtml(topic) + '" style="margin:3px">' + escapeHtml(topic) + '</button>';
        }).join('') + '</div>';
      state.searchResults = [];
      return;
    }
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    var scored = state.searchIndex.map(function (item) {
      var hay = (item.title + ' ' + item.text + ' ' + item.chapterTitle).toLowerCase();
      if (!terms.every(function (term) { return hay.indexOf(term) !== -1; })) return null;
      var score = 0;
      terms.forEach(function (term) {
        if (item.title.toLowerCase().indexOf(term) !== -1) score += 100;
        if (item.chapterTitle.toLowerCase().indexOf(term) !== -1) score += 35;
        var count = hay.split(term).length - 1;
        score += Math.min(count, 12) * 4;
      });
      return { item: item, score: score };
    }).filter(Boolean).sort(function (a, b) {
      return b.score - a.score || String(a.item.chapterNum).localeCompare(String(b.item.chapterNum));
    });
    var results = scored.slice(0, 30).map(function (entry) { return entry.item; });
    state.searchResults = results;
    state.searchSelected = 0;
    meta.textContent = results.length ? '找到 ' + results.length + ' 个相关段落' : '没有匹配结果';
    if (!results.length) {
      resultsEl.innerHTML = '<div class="search-empty">没有找到「' + escapeHtml(q) + '」。试试更短的关键词，例如 <button class="filter-chip" data-query="EXPLAIN">EXPLAIN</button></div>';
      return;
    }
    resultsEl.innerHTML = results.map(function (item, i) {
      var href = '#/chapter/' + item.chapterId + (item.sectionId ? '/' + item.sectionId : '');
      return '<a class="search-result' + (i === 0 ? ' is-selected' : '') + '" href="' + href + '" data-result="' + i + '">' +
        '<div class="search-result-top"><span class="search-result-chapter">' + item.chapterNum + ' · ' + escapeHtml(item.chapterTitle) + '</span><span class="search-result-title">' + escapeHtml(item.title) + '</span></div>' +
        '<div class="search-result-snippet">' + snippetFor(item.text, terms) + '</div></a>';
    }).join('');
  }

  function openSearch() {
    var overlay = document.getElementById('search-overlay');
    overlay.hidden = false;
    document.body.classList.add('nav-open');
    var input = document.getElementById('search-input');
    input.value = '';
    runSearch('');
    setTimeout(function () { input.focus(); }, 30);
  }

  function closeSearch() {
    document.getElementById('search-overlay').hidden = true;
    if (!document.getElementById('sidebar').classList.contains('is-open')) {
      document.body.classList.remove('nav-open');
    }
  }

  function moveSearchSelection(delta) {
    if (!state.searchResults.length) return;
    state.searchSelected = (state.searchSelected + delta + state.searchResults.length) % state.searchResults.length;
    document.querySelectorAll('.search-result').forEach(function (el, i) {
      el.classList.toggle('is-selected', i === state.searchSelected);
      if (i === state.searchSelected) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function openSelectedSearch() {
    var item = state.searchResults[state.searchSelected];
    if (!item) return;
    closeSearch();
    window.location.hash = '#/chapter/' + item.chapterId + (item.sectionId ? '/' + item.sectionId : '');
  }

  /* ================= Copy / toast ================= */

  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 1900);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { showToast('代码已复制'); }, function () { fallbackCopy(text); });
    } else {
      fallbackCopy(text);
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      if (document.execCommand('copy')) showToast('代码已复制');
      else showToast('复制失败，请手动选择');
    } catch (err) { showToast('复制失败，请手动选择'); }
    document.body.removeChild(ta);
  }

  /* ================= Completion / random ================= */

  function toggleChapterComplete(chapterId) {
    if (doneSet.has(chapterId)) doneSet.delete(chapterId);
    else doneSet.add(chapterId);
    storageSet(STORE.done, JSON.stringify(Array.from(doneSet)));
    updateSidebarProgress();
    var chapter = CHAPTER_MAP[chapterId];
    if (chapter) {
      var btn = document.querySelector('[data-complete="' + chapterId + '"]');
      var done = doneSet.has(chapterId);
      if (btn) {
        btn.classList.toggle('is-done', done);
        btn.classList.toggle('btn-primary', !done);
        btn.innerHTML = icon(done ? 'check' : 'flag') + (done ? '已完成' : '标记完成');
      }
      var copy = btn ? btn.closest('.finish-top').querySelector('.finish-copy strong') : null;
      if (copy) copy.textContent = done ? '这一章已经拿下' : '学完了？给这一章盖个章';
      var copySub = btn ? btn.closest('.finish-top').querySelector('.finish-copy span') : null;
      if (copySub) copySub.textContent = done ? '进度已保存到本地，可随时取消。' : '标记完成会更新侧边栏与首页进度。';
      var tocProgress = document.querySelector('.toc-progress');
      if (tocProgress) {
        tocProgress.querySelector('strong').textContent = done ? '已完成' : '待完成';
        var bar = tocProgress.querySelector('.toc-mini-bar i');
        if (bar) bar.style.width = done ? '100%' : '0';
      }
      var metaDone = document.querySelector('.chapter-meta .badge-done');
      if (done && !metaDone) {
        document.querySelector('.chapter-meta').insertAdjacentHTML('beforeend', '<span class="badge badge-done">' + icon('check') + ' 已完成</span>');
      } else if (!done && metaDone) {
        metaDone.remove();
      }
    }
    showToast(doneSet.has(chapterId) ? '已标记完成，进度已保存' : '已取消完成标记');
  }

  function randomExercise() {
    var pool = CHAPTERS.filter(function (c) { return (c.exercises || []).length; });
    if (!pool.length) return;
    var chapter = pool[Math.floor(Math.random() * pool.length)];
    var index = Math.floor(Math.random() * chapter.exercises.length);
    state.pendingPick = { chapterId: chapter.id, index: index };
    var targetHash = '#/chapter/' + chapter.id + '/exercises';
    if (window.location.hash === targetHash) {
      renderRoute(true);
      window.requestAnimationFrame(applyPendingPick);
    } else {
      window.location.hash = targetHash;
    }
  }

  function applyPendingPick() {
    if (!state.pendingPick) return;
    var pick = state.pendingPick;
    state.pendingPick = null;
    var chapter = CHAPTER_MAP[pick.chapterId];
    if (!chapter) return;
    var el = document.querySelector('.exercise[data-ex-index="' + pick.index + '"]');
    if (!el) return;
    el.classList.add('is-picked');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('随机练习：第 ' + chapter.num + ' 章 · Q' + String(pick.index + 1).padStart(2, '0'));
    setTimeout(function () { el.classList.remove('is-picked'); }, 3200);
  }

  /* ================= Events ================= */

  function bindEvents() {
    document.getElementById('theme-toggle').addEventListener('click', function () {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
    document.getElementById('menu-btn').addEventListener('click', openSidebar);
    document.getElementById('sidebar-close').addEventListener('click', closeSidebar);
    document.getElementById('sidebar-scrim').addEventListener('click', closeSidebar);
    document.getElementById('search-trigger').addEventListener('click', openSearch);
    document.getElementById('topbar-search').addEventListener('click', openSearch);
    document.getElementById('search-close').addEventListener('click', closeSearch);
    document.getElementById('search-overlay').addEventListener('click', function (e) {
      if (e.target === this) closeSearch();
    });
    document.getElementById('search-input').addEventListener('input', function () {
      runSearch(this.value);
    });
    document.getElementById('search-results').addEventListener('click', function (e) {
      var q = e.target.closest('[data-query]');
      if (q) {
        var input = document.getElementById('search-input');
        input.value = q.getAttribute('data-query');
        runSearch(input.value);
        input.focus();
        return;
      }
      var result = e.target.closest('.search-result');
      if (result) closeSearch();
    });
    document.getElementById('random-btn').addEventListener('click', randomExercise);
    document.getElementById('back-to-top').addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.getElementById('side-nav').addEventListener('click', function (e) {
      if (e.target.closest('.nav-link')) closeSidebar();
    });
    document.getElementById('side-extra').addEventListener('click', function (e) {
      if (e.target.closest('.nav-link')) closeSidebar();
    });

    document.getElementById('app').addEventListener('click', handleAppClick);
    document.getElementById('app').addEventListener('change', handleAppChange);
    document.getElementById('app').addEventListener('input', handleAppInput);

    window.addEventListener('hashchange', function () { renderRoute(false); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateReadingProgress);

    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      var isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); openSearch(); return;
      }
      if (e.key === '/' && !isTyping) {
        e.preventDefault(); openSearch(); return;
      }
      var overlay = document.getElementById('search-overlay');
      if (!overlay.hidden) {
        if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); moveSearchSelection(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); moveSearchSelection(-1); }
        else if (e.key === 'Enter') {
          if (state.searchResults.length) { e.preventDefault(); openSelectedSearch(); }
          else {
            var first = document.querySelector('.search-result');
            if (first) first.click();
          }
        }
      } else if (e.key === 'Escape') {
        closeSidebar();
      }
    });
  }

  function handleAppClick(e) {
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      var card = copyBtn.closest('.code-card');
      var codeEl = card ? card.querySelector('pre code') : null;
      if (codeEl) copyText(codeEl.textContent);
      return;
    }

    var toggle = e.target.closest('[data-toggle-target]');
    if (toggle) {
      var target = document.getElementById(toggle.getAttribute('data-toggle-target'));
      if (target) {
        var isHidden = target.hidden;
        target.hidden = !isHidden;
        toggle.setAttribute('aria-expanded', String(isHidden));
        toggle.classList.toggle('is-open', isHidden);
        toggle.innerHTML = isHidden ? icon('code') + '收起答案' : (toggle.textContent.trim() === '提示' ? icon('bulb') + '提示' : icon('code') + (toggle.getAttribute('data-toggle-target').indexOf('hint') !== -1 ? '提示' : '查看答案'));
      }
      return;
    }

    var expand = e.target.closest('[data-expand]');
    if (expand) {
      var mode = expand.getAttribute('data-expand');
      document.querySelectorAll('.exercise-answer, .exercise-hint').forEach(function (el) {
        el.hidden = mode !== 'all';
      });
      document.querySelectorAll('[data-toggle-target]').forEach(function (btn) {
        var isHint = btn.getAttribute('data-toggle-target').indexOf('hint') !== -1;
        btn.setAttribute('aria-expanded', String(mode === 'all'));
        btn.classList.toggle('is-open', mode === 'all');
        btn.innerHTML = isHint ? icon('bulb') + (mode === 'all' ? '收起提示' : '提示') : icon('code') + (mode === 'all' ? '收起答案' : '查看答案');
      });
      return;
    }

    var complete = e.target.closest('[data-complete]');
    if (complete) { toggleChapterComplete(complete.getAttribute('data-complete')); return; }

    var toc = e.target.closest('[data-toc]');
    if (toc) {
      e.preventDefault();
      var id = toc.getAttribute('data-toc');
      var el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        try { history.replaceState(null, '', toc.getAttribute('href')); } catch (err) { /* file:// */ }
      }
      return;
    }

    var refCat = e.target.closest('[data-ref-cat]');
    if (refCat) {
      state.refCat = refCat.getAttribute('data-ref-cat');
      renderReferenceRows();
      return;
    }

    if (e.target.closest('[data-exam-submit]')) { submitExam(); return; }
    if (e.target.closest('[data-exam-retry]')) { retryExam(); return; }
  }

  function handleAppChange(e) {
    if (e.target.matches('input[type="radio"][data-q]')) {
      var q = Number(e.target.getAttribute('data-q'));
      state.examAnswers[q] = Number(e.target.value);
      var counter = document.getElementById('exam-answered');
      if (counter) counter.textContent = Object.keys(state.examAnswers).filter(function (k) { return state.examAnswers[k] !== undefined; }).length;
    }
  }

  function handleAppInput(e) {
    if (e.target.id === 'ref-search-input') {
      state.refQuery = e.target.value;
      renderReferenceRows();
    }
  }

  /* ================= Boot ================= */

  function init() {
    initTheme();
    if (!CHAPTERS.length) {
      document.getElementById('app').innerHTML = '<div class="page"><h1>教程内容未加载</h1><p>请检查 assets/js/data/ 下的脚本是否完整。</p></div>';
      return;
    }
    buildSidebar();
    buildSearchIndex();
    bindEvents();
    renderRoute(false);
    if (!window.location.hash) {
      try { history.replaceState(null, '', '#/home'); } catch (err) { window.location.hash = '#/home'; }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
