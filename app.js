/* ОСНОВА — Telegram Mini App
 * Демо-режим: true показывает переключатель ролей и запуск вне Telegram.
 * Для рабочей публикации поставьте false.
 */
const DEMO_MODE = true;

/* Таблица ролей. Ключ — числовой telegram_id пользователя. */
const ROLE_BY_TELEGRAM_ID = {
  1000000001: { role: "client", name: "Мария Орлова", objectIds: ["obj-severny"] },
  1000000002: { role: "foreman", name: "Алексей Кузнецов", objectIds: ["obj-severny", "obj-sadovaya"] },
  1000000003: { role: "client", name: "Дмитрий Белов", objectIds: ["obj-sadovaya"] }
};

const STORAGE_KEY = "osnova-mini-app-v1";
const DEMO_ROLE_KEY = "osnova-demo-role";
const DB_NAME = "osnova-mini-app";
const DB_STORE = "files";
const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
const MAX_TOTAL_UPLOAD_BYTES = 6 * 1024 * 1024;

const DOC_TYPES = {
  contract: "Договор",
  act: "Акт",
  receipt: "Чек",
  photo: "Фото"
};

const STATUS_LABELS = {
  planned: "Запланировано",
  in_progress: "В работе",
  done: "Выполнено"
};

function createDemoState() {
  return {
    objects: [
      {
        id: "obj-severny",
        name: "ЖК «Северный»",
        address: "Москва, ул. Лесная, д. 18, корп. 3, кв. 112",
        clientName: "Мария Орлова",
        foremanName: "Алексей Кузнецов",
        contractBase: 9600000,
        addendum: 240000,
        stages: [
          { id: "st-s-1", name: "Подготовка площадки", weight: 8, progress: 100 },
          { id: "st-s-2", name: "Фундамент", weight: 14, progress: 100 },
          { id: "st-s-3", name: "Каркас и перекрытия", weight: 22, progress: 100 },
          { id: "st-s-4", name: "Кровля", weight: 12, progress: 50 },
          { id: "st-s-5", name: "Инженерные сети", weight: 16, progress: 50 },
          { id: "st-s-6", name: "Отделка", weight: 22, progress: 0 },
          { id: "st-s-7", name: "Сдача объекта", weight: 6, progress: 0 }
        ]
      },
      {
        id: "obj-sadovaya",
        name: "Дом на Садовой",
        address: "Московская обл., д. Сосновка, ул. Садовая, 7",
        clientName: "Дмитрий Белов",
        foremanName: "Алексей Кузнецов",
        contractBase: 6200000,
        addendum: 0,
        stages: [
          { id: "st-d-1", name: "Подготовка площадки", weight: 10, progress: 100 },
          { id: "st-d-2", name: "Фундамент", weight: 20, progress: 100 },
          { id: "st-d-3", name: "Стены", weight: 25, progress: 60 },
          { id: "st-d-4", name: "Кровля", weight: 15, progress: 0 },
          { id: "st-d-5", name: "Инженерные сети", weight: 15, progress: 0 },
          { id: "st-d-6", name: "Отделка", weight: 15, progress: 0 }
        ]
      }
    ],
    schedule: [
      { id: "sch-s-1", objectId: "obj-severny", title: "Подготовка площадки", stageId: "st-s-1", start: "2026-03-10", end: "2026-03-27", status: "done", note: "Демонтаж и вывоз мусора" },
      { id: "sch-s-2", objectId: "obj-severny", title: "Устройство фундамента", stageId: "st-s-2", start: "2026-04-01", end: "2026-05-28", status: "done", note: "Бетон М350 и армирование" },
      { id: "sch-s-3", objectId: "obj-severny", title: "Каркас и перекрытия", stageId: "st-s-3", start: "2026-06-02", end: "2026-08-20", status: "done", note: "Кладка и монтаж плит" },
      { id: "sch-s-4", objectId: "obj-severny", title: "Монтаж кровли", stageId: "st-s-4", start: "2026-08-24", end: "2026-10-15", status: "in_progress", note: "Утепление и покрытие" },
      { id: "sch-s-5", objectId: "obj-severny", title: "Инженерные сети", stageId: "st-s-5", start: "2026-10-01", end: "2026-11-20", status: "in_progress", note: "Электрика и отопление" },
      { id: "sch-s-6", objectId: "obj-severny", title: "Отделочные работы", stageId: "st-s-6", start: "2026-11-16", end: "2027-01-20", status: "planned", note: "Чистовая отделка" },
      { id: "sch-s-7", objectId: "obj-severny", title: "Сдача объекта", stageId: "st-s-7", start: "2027-01-21", end: "2027-02-10", status: "planned", note: "Приёмка заказчиком" },
      { id: "sch-d-1", objectId: "obj-sadovaya", title: "Подготовка участка", stageId: "st-d-1", start: "2026-04-06", end: "2026-04-18", status: "done", note: "" },
      { id: "sch-d-2", objectId: "obj-sadovaya", title: "Фундамент дома", stageId: "st-d-2", start: "2026-04-20", end: "2026-06-16", status: "done", note: "" },
      { id: "sch-d-3", objectId: "obj-sadovaya", title: "Кладка стен", stageId: "st-d-3", start: "2026-06-20", end: "2026-09-30", status: "in_progress", note: "Газобетон" },
      { id: "sch-d-4", objectId: "obj-sadovaya", title: "Кровля", stageId: "st-d-4", start: "2026-10-05", end: "2026-11-10", status: "planned", note: "" }
    ],
    documents: [
      { id: "doc-s-c1", objectId: "obj-severny", type: "contract", title: "Договор подряда № ОС-2026/14", date: "2026-03-12", amount: 9600000, fileName: "dogovor-os-2026-14.pdf", mime: "application/pdf", staticPath: "demo/dogovor-os-2026-14.pdf", size: 0 },
      { id: "doc-s-c2", objectId: "obj-severny", type: "contract", title: "Дополнительное соглашение № 1", date: "2026-06-02", amount: 240000, fileName: "dop-soglashenie-1.pdf", mime: "application/pdf", staticPath: "demo/dop-soglashenie-1.pdf", size: 0 },
      { id: "doc-s-a1", objectId: "obj-severny", type: "act", title: "Акт № 1. Подготовка площадки", date: "2026-03-28", amount: 768000, fileName: "akt-1-podgotovka.pdf", mime: "application/pdf", staticPath: "demo/akt-1-podgotovka.pdf", size: 0 },
      { id: "doc-s-a2", objectId: "obj-severny", type: "act", title: "Акт № 2. Фундамент", date: "2026-05-30", amount: 1344000, fileName: "akt-2-fundament.pdf", mime: "application/pdf", staticPath: "demo/akt-2-fundament.pdf", size: 0 },
      { id: "doc-s-a3", objectId: "obj-severny", type: "act", title: "Акт № 3. Каркас и перекрытия", date: "2026-08-22", amount: 2112000, fileName: "akt-3-karkas.pdf", mime: "application/pdf", staticPath: "demo/akt-3-karkas.pdf", size: 0 },
      { id: "doc-s-r1", objectId: "obj-severny", type: "receipt", title: "Бетон М350, 42 м³", date: "2026-04-18", amount: 214200, fileName: "chek-beton.pdf", mime: "application/pdf", staticPath: "demo/chek-beton.pdf", size: 0 },
      { id: "doc-s-r2", objectId: "obj-severny", type: "receipt", title: "Арматура А500С, 6,4 т", date: "2026-04-22", amount: 187520, fileName: "chek-armatura.pdf", mime: "application/pdf", staticPath: "demo/chek-armatura.pdf", size: 0 },
      { id: "doc-s-r3", objectId: "obj-severny", type: "receipt", title: "Кирпич керамический 1НФ", date: "2026-06-11", amount: 156800, fileName: "chek-kirpich.pdf", mime: "application/pdf", staticPath: "demo/chek-kirpich.pdf", size: 0 },
      { id: "doc-s-r4", objectId: "obj-severny", type: "receipt", title: "Плиты перекрытия ПК", date: "2026-07-03", amount: 248000, fileName: "chek-plity.pdf", mime: "application/pdf", staticPath: "demo/chek-plity.pdf", size: 0 },
      { id: "doc-s-r5", objectId: "obj-severny", type: "receipt", title: "Утеплитель для кровли", date: "2026-09-19", amount: 73450, fileName: "chek-uteplitel.pdf", mime: "application/pdf", staticPath: "demo/chek-uteplitel.pdf", size: 0 },
      { id: "doc-s-p1", objectId: "obj-severny", type: "photo", title: "Фундамент после бетонирования", date: "2026-05-28", amount: 0, fileName: "foto-fundament.jpg", mime: "image/jpeg", staticPath: "demo/foto-fundament.jpg", size: 0 },
      { id: "doc-s-p2", objectId: "obj-severny", type: "photo", title: "Монтаж кровли", date: "2026-09-12", amount: 0, fileName: "foto-krovlya.jpg", mime: "image/jpeg", staticPath: "demo/foto-krovlya.jpg", size: 0 },
      { id: "doc-d-c1", objectId: "obj-sadovaya", type: "contract", title: "Договор подряда № СД-2026/07", date: "2026-04-04", amount: 6200000, fileName: "dogovor-sd-2026-07.pdf", mime: "application/pdf", staticPath: "demo/dogovor-sd-2026-07.pdf", size: 0 },
      { id: "doc-d-a1", objectId: "obj-sadovaya", type: "act", title: "Акт № 1. Подготовка площадки", date: "2026-04-20", amount: 620000, fileName: "akt-sad-1.pdf", mime: "application/pdf", staticPath: "demo/akt-sad-1.pdf", size: 0 },
      { id: "doc-d-a2", objectId: "obj-sadovaya", type: "act", title: "Акт № 2. Фундамент", date: "2026-06-18", amount: 1240000, fileName: "akt-sad-2.pdf", mime: "application/pdf", staticPath: "demo/akt-sad-2.pdf", size: 0 },
      { id: "doc-d-r1", objectId: "obj-sadovaya", type: "receipt", title: "Бетон М300", date: "2026-05-12", amount: 168000, fileName: "chek-sad-beton.pdf", mime: "application/pdf", staticPath: "demo/chek-sad-beton.pdf", size: 0 },
      { id: "doc-d-r2", objectId: "obj-sadovaya", type: "receipt", title: "Арматура", date: "2026-05-16", amount: 121400, fileName: "chek-sad-armatura.pdf", mime: "application/pdf", staticPath: "demo/chek-sad-armatura.pdf", size: 0 },
      { id: "doc-d-r3", objectId: "obj-sadovaya", type: "receipt", title: "Газобетонные блоки", date: "2026-08-02", amount: 196500, fileName: "chek-sad-blok.pdf", mime: "application/pdf", staticPath: "demo/chek-sad-blok.pdf", size: 0 },
      { id: "doc-d-p1", objectId: "obj-sadovaya", type: "photo", title: "Кладка стен", date: "2026-08-18", amount: 0, fileName: "foto-sad-steny.jpg", mime: "image/jpeg", staticPath: "demo/foto-sad-steny.jpg", size: 0 }
    ]
  };
}

