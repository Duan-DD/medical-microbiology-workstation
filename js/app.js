(() => {
  "use strict";
  const { chapterGroups, chapterPriorities, textbookNotes, reviewReferences = {}, studyTopics: topics, studyQuestions: questions, questionSections = {}, quickQuestions, studyStore: store } = window;
  const modules = [
    ["ask", "教材知识问答", "message", "输入问题，从本地知识库检索相关知识与解释。", "开始提问"],
    ["notes", "知识点整理", "book", "按教材章节浏览知识点，整理自己的学习笔记。", "浏览章节"],
    ["memory", "知识点背诵版", "layers", "用精简卡片回忆要点，标记掌握情况与重点。", "开始背诵"],
    ["quiz", "智能生成题目", "clipboard", "按章节、题型和难度随机抽题，作答后查看解析。", "开始练习"],
    ["wrong", "错题复习", "rotate", "回顾答错的客观题，重新作答并标记掌握。", "复习错题"],
    ["study", "学习记录", "calendar", "每日打卡、记录学习总结，查看累积进度。", "查看记录"]
  ];
  const pages = new Map([["home", "工作台"], ["review", "今日复习"], ...modules.map(([key, label]) => [key, label])]);
  const chapterTitles = new Map(chapterGroups.flatMap(group => group.chapters));
  const priorityLabels = { core: "主线必看", reinforce: "重点巩固" };
  const priorityGroups = Object.entries(chapterPriorities).map(([key, ids]) => [key, new Set(ids)]);
  const chapterPriority = new Map(priorityGroups.flatMap(([key, ids]) => [...ids].map(id => [id, key])));
  const sectionNumbers = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  const topicsById = new Map(topics.map(topic => [topic.id, topic]));
  const textbookSections = [...chapterTitles.keys()].flatMap(chapter => (textbookNotes[chapter] || []).map((section, index) => ({
    ...section,
    extra: section.extra || [],
    review: section.review || [],
    references: (section.referenceIds || []).map(id => reviewReferences[id]).filter(Boolean),
    related: (section.topicIds || []).map(id => topicsById.get(id)).filter(Boolean),
    chapter,
    id: `section-${chapter}-${index + 1}`,
    number: chapter === 35 ? "" : typeof chapter === "number" || chapter === "intro" ?
      `第${sectionNumbers[index]}节` : `附${chapter.split("-")[1]}-${index + 1}`
  })));
  const sectionsById = new Map(textbookSections.map(section => [section.id, section]));
  const questionsBySection = new Map();
  for (const question of questions) {
    if (question.type === "short") continue;
    for (const id of questionSections[question.id] || []) {
      if (!questionsBySection.has(id)) questionsBySection.set(id, []);
      questionsBySection.get(id).push(question);
    }
  }
  const reviewRatings = { forgot: "忘了", unsure: "有点模糊", confident: "熟练" };
  const typeNames = { single: "单选题", multiple: "多选题", truefalse: "判断题", short: "简答题" };
  const levelNames = { basic: "基础", medium: "进阶", advanced: "挑战" };
  const icons = {
    microscope: '<path d="M6 18h8M3 22h19M14 22a7 7 0 1 0 0-14h-1M9 14h2l1.5-3.5L10 9l-2 4zm2-5 2.6-5.5 2.7 1.3L14 10zM14 3l.8-1.3"/>',
    home: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    message: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3.5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M10.5 9a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.8m0 2.7h.01"/>',
    book: '<path d="M12 6v15M3 4h4a5 5 0 0 1 5 3 5 5 0 0 1 5-3h4v15h-4a7 7 0 0 0-5 2 7 7 0 0 0-5-2H3Z"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6m-6 5h6"/>',
    rotate: '<path d="M4 11a8 8 0 1 1 1.7 6M4 5v6h6m2-3v4l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5 2 2 4-4"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
    eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    upload: '<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name] || ""}</svg>`;
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
  const normalize = text => String(text).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}+-]/gu, "");
  const $ = selector => document.querySelector(selector);
  const dateLabel = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" });
  const timeLabel = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" });
  function dateKey(date = new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  }
  function reviewDate(today, days) {
    const date = new Date(today + "T12:00:00");
    date.setDate(date.getDate() + days);
    return dateKey(date);
  }
  function nextReview(previous, rating, today, kind) {
    const step = rating === "confident"
      ? Math.min(3, Math.max(1, (previous?.step || 0) + Number(!previous || previous.due <= today)))
      : 0;
    const intervals = kind === "sections" ? [0, 7, 14, 30] : [0, 3, 7, 14];
    const days = step ? intervals[step] : rating === "unsure" ? 3 : 1;
    return { last: today, due: reviewDate(today, days), step };
  }
  function chapterLabel(id) {
    const key = /^\d+$/.test(String(id)) ? Number(id) : id;
    const title = chapterTitles.get(key);
    if (!title) return "自定义章节";
    if (typeof key === "number") return `第 ${key} 章 · ${title}`;
    if (key.startsWith("appendix-")) return `附录 ${key.split("-")[1]} · ${title}`;
    return title;
  }
  function matchesChapter(scope, chapter) {
    if (!scope) return true;
    return Object.hasOwn(priorityLabels, scope) ? chapterPriority.get(chapter) === scope : String(chapter) === scope;
  }
  function chapterOptions(current = "", items) {
    const option = (id, label) => `<option value="${id}" ${String(id) === current ? "selected" : ""}>${escape(label)}</option>`;
    const count = scope => items.filter(item => matchesChapter(scope, item.chapter)).length;
    const priorities = items ? `<optgroup label="按复习顺序">
      ${priorityGroups.map(([key]) => option(key, `${priorityLabels[key]}（${count(key)}）`)).join("")}
    </optgroup>` : "";
    return `<option value="">全部章节</option>${priorities}${chapterGroups.map(group => `<optgroup label="${escape(group.title)}">
      ${group.chapters.map(([id]) => {
        if (!items) return option(id, chapterLabel(id));
        const priority = priorityLabels[chapterPriority.get(id)];
        return option(id, `${chapterLabel(id)}（${count(String(id))}${priority ? ` · ${priority}` : ""}）`);
      }).join("")}
    </optgroup>`).join("")}`;
  }
  const badge = label => `<span class="badge">${escape(label)}</span>`;
  const empty = (symbol, title, detail, link = "") => `<div class="empty"><div class="glyph">${icon(symbol)}</div><strong>${title}</strong><p>${detail}</p>${link}</div>`;
  const heading = (title, summary) => `<section class="page-heading"><h1>${title}</h1><p>${summary}</p></section>`;
  const percent = score => Math.round(score * 100) + "%";
  const values = object => Object.values(object);
  const sectionSearchText = new Map(textbookSections.map(section => [
    section.id,
    normalize([
      chapterLabel(section.chapter), section.number, section.title, section.summary, section.detail,
      ...section.review.flat(), ...section.extra, section.exam,
      ...section.related.flatMap(topic => [topic.title, topic.summary, ...topic.keywords, ...values(topic.sections)])
    ].join(" "))
  ]));

  const state = {
    ask: "",
    notes: { chapter: "", query: "" },
    memory: { chapter: "", filter: "", view: "memory", open: new Set() },
    quiz: { chapter: "", type: "", level: "", count: 5, session: null },
    wrong: { chapter: "", filter: "pending", retry: null }
  };
  let current = "home";
  let anchor = "";
  let noticeTimer;
  const storageManager = navigator.storage;
  let protection = typeof storageManager?.persist === "function" ? "available" : "unsupported";
  const protectionMessages = {
    available: "可以请浏览器优先保留本站的学习记录。",
    requesting: "正在请求浏览器保留学习记录。",
    granted: "浏览器已允许优先保留本站记录。",
    declined: "浏览器暂未允许长期保留。本站仍使用当前浏览器自动保存。",
    unsupported: "当前浏览器使用普通的本机存储。"
  };

  function showStorageStatus() {
    const label = store.hasPending ? "有改动尚未保存" : store.issue ? "本机记录读取异常" :
      store.hasSaved ? "记录已保存到本浏览器" : "此浏览器暂无学习记录";
    $("#storage-status").textContent = label;
    const backupStatus = $("#backup-storage-status");
    if (backupStatus) backupStatus.textContent = label;
    const notice = $("#storage-error");
    notice.hidden = !store.issue;
    notice.querySelector("p").textContent = store.issue;
    notice.querySelector("[data-action='retry-storage']").textContent = store.hasPending ? "重试保存" : "重新读取";
    notice.querySelector("[data-action='export']").hidden = !store.hasPending;
  }
  function showProtectionStatus() {
    const status = $("#storage-protection-status");
    if (!status) return;
    status.textContent = protectionMessages[protection];
    const button = $("[data-action='retain-storage']");
    button.hidden = ["granted", "unsupported"].includes(protection);
    button.disabled = protection === "requesting";
  }
  async function checkProtection() {
    if (typeof storageManager?.persisted !== "function") return;
    try {
      const persisted = await storageManager.persisted();
      if (persisted && protection === "available") {
        protection = "granted";
        showProtectionStatus();
      }
    } catch {
      // Browsers can decline to report this setting.
    }
  }
  async function requestProtection() {
    protection = "requesting";
    showProtectionStatus();
    try {
      protection = await storageManager.persist() ? "granted" : "declined";
    } catch {
      protection = "declined";
    }
    showProtectionStatus();
    notify(protectionMessages[protection]);
  }

  function notify(message) {
    $("#notice").textContent = message;
    $("#notice").classList.add("shown");
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $("#notice").classList.remove("shown"), 3800);
  }
  function save(change, message) {
    const saved = store.update(change);
    showStorageStatus();
    notify(saved ? message : store.issue);
    return saved;
  }
  function stats() {
    const data = store.data;
    return {
      known: topics.filter(topic => data.mastery[topic.id] === "known").length,
      attempted: data.attempts.reduce((sum, attempt) => sum + attempt.items.length, 0),
      wrong: values(data.wrong).filter(item => !item.mastered).length,
      days: Object.keys(data.checkins).length
    };
  }
  function metricsCards(data) {
    return `<div class="metrics">
      ${[
        ["layers", data.known, "已掌握知识点", "#memory"],
        ["clipboard", data.attempted, "累计已答题", "#quiz"],
        ["rotate", data.wrong, "待复习错题", "#wrong"],
        ["calendar", data.days, "累计打卡天数", "#study"]
      ].map(([symbol, value, label, href]) => `<a class="metric panel" href="${href}"><span class="glyph">${icon(symbol)}</span>
        <span><strong>${value}</strong><small>${label}</small></span></a>`).join("")}
    </div>`;
  }
  function progressCard(data) {
    const ratio = topics.length ? data.known / topics.length : 0;
    const todayDone = Boolean(store.data.checkins[dateKey()]);
    return `<section class="panel progress-panel" aria-label="学习进度">
      <div class="section-line"><h2>学习进度</h2><span class="glyph compact">${icon("target")}</span></div>
      <div class="ring" style="--progress:${ratio * 100}%" role="img" aria-label="已掌握 ${percent(ratio)}">
        <div><strong>${percent(ratio)}</strong><span>知识掌握率</span></div>
      </div>
      <div class="progress-detail"><span>已掌握知识点</span><strong>${data.known} / ${topics.length}</strong></div>
      <div class="progress-detail"><span>已完成练习</span><strong>${store.data.attempts.length} 次</strong></div>
      <a class="button secondary block" href="#study/checkin">${icon("calendar")}${todayDone ? "查看今日打卡" : "今日打卡"}</a>
    </section>`;
  }
  function reviewQueue() {
    const { reviews, wrong } = store.data;
    const sections = Object.entries(reviews.sections).flatMap(([id, plan]) => {
      const section = sectionsById.get(id);
      return section ? [{ title: section.title, chapter: section.chapter, href: "#notes/" + id, due: plan.due }] : [];
    });
    const questions = values(wrong).filter(item => !item.mastered).map(item => ({
      title: item.prompt, chapter: item.chapter, href: "#wrong/" + item.id,
      due: reviews.questions[item.id]?.due || dateKey(new Date(item.at))
    }));
    const today = dateKey();
    const byDue = (a, b) => a.due.localeCompare(b.due);
    return {
      dueSections: sections.filter(item => item.due <= today).sort(byDue),
      dueQuestions: questions.filter(item => item.due <= today).sort(byDue),
      upcoming: [...sections, ...questions].filter(item => item.due > today).sort(byDue)
    };
  }
  function reviewList(items, button) {
    return `<ul class="review-list">${items.map(item => `<li>
      <div><p class="muted">${escape(chapterLabel(item.chapter))} · <time datetime="${item.due}">${item.due}</time></p>
        <strong>${escape(item.title)}</strong></div>
      <a class="button outline" href="${escape(item.href)}">${button || (item.href.startsWith("#wrong/") ? "查看错题" : "阅读小节")}</a>
    </li>`).join("")}</ul>`;
  }
  function review() {
    const { dueSections, dueQuestions, upcoming } = reviewQueue();
    return `${heading("今日复习", "按到期日复习小节和错题。阅读后标记熟悉程度，重练后按答题结果安排下次复习。")}
      <div class="stack">
        <section class="panel pad review-schedule">
          <h2>到期小节 ${dueSections.length} 节</h2>
          ${dueSections.length ? reviewList(dueSections, "阅读小节") : `<p class="muted">当前没有到期小节。阅读后可在小节底部标记熟悉程度。</p><a class="text-link" href="#notes">去读教材小节</a>`}
        </section>
        <section class="panel pad review-schedule">
          <h2>到期错题 ${dueQuestions.length} 道</h2>
          ${dueQuestions.length ? reviewList(dueQuestions, "练习错题") : `<p class="muted">当前没有到期错题。新错题会排到次日。</p><a class="text-link" href="#quiz">开始新练习</a>`}
        </section>
        ${upcoming.length ? `<details class="panel pad detail-drop">
          <summary>接下来安排 · ${upcoming.length} 项</summary>${reviewList(upcoming)}
        </details>` : ""}
      </div>`;
  }
  function home() {
    const data = stats();
    const { dueSections, dueQuestions } = reviewQueue();
    return `<section class="hero">
      <div class="hero-image" aria-hidden="true"></div>
      <div class="hero-content">
        <span class="hero-label"><i></i>本科课程学习平台</span>
        <h1>医学微生物学<br>AI 智能学习工作站</h1>
        <p>配合人卫版《医学微生物学》第 10 版使用。<br>按章节查知识、背要点、做练习和打卡。</p>
        <div class="actions"><a class="button primary" href="#notes">${icon("book")}浏览知识点</a><a class="button hero-secondary" href="#quiz">${icon("clipboard")}开始练习</a></div>
      </div>
    </section>
    ${metricsCards(data)}
    <div class="home-columns">
      <section aria-labelledby="tools-title">
        <div class="section-line home-section"><h2 id="tools-title">学习工具</h2></div>
        <div class="module-grid">
          ${modules.map(([id, label, symbol, description, action]) => `<a class="module panel" href="#${id}">
            <span class="glyph">${icon(symbol)}</span><h3>${label}</h3>
            <p>${description}</p><span class="module-link">${action}</span></a>`).join("")}
        </div>
      </section>
      <aside class="home-rail">
        <section class="panel compact-panel">
          <h2>今日复习</h2><p>到期小节 ${dueSections.length} 节 · 到期错题 ${dueQuestions.length} 道</p>
          <a class="button secondary block" href="#review">打开复习清单</a>
        </section>
        ${progressCard(data)}
        <section class="panel compact-panel"><h2>教材与内容</h2>
          <p>逐节查看绪论、39 章和附录的复习笔记，共 ${textbookSections.length} 个条目。另有 ${questions.length} 道练习题。</p>
          <a class="text-link" href="#notes">查看教材章节</a>
        </section>
      </aside>
    </div>`;
  }

  function scoreQuery(topic, query) {
    const needle = normalize(query);
    if (!needle) return 0;
    const title = normalize(topic.title);
    let score = title.includes(needle) || needle.includes(title) ? 12 : 0;
    for (const keyword of new Set(topic.keywords.map(normalize))) {
      if (keyword && (needle.includes(keyword) || (needle.length >= 2 && keyword.includes(needle)))) {
        score += Math.min(keyword.length, 6) + 1;
      }
    }
    return score;
  }
  function askResults() {
    if (!state.ask) return empty("message", "输入问题开始检索", "也可以直接选择一个常见问题。");
    const matches = topics.map(topic => ({ topic, score: scoreQuery(topic, state.ask) }))
      .filter(match => match.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
    if (!matches.length) return empty("search", "暂未找到匹配知识点", "试试使用更短的关键词，例如“革兰染色”或“衣壳”。");
    return `<div class="section-line"><h2>检索结果</h2><span class="muted">${matches.length} 条相关知识</span></div>
      ${matches.map(({ topic }) => `<article class="panel pad result">
        ${badge(chapterLabel(topic.chapter))}
        <h3>${escape(topic.title)}</h3><p>${escape(topic.summary)}</p>
        <dl class="definitions">${sections(topic)}</dl>
        <a class="text-link" href="#notes/${topic.id}">查看详细笔记</a>
      </article>`).join("")}`;
  }
  function ask() {
    return `${heading("教材知识问答", "用问题或关键词在速通知识库中查找解释。")}
      <div class="info-bar">${icon("info")}这里使用本地知识库关键词检索，无大模型参与。</div>
      <section class="panel pad">
        <form id="ask-form" class="search-form">
          <div class="input-icon">${icon("search")}<input id="ask-input" name="query" aria-label="输入你的问题" placeholder="例如：革兰阳性菌与阴性菌有什么区别？" maxlength="240" value="${escape(state.ask)}" required></div>
          <button class="button primary" type="submit">检索知识</button>
        </form>
        <h2 class="small-title">常见问题</h2>
        <div class="chips">${quickQuestions.map(question => `<button type="button" class="chip" data-action="quick" data-value="${escape(question)}">${escape(question)}</button>`).join("")}</div>
      </section><section id="ask-results" class="stack results" aria-live="polite">${askResults()}</section>`;
  }

  function sections(topic) {
    return Object.entries(topic.sections).map(([label, content]) => `<div><dt>${escape(label)}</dt><dd>${escape(content)}</dd></div>`).join("");
  }
  function noteForm(id, label) {
    return `<form class="stack-tight" data-form="note" data-id="${id}">
      <label for="note-${id}">${label}</label>
      <textarea id="note-${id}" name="note" rows="3" maxlength="5000" placeholder="写下你的理解、易错点或教材页码。">${escape(store.data.notes[id] || "")}</textarea>
      <div class="actions"><button class="button primary" type="submit">保存笔记</button></div>
    </form>`;
  }
  function sectionScheduleText(id) {
    const plan = store.data.reviews.sections[id];
    return plan ? `下次复习 ${plan.due}` : "标记熟悉程度后加入复习清单";
  }
  function sectionReviewControls(id) {
    return `<div class="section-review-controls">
      <p class="muted" data-review-status aria-live="polite">${sectionScheduleText(id)}</p>
      <div class="actions">${Object.entries(reviewRatings).map(([value, label]) =>
        `<button type="button" class="button outline" data-action="section-review" data-id="${id}" data-value="${value}">${label}</button>`).join("")}
        <a class="text-link" href="#review">今日复习</a></div>
    </div>`;
  }
  function relatedNote(topic) {
    return `<details id="topic-${topic.id}" class="panel topic related-topic" ${anchor === topic.id ? "open" : ""}>
      <summary><span class="topic-label"><strong>${escape(topic.title)}</strong></span><span class="caret">${icon("chevron")}</span></summary>
      <div class="topic-content">
        <dl class="definitions">${sections(topic)}</dl>
        ${noteForm(topic.id, "我的知识点笔记")}
      </div>
    </details>`;
  }
  function textbookSection(section, searchOpen) {
    const { extra, review, references, related } = section;
    const open = searchOpen || anchor === section.id || related.some(topic => topic.id === anchor);
    return `<details id="${section.id}" class="panel topic textbook-section" ${open ? "open" : ""}>
      <summary>
        <span class="topic-label">
          <strong>${section.number ? `<span class="section-number">${section.number}</span>` : ""}${escape(section.title)}</strong>
          <span>${escape(section.summary)}</span>
        </span><span class="caret">${icon("chevron")}</span>
      </summary>
      <div class="topic-content">
        <dl class="definitions">
          <div><dt>详细知识点</dt><dd>${escape(section.detail)}</dd></div>
          ${review.length ? `<div><dt>期末精读</dt><dd><ul class="section-review-points">
            ${review.map(([label, content]) => `<li><strong>${escape(label)}</strong><p>${escape(content)}</p></li>`).join("")}
          </ul></dd></div>` : ""}
          ${extra.length ? `<div><dt>补充考点</dt><dd><ul class="section-points">${extra.map(point => `<li>${escape(point)}</li>`).join("")}</ul></dd></div>` : ""}
          <div><dt>期末辨析</dt><dd>${escape(section.exam)}</dd></div>
        </dl>
        ${references.length ? `<div class="section-references">
          <span>公开参考资料</span>
          <ul>${references.map(([label, url]) => `<li><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a></li>`).join("")}</ul>
        </div>` : ""}
        ${related.length ? `<div class="related-notes"><h3>关联知识卡片</h3>${related.map(relatedNote).join("")}</div>` : ""}
        ${sectionReviewControls(section.id)}
        ${noteForm(section.id, "我的本节笔记")}
      </div>
    </details>`;
  }
  function noteResults() {
    const { chapter, query } = state.notes;
    const words = query.trim().split(/\s+/u).map(normalize).filter(Boolean);
    const groups = new Map();
    for (const section of textbookSections) {
      if (!matchesChapter(chapter, section.chapter)) continue;
      if (!words.every(word => sectionSearchText.get(section.id).includes(word))) continue;
      if (!groups.has(section.chapter)) groups.set(section.chapter, []);
      groups.get(section.chapter).push(section);
    }
    if (!groups.size) return empty("book", "没有匹配的知识点", "试试其它关键词或复习范围。");
    return [...groups].map(([id, selected]) => {
      const priority = priorityLabels[chapterPriority.get(id)];
      const count = id === 35 ? "整章笔记" : `${selected.length} ${typeof id === "string" && id.startsWith("appendix-") ? "个条目" : "节"}`;
      return `<section class="topic-group">
        <div class="section-line wrap"><h2>${escape(chapterLabel(id))}</h2><div class="chips">${priority ? badge(priority) : ""}<span class="muted">${count}</span></div></div>
        ${selected.map(section => textbookSection(section, words.length > 0)).join("")}
      </section>`;
    }).join("");
  }
  function notes() {
    return `${heading("知识点整理", "按第 10 版教材顺序复习。先读一句速记，展开小节查看期末精读、易错点和参考资料。")}
      <div class="panel pad filters">
        <label class="field">复习范围<select id="notes-chapter">${chapterOptions(state.notes.chapter, textbookSections)}</select></label>
        <label class="field grow">关键词<input type="search" id="notes-query" value="${escape(state.notes.query)}" maxlength="100" placeholder="搜索知识点、术语或定义"></label>
      </div><div id="note-results" class="stack results">${noteResults()}</div>`;
  }
  function memoryResults() {
    const data = store.data;
    const { chapter, filter, view } = state.memory;
    const found = topics.filter(topic => (matchesChapter(chapter, topic.chapter)) &&
      (!filter || (filter === "favorites" ? data.favorites[topic.id] : data.mastery[topic.id] !== "known")));
    if (!found.length) return empty("layers", "当前筛选下没有知识点", "可更换章节或调整查看范围。");
    return found.map(topic => {
      const known = data.mastery[topic.id] === "known";
      const recorded = data.mastery[topic.id] === "unknown";
      const saved = Boolean(data.favorites[topic.id]);
      return `<article class="panel pad memory-card">
        <div class="section-line"><div class="chips">${badge(chapterLabel(topic.chapter))}${badge(known ? "已掌握" : recorded ? "未掌握" : "待学习")}</div>
          <button type="button" class="icon-button favorite" aria-pressed="${saved}" aria-label="${saved ? "取消收藏" : "收藏"} ${escape(topic.title)}" data-action="favorite" data-id="${topic.id}">${icon("bookmark")}</button>
        </div>
        <h2>${escape(topic.title)}</h2><p class="muted">${escape(topic.summary)}</p>
        <div class="answer-box memory-answer" id="memory-${topic.id}">
          ${view === "memory" ? `<ul>${topic.memory.map(point => `<li>${escape(point)}</li>`).join("")}</ul>` : `<dl class="definitions">${sections(topic)}</dl>`}
        </div>
        <div class="actions">
          <button type="button" class="button outline" data-action="mastery" data-id="${topic.id}" data-value="known" aria-pressed="${known}">已掌握</button>
          <button type="button" class="button outline" data-action="mastery" data-id="${topic.id}" data-value="unknown" aria-pressed="${recorded}">未掌握</button>
        </div>
      </article>`;
    }).join("");
  }
  function memory() {
    const data = stats();
    return `${heading("知识点背诵版", "直接查看背诵考点。切换理解版可查看定义、特点和机制。")}
      <div class="panel pad filters">
        <label class="field grow">复习范围<select id="memory-chapter">${chapterOptions(state.memory.chapter, topics)}</select></label>
        <label class="field">查看范围<select id="memory-filter">
          ${[["", "全部知识点"], ["pending", "仅未掌握"], ["favorites", "仅收藏"]].map(([id, label]) => `<option value="${id}" ${state.memory.filter === id ? "selected" : ""}>${label}</option>`).join("")}
        </select></label>
        <label class="field">内容版本<select id="memory-view"><option value="memory">背诵版</option><option value="understand" ${state.memory.view === "understand" ? "selected" : ""}>理解版</option></select></label>
      </div>
      <div class="thin-progress"><span>已掌握 ${data.known} / ${topics.length}</span><progress value="${data.known}" max="${topics.length || 1}" aria-label="知识掌握进度"></progress></div>
      <div id="memory-results" class="stack">${memoryResults()}</div>`;
  }

  function choicesOptions(names, value, all) {
    return `<option value="">${all}</option>${Object.entries(names).map(([key, label]) =>
      `<option value="${key}" ${key === value ? "selected" : ""}>${label}</option>`).join("")}`;
  }
  function quizPool() {
    const { chapter, type, level } = state.quiz;
    return questions.filter(q => matchesChapter(chapter, q.chapter) && (!type || q.type === type) && (!level || q.level === level));
  }
  function questionInputs(question, name) {
    if (question.type === "short") return `<textarea name="${name}" rows="3" maxlength="3000" aria-label="你的简答" placeholder="在此填写答案"></textarea>`;
    return `<div class="option-list">${question.options.map((text, index) => `<label class="option">
      <input type="${question.type === "multiple" ? "checkbox" : "radio"}" name="${name}" value="${index}">
      <span>${question.type === "truefalse" ? "" : `<b>${String.fromCharCode(65 + index)}.</b>`} ${escape(text)}</span></label>`).join("")}</div>`;
  }
  function grade(question, form, name) {
    const short = question.type === "short";
    const submitted = short ? String(form.get(name) || "").trim() : form.getAll(name).map(Number).sort((a, b) => a - b);
    const answer = short ? question.reference : question.answer.map(index => question.options[index]).join("、");
    const userAnswer = short ? submitted : submitted.map(index => question.options[index]).join("、");
    const score = short
      ? question.groups.filter(group => group.some(term => normalize(submitted).includes(normalize(term)))).length / question.groups.length
      : Number(submitted.join(",") === [...question.answer].sort((a, b) => a - b).join(","));
    const { id, chapter, type, level, prompt, explanation, options } = question;
    return { id, chapter, type, level, prompt, explanation, options, answer: question.answer, answerText: answer, userAnswer, score };
  }
  function feedback(item) {
    const judgment = item.type === "short" ? `关键词得分 ${percent(item.score)}` : item.score === 1 ? "回答正确" : "回答有误";
    return `<div class="answer-box feedback">
      <strong>${item.score === 1 ? icon("check") : icon("info")} ${judgment}</strong>
      <dl class="definitions"><div><dt>你的答案</dt><dd>${escape(item.userAnswer || "未作答")}</dd></div>
      <div><dt>${item.type === "short" ? "参考答案" : "正确答案"}</dt><dd>${escape(item.answerText)}</dd></div>
      <div><dt>解析</dt><dd>${escape(item.explanation)}</dd></div></dl>
    </div>`;
  }
  function sectionsForQuestion(item) {
    return (questionSections[item.id] || []).map(id => sectionsById.get(id))
      .filter(section => section && String(section.chapter) === String(item.chapter));
  }
  function questionNoteLinks(item) {
    const sections = sectionsForQuestion(item);
    const links = sections.map(section =>
      `<a class="text-link" href="#notes/${section.id}" aria-label="回看${escape(section.title)}">${sections.length === 1 ? "回看知识点" : `回看${escape(section.title)}`}</a>`);
    if (!links.length && textbookSections.some(section => String(section.chapter) === String(item.chapter))) {
      links.push(`<a class="text-link" href="#notes/chapter-${escape(item.chapter)}">查看本章</a>`);
    }
    return links.length ? `<div class="actions question-note-links">${links.join("")}</div>` : "";
  }
  function questionAlternatives(item) {
    return [...new Set(sectionsForQuestion(item).flatMap(section => questionsBySection.get(section.id) || []))]
      .filter(question => question.id !== item.id);
  }
  function pickAlternative(item) {
    const words = [...normalize(item.prompt + item.answerText)];
    const pairs = new Set(words.slice(1).map((letter, index) => words[index] + letter));
    const match = question => {
      const text = normalize(question.prompt + question.answer.map(index => question.options[index]).join(" "));
      return [...pairs].filter(pair => text.includes(pair)).length;
    };
    return shuffle(questionAlternatives(item)).map(question => ({ question, score: match(question) }))
      .sort((a, b) => b.score - a.score)[0]?.question;
  }
  function answerReview(items) {
    return items.map((item, index) => `<article class="panel pad review-card">
      <div class="chips">${badge(typeNames[item.type])}${badge(chapterLabel(item.chapter))}</div>
      <h3>${index + 1}. ${escape(item.prompt)}</h3>${feedback(item)}
      ${item.type !== "short" && item.score < 1 ? questionNoteLinks(item) : ""}
    </article>`).join("");
  }
  function quizSession(session) {
    if (session.result) {
      const { items, score } = session.result;
      return `<section class="panel pad quiz-summary"><div>
        <h2>练习完成 · ${percent(score)}</h2>
        <p class="muted">共 ${items.length} 题 · 完全答对 ${items.filter(item => item.score === 1).length} 题</p>
      </div><div class="actions"><a class="button secondary" href="#wrong">查看错题本</a>
      <button class="button primary" type="button" data-action="quiz-reset">再练一组</button></div></section>
      <div class="stack results">${answerReview(items)}</div>`;
    }
    return `<form id="quiz-answer" class="stack">
      <div class="section-line exercise-heading"><h2>本次练习</h2><span id="answered-count" class="muted">已作答 ${session.drafts.size} / ${session.questions.length}</span></div>
      ${session.questions.map((question, index) => `<fieldset class="panel pad question">
        <legend class="sr-only">第 ${index + 1} 题</legend>
        <div class="chips">${badge(typeNames[question.type])}${badge(levelNames[question.level])}${badge(chapterLabel(question.chapter))}</div>
        <h3>${index + 1}. ${escape(question.prompt)}</h3>
        ${question.type === "multiple" ? '<p class="muted helper">请选择全部符合题意的选项。</p>' : ""}
        ${questionInputs(question, question.id)}
      </fieldset>`).join("")}
      <div class="actions"><button class="button primary" type="submit">交卷并查看解析</button>
        <button class="button secondary" type="button" data-action="quiz-reset">返回选题</button></div>
    </form>`;
  }
  function quiz() {
    const { chapter, type, level, count, session } = state.quiz;
    return `${heading("智能生成题目", "从预设题库随机抽题。客观题自动判分，简答题按关键词给出参考分。")}
      ${session ? quizSession(session) : `<section class="panel pad">
        <h2>练习设置</h2>
        <form id="quiz-settings" class="stack-tight">
          <div class="filters quiz-filters">
            <label class="field grow">练习范围<select name="chapter">${chapterOptions(chapter, questions)}</select></label>
            <label class="field">题型<select name="type">${choicesOptions(typeNames, type, "全部题型")}</select></label>
            <label class="field">难度<select name="level">${choicesOptions(levelNames, level, "全部难度")}</select></label>
            <label class="field">抽题数量<select name="count">${[1, 3, 5, 10, 20, 30, 50].map(n =>
              `<option value="${n}" ${n === count ? "selected" : ""}>${n} 题</option>`).join("")}</select></label>
          </div>
          <div class="section-line wrap"><span id="quiz-match" class="muted" aria-live="polite"></span>
            <button class="button primary" id="quiz-start" type="submit">${icon("clipboard")}随机抽题</button></div>
        </form>
      </section>`}
      ${session ? "" : `<section class="panel compact-panel quiz-tip"><div class="glyph compact">${icon("info")}</div><div>
        <h2>评分规则</h2><p>多选题选项全部匹配得满分。简答题每匹配一个要点得对应分值，交卷后可对照参考答案。</p></div>
      </section>`}`;
  }
  function updatePool() {
    const size = quizPool().length;
    const take = Math.min(size, state.quiz.count);
    $("#quiz-match").textContent = size ? `符合条件 ${size} 题 · 本次抽取 ${take} 题` : "当前筛选无可用题目，请调整章节、题型或难度。";
    $("#quiz-start").disabled = !size;
  }
  function shuffle(pool) {
    const selection = [...pool];
    for (let i = selection.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [selection[i], selection[j]] = [selection[j], selection[i]];
    }
    return selection;
  }

  function wrongResults() {
    const { chapter, filter, retry } = state.wrong;
    const found = values(store.data.wrong).filter(item => (!chapter || String(item.chapter) === chapter) &&
      (filter === "" || item.mastered === (filter === "mastered")));
    if (!found.length) return empty("rotate", filter === "mastered" ? "没有符合条件的已掌握错题" : "当前没有待显示的错题",
      "练习中答错的客观题会自动保存在这里。", '<a class="button secondary" href="#quiz">进入练习</a>');
    return found.sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).map(item => {
      const active = retry?.id === item.id ? retry : null;
      const plan = store.data.reviews.questions[item.id];
      const variant = active?.question;
      return `<article id="wrong-${escape(item.id)}" class="panel pad review-card">
      <div class="chips">${badge(chapterLabel(item.chapter))}${badge(typeNames[item.type])}
        ${badge(item.mastered ? "已掌握" : `答错 ${item.count} 次`)}
        ${plan && !item.mastered ? badge(`下次复习 ${plan.due}`) : ""}</div>
      <h2>${escape(item.prompt)}</h2>
      ${questionNoteLinks(item)}
      ${variant ? `<h3>同小节练习 · ${escape(variant.prompt)}</h3>` : ""}
      ${active && !active.result ? `<form class="stack-tight" data-form="retry" data-id="${escape(item.id)}">
        ${questionInputs(variant || item, "retry-answer")}
        <div class="actions"><button class="button primary" type="submit">提交重练答案</button>
          <button class="button secondary" data-action="retry-cancel" data-id="${escape(item.id)}" type="button">取消</button></div>
      </form>` : `
        ${active?.result ? feedback(active.result) : `<details class="detail-drop">
          <summary>查看上次错答与解析</summary>${feedback(item)}</details>`}
        <div class="actions"><button class="button secondary" data-action="retry" data-id="${escape(item.id)}" type="button">重练原题</button>
          ${questionAlternatives(item).length ? `<button class="button outline" data-action="retry" data-id="${escape(item.id)}" data-value="variant" type="button">同小节换题</button>` : ""}
          <button class="button ${item.mastered ? "outline" : "primary"}" data-action="wrong-master" data-id="${escape(item.id)}" type="button">${item.mastered ? "恢复待复习" : "标记已掌握"}</button></div>`}
    </article>`;
    }).join("");
  }
  function wrong() {
    return `${heading("错题复习", "可回看教材小节、重练原题或换一道同小节的题。作答后会更新复习日期。")}
      <div class="panel pad filters">
        <label class="field grow">教材章节<select id="wrong-chapter">${chapterOptions(state.wrong.chapter)}</select></label>
        <label class="field">复习状态<select id="wrong-filter">
          ${[["pending", "待复习"], ["mastered", "已掌握"], ["", "全部错题"]].map(([id, label]) =>
            `<option value="${id}" ${state.wrong.filter === id ? "selected" : ""}>${label}</option>`).join("")}
        </select></label>
      </div><div id="wrong-results" class="stack results">${wrongResults()}</div>`;
  }

  function study() {
    const data = store.data;
    const today = dateKey();
    const log = data.checkins[today];
    const history = Object.entries(data.checkins).sort(([a], [b]) => b.localeCompare(a));
    const statsData = stats();
    return `${heading("学习记录", "记录每日学习内容和总结，查看掌握进度，备份浏览器中的学习数据。")}
      ${metricsCards(statsData)}
      <div class="study-grid">
        <section class="panel pad" id="checkin">
          <div class="section-line wrap"><h2>每日学习打卡</h2>${badge(log ? "今日已打卡" : today)}</div>
          <form id="checkin-form" class="stack-tight">
            <label class="field">今日学习内容<input name="content" placeholder="例如：复习细菌细胞壁与革兰染色" maxlength="160" required value="${escape(log?.content || "")}"></label>
            <label class="field">学习总结 <small>选填</small><textarea name="summary" rows="4" placeholder="记录今天的收获与需要复习的问题" maxlength="3000">${escape(log?.summary || "")}</textarea></label>
            <div class="actions"><button class="button primary" type="submit">${icon("calendar")}${log ? "更新今日记录" : "保存今日打卡"}</button></div>
          </form>
        </section>${progressCard(statsData)}
      </div>
      <section class="panel pad study-section">
        <h2>打卡历史</h2>
        ${history.length ? `<div class="log-list">${history.map(([day, item]) => `<article class="log">
          <div class="glyph compact">${icon("calendar")}</div>
          <div><time datetime="${day}">${day}</time><h3>${escape(item.content)}</h3>${item.summary ? `<p class="pre-wrap">${escape(item.summary)}</p>` : ""}</div>
        </article>`).join("")}</div>` : empty("calendar", "还没有打卡记录", "保存今天的学习内容后，历史记录会显示在这里。")}
      </section>
      <section class="panel pad study-section">
        <h2>练习历史</h2>
        ${data.attempts.length ? `<div class="log-list">${[...data.attempts].reverse().map(attempt => `<details class="attempt">
          <summary><span>${escape(timeLabel.format(new Date(attempt.at)))} · ${attempt.items.length} 题</span><strong>${percent(attempt.score)}</strong></summary>
          <div class="stack-tight">${answerReview(attempt.items)}</div></details>`).join("")}</div>` :
          empty("clipboard", "还没有练习记录", "每次交卷后可在这里回看答案和得分。")}
      </section>
      <section class="panel pad study-section" id="backup">
        <h2>数据备份</h2>
        <p id="backup-storage-status" aria-live="polite"></p>
        <p class="muted">平时用同一设备、同一浏览器和同一网址，关闭后重新打开即可继续。无痕窗口关闭或清除站点数据后，本机记录可能消失。换设备、浏览器或网址时，可用 JSON 迁移。</p>
        <p id="storage-protection-status" class="muted" aria-live="polite"></p>
        <div class="actions">
          <button class="button outline" type="button" data-action="retain-storage" hidden>开启长期保留</button>
          <button class="button primary" type="button" data-action="export">${icon("download")}导出 JSON</button>
          <button class="button secondary" type="button" data-action="choose-backup">${icon("upload")}导入 JSON</button>
          <input id="backup-file" type="file" accept=".json,application/json" hidden>
        </div>
      </section>
      <dialog id="backup-dialog" aria-labelledby="import-title">
        <form method="dialog" class="stack-tight">
          <h2 id="import-title">导入学习备份</h2>
          <p id="backup-description"></p>
          <div class="actions"><button class="button secondary" value="cancel" autofocus>取消</button>
            <button class="button primary" value="replace">确认替换</button></div>
        </form>
      </dialog>`;
  }

  const renders = { home, review, ask, notes, memory, quiz, wrong, study };
  const main = $("#main");
  $("#nav").innerHTML = `<a href="#home" data-page="home">${icon("home")}工作台</a>
    <a href="#review" data-page="review">${icon("clock")}今日复习</a>
    <div class="nav-label">学习模块</div>${modules.map(([id, label, symbol]) =>
      `<a href="#${id}" data-page="${id}">${icon(symbol)}${label}</a>`).join("")}`;
  document.querySelectorAll("[data-icon]").forEach(element => { element.innerHTML = icon(element.dataset.icon); });

  function renderPage() {
    const now = new Date();
    $("#today").dateTime = dateKey(now);
    $("#today").innerHTML = `${icon("calendar")}<span>${dateLabel.format(now)}</span>`;
    $("#breadcrumb").textContent = pages.get(current);
    document.title = current === "home" ? "医学微生物学 AI 智能学习工作站" :
      `${pages.get(current)} · 医学微生物学 AI 智能学习工作站`;
    $("#nav").querySelectorAll("a").forEach(link => {
      if (link.dataset.page === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    main.innerHTML = `<div id="storage-error" class="info-bar" role="status" hidden>
      ${icon("info")}<div class="stack-tight"><p></p><div class="actions">
        <button type="button" class="button outline" data-action="retry-storage">重试保存</button>
        <button type="button" class="button outline" data-action="export">备份当前改动</button>
      </div></div></div>` + renders[current]();
    showStorageStatus();
    showProtectionStatus();
    if (current === "quiz") {
      if ($("#quiz-settings")) updatePool();
      else if ($("#quiz-answer")) restoreDrafts();
    }
  }
  function go(focus = false) {
    const [page, target = ""] = location.hash.slice(1).split("/");
    current = pages.has(page) ? page : "home";
    anchor = target;
    if (current === "notes" && target) {
      const chapter = topicsById.get(target)?.chapter ?? sectionsById.get(target)?.chapter ??
        [...chapterTitles.keys()].find(id => target === "chapter-" + id);
      if (chapter !== undefined) state.notes = { chapter: String(chapter), query: "" };
    }
    if (current === "wrong" && Object.hasOwn(store.data.wrong, target)) {
      const item = store.data.wrong[target];
      state.wrong = { chapter: String(item.chapter), filter: item.mastered ? "mastered" : "pending", retry: null };
    }
    renderPage();
    toggleMenu(false);
    if (focus) main.focus({ preventScroll: true });
    const destination = current === "notes" ? document.getElementById("topic-" + anchor) || document.getElementById(anchor) :
      current === "study" && ["checkin", "backup"].includes(anchor) ? document.getElementById(anchor) :
      current === "wrong" && anchor ? document.getElementById("wrong-" + anchor) : null;
    if (destination) {
      destination.scrollIntoView({ block: "start" });
      if (focus) {
        const control = destination.querySelector("summary, input, button");
        control?.focus({ preventScroll: true });
      }
    } else if (focus) window.scrollTo(0, 0);
  }
  function toggleMenu(open) {
    document.body.classList.toggle("nav-open", open);
    $("#menu").setAttribute("aria-expanded", String(open));
    $("#menu").setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    $("#menu").innerHTML = icon(open ? "x" : "menu");
    $("#scrim").hidden = !open;
    if (open) $("#nav a[aria-current]")?.focus({ preventScroll: true });
  }
  function updateAsk(query) {
    if (!normalize(query)) {
      notify("请输入可检索的关键词。");
      return;
    }
    state.ask = query;
    $("#ask-input").value = query;
    $("#ask-results").innerHTML = askResults();
  }
  function restoreDrafts() {
    const { drafts } = state.quiz.session;
    for (const control of $("#quiz-answer").elements) {
      const answer = drafts.get(control.name);
      if (!answer) continue;
      if (control.tagName === "TEXTAREA") control.value = answer[0];
      else if (["radio", "checkbox"].includes(control.type)) control.checked = answer.includes(control.value);
    }
  }
  function collectDrafts(form) {
    const draft = new Map();
    for (const [name, value] of new FormData(form)) {
      if (value.trim()) draft.set(name, [...(draft.get(name) || []), value]);
    }
    state.quiz.session.drafts = draft;
    $("#answered-count").textContent = `已作答 ${draft.size} / ${state.quiz.session.questions.length}`;
  }
  function saveWrong(data, item, at) {
    const previous = data.wrong[item.id];
    data.wrong[item.id] = { ...item, at, count: (previous?.count || 0) + 1, mastered: false };
    data.reviews.questions[item.id] = nextReview(null, "forgot", dateKey(new Date(at)), "questions");
  }
  function finishQuiz(form) {
    const session = state.quiz.session;
    if (!session || session.result) return;
    if (session.drafts.size !== session.questions.length) {
      notify("请完成所有题目后交卷。");
      const unanswered = session.questions.find(question => !session.drafts.has(question.id));
      form.elements.namedItem(unanswered.id)?.[0]?.focus();
      const control = form.elements.namedItem(unanswered.id);
      if (control instanceof HTMLElement) control.focus();
      return;
    }
    const entries = new FormData(form);
    const items = session.questions.map(question => grade(question, entries, question.id));
    const result = { at: new Date().toISOString(), score: items.reduce((sum, item) => sum + item.score, 0) / items.length, items };
    session.result = result;
    save(data => {
      data.attempts.push(result);
      for (const item of items) {
        if (item.type === "short") continue;
        if (item.score < 1) saveWrong(data, item, result.at);
        else if (data.wrong[item.id] && !data.wrong[item.id].mastered) {
          data.reviews.questions[item.id] = nextReview(data.reviews.questions[item.id], "confident", dateKey(new Date(result.at)), "questions");
        }
      }
    }, "练习结果已保存。");
    renderPage();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function updateRegion(selector, html, button) {
    const region = $(selector);
    region.innerHTML = html;
    if (!button) return;
    const { action, id, value } = button.dataset;
    const controls = [...region.querySelectorAll("[data-action]")];
    const replacement = controls.find(next => next.dataset.id === id && next.dataset.action === action && next.dataset.value === value);
    const fallback = controls.find(next => next.dataset.id === id);
    (replacement || fallback || region.closest("main").querySelector("select"))?.focus({ preventScroll: true });
  }
  function exportData(data = store.data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = `微生物学学习备份-${dateKey()}.json`;
    link.href = url;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("已导出学习备份。");
  }
  function readCheckin(form) {
    const { content, summary } = form.elements;
    return { content: content.value.trim(), summary: summary.value.trim() };
  }
  function setNote(data, id, text) {
    if (text) data.notes[id] = text;
    else delete data.notes[id];
  }
  function currentEdits() {
    const notes = [...main.querySelectorAll('form[data-form="note"] textarea')]
      .filter(field => field.value.trim() !== field.defaultValue.trim())
      .map(field => ({ field, id: field.form.dataset.id, text: field.value.trim() }));
    const form = $("#checkin-form");
    const checkin = form && [...form.querySelectorAll("input, textarea")]
      .some(field => field.value.trim() !== field.defaultValue.trim()) ? readCheckin(form) : null;
    const day = dateKey();
    return {
      notes,
      checkin,
      apply(data) {
        for (const { id, text } of notes) setNote(data, id, text);
        if (checkin?.content) data.checkins[day] = checkin;
      }
    };
  }
  function exitDraftMessage(edits) {
    const { session } = state.quiz;
    const messages = [];
    if (edits.notes.length || edits.checkin?.content) messages.push("当前修改的笔记和已填好学习内容的打卡可以一并保存或导出。");
    if (edits.checkin && !edits.checkin.content) messages.push("请填写今日学习内容，再保存打卡。");
    if ((session && !session.result && session.drafts.size) || main.querySelector('form[data-form="retry"] input:checked')) {
      messages.push("未提交的答题请先交卷或提交重练答案。");
    }
    return messages.join(" ");
  }
  function showExitStatus() {
    $("#exit-status").textContent = store.issue || (store.hasSaved
      ? "已保存的学习记录会留在当前浏览器。下次打开即可继续。"
      : "当前浏览器暂无已保存的学习记录。");
    const draftMessage = exitDraftMessage(currentEdits());
    $("#exit-drafts").textContent = draftMessage;
    $("#exit-drafts").hidden = !draftMessage;
  }
  function saveOnExit() {
    const edits = currentEdits();
    const saved = save(edits.apply, "当前学习数据已保存到本浏览器。");
    if (!saved) {
      showExitStatus();
      return;
    }
    for (const { field, text } of edits.notes) field.defaultValue = text;
    if (edits.checkin?.content) renderPage();
    $("#exit-dialog").close();
  }
  function exportOnExit() {
    const snapshot = JSON.parse(JSON.stringify(store.data));
    currentEdits().apply(snapshot);
    exportData(snapshot);
    $("#exit-dialog").close();
  }
  function retryStorage() {
    const wasPending = store.hasPending;
    const saved = store.retry();
    if (saved && !wasPending) renderPage();
    else showStorageStatus();
    const success = wasPending ? "学习记录已保存。" : "已重新读取本机记录。";
    notify(saved ? success : store.issue);
  }
  async function prepareImport(input) {
    const file = input.files[0];
    if (!file) return;
    input.value = "";
    if (file.size > 10 * 1024 * 1024) {
      notify("备份文件超过 10 MB，无法导入。");
      return;
    }
    try {
      const candidate = store.parseBackup(await file.text());
      const dialog = $("#backup-dialog");
      if (!dialog) return;
      $("#backup-description").textContent = `这份备份含 ${Object.keys(candidate.checkins).length} 天打卡、${candidate.attempts.length} 次练习及相关笔记和进度。导入将替换当前浏览器的学习数据。`;
      dialog.returnValue = "cancel";
      dialog.addEventListener("close", () => {
        if (dialog.returnValue !== "replace") return;
        const saved = store.replace(candidate);
        renderPage();
        $("#backup")?.querySelector("button")?.focus({ preventScroll: true });
        notify(saved ? "学习数据已导入。" : store.issue);
      }, { once: true });
      dialog.showModal();
    } catch (error) {
      notify(error instanceof SyntaxError ? "文件不是有效的 JSON。" : error.message);
    }
  }

  const actionHandlers = {
    quick: button => updateAsk(button.dataset.value),
    "section-review"(button) {
      const { id, value } = button.dataset;
      const today = dateKey();
      save(data => {
        data.reviews.sections[id] = nextReview(data.reviews.sections[id], value, today, "sections");
      }, "小节复习日期已更新。");
      button.closest(".section-review-controls").querySelector("[data-review-status]").textContent = sectionScheduleText(id);
    },
    favorite(button) {
      const { id } = button.dataset;
      const next = !store.data.favorites[id];
      save(data => { if (next) data.favorites[id] = true; else delete data.favorites[id]; }, next ? "已添加收藏。" : "已取消收藏。");
      updateRegion("#memory-results", memoryResults(), button);
    },
    mastery(button) {
      const { id, value } = button.dataset;
      save(data => { data.mastery[id] = value; }, value === "known" ? "已标记为掌握。" : "已标记为未掌握。");
      const data = stats();
      $(".thin-progress span").textContent = `已掌握 ${data.known} / ${topics.length}`;
      $(".thin-progress progress").value = data.known;
      updateRegion("#memory-results", memoryResults(), button);
    },
    "quiz-reset"() {
      state.quiz.session = null;
      renderPage();
      $("#quiz-settings select").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    },
    retry(button) {
      const { id, value } = button.dataset;
      const item = store.data.wrong[id];
      if (!item) return;
      state.wrong.retry = { id, question: value === "variant" ? pickAlternative(item) : null };
      updateRegion("#wrong-results", wrongResults(), button);
      $("#wrong-results [name='retry-answer']")?.focus({ preventScroll: true });
    },
    "retry-cancel"(button) {
      state.wrong.retry = null;
      updateRegion("#wrong-results", wrongResults(), button);
    },
    "wrong-master"(button) {
      const { id } = button.dataset;
      const mastered = !store.data.wrong[id].mastered;
      save(data => {
        if (data.wrong[id]) {
          data.wrong[id].mastered = mastered;
          delete data.reviews.questions[id];
        }
      }, mastered ? "错题已标记为掌握。" : "错题已恢复为待复习。");
      state.wrong.retry = null;
      updateRegion("#wrong-results", wrongResults(), button);
    },
    "retry-storage": retryStorage,
    "retain-storage": requestProtection,
    export: () => exportData(),
    "choose-backup": () => $("#backup-file").click()
  };
  main.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (button) actionHandlers[button.dataset.action]?.(button);
  });
  main.addEventListener("input", event => {
    const el = event.target;
    if (el.id === "notes-query") {
      state.notes.query = el.value;
      anchor = "";
      $("#note-results").innerHTML = noteResults();
    } else if (el.form?.id === "quiz-answer") collectDrafts(el.form);
  });
  main.addEventListener("change", event => {
    const el = event.target;
    if (el.form?.id === "quiz-settings") {
      state.quiz[el.name] = el.name === "count" ? Number(el.value) : el.value;
      updatePool();
      return;
    }
    if (el.id === "backup-file") {
      prepareImport(el);
      return;
    }
    const [page, part] = el.id.split("-");
    if (page === "notes" && part === "chapter") {
      state.notes.chapter = el.value;
      anchor = "";
      $("#note-results").innerHTML = noteResults();
    } else if (page === "memory" && ["chapter", "filter", "view"].includes(part)) {
      state.memory[part] = el.value;
      $("#memory-results").innerHTML = memoryResults();
    } else if (page === "wrong" && ["chapter", "filter"].includes(part)) {
      state.wrong[part] = el.value;
      state.wrong.retry = null;
      $("#wrong-results").innerHTML = wrongResults();
    }
  });
  main.addEventListener("submit", event => {
    const form = event.target;
    if (form.method === "dialog") return;
    event.preventDefault();
    const fields = new FormData(form);
    if (form.id === "ask-form") updateAsk(String(fields.get("query")).trim());
    else if (form.id === "quiz-settings") {
      const pool = quizPool();
      if (!pool.length) return;
      state.quiz.session = { questions: shuffle(pool).slice(0, state.quiz.count), drafts: new Map() };
      renderPage();
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else if (form.id === "quiz-answer") {
      collectDrafts(form);
      finishQuiz(form);
    } else if (form.id === "checkin-form") {
      const checkin = readCheckin(form);
      if (!checkin.content) { notify("请填写今天的学习内容。"); form.elements.content.focus(); return; }
      const day = dateKey();
      save(data => { data.checkins[day] = checkin; }, "今日学习记录已保存。");
      renderPage();
      $("#checkin-form button").focus({ preventScroll: true });
    } else if (form.dataset.form === "note") {
      const text = String(fields.get("note")).trim();
      const { id } = form.dataset;
      save(data => setNote(data, id, text), "学习笔记已保存。");
      form.elements.note.defaultValue = text;
    } else if (form.dataset.form === "retry") {
      const item = store.data.wrong[form.dataset.id];
      const active = state.wrong.retry;
      if (!item || active?.id !== item.id || active.result) return;
      if (!fields.has("retry-answer")) { notify("请先选择答案。"); return; }
      const result = grade(active.question || item, fields, "retry-answer");
      const now = new Date();
      const rating = result.score === 1 ? "confident" : "forgot";
      save(data => {
        if (result.score < 1) saveWrong(data, result, now.toISOString());
        if (data.wrong[item.id] && !data.wrong[item.id].mastered && (result.score === 1 || result.id !== item.id)) {
          data.reviews.questions[item.id] = nextReview(data.reviews.questions[item.id], rating, dateKey(now), "questions");
        }
      }, result.score === 1 ? "本次重练正确，复习安排已更新。" : "已记录错题并更新复习安排。");
      state.wrong.retry = { ...active, result };
      $("#wrong-results").innerHTML = wrongResults();
      [...$("#wrong-results").querySelectorAll("[data-action='retry']")].find(button => button.dataset.id === item.id)?.focus({ preventScroll: true });
    }
  });

  $("#menu").addEventListener("click", () => toggleMenu(!document.body.classList.contains("nav-open")));
  $("#scrim").addEventListener("click", () => { toggleMenu(false); $("#menu").focus(); });
  $("#exit-check").addEventListener("click", () => {
    showExitStatus();
    $("#exit-dialog").showModal();
  });
  $("#exit-save").addEventListener("click", saveOnExit);
  $("#exit-export").addEventListener("click", exportOnExit);
  $("#exit-dialog").addEventListener("click", event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !$("#exit-dialog").open && document.body.classList.contains("nav-open")) {
      toggleMenu(false);
      $("#menu").focus();
    }
  });
  $(".skip").addEventListener("click", event => { event.preventDefault(); main.focus(); });
  $(".sidebar").addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link?.hash && link.hash === location.hash) { event.preventDefault(); go(true); }
  });
  window.addEventListener("hashchange", () => go(true));
  window.addEventListener("beforeunload", event => {
    event.preventDefault();
    event.returnValue = true;
  });
  window.addEventListener("storage", event => {
    if (event.key !== null && event.key !== store.key) return;
    store.refresh();
    if (current === "home") renderPage();
    else showStorageStatus();
  });
  go();
  checkProtection();
})();
