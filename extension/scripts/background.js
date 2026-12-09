// SATU USU Plus — MV3 Service Worker backed by Rust/WASM
import init, { diff_khs_json, detect_period_extensions_json } from "../pkg/satu_usu_plus.js";

const PORTAL_ORIGIN = "https://satu.usu.ac.id";
const CALENDAR_API = "https://konten.usu.ac.id/api/academic-calendar?lang=id&site=USU";
const CALENDAR_PAGE = "https://www.usu.ac.id/id/pendidikan/kalender-akademik";
const POPUP_URL = chrome.runtime.getURL("popup/popup.html");
const POPUP_SIZE = { width: 420, height: 660 };

let wasmReady = null;
function ensureWasm() {
  if (!wasmReady) wasmReady = init();
  return wasmReady;
}

function summarizeCourses(courseClasses) {
  const map = {};
  for (const c of courseClasses) {
    map[c.course_id] = {
      course_id: String(c.course_id),
      name: c.course_name || "",
      credits: Number(c.credits || 0),
      grade_code: c.grade_code || null,
      grade_index: c.grade_index != null ? Number(c.grade_index) : null,
      finalized: Boolean(c.finalization),
    };
  }
  return map;
}

async function processKhs(payload, portalUrl) {
  await ensureWasm();
  const data = payload?.data;
  if (!data || !Array.isArray(data.course_classes) || !data.semester_id) return;

  const sid = data.semester_id;
  const store = await chrome.storage.local.get(["semesters", "snapshots", "events", "notified", "privacyMode"]);
  const semesters = store.semesters || {};
  const snapshots = store.snapshots || {};
  const events = store.events || [];
  const notified = store.notified || {};

  const history = snapshots[sid] || [];
  const prevSnap = history.length ? history[history.length - 1] : null;
  const nextCourses = summarizeCourses(data.course_classes);

  const diffRaw = diff_khs_json(
    prevSnap ? JSON.stringify(prevSnap.courses) : "null",
    JSON.stringify(nextCourses),
    sid
  );
  const { courses: guardedCourses, events: detected } = JSON.parse(diffRaw);

  const now = new Date().toISOString();
  const freshEvents = detected.filter((e) => !notified[e.key]);
  for (const ev of freshEvents) {
    notified[ev.key] = now;
    events.push({ ...ev, semester_id: sid, semester_name: data.semester_name, at: now });
  }

  if (freshEvents.length) {
    const priv = store.privacyMode === true;
    const released = freshEvents.filter((e) => e.event_type === "grade_released");
    if (released.length) {
      const msg = released.map((e) => (priv ? e.name : `${e.name} (${e.grade_code})`)).join(", ");
      chrome.notifications.create({
        type: "basic",
        title: released.length === 1 ? "New grade released" : `${released.length} new grades released`,
        message: msg,
        priority: 2,
      });
    }
  }

  history.push({ at: now, gpa: data.gpa ?? null, cgpa: data.cgpa ?? null, courses: guardedCourses });
  while (history.length > 12) history.shift();
  while (events.length > 60) events.shift();

  snapshots[sid] = history;
  semesters[sid] = { name: data.semester_name, at: now, data };

  const update = { semesters, snapshots, events, notified, khsData: payload };
  if (portalUrl) update.portalUrl = portalUrl;
  await chrome.storage.local.set(update);
}