const state = {
  data: null,
  role: null,
  userName: "",
  telegramId: null,
  unknownUser: null,
  tab: "home",
  stack: [],
  selectedObjectId: null,
  docsTab: "contract",
  editingScheduleId: null,
  uploadDraft: { objectId: "", type: "act", title: "", amount: "", file: null },
  previewUrl: null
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

function formatMoney(value) {
  return new Intl.NumberFormat("ru-RU").format(Number(value) || 0) + " ₽";
}

function formatDate(iso) {
  if (!iso) return "—";
  const parts = String(iso).split("-");
  if (parts.length !== 3) return escapeHtml(iso);
  return parts[2] + "." + parts[1] + "." + parts[0];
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
  if (state.role === "foreman") {
    const profile = state.telegramId ? ROLE_BY_TELEGRAM_ID[state.telegramId] : null;
    if (profile && profile.role === "foreman" && !DEMO_MODE) {
      return state.data.objects.filter((item) => profile.objectIds.includes(item.id));
    }
    return state.data.objects.slice();
  }
  const profile = state.telegramId ? ROLE_BY_TELEGRAM_ID[state.telegramId] : null;
  if (profile && profile.role === "client") {
    return state.data.objects.filter((item) => profile.objectIds.includes(item.id));
  }
  if (state.role === "client") {
    return state.data.objects.filter((item) => item.id === "obj-severny");
  }
  return [];
}

function currentObject() {
  const list = visibleObjects();
  if (state.selectedObjectId) {
    const found = list.find((item) => item.id === state.selectedObjectId);
    if (found) return found;
  }
  return list[0] || null;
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

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.objects) && Array.isArray(parsed.documents) && Array.isArray(parsed.schedule)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Не удалось прочитать сохранённые данные", err);
  }
  return createDemoState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    return true;
  } catch (err) {
    showToast("Не удалось сохранить изменения: хранилище устройства заполнено.", true);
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
  return state.data.documents.reduce((acc, doc) => acc + (doc.staticPath ? 0 : Number(doc.size) || 0), 0);
}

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

