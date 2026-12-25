/* ОСНОВА — Telegram Mini App
 * Демо-режим: true показывает переключатель ролей и запуск вне Telegram.
 * Для рабочей публикации поставьте false.
 */
const DEMO_MODE = true;

/* Коды входа. Ключ пишут без учёта регистра. */
const ACCESS_CODES = {
  "prorab": { role: "foreman", name: "Алексей", objectIds: ["obj-nrg"] },
  "alexey": { role: "foreman", name: "Алексей", objectIds: ["obj-nrg"] },
  "nrg": { role: "client", name: "Ирина и Рауф", objectIds: ["obj-nrg"] },
  "irina": { role: "client", name: "Ирина", objectIds: ["obj-nrg"] },
  "rauf": { role: "client", name: "Рауф", objectIds: ["obj-nrg"] }
};

const SUPABASE_URL = "https://hwwqgiggybsxasuhjmzw.supabase.co";
const SUPABASE_KEY = "sb_publishable_5mWuLwARnlRBc6JLX9XEkw_pJovtVxy";
const ACCESS_CODE_KEY = "osnova-access-code";
const DB_NAME = "osnova-mini-app";
const DB_STORE = "files";
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
const MAX_TOTAL_UPLOAD_BYTES = 40 * 1024 * 1024;

const DOC_TYPES = {
  contract: "Договор",
  act: "Акт",
  receipt: "Чек",
  estimate: "Смета",
  photo: "Фото"
};

/* Сюда вставим ссылку, когда камера будет куплена и установлена. */
const CAMERA = {
  snapshotUrl: "",
  streamUrl: ""
};

const STATUS_LABELS = {
  planned: "Запланировано",
  in_progress: "В работе",
  done: "Выполнено"
};

const WORK_STAGES = [
  { id: "st-1", name: "Подготовительные работы", weight: 8 },
  { id: "st-2", name: "Шумоизоляция (стены, потолки)", weight: 10 },
  { id: "st-3", name: "Электрика", weight: 12 },
  { id: "st-4", name: "Гипсокартонные работы (стены, потолки)", weight: 14 },
  { id: "st-5", name: "Сантехника", weight: 12 },
  { id: "st-6", name: "Чистовая отделка", weight: 14 },
  { id: "st-7", name: "Полы", weight: 10 },
  { id: "st-8", name: "Установка двери", weight: 6 },
  { id: "st-9", name: "Чистовая (электрика)", weight: 8 },
  { id: "st-10", name: "Уборка/Сдача", weight: 6 }
];

function defaultSchedule() {
  return [
    { id: "sch-1", objectId: "obj-nrg", title: "Подготовительные работы", stageId: "st-1", start: "2026-12-23", end: "2026-12-31", status: "in_progress", note: "Срок объекта: 23.12.2026 — 10.04.2027." },
    { id: "sch-2", objectId: "obj-nrg", title: "Шумоизоляция", stageId: "st-2", start: "2027-01-01", end: "2027-01-11", status: "planned", note: "" },
    { id: "sch-3", objectId: "obj-nrg", title: "Электрика", stageId: "st-3", start: "2027-01-12", end: "2027-01-24", status: "planned", note: "" },
    { id: "sch-4", objectId: "obj-nrg", title: "Гипсокартонные работы", stageId: "st-4", start: "2027-01-25", end: "2027-02-08", status: "planned", note: "" },
    { id: "sch-5", objectId: "obj-nrg", title: "Сантехника", stageId: "st-5", start: "2027-02-09", end: "2027-02-21", status: "planned", note: "" },
    { id: "sch-6", objectId: "obj-nrg", title: "Чистовая отделка", stageId: "st-6", start: "2027-02-22", end: "2027-03-08", status: "planned", note: "" },
    { id: "sch-7", objectId: "obj-nrg", title: "Полы", stageId: "st-7", start: "2027-03-09", end: "2027-03-19", status: "planned", note: "" },
    { id: "sch-8", objectId: "obj-nrg", title: "Установка двери", stageId: "st-8", start: "2027-03-20", end: "2027-03-25", status: "planned", note: "" },
    { id: "sch-9", objectId: "obj-nrg", title: "Чистовая электрика", stageId: "st-9", start: "2027-03-26", end: "2027-04-03", status: "planned", note: "" },
    { id: "sch-10", objectId: "obj-nrg", title: "Уборка и сдача", stageId: "st-10", start: "2027-04-04", end: "2027-04-10", status: "planned", note: "Сдача 10.04.2027." }
  ];
}

function applyWorkPlan(data) {
  if (!data) return;
  const object = (data.objects || []).find((item) => item.id === "obj-nrg");
  if (!object) return;
  const prev = {};
  (object.stages || []).forEach((stage) => { prev[stage.id] = stage.progress; });
  object.stages = WORK_STAGES.map((stage) => ({
    id: stage.id,
    name: stage.name,
    weight: stage.weight,
    progress: Number(prev[stage.id]) || 0
  }));
  object.startDate = "2026-12-23";
  const rows = (data.schedule || []).filter((item) => item.objectId === "obj-nrg");
  const old = rows.some((item) => /Демонтаж|Стяжка|Черновая электрика|Защита и подготовка/.test(item.title || "") || item.start === "2026-12-26" || item.end === "2027-04-26");
  if (old || !rows.some((item) => item.stageId === "st-10")) {
    data.schedule = (data.schedule || []).filter((item) => item.objectId !== "obj-nrg").concat(defaultSchedule());
  }
}

function createDemoState() {
  return {
    objects: [
      {
        id: "obj-nrg",
        name: "NRG:67/2",
        address: "ЖК Botanika Saroyi, ул. Шахриобод, 38/1",
        clientName: "Ирина и Рауф",
        foremanName: "Алексей",
        contractBase: 0,
        addendum: 0,
        cashPaid: 700,
        spentMaterials: 0,
        spentWork: 0,
        startDate: "2026-12-23",
        contractSigned: true,
        stages: WORK_STAGES.map((stage) => ({ id: stage.id, name: stage.name, weight: stage.weight, progress: 0 }))
      }
    ],
    schedule: defaultSchedule(),
    documents: [],
    reports: []
  };
}

const state = {
  data: null,
  role: null,
  userName: "",
  telegramId: null,
  accessCode: "",
  objectIds: [],
  loginError: "",
  unknownUser: null,
  tab: "home",
  stack: [],
  selectedObjectId: null,
  docsTab: "contract",
  editingScheduleId: null,
  uploadDraft: { objectId: "", type: "act", title: "", amount: "", stageId: "", files: [] },
  reportDraft: { date: "", stageId: "", text: "", files: [] },
  previewUrl: null,
  activity: [],
  seenAt: ""
};

const ui = {
  mainHandler: null,
  backHandler: null,
  fallbackMain: null,
  showHeaderBack: false,
  mainButtonVisible: false
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

let usdUzs = 12068;

function formatMoney(value) {
  const usd = Number(value) || 0;
  const som = Math.round(usd * usdUzs);
  const usdText = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: usd % 1 ? 2 : 0,
    maximumFractionDigits: 2
  }).format(usd) + " $";
  const somText = new Intl.NumberFormat("ru-RU").format(som) + " сум";
  return usdText + " · " + somText;
}

async function loadRate() {
  try {
    const response = await fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json");
    if (!response.ok) return;
    const data = await response.json();
    const rate = data && data.usd && Number(data.usd.uzs);
    if (rate > 1000 && rate < 100000) usdUzs = Math.round(rate);
  } catch (err) { /* остаётся запасной курс */ }
}

function formatDate(iso) {
  if (!iso) return "—";
  const parts = String(iso).slice(0, 10).split("-");
  if (parts.length !== 3) return escapeHtml(iso);
  return parts[2] + "." + parts[1] + "." + parts[0];
}

function formatDateTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return formatDate(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return pad(date.getDate()) + "." + pad(date.getMonth() + 1) + "." + date.getFullYear() + ", " + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

function formatBytes(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024) return bytes + " Б";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " КБ";
  return (bytes / (1024 * 1024)).toFixed(2) + " МБ";
}

function uid(prefix) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

function getTg() {
  return window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
}

function versionAtLeast(tg, version) {
  try {
    return Boolean(tg && typeof tg.isVersionAtLeast === "function" && tg.isVersionAtLeast(version));
  } catch (err) {
    return false;
  }
}

function isTelegramRuntime(tg) {
  if (!tg) return false;
  const user = tg.initDataUnsafe && tg.initDataUnsafe.user;
  if (user && user.id) return true;
  if (tg.initData && String(tg.initData).length > 0) return true;
  if (tg.platform && tg.platform !== "unknown") return true;
  return false;
}

function haptic(kind) {
  const tg = getTg();
  if (!isTelegramRuntime(tg) || !versionAtLeast(tg, "6.1") || !tg.HapticFeedback) return;
  try {
    if (kind === "success") tg.HapticFeedback.notificationOccurred("success");
    else tg.HapticFeedback.impactOccurred("light");
  } catch (err) {
    /* ignore unsupported haptics */
  }
}

function showToast(message, isError) {
  const toast = document.getElementById("toast");
  toast.hidden = false;
  toast.textContent = message;
  toast.classList.toggle("error", Boolean(isError));
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function overallProgress(object) {
  const sum = object.stages.reduce((acc, stage) => acc + stage.weight * stage.progress, 0);
  return Math.round(sum / 100);
}

function currentStage(object) {
  return object.stages.find((stage) => stage.progress < 100) || object.stages[object.stages.length - 1];
}

function stageStatus(progress) {
  if (progress >= 100) return "done";
  if (progress > 0) return "work";
  return "wait";
}

function stageStatusLabel(progress) {
  if (progress >= 100) return "Завершён";
  if (progress > 0) return "В работе";
  return "Ожидает";
}

function getObject(id) {
  return state.data.objects.find((item) => item.id === id);
}

function visibleObjects() {
  const ids = state.objectIds || [];
  if (!ids.length) return state.role === "foreman" ? state.data.objects.slice() : [];
  return state.data.objects.filter((item) => ids.includes(item.id));
}

function currentObject() {
  const list = visibleObjects();
  if (state.selectedObjectId) {
    const found = list.find((item) => item.id === state.selectedObjectId);
    if (found) return found;
  }
  return list[0] || null;
}

function visibleTitle(doc) {
  return String((doc && doc.title) || "").replace(/^\[\[[^\]]+\]\]\s*/, "");
}

function docStageId(doc) {
  const match = /^\[\[([^\]]+)\]\]/.exec(String((doc && doc.title) || ""));
  return match ? match[1] : "";
}

