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

let state = {
  privacy: false,
  courses: [],
  simCourses: [],
  gpa: null,
  cgpa: null,
  semesterName: "Current Semester",
  calendar: [],
};

async function boot() {
  await init();
  const badge = document.getElementById("wasm-badge");
  const ver = version();
  if (badge) badge.textContent = `Rust/WASM v${ver} • Local-first`;
  const settingsVer = document.getElementById("settings-version");
  if (settingsVer) settingsVer.textContent = `v${ver}`;

  setupNav();
  setupSettings();
  setupPrivacy();
  setupSurvey();
  setupCalendarExport();
  await loadStorage();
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
  if (!btn) return;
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

  document.getElementById("clear-data-btn")?.addEventListener("click", () => {
    if (chrome.storage.local.clear) chrome.storage.local.clear();
    location.reload();
  });
}

function setupPrivacy() {
  const btn = document.getElementById("privacy-btn");
  btn.addEventListener("click", () => {
    state.privacy = !state.privacy;
    document.getElementById("app").classList.toggle("privacy-blur", state.privacy);
    btn.classList.toggle("active", state.privacy);
    chrome.storage.local.set({ privacyMode: state.privacy });
  });
}

function showSurveyStatus(text) {
  const el = document.getElementById("survey-status");
  el.textContent = text;
  el.style.display = "block";
}

function sendSurveyAction(payload) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab) return showSurveyStatus("No active SATU tab detected.");
    chrome.tabs.sendMessage(tab.id, payload, (res) => {
      if (chrome.runtime.lastError || !res?.ok) {
        return showSurveyStatus("Open a SATU USU survey page first.");
      }
      showSurveyStatus(`Filled ${res.count ?? 0} questions cleanly.`);
    });
  });
}

function setupSurvey() {
  document.querySelectorAll("[data-survey-uniform]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sendSurveyAction({ action: "uniform", value: Number(btn.dataset.surveyUniform) });
    });
  });
  document.getElementById("survey-rand-34").addEventListener("click", () => {
    sendSurveyAction({ action: "random", min: 3, max: 4 });
  });
  document.getElementById("survey-reset").addEventListener("click", () => {
    sendSurveyAction({ action: "reset" });
  });
}

function setupCalendarExport() {
  document.getElementById("export-ics-btn").addEventListener("click", () => {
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
  const store = await chrome.storage.local.get(["khsData", "privacyMode", "previewCalendar"]);
  if (store.privacyMode) {
    state.privacy = true;
    document.getElementById("app").classList.add("privacy-blur");
    document.getElementById("privacy-btn").classList.add("active");
  }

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

  renderKhs();
  renderSim();
  renderCalendar();
}

function renderKhs() {
  document.getElementById("semester-label").textContent = state.semesterName;
  document.getElementById("course-count").textContent = `${state.courses.length} courses`;
  const totalSks = state.courses.reduce((acc, c) => acc + Number(c.credits || 0), 0);
  document.getElementById("metric-ips").textContent = state.gpa != null ? Number(state.gpa).toFixed(2) : "—";
  document.getElementById("metric-ipk").textContent = state.cgpa != null ? Number(state.cgpa).toFixed(2) : "—";
  document.getElementById("metric-sks").textContent = totalSks || "—";

  const list = document.getElementById("khs-list");
  list.innerHTML = "";
  if (!state.courses.length) {
    list.innerHTML = `<div class="course-meta">Open your KHS page on satu.usu.ac.id to sync grades locally.</div>`;
    return;
  }
  for (const c of state.courses) {
    const row = document.createElement("div");
    row.className = "course-row";
    const grade = c.grade_code
      ? `<span class="grade-pill sensitive">${c.grade_code}</span>`
      : `<span class="grade-pill pending">${c.finalization ? "Finalized" : "Pending"}</span>`;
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