function setRole(role, persistDemo) {
  state.role = role;
  state.userName = role === "foreman" ? "Алексей Кузнецов" : "Мария Орлова";
  if (state.telegramId && ROLE_BY_TELEGRAM_ID[state.telegramId] && !DEMO_MODE) {
    state.userName = ROLE_BY_TELEGRAM_ID[state.telegramId].name;
  }
  state.tab = role === "foreman" ? "objects" : "home";
  state.stack = [];
  state.docsTab = "contract";
  const objects = visibleObjects();
  state.selectedObjectId = objects[0] ? objects[0].id : null;
  if (persistDemo && DEMO_MODE) {
    try { localStorage.setItem(DEMO_ROLE_KEY, role); } catch (err) { /* ignore */ }
  }
  render();
}

function headerHtml(subtitle) {
  const back = ui.showHeaderBack
    ? '<button type="button" class="icon-btn" data-action="back" aria-label="Назад">←</button>'
    : '<img class="logo" src="logo.svg" alt="ОСНОВА">';
  return (
    '<header class="topbar">' +
    back +
    '<div class="brand"><p class="brand-name">ОСНОВА</p><p class="brand-sub">' +
    escapeHtml(subtitle) +
    "</p></div></header>"
  );
}

function demoBannerHtml() {
  if (!DEMO_MODE) return "";
  return (
    '<div class="banner"><strong>Демо-режим.</strong> Данные вымышленные и хранятся только на этом устройстве.</div>' +
    '<div class="switcher">' +
    '<button type="button" class="ghost-btn' + (state.role === "client" ? " active" : "") + '" data-action="role" data-role="client">Заказчик</button>' +
    '<button type="button" class="ghost-btn' + (state.role === "foreman" ? " active" : "") + '" data-action="role" data-role="foreman">Прораб</button>' +
    "</div>"
  );
}