function docsFor(objectId, type) {
  return state.data.documents
    .filter((doc) => doc.objectId === objectId && (!type || doc.type === type))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function sumAmount(docs) {
  return docs.reduce((acc, doc) => acc + (Number(doc.amount) || 0), 0);
}

function contractTotal(object) {
  return (Number(object.contractBase) || 0) + (Number(object.addendum) || 0);
}

function cashTotal(object) {
  return Number(object && object.cashPaid) || 0;
}

function moneySplit(object) {
  const received = cashTotal(object);
  const materials = Number(object && object.spentMaterials) || 0;
  const work = Number(object && object.spentWork) || 0;
  return { received: received, materials: materials, work: work, left: received - materials - work };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.objects) && Array.isArray(parsed.documents) && Array.isArray(parsed.schedule)) {
        if (!Array.isArray(parsed.reports)) parsed.reports = [];
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Не удалось прочитать сохранённые данные", err);
  }
  return createDemoState();
}

let quotaTold = false;

function saveState(silent) {
  try {
    localStorage.removeItem("osnova-mini-app-v1");
    const copy = {
      objects: state.data.objects || [],
      documents: state.data.documents || [],
      schedule: state.data.schedule || [],
      reports: []
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    return true;
  } catch (err) {
    try { localStorage.removeItem(STORAGE_KEY); } catch (ignore) { /* старая копия только мешала */ }
    if (!silent && !quotaTold) {
      quotaTold = true;
      showToast("Телефон не сохранил локальную копию. Фотоотчёты остаются в общей базе.", true);
    }
    return false;
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGet(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readonly");
    const req = tx.objectStore(DB_STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbDel(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function uploadedBytes() {
  const docs = state.data.documents.reduce((acc, doc) => acc + (doc.staticPath ? 0 : Number(doc.size) || 0), 0);
  const photos = (state.data.reports || []).reduce((acc, report) => {
    return acc + (report.photos || []).reduce((sum, photo) => sum + (Number(photo.size) || 0), 0);
  }, 0);
  return docs + photos;
}

function todayIso() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

const photoUrls = {};
let hydratingPhotos = false;

function setupTelegramChrome() {
  const tg = getTg();
  if (!tg) return;
  try {
    if (typeof tg.ready === "function") tg.ready();
    if (typeof tg.expand === "function") tg.expand();
    if (versionAtLeast(tg, "6.1")) {
      if (typeof tg.setHeaderColor === "function") tg.setHeaderColor("#1a2a40");
      if (typeof tg.setBackgroundColor === "function") tg.setBackgroundColor("#0f1824");
    }
    if (versionAtLeast(tg, "7.10") && typeof tg.setBottomBarColor === "function") {
      tg.setBottomBarColor("#0f1824");
    }
  } catch (err) {
    console.warn("Не удалось применить оформление Telegram", err);
  }
}

function setMainButton(text, handler) {
  const tg = getTg();
  ui.fallbackMain = null;
  ui.mainButtonVisible = false;
  if (isTelegramRuntime(tg) && tg.MainButton) {
    try {
      if (ui.mainHandler && typeof tg.MainButton.offClick === "function") {
        tg.MainButton.offClick(ui.mainHandler);
      }
      ui.mainHandler = null;
      if (!text) {
        tg.MainButton.hide();
        return;
      }
      ui.mainHandler = handler;
      tg.MainButton.setText(text);
      tg.MainButton.onClick(handler);
      tg.MainButton.show();
      if (typeof tg.MainButton.enable === "function") tg.MainButton.enable();
      ui.mainButtonVisible = true;
      return;
    } catch (err) {
      console.warn("MainButton недоступна", err);
    }
  }
  if (text) ui.fallbackMain = { text: text, handler: handler };
}

function setBackButton(visible, handler) {
  const tg = getTg();
  ui.showHeaderBack = false;
  if (isTelegramRuntime(tg) && versionAtLeast(tg, "6.1") && tg.BackButton) {
    try {
      if (ui.backHandler && typeof tg.BackButton.offClick === "function") {
        tg.BackButton.offClick(ui.backHandler);
      }
      ui.backHandler = null;
      if (visible) {
        ui.backHandler = handler;
        tg.BackButton.onClick(handler);
        tg.BackButton.show();
      } else {
        tg.BackButton.hide();
      }
      return;
    } catch (err) {
      console.warn("BackButton недоступна", err);
    }
  }
  ui.showHeaderBack = Boolean(visible);
}

function confirmAction(message) {
  return new Promise((resolve) => {
    const tg = getTg();
    if (isTelegramRuntime(tg) && versionAtLeast(tg, "6.2") && typeof tg.showConfirm === "function") {
      tg.showConfirm(message, (ok) => resolve(Boolean(ok)));
      return;
    }
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
      "<p>" + escapeHtml(message) + "</p>" +
      '<div class="btn-row">' +
      '<button type="button" class="ghost-btn" data-confirm="no">Отмена</button>' +
      '<button type="button" class="danger-btn" data-confirm="yes">Удалить</button>' +
      "</div></div>";
    backdrop.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-confirm]");
      if (!btn && event.target !== backdrop) return;
      const yes = btn && btn.getAttribute("data-confirm") === "yes";
      backdrop.remove();
      resolve(Boolean(yes));
    });
    document.body.appendChild(backdrop);
  });
}

function absoluteUrl(path) {
  return new URL(path, window.location.href).href;
}

async function resolveFileBlob(doc) {
  if (doc.staticPath) {
    const response = await fetch(doc.staticPath);
    if (!response.ok) throw new Error("Файл не найден");
    return await response.blob();
  }
  const stored = await idbGet(doc.id);
  if (!stored) throw new Error("Файл отсутствует в хранилище устройства");
  return stored;
}

function triggerBrowserDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function downloadRemote(url, fileName) {
  const name = fileName || "file";
  const tg = getTg();
  try {
    if (!url) throw new Error("Нет файла");
    if (url.indexOf("blob:") === 0) {
      const blob = await fetch(url).then((response) => response.blob());
      triggerBrowserDownload(blob, name);
      return;
    }
    if (isTelegramRuntime(tg) && versionAtLeast(tg, "8.0") && typeof tg.downloadFile === "function") {
      tg.downloadFile({ url: url, file_name: name }, function (accepted) {
        if (!accepted && versionAtLeast(tg, "6.1") && typeof tg.openLink === "function") tg.openLink(url);
      });
      return;
    }
    if (isTelegramRuntime(tg) && versionAtLeast(tg, "6.1") && typeof tg.openLink === "function") {
      tg.openLink(url);
      return;
    }
    const response = await fetch(url);
    if (!response.ok) throw new Error("Не скачалось");
    triggerBrowserDownload(await response.blob(), name);
  } catch (err) {
    showToast("Не удалось скачать файл.", true);
  }
}

async function downloadDocument(doc) {
  const tg = getTg();
  const fileName = doc.fileName || "document.pdf";
  try {
    if (doc.staticPath) {
      const url = absoluteUrl(doc.staticPath);
      if (isTelegramRuntime(tg) && versionAtLeast(tg, "8.0") && typeof tg.downloadFile === "function" && url.indexOf("https://") === 0) {
        tg.downloadFile({ url: url, file_name: fileName }, function (accepted) {
          if (!accepted && versionAtLeast(tg, "6.1") && typeof tg.openLink === "function") {
            tg.openLink(url);
          }
        });
        return;
      }
      if (isTelegramRuntime(tg) && versionAtLeast(tg, "6.1") && typeof tg.openLink === "function") {
        tg.openLink(url);
        return;
      }
      const blob = await resolveFileBlob(doc);
      triggerBrowserDownload(blob, fileName);
      return;
    }
    const blob = await resolveFileBlob(doc);
    if (isTelegramRuntime(tg) && versionAtLeast(tg, "6.1") && typeof tg.openLink === "function") {
      showToast("Локальный файл открыт на экране просмотра. Скачивание blob-ссылок в Telegram ненадёжно.");
    }
    triggerBrowserDownload(blob, fileName);
  } catch (err) {
    showToast("Не удалось скачать файл: " + (err && err.message ? err.message : "ошибка"), true);
  }
}

function revokePreview() {
  if (state.previewUrl) {
    URL.revokeObjectURL(state.previewUrl);
    state.previewUrl = null;
  }
}

function pushScreen(screen) {
  state.stack.push(screen);
  render();
}

function popScreen() {
  if (!state.stack.length) return;
  const last = state.stack.pop();
  if (last && last.name === "doc") revokePreview();
  state.editingScheduleId = null;
  render();
}

function goTab(tab) {
  state.tab = tab;
  state.stack = [];
  revokePreview();
  haptic("light");
  render();
}

function applyProfile(code, profile) {
  state.accessCode = code;
  state.role = profile.role;
  state.userName = profile.name;
  state.objectIds = profile.objectIds.slice();
  state.loginError = "";
  state.unknownUser = null;
  state.tab = profile.role === "foreman" ? "objects" : "home";
  state.stack = [];
  state.docsTab = "contract";
  const objects = visibleObjects();
  state.selectedObjectId = objects[0] ? objects[0].id : null;
  try { localStorage.setItem(ACCESS_CODE_KEY, code); } catch (err) { /* ignore */ }
  rememberSubscriber();
  render();
}

function loginWithCode(raw) {
  const code = String(raw || "").trim().toLowerCase();
  const profile = ACCESS_CODES[code];
  if (!profile) {
    state.loginError = "Код не найден. Проверьте и введите ещё раз.";
    render();
    return;
  }
  haptic("success");
  applyProfile(code, profile);
}

function logout() {
  state.role = null;
  state.userName = "";
  state.accessCode = "";
  state.objectIds = [];
  state.loginError = "";
  state.stack = [];
  try { localStorage.removeItem(ACCESS_CODE_KEY); } catch (err) { /* ignore */ }
  render();
}

function logoMark(size) {
  return (
    '<svg width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-label="ОСНОВА" style="width:' + size +
    'px;height:' + size + 'px;border-radius:14px;display:block;flex:0 0 auto;background:#111723;box-shadow:0 0 0 1px #111723">' +
    '<rect width="64" height="64" rx="14" fill="#111723"/>' +
    '<rect x="10" y="10" width="18" height="18" rx="2" fill="#243547"/>' +
    '<rect x="36" y="10" width="18" height="18" rx="2" fill="#243547"/>' +
    '<rect x="10" y="36" width="18" height="18" rx="2" fill="#243547"/>' +
    '<rect x="36" y="36" width="18" height="18" rx="2" fill="#243547"/>' +
    "</svg>"
  );
}

function headerHtml(subtitle) {
  const back = ui.showHeaderBack
    ? '<button type="button" class="icon-btn" data-action="back" aria-label="Назад">←</button>'
    : logoMark(44);
  return (
    '<header class="topbar">' +
    back +
    '<div class="brand"><p class="brand-name">ОСНОВА</p>' +
    '<p class="brand-sub" style="white-space:normal">Московская строительная компания</p>' +
    (subtitle ? '<p class="brand-sub">' + escapeHtml(subtitle) + "</p>" : "") +
    "</div></header>"
  );
}

function demoBannerHtml() {
  return "";
}

const NAV_ICONS = {
  home: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
  stages: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><path d="M12 3.5 20.5 8 12 12.5 3.5 8 12 3.5z"/><path d="M3.5 12 12 16.5 20.5 12"/><path d="M3.5 16.5 12 21 20.5 16.5"/></svg>',
  schedule: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3.5v3.5M16 3.5v3.5"/></svg>',
  contract: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><path d="M7 3.5h7.2L19 8.2V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M14 3.5V8h4.8M8.5 13h7M8.5 16.5h5"/></svg>',
  act: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="m8.2 12.2 2.4 2.4 5-5.2"/></svg>',
  receipt: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 20V3.5z"/><path d="M9 8.5h6M9 12h6"/></svg>',
  photos: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;display:block"><path d="M4.5 8h3.2l1.6-2h5.4l1.6 2H19.5V19h-15V8z"/><circle cx="12" cy="13.2" r="2.7"/></svg>',
  files: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;display:block"><path d="M4.5 7.5h6l2 2h7v9h-15v-11z"/></svg>',
  logout: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;display:block"><path d="M9 4.5H6.5A2 2 0 0 0 4.5 6.5v11A2 2 0 0 0 6.5 19.5H9"/><path d="M10 12h9.5M16 8.5 19.5 12 16 15.5"/></svg>'
};

function navHtml(items) {
  return (
    '<nav class="nav" style="position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:100%;max-width:430px;display:flex;gap:4px;box-sizing:border-box;z-index:30;background:#0f1824;border-top:1px solid #34506e;padding:8px 8px calc(12px + env(safe-area-inset-bottom, 0px))">' +
    items.map((item) => {
      const active = item.id !== "logout" && (item.docs
        ? state.tab === "docs" && state.docsTab === item.docs
        : state.tab === item.id);
      return (
        '<button type="button" class="nav-btn' + (active ? " active" : "") + '" data-action="tab" data-tab="' +
        item.id + '"' + (item.docs ? ' data-docs="' + item.docs + '"' : "") +
        ' style="flex:1 1 0;min-width:0;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 2px;border-radius:14px;background:' +
        (active ? "#e3943f" : "transparent") + ";color:" + (active ? "#fff" : "#9aadc2") + '">' +
        '<span class="nav-ico">' + (NAV_ICONS[item.icon] || "") + "</span>" +
        '<span class="nav-label" style="font-size:10px;line-height:1.1;white-space:nowrap">' + escapeHtml(item.label) + "</span></button>"
      );
    }).join("") +
    "</nav>"
  );
}

function fallbackMainHtml() {
  if (!ui.fallbackMain) return "";
  return '<button type="button" class="primary-btn" data-action="main">' + escapeHtml(ui.fallbackMain.text) + "</button>";
}

function screenClass(hasNav) {
  let cls = "screen";
  if (hasNav) cls += " has-nav";
  if (ui.mainButtonVisible || ui.fallbackMain) cls += " has-main-btn";
  return cls;
}

function renderLogin() {
  setMainButton(null);
  setBackButton(false);
  const error = state.loginError
    ? '<p class="small" style="color:#f6ad55">' + escapeHtml(state.loginError) + "</p>"
    : "";
  return (
    '<div class="' + screenClass(false) + '">' +
    headerHtml("") +
    '<div style="margin-top:22vh">' +
    '<h2 style="margin:0 0 12px;text-align:center">Вход</h2>' +
    '<div class="card unknown">' +
    '<form id="login-form">' +
    '<input id="access-code" name="code" type="text" autocomplete="off" placeholder="Код доступа" required style="margin:0 0 12px">' +
    error +
    '<button type="submit" class="primary-btn">Войти</button>' +
    "</form></div></div></div>"
  );
}

function renderUnknown() {
  setMainButton(null);
  setBackButton(false);
  const user = state.unknownUser || {};
  return (
    '<div class="' + screenClass(false) + '">' +
    headerHtml("Доступ не назначен") +
    '<div class="card unknown">' +
    "<h2>Пользователь не найден</h2>" +
    '<p class="muted">Этот Telegram ID ещё не добавлен в таблицу ролей.</p>' +
    '<div class="id-box">' + escapeHtml(user.id || "нет id") + "</div>" +
    "<p>" + escapeHtml([user.first_name, user.last_name].filter(Boolean).join(" ") || "Без имени") + "</p>" +
    '<p class="small muted">Передайте этот номер администратору, чтобы назначить роль заказчика или прораба в начале файла app.js.</p>' +
    "</div></div>"
  );
}

function renderClosedDemo() {
  setMainButton(null);
  setBackButton(false);
  return (
    '<div class="' + screenClass(false) + '">' +
    headerHtml("Нужен Telegram") +
    '<div class="card unknown"><h2>Откройте приложение из Telegram</h2>' +
    '<p class="muted">Демо-режим выключен. Запустите Mini App через бота компании.</p></div></div>'
  );
}

function renderPhotoReports(editable) {
  const object = currentObject();
  if (!object) return '<div class="card empty">Объект не назначен.</div>';
  const draft = state.reportDraft;
  if (!draft.date) draft.date = todayIso();
  if (!draft.stageId && object.stages[0]) draft.stageId = object.stages[0].id;
  const reports = (state.data.reports || [])
    .filter((item) => item.objectId === object.id)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
  const form = editable
    ? '<form class="card stack" id="report-form">' +
      "<h2>Новый фотоотчёт</h2>" +
      '<label class="field">Дата<input type="date" name="date" required value="' + escapeHtml(draft.date) + '"></label>' +
      '<label class="field">Работа<select name="stageId">' +
      object.stages.map((stage) =>
        '<option value="' + escapeHtml(stage.id) + '"' + (draft.stageId === stage.id ? " selected" : "") + ">" +
        escapeHtml(stage.name) + "</option>"
      ).join("") +
      "</select></label>" +
      '<label class="field">Что сделано<textarea name="text" maxlength="500" placeholder="Коротко: какая работа и что видно на фото">' +
      escapeHtml(draft.text) + "</textarea></label>" +
      '<div class="dropzone" id="report-dropzone">Можно выбрать сразу несколько фото и видео' +
      '<input class="hidden-file" id="report-file" type="file" accept="image/*,video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" multiple></div>' +
      (draft.files.length
        ? "<p>Фото: <strong>" + draft.files.map((file) => escapeHtml(file.name)).join(", ") + "</strong></p>"
        : "") +
      '<button type="submit" class="primary-btn">Отправить отчёт</button>' +
      '<p class="small muted">Фото до 8 МБ, видео до 500 МБ. Пока проект бесплатный, Supabase принимает файл не больше 50 МБ. Длинные ролики заработают после оплаты и увеличения лимита в Storage.</p>' +
      "</form>"
    : "";
  const list = reports.length
    ? reports.map((report) => {
      const stage = object.stages.find((item) => item.id === report.stageId);
      const images = (report.photos || []).map((photo) => {
        const url = photo.url || photoUrls[photo.id];
        const video = isVideoFile(photo.mime, photo.fileName);
        if (!url) return '<p class="small muted">Файл «' + escapeHtml(photo.fileName) + "» пока недоступен.</p>";
        const media = video
          ? '<video controls playsinline preload="metadata" src="' + escapeHtml(url) + '" style="width:100%;border-radius:12px;margin-top:8px;display:block;background:#0f1824"></video>'
          : '<img alt="' + escapeHtml(photo.fileName) + '" src="' + escapeHtml(url) + '" style="width:100%;border-radius:12px;margin-top:8px;display:block">';
        return media +
          '<button type="button" class="ghost-btn" data-action="download-media" data-url="' + escapeHtml(url) + '" data-name="' + escapeHtml(photo.fileName || "file") + '" style="margin-top:8px">Скачать</button>';
      }).join("");
      const canDownload = (report.photos || []).some((photo) => photo.url || photoUrls[photo.id]);
      return (
        '<article class="card">' +
        "<h3>" + escapeHtml(stage ? stage.name : "Работа") + "</h3>" +
        "<time>Отправлено " + formatDateTime(report.createdAt || report.date) + "</time>" +
        "<p>" + escapeHtml(report.text) + "</p>" +
        '<p class="small muted">' + escapeHtml(report.author || "Прораб") + "</p>" +
        images +
        (canDownload
          ? '<button type="button" class="ghost-btn" data-action="download-report" data-id="' + escapeHtml(report.id) + '">Скачать весь отчёт</button>'
          : "") +
        (editable
          ? '<button type="button" class="danger-btn" data-action="delete-report" data-id="' + escapeHtml(report.id) + '">Удалить отчёт</button>'
          : "") +
        "</article>"
      );
    }).join("")
    : '<div class="card empty">Фотоотчётов пока нет. Прораб отправит первый после начала работ 26.12.2026.</div>';
  return form + list;
}

function unreadCount() {
  const seen = state.seenAt || "";
  return (state.activity || []).filter((item) => item.createdAt && (!seen || item.createdAt > seen)).length;
}

function renderNewsTeaser() {
  const unread = unreadCount();
  const latest = (state.activity || [])[0];
  return (
    '<section class="card">' +
    '<div class="row"><h2>Уведомления</h2>' +
    (unread ? '<span class="badge work">' + unread + "</span>" : '<span class="badge done">нет новых</span>') +
    "</div>" +
    '<p class="small muted">' + (latest
      ? escapeHtml(latest.title) + " · " + formatDateTime(latest.createdAt)
      : "Пока тихо. Новые файлы и изменения появятся здесь.") + "</p>" +
    '<button type="button" class="ghost-btn" data-action="open-news">Открыть уведомления</button>' +
    "</section>"
  );
}

function renderNewsScreen() {
  const items = state.activity || [];
  const unread = unreadCount();
  setMainButton(null);
  setBackButton(true, popScreen);
  const list = items.length
    ? items.map((item) => {
      const fresh = !state.seenAt || item.createdAt > state.seenAt;
      const canDelete = state.role === "foreman";
      return '<article class="card" style="margin-bottom:10px"><strong>' + escapeHtml(item.title) + "</strong>" +
        (fresh ? ' <span class="badge work">новое</span>' : "") +
        '<p class="small muted">' + formatDateTime(item.createdAt) +
        (item.author ? " · " + escapeHtml(item.author) : "") + "</p>" +
        (item.body ? "<p>" + escapeHtml(item.body) + "</p>" : "") +
        (canDelete ? '<button type="button" class="danger-btn" data-action="delete-activity" data-id="' + escapeHtml(item.id) + '">Удалить</button>' : "") +
        "</article>";
    }).join("")
    : '<div class="card empty">Пока тихо. Когда прораб отправит файл или изменит процент, запись появится здесь.</div>';
  return (
    '<div class="' + screenClass(false) + '" style="padding-bottom:24px">' +
    headerHtml("Уведомления") +
    (state.role === "foreman" && items.length
      ? '<button type="button" class="danger-btn" data-action="delete-all-activity" style="margin-bottom:12px">Удалить все уведомления</button>'
      : "") +
    (unread ? '<button type="button" class="ghost-btn" data-action="mark-seen" style="margin-bottom:12px">Отметить прочитанным</button>' : "") +
    list +
    "</div>"
  );
}

function renderCamera() {
  const object = currentObject();
  const stream = String(CAMERA.streamUrl || "").trim();
  const shot = String(CAMERA.snapshotUrl || "").trim();
  let view = '<div class="card empty">Видеонаблюдение ещё не подключено. Когда камеру поставят в квартире, здесь появится изображение с объекта.</div>';
  if (stream) {
    const file = /\.(m3u8|mp4)(\?|$)/i.test(stream);
    view = file
      ? '<video controls autoplay muted playsinline src="' + escapeHtml(stream) + '" style="width:100%;border-radius:12px;background:#0f1824"></video>'
      : '<img alt="Камера на объекте" src="' + escapeHtml(stream) + '" style="width:100%;border-radius:12px;background:#0f1824">';
  } else if (shot) {
    view = '<img alt="Снимок с камеры" src="' + escapeHtml(shot) + (shot.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now() + '" style="width:100%;border-radius:12px">' +
      '<button type="button" class="ghost-btn" data-action="refresh-camera" style="margin-top:12px">Обновить снимок</button>';
  }
  return (
    '<h2 class="section-title">Видеонаблюдение</h2>' +
    '<p class="muted small">ЖК Botanika Saroyi · ул. Шахриобод, 38/1</p>' +
    (object ? '<p class="small muted" style="margin-top:-6px">' + escapeHtml(object.name) + "</p>" : "") +
    view
  );
}

function renderClientHome() {
  const object = currentObject();
  if (!object) return '<div class="card empty">Объект не назначен.</div>';
  const progress = overallProgress(object);
  const stage = currentStage(object);
  const acts = docsFor(object.id, "act");
  const receipts = docsFor(object.id, "receipt");
  const split = moneySplit(object);
  return (
    renderNewsTeaser() +
    '<section class="card">' +
    "<h2>" + escapeHtml(object.name) + "</h2>" +
    '<p class="muted">ЖК Botanika Saroyi</p>' +
    '<p class="muted">ул. Шахриобод, 38/1</p>' +
    '<p class="small muted">Заказчики: ' + escapeHtml(object.clientName) + " · старт " + formatDate(object.startDate) + "</p>" +
    '<p class="small">Договор подписан' + (contractTotal(object) ? " · " + formatMoney(contractTotal(object)) : "") + "</p>" +
    '<div class="progress-ring" style="--p:' + progress + '"><span>' + progress + "%</span></div>" +
    '<p class="muted">Текущий этап: <strong>' + escapeHtml(stage.name) + "</strong> · " + stage.progress + "%</p>" +
    '<div class="bar"><i style="width:' + progress + '%"></i></div>' +
    "</section>" +
    '<div class="kpi-grid">' +
    '<div class="kpi"><span class="muted small">Получено</span><b>' + formatMoney(split.received) + "</b></div>" +
    '<div class="kpi"><span class="muted small">На материалы</span><b>' + formatMoney(split.materials) + "</b></div>" +
    '<div class="kpi"><span class="muted small">На работу</span><b>' + formatMoney(split.work) + "</b></div>" +
    '<div class="kpi"><span class="muted small">Прораб</span><b>' + escapeHtml(object.foremanName) + "</b></div>" +
    '<div class="kpi"><span class="muted small">Договор</span><b>' + (contractTotal(object) ? formatMoney(contractTotal(object)) : "подписан") + "</b></div>" +
    '<button type="button" class="kpi" data-action="tab" data-tab="photos" style="border:0;width:100%;text-align:left;color:inherit;min-height:92px"><span class="muted small">Смотреть</span><b>Фотоотчёты</b></button>' +
    '<button type="button" class="kpi" data-action="tab" data-tab="camera" style="border:0;width:100%;text-align:left;color:inherit;min-height:92px"><span class="muted small">Смотреть</span><b>Видеонаблюдение</b></button>' +
    '<button type="button" class="kpi" data-action="tab" data-tab="docs" data-docs="estimate" style="border:0;width:100%;text-align:left;color:inherit;min-height:92px"><span class="muted small">По этапам</span><b>Сметы</b></button>' +
    "</div>"
  );
}

function renderStages(editable) {
  const object = currentObject();
  if (!object) return '<div class="card empty">Сначала выберите объект.</div>';
  const progress = overallProgress(object);
  return (
    '<div class="card"><div class="row"><h2>Этапы работ</h2><strong>' + progress + '%</strong></div>' +
    '<p class="muted small">' + escapeHtml(object.name) + "</p>" +
    object.stages.map((stage) => {
      const badge = stageStatus(stage.progress);
      return (
        '<div class="stage-item">' +
        '<div class="row"><strong>' + escapeHtml(stage.name) + '</strong><span class="badge ' + badge + '">' +
        stageStatusLabel(stage.progress) + "</span></div>" +
        '<p class="small muted">Вес этапа ' + stage.weight + "% · выполнение " + stage.progress + "%</p>" +
        '<div class="bar"><i style="width:' + stage.progress + '%"></i></div>' +
        (editable
          ? '<label class="field">Процент выполнения<input type="range" min="0" max="100" step="1" value="' +
            stage.progress + '" data-action="progress" data-stage="' + escapeHtml(stage.id) + '"></label>'
          : "") +
        "</div>"
      );
    }).join("") +
    "</div>"
  );
}

function renderSchedule(editable) {
  const object = currentObject();
  if (!object) return '<div class="card empty">Сначала выберите объект.</div>';
  const items = state.data.schedule
    .filter((item) => item.objectId === object.id)
    .sort((a, b) => String(a.start).localeCompare(String(b.start)));
  return (
    '<div class="row" style="margin-bottom:12px"><h2 class="section-title">График работ</h2></div>' +
    '<p class="muted small" style="margin-top:-6px">' + escapeHtml(object.name) + "</p>" +
    (editable ? '<button type="button" class="primary-btn" data-action="add-schedule" style="margin-bottom:12px">Добавить работу</button>' : "") +
    (items.length ? items.map((item) => {
      const stage = object.stages.find((entry) => entry.id === item.stageId);
      return (
        '<article class="card schedule-item">' +
        "<h3>" + escapeHtml(item.title) + "</h3>" +
        "<time>" + formatDate(item.start) + " — " + formatDate(item.end) + "</time>" +
        '<p class="small muted">' + escapeHtml(stage ? stage.name : "Без этапа") + " · " + escapeHtml(STATUS_LABELS[item.status] || item.status) + "</p>" +
        (item.note ? "<p>" + escapeHtml(item.note) + "</p>" : "") +
        (editable ? '<button type="button" class="ghost-btn" data-action="edit-schedule" data-id="' + escapeHtml(item.id) + '">Изменить</button>' : "") +
        "</article>"
      );
    }).join("") : '<div class="card empty">Работ в графике пока нет.</div>')
  );
}

function renderDocList(docs, emptyText) {
  if (!docs.length) return '<div class="card empty">' + escapeHtml(emptyText) + "</div>";
  return docs.map((doc) =>
    '<button type="button" class="doc-card" data-action="open-doc" data-id="' + escapeHtml(doc.id) + '">' +
    "<h3>" + escapeHtml(visibleTitle(doc)) + "</h3>" +
    '<p class="small muted">' + escapeHtml(DOC_TYPES[doc.type] || doc.type) + " · загружено " + formatDateTime(doc.createdAt || doc.date) +
    (doc.amount ? " · " + formatMoney(doc.amount) : "") + "</p>" +
    '<p class="small muted">' + escapeHtml(doc.fileName) + "</p></button>"
  ).join("");
}

function renderEstimates(object, docs) {
  const loose = docs.filter((doc) => !docStageId(doc));
  const groups = object.stages.map((stage) => {
    const items = docs.filter((doc) => docStageId(doc) === stage.id);
    return (
      '<section style="margin-top:16px"><h3>' + escapeHtml(stage.name) + "</h3>" +
      (items.length
        ? renderDocList(items, "")
        : '<p class="small muted">Сметы по этому этапу пока нет.</p>') +
      "</section>"
    );
  }).join("");
  return (
    '<h2 class="section-title">Сметы</h2>' +
    '<p class="muted small">Итого: ' + formatMoney(sumAmount(docs)) + ". Прораб отправляет смету отдельно на каждый этап.</p>" +
    groups +
    (loose.length ? '<section style="margin-top:16px"><h3>Без этапа</h3>' + renderDocList(loose, "") + "</section>" : "")
  );
}

function renderClientDocs() {
  const object = currentObject();
  if (!object) return '<div class="card empty">Объект не назначен.</div>';
  const docs = docsFor(object.id, state.docsTab);
  if (state.docsTab === "estimate") return renderEstimates(object, docs);
  const titles = { contract: "Договоры", act: "Акты работ", receipt: "Чеки материалов" };
  const total = sumAmount(docs);
  return (
    '<h2 class="section-title">' + escapeHtml(titles[state.docsTab] || "Документы") + "</h2>" +
    '<p class="muted small">' + (state.docsTab === "contract" && !contractTotal(object) ? "Договор подписан. Файл можно загрузить позже." : "Итого: " + formatMoney(state.docsTab === "contract" ? contractTotal(object) : total)) + "</p>" +
    renderDocList(docs, "Здесь пока пусто.")
  );
}

function renderForemanObjects() {
  const object = currentObject();
  const split = object ? moneySplit(object) : { materials: 0, work: 0 };
  return (
    (object
      ? '<form class="card stack" id="money-form" style="margin-bottom:12px">' +
        "<h2>Деньги</h2>" +
        '<p class="small muted">Получено, материалы и работа. Если сумма ушла по ошибке, исправьте её здесь. Уведомление заказчику не придёт.</p>' +
        '<label class="field">Получено, $<input type="number" name="received" min="0" step="0.01" value="' + escapeHtml(String(split.received)) + '"></label>' +
        '<label class="field">На материалы, $<input type="number" name="materials" min="0" step="0.01" value="' + escapeHtml(String(split.materials)) + '"></label>' +
        '<label class="field">На работу, $<input type="number" name="work" min="0" step="0.01" value="' + escapeHtml(String(split.work)) + '"></label>' +
        '<button type="submit" class="primary-btn">Сохранить</button>' +
        "</form>" +
        '<form class="card stack" id="broadcast-form" style="margin-bottom:12px">' +
        "<h2>Рассылка</h2>" +
        '<p class="small muted">Текст и фото уйдут тем, кто нажал Start в боте. Внизу будет кнопка «Открыть кабинет».</p>' +
        '<label class="field">Текст<textarea name="message" maxlength="1000" required placeholder="Например: завтра начинаем шумоизоляцию"></textarea></label>' +
        '<label class="field">Фото, если нужно<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>' +
        '<button type="submit" class="primary-btn">Отправить заказчикам</button>' +
        "</form>"
      : "") +
    '<button type="button" class="ghost-btn" data-action="open-news" style="margin-bottom:12px">Уведомления</button>' +
    '<button type="button" class="ghost-btn" data-action="tab" data-tab="camera" style="margin-bottom:12px">Видеонаблюдение</button>' +
    visibleObjects().map((object) => {
    const progress = overallProgress(object);
    return (
      '<button type="button" class="object-card" data-action="open-object" data-id="' + escapeHtml(object.id) + '">' +
      "<h3>" + escapeHtml(object.name) + "</h3>" +
      '<p class="small muted">' + escapeHtml(object.address) + "</p>" +
      '<p class="small">Заказчик: ' + escapeHtml(object.clientName) + "</p>" +
      '<div class="row"><span>' + progress + '%</span><span class="badge work">' + escapeHtml(currentStage(object).name) + "</span></div>" +
      '<div class="bar" style="margin-top:8px"><i style="width:' + progress + '%"></i></div></button>'
    );
  }).join("")
  );
}

function renderUpload() {
  const objects = visibleObjects();
  const draft = state.uploadDraft;
  if (!draft.files) draft.files = [];
  if (!draft.objectId && objects[0]) draft.objectId = objects[0].id;
  const object = objects.find((item) => item.id === draft.objectId) || objects[0];
  if (draft.type === "estimate" && object && !draft.stageId && object.stages[0]) draft.stageId = object.stages[0].id;
  const stageField = draft.type === "estimate" && object
    ? '<label class="field">Этап<select data-field="stageId">' +
      object.stages.map((stage) =>
        '<option value="' + escapeHtml(stage.id) + '"' + (draft.stageId === stage.id ? " selected" : "") + ">" +
        escapeHtml(stage.name) + "</option>"
      ).join("") +
      "</select></label>"
    : "";
  const chosen = draft.files.length
    ? "<p>Выбрано файлов: <strong>" + draft.files.length + "</strong><br>" +
      draft.files.map((file) => escapeHtml(file.name) + " · " + formatBytes(file.size)).join("<br>") + "</p>"
    : "";
  return (
    '<div class="card stack">' +
    "<h2>Загрузка файлов</h2>" +
    '<label class="field">Объект<select data-field="objectId">' +
    objects.map((item) =>
      '<option value="' + escapeHtml(item.id) + '"' + (draft.objectId === item.id ? " selected" : "") + ">" +
      escapeHtml(item.name) + "</option>"
    ).join("") +
    "</select></label>" +
    '<label class="field">Тип документа<select data-field="type">' +
    Object.keys(DOC_TYPES).filter((type) => type !== "photo").map((type) =>
      '<option value="' + type + '"' + (draft.type === type ? " selected" : "") + ">" + DOC_TYPES[type] + "</option>"
    ).join("") +
    "</select></label>" +
    stageField +
    '<label class="field">Название<input type="text" maxlength="120" data-field="title" value="' + escapeHtml(draft.title) + '" placeholder="Общее название. Если файлов несколько, к нему добавится имя файла"></label>' +
    '<label class="field">Сумма, $<input type="number" min="0" step="0.01" data-field="amount" value="' + escapeHtml(draft.amount) + '" placeholder="В долларах, на всю пачку"></label>' +
    '<p class="small muted">Рядом покажется сумма в сумах. Курс: 1 $ = ' + new Intl.NumberFormat("ru-RU").format(usdUzs) + " сум. Если файлов несколько, сумма запишется на первый.</p>" +
    '<div class="dropzone" id="dropzone">Можно выбрать сразу несколько PDF или фото' +
    '<input class="hidden-file" id="file-input" type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp,application/pdf"></div>' +
    chosen +
    '<p class="small muted">До 20 файлов за раз, каждый до ' + formatBytes(MAX_FILE_BYTES) + ". Заказчик увидит их в кабинете.</p>" +
    "</div>" +
    (ui.mainButtonVisible
      ? ""
      : '<div class="fixed-action"><button type="button" class="primary-btn" data-action="upload">Загрузить</button></div>') +
    "<h2 class=\"section-title\">Документы</h2>" +
    renderDocList(docsFor(draft.objectId || (objects[0] && objects[0].id)), "На объекте пока нет файлов.")
  );
}

function renderScheduleForm() {
  const object = currentObject();
  const existing = state.data.schedule.find((item) => item.id === state.editingScheduleId);
  const item = existing || {
    title: "",
    stageId: object && object.stages[0] ? object.stages[0].id : "",
    start: "2026-10-01",
    end: "2026-10-15",
    status: "planned",
    note: ""
  };
  setMainButton("Сохранить", saveScheduleForm);
  setBackButton(true, popScreen);
  return (
    '<div class="' + screenClass(false) + '">' +
    headerHtml(existing ? "Редактирование работы" : "Новая работа") +
    '<form class="card stack" id="schedule-form">' +
    '<label class="field">Название<input type="text" name="title" maxlength="120" required value="' + escapeHtml(item.title) + '"></label>' +
    '<label class="field">Этап<select name="stageId">' +
    object.stages.map((stage) =>
      '<option value="' + escapeHtml(stage.id) + '"' + (item.stageId === stage.id ? " selected" : "") + ">" +
      escapeHtml(stage.name) + "</option>"
    ).join("") +
    "</select></label>" +
    '<label class="field">Начало<input type="date" name="start" required value="' + escapeHtml(item.start) + '"></label>' +
    '<label class="field">Окончание<input type="date" name="end" required value="' + escapeHtml(item.end) + '"></label>' +
    '<label class="field">Статус<select name="status">' +
    Object.keys(STATUS_LABELS).map((status) =>
      '<option value="' + status + '"' + (item.status === status ? " selected" : "") + ">" + STATUS_LABELS[status] + "</option>"
    ).join("") +
    "</select></label>" +
    '<label class="field">Комментарий<textarea name="note" maxlength="300">' + escapeHtml(item.note) + "</textarea></label>" +
    '<button type="submit" class="primary-btn">Сохранить</button>' +
    (existing ? '<button type="button" class="danger-btn" data-action="delete-schedule">Удалить работу</button>' : "") +
    "</form></div>"
  );
}

async function prepareDocPreview(doc) {
  revokePreview();
  if (doc.staticPath) {
    state.previewUrl = doc.staticPath;
    return;
  }
  const blob = await resolveFileBlob(doc);
  state.previewUrl = URL.createObjectURL(blob);
}

function renderDocScreen(doc) {
  const isImage = (doc.mime || "").indexOf("image/") === 0;
  setMainButton(isImage ? "Скачать файл" : "Скачать PDF", () => downloadDocument(doc));
  setBackButton(true, popScreen);
  const preview = state.previewUrl
    ? (isImage
      ? '<img class="preview-img" src="' + escapeHtml(state.previewUrl) + '" alt="' + escapeHtml(doc.title) + '">'
      : '<iframe class="preview" title="' + escapeHtml(doc.title) + '" src="' + escapeHtml(state.previewUrl) + '"></iframe>')
    : '<p class="muted">Предпросмотр загружается…</p>';
  return (
    '<div class="' + screenClass(false) + '">' +
    headerHtml(DOC_TYPES[doc.type] || "Документ") +
    '<div class="card stack">' +
    "<h2>" + escapeHtml(visibleTitle(doc)) + "</h2>" +
    '<p class="muted">' + formatDate(doc.date) + (doc.amount ? " · " + formatMoney(doc.amount) : "") + "</p>" +
    '<p class="small muted">' + escapeHtml(doc.fileName) + "</p>" +
    preview +
    '<p class="small muted">Если предпросмотр PDF не открылся, скачайте файл.</p>' +
    '<button type="button" class="primary-btn" data-action="download" data-id="' + escapeHtml(doc.id) + '">Скачать</button>' +
    (state.role === "foreman" && !doc.staticPath
      ? '<button type="button" class="danger-btn" data-action="delete-doc" data-id="' + escapeHtml(doc.id) + '">Удалить файл</button>'
      : "") +
    (state.role === "foreman" && doc.staticPath
      ? '<button type="button" class="danger-btn" data-action="delete-doc" data-id="' + escapeHtml(doc.id) + '">Удалить из списка</button>'
      : "") +
    "</div></div>"
  );
}

function renderApp() {
  const nested = state.stack[state.stack.length - 1];
  if (nested && nested.name === "news") return renderNewsScreen();
  if (nested && nested.name === "schedule-form") return renderScheduleForm();
  if (nested && nested.name === "doc") {
    const doc = state.data.documents.find((item) => item.id === nested.id);
    if (!doc) {
      state.stack.pop();
      return renderApp();
    }
    return renderDocScreen(doc);
  }

  const clientNav = [
    { id: "home", label: "Главная", icon: "home" },
    { id: "stages", label: "Этапы", icon: "stages" },
    { id: "schedule", label: "График", icon: "schedule" },
    { id: "docs", docs: "contract", label: "Договор", icon: "contract" },
    { id: "docs", docs: "act", label: "Акты", icon: "act" },
    { id: "docs", docs: "receipt", label: "Чеки", icon: "receipt" },
    { id: "logout", label: "Выйти", icon: "logout" }
  ];
  const foremanNav = [
    { id: "objects", label: "Объект", icon: "home" },
    { id: "stages", label: "Этапы", icon: "stages" },
    { id: "schedule", label: "График", icon: "schedule" },
    { id: "photos", label: "Фото", icon: "photos" },
    { id: "files", label: "Файлы", icon: "files" },
    { id: "logout", label: "Выйти", icon: "logout" }
  ];

  let body = "";
  let subtitle = state.role === "foreman" ? state.userName + " · прораб" : "";
  setBackButton(false);
  if (state.role === "client") {
    setMainButton(null);
    if (state.tab === "home") body = renderClientHome();
    else if (state.tab === "stages") body = renderStages(false);
    else if (state.tab === "schedule") body = renderSchedule(false);
    else if (state.tab === "photos") body = renderPhotoReports(false);
    else if (state.tab === "camera") body = renderCamera();
    else body = renderClientDocs();
  } else {
    if (state.tab === "objects") {
      setMainButton(null);
      body = renderForemanObjects();
    } else if (state.tab === "stages") {
      setMainButton(null);
      body = renderStages(true);
    } else if (state.tab === "schedule") {
      setMainButton(null);
      body = renderSchedule(true);
    } else if (state.tab === "photos") {
      setMainButton(null);
      body = renderPhotoReports(true);
    } else if (state.tab === "camera") {
      setMainButton(null);
      body = renderCamera();
    } else {
      setMainButton("Загрузить", submitUpload);
      body = renderUpload();
    }
  }

  return (
    '<div class="' + screenClass(true) + '" style="padding-bottom:calc(108px + env(safe-area-inset-bottom, 0px))">' +
    headerHtml(subtitle) +
    body +
    "</div>" +
    navHtml(state.role === "foreman" ? foremanNav : clientNav)
  );
}

let cloudStamp = 0;
let activityStamp = 0;

function render() {
  const root = document.getElementById("app");
  if (!state.role) root.innerHTML = renderLogin();
  else root.innerHTML = renderApp();
  bindDropzone();
  bindReportDropzone();
  const input = document.getElementById("access-code");
  if (input) input.focus();
  if (state.role && state.tab === "photos") {
    hydrateReportPhotos();
    const now = Date.now();
    if (now - cloudStamp > 8000) {
      cloudStamp = now;
      loadCloudReports().then((ok) => {
        if (ok && state.tab === "photos") render();
      }).catch(() => {});
    }
  }
  if (state.role && (state.tab === "home" || state.tab === "objects")) {
    const now = Date.now();
    if (now - activityStamp > 20000) {
      activityStamp = now;
      loadActivity().then((ok) => {
        if (ok && (state.tab === "home" || state.tab === "objects")) render();
      }).catch(() => {});
    }
  }
}

function bindDropzone() {
  const zone = document.getElementById("dropzone");
  const input = document.getElementById("file-input");
  if (!zone || !input) return;
  input.addEventListener("click", (event) => event.stopPropagation());
  zone.addEventListener("click", () => input.click());
  zone.addEventListener("dragover", (event) => {
    event.preventDefault();
    zone.classList.add("active");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("active"));
  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    zone.classList.remove("active");
    const files = event.dataTransfer && event.dataTransfer.files;
    if (files && files.length) acceptFiles(files);
  });
  input.addEventListener("change", () => {
    if (input.files && input.files.length) acceptFiles(input.files);
  });
}

function bindReportDropzone() {
  const zone = document.getElementById("report-dropzone");
  const input = document.getElementById("report-file");
  if (!zone || !input) return;
  input.addEventListener("click", (event) => event.stopPropagation());
  zone.addEventListener("click", () => input.click());
  const take = (list) => {
    const files = Array.from(list || []).filter(isReportMedia);
    if (!files.length) {
      showToast("Нужны фото или видео.", true);
      return;
    }
    const tooBig = files.find((file) => file.size > mediaLimit(file));
    if (tooBig) {
      showToast((isVideoFile(tooBig.type, tooBig.name) ? "Видео" : "Фото") + " слишком большое: " + formatBytes(tooBig.size) + ". Лимит " + formatBytes(mediaLimit(tooBig)) + ".", true);
      return;
    }
    state.reportDraft.files = state.reportDraft.files.concat(files).slice(0, 20);
    render();
  };
  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    take(event.dataTransfer && event.dataTransfer.files);
  });
  zone.addEventListener("dragover", (event) => event.preventDefault());
  input.addEventListener("change", () => take(input.files));
}

async function hydrateReportPhotos() {
  if (hydratingPhotos || !state.data || !Array.isArray(state.data.reports)) return;
  const missing = [];
  state.data.reports.forEach((report) => {
    (report.photos || []).forEach((photo) => {
      if (photo.url || Object.prototype.hasOwnProperty.call(photoUrls, photo.id)) return;
      missing.push(photo.id);
    });
  });
  if (!missing.length) return;
  hydratingPhotos = true;
  try {
    for (const id of missing) {
      const blob = await idbGet(id);
      photoUrls[id] = blob ? URL.createObjectURL(blob) : "";
    }
  } catch (err) {
    missing.forEach((id) => {
      if (!Object.prototype.hasOwnProperty.call(photoUrls, id)) photoUrls[id] = "";
    });
  } finally {
    hydratingPhotos = false;
  }
  render();
}

function readReportFields() {
  const form = document.getElementById("report-form");
  if (!form) return;
  const date = form.querySelector('[name="date"]');
  const stage = form.querySelector('[name="stageId"]');
  const text = form.querySelector('[name="text"]');
  if (date) state.reportDraft.date = date.value;
  if (stage) state.reportDraft.stageId = stage.value;
  if (text) state.reportDraft.text = text.value;
}

function sbHeaders(extra) {
  return Object.assign({
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + SUPABASE_KEY
  }, extra || {});
}

function fileExt(name) {
  const match = String(name || "").match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : "jpg";
}

function isVideoFile(mime, name) {
  const type = String(mime || "");
  const fileName = String(name || "").toLowerCase();
  return type.indexOf("video/") === 0 || /\.(mp4|mov|webm|m4v)$/.test(fileName);
}

function isReportMedia(file) {
  const type = file.type || "";
  const name = String(file.name || "").toLowerCase();
  return type.indexOf("image/") === 0 || type.indexOf("video/") === 0 || /\.(jpg|jpeg|png|webp|mp4|mov|webm|m4v)$/.test(name);
}

function mediaLimit(file) {
  return isVideoFile(file.type, file.name) ? MAX_VIDEO_BYTES : MAX_FILE_BYTES;
}

function reportFromRow(row) {
  return {
    id: row.id,
    objectId: row.object_id,
    date: row.report_date,
    stageId: row.stage_id,
    text: row.body,
    author: row.author,
    photos: Array.isArray(row.photos) ? row.photos : [],
    createdAt: row.created_at || "",
    cloud: true
  };
}

function docFromRow(row) {
  return {
    id: row.id,
    objectId: row.object_id || row.objectId,
    type: row.doc_type || row.type,
    title: row.title,
    date: String(row.doc_date || row.date || "").slice(0, 10),
    amount: Number(row.amount) || 0,
    fileName: row.file_name || row.fileName,
    mime: row.mime || "",
    staticPath: row.url || row.staticPath || "",
    size: Number(row.size) || 0,
    path: row.path || "",
    createdAt: row.created_at || "",
    cloud: true
  };
}

async function loadCloudDocuments() {
  const response = await fetch(SUPABASE_URL + "/rest/v1/cabinet_documents?select=*&order=created_at.desc", {
    headers: sbHeaders()
  });
  if (!response.ok) return false;
  const rows = await response.json();
  if (!Array.isArray(rows)) return false;
  state.data.documents = rows.map(docFromRow);
  return true;
}

async function loadCloudReports() {
  const response = await fetch(SUPABASE_URL + "/rest/v1/photo_reports?select=*&order=created_at.desc", {
    headers: sbHeaders()
  });
  if (!response.ok) return false;
  const rows = await response.json();
  if (!Array.isArray(rows)) return false;
  state.data.reports = rows.map(reportFromRow);
  return true;
}

async function uploadReportFile(file) {
  const id = uid("photo");
  const path = id + "." + fileExt(file.name);
  const mime = file.type || (isVideoFile("", file.name) ? "video/mp4" : "image/jpeg");
  const response = await fetch(SUPABASE_URL + "/storage/v1/object/reports/" + path, {
    method: "POST",
    headers: sbHeaders({
      "Content-Type": mime
    }),
    body: file
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(details || "Не удалось отправить файл");
  }
  return {
    id: id,
    fileName: file.name,
    mime: mime,
    size: file.size,
    path: path,
    url: SUPABASE_URL + "/storage/v1/object/public/reports/" + path
  };
}

async function submitReport() {
  readReportFields();
  const draft = state.reportDraft;
  const text = String(draft.text || "").trim();
  if (!text) {
    showToast("Напишите, какая работа сделана.", true);
    return;
  }
  if (!draft.files.length) {
    showToast("Добавьте хотя бы одно фото или видео.", true);
    return;
  }
  const tooBig = draft.files.find((file) => file.size > mediaLimit(file));
  if (tooBig) {
    showToast((isVideoFile(tooBig.type, tooBig.name) ? "Видео" : "Фото") + " слишком большое: " + formatBytes(tooBig.size) + ".", true);
    return;
  }
  const photos = [];
  try {
    for (const file of draft.files) photos.push(await uploadReportFile(file));
    const report = {
      id: uid("report"),
      object_id: state.selectedObjectId,
      report_date: draft.date || todayIso(),
      stage_id: draft.stageId,
      body: text,
      author: state.userName || "Прораб",
      photos: photos
    };
    const response = await fetch(SUPABASE_URL + "/rest/v1/photo_reports", {
      method: "POST",
      headers: sbHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify(report)
    });
    if (!response.ok) throw new Error(await response.text());
    const mapped = reportFromRow(report);
    mapped.createdAt = new Date().toISOString();
    if (!Array.isArray(state.data.reports)) state.data.reports = [];
    state.data.reports.unshift(mapped);
    saveState(true);
    const stage = (currentObject() && currentObject().stages || []).find((item) => item.id === draft.stageId);
    await logActivity("photo", "Новый фотоотчёт", (stage ? stage.name + ". " : "") + text);
  } catch (err) {
    const text = String(err && err.message || "");
    const tooLarge = /413|too large|maximum|Payload/i.test(text);
    showToast(tooLarge
      ? "Файл больше лимита Supabase. На бесплатном плане это 50 МБ. Увеличьте лимит в Storage после оплаты."
      : "Не удалось сохранить файл в общую базу. Проверьте интернет и настройку хранилища.", true);
    return;
  }
  state.reportDraft = { date: draft.date, stageId: draft.stageId, text: "", files: [] };
  haptic("success");
  showToast("Фотоотчёт отправлен. Заказчик его увидит.");
  render();
}

async function deleteReport(id) {
  const report = (state.data.reports || []).find((item) => item.id === id);
  if (!report) return;
  const ok = await confirmAction("Удалить фотоотчёт?");
  if (!ok) return;
  try {
    const response = await fetch(SUPABASE_URL + "/rest/v1/photo_reports?id=eq." + encodeURIComponent(id), {
      method: "DELETE",
      headers: sbHeaders()
    });
    if (!response.ok) throw new Error(await response.text());
    const paths = (report.photos || []).map((photo) => photo.path).filter(Boolean);
    if (paths.length) {
      await fetch(SUPABASE_URL + "/storage/v1/object/reports", {
        method: "DELETE",
        headers: sbHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ prefixes: paths })
      });
    }
  } catch (err) {
    showToast("Не удалось удалить отчёт из общей базы.", true);
    return;
  }
  state.data.reports = state.data.reports.filter((item) => item.id !== id);
  saveState();
  showToast("Фотоотчёт удалён.");
  render();
}

