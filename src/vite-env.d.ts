interface ImportMetaEnv {
  VITE_SEARCH_API_KEY?: string
  VITE_SEARCH_PROVIDER?: "serper" | "brave" | "google"
  VITE_GOOGLE_CSE_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