async function fetchOfficialCalendar() {
  try {
    const res = await fetch(CALENDAR_API, { headers: { Accept: "application/json" } });
    if (res.ok && /json/i.test(res.headers.get("content-type") || "")) {
      const json = await res.json();
      const list = Array.isArray(json.post) ? json.post : [json.post];
      const cal = list.find((c) => c?.content?.is_active) || list[0];
      if (cal?.content?.section_events) {
        await chrome.storage.local.set({
          officialCalendar: { at: Date.now(), title: cal.title, data: cal.content },
        });
        return true;
      }
    }
  } catch (_) {}

  try {
    const res = await fetch(CALENDAR_PAGE);
    if (!res.ok) return false;
    const html = await res.text();
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) return false;
    const queries = JSON.parse(m[1])?.props?.pageProps?.dehydratedState?.queries || [];
    const list = queries.flatMap((q) => (Array.isArray(q?.state?.data) ? q.state.data : []));
    const cal = list.find((c) => c?.content?.is_active) || list[0];
    if (cal?.content?.section_events) {
      await chrome.storage.local.set({
        officialCalendar: { at: Date.now(), title: cal.title, data: cal.content },
      });
      return true;
    }
  } catch (_) {}
  return false;
}

async function processPeriod(payload) {
  await ensureWasm();
  const d = payload?.data;
  if (!d || typeof d !== "object") return;
  const day = (v) => (typeof v === "string" && v.length >= 10 ? v.slice(0, 10) : null);
  const nextSnap = {
    semester_code: d.semester_code || "",
    windows: {
      registrasi: { start: day(d.payment_start), end: day(d.heregistration_end) },
      krs: { start: day(d.student_krs_start), end: day(d.student_krs_end) },
      prs: { start: day(d.krs_revision_start), end: day(d.krs_revision_end) },
      kuliah: { start: day(d.semester_start), end: day(d.semester_end) },
      uts: { start: day(d.mid_test_start), end: day(d.mid_test_end) },
      uas: { start: day(d.final_test_start), end: day(d.final_test_end) },
      grading: { start: day(d.grading_start), end: day(d.grading_end) },
    },
  };
  const { periodSnap, periodExtensions } = await chrome.storage.local.get(["periodSnap", "periodExtensions"]);
  const exts = JSON.parse(
    detect_period_extensions_json(periodSnap ? JSON.stringify(periodSnap) : "null", JSON.stringify(nextSnap))
  );
  const merged = { ...(periodExtensions || {}) };
  for (const e of exts) merged[`${e.semester_code}|${e.key}`] = e;
  await chrome.storage.local.set({ period: payload, periodSnap: nextSnap, periodExtensions: merged });
}

chrome.runtime.onInstalled.addListener(() => fetchOfficialCalendar());
chrome.runtime.onStartup.addListener(() => fetchOfficialCalendar());

let queue = Promise.resolve();
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!msg) return;
  if (msg.type === "SATU_PLUS_REFRESH_CALENDAR") {
    fetchOfficialCalendar();
    return;
  }
  if (!sender || sender.origin !== PORTAL_ORIGIN || !sender.tab) return;

  if (msg.type === "SATU_PLUS_KHS") {
    queue = queue.then(() => processKhs(msg.payload, sender.tab.url || null));
  } else if (msg.type === "SATU_PLUS_PERIOD") {
    queue = queue.then(() => processPeriod(msg.payload));
  } else if (msg.type === "SATU_PLUS_SCHEDULE" && Array.isArray(msg.payload?.data)) {
    queue = queue.then(() => chrome.storage.local.set({ weeklySchedule: msg.payload.data }));
  } else if (msg.type === "SATU_PLUS_REFRESH_KHS" && sender.tab.id != null) {
    const id = msg.semesterId;
    const q = typeof id === "string" && /^[0-9a-f]{24}$/i.test(id) ? `?semester_id=${id}` : "";
    chrome.tabs.update(sender.tab.id, { url: `${PORTAL_ORIGIN}/mahasiswa/khs${q}` });
  }
});

chrome.action.onClicked.addListener(async () => {
  const [existing] = await chrome.runtime.getContexts({ contextTypes: ["TAB"], documentUrls: [POPUP_URL] });
  if (existing) chrome.windows.update(existing.windowId, { focused: true });
  else chrome.windows.create({ url: POPUP_URL, type: "popup", ...POPUP_SIZE });
});
