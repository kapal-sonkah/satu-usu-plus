import init, { version, simulate_gpa_json, generate_ics } from "../pkg/satu_usu_plus.js";

const GRADES = [
  { code: "A", pts: 4.0 },
  { code: "B+", pts: 3.5 },
  { code: "B", pts: 3.0 },
  { code: "C+", pts: 2.5 },
  { code: "C", pts: 2.0 },
  { code: "D", pts: 1.0 },
  { code: "E", pts: 0.0 },
];

const I18N = {
  en: {
    credits: "Credits",
    batch_title: "Batch Fill All Courses",
    batch_desc: 'Detects all pending "Isi Survei" links across your courses, opens each form, and auto-fills all radio groups & empty feedback.',
    mode_rand34: "Random 3–4 (Recommended)",
    mode_uni4: "Uniform 4 (All Agree)",
    mode_uni3: "Uniform 3",
    btn_batch_all: "Fill All Pending Courses",
    single_title: "Current Page Quick Fill",
    btn_rand34: "Random 3–4",
    btn_reset: "Reset",
    total_sks: "Total SKS",
    sim_title: "Interactive Simulator",
    sim_rust: "Computed in Rust",
    cal_title: "Academic Schedule",
    btn_export: "Export .ics",
    lang_title: "Language",
    about_title: "About & Credits",
    about_desc: "Open-source Rust/WASM academic companion for USU students.",
    credit_org: "Maintained by Kapal Sonkah",
    credit_license: "Independent, non-profit open-source project under MIT License.",
    repo_title: "Public Repository",
    privacy_title: "Privacy & Data",
    privacy_desc: "All KHS, schedule, and preference data stays locally in your browser (chrome.storage.local). Zero telemetry, zero external servers.",
    btn_clear: "Clear Local Cache",
    nav_grades: "Grades",
    nav_survey: "Survey",
    nav_sim: "Simulate",
    nav_cal: "Calendar",
    pending_badge: (n) => `${n} pending`,
    courses_count: (n) => `${n} courses`,
    status_batch_ok: (n) => `Opened & queued autofill for ${n} pending course surveys.`,
    status_single_ok: (n, val) => (val ? `Filled ${n} questions with score ${val}.` : `Filled ${n} questions cleanly.`),
    status_reset_ok: "Form reset triggered.",
    status_open_satu: "Open a SATU USU KHS or survey page first.",
    survey_required: "Survey",
  },
  id: {
    credits: "SKS",
    batch_title: "Isi Semua Survei Matkul",
    batch_desc: 'Mendeteksi semua link "Isi Survei" yang belum diisi, membuka tiap form, lalu otomatis mengisi radio button & saran kosong.',
    mode_rand34: "Acak 3–4 (Disarankan)",
    mode_uni4: "Sama Semua: 4 (Setuju)",
    mode_uni3: "Sama Semua: 3",
    btn_batch_all: "Isi Semua Matkul Sekaligus",
    single_title: "Isi Cepat Halaman Aktif",
    btn_rand34: "Acak 3–4",
    btn_reset: "Reset",
    total_sks: "Total SKS",
    sim_title: "Simulasi Nilai Interaktif",
    sim_rust: "Dihitung di Rust",
    cal_title: "Kalender Akademik",
    btn_export: "Ekspor .ics",
    lang_title: "Bahasa",
    about_title: "Tentang & Kredit",
    about_desc: "Pendamping akademik open-source berbasis Rust/WASM untuk mahasiswa USU.",
    credit_org: "Dikelola oleh Kapal Sonkah",
    credit_license: "Proyek open-source independen & non-profit berlisensi MIT.",
    repo_title: "Repositori Publik",
    privacy_title: "Privasi & Data",
    privacy_desc: "Semua data KHS, jadwal, dan preferensi tersimpan lokal di browser (chrome.storage.local). Tanpa telemetri dan tanpa server luar.",
    btn_clear: "Hapus Cache Lokal",
    nav_grades: "Nilai",
    nav_survey: "Survei",
    nav_sim: "Simulasi",
    nav_cal: "Kalender",
    pending_badge: (n) => `${n} belum diisi`,
    courses_count: (n) => `${n} matkul`,
    status_batch_ok: (n) => `Berhasil membuka & menyiapkan autofill untuk ${n} survei matkul.`,
    status_single_ok: (n, val) => (val ? `Berhasil mengisi ${n} pertanyaan dengan nilai ${val}.` : `Berhasil mengisi ${n} pertanyaan.`),
    status_reset_ok: "Form berhasil di-reset.",
    status_open_satu: "Buka halaman KHS atau survei SATU USU dulu.",
    survey_required: "Isi Survei",
  },
};

