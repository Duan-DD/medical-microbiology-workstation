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
  let data = fresh();
  let issue = "";

  function read() {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fresh();
      const parsed = JSON.parse(raw);
      if (isValid(parsed)) return withReviews(parsed);
      issue = "本地学习数据格式异常。可在学习记录中导入有效备份。";
    } catch {
      issue = "无法读取本地学习数据。请确认浏览器允许网站存储数据。";
    }
    return null;
  }

  function write(next) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      issue = "";
    } catch {
      issue = "浏览器未能保存数据。当前更改仍可通过 JSON 导出，请及时备份。";
    }
    data = next;
    return !issue;
  }

  data = read() || data;

  window.studyStore = {
    get data() { return data; },
    get issue() { return issue; },
    update(change) {
      const base = issue ? data : (read() || data);
      const next = JSON.parse(JSON.stringify(base));
      change(next);
      return write(next);
    },
    refresh() {
      const latest = read();
      if (latest) data = latest;
    },
    parseBackup(raw) {
      const candidate = JSON.parse(raw);
      if (!isValid(candidate)) throw new Error("备份格式不匹配。请选择由本工作站导出的 JSON 文件。");
      return withReviews(candidate);
    },
    replace: write,
    key
  };
})();
