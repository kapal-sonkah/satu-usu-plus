// Standalone browser preview mock for chrome.* APIs
(function () {
  if (window.chrome && window.chrome.storage) return;
  const store = {
    privacyMode: false,
    khsData: {
      data: {
        semester_id: "69782e5282861e6ba095a14d",
        semester_name: "Ganjil 2026/2027",
        gpa: 3.83,
        cgpa: 3.76,
        course_classes: [
          { course_id: "1", course_name: "Kerja Praktek / Magang", credits: 3, grade_code: "A", grade_index: 4.0, finalization: true },
          { course_id: "2", course_name: "Sistem Terdistribusi", credits: 3, grade_code: "A", grade_index: 4.0, finalization: true },
          { course_id: "3", course_name: "Keamanan Informasi", credits: 3, grade_code: "B+", grade_index: 3.5, finalization: true },
          { course_id: "4", course_name: "Metodologi Penelitian", credits: 2, grade_code: null, grade_index: null, finalization: true },
          { course_id: "5", course_name: "Etika Profesi TI", credits: 2, grade_code: null, grade_index: null, finalization: false },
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
      },
    },
    tabs: {
      query: (_q, cb) => cb([{ id: 1, url: "https://satu.usu.ac.id/mahasiswa/survei/evaluasi-dosen-mengajar/69782e5282861e6ba095a14d/isi-survei" }]),
      sendMessage: (_id, msg, cb) => cb({ ok: true, count: msg.action === "reset" ? 0 : 12 }),
    },
  };
})();
