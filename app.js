(function (global) {
  'use strict';

  const STORAGE_KEY = 'ht_on_tap_v10_state_v1';
  const H = global.MathHelpers;
  const letters = ['A', 'B', 'C', 'D'];

  const state = loadState();
  let activeTab = 'home';
  let activeTopicId = state.lastTopicId || 1;
  let activeQIdx = 0;
  let topicFilter = 'all'; // all | todo | review
  let showAllInTopic = false;
  let extraQuestion = null;

  // Exam states
  let mathExam = null;
  let mathUser = { mcq: {}, essays: {}, selfScore: {}, submitted: false, showAllAns: false, reveal: {} };
  let bioExam = null;
  let bioUser = { mcq: {}, selfScore: {}, submitted: false, showAllAns: false, reveal: {} };

  const timers = {
    math: { sec: 90 * 60, running: false, id: null },
    bio: { sec: 150 * 60, running: false, id: null }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    return { lastTopicId: 1, topicProgress: {} };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) { /* ignore */ }
  }

  function getProgressMap(topicId) {
    if (!state.topicProgress[topicId]) state.topicProgress[topicId] = {};
    return state.topicProgress[topicId];
  }

  function topicStats(topicId) {
    const map = getProgressMap(topicId);
    let done = 0, review = 0;
    for (const k of Object.keys(map)) {
      if (map[k].status === 'done') done++;
      else if (map[k].status === 'review') review++;
    }
    return { done, review };
  }

  function formatTime(totalSec) {
    const s = Math.max(0, totalSec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  }

  function toggleTimer(kind) {
    const t = timers[kind];
    if (t.running) {
      clearInterval(t.id);
      t.running = false;
    } else {
      t.running = true;
      t.id = setInterval(() => {
        if (t.sec > 0) t.sec--;
        else {
          clearInterval(t.id);
          t.running = false;
        }
        const el = document.getElementById(`${kind}-timer-display`);
        if (el) el.textContent = formatTime(t.sec);
      }, 1000);
    }
    render();
  }

  function resetTimer(kind, mins) {
    const t = timers[kind];
    clearInterval(t.id);
    t.running = false;
    t.sec = mins * 60;
    render();
  }

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    if (tab === 'math-exam' && !mathExam) initNewMathExam();
    if (tab === 'bio-exam' && !bioExam) initNewBioExam();
    render();
  }

  function initNewMathExam(customSeed) {
    mathExam = global.generateMathExam(customSeed);
    mathUser = { mcq: {}, essays: {}, selfScore: {}, submitted: false, showAllAns: false, reveal: {} };
    resetTimer('math', mathExam.durationMinutes);
  }

  function initNewBioExam(customSeed) {
    bioExam = global.generateBioExam(customSeed);
    bioUser = { mcq: {}, selfScore: {}, submitted: false, showAllAns: false, reveal: {} };
    resetTimer('bio', bioExam.durationMinutes);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Format **bold** and *italic* safely around $...$ / $$...$$ math blocks
  function fmtRich(s) {
    const math = [];
    const masked = String(s).replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g, (m) => {
      math.push(m);
      return `\uE000${math.length - 1}\uE001`;
    });
    const html = masked
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    return html.replace(/\uE000(\d+)\uE001/g, (_, i) => math[Number(i)]);
  }

  // ==================== VIEW: HOME ====================
  function renderHome() {
    let totalDone = 0;
    const totalQs = global.MathTopicsMeta.reduce((s, m) => s + m.count, 0);
    for (const m of global.MathTopicsMeta) totalDone += topicStats(m.id).done;

    const topicCards = global.MathTopicsMeta.map((m) => {
      const st = topicStats(m.id);
      const pct = Math.round((st.done / m.count) * 100);
      return `
        <div class="card" style="padding:14px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="tag">${m.code}</span>
            <span class="small-note">${st.done}/${m.count} đạt</span>
          </div>
          <h4 style="margin:6px 0 4px;">${m.title}</h4>
          <p class="small-note" style="margin:0 0 8px;">${m.haTinhRef}</p>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <button class="btn sm" onclick="App.openTopic(${m.id})">Vào ôn ${m.count} câu →</button>
        </div>`;
    }).join('');

    return `
      <div class="card hero-card">
        <h2 style="margin:0 0 6px;">Hệ Thống Ôn Thi Vào Lớp 10 THPT &amp; THPT Chuyên</h2>
        <p>Thiết kế bám sát cấu trúc đề thi tuyển sinh tỉnh Hà Tĩnh năm 2025 – 2026: gồm <strong>14 dạng Toán (490 câu có lời giải chi tiết)</strong>, <strong>Phòng luyện đề Toán 90 phút</strong> và <strong>Phòng luyện đề Chuyên Sinh 150 phút</strong> với chức năng sinh đề mới hoàn toàn.</p>
      </div>

      <div class="grid-3" style="margin-bottom:20px;">
        <div class="card">
          <span class="tag">Môn Toán • Ôn từng phần</span>
          <h3 style="margin:8px 0 6px;">14 Dạng Trọng Tâm (${totalQs} câu)</h3>
          <p style="font-size:14px;color:var(--muted);">Mỗi dạng 35 câu phân tầng Nhận biết → Vận dụng cao, có hình vẽ hình học SVG, tự kiểm tra đáp án và lời giải từng bước. Đã hoàn thành: <strong>${totalDone}/${totalQs}</strong>.</p>
          <button class="btn primary" onclick="App.setTab('math-topics')">Mở phòng ôn từng dạng</button>
        </div>

        <div class="card">
          <span class="tag">Môn Toán • Thi thử 90 phút</span>
          <h3 style="margin:8px 0 6px;">Phòng Luyện Đề Chuẩn Hà Tĩnh</h3>
          <p style="font-size:14px;color:var(--muted);">8 câu trắc nghiệm (2,0đ) + 6 câu tự luận từ Câu 9 đến Câu 14 (8,0đ). Bấm <em>Sinh đề mới</em> để tạo đề thi mới hoàn toàn kèm đáp án và biểu điểm.</p>
          <button class="btn primary" onclick="App.setTab('math-exam')">Vào phòng luyện đề Toán</button>
        </div>

        <div class="card">
          <span class="tag bio">Chuyên Sinh • Thi thử 150 phút</span>
          <h3 style="margin:8px 0 6px;">Phòng Luyện Đề Chuyên Sinh</h3>
          <p style="font-size:14px;color:var(--muted);">8 câu trắc nghiệm KHTN (2,0đ) + 5 câu tự luận Chuyên Sinh chuyên sâu (Sinh lí, Sinh thái, Phả hệ/ABO, Phân tử &amp; Đột biến, Phân bào) kèm đáp án tham khảo.</p>
          <button class="btn bio" onclick="App.setTab('bio-exam')">Vào phòng luyện đề Sinh</button>
        </div>
      </div>

      <h3 style="margin:0 0 12px;">Tiến độ 14 dạng Toán vào 10</h3>
      <div class="grid-3">${topicCards}</div>
    `;
  }

  // ==================== VIEW: MATH TOPICS ====================
  function renderTopicQuestionCard(q, meta, isExtra) {
    const pMap = getProgressMap(meta.id);
    const prog = isExtra ? (q._prog || {}) : (pMap[q.id] || {});
    const isMcq = q.kind === 'mcq';
    const revealSol = prog.showSol || false;
    const statusBadge = prog.status === 'done'
      ? '<span class="tag ok">Đã nắm vững</span>'
      : (prog.status === 'review' ? '<span class="tag danger">Cần ôn lại</span>' : '');

    let interactionHtml = '';
    if (isMcq) {
      const chosen = prog.chosen;
      interactionHtml = `
        <div class="mcq-grid">
          ${q.options.map((opt, oi) => {
            let cls = 'mcq-opt';
            if (chosen !== undefined) {
              if (oi === q.answerIndex) cls += ' correct';
              else if (oi === chosen) cls += ' incorrect';
            }
            return `<button class="${cls}" onclick="App.pickTopicMcq('${q.id}', ${oi}, ${isExtra})"><strong>${letters[oi]}.</strong> <span>${opt}</span></button>`;
          }).join('')}
        </div>
        ${chosen !== undefined ? `<p style="margin:8px 0 0;font-weight:600;color:${chosen === q.answerIndex ? 'var(--ok)' : 'var(--danger)'}">${chosen === q.answerIndex ? '✓ Chính xác!' : `✗ Chưa đúng. Đáp án đúng là ${q.answerLetter}.`}</p>` : ''}
      `;
    } else {
      let checkInputHtml = '';
      if (q.expectedNumber !== undefined || q.expectedPair) {
        const val = prog.typed || '';
        const checkedMsg = prog.checkResult === true
          ? '<span style="color:var(--ok);font-weight:700;">✓ Đáp số khớp!</span>'
          : (prog.checkResult === false ? `<span style="color:var(--danger);font-weight:700;">✗ Chưa khớp. Gợi ý: ${q.expectedText}</span>` : '');
        checkInputHtml = `
          <div class="check-row">
            <span style="font-size:13.5px;font-weight:600;">${q.checkHint || 'Kiểm tra đáp số:'}</span>
            <input class="check-input" id="inp-${q.id}" value="${escapeHtml(val)}" placeholder="Nhập đáp số...">
            <button class="btn sm primary" onclick="App.checkTopicEssay('${q.id}', ${isExtra})">Kiểm tra</button>
            ${checkedMsg}
          </div>`;
      }
      interactionHtml = `
        ${checkInputHtml}
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          <button class="btn sm ok" onclick="App.markTopicStatus('${q.id}', 'done')">✓ Đã làm được</button>
          <button class="btn sm warn" onclick="App.markTopicStatus('${q.id}', 'review')">⚑ Cần xem lại</button>
        </div>
      `;
    }

    return `
      <div class="question-box">
        <div class="q-header">
          <div>
            <strong>${isExtra ? 'Bài luyện tập sinh thêm' : `Câu ${q.number}/${meta.count}`}</strong>
            <span class="tag" style="margin-left:6px;">${q.level}</span>
            ${statusBadge}
          </div>
          <button class="btn sm" onclick="App.toggleTopicSol('${q.id}', ${isExtra})">${revealSol ? 'Ẩn lời giải' : 'Xem lời giải chi tiết'}</button>
        </div>
        ${q.svg || ''}
        ${q.htmlExtra || ''}
        <div class="q-prompt">${fmtRich(q.prompt)}</div>
        ${interactionHtml}
        ${revealSol ? `<div class="solution-box"><strong>Lời giải chi tiết:</strong>\n${fmtRich(q.solution)}</div>` : ''}
      </div>`;
  }

  function renderMathTopics() {
    const meta = global.MathTopicsMeta.find((m) => m.id === activeTopicId);
    const allQs = global.getMathTopicQuestions(activeTopicId);
    const pMap = getProgressMap(activeTopicId);

    const filteredQs = allQs.filter((q) => {
      const st = (pMap[q.id] || {}).status;
      if (topicFilter === 'todo') return !st;
      if (topicFilter === 'review') return st === 'review';
      return true;
    });

    if (activeQIdx >= filteredQs.length) activeQIdx = Math.max(0, filteredQs.length - 1);

    const part1 = global.MathTopicsMeta.filter((m) => m.kind === 'mcq');
    const part2 = global.MathTopicsMeta.filter((m) => m.kind === 'essay');
    const renderNavList = (list) => list.map((m) => {
      const st = topicStats(m.id);
      return `
        <button class="topic-item ${m.id === activeTopicId ? 'active' : ''}" onclick="App.selectTopic(${m.id})">
          <div class="topic-item-head"><span>${m.code}</span><span>${st.done}/${m.count}</span></div>
          <div class="topic-item-title">${m.title}</div>
        </button>`;
    }).join('');

    const curQ = filteredQs[activeQIdx];
    const stNow = topicStats(activeTopicId);

    return `
      <div class="practice-layout">
        <aside class="card topic-sidebar">
          <div class="topic-group-label">Phần I • Trắc nghiệm (6 dạng)</div>
          ${renderNavList(part1)}
          <div class="topic-group-label">Phần II • Tự luận (8 dạng)</div>
          ${renderNavList(part2)}
        </aside>

        <section>
          <div class="card" style="margin-bottom:14px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
              <div>
                <span class="tag">${meta.part} • ${meta.haTinhRef}</span>
                <h2 style="margin:6px 0 2px;">${meta.code}: ${meta.title}</h2>
                <p class="small-note" style="margin:0;">Ngân hàng ${allQs.length} câu hỏi chuẩn phân tầng • Đã đạt: <strong>${stNow.done}/${allQs.length}</strong> • Cần ôn lại: <strong>${stNow.review}</strong></p>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button class="btn sm primary" onclick="App.genExtra()">+ Sinh câu mới cùng dạng</button>
                <button class="btn sm" onclick="App.toggleShowAll()">${showAllInTopic ? 'Chế độ từng câu' : `Xem cả ${filteredQs.length} câu`}</button>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
              <button class="btn sm ${topicFilter === 'all' ? 'primary' : ''}" onclick="App.setFilter('all')">Tất cả (${allQs.length})</button>
              <button class="btn sm ${topicFilter === 'todo' ? 'primary' : ''}" onclick="App.setFilter('todo')">Chưa làm (${allQs.filter((q) => !(pMap[q.id] || {}).status).length})</button>
              <button class="btn sm ${topicFilter === 'review' ? 'primary' : ''}" onclick="App.setFilter('review')">Cần ôn lại (${stNow.review})</button>
            </div>

            ${!showAllInTopic ? `
              <div class="q-pills">
                ${filteredQs.map((q, i) => {
                  const st = (pMap[q.id] || {}).status;
                  const cls = `q-pill ${i === activeQIdx ? 'active' : ''} ${st === 'done' ? 'done' : (st === 'review' ? 'wrong' : '')}`;
                  return `<button class="${cls}" onclick="App.jumpQ(${i})">${q.number}</button>`;
                }).join('')}
              </div>` : ''}
          </div>

          ${extraQuestion ? renderTopicQuestionCard(extraQuestion, meta, true) : ''}

          ${filteredQs.length === 0
            ? `<div class="card"><p>Không còn câu nào trong mục lọc này. Hãy chuyển sang tab <strong>Tất cả</strong> hoặc sinh thêm câu mới!</p></div>`
            : (showAllInTopic
                ? filteredQs.map((q) => renderTopicQuestionCard(q, meta, false)).join('')
                : `
                  ${renderTopicQuestionCard(curQ, meta, false)}
                  <div style="display:flex;justify-content:space-between;">
                    <button class="btn" ${activeQIdx === 0 ? 'disabled' : ''} onclick="App.jumpQ(${activeQIdx - 1})">← Câu trước</button>
                    <button class="btn primary" ${activeQIdx >= filteredQs.length - 1 ? 'disabled' : ''} onclick="App.jumpQ(${activeQIdx + 1})">Câu tiếp theo →</button>
                  </div>
                `)}
        </section>
      </div>
    `;
  }

  // ==================== VIEW: EXAM ROOM (TOÁN & CHUYÊN SINH) ====================
  function renderExamRoom(kind) {
    const isMath = kind === 'math';
    const exam = isMath ? mathExam : bioExam;
    const user = isMath ? mathUser : bioUser;
    const accentCls = isMath ? 'primary' : 'bio';

    let mcqScore = 0;
    let essayScore = 0;
    exam.mcq.forEach((q) => {
      if (user.mcq[q.examNo] === q.answerIndex) mcqScore += q.points;
    });
    exam.essays.forEach((q) => {
      essayScore += Number(user.selfScore[q.examNo] || 0);
    });
    const totalScore = (mcqScore + essayScore).toFixed(2).replace(/\.00$/, '').replace('.', ',');

    const toolbar = `
      <div class="card exam-toolbar no-print">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <button class="btn ${accentCls}" onclick="App.newExam('${kind}')">↻ Sinh đề mới hoàn toàn</button>
          <input class="check-input" id="seed-input-${kind}" style="min-width:170px;" value="${escapeHtml(exam.seed)}" title="Mã đề (Seed)">
          <button class="btn sm" onclick="App.loadSeed('${kind}')">Tạo theo mã</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
          <div class="timer-box" id="${kind}-timer-display">${formatTime(timers[kind].sec)}</div>
          <button class="btn sm" onclick="App.toggleTimer('${kind}')">${timers[kind].running ? 'Tạm dừng' : 'Bắt đầu đếm giờ'}</button>
          <button class="btn sm ok" onclick="App.submitExam('${kind}')">✓ Nộp bài &amp; Chấm</button>
          <button class="btn sm" onclick="App.toggleAllAns('${kind}')">${user.showAllAns ? 'Ẩn tất cả đáp án' : 'Hiện tất cả đáp án'}</button>
          <button class="btn sm" onclick="window.print()">🖨 In đề</button>
        </div>
      </div>
    `;

    const summaryBar = user.submitted ? `
      <div class="score-summary no-print">
        <div>
          <strong>KẾT QUẢ BÀI LÀM (${exam.seed}):</strong>
          Trắc nghiệm: <strong>${mcqScore.toFixed(2).replace('.', ',')} / 2,0 đ</strong>
          (${exam.mcq.filter((q) => user.mcq[q.examNo] === q.answerIndex).length}/8 câu đúng)
          • Tự luận (tự chấm): <strong>${essayScore.toFixed(2).replace('.', ',')} / 8,0 đ</strong>
        </div>
        <div style="font-size:18px;">Tổng điểm: <strong>${totalScore} / 10</strong></div>
      </div>` : '';

    const mcqHtml = exam.mcq.map((q) => {
      const chosen = user.mcq[q.examNo];
      const showSol = user.showAllAns || user.reveal[`m-${q.examNo}`] || user.submitted;
      return `
        <div class="question-box">
          <div class="q-header">
            <div><strong>Câu ${q.examNo}</strong> <span class="tag ${isMath ? '' : 'bio'}">${q.topic} • ${String(q.points).replace('.', ',')} đ</span></div>
            <button class="btn sm no-print" onclick="App.toggleExamReveal('${kind}', 'm-${q.examNo}')">${showSol ? 'Ẩn đáp án' : 'Xem đáp án'}</button>
          </div>
          ${q.svg || ''}
          ${q.htmlExtra || ''}
          <div class="q-prompt">${fmtRich(q.prompt)}</div>
          <div class="mcq-grid">
            ${q.options.map((opt, oi) => {
              let cls = 'mcq-opt';
              if (user.submitted || user.showAllAns) {
                if (oi === q.answerIndex) cls += ' correct';
                else if (oi === chosen) cls += ' incorrect';
              } else if (oi === chosen) {
                cls += ' selected';
              }
              return `<button class="${cls}" onclick="App.pickExamMcq('${kind}', ${q.examNo}, ${oi})"><strong>${letters[oi]}.</strong> <span>${fmtRich(opt)}</span></button>`;
            }).join('')}
          </div>
          ${showSol ? `<div class="solution-box ${isMath ? '' : 'bio'}"><strong>Đáp án đúng: ${q.answerLetter}.</strong> ${fmtRich(q.solution)}</div>` : ''}
        </div>`;
    }).join('');

    const essayHtml = exam.essays.map((q) => {
      const key = String(q.examNo);
      const showSol = user.showAllAns || user.reveal[`e-${key}`];
      const steps = [];
      for (let s = 0; s <= q.points + 0.001; s += 0.25) steps.push(Number(s.toFixed(2)));
      const curSelf = Number(user.selfScore[key] || 0);

      let quickCheck = '';
      if (isMath && (q.expectedNumber !== undefined || q.expectedPair)) {
        const val = (user.essays && user.essays[key]) || '';
        const chk = user.essays && user.essays[`chk-${key}`];
        quickCheck = `
          <div class="check-row no-print">
            <span style="font-size:13px;font-weight:600;">${q.checkHint || 'Kiểm tra nhanh đáp số:'}</span>
            <input class="check-input" id="ex-${kind}-${key}" value="${escapeHtml(val)}" placeholder="Nhập đáp số...">
            <button class="btn sm primary" onclick="App.checkExamEssay('${key}')">Kiểm tra</button>
            ${chk === true ? '<span style="color:var(--ok);font-weight:700;">✓ Khớp đáp án</span>' : (chk === false ? `<span style="color:var(--danger);font-weight:700;">✗ Chưa khớp (${q.expectedText})</span>` : '')}
          </div>`;
      }

      return `
        <div class="question-box">
          <div class="q-header">
            <div>
              <strong>Câu ${q.examNo} (${String(q.points).replace('.', ',')} điểm)</strong>
              <span class="tag ${isMath ? '' : 'bio'}" style="margin-left:6px;">${q.topic || ''}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;" class="no-print">
              <label style="font-size:12.5px;color:var(--muted);">Tự chấm:
                <select class="self-score-select" onchange="App.setSelfScore('${kind}', '${key}', this.value)">
                  ${steps.map((v) => `<option value="${v}" ${Math.abs(v - curSelf) < 0.01 ? 'selected' : ''}>${String(v).replace('.', ',')} đ</option>`).join('')}
                </select>
              </label>
              <button class="btn sm" onclick="App.toggleExamReveal('${kind}', 'e-${key}')">${showSol ? 'Ẩn đáp án' : 'Xem đáp án & thang điểm'}</button>
            </div>
          </div>
          ${q.svg || ''}
          ${q.htmlExtra || ''}
          <div class="q-prompt">${fmtRich(q.prompt)}</div>
          ${quickCheck}
          ${showSol ? `
            <div class="solution-box ${isMath ? '' : 'bio'}">
              ${q.rubric ? `<div class="rubric-line">Biểu điểm tham khảo: ${fmtRich(q.rubric)}</div>` : ''}
              <strong>Đáp án tham khảo:</strong>\n${fmtRich(q.solution)}
            </div>` : ''}
        </div>`;
    }).join('');

    return `
      ${toolbar}
      ${summaryBar}
      <article class="exam-paper">
        <div class="paper-head">
          <div>
            <div style="font-size:12.5px;font-weight:700;">SỞ GIÁO DỤC VÀ ĐÀO TẠO HÀ TĨNH (ĐỀ THAM KHẢO TƯƠNG ĐƯƠNG)</div>
            <h2>${exam.title}</h2>
            <div style="font-size:13.5px;color:var(--muted);">${exam.subtitle}</div>
          </div>
          <div style="text-align:right;font-size:13.5px;">
            <div><strong>Mã đề:</strong> ${escapeHtml(exam.seed)}</div>
            <div><strong>Thời gian làm bài:</strong> ${exam.durationMinutes} phút</div>
            <div><strong>Thang điểm:</strong> 10,0 điểm</div>
          </div>
        </div>

        <h3 class="section-title">Phần I. Trắc nghiệm khách quan (2,0 điểm)</h3>
        <p class="small-note">Trong mỗi câu hỏi từ Câu 1 đến Câu 8, chọn một phương án đúng duy nhất (0,25 điểm/câu).</p>
        ${mcqHtml}

        <h3 class="section-title">Phần II. Tự luận (8,0 điểm)</h3>
        <p class="small-note">Thí sinh trình bày lời giải chi tiết ra giấy, có thể đối chiếu với đáp án tham khảo và tự chấm theo biểu điểm từng câu.</p>
        ${essayHtml}
      </article>
    `;
  }

  function render() {
    const root = document.getElementById('app-root');
    if (!root) return;
    if (activeTab === 'home') root.innerHTML = renderHome();
    else if (activeTab === 'math-topics') root.innerHTML = renderMathTopics();
    else if (activeTab === 'math-exam') root.innerHTML = renderExamRoom('math');
    else if (activeTab === 'bio-exam') root.innerHTML = renderExamRoom('bio');
    H.renderMath(root);
  }

  // ==================== ACTIONS ====================
  global.App = {
    setTab,
    openTopic(id) {
      activeTopicId = id;
      state.lastTopicId = id;
      activeQIdx = 0;
      extraQuestion = null;
      showAllInTopic = false;
      saveState();
      setTab('math-topics');
    },
    selectTopic(id) {
      activeTopicId = id;
      state.lastTopicId = id;
      activeQIdx = 0;
      extraQuestion = null;
      saveState();
      render();
    },
    setFilter(f) {
      topicFilter = f;
      activeQIdx = 0;
      render();
    },
    jumpQ(i) {
      activeQIdx = i;
      render();
    },
    toggleShowAll() {
      showAllInTopic = !showAllInTopic;
      render();
    },
    genExtra() {
      extraQuestion = global.generateExtraTopicQuestion(activeTopicId, Date.now());
      render();
    },
    pickTopicMcq(qId, optIdx, isExtra) {
      if (isExtra && extraQuestion) {
        extraQuestion._prog = {
          chosen: optIdx,
          showSol: true,
          status: optIdx === extraQuestion.answerIndex ? 'done' : 'review'
        };
        render();
        return;
      }
      const qs = global.getMathTopicQuestions(activeTopicId);
      const q = qs.find((x) => x.id === qId);
      const m = getProgressMap(activeTopicId);
      m[qId] = {
        ...(m[qId] || {}),
        chosen: optIdx,
        showSol: true,
        status: optIdx === q.answerIndex ? 'done' : 'review'
      };
      saveState();
      render();
    },
    toggleTopicSol(qId, isExtra) {
      if (isExtra && extraQuestion) {
        extraQuestion._prog = { ...(extraQuestion._prog || {}), showSol: !(extraQuestion._prog && extraQuestion._prog.showSol) };
        render();
        return;
      }
      const m = getProgressMap(activeTopicId);
      m[qId] = { ...(m[qId] || {}), showSol: !(m[qId] && m[qId].showSol) };
      saveState();
      render();
    },
    checkTopicEssay(qId, isExtra) {
      const inp = document.getElementById(`inp-${qId}`);
      const raw = inp ? inp.value : '';
      const q = isExtra ? extraQuestion : global.getMathTopicQuestions(activeTopicId).find((x) => x.id === qId);
      let ok = false;
      if (q.expectedPair) {
        const pair = H.parsePairAnswer(raw);
        ok = !!pair && Math.abs(pair[0] - q.expectedPair[0]) < 1e-3 && Math.abs(pair[1] - q.expectedPair[1]) < 1e-3;
      } else if (q.expectedNumber !== undefined) {
        const val = H.parseNumericAnswer(raw);
        ok = val !== null && Math.abs(val - q.expectedNumber) <= 0.06;
      }
      if (isExtra && extraQuestion) {
        extraQuestion._prog = { ...(extraQuestion._prog || {}), typed: raw, checkResult: ok, status: ok ? 'done' : 'review', showSol: !ok || (extraQuestion._prog && extraQuestion._prog.showSol) };
        render();
        return;
      }
      const m = getProgressMap(activeTopicId);
      m[qId] = { ...(m[qId] || {}), typed: raw, checkResult: ok, status: ok ? 'done' : 'review', showSol: !ok || (m[qId] && m[qId].showSol) };
      saveState();
      render();
    },
    markTopicStatus(qId, status) {
      const m = getProgressMap(activeTopicId);
      m[qId] = { ...(m[qId] || {}), status };
      saveState();
      render();
    },
    newExam(kind) {
      if (kind === 'math') initNewMathExam();
      else initNewBioExam();
      render();
    },
    loadSeed(kind) {
      const inp = document.getElementById(`seed-input-${kind}`);
      const val = inp ? inp.value.trim() : '';
      if (!val) return;
      if (kind === 'math') initNewMathExam(val);
      else initNewBioExam(val);
      render();
    },
    toggleTimer,
    pickExamMcq(kind, no, idx) {
      const u = kind === 'math' ? mathUser : bioUser;
      u.mcq[no] = idx;
      render();
    },
    toggleExamReveal(kind, key) {
      const u = kind === 'math' ? mathUser : bioUser;
      u.reveal[key] = !u.reveal[key];
      render();
    },
    toggleAllAns(kind) {
      const u = kind === 'math' ? mathUser : bioUser;
      u.showAllAns = !u.showAllAns;
      render();
    },
    submitExam(kind) {
      const u = kind === 'math' ? mathUser : bioUser;
      u.submitted = true;
      u.showAllAns = true;
      const t = timers[kind];
      clearInterval(t.id);
      t.running = false;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    setSelfScore(kind, key, val) {
      const u = kind === 'math' ? mathUser : bioUser;
      u.selfScore[key] = Number(val);
      if (u.submitted) render();
    },
    checkExamEssay(key) {
      const inp = document.getElementById(`ex-math-${key}`);
      const raw = inp ? inp.value : '';
      const q = mathExam.essays.find((x) => String(x.examNo) === String(key));
      let ok = false;
      if (q.expectedPair) {
        const pair = H.parsePairAnswer(raw);
        ok = !!pair && Math.abs(pair[0] - q.expectedPair[0]) < 1e-3 && Math.abs(pair[1] - q.expectedPair[1]) < 1e-3;
      } else if (q.expectedNumber !== undefined) {
        const val = H.parseNumericAnswer(raw);
        ok = val !== null && Math.abs(val - q.expectedNumber) <= 0.06;
      }
      mathUser.essays[key] = raw;
      mathUser.essays[`chk-${key}`] = ok;
      if (!ok) mathUser.reveal[`e-${key}`] = true;
      render();
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.tab));
    });
    render();
  });
})(window);
