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

const CAL_CATEGORIES = [
  { key: "libur", color: "#ef4444", en: "Holidays & Leave", id: "Libur & Cuti", mdn: "Libur & Cuti", defaultOn: true },
  { key: "kuliah", color: "#22c55e", en: "Lectures & Exams", id: "Perkuliahan & Ujian", mdn: "Kuliah & Ujian", defaultOn: true },
  { key: "registrasi", color: "#60a5fa", en: "Registration & KRS", id: "Registrasi & KRS", mdn: "Registrasi & KRS", defaultOn: false },
  { key: "wisuda", color: "#c084fc", en: "Dies Natalis & Graduation", id: "Dies Natalis & Wisuda", mdn: "Dies Natalis & Wisuda", defaultOn: false },
  { key: "antara", color: "#f59e0b", en: "Short Semester", id: "Semester Antara", mdn: "Semester Antara", defaultOn: false },
  { key: "mbkm", color: "#2dd4bf", en: "MBKM", id: "MBKM", mdn: "MBKM", defaultOn: false },
];

const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  id: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  mdn: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
};

const SHORT_MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  id: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  mdn: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
};

const WEEKDAYS = {
  en: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
  id: ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"],
  mdn: ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"],
};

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
    btn_refresh_cal: "Refresh Calendar",
    btn_export: "Export .ics",
    cal_filters: "Categories",
    cal_upcoming: "Upcoming Agenda",
    ongoing_kicker: "ONGOING NOW",
    ongoing_tag: "ongoing",
    today_tag: "TODAY",
    ends_left: (d, n) => `ends ${d} · <strong>${n} days left</strong>`,
    past_label: (n) => `Past events (${n})`,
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
    nav_profile: "Profile",
    profile_title: "Student Profile",
    profile_classes: "Courses, Lecturers & Rooms",
    sched_title: "Class Schedule",
    sched_empty: "No classes scheduled for this day.",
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
    btn_refresh_cal: "Muat Ulang Data",
    btn_export: "Ekspor .ics",
    cal_filters: "Kategori",
    cal_upcoming: "Agenda Berikutnya",
    ongoing_kicker: "SEDANG BERLANGSUNG",
    ongoing_tag: "berlangsung",
    today_tag: "HARI INI",
    ends_left: (d, n) => `berakhir ${d} · <strong>${n} hari lagi</strong>`,
    past_label: (n) => `Sudah lewat (${n})`,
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
    nav_profile: "Profil",
    profile_title: "Profil Mahasiswa",
    profile_classes: "Mata Kuliah, Dosen & Ruang",
    sched_title: "Jadwal Kuliah",
    sched_empty: "Tidak ada jadwal kuliah di hari ini.",
    pending_badge: (n) => `${n} belum diisi`,
    courses_count: (n) => `${n} matkul`,
    status_batch_ok: (n) => `Berhasil membuka & menyiapkan autofill untuk ${n} survei matkul.`,
    status_single_ok: (n, val) => (val ? `Berhasil mengisi ${n} pertanyaan dengan nilai ${val}.` : `Berhasil mengisi ${n} pertanyaan.`),
    status_reset_ok: "Form berhasil di-reset.",
    status_open_satu: "Buka halaman KHS atau survei SATU USU dulu.",
    survey_required: "Isi Survei",
  },
  mdn: {
    credits: "SKS",
    batch_title: "Isi Semua Survei Matkul",
    batch_desc: 'Cari semua link "Isi Survei" yang belum diisi, buka tiap form, terus otomatis isi radio button sama saran kosong.',
    mode_rand34: "Acak 3–4 (Paling Pas)",
    mode_uni4: "Sama Semua: 4 (Setuju Kali)",
    mode_uni3: "Sama Semua: 3",
    btn_batch_all: "Isi Semua Matkul Sekalian",
    single_title: "Isi Cepat Halaman Ini",
    btn_rand34: "Acak 3–4",
    btn_reset: "Ulang",
    total_sks: "Total SKS",
    sim_title: "Coba-coba Nilai",
    sim_rust: "Dihitung pake Rust",
    btn_refresh_cal: "Tarik Ulang Data",
    btn_export: "Ekspor .ics",
    cal_filters: "Kategori",
    cal_upcoming: "Agenda Kedepannya",
    ongoing_kicker: "LAGI JALAN",
    ongoing_tag: "lagi jalan",
    today_tag: "HARI INI",
    ends_left: (d, n) => `habis ${d} · <strong>${n} hari lagi</strong>`,
    past_label: (n) => `Udah lewat (${n})`,
    lang_title: "Bahasa",
    about_title: "Tentang & Kredit",
    about_desc: "Teman kuliah open-source pake Rust/WASM buat anak USU.",
    credit_org: "Dibuat sama Kapal Sonkah",
    credit_license: "Proyek open-source independen & non-profit, lisensi MIT.",
    repo_title: "Repo Publik",
    privacy_title: "Privasi & Data",
    privacy_desc: "Semua data KHS sama jadwal disimpan lokal di browser kau (chrome.storage.local). Gak ada kirim-kirim ke server luar.",
    btn_clear: "Bersihkan Cache Lokal",
    nav_grades: "Nilai",
    nav_survey: "Survei",
    nav_sim: "Simulasi",
    nav_cal: "Kalender",
    nav_profile: "Profil",
    profile_title: "Profil Mahasiswa",
    profile_classes: "Matkul, Dosen & Ruangan",
    sched_title: "Jadwal Kuliah",
    sched_empty: "Kosong, gak ada kuliah hari ini.",
    pending_badge: (n) => `${n} belum diisi`,
    courses_count: (n) => `${n} matkul`,
    status_batch_ok: (n) => `Aman, udah dibuka & disiapin autofill buat ${n} survei matkul.`,
    status_single_ok: (n, val) => (val ? `Aman, ${n} pertanyaan udah diisi nilai ${val}.` : `Aman, ${n} pertanyaan udah terisi.`),
    status_reset_ok: "Form udah diulang.",
    status_open_satu: "Buka dulu halaman KHS atau survei SATU USU ya.",
    survey_required: "Isi Survei",
  },
};

