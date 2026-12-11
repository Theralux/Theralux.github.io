/* 操作系统 · 期末讲义 — 交互脚本（无依赖） */
(function () {
  'use strict';

  var THEME_KEY = 'os-book-theme';
  var BANK_KEY = 'os-bank-state-v1';

  /* ---------------- 主题 ---------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
  }
  var themeBtn = document.getElementById('theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------------- 侧栏 ---------------- */
  var sidebar = document.getElementById('sidebar');
  var scrim = document.getElementById('scrim');
  function closeNav() {
    if (!sidebar) return;
    sidebar.classList.remove('is-open');
    if (scrim) scrim.hidden = true;
    document.body.classList.remove('nav-open');
  }
  function openNav() {
    if (!sidebar) return;
    sidebar.classList.add('is-open');
    if (scrim) scrim.hidden = false;
    document.body.classList.add('nav-open');
  }
  var menuBtn = document.getElementById('menu-btn');
  if (menuBtn) menuBtn.addEventListener('click', openNav);
  var sideClose = document.getElementById('side-close');
  if (sideClose) sideClose.addEventListener('click', closeNav);
  if (scrim) scrim.addEventListener('click', closeNav);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  /* ---------------- 阅读进度 ---------------- */
  var readbar = document.getElementById('readbar');
  var minibar = document.getElementById('minibar');
  var minipct = document.getElementById('minipct');
  var backTop = document.getElementById('back-top');

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (readbar) readbar.style.width = pct + '%';
    if (minibar) minibar.style.width = pct + '%';
    if (minipct) minipct.textContent = Math.round(pct) + '%';
    if (backTop) backTop.classList.toggle('is-on', window.scrollY > 560);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (backTop) backTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  var printBtn = document.getElementById('print-btn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* ---------------- 本章目录高亮 ---------------- */
  var tocLinks = [].slice.call(document.querySelectorAll('.toc-link[data-target]'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var heads = tocLinks.map(function (a) { return document.getElementById(a.dataset.target); }).filter(Boolean);
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.dataset.target === entry.target.id);
        });
      });
    }, { rootMargin: '-15% 0px -72% 0px' });
    heads.forEach(function (h) { obs.observe(h); });
  }

  /* ---------------- 大题精练：全部展开/收起 ---------------- */
  var datiBtn = document.getElementById('dati-toggle');
  if (datiBtn) {
    datiBtn.addEventListener('click', function () {
      var willOpen = datiBtn.dataset.state !== 'open';
      document.querySelectorAll('details.dati').forEach(function (d) { d.open = willOpen; });
      datiBtn.dataset.state = willOpen ? 'open' : 'closed';
      datiBtn.textContent = willOpen ? '全部收起' : '全部展开';
    });
  }

  /* ---------------- 题库 ---------------- */
  var bankRoot = document.getElementById('bank');
  if (!bankRoot) { onScroll(); return; }

  var ALL = (window.OS_QUESTIONS || []).slice();
  var state = {};
  try { state = JSON.parse(localStorage.getItem(BANK_KEY) || '{}') || {}; } catch (e) { state = {}; }
  function saveState() {
    try { localStorage.setItem(BANK_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  var LETTERS = 'ABCDEFG';
  var filter = { ch: 0, type: '' };
  var listEl = document.getElementById('qlist');
  var metaEl = document.getElementById('bank-meta');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function visible() {
    return ALL.filter(function (q) {
      if (filter.ch && q.ch !== filter.ch) return false;
      if (filter.type && q.type !== filter.type) return false;
      return true;
    });
  }

  function correctSet(q) { return q.answer || []; }

  function isRight(q, picked) {
    var want = correctSet(q);
    if (want.length !== picked.length) return false;
    var a = want.slice().sort().join(','), b = picked.slice().sort().join(',');
    return a === b;
  }

  function renderCard(q, idx) {
    var picked = state[q.id];
    var done = picked && picked.picked;
    var card = document.createElement('article');
    card.className = 'qcard';
    card.id = 'q-' + q.id;

    var typeLabel = q.type === '判断' ? '判断题' : q.type === '填空' ? '填空题' : q.type;
    var head = '<div class="qhead"><span class="qno">' + String(idx + 1).padStart(2, '0') +
      '</span><span class="qtype">' + esc(typeLabel) + '</span><span class="qstat" hidden></span></div>' +
      '<div class="qstem">' + esc(q.stem) + '</div>';

    var body = '';
    if (q.type === '填空') {
      body = '<div class="qopts"><label class="qopt" style="cursor:default">' +
        '<span class="qletter">✎</span>' +
        '<input type="text" class="qblank" data-blank="' + q.id + '" placeholder="写出答案后点右侧按钮" ' +
        'style="flex:1;border:0;background:transparent;color:inherit;font-size:12.5px;outline:none">' +
        '<button class="chip" data-check="' + q.id + '">对答案</button></label></div>';
    } else {
      var multi = q.type === '多选';
      body = '<div class="qopts">' + (q.options || []).map(function (opt, oi) {
        return '<label class="qopt" data-opt="' + oi + '">' +
          '<input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + q.id + '" value="' + oi + '" data-q="' + q.id + '">' +
          '<span class="qletter">' + LETTERS[oi] + '</span>' +
          '<span class="optbody">' + esc(opt) + '</span>' +
          '<span class="optmeta"></span></label>';
      }).join('') + '</div>';
      if (multi) {
        body += '<div style="margin-top:8px"><button class="chip" data-check="' + q.id + '">判定多选</button></div>';
      }
    }

    var explain = '<div class="qexplain" hidden><b>答案：</b>' + answerText(q) + '</div>';
    card.innerHTML = head + body + explain;

    if (done) {
      card.dataset.done = '1';
      restore(card, q, picked);
    }
    return card;
  }

  function answerText(q) {
    if (q.type === '填空') return esc(q.answerText || '（见课本）');
    var letters = correctSet(q).map(function (i) { return LETTERS[i]; }).join('');
    var texts = correctSet(q).map(function (i) { return esc((q.options || [])[i] || ''); }).join('；');
    return letters + '（' + texts + '）';
  }

  function markCard(card, q, picked) {
    var right = isRight(q, picked);
    card.classList.remove('is-correct', 'is-wrong', 'is-miss');
    card.classList.add(right ? 'is-correct' : 'is-wrong');
    var stat = card.querySelector('.qstat');
    stat.hidden = false;
    stat.className = 'qstat ' + (right ? 'ok' : 'bad');
    stat.textContent = right ? '✓ 答对' : '✗ 答错';

    [].slice.call(card.querySelectorAll('.qopt')).forEach(function (el) {
      var oi = Number(el.dataset.opt);
      if (isNaN(oi)) return;
      el.querySelectorAll('input').forEach(function (inp) { inp.disabled = true; });
      var meta = el.querySelector('.optmeta');
      if (correctSet(q).indexOf(oi) >= 0) {
        el.classList.add('is-correct');
        meta.textContent = picked.indexOf(oi) >= 0 ? '你的选择 ✓' : '正确答案';
      } else if (picked.indexOf(oi) >= 0) {
        el.classList.add('is-wrong');
        meta.textContent = '你的选择 ✗';
      }
    });
    var ex = card.querySelector('.qexplain');
    ex.hidden = false;
    if (q.explain) ex.innerHTML += '<br><b>解析：</b>' + esc(q.explain);
    return right;
  }

  function restore(card, q, picked) {
    if (picked.picked && q.type !== '填空') {
      [].slice.call(card.querySelectorAll('input[data-q]')).forEach(function (inp) {
        if (picked.picked.indexOf(Number(inp.value)) >= 0) inp.checked = true;
      });
      markCard(card, q, picked.picked);
    } else if (q.type === '填空') {
      var stat = card.querySelector('.qstat');
      stat.hidden = false;
      stat.className = 'qstat ' + (picked.right ? 'ok' : 'bad');
      stat.textContent = picked.right ? '✓ 已核对' : '✗ 再看一次';
      card.classList.add(picked.right ? 'is-correct' : 'is-wrong');
      var ex = card.querySelector('.qexplain');
      ex.hidden = false;
    }
  }

  function updateMeta() {
    var rows = visible();
    var done = rows.filter(function (q) { return state[q.id]; }).length;
    var right = rows.filter(function (q) { return state[q.id] && state[q.id].right; }).length;
    if (metaEl) {
      metaEl.innerHTML = '本页 <b>' + rows.length + '</b> 题 · 已做 <b>' + done + '</b> · 答对 <b>' + right + '</b>';
    }
  }

  function render() {
    var rows = visible();
    listEl.innerHTML = '';
    rows.forEach(function (q, i) { listEl.appendChild(renderCard(q, i)); });
    updateMeta();
  }

  listEl.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp.matches('input[data-q]')) return;
    var id = inp.dataset.q;
    var q = ALL.filter(function (x) { return x.id === id; })[0];
    if (!q) return;
    var card = document.getElementById('q-' + id);
    if (q.type === '多选') return; // 多选等「判定」按钮
    var picked = [Number(inp.value)];
    var right = markCard(card, q, picked);
    state[id] = { picked: picked, right: right };
    saveState();
    updateMeta();
  });

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-check]');
    if (!btn) return;
    var id = btn.dataset.check;
    var q = ALL.filter(function (x) { return x.id === id; })[0];
    if (!q) return;
    var card = document.getElementById('q-' + id);
    if (q.type === '填空') {
      var input = card.querySelector('[data-blank]');
      var val = (input.value || '').trim();
      var ok = val && q.answerText && (q.answerText.indexOf(val) >= 0 || val.indexOf(q.answerText) >= 0);
      state[id] = { picked: [], right: !!ok, value: val };
      saveState();
      var stat = card.querySelector('.qstat');
      stat.hidden = false;
      stat.className = 'qstat ' + (ok ? 'ok' : 'bad');
      stat.textContent = ok ? '✓ 对上了' : '✗ 不一致';
      card.classList.add(ok ? 'is-correct' : 'is-wrong');
      card.querySelector('.qexplain').hidden = false;
      updateMeta();
      return;
    }
    var picked = [].slice.call(card.querySelectorAll('input[data-q]:checked')).map(function (x) { return Number(x.value); });
    if (!picked.length) return;
    var right = markCard(card, q, picked);
    state[id] = { picked: picked, right: right };
    saveState();
    updateMeta();
  });

  document.querySelectorAll('[data-filter-ch]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-filter-ch]').forEach(function (b) { b.classList.remove('is-on'); });
      btn.classList.add('is-on');
      filter.ch = Number(btn.dataset.filterCh);
      render();
    });
  });
  document.querySelectorAll('[data-filter-type]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-filter-type]').forEach(function (b) { b.classList.remove('is-on'); });
      btn.classList.add('is-on');
      filter.type = btn.dataset.filterType;
      render();
    });
  });
  var resetBtn = document.getElementById('bank-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      state = {};
      saveState();
      render();
    });
  }

  render();
  onScroll();
})();
