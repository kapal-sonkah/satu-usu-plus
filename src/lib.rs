use wasm_bindgen::prelude::*;

mod calendar;
mod khs;

use calendar::{build_ics, detect_extensions, PeriodSnapshot};
use khs::{diff_snapshots, grade_code_to_index, simulate_gpa, CourseSummary, SimCourse};
use std::collections::HashMap;

#[wasm_bindgen]
pub fn version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[wasm_bindgen]
pub fn grade_to_points(code: &str) -> f64 {
    grade_code_to_index(code).unwrap_or(-1.0)
}

#[wasm_bindgen]
pub fn simulate_gpa_json(
    courses_json: &str,
    prev_cgpa: Option<f64>,
    prev_credits: Option<f64>,
) -> Result<String, JsValue> {
    let courses: Vec<SimCourse> = serde_json::from_str(courses_json)
        .map_err(|e| JsValue::from_str(&format!("invalid courses json: {}", e)))?;
    let res = simulate_gpa(&courses, prev_cgpa, prev_credits);
    serde_json::to_string(&res).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn diff_khs_json(
    prev_json: &str,
    next_json: &str,
    semester_id: &str,
) -> Result<String, JsValue> {
    let prev: Option<HashMap<String, CourseSummary>> = if prev_json.trim().is_empty() || prev_json == "null" {
        None
    } else {
        Some(serde_json::from_str(prev_json).map_err(|e| JsValue::from_str(&e.to_string()))?)
    };
    let mut next: HashMap<String, CourseSummary> =
        serde_json::from_str(next_json).map_err(|e| JsValue::from_str(&e.to_string()))?;

    let events = diff_snapshots(prev.as_ref(), &mut next, semester_id);
    let payload = serde_json::json!({
        "courses": next,
        "events": events,
    });
    serde_json::to_string(&payload).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn detect_period_extensions_json(prev_json: &str, next_json: &str) -> Result<String, JsValue> {
    let prev: Option<PeriodSnapshot> = if prev_json.trim().is_empty() || prev_json == "null" {
        None
    } else {
        Some(serde_json::from_str(prev_json).map_err(|e| JsValue::from_str(&e.to_string()))?)
    };
    let next: PeriodSnapshot =
        serde_json::from_str(next_json).map_err(|e| JsValue::from_str(&e.to_string()))?;
    let exts = detect_extensions(prev.as_ref(), &next);
    serde_json::to_string(&exts).map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn generate_ics(events_json: &str) -> Result<String, JsValue> {
    let raw: Vec<(String, String, String)> =
        serde_json::from_str(events_json).map_err(|e| JsValue::from_str(&e.to_string()))?;
    Ok(build_ics(&raw))
}