const nowDate = new Date();
let state = {
  privacy: false,
  lang: "en",
  courses: [],
  simCourses: [],
  gpa: null,
  cgpa: null,
  studentName: "",
  nim: "",
  major: "",
  semesterName: "Current Semester",
  calTitle: "Kalender Akademik USU",
  calAy: "",
  calUpdatedAt: null,
  calendar: [],
  calYear: nowDate.getFullYear(),
  calMonth: nowDate.getMonth(),
  selectedDay: null,
  enabledCats: new Set(CAL_CATEGORIES.filter((c) => c.defaultOn).map((c) => c.key)),
  weeklySchedule: [],
  schedDayIdx: (nowDate.getDay() + 6) % 7,
};

function classifyEvent(title, rawCat) {
  if (rawCat && CAL_CATEGORIES.some((c) => c.key === rawCat)) return rawCat;
  const t = String(title || "").toLowerCase();
  if (/libur|cuti|natal|tahun baru|idul|imlek|nyepi|waisak|isra|buruh|pancasila|jum.?at agung|kenaikan/.test(t)) return "libur";
  if (/krs|registrasi|ukt|pembayaran|daftar ulang/.test(t)) return "registrasi";
  if (/wisuda|dies natalis/.test(t)) return "wisuda";
  if (/semester antara/.test(t)) return "antara";
  if (/mbkm/.test(t)) return "mbkm";
  return "kuliah";
}