function acceptFiles(list) {
  const incoming = Array.from(list || []);
  if (!incoming.length) return;
  if (!state.uploadDraft.files) state.uploadDraft.files = [];
  const accepted = [];
  incoming.forEach((file) => {
    if (file.size > MAX_FILE_BYTES) {
      showToast("«" + file.name + "» больше лимита " + formatBytes(MAX_FILE_BYTES) + ".", true);
      return;
    }
    accepted.push(file);
  });
  if (!accepted.length) return;
  state.uploadDraft.files = state.uploadDraft.files.concat(accepted).slice(0, 20);
  if (!state.uploadDraft.title && state.uploadDraft.files.length === 1) {
    state.uploadDraft.title = state.uploadDraft.files[0].name.replace(/\.[^.]+$/, "");
  }
  render();
}

function readUploadFields() {
  const root = document.getElementById("app");
  ["objectId", "type", "title", "amount", "stageId"].forEach((field) => {
    const el = root.querySelector('[data-field="' + field + '"]');
    if (el) state.uploadDraft[field] = el.value;
  });
}

async function submitUpload() {
  readUploadFields();
  const draft = state.uploadDraft;
  const files = draft.files || [];
  if (!files.length) {
    showToast("Сначала выберите файлы.", true);
    return;
  }
  if (!draft.objectId) {
    showToast("Выберите объект.", true);
    return;
  }
  if (draft.type === "estimate" && !draft.stageId) {
    showToast("Для сметы выберите этап.", true);
    return;
  }
  const baseTitle = String(draft.title || "").trim();
  if (files.length === 1 && !baseTitle) {
    showToast("Укажите название документа.", true);
    return;
  }
  const object = (state.data.objects || []).find((item) => item.id === draft.objectId);
  const stage = object && (object.stages || []).find((item) => item.id === draft.stageId);
  const savedTitles = [];
  try {
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const plain = files.length === 1
        ? baseTitle
        : ((baseTitle ? baseTitle + " — " : "") + file.name.replace(/\.[^.]+$/, ""));
      const title = draft.type === "estimate" && draft.stageId ? "[[" + draft.stageId + "]] " + plain : plain;
      const id = uid("doc");
      const path = "docs/" + id + "." + fileExt(file.name);
      const mime = file.type || "application/octet-stream";
      const upload = await fetch(SUPABASE_URL + "/storage/v1/object/reports/" + encodeURI(path), {
        method: "POST",
        headers: sbHeaders({ "Content-Type": mime }),
        body: file
      });
      if (!upload.ok) throw new Error(await upload.text());
      const url = SUPABASE_URL + "/storage/v1/object/public/reports/" + path.split("/").map(encodeURIComponent).join("/");
      const row = {
        id: id,
        object_id: draft.objectId,
        doc_type: draft.type,
        title: title,
        doc_date: new Date().toISOString().slice(0, 10),
        amount: index === 0 ? (Number(draft.amount) || 0) : 0,
        file_name: file.name,
        mime: mime,
        size: file.size,
        path: path,
        url: url
      };
      const response = await fetch(SUPABASE_URL + "/rest/v1/cabinet_documents", {
        method: "POST",
        headers: sbHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify(row)
      });
      if (!response.ok) throw new Error(await response.text());
      const mappedDoc = docFromRow(row);
      mappedDoc.createdAt = new Date().toISOString();
      state.data.documents.unshift(mappedDoc);
      savedTitles.push(visibleTitle(mappedDoc));
    }
    const label = DOC_TYPES[draft.type] || "файл";
    const note = (stage ? stage.name + ". " : "") + savedTitles.join(", ") + (Number(draft.amount) ? " · " + formatMoney(draft.amount) : "");
    await logActivity("doc", files.length > 1 ? "Новые файлы: " + label + " · " + files.length : "Новый документ: " + label, note);
  } catch (err) {
    const text = String(err && err.message || "");
    const missing = /cabinet_documents|PGRST205|42P01/i.test(text);
    showToast(missing
      ? "Файл не сохранился: в Supabase ещё нет таблицы документов."
      : "Не удалось сохранить файлы в общую базу.", true);
    return;
  }
  state.uploadDraft = { objectId: draft.objectId, type: draft.type, title: "", amount: "", stageId: draft.stageId, files: [] };
  haptic("success");
  showToast(files.length > 1 ? "Сохранено файлов: " + files.length + "." : "Файл сохранён. Заказчик увидит его в кабинете.");
  render();
}