function navHtml(items) {
  return (
    '<nav class="nav">' +
    items.map((item) =>
      '<button type="button" class="nav-btn' + (state.tab === item.id ? " active" : "") + '" data-action="tab" data-tab="' +
      item.id + '">' + escapeHtml(item.label) + "</button>"
    ).join("") +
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

function renderPicker() {
  setMainButton(null);
  setBackButton(false);
  return (
    '<div class="' + screenClass(false) + '">' +
    headerHtml("Личный кабинет") +
    '<div class="card unknown">' +
    "<h2>Демонстрационный вход</h2>" +
    '<p class="muted">Приложение открыто вне Telegram. Выберите роль, чтобы посмотреть кабинет.</p>' +
    '<div class="role-pick">' +
    '<button type="button" class="primary-btn" data-action="role" data-role="client">Войти как заказчик</button>' +
    '<button type="button" class="ghost-btn" data-action="role" data-role="foreman">Войти как прораб</button>' +
    "</div>" +
    '<p class="small muted">Демо-ID: заказчик 1000000001, прораб 1000000002.</p>' +
    "</div></div>"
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

function renderClientHome() {
  const object = currentObject();
  if (!object) return '<div class="card empty">Объект не назначен.</div>';
  const progress = overallProgress(object);
  const stage = currentStage(object);
  const acts = docsFor(object.id, "act");
  const receipts = docsFor(object.id, "receipt");
  return (
    '<section class="card">' +
    "<h2>" + escapeHtml(object.name) + "</h2>" +
    '<p class="muted">' + escapeHtml(object.address) + "</p>" +
    '<div class="progress-ring" style="--p:' + progress + '"><span>' + progress + "%</span></div>" +
    '<p class="muted">Текущий этап: <strong>' + escapeHtml(stage.name) + "</strong> · " + stage.progress + "%</p>" +
    '<div class="bar"><i style="width:' + progress + '%"></i></div>' +
    "</section>" +
    '<div class="kpi-grid">' +
    '<div class="kpi"><span class="muted small">Договор</span><b>' + formatMoney(contractTotal(object)) + "</b></div>" +
    '<div class="kpi"><span class="muted small">Акты</span><b>' + formatMoney(sumAmount(acts)) + "</b></div>" +
    '<div class="kpi"><span class="muted small">Материалы</span><b>' + formatMoney(sumAmount(receipts)) + "</b></div>" +
    '<div class="kpi"><span class="muted small">Прораб</span><b>' + escapeHtml(object.foremanName) + "</b></div>" +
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
    "<h3>" + escapeHtml(doc.title) + "</h3>" +
    '<p class="small muted">' + escapeHtml(DOC_TYPES[doc.type] || doc.type) + " · " + formatDate(doc.date) +
    (doc.amount ? " · " + formatMoney(doc.amount) : "") + "</p>" +
    '<p class="small muted">' + escapeHtml(doc.fileName) + "</p></button>"
  ).join("");
}

function renderClientDocs() {
  const object = currentObject();
  if (!object) return '<div class="card empty">Объект не назначен.</div>';
  const tabs = [
    { id: "contract", label: "Договоры" },
    { id: "act", label: "Акты" },
    { id: "receipt", label: "Чеки" }
  ];
  const docs = docsFor(object.id, state.docsTab);
  const total = sumAmount(docs);
  return (
    '<div class="tabs">' +
    tabs.map((tab) =>
      '<button type="button" class="tab' + (state.docsTab === tab.id ? " active" : "") + '" data-action="docs-tab" data-tab="' +
      tab.id + '">' + tab.label + "</button>"
    ).join("") +
    "</div>" +
    (state.docsTab !== "contract" ? '<p class="muted small">Итого: ' + formatMoney(total) + "</p>" : '<p class="muted small">Сумма договоров: ' + formatMoney(contractTotal(object)) + "</p>") +
    renderDocList(docs, "Документов этого типа пока нет.")
  );
}

function renderForemanObjects() {
  return visibleObjects().map((object) => {
    const progress = overallProgress(object);
    return (
      '<button type="button" class="object-card" data-action="open-object" data-id="' + escapeHtml(object.id) + '">' +
      "<h3>" + escapeHtml(object.name) + "</h3>" +
      '<p class="small muted">' + escapeHtml(object.address) + "</p>" +
      '<p class="small">Заказчик: ' + escapeHtml(object.clientName) + "</p>" +
      '<div class="row"><span>' + progress + '%</span><span class="badge work">' + escapeHtml(currentStage(object).name) + "</span></div>" +
      '<div class="bar" style="margin-top:8px"><i style="width:' + progress + '%"></i></div></button>'
    );
  }).join("");
}

function renderUpload() {
  const objects = visibleObjects();
  const draft = state.uploadDraft;
  if (!draft.objectId && objects[0]) draft.objectId = objects[0].id;
  return (
    '<div class="card stack">' +
    "<h2>Загрузка файла</h2>" +
    '<label class="field">Объект<select data-field="objectId">' +
    objects.map((object) =>
      '<option value="' + escapeHtml(object.id) + '"' + (draft.objectId === object.id ? " selected" : "") + ">" +
      escapeHtml(object.name) + "</option>"
    ).join("") +
    "</select></label>" +
    '<label class="field">Тип документа<select data-field="type">' +
    Object.keys(DOC_TYPES).map((type) =>
      '<option value="' + type + '"' + (draft.type === type ? " selected" : "") + ">" + DOC_TYPES[type] + "</option>"
    ).join("") +
    "</select></label>" +
    '<label class="field">Название<input type="text" maxlength="120" data-field="title" value="' + escapeHtml(draft.title) + '" placeholder="Например, акт скрытых работ"></label>' +
    '<label class="field">Сумма, ₽<input type="number" min="0" step="1" data-field="amount" value="' + escapeHtml(draft.amount) + '" placeholder="Для чека, акта или договора"></label>' +
    '<div class="dropzone" id="dropzone">Перетащите файл сюда или нажмите, чтобы выбрать PDF или фото' +
    '<input class="hidden-file" id="file-input" type="file" accept=".pdf,image/jpeg,image/png,image/webp,application/pdf"></div>' +
    (draft.file ? '<p>Выбран файл: <strong>' + escapeHtml(draft.file.name) + "</strong> · " + formatBytes(draft.file.size) + "</p>" : "") +
    '<p class="small muted">Лимит файла: ' + formatBytes(MAX_FILE_BYTES) + ". Занято загрузками: " +
    formatBytes(uploadedBytes()) + " из " + formatBytes(MAX_TOTAL_UPLOAD_BYTES) + ".</p>" +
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
    "<h2>" + escapeHtml(doc.title) + "</h2>" +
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
    { id: "home", label: "Главная" },
    { id: "stages", label: "Этапы" },
    { id: "schedule", label: "График" },
    { id: "docs", label: "Документы" }
  ];
  const foremanNav = [
    { id: "objects", label: "Объекты" },
    { id: "stages", label: "Этапы" },
    { id: "schedule", label: "График" },
    { id: "files", label: "Файлы" }
  ];

  let body = "";
  let subtitle = state.userName + " · " + (state.role === "foreman" ? "прораб" : "заказчик");
  setBackButton(false);
  if (state.role === "client") {
    setMainButton(null);
    if (state.tab === "home") body = renderClientHome();
    else if (state.tab === "stages") body = renderStages(false);
    else if (state.tab === "schedule") body = renderSchedule(false);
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
    } else {
      setMainButton("Загрузить", submitUpload);
      body = renderUpload();
    }
  }

  return (
    '<div class="' + screenClass(true) + '">' +
    headerHtml(subtitle) +
    demoBannerHtml() +
    body +
    "</div>" +
    navHtml(state.role === "foreman" ? foremanNav : clientNav)
  );
}

function render() {
  const root = document.getElementById("app");
  if (state.unknownUser) root.innerHTML = renderUnknown();
  else if (!state.role && DEMO_MODE) root.innerHTML = renderPicker();
  else if (!state.role) root.innerHTML = renderClosedDemo();
  else root.innerHTML = renderApp();
  bindDropzone();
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
    const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    if (file) acceptFile(file);
  });
  input.addEventListener("change", () => {
    if (input.files && input.files[0]) acceptFile(input.files[0]);
  });
}

function acceptFile(file) {
  if (file.size > MAX_FILE_BYTES) {
    showToast("Файл не помещается: размер " + formatBytes(file.size) + " больше лимита " + formatBytes(MAX_FILE_BYTES) + ".", true);
    return;
  }
  state.uploadDraft.file = file;
  if (!state.uploadDraft.title) state.uploadDraft.title = file.name.replace(/\.[^.]+$/, "");
  render();
}

function readUploadFields() {
  const root = document.getElementById("app");
  ["objectId", "type", "title", "amount"].forEach((field) => {
    const el = root.querySelector('[data-field="' + field + '"]');
    if (el) state.uploadDraft[field] = el.value;
  });
}

async function submitUpload() {
  readUploadFields();
  const draft = state.uploadDraft;
  const file = draft.file;
  if (!file) {
    showToast("Сначала выберите файл.", true);
    return;
  }
  if (!draft.objectId) {
    showToast("Выберите объект.", true);
    return;
  }
  const title = String(draft.title || "").trim();
  if (!title) {
    showToast("Укажите название документа.", true);
    return;
  }
  if (file.size > MAX_FILE_BYTES) {
    showToast("Файл не помещается: превышен лимит " + formatBytes(MAX_FILE_BYTES) + ".", true);
    return;
  }
  if (uploadedBytes() + file.size > MAX_TOTAL_UPLOAD_BYTES) {
    showToast("Файл не помещается: закончилось место в хранилище устройства. Удалите старые загрузки.", true);
    return;
  }
  const id = uid("doc");
  try {
    await idbSet(id, file);
  } catch (err) {
    const quota = err && (err.name === "QuotaExceededError" || err.code === 22);
    showToast(quota
      ? "Файл не помещается в хранилище устройства. Удалите старые файлы или выберите файл меньшего размера."
      : "Не удалось сохранить файл на устройстве.", true);
    return;
  }
  state.data.documents.unshift({
    id: id,
    objectId: draft.objectId,
    type: draft.type,
    title: title,
    date: new Date().toISOString().slice(0, 10),
    amount: Number(draft.amount) || 0,
    fileName: file.name,
    mime: file.type || "application/octet-stream",
    staticPath: "",
    size: file.size
  });
  if (!saveState()) {
    await idbDel(id);
    state.data.documents.shift();
    return;
  }
  state.uploadDraft = { objectId: draft.objectId, type: "act", title: "", amount: "", file: null };
  haptic("success");
  showToast("Файл загружен и доступен заказчику на этом устройстве.");
  render();
}

function saveScheduleForm() {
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
  if (!saveState()) return;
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
  state.data.documents = state.data.documents.filter((item) => item.id !== id);
  if (!doc.staticPath) {
    try { await idbDel(id); } catch (err) { /* metadata already removed */ }
  }
  saveState();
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
  saveState();
  showToast("Работа удалена из графика.");
  popScreen();
}

function onProgressInput(stageId, value) {
  const object = currentObject();
  if (!object) return;
  const stage = object.stages.find((item) => item.id === stageId);
  if (!stage) return;
  stage.progress = Math.max(0, Math.min(100, Number(value) || 0));
  saveState();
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
  if (action === "tab") goTab(target.getAttribute("data-tab"));
  else if (action === "role") setRole(target.getAttribute("data-role"), true);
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
    return;
  }
  if (event.target.getAttribute("data-action") === "progress") {
    onProgressInput(event.target.getAttribute("data-stage"), event.target.value);
  }
}

