export interface SearchResult {
  id: string
  title: string
  url: string
  snippet: string
  source: string
}

export async function webSearch(query: string): Promise<SearchResult[]> {
  const apiKey = import.meta.env.VITE_SEARCH_API_KEY
  if (!apiKey) {
    throw new Error("SEARCH_API_KEY_NOT_CONFIGURED")
  }

  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, num: 10 }),
  })

  if (!response.ok) {
    throw new Error(`Search request failed (${response.status})`)
  }

  const raw = await response.json()
  const items: any[] = raw.organic || []

  return items.map((item: any, i: number) => ({
    id: `search-${i}-${Date.now()}`,
    title: item.title || item.name || "Untitled",
    url: item.link || item.url || "#",
    snippet: item.snippet || item.description || "",
    source: "serper",
  }))
}

export function isSearchConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SEARCH_API_KEY)
}
