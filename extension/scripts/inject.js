// SATU USU Plus — MAIN world network observer (fetch & XHR)
// Captures KHS, academic period, class schedule, and exam payloads locally.
(function () {
  function forwardIfKhs(data) {
    try {
      if (!/\/khs\b/.test(location.pathname)) return;
      if (data?.data && Array.isArray(data.data.course_classes)) {
        window.postMessage({ type: "SATU_PLUS_KHS", payload: data }, "*");
      }
    } catch (_) {}
  }

  function forwardIfPeriod(data) {
    try {
      const d = data?.data;
      if (d && typeof d.semester_code === "string" && d.grading_start && !Array.isArray(d.course_classes)) {
        window.postMessage({ type: "SATU_PLUS_PERIOD", payload: data }, "*");
      }
    } catch (_) {}
  }

  function forwardIfSchedule(data) {
    try {
      const d = data?.data;
      if (Array.isArray(d) && d.length && d.every((h) => h && typeof h.day === "string" && Array.isArray(h.data))) {
        window.postMessage({ type: "SATU_PLUS_SCHEDULE", payload: data }, "*");
      }
    } catch (_) {}
  }

  function forwardIfExams(data, url) {
    try {
      const m = String(url || "").match(/[?&]type=(UTS|UAS)\b/i);
      const d = data?.data;
      if (m && Array.isArray(d) && d.length && d.every((x) => x && x.classes_detail && "student_exam_schedule" in x)) {
        window.postMessage({ type: "SATU_PLUS_EXAMS", payload: { kind: m[1].toUpperCase(), data: d } }, "*");
      }
    } catch (_) {}
  }

  function inspect(data, url) {
    forwardIfKhs(data);
    forwardIfPeriod(data);
    forwardIfSchedule(data);
    forwardIfExams(data, url);
  }

  const origFetch = window.fetch;
  window.fetch = function (...args) {
    const url = String((args[0] && args[0].url) || args[0] || "");
    return origFetch.apply(this, args).then((res) => {
      res.clone().json().then((data) => inspect(data, url)).catch(() => {});
      return res;
    });
  };

  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (_method, url) {
    this.__satuPlusUrl = url;
    return origOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function () {
    this.addEventListener("load", function () {
      try {
        inspect(JSON.parse(this.responseText), this.__satuPlusUrl);
      } catch (_) {}
    });
    return origSend.apply(this, arguments);
  };
})();