async function deleteActivity(id) {
  if (!id || state.role !== "foreman") return;
  const ok = await confirmAction("Удалить это уведомление? У заказчика оно тоже пропадёт.");
  if (!ok) return;
  const response = await fetch(SUPABASE_URL + "/rest/v1/activity_log?id=eq." + encodeURIComponent(id), {
    method: "DELETE",
    headers: sbHeaders()
  });
  if (!response.ok) {
    showToast("Не удалось удалить уведомление.", true);
    return;
  }
  state.activity = (state.activity || []).filter((item) => item.id !== id);
  showToast("Уведомление удалено.");
  render();
}

async function deleteAllActivity() {
  if (state.role !== "foreman") return;
  const ok = await confirmAction("Удалить все уведомления? Файлы, фото и проценты работ останутся.");
  if (!ok) return;
  const response = await fetch(SUPABASE_URL + "/rest/v1/activity_log?kind=neq.state", {
    method: "DELETE",
    headers: sbHeaders()
  });
  if (!response.ok) {
    showToast("Не удалось очистить уведомления.", true);
    return;
  }
  state.activity = [];
  showToast("Уведомления удалены.");
  render();
}

async function saveMoneySplit(form) {
  const object = currentObject();
  if (!object || !form) return;
  const data = new FormData(form);
  const received = Math.max(0, Number(data.get("received")) || 0);
  const materials = Math.max(0, Number(data.get("materials")) || 0);
  const work = Math.max(0, Number(data.get("work")) || 0);
  object.cashPaid = received;
  object.spentMaterials = materials;
  object.spentWork = work;
  saveState(true);
  const saved = await saveProjectState();
  if (!saved) return;
  haptic("success");
  showToast("Баланс исправлен. Заказчик увидит новые суммы.");
  render();
}

