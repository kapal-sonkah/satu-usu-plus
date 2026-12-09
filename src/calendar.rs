use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeriodWindow {
    pub start: Option<String>,
    pub end: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeriodSnapshot {
    pub semester_code: String,
    pub windows: HashMap<String, PeriodWindow>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PeriodExtension {
    pub key: String,
    pub label: String,
    pub semester_code: String,
    pub start: String,
    pub from: String,
    pub to: String,
}

const TRACKED_WINDOWS: &[(&str, &str)] = &[
    ("registrasi", "Re-registration & Tuition Payment"),
    ("krs", "Course Registration (KRS)"),
    ("prs", "Course Revision (PRS)"),
    ("kuliah", "Lectures & Practicum"),
    ("uts", "Midterm Exams (UTS)"),
    ("uas", "Final Exams (UAS)"),
    ("grading", "Final Grading Window"),
];

/// Detect authentic deadline extensions within the same semester:
/// start date stays identical while end date shifts later.
pub fn detect_extensions(
    prev: Option<&PeriodSnapshot>,
    next: &PeriodSnapshot,
) -> Vec<PeriodExtension> {
    let mut extensions = Vec::new();
    let Some(old) = prev else {
        return extensions;
    };
    if old.semester_code != next.semester_code {
        return extensions;
    }

    for (key, label) in TRACKED_WINDOWS {
        let (Some(a), Some(b)) = (old.windows.get(*key), next.windows.get(*key)) else {
            continue;
        };
        if let (Some(as_), Some(ae), Some(bs), Some(be)) = (&a.start, &a.end, &b.start, &b.end) {
            if bs == as_ && be > ae {
                extensions.push(PeriodExtension {
                    key: (*key).to_string(),
                    label: (*label).to_string(),
                    semester_code: next.semester_code.clone(),
                    start: bs.clone(),
                    from: ae.clone(),
                    to: be.clone(),
                });
            }
        }
    }

    extensions
}

/// Generate a standard RFC 5545 .ics calendar file from a list of (title, start_yyyymmdd, end_yyyymmdd).
pub fn build_ics(events: &[(String, String, String)]) -> String {
    let mut out = String::from(
        "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Kapal Sonkah//SATU USU Plus//EN\r\nCALSCALE:GREGORIAN\r\n",
    );
    for (idx, (title, start, end)) in events.iter().enumerate() {
        let clean_start = start.replace('-', "");
        let clean_end = end.replace('-', "");
        out.push_str(&format!(
            "BEGIN:VEVENT\r\nUID:satu-usu-plus-{}@kapal-sonkah\r\nSUMMARY:{}\r\nDTSTART;VALUE=DATE:{}\r\nDTEND;VALUE=DATE:{}\r\nEND:VEVENT\r\n",
            idx, title, clean_start, clean_end
        ));
    }
    out.push_str("END:VCALENDAR\r\n");
    out
}
