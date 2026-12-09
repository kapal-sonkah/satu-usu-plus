// SATU USU Plus — Isolated content script
// Bridges intercepted payloads to the service worker and handles single & batch survey autofill.
const VALID_TYPES = new Set([
  "SATU_PLUS_KHS",
  "SATU_PLUS_PERIOD",
  "SATU_PLUS_SCHEDULE",
  "SATU_PLUS_EXAMS",
]);

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  const msg = event.data;
  if (msg && VALID_TYPES.has(msg.type)) {
    chrome.runtime.sendMessage({ type: msg.type, payload: msg.payload }, () => {
      void chrome.runtime.lastError;
    });
  }
});

// Auto-refresh KHS after completing a lecturer evaluation survey
(function watchSurveyCompletion() {
  if (!/\/evaluasi-dosen-mengajar/.test(location.pathname)) return;
  let lastUrl = "";

  function check() {
    if (location.href === lastUrl) return;
    lastUrl = location.href;
    try {
      const path = location.pathname;
      const match = path.match(/\/evaluasi-dosen-mengajar\/([0-9a-f]{24})\/isi-survei/i);
      if (match) {
        sessionStorage.setItem("satu_plus_survey_sem", match[1]);
        return;
      }
      if (/\/evaluasi-dosen-mengajar\/?$/.test(path)) {
        const sem = sessionStorage.getItem("satu_plus_survey_sem");
        if (sem) {
          sessionStorage.removeItem("satu_plus_survey_sem");
          chrome.runtime.sendMessage({ type: "SATU_PLUS_REFRESH_KHS", semesterId: sem }, () => {
            void chrome.runtime.lastError;
          });
        }
      }
    } catch (_) {}
  }

  check();
  setInterval(check, 800);
  window.addEventListener("popstate", check);
})();

function clickRadio(el) {
  if (!el || el.checked) return;
  el.click();
}

function fillFeedback(text = "-") {
  const value = (text && String(text).trim()) || "-";
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  document.querySelectorAll("textarea").forEach((el) => {
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function clampIndex(choice, count) {
  return Math.max(0, Math.min(choice - 1, count - 1));
}

function fillUniform(choice) {
  let filled = 0;
  document.querySelectorAll(".ant-radio-group").forEach((group) => {
    const radios = group.querySelectorAll('input[type="radio"]');
    if (!radios.length) return;
    clickRadio(radios[clampIndex(choice, radios.length)]);
    filled++;
  });
  return filled;
}

function fillRandom(min, max) {
  let filled = 0;
  document.querySelectorAll(".ant-radio-group").forEach((group) => {
    const radios = group.querySelectorAll('input[type="radio"]');
    if (!radios.length) return;
    const pick = Math.floor(Math.random() * (max - min + 1)) + min;
    clickRadio(radios[clampIndex(pick, radios.length)]);
    filled++;
  });
  return filled;
}

// Collect all pending "Isi Survei" links on KHS or Survey list pages
function collectSurveyLinks() {
  const links = [];
  document.querySelectorAll('a[href*="/survei/"], a[href*="isi-survei"]').forEach((a) => {
    const href = a.href;
    if (href && !links.includes(href)) links.push(href);
  });
  return links;
}

// Auto-fill on load if a batch session is active in sessionStorage
(function resumeBatchIfActive() {
  if (!location.pathname.includes("/survei/")) return;
  const raw = sessionStorage.getItem("satu_plus_batch_cfg");
  if (!raw) return;
  try {
    const cfg = JSON.parse(raw);
    const tryFill = () => {
      const groups = document.querySelectorAll(".ant-radio-group");
      if (!groups.length) return false;
      if (cfg.mode === "random") fillRandom(cfg.min || 3, cfg.max || 4);
      else fillUniform(cfg.value || 4);
      fillFeedback(cfg.feedback);
      return true;
    };
    if (!tryFill()) {
      const obs = new MutationObserver(() => {
        if (tryFill()) obs.disconnect();
      });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => obs.disconnect(), 8000);
    }
  } catch (_) {}
})();

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg?.action === "url") return reply({ url: location.href });

  if (msg?.action === "batch_all") {
    const links = collectSurveyLinks();
    sessionStorage.setItem("satu_plus_batch_cfg", JSON.stringify(msg.config || { mode: "random", min: 3, max: 4 }));
    if (location.pathname.includes("/survei/")) {
      const count = msg.config?.mode === "random"
        ? fillRandom(msg.config.min || 3, msg.config.max || 4)
        : fillUniform(msg.config?.value || 4);
      fillFeedback(msg.config?.feedback);
      return reply({ ok: true, count, linksFound: links.length, filledCurrent: true });
    }
    if (links.length) {
      links.forEach((url) => window.open(url, "_blank"));
      return reply({ ok: true, count: links.length, linksFound: links.length, openedTabs: true });
    }
    return reply({ ok: false, reason: "no_links" });
  }

  if (!location.pathname.includes("/survei/")) return reply({ ok: false });

  let count = 0;
  if (msg.action === "uniform") {
    count = fillUniform(msg.value);
    fillFeedback(msg.feedback);
  } else if (msg.action === "random") {
    count = fillRandom(msg.min, msg.max);
    fillFeedback(msg.feedback);
  } else if (msg.action === "reset") {
    sessionStorage.removeItem("satu_plus_batch_cfg");
    setTimeout(() => location.reload());
  }
  reply({ ok: true, count });
  return true;
});