async function saveScheduleForm() {
  const form = document.getElementById("schedule-form");
  if (!form) return;
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  const start = String(data.get("start") || "");
  const end = String(data.get("end") || "");
  if (!title || !start || !end) {
    showToast("Заполните название и даты.", true);
    return;
  }
  if (end < start) {
    showToast("Дата окончания не может быть раньше даты начала.", true);
    return;
  }
  const object = currentObject();
  const payload = {
    objectId: object.id,
    title: title,
    stageId: String(data.get("stageId") || ""),
    start: start,
    end: end,
    status: String(data.get("status") || "planned"),
    note: String(data.get("note") || "").trim()
  };
  if (state.editingScheduleId) {
    const item = state.data.schedule.find((entry) => entry.id === state.editingScheduleId);
    Object.assign(item, payload);
  } else {
    state.data.schedule.push(Object.assign({ id: uid("sch") }, payload));
  }
  if (!saveState(true)) { /* график всё равно пишем в общую базу */ }
  const saved = await saveProjectState();
  if (!saved) return;
  await logActivity("schedule", "График изменён", payload.title);
  haptic("success");
  showToast("График сохранён.");
  popScreen();
}

async function openDocument(id) {
  const doc = state.data.documents.find((item) => item.id === id);
  if (!doc) return;
  try {
    await prepareDocPreview(doc);
    pushScreen({ name: "doc", id: id });
  } catch (err) {
    showToast("Не удалось открыть файл.", true);
  }
}

