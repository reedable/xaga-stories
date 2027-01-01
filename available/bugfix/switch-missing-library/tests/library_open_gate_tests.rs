//! Replaces the body of `library_open_gate_tests` in `src-tauri/src/commands/mod.rs`.

#[test]
fn a_library_that_cannot_open_can_be_switched() {
    assert!(super::is_library_open_gate_allowed("set_library"));
}

#[test]
fn gate_allows_exit_and_refuses_library_operations() {
    for command in [
        "get_library_status",
        "get_library_upgrade",
        "get_index_status",
        "quit_app",
        "get_theme",
    ] {
        assert!(super::is_library_open_gate_allowed(command), "{command}");
    }
    for command in [
        "start_library_upgrade",
        "restart_after_library_upgrade",
        "continue_library_read_only",
        "read_article",
        "list_feeds",
        "list_topics",
        "read_entry_images",
        "list_all_entities",
        "create_article",
    ] {
        assert!(!super::is_library_open_gate_allowed(command), "{command}");
    }
}