function parseOfficialEvents(calData) {
  const sections = calData?.section_events;
  if (!Array.isArray(sections)) return [];
  const out = [];
  for (const item of sections) {
    if (Array.isArray(item.events)) {
      for (const ev of item.events) {
        const start = String(ev.start_date || ev.start || "").slice(0, 10);
        const end = String(ev.end_date || ev.end || start).slice(0, 10);
        if (start.length === 10) {
          out.push({ title: ev.title || ev.name || "Event", start, end, category: classifyEvent(ev.title || ev.name, ev.category) });
        }
      }
    } else {
      const start = String(item.start_date || item.start || "").slice(0, 10);
      const end = String(item.end_date || item.end || start).slice(0, 10);
      if (start.length === 10) {
        out.push({ title: item.title || item.name || "Event", start, end, category: classifyEvent(item.title || item.name, item.category) });
      }
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

function fmtShortDate(iso) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${SHORT_MONTHS[state.lang][m - 1]}`;
}

function fmtRange(start, end) {
  if (start === end) return fmtShortDate(start);
  const [, sm, sd] = start.split("-").map(Number);
  const [, em, ed] = end.split("-").map(Number);
  if (sm === em) return `${sd}–${ed} ${SHORT_MONTHS[state.lang][sm - 1]}`;
  return `${sd} ${SHORT_MONTHS[state.lang][sm - 1]}–${ed} ${SHORT_MONTHS[state.lang][em - 1]}`;
}

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function catColor(key) {
  return CAL_CATEGORIES.find((c) => c.key === key)?.color || "#22c55e";
}

async function boot() {
  await init();
  const ver = version();
  const badge = document.getElementById("wasm-badge");
  if (badge) badge.textContent = `Rust/WASM v${ver} • Local-first`;
  const settingsVer = document.getElementById("settings-version");
  if (settingsVer) settingsVer.textContent = `v${ver}`;

  setupNav();
  setupSettings();
  setupRefreshData();
  setupCensor();
  setupSurvey();
  setupCalendarControls();
  await loadStorage();
}

function applyLanguage(lang) {
  state.lang = I18N[lang] ? lang : "en";
  const dict = I18N[state.lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof dict[key] === "string") el.textContent = dict[key];
  });
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
  });
  renderKhs();
  renderProfile();
  updatePendingBadge();
  renderCalendar();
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

function setupRefreshData() {
  const btn = document.getElementById("refresh-data-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    btn.classList.add("active");
    chrome.runtime.sendMessage({ type: "SATU_PLUS_REFRESH_CALENDAR" }, () => {
      void chrome.runtime.lastError;
    });
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs && tabs[0];
      if (tab && tab.url && tab.url.includes("satu.usu.ac.id") && chrome.tabs.reload) {
        chrome.tabs.reload(tab.id);
      }
      setTimeout(() => {
        loadStorage();
        btn.classList.remove("active");
      }, 600);
    });
  });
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

function getFeedbackText() {
  const val = document.getElementById("survey-feedback-input")?.value?.trim();
  return val || "-";
}

function setupSurvey() {
  const fbInput = document.getElementById("survey-feedback-input");
  fbInput?.addEventListener("input", () => {
    chrome.storage.local.set({ surveyFeedback: fbInput.value });
  });

  document.getElementById("survey-batch-all")?.addEventListener("click", () => {
    const modeVal = document.getElementById("batch-mode")?.value || "rand34";
    const feedback = getFeedbackText();
    const config =
      modeVal === "uni4"
        ? { mode: "uniform", value: 4, feedback }
        : modeVal === "uni3"
        ? { mode: "uniform", value: 3, feedback }
        : { mode: "random", min: 3, max: 4, feedback };
    sendSurveyAction({ action: "batch_all", config }, true);
  });

  const uniformBtns = document.querySelectorAll("[data-survey-uniform]");
  uniformBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      uniformBtns.forEach((b) => {
        b.classList.toggle("btn-primary", b === btn);
        b.classList.toggle("btn-tonal", b !== btn);
      });
      sendSurveyAction({ action: "uniform", value: Number(btn.dataset.surveyUniform), feedback: getFeedbackText() });
    });
  });
  document.getElementById("survey-rand-34")?.addEventListener("click", () => {
    sendSurveyAction({ action: "random", min: 3, max: 4, feedback: getFeedbackText() });
  });
  document.getElementById("survey-reset")?.addEventListener("click", () => {
    sendSurveyAction({ action: "reset" });
  });
}

function setupCalendarControls() {
  document.getElementById("cal-prev-month")?.addEventListener("click", () => {
    state.calMonth--;
    if (state.calMonth < 0) {
      state.calMonth = 11;
      state.calYear--;
    }
    state.selectedDay = null;
    renderCalendar();
  });

  document.getElementById("cal-next-month")?.addEventListener("click", () => {
    state.calMonth++;
    if (state.calMonth > 11) {
      state.calMonth = 0;
      state.calYear++;
    }
    state.selectedDay = null;
    renderCalendar();
  });

  document.getElementById("refresh-cal-btn")?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "SATU_PLUS_REFRESH_CALENDAR" }, () => {
      setTimeout(loadStorage, 500);
    });
  });

  document.getElementById("export-ics-btn")?.addEventListener("click", () => {
    const visible = state.calendar.filter((ev) => state.enabledCats.has(ev.category));
    const tuples = visible.map((ev) => [ev.title, ev.start, ev.end]);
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
  const store = await chrome.storage.local.get(["khsData", "privacyMode", "lang", "officialCalendar", "weeklySchedule"]);
  state.privacy = Boolean(store.privacyMode);
  syncCensorUI();
  if (Array.isArray(store.weeklySchedule)) state.weeklySchedule = store.weeklySchedule;

  const khs = store.khsData?.data;
  if (khs && Array.isArray(khs.course_classes)) {
    state.semesterName = khs.semester_name || "Current Semester";
    state.studentName = khs.student_name || khs.name || "Mahasiswa USU";
    state.nim = khs.nim || "";
    state.major = khs.major || khs.study_program || "";
    state.gpa = khs.gpa ?? null;
    state.cgpa = khs.cgpa ?? null;
    state.courses = khs.course_classes;
    state.simCourses = khs.course_classes.map((c) => ({
      name: c.course_name,
      credits: Number(c.credits || 0),
      grade_index: c.grade_index != null ? Number(c.grade_index) : 4.0,
    }));
  }

  if (store.officialCalendar?.data) {
    state.calTitle = store.officialCalendar.title || "Kalender Akademik USU";
    state.calAy = store.officialCalendar.academic_year || store.officialCalendar.data.academic_year || "";
    state.calUpdatedAt = store.officialCalendar.at || Date.now();
    state.calendar = parseOfficialEvents(store.officialCalendar.data);
  }

  applyLanguage(store.lang || "en");
  renderSim();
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

function renderSchedule() {
  const daysEl = document.getElementById("sched-days");
  const listEl = document.getElementById("sched-list");
  if (!daysEl || !listEl) return;

  const dayNamesId = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const dayNamesEn = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const labels = WEEKDAYS[state.lang];

  const byDay = Array.from({ length: 7 }, () => []);
  for (const entry of state.weeklySchedule) {
    const raw = String(entry.day || "").toLowerCase();
    let idx = dayNamesId.findIndex((d) => d.toLowerCase() === raw);
    if (idx < 0) idx = dayNamesEn.findIndex((d) => d.toLowerCase() === raw);
    if (idx >= 0 && Array.isArray(entry.data)) byDay[idx].push(...entry.data);
  }

  daysEl.innerHTML = "";
  labels.forEach((lbl, idx) => {
    const btn = document.createElement("button");
    btn.className = `sched-day-btn${byDay[idx].length ? " has-class" : ""}${idx === state.schedDayIdx ? " active" : ""}`;
    btn.textContent = lbl;
    btn.addEventListener("click", () => {
      state.schedDayIdx = idx;
      renderSchedule();
    });
    daysEl.appendChild(btn);
  });

  const classes = byDay[state.schedDayIdx] || [];
  listEl.innerHTML = "";
  if (!classes.length) {
    listEl.innerHTML = `<div class="course-meta">${I18N[state.lang].sched_empty}</div>`;
    return;
  }

  for (const k of classes) {
    const start = k.time_start || k.start_time || "";
    const end = k.time_end || k.end_time || "";
    const timeStr = start && end ? `${start} – ${end}` : k.time || "—";
    const room = [k.room_name || k.room, k.building_location].filter(Boolean).join(" · ") || "—";
    const meta = [k.course_code, k.class_name ? `Kelas ${k.class_name}` : "", k.credits ? `${k.credits} SKS` : ""].filter(Boolean).join(" · ");

    const row = document.createElement("div");
    row.className = "course-row";
    row.style.flexDirection = "column";
    row.style.alignItems = "flex-start";
    row.style.gap = "3px";
    row.innerHTML = `
      <div class="course-meta" style="color: var(--md-primary-bright); font-weight: 600;">🕒 ${timeStr}</div>
      <div class="course-name">${k.course_name || k.name || "—"}</div>
      ${meta ? `<div class="course-meta">${meta}</div>` : ""}
      <div class="course-meta">🏫 ${room}</div>
    `;
    listEl.appendChild(row);
  }
}

function renderProfile() {
  renderSchedule();
  const nameEl = document.getElementById("profile-name");
  const nimEl = document.getElementById("profile-nim-major");
  const semEl = document.getElementById("profile-sem-meta");
  const list = document.getElementById("profile-classes-list");
  if (!nameEl || !list) return;

  nameEl.textContent = state.studentName || "Mahasiswa USU";
  nimEl.textContent = [state.nim, state.major].filter(Boolean).join(" · ") || "satu.usu.ac.id";
  const totalSks = state.courses.reduce((acc, c) => acc + Number(c.credits || 0), 0);
  semEl.textContent = `${state.semesterName} · ${totalSks} SKS`;

  list.innerHTML = "";
  if (!state.courses.length) {
    list.innerHTML = `<div class="course-meta">${I18N[state.lang].status_open_satu}</div>`;
    return;
  }

  for (const c of state.courses) {
    const isSkipLecturers = /kerja\s*praktek|magang|tugas\s*akhir/i.test(c.course_name || "");
    const lecturerList = isSkipLecturers
      ? []
      : Array.isArray(c.lecturers)
      ? c.lecturers
      : typeof (c.lecturer || c.dosen) === "string"
      ? (c.lecturer || c.dosen).split(/,\s*(?=(?:Dr\.|Prof\.|Ir\.|[A-Z]))/).map((s) => s.trim()).filter(Boolean)
      : [];
    const room = c.room || c.building_location || "—";
    const schedule = c.schedule || "—";
    const code = c.course_code ? `${c.course_code} · ` : "";
    const cls = c.class_name ? ` · Kelas ${c.class_name}` : "";
    const lecturersHtml = lecturerList
      .map((name) => `<div class="course-meta">👤 ${name}</div>`)
      .join("");

    const row = document.createElement("div");
    row.className = "course-row";
    row.style.flexDirection = "column";
    row.style.alignItems = "flex-start";
    row.style.gap = "4px";
    row.innerHTML = `
      <div class="course-name">${c.course_name}</div>
      <div class="course-meta">${code}${c.credits} SKS${cls}</div>
      <div class="course-meta">🕒 ${schedule} &middot; 🏫 ${room}</div>
      ${lecturersHtml}
    `;
    list.appendChild(row);
  }
}

function renderCalendar() {
  const dict = I18N[state.lang];
  const today = todayIso();
  const visible = state.calendar.filter((ev) => state.enabledCats.has(ev.category));

  // Header
  const ayTitle = document.getElementById("cal-ay-title");
  if (ayTitle) ayTitle.textContent = `${state.calTitle} ↗`;
  const ayMeta = document.getElementById("cal-ay-meta");
  if (ayMeta) ayMeta.textContent = state.calAy ? `T.A. ${state.calAy} · usu.ac.id` : "usu.ac.id/id/pendidikan/kalender-akademik";

  // Ongoing Hero Card
  const ongoingSlot = document.getElementById("cal-ongoing-slot");
  const active = visible.find((ev) => ev.start <= today && ev.end >= today);
  if (active) {
    const startMs = Date.parse(active.start);
    const endMs = Date.parse(active.end);
    const nowMs = Date.parse(today);
    const totalDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
    const elapsed = Math.max(1, Math.round((nowMs - startMs) / 86400000) + 1);
    const left = Math.max(0, Math.round((endMs - nowMs) / 86400000));
    const pct = Math.min(100, Math.round((elapsed / totalDays) * 100));
    ongoingSlot.innerHTML = `
      <div class="cal-hero">
        <div class="cal-hero-kicker">${dict.ongoing_kicker}</div>
        <div class="cal-hero-title">${active.title}</div>
        <div class="cal-progress-track"><div class="cal-progress-fill" style="width:${pct}%"></div></div>
        <div class="cal-hero-meta">${dict.ends_left(fmtShortDate(active.end), left)}</div>
      </div>
    `;
  } else {
    ongoingSlot.innerHTML = "";
  }

  // Month Grid
  document.getElementById("cal-month-label").textContent = `${MONTHS[state.lang][state.calMonth]} ${state.calYear}`;
  document.getElementById("cal-weekdays").innerHTML = WEEKDAYS[state.lang].map((w) => `<div>${w}</div>`).join("");

  const firstDay = new Date(state.calYear, state.calMonth, 1);
  const offset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
  const grid = document.getElementById("cal-grid");
  grid.innerHTML = "";

  for (let i = 0; i < offset; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-day empty";
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${state.calYear}-${String(state.calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dayEvents = visible.filter((ev) => ev.start <= iso && ev.end >= iso);
    const uniqueCats = [...new Set(dayEvents.map((e) => e.category))].slice(0, 3);
    const btn = document.createElement("button");
    btn.className = `cal-day${iso === today ? " today" : ""}${iso === state.selectedDay ? " selected" : ""}`;
    btn.innerHTML = `
      <span>${d}</span>
      <span class="cal-bars">${uniqueCats.map((c) => `<span class="cal-bar" style="background:${catColor(c)}"></span>`).join("")}</span>
    `;
    btn.addEventListener("click", () => {
      state.selectedDay = state.selectedDay === iso ? null : iso;
      renderCalendar();
    });
    grid.appendChild(btn);
  }

  // Day Detail Popover
  const detailEl = document.getElementById("cal-day-detail");
  if (state.selectedDay) {
    const dayEvs = visible.filter((ev) => ev.start <= state.selectedDay && ev.end >= state.selectedDay);
    detailEl.style.display = "block";
    const isToday = state.selectedDay === today;
    detailEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
        <strong>${fmtShortDate(state.selectedDay)}</strong>
        ${isToday ? `<span class="badge-count">${dict.today_tag}</span>` : ""}
      </div>
      ${
        dayEvs.length
          ? dayEvs
              .map(
                (ev) => `
          <div class="agenda-row">
            <div class="agenda-left">
              <span class="cal-dot" style="background:${catColor(ev.category)}"></span>
              <span>${ev.title}</span>
            </div>
            <div class="agenda-right">
              <span>${fmtRange(ev.start, ev.end)}</span>
              ${ev.start <= today && ev.end >= today ? `<span class="tag-live">${dict.ongoing_tag}</span>` : ""}
            </div>
          </div>`
              )
              .join("")
          : `<div class="course-meta">—</div>`
      }
    `;
  } else {
    detailEl.style.display = "none";
  }

  // Category Filters
  const filtersEl = document.getElementById("cal-filters");
  filtersEl.innerHTML = "";
  for (const cat of CAL_CATEGORIES) {
    const label = document.createElement("label");
    label.className = "cal-filter-row";
    label.innerHTML = `
      <span class="cal-filter-left">
        <span class="cal-dot" style="background:${cat.color}"></span>
        <span>${cat[state.lang]}</span>
      </span>
      <input type="checkbox" ${state.enabledCats.has(cat.key) ? "checked" : ""} />
    `;
    label.querySelector("input").addEventListener("change", (e) => {
      if (e.target.checked) state.enabledCats.add(cat.key);
      else state.enabledCats.delete(cat.key);
      renderCalendar();
    });
    filtersEl.appendChild(label);
  }

  // Upcoming & Past Agenda
  const upcoming = visible.filter((ev) => ev.end >= today);
  const past = visible.filter((ev) => ev.end < today);

  const list = document.getElementById("calendar-list");
  list.innerHTML = upcoming
    .map(
      (ev) => `
    <div class="agenda-row">
      <div class="agenda-left">
        <span class="cal-dot" style="background:${catColor(ev.category)}"></span>
        <span style="${ev.start <= today ? "font-weight:650;" : ""}">${ev.title}</span>
      </div>
      <div class="agenda-right">
        <span>${fmtRange(ev.start, ev.end)}</span>
        ${ev.start <= today ? `<span class="tag-live">${dict.ongoing_tag}</span>` : ""}
      </div>
    </div>`
    )
    .join("");

  const pastWrap = document.getElementById("cal-past-wrap");
  if (past.length) {
    pastWrap.style.display = "block";
    document.getElementById("cal-past-summary").textContent = dict.past_label(past.length);
    document.getElementById("cal-past-list").innerHTML = past
      .map(
        (ev) => `
      <div class="agenda-row" style="opacity:0.65;">
        <div class="agenda-left">
          <span class="cal-dot" style="background:${catColor(ev.category)}"></span>
          <span>${ev.title}</span>
        </div>
        <div class="agenda-right"><span>${fmtRange(ev.start, ev.end)}</span></div>
      </div>`
      )
      .join("");
  } else {
    pastWrap.style.display = "none";
  }
}

boot();