async function deleteDocument(id) {
  const doc = state.data.documents.find((item) => item.id === id);
  if (!doc) return;
  const ok = await confirmAction("Удалить файл «" + doc.fileName + "»?");
  if (!ok) return;
  if (doc.cloud || doc.staticPath) {
    try {
      const response = await fetch(SUPABASE_URL + "/rest/v1/cabinet_documents?id=eq." + encodeURIComponent(id), {
        method: "DELETE",
        headers: sbHeaders()
      });
      if (!response.ok) throw new Error(await response.text());
      if (doc.path) {
        await fetch(SUPABASE_URL + "/storage/v1/object/reports", {
          method: "DELETE",
          headers: sbHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ prefixes: [doc.path] })
        });
      }
    } catch (err) {
      showToast("Не удалось удалить файл из общей базы.", true);
      return;
    }
  } else {
    try { await idbDel(id); } catch (err) { /* локальной копии уже нет */ }
  }
  state.data.documents = state.data.documents.filter((item) => item.id !== id);
  saveState(true);
  showToast("Файл удалён.");
  if (state.stack.length) popScreen();
  else render();
}

async function deleteSchedule() {
  const item = state.data.schedule.find((entry) => entry.id === state.editingScheduleId);
  if (!item) return;
  const ok = await confirmAction("Удалить работу «" + item.title + "»?");
  if (!ok) return;
  state.data.schedule = state.data.schedule.filter((entry) => entry.id !== item.id);
  saveState(true);
  await saveProjectState();
  await logActivity("schedule", "Работа удалена из графика", item.title);
  showToast("Работа удалена из графика.");
  popScreen();
}

