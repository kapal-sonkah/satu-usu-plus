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
    officialCalendar: {
      at: Date.now(),
      title: "Kalender Akademik Universitas 2026/2027",
      academic_year: "2026/2027",
      data: {
        academic_year: "2026/2027",
        section_events: [
          { title: "Heregistrasi & Pembayaran UKT", start_date: "2026-08-03", end_date: "2026-08-14", category: "registrasi" },
          { title: "Pengisian KRS", start_date: "2026-08-10", end_date: "2026-08-21", category: "registrasi" },
          { title: "Dies Natalis USU", start_date: "2026-08-20", end_date: "2026-08-20", category: "wisuda" },
          { title: "Ujian Tengah Semester", start_date: "2026-10-12", end_date: "2026-10-23", category: "kuliah" },
          { title: "Ujian Akhir Semester", start_date: "2026-12-07", end_date: "2026-12-18", category: "kuliah" },
          { title: "Penilaian Ujian Akhir Semester", start_date: "2026-12-08", end_date: "2026-12-23", category: "kuliah" },
          { title: "Natal dan Tahun Baru", start_date: "2026-12-24", end_date: "2026-12-25", category: "libur" },
          { title: "Cuti Bersama Natal dan Tahun Baru", start_date: "2026-12-25", end_date: "2026-12-31", category: "libur" },
          { title: "Masa Sanggah Nilai Ujian Akhir Semester", start_date: "2026-12-27", end_date: "2026-12-30", category: "kuliah" },
          { title: "Tahun Baru Masehi", start_date: "2027-01-01", end_date: "2027-01-01", category: "libur" },
          { title: "Isra' Mi'raj Nabi Muhammad", start_date: "2027-01-05", end_date: "2027-01-05", category: "libur" },
          { title: "Masa Akhir Studi", start_date: "2027-01-10", end_date: "2027-01-10", category: "kuliah" },
          { title: "Perkuliahan dan Praktikum", start_date: "2027-01-25", end_date: "2027-03-12", category: "kuliah" },
          { title: "Tahun Baru Imlek", start_date: "2027-02-06", end_date: "2027-02-06", category: "libur" },
          { title: "Ujian Tengah Semester", start_date: "2027-03-22", end_date: "2027-04-02", category: "kuliah" },
          { title: "Semester Antara", start_date: "2027-06-21", end_date: "2027-07-30", category: "antara" },
          { title: "Pendaftaran MBKM", start_date: "2027-01-11", end_date: "2027-01-22", category: "mbkm" },
        ],
      },
    },
  };

  window.chrome = {
    runtime: {
      lastError: null,
      sendMessage: (_msg, cb) => cb && cb({ ok: true }),
    },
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
