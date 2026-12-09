// Standalone browser preview mock for chrome.* APIs
(function () {
  if (window.chrome && window.chrome.storage) return;
  const store = {
    privacyMode: false,
    lang: "en",
    khsData: {
      data: {
        semester_id: "69782e5282861e6ba095a14d",
        semester_name: "Ganjil 2026/2027",
        gpa: 3.83,
        cgpa: 3.76,
        course_classes: [
          { course_id: "1", course_name: "Kerja Praktek / Magang", credits: 3, grade_code: null, grade_index: null, finalization: true, survey_pending: true },
          { course_id: "2", course_name: "Proyek Perangkat Lunak", credits: 3, grade_code: null, grade_index: null, finalization: true, survey_pending: true },
          { course_id: "3", course_name: "Human Computer Interaction", credits: 3, grade_code: null, grade_index: null, finalization: true, survey_pending: true },
          { course_id: "4", course_name: "Computer Vision", credits: 3, grade_code: null, grade_index: null, finalization: true, survey_pending: true },
          { course_id: "5", course_name: "Deep Learning", credits: 3, grade_code: null, grade_index: null, finalization: true, survey_pending: true },
        ],
      },
    },
  };

  window.chrome = {
    runtime: { lastError: null },
    storage: {
      local: {
        get: (keys) => {
          const out = {};
          (Array.isArray(keys) ? keys : [keys]).forEach((k) => { if (k in store) out[k] = store[k]; });
          return Promise.resolve(out);
        },
        set: (items) => {
          Object.assign(store, items);
          return Promise.resolve();
        },
        clear: () => {
          Object.keys(store).forEach((k) => delete store[k]);
          return Promise.resolve();
        },
      },
    },
    tabs: {
      query: (_q, cb) => cb([{ id: 1, url: "https://satu.usu.ac.id/mahasiswa/khs?semester_id=69782e5282861e6ba095a14d" }]),
      sendMessage: (_id, msg, cb) => {
        if (msg.action === "batch_all") return cb({ ok: true, count: 5, linksFound: 5, openedTabs: true });
        return cb({ ok: true, count: msg.action === "reset" ? 0 : 12 });
      },
    },
  };
})();