function onProgressInput(stageId, value) {
  const object = currentObject();
  if (!object) return;
  const stage = object.stages.find((item) => item.id === stageId);
  if (!stage) return;
  stage.progress = Math.max(0, Math.min(100, Number(value) || 0));
  saveState(true);
  scheduleProjectSave();
  const label = document.querySelector('[data-stage="' + stageId + '"]');
  const card = label && label.closest(".stage-item");
  if (card) {
    const percent = card.querySelector(".small");
    const bar = card.querySelector(".bar > i");
    const badge = card.querySelector(".badge");
    if (percent) percent.textContent = "Вес этапа " + stage.weight + "% · выполнение " + stage.progress + "%";
    if (bar) bar.style.width = stage.progress + "%";
    if (badge) {
      badge.className = "badge " + stageStatus(stage.progress);
      badge.textContent = stageStatusLabel(stage.progress);
    }
  }
  const total = document.querySelector(".screen .card .row strong");
  if (total) total.textContent = overallProgress(object) + "%";
}

function onAppClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.getAttribute("data-action");
  if (action === "tab") {
    if (target.getAttribute("data-tab") === "logout") {
      logout();
      return;
    }
    const docs = target.getAttribute("data-docs");
    if (docs) state.docsTab = docs;
    goTab(target.getAttribute("data-tab"));
  } else if (action === "logout") logout();
  else if (action === "open-news") pushScreen({ name: "news" });
  else if (action === "delete-activity") deleteActivity(target.getAttribute("data-id"));
  else if (action === "delete-all-activity") deleteAllActivity();
  else if (action === "refresh-camera") render();
  else if (action === "mark-seen") {
    state.seenAt = new Date().toISOString();
    try { localStorage.setItem("osnova-seen-at", state.seenAt); } catch (err) { /* ignore */ }
    render();
  }
  else if (action === "enter") loginWithCode(target.getAttribute("data-code"));
  else if (action === "delete-report") deleteReport(target.getAttribute("data-id"));
  else if (action === "back") popScreen();
  else if (action === "docs-tab") {
    state.docsTab = target.getAttribute("data-tab");
    render();
  } else if (action === "open-object") {
    state.selectedObjectId = target.getAttribute("data-id");
    goTab("stages");
  } else if (action === "open-doc") openDocument(target.getAttribute("data-id"));
  else if (action === "download") {
    const doc = state.data.documents.find((item) => item.id === target.getAttribute("data-id"));
    if (doc) downloadDocument(doc);
  } else if (action === "download-media") {
    downloadRemote(target.getAttribute("data-url"), target.getAttribute("data-name"));
  } else if (action === "download-report") {
    const report = (state.data.reports || []).find((item) => item.id === target.getAttribute("data-id"));
    if (!report) return;
    (report.photos || []).forEach((photo, index) => {
      const url = photo.url || photoUrls[photo.id];
      if (!url) return;
      setTimeout(() => downloadRemote(url, photo.fileName || ("file-" + (index + 1))), index * 500);
    });
  } else if (action === "delete-doc") deleteDocument(target.getAttribute("data-id"));
  else if (action === "add-schedule") {
    state.editingScheduleId = null;
    pushScreen({ name: "schedule-form" });
  } else if (action === "edit-schedule") {
    state.editingScheduleId = target.getAttribute("data-id");
    pushScreen({ name: "schedule-form" });
  } else if (action === "delete-schedule") deleteSchedule();
  else if (action === "upload") submitUpload();
  else if (action === "main" && ui.fallbackMain) ui.fallbackMain.handler();
}

