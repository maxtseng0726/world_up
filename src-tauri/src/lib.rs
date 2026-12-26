// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

use rusqlite::Connection;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::path::BaseDirectory;
use tauri::{AppHandle, Manager};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct WordItem {
    pub id: Option<i64>,
    pub word: String,
    pub phonetic: Option<String>,
    pub pos: Option<String>,
    pub meaning: String,
    pub level: i64,
}

fn target_db_path(app: &AppHandle) -> Result<PathBuf, String> {
    let mut dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app_data_dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create app_data_dir directory: {e}"))?;
    dir.push("vocabulary.db");
    Ok(dir)
}

fn ensure_seed_db(app: &AppHandle) -> Result<PathBuf, String> {
    let dest_path = target_db_path(app)?;

    // If a readable and writable database already exists, use it directly to avoid overwriting words added by the user.
    if dest_path.exists() {
        return Ok(dest_path);
    }

    // Get the path of the initial vocabulary.db bundled with the application resources.
    let resource_path = app
        .path()
        .resolve("database/vocabulary.db", BaseDirectory::Resource)
        .map_err(|e| format!("Failed to resolve resource path database/vocabulary.db: {e}"))?;

    if resource_path.exists() {
        fs::copy(&resource_path, &dest_path)
            .map_err(|e| format!("Failed to copy initial database: {e}"))?;
    } else {
        // Fallback: If the resource file cannot be found, create an empty table.
        let conn = Connection::open(&dest_path)
            .map_err(|e| format!("Failed to create new database: {e}"))?;
        conn.execute(
            "CREATE TABLE IF NOT EXISTS words (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                word TEXT NOT NULL,
                phonetic TEXT,
                pos TEXT,
                meaning TEXT NOT NULL,
                level INTEGER NOT NULL
            )",
            [],
        )
        .map_err(|e| format!("Failed to create words table: {e}"))?;
    }

    Ok(dest_path)
}

fn open_db(app: &AppHandle) -> Result<Connection, String> {
    let path = ensure_seed_db(app)?;
    Connection::open(&path).map_err(|e| format!("Failed to open database: {e}"))
}

#[tauri::command]
fn get_words(app: AppHandle) -> Result<Vec<WordItem>, String> {
    let conn = open_db(&app)?;
    let mut stmt = conn
        .prepare("SELECT id, word, phonetic, pos, meaning, level FROM words ORDER BY id ASC")
        .map_err(|e| format!("Failed to prepare query: {e}"))?;

    let rows = stmt
        .query_map([], |row| {
            Ok(WordItem {
                id: row.get(0)?,
                word: row.get(1)?,
                phonetic: row.get(2)?,
                pos: row.get(3)?,
                meaning: row.get(4)?,
                level: row.get(5)?,
            })
        })
        .map_err(|e| format!("Failed to retrieve rows: {e}"))?;

    let mut list = Vec::new();
    for item in rows {
        list.push(item.map_err(|e| format!("Failed to parse word: {e}"))?);
    }
    Ok(list)
}

#[tauri::command]
fn reset_seed_words(app: AppHandle) -> Result<Vec<WordItem>, String> {
    let dest_path = target_db_path(&app)?;

    if let Some(parent) = dest_path.parent() {
        fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create app_data_dir directory: {e}"))?;
    }

    let resource_path = app
        .path()
        .resolve("database/vocabulary.db", BaseDirectory::Resource)
        .map_err(|e| format!("Failed to resolve resource path database/vocabulary.db: {e}"))?;

    if resource_path.exists() {
        fs::copy(&resource_path, &dest_path)
            .map_err(|e| format!("Failed to overwrite database from seed: {e}"))?;
    } else {
        let conn = Connection::open(&dest_path)
            .map_err(|e| format!("Failed to open database: {e}"))?;
        conn.execute(
            "CREATE TABLE IF NOT EXISTS words (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                word TEXT NOT NULL,
                phonetic TEXT,
                pos TEXT,
                meaning TEXT NOT NULL,
                level INTEGER NOT NULL
            )",
            [],
        )
            .map_err(|e| format!("Failed to create words table: {e}"))?;
        conn.execute("DELETE FROM words", [])
            .map_err(|e| format!("Failed to clear words table: {e}"))?;
    }

    get_words(app)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Ensure the database is copied to app_data_dir when the application starts.
            if let Err(err) = ensure_seed_db(app.handle()) {
                eprintln!("Database initialization warning: {err}");
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_words, reset_seed_words])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
