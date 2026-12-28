/**
 * Centralized Chrome localStorage keys for Workbench (no-auth client persistence).
 */
export const STORAGE_KEYS = {
  THEME: "catalog_canvas_theme",
  PREFERENCES: "catalog_canvas_preferences_v1",
  PROVIDER_KEYS: "workbench_provider_api_keys_v1",
  LEGACY_API_KEY: "gemini_playground_api_key",
  PROMPT_DIRECTORIES: "gemini_playground_prompt_directories",
  PROMPT_LIBRARY: "workbench_prompt_library_v1",
  WORKSPACE_DECK: "workbench_workspace_deck_v1",
  REQUEST_HISTORY: "workbench_request_history_v1",
} as const;