function onAppSubmit(event) {
  if (event.target && event.target.id === "schedule-form") {
    event.preventDefault();
    saveScheduleForm();
  }
}

function resolveSession() {
  const tg = getTg();
  setupTelegramChrome();
  if (isTelegramRuntime(tg)) {
    const user = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (!user || !user.id) {
      state.unknownUser = { id: "не определён", first_name: "Пользователь Telegram" };
      return;
    }
    state.telegramId = Number(user.id);
    const profile = ROLE_BY_TELEGRAM_ID[state.telegramId] || ROLE_BY_TELEGRAM_ID[String(user.id)];
    if (!profile) {
      state.unknownUser = user;
      return;
    }
    state.userName = profile.name || [user.first_name, user.last_name].filter(Boolean).join(" ");
    state.role = profile.role;
    if (DEMO_MODE) {
      const saved = localStorage.getItem(DEMO_ROLE_KEY);
      if (saved === "client" || saved === "foreman") state.role = saved;
    }
    return;
  }
  if (!DEMO_MODE) return;
  const saved = localStorage.getItem(DEMO_ROLE_KEY);
  if (saved === "client" || saved === "foreman") {
    state.role = saved;
    state.userName = saved === "foreman" ? "Алексей Кузнецов" : "Мария Орлова";
  }
}

function boot() {
  state.data = loadState();
  resolveSession();
  if (state.role) {
    state.userName = state.userName || (state.role === "foreman" ? "Алексей Кузнецов" : "Мария Орлова");
    state.tab = state.role === "foreman" ? "objects" : "home";
    const objects = visibleObjects();
    state.selectedObjectId = objects[0] ? objects[0].id : null;
  }
  const root = document.getElementById("app");
  root.addEventListener("click", onAppClick);
  root.addEventListener("input", onAppInput);
  root.addEventListener("change", onAppInput);
  root.addEventListener("submit", onAppSubmit);
  render();
}

document.addEventListener("DOMContentLoaded", boot);