function onAppInput(event) {
  const field = event.target.getAttribute("data-field");
  if (field) {
    state.uploadDraft[field] = event.target.value;
    if (field === "type" || field === "objectId") render();
    return;
  }
  if (event.target.getAttribute("data-action") === "progress") {
    onProgressInput(event.target.getAttribute("data-stage"), event.target.value);
  }
}

function onAppSubmit(event) {
  if (event.target && event.target.id === "login-form") {
    event.preventDefault();
    const field = event.target.querySelector("#access-code");
    loginWithCode(field ? field.value : "");
    return;
  }
  if (event.target && event.target.id === "report-form") {
    event.preventDefault();
    submitReport();
    return;
  }
  if (event.target && event.target.id === "schedule-form") {
    event.preventDefault();
    saveScheduleForm();
    return;
  }
  if (event.target && event.target.id === "money-form") {
    event.preventDefault();
    saveMoneySplit(event.target);
    return;
  }
  if (event.target && event.target.id === "broadcast-form") {
    event.preventDefault();
    sendBroadcast(event.target);
  }
}

function resolveSession() {
  const tg = getTg();
  setupTelegramChrome();
  if (isTelegramRuntime(tg)) {
    const user = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (user && user.id) state.telegramId = Number(user.id);
  }
  let saved = "";
  try { saved = localStorage.getItem(ACCESS_CODE_KEY) || ""; } catch (err) { saved = ""; }
  const profile = ACCESS_CODES[String(saved).toLowerCase()];
  if (!profile) return;
  state.accessCode = String(saved).toLowerCase();
  state.role = profile.role;
  state.userName = profile.name;
  state.objectIds = profile.objectIds.slice();
  rememberSubscriber();
}

function rememberSubscriber() {
  const tg = getTg();
  const user = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
  if (!user || !user.id) return;
  const row = {
    telegram_id: Number(user.id),
    name: state.userName || [user.first_name, user.last_name].filter(Boolean).join(" "),
    username: user.username || "",
    role: state.role || ""
  };
  fetch(SUPABASE_URL + "/rest/v1/bot_subscribers?on_conflict=telegram_id", {
    method: "POST",
    headers: sbHeaders({
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal"
    }),
    body: JSON.stringify(row)
  }).catch(function () {});
}

async function sendBroadcast(form) {
  if (state.role !== "foreman" || !form) return;
  const data = new FormData(form);
  const message = String(data.get("message") || "").trim();
  if (!message) {
    showToast("Напишите текст рассылки.", true);
    return;
  }
  const ok = await confirmAction("Отправить это сообщение всем, кто запускал бота?");
  if (!ok) return;
  let photoUrl = "";
  const input = form.querySelector('input[name="photo"]');
  const photo = input && input.files && input.files[0];
  try {
    if (photo) {
      if (photo.size > MAX_FILE_BYTES) {
        showToast("Фото больше " + formatBytes(MAX_FILE_BYTES) + ".", true);
        return;
      }
      const path = "broadcasts/" + uid("mail") + "." + fileExt(photo.name);
      const upload = await fetch(SUPABASE_URL + "/storage/v1/object/reports/" + encodeURI(path), {
        method: "POST",
        headers: sbHeaders({ "Content-Type": photo.type || "image/jpeg" }),
        body: photo
      });
      if (!upload.ok) throw new Error(await upload.text());
      photoUrl = SUPABASE_URL + "/storage/v1/object/public/reports/" + path.split("/").map(encodeURIComponent).join("/");
    }
    const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/send_broadcast", {
      method: "POST",
      headers: sbHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        message: message,
        photo_url: photoUrl,
        access_code: state.accessCode || ""
      })
    });
    if (!response.ok) {
      const details = await response.text();
      const missing = /send_broadcast|PGRST202|42883/i.test(details);
      showToast(missing
        ? "Рассылка ещё не включена. Сначала выполните SQL из чата в Supabase."
        : "Не удалось отправить рассылку.", true);
      return;
    }
    const result = await response.json();
    const sent = result && Number(result.sent) || 0;
    if (!sent) {
      showToast("Пока некому отправить. Заказчик должен открыть бота и нажать Start.", true);
      return;
    }
    form.reset();
    haptic("success");
    showToast("Отправлено людям: " + sent + ".");
  } catch (err) {
    showToast("Не удалось отправить рассылку.", true);
  }
}

let projectSaveTimer = null;
let projectTold = false;
let lastLoggedProgress = {};

async function logActivity(kind, title, body) {
  const object = currentObject();
  const createdAt = new Date().toISOString();
  const row = {
    id: uid("log"),
    object_id: object ? object.id : "obj-nrg",
    kind: kind,
    title: title,
    body: body || "",
    author: state.userName || ""
  };
  if (!Array.isArray(state.activity)) state.activity = [];
  state.activity.unshift({
    id: row.id,
    kind: kind,
    title: title,
    body: body || "",
    author: row.author,
    createdAt: createdAt
  });
  try {
    const response = await fetch(SUPABASE_URL + "/rest/v1/activity_log", {
      method: "POST",
      headers: sbHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify(row)
    });
    if (!response.ok) state.activity.shift();
  } catch (err) {
    state.activity.shift();
  }
}

async function loadActivity() {
  const response = await fetch(SUPABASE_URL + "/rest/v1/activity_log?kind=neq.state&select=*&order=created_at.desc&limit=60", {
    headers: sbHeaders()
  });
  if (!response.ok) return false;
  const rows = await response.json();
  if (!Array.isArray(rows)) return false;
  state.activity = rows.filter((row) => row.kind !== "state").map((row) => ({
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body || "",
    author: row.author || "",
    createdAt: row.created_at || ""
  }));
  return true;
}

async function saveProjectState() {
  const object = currentObject();
  if (!object) return false;
  const schedule = (state.data.schedule || []).filter((item) => item.objectId === object.id);
  try {
    const response = await fetch(SUPABASE_URL + "/rest/v1/activity_log", {
      method: "POST",
      headers: sbHeaders({ "Content-Type": "application/json", Prefer: "return=minimal" }),
      body: JSON.stringify({
        id: uid("state"),
        object_id: object.id,
        kind: "state",
        title: "Состояние объекта",
        body: JSON.stringify({
          stages: object.stages,
          schedule: schedule,
          contractBase: Number(object.contractBase) || 0,
          addendum: Number(object.addendum) || 0,
          cashPaid: Number(object.cashPaid) || 0,
          spentMaterials: Number(object.spentMaterials) || 0,
          spentWork: Number(object.spentWork) || 0
        }),
        author: state.userName || ""
      })
    });
    if (!response.ok) throw new Error(await response.text());
    const changes = [];
    object.stages.forEach((stage) => {
      const prev = lastLoggedProgress[stage.id];
      if (typeof prev === "number" && prev !== stage.progress) {
        changes.push(stage.name + ": " + prev + "% → " + stage.progress + "%");
      }
      lastLoggedProgress[stage.id] = stage.progress;
    });
    if (changes.length) await logActivity("progress", "Изменён процент работ", changes.join("; "));
    return true;
  } catch (err) {
    if (!projectTold) {
      projectTold = true;
      showToast("Ход работ не удалось записать в общую базу. Проверьте интернет.", true);
    }
    return false;
  }
}

function scheduleProjectSave() {
  clearTimeout(projectSaveTimer);
  projectSaveTimer = setTimeout(saveProjectState, 700);
}

async function loadProjectState() {
  const response = await fetch(SUPABASE_URL + "/rest/v1/activity_log?kind=eq.state&select=object_id,body&order=created_at.desc&limit=20", {
    headers: sbHeaders()
  });
  if (!response.ok) return false;
  const rows = await response.json();
  if (!Array.isArray(rows)) return false;
  const seen = {};
  rows.forEach((row) => {
    if (!row || seen[row.object_id]) return;
    seen[row.object_id] = true;
    let payload = null;
    try { payload = JSON.parse(row.body || ""); } catch (err) { payload = null; }
    if (!payload) return;
    const object = (state.data.objects || []).find((item) => item.id === row.object_id);
    if (!object) return;
    if (Array.isArray(payload.stages) && payload.stages.length) {
      object.stages = payload.stages;
      payload.stages.forEach((stage) => { lastLoggedProgress[stage.id] = stage.progress; });
    }
    if (Array.isArray(payload.schedule)) {
      state.data.schedule = (state.data.schedule || [])
        .filter((item) => item.objectId !== row.object_id)
        .concat(payload.schedule);
    }
    if (payload.contractBase != null) object.contractBase = Number(payload.contractBase) || 0;
    if (payload.addendum != null) object.addendum = Number(payload.addendum) || 0;
    if (payload.cashPaid != null) object.cashPaid = Number(payload.cashPaid) || 0;
    if (payload.spentMaterials != null) object.spentMaterials = Number(payload.spentMaterials) || 0;
    if (payload.spentWork != null) object.spentWork = Number(payload.spentWork) || 0;
  });
  applyWorkPlan(state.data);
  return true;
}

function boot() {
  state.data = loadState();
  const nrg = (state.data.objects || []).find((item) => item.id === "obj-nrg");
  if (nrg) {
    nrg.address = "ЖК Botanika Saroyi, ул. Шахриобод, 38/1";
    nrg.foremanName = "Алексей";
    if (nrg.cashPaid == null) nrg.cashPaid = 700;
  }
  applyWorkPlan(state.data);
  resolveSession();
  if (state.role) {
    state.tab = state.role === "foreman" ? "objects" : "home";
    const objects = visibleObjects();
    state.selectedObjectId = objects[0] ? objects[0].id : null;
    try { state.seenAt = localStorage.getItem("osnova-seen-at") || ""; } catch (err) { state.seenAt = ""; }
  }
  const root = document.getElementById("app");
  root.addEventListener("click", onAppClick);
  root.addEventListener("input", onAppInput);
  root.addEventListener("change", onAppInput);
  root.addEventListener("submit", onAppSubmit);
  render();
  rememberSubscriber();
  loadRate().then(() => { if (state.role) render(); });
  Promise.all([
    loadCloudReports().catch(() => false),
    loadCloudDocuments().catch(() => false),
    loadProjectState().catch(() => false),
    loadActivity().catch(() => false)
  ]).then(() => {
    if (state.role) render();
  });
}

document.addEventListener("DOMContentLoaded", boot);
