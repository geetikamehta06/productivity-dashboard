export interface SearchResult {
  id: string
  title: string
  url: string
  snippet: string
  source: string
}

const PROVIDERS = {
  serper: (apiKey: string, query: string) =>
    fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ q: query, num: 10 }),
    }).then((r) => r.json()),
  brave: (apiKey: string, query: string) =>
    fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}`, {
      headers: { "X-Subscription-Token": apiKey },
    }).then((r) => r.json()),
  google: (apiKey: string, query: string) =>
    fetch(
      `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${import.meta.env.VITE_GOOGLE_CSE_ID}&q=${encodeURIComponent(query)}`
    ).then((r) => r.json()),
}

export async function webSearch(
  query: string,
  provider: "serper" | "brave" | "google" = "serper"
): Promise<SearchResult[]> {
  const apiKey = import.meta.env.VITE_SEARCH_API_KEY
  if (!apiKey) {
    throw new Error("SEARCH_API_KEY_NOT_CONFIGURED")
  }

  const raw = await PROVIDERS[provider](apiKey, query)

  let items: any[] = []
  if (provider === "serper") {
    items = raw.organic || []
  } else if (provider === "brave") {
    items = (raw.web?.results || []).map((r: any) => ({
      title: r.title,
      url: r.url,
      description: r.description,
    }))
  } else if (provider === "google") {
    items = raw.items || []
  }

  return items.map((item: any, i: number) => ({
    id: `search-${i}-${Date.now()}`,
    title: item.title || item.name || "Untitled",
    url: item.link || item.url || "#",
    snippet: item.snippet || item.description || "",
    source: provider,
  }))
}

export function isSearchConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SEARCH_API_KEY)
}
