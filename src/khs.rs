use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CourseSummary {
    pub course_id: String,
    pub name: String,
    pub credits: f64,
    pub grade_code: Option<String>,
    pub grade_index: Option<f64>,
    pub finalized: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KhsSnapshot {
    pub at: String,
    pub gpa: Option<f64>,
    pub cgpa: Option<f64>,
    pub courses: HashMap<String, CourseSummary>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GradeEvent {
    pub event_type: String, // "grade_released" | "finalized"
    pub course_id: String,
    pub name: String,
    pub grade_code: Option<String>,
    pub key: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SimCourse {
    pub name: String,
    pub credits: f64,
    pub grade_index: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SimResult {
    pub ips: f64,
    pub total_credits: f64,
    pub total_points: f64,
    pub new_cgpa: Option<f64>,
}

/// Convert USU letter grade to grade index (4.0 scale).
pub fn grade_code_to_index(code: &str) -> Option<f64> {
    match code.trim().to_uppercase().as_str() {
        "A" => Some(4.0),
        "B+" => Some(3.5),
        "B" => Some(3.0),
        "C+" => Some(2.5),
        "C" => Some(2.0),
        "D" => Some(1.0),
        "E" | "F" => Some(0.0),
        _ => None,
    }
}

/// Detect grade release and finalization events between two snapshots.
/// Also guards against regression where a lighter payload has null grade_code.
pub fn diff_snapshots(
    prev: Option<&HashMap<String, CourseSummary>>,
    next: &mut HashMap<String, CourseSummary>,
    semester_id: &str,
) -> Vec<GradeEvent> {
    let mut events = Vec::new();
    let Some(old_map) = prev else {
        return events;
    };

    for (cid, curr) in next.iter_mut() {
        let Some(old) = old_map.get(cid) else {
            continue;
        };

        // Regression guard: never let an empty grade wipe out an already-released grade.
        if old.grade_code.is_some() && curr.grade_code.is_none() {
            curr.grade_code = old.grade_code.clone();
            curr.grade_index = old.grade_index;
            curr.finalized = old.finalized || curr.finalized;
            continue;
        }

        // Newly released grade
        if old.grade_code.is_none() {
            if let Some(ref code) = curr.grade_code {
                events.push(GradeEvent {
                    event_type: "grade_released".to_string(),
                    course_id: cid.clone(),
                    name: curr.name.clone(),
                    grade_code: Some(code.clone()),
                    key: format!("{}|{}|released|{}", semester_id, cid, code),
                });
                continue;
            }
        }

        // Newly finalized (waiting for release)
        if !old.finalized && curr.finalized && curr.grade_code.is_none() {
            events.push(GradeEvent {
                event_type: "finalized".to_string(),
                course_id: cid.clone(),
                name: curr.name.clone(),
                grade_code: None,
                key: format!("{}|{}|finalized", semester_id, cid),
            });
        }
    }

    events
}

/// Simulate semester IPS and optional cumulative GPA (IPK).
pub fn simulate_gpa(
    courses: &[SimCourse],
    prev_cgpa: Option<f64>,
    prev_credits: Option<f64>,
) -> SimResult {
    let mut total_credits = 0.0;
    let mut total_points = 0.0;

    for c in courses {
        if c.credits > 0.0 {
            total_credits += c.credits;
            total_points += c.credits * c.grade_index;
        }
    }

    let ips = if total_credits > 0.0 {
        (total_points / total_credits * 100.0).round() / 100.0
    } else {
        0.0
    };

    let new_cgpa = match (prev_cgpa, prev_credits) {
        (Some(cgpa), Some(pc)) if pc + total_credits > 0.0 => {
            let combined = (cgpa * pc + total_points) / (pc + total_credits);
            Some((combined * 100.0).round() / 100.0)
        }
        _ => None,
    };

    SimResult {
        ips,
        total_credits,
        total_points,
        new_cgpa,
    }
}
