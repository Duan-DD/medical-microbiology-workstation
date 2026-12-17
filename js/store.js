(() => {
  "use strict";
  const key = "medical-microbiology-workstation:v1";
  const emptyReviews = () => ({ sections: {}, questions: {} });
  const fresh = () => ({ version: 1, mastery: {}, favorites: {}, notes: {}, checkins: {}, wrong: {}, attempts: [], reviews: emptyReviews() });
  const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
  const validId = id => /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(id) && id !== "constructor" && id !== "prototype";
  const isDate = value => typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) &&
    new Date(value + "T00:00:00Z").toJSON()?.slice(0, 10) === value;
  const isTime = value => typeof value === "string" && Number.isFinite(Date.parse(value));
  const isText = (value, max = 10000) => typeof value === "string" && value.length <= max;
  const isScore = value => Number.isFinite(value) && value >= 0 && value <= 1;
  const validateItem = item => isRecord(item) && typeof item.id === "string" && validId(item.id) &&
    ((typeof item.chapter === "string" && validId(item.chapter)) || Number.isInteger(item.chapter)) &&
    ["single", "multiple", "truefalse", "short"].includes(item.type) &&
    ["basic", "medium", "advanced"].includes(item.level) && isText(item.prompt) &&
    isText(item.userAnswer) && isText(item.answerText) && isText(item.explanation) && isScore(item.score) &&
    (item.type === "short" || (Array.isArray(item.options) && item.options.length >= 2 &&
      item.options.every(option => isText(option)) && Array.isArray(item.answer) && item.answer.length > 0 &&
      item.answer.every(index => Number.isInteger(index) && index >= 0 && index < item.options.length)));
  const mapValid = (map, validate, validateKey = validId) => isRecord(map) &&
    Object.entries(map).every(([id, value]) => validateKey(id) && validate(value, id));
  const validSchedule = item => isRecord(item) && isDate(item.last) && isDate(item.due) &&
    item.due > item.last && Number.isInteger(item.step) && item.step >= 0 && item.step <= 3;
  const isValid = data => isRecord(data) && data.version === 1 &&
    mapValid(data.mastery, value => ["known", "unknown"].includes(value)) &&
    mapValid(data.favorites, value => value === true) &&
    mapValid(data.notes, value => isText(value, 5000)) &&
    mapValid(data.checkins, log => isRecord(log) && isText(log.content, 160) && log.content.trim() && isText(log.summary, 3000), isDate) &&
    mapValid(data.wrong, (item, id) => validateItem(item) && item.id === id && item.type !== "short" &&
      isTime(item.at) && typeof item.mastered === "boolean" && Number.isInteger(item.count) && item.count > 0) &&
    Array.isArray(data.attempts) && data.attempts.every(attempt => isRecord(attempt) &&
      isTime(attempt.at) && isScore(attempt.score) && Array.isArray(attempt.items) &&
      attempt.items.length > 0 && attempt.items.every(validateItem)) &&
    (!Object.hasOwn(data, "reviews") || (isRecord(data.reviews) &&
      mapValid(data.reviews.sections, validSchedule, id => validId(id) && id.startsWith("section-")) &&
      mapValid(data.reviews.questions, validSchedule)));
  const withReviews = value => Object.hasOwn(value, "reviews") ? value : { ...value, reviews: emptyReviews() };
  function read() {
    let raw;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return { issue: "浏览器无法读取学习记录。请检查本站的存储权限。" };
    }
    if (raw === null) return { value: fresh(), hasSaved: false, issue: "" };
    try {
      const parsed = JSON.parse(raw);
      if (isValid(parsed)) return { value: withReviews(parsed), hasSaved: true, issue: "" };
    } catch {
      // Keep an unreadable value available for recovery until a backup is explicitly imported.
    }
    return { issue: "本机记录暂时无法解析，原记录已保留。可在数据备份中导入一份有效备份。" };
  }

  const initial = read();
  let baseline = initial.value || fresh();
  let data = baseline;
  let issue = initial.issue;
  let hasSaved = Boolean(initial.hasSaved);
  let replacement = null;
  const edits = [];
  const hasPending = () => Boolean(replacement || edits.length);

  function refresh() {
    if (hasPending()) return;
    const latest = read();
    issue = latest.issue;
    if (latest.value) {
      data = baseline = latest.value;
      hasSaved = latest.hasSaved;
    }
  }

  function savePending() {
    const latest = read();
    if (latest.value) {
      baseline = latest.value;
      hasSaved = latest.hasSaved;
    }
    const next = JSON.parse(JSON.stringify(replacement || baseline));
    edits.forEach(change => change(next));
    data = next;
    if (latest.issue && !replacement) {
      issue = latest.issue + " 本次改动暂存在当前页面。";
      return false;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch (error) {
      issue = error.name === "QuotaExceededError"
        ? "浏览器的站点存储空间不足，改动暂存在当前页面。"
        : "浏览器未能保存改动，改动暂存在当前页面。";
      return false;
    }
    baseline = next;
    hasSaved = true;
    replacement = null;
    edits.length = 0;
    issue = "";
    return true;
  }

  window.studyStore = {
    get data() { return data; },
    get issue() { return issue; },
    get hasSaved() { return hasSaved; },
    get hasPending() { return hasPending(); },
    update(change) {
      edits.push(change);
      return savePending();
    },
    retry() {
      if (hasPending()) return savePending();
      refresh();
      return !issue;
    },
    refresh,
    parseBackup(raw) {
      const candidate = JSON.parse(raw);
      if (!isValid(candidate)) throw new Error("备份格式不匹配。请选择由本工作站导出的 JSON 文件。");
      return withReviews(candidate);
    },
    replace(candidate) {
      replacement = withReviews(candidate);
      edits.length = 0;
      return savePending();
    },
    key
  };
})();