let state = {
  privacy: false,
  lang: "en",
  courses: [],
  simCourses: [],
  gpa: null,
  cgpa: null,
  semesterName: "Current Semester",
  calendar: [],
};

async function boot() {
  await init();
  const ver = version();
  const badge = document.getElementById("wasm-badge");
  if (badge) badge.textContent = `Rust/WASM v${ver} • Local-first`;
  const settingsVer = document.getElementById("settings-version");
  if (settingsVer) settingsVer.textContent = `v${ver}`;

  setupNav();
  setupSettings();
  setupCensor();
  setupSurvey();
  setupCalendarExport();
  await loadStorage();
}

function applyLanguage(lang) {
  state.lang = lang === "id" ? "id" : "en";
  const dict = I18N[state.lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof dict[key] === "string") el.textContent = dict[key];
  });
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
  });
  renderKhs();
  updatePendingBadge();
}

function setupNav() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      document.getElementById("settings-btn")?.classList.remove("active");
      document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${target}`));
    });
  });
}

function setupSettings() {
  const btn = document.getElementById("settings-btn");
  if (btn) {
    btn.addEventListener("click", () => {
      const panel = document.getElementById("panel-settings");
      const opening = !panel.classList.contains("active");
      if (opening) {
        document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p === panel));
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
        document.querySelector('.nav-item[data-tab="khs"]')?.click();
      }
    });
  }

  document.querySelectorAll("[data-lang]").forEach((b) => {
    b.addEventListener("click", () => {
      applyLanguage(b.dataset.lang);
      chrome.storage.local.set({ lang: state.lang });
    });
  });

  document.getElementById("clear-data-btn")?.addEventListener("click", () => {
    if (chrome.storage.local.clear) chrome.storage.local.clear();
    location.reload();
  });
}

function syncCensorUI() {
  document.getElementById("app").classList.toggle("privacy-blur", state.privacy);
  const btn = document.getElementById("censor-btn");
  btn?.classList.toggle("active", state.privacy);
  const openIcon = document.getElementById("icon-eye-open");
  const closedIcon = document.getElementById("icon-eye-closed");
  if (openIcon && closedIcon) {
    openIcon.style.display = state.privacy ? "none" : "block";
    closedIcon.style.display = state.privacy ? "block" : "none";
  }
}

function setupCensor() {
  document.getElementById("censor-btn")?.addEventListener("click", () => {
    state.privacy = !state.privacy;
    syncCensorUI();
    chrome.storage.local.set({ privacyMode: state.privacy });
  });
}

function showSurveyStatus(text) {
  const el = document.getElementById("survey-status");
  el.textContent = text;
  el.style.display = "block";
}

function sendSurveyAction(payload, isBatch = false) {
  const dict = I18N[state.lang];
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab) return showSurveyStatus(dict.status_open_satu);
    chrome.tabs.sendMessage(tab.id, payload, (res) => {
      if (chrome.runtime.lastError || !res?.ok) {
        return showSurveyStatus(dict.status_open_satu);
      }
      if (isBatch) showSurveyStatus(dict.status_batch_ok(res.count ?? 0));
      else if (payload.action === "reset") showSurveyStatus(dict.status_reset_ok);
      else showSurveyStatus(dict.status_single_ok(res.count ?? 0, payload.value));
    });
  });
}

function setupSurvey() {
  document.getElementById("survey-batch-all")?.addEventListener("click", () => {
    const modeVal = document.getElementById("batch-mode")?.value || "rand34";
    const config =
      modeVal === "uni4"
        ? { mode: "uniform", value: 4 }
        : modeVal === "uni3"
        ? { mode: "uniform", value: 3 }
        : { mode: "random", min: 3, max: 4 };
    sendSurveyAction({ action: "batch_all", config }, true);
  });

  const uniformBtns = document.querySelectorAll("[data-survey-uniform]");
  uniformBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      uniformBtns.forEach((b) => {
        b.classList.toggle("btn-primary", b === btn);
        b.classList.toggle("btn-tonal", b !== btn);
      });
      sendSurveyAction({ action: "uniform", value: Number(btn.dataset.surveyUniform) });
    });
  });
  document.getElementById("survey-rand-34")?.addEventListener("click", () => {
    sendSurveyAction({ action: "random", min: 3, max: 4 });
  });
  document.getElementById("survey-reset")?.addEventListener("click", () => {
    sendSurveyAction({ action: "reset" });
  });
}

function setupCalendarExport() {
  document.getElementById("export-ics-btn")?.addEventListener("click", () => {
    const tuples = state.calendar.map((ev) => [ev.title, ev.start, ev.end]);
    const ics = generate_ics(JSON.stringify(tuples));
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "satu-usu-calendar.ics";
    a.click();
    URL.revokeObjectURL(url);
  });
}

async function loadStorage() {
  const store = await chrome.storage.local.get(["khsData", "privacyMode", "lang", "previewCalendar"]);
  state.privacy = Boolean(store.privacyMode);
  syncCensorUI();

  const khs = store.khsData?.data;
  if (khs && Array.isArray(khs.course_classes)) {
    state.semesterName = khs.semester_name || "Current Semester";
    state.gpa = khs.gpa ?? null;
    state.cgpa = khs.cgpa ?? null;
    state.courses = khs.course_classes;
    state.simCourses = khs.course_classes.map((c) => ({
      name: c.course_name,
      credits: Number(c.credits || 0),
      grade_index: c.grade_index != null ? Number(c.grade_index) : 4.0,
    }));
  }

  state.calendar = store.previewCalendar || [
    { title: "Course Registration (KRS)", start: "2026-08-10", end: "2026-08-21" },
    { title: "Midterm Exams (UTS)", start: "2026-10-12", end: "2026-10-23" },
    { title: "Final Exams (UAS)", start: "2026-12-07", end: "2026-12-18" },
    { title: "Final Grading Window", start: "2026-12-19", end: "2026-12-30" },
  ];

  applyLanguage(store.lang || "en");
  renderSim();
  renderCalendar();
}

function updatePendingBadge() {
  const pending = state.courses.filter((c) => !c.grade_code || c.survey_pending).length;
  const el = document.getElementById("pending-survey-badge");
  if (el) el.textContent = I18N[state.lang].pending_badge(pending);
}

function renderKhs() {
  const dict = I18N[state.lang];
  document.getElementById("semester-label").textContent = state.semesterName;
  document.getElementById("course-count").textContent = dict.courses_count(state.courses.length);
  const totalSks = state.courses.reduce((acc, c) => acc + Number(c.credits || 0), 0);
  document.getElementById("metric-ips").textContent = state.gpa != null ? Number(state.gpa).toFixed(2) : "—";
  document.getElementById("metric-ipk").textContent = state.cgpa != null ? Number(state.cgpa).toFixed(2) : "—";
  document.getElementById("metric-sks").textContent = totalSks || "—";

  const list = document.getElementById("khs-list");
  list.innerHTML = "";
  if (!state.courses.length) {
    list.innerHTML = `<div class="course-meta">${dict.status_open_satu}</div>`;
    return;
  }
  for (const c of state.courses) {
    const row = document.createElement("div");
    row.className = "course-row";
    const grade = c.grade_code
      ? `<span class="grade-pill sensitive">${c.grade_code}</span>`
      : `<span class="grade-pill pending">${c.survey_pending ? dict.survey_required : "Pending"}</span>`;
    row.innerHTML = `
      <div>
        <div class="course-name">${c.course_name}</div>
        <div class="course-meta">${c.credits} SKS</div>
      </div>
      ${grade}
    `;
    list.appendChild(row);
  }
}

function recalcSim() {
  const res = JSON.parse(simulate_gpa_json(JSON.stringify(state.simCourses), state.cgpa ?? 3.72, 84));
  document.getElementById("sim-ips").textContent = res.ips.toFixed(2);
  document.getElementById("sim-ipk").textContent = res.new_cgpa != null ? res.new_cgpa.toFixed(2) : "—";
  document.getElementById("sim-sks").textContent = res.total_credits;
}

function renderSim() {
  const list = document.getElementById("sim-list");
  list.innerHTML = "";
  state.simCourses.forEach((c, idx) => {
    const row = document.createElement("div");
    row.className = "course-row";
    const options = GRADES.map(
      (g) => `<option value="${g.pts}" ${Math.abs(g.pts - c.grade_index) < 0.01 ? "selected" : ""}>${g.code}</option>`
    ).join("");
    row.innerHTML = `
      <div>
        <div class="course-name">${c.name}</div>
        <div class="course-meta">${c.credits} SKS</div>
      </div>
      <select class="grade-select" data-sim-idx="${idx}">${options}</select>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll(".grade-select").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      const i = Number(e.target.dataset.simIdx);
      state.simCourses[i].grade_index = Number(e.target.value);
      recalcSim();
    });
  });

  recalcSim();
}

function renderCalendar() {
  const list = document.getElementById("calendar-list");
  list.innerHTML = "";
  for (const ev of state.calendar) {
    const row = document.createElement("div");
    row.className = "course-row";
    row.innerHTML = `
      <div>
        <div class="course-name">${ev.title}</div>
        <div class="course-meta">${ev.start} → ${ev.end}</div>
      </div>
    `;
    list.appendChild(row);
  }
}

boot();
