import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  Search,
  Bookmark as BookmarkIcon,
  Save,
  Play,
  Link,
  Edit3,
  Trash2,
  CheckCircle2,
  X,
  Loader2,
  BookOpen,
  AlertTriangle,
  Key,
} from "lucide-react"
import { useStore, type Bookmark } from "@/store"
import { webSearch, isSearchConfigured } from "@/features/research/search"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { Input, Select } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Textarea } from "@/components/ui/Input"

const bookmarkSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  url: z.string().url("Please enter a valid URL"),
  description: z.string().max(500, "Description too long").optional(),
  category: z.string().min(1, "Category is required"),
  tags: z.array(z.string()).default([]),
  notes: z.string().optional(),
  isRead: z.boolean().default(false),
})

type BookmarkFormValues = z.infer<typeof bookmarkSchema>

const DEFAULT_CATEGORIES = ["AI", "Generative AI", "Agentic AI", "Python", "Technology", "Software Engineering", "Research", "Other"]

export const ResearchPage: React.FC = () => {
  const {
    bookmarks,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    toggleBookmarkRead,
  } = useStore()

  const [tab, setTab] = useState<"search" | "library">("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [showBookmarkForm, setShowBookmarkForm] = useState(false)
  const [editingBookmarkId, setEditingBookmarkId] = useState<string | null>(null)
  const [bookmarkSource, setBookmarkSource] = useState<"search" | "manual" | "saved">("manual")
  const [newTag, setNewTag] = useState("")
  const [searchProvider, setSearchProvider] = useState<"serper" | "brave" | "google">("serper")

  const form = useForm<BookmarkFormValues>({
    defaultValues: {
      title: "",
      url: "",
      description: "",
      category: "Other",
      tags: [],
      notes: "",
      isRead: false,
    },
  })

  const searchConfigured = isSearchConfigured()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    if (!searchConfigured) {
      setSearchError("SEARCH_API_KEY_NOT_CONFIGURED")
      return
    }
    setIsSearching(true)
    setSearchError(null)
    try {
      const results = await webSearch(searchQuery, searchProvider)
      setSearchResults(results)
    } catch (err: any) {
      setSearchError(err.message === "SEARCH_API_KEY_NOT_CONFIGURED"
        ? "Search API not configured. Add VITE_SEARCH_API_KEY to .env to enable web search. Bookmarks still work offline."
        : "Search failed. Please try again.")
    }
    setIsSearching(false)
  }

  const handleBookmarkSubmit = (values: BookmarkFormValues) => {
    const data = {
      title: values.title,
      url: values.url,
      description: values.description || "",
      category: values.category,
      tags: values.tags.filter(Boolean),
      isRead: values.isRead,
      source: bookmarkSource,
      notes: values.notes || "",
    }
    if (editingBookmarkId) {
      updateBookmark(editingBookmarkId, data)
      setEditingBookmarkId(null)
    } else {
      addBookmark(data)
    }
    form.reset({ title: "", url: "", description: "", category: "Other", tags: [], notes: "", isRead: false })
    setShowBookmarkForm(false)
    setBookmarkSource("manual")
  }

  const saveFromSearch = (result: any) => {
    form.reset({
      title: result.title,
      url: result.url,
      description: result.snippet,
      category: "Other",
      tags: [],
      notes: "",
      isRead: false,
    })
    setBookmarkSource("search")
    setShowBookmarkForm(true)
  }

  const handleEditBookmark = (b: Bookmark) => {
    form.reset({
      title: b.title,
      url: b.url,
      description: b.description,
      category: b.category,
      tags: b.tags,
      notes: b.notes,
      isRead: b.isRead,
    })
    setEditingBookmarkId(b.id)
    setBookmarkSource(b.source)
    setShowBookmarkForm(true)
  }

  const handleDeleteBookmark = (id: string) => {
    if (window.confirm("Remove this bookmark?")) {
      deleteBookmark(id)
    }
  }

  const unreadCount = bookmarks.filter((b) => !b.isRead).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-plum-900 serif">Research Corner</h1>
          <p className="text-muted text-sm">
            Browse the web, save articles, and track what you want to learn.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="pink" size="sm" onClick={() => { form.reset(); setEditingBookmarkId(null); setBookmarkSource("manual"); setShowBookmarkForm(true) }}>
            <Save className="h-4 w-4 mr-2" /> Add Bookmark
          </Button>
        </div>
      </div>

      {/* API setup notice */}
      {!searchConfigured && (
        <Card padding="sm" className="border-amber-200 bg-amber-50/50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-amber-800">Web search not configured</h3>
              <p className="text-xs text-amber-700 mt-1">
                Add <code className="bg-amber-200 px-1.5 py-0.5 rounded">VITE_SEARCH_API_KEY</code> to your <code>.env</code> file
                (Serper, Brave, or Google CSE) to enable internet search. Saved bookmarks work offline without an API key.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border border-plum-200 rounded-xl bg-white p-1">
        <button
          onClick={() => setTab("search")}
          className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-colors", tab === "search" ? "bg-plum-900 text-white" : "text-plum-600 hover:bg-pink-50")}
        >
          <Search className="h-4 w-4 mr-2" /> Search Web
        </button>
        <button
          onClick={() => setTab("library")}
          className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-colors", tab === "library" ? "bg-plum-900 text-white" : "text-plum-600 hover:bg-pink-50")}
        >
          <BookmarkIcon className="h-4 w-4 mr-2" /> My Library ({bookmarks.length})
          {unreadCount > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-pink-500 text-xs text-white"> {unreadCount} new</span>
          )}
        </button>
      </div>

      {tab === "search" ? (
        <SearchSection
          query={searchQuery}
          setQuery={setSearchQuery}
          provider={searchProvider}
          setProvider={setSearchProvider}
          isSearching={isSearching}
          error={searchError}
          onSearch={handleSearch}
          results={searchResults}
          onSave={saveFromSearch}
          configured={searchConfigured}
        />
      ) : (
        <LibrarySection
          bookmarks={bookmarks}
          onEdit={handleEditBookmark}
          onDelete={handleDeleteBookmark}
          onToggleRead={toggleBookmarkRead}
        />
      )}

      {/* Bookmark Form Modal */}
      <Modal isOpen={showBookmarkForm} onClose={() => setShowBookmarkForm(false)} title={editingBookmarkId ? "Edit Bookmark" : "Save Bookmark"}>
        <form onSubmit={form.handleSubmit(handleBookmarkSubmit)} className="space-y-4">
          <Input
            label="Title"
            placeholder="Article or resource title"
            {...form.register("title")}
            formError={form.formState.errors.title?.message}
          />
          <Input
            label="URL"
            placeholder="https://example.com/article"
            {...form.register("url")}
            formError={form.formState.errors.url?.message}
          />
          <Textarea
            label="Description"
            placeholder="Brief summary of what this resource covers..."
            rows={3}
            {...form.register("description")}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              {...form.register("category")}
              formError={form.formState.errors.category?.message}
            >
              {DEFAULT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </Select>
            <div className="flex items-end">
              <Badge variant={bookmarkSource === "search" ? "pink" : "secondary"} className="text-xs">
                Source: {bookmarkSource === "search" ? "Web Search" : "Manual"}
              </Badge>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-plum-700">Tags</label>
            <div className="flex gap-2">
              <input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    const tag = (e.target as HTMLInputElement).value.trim()
                    if (tag) {
                      const currentTags = form.getValues("tags") as string[]
                      form.setValue("tags", [...currentTags, tag])
                      setNewTag("")
                    }
                  }
                }}
                placeholder="+ add tag"
                className="flex-1 px-3 py-2 text-sm border border-plum-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-pink-500"
              />
              {(form.getValues("tags") as string[]).map((tag, i) => (
                <span key={i} className="flex items-center gap-1.5 rounded-full border border-plum-200 bg-pink-50 text-plum-700 px-2 py-1 text-xs">
                  {tag}
                  <button
                    onClick={() => {
                      const tags = form.getValues("tags") as string[]
                      tags.splice(i, 1)
                      form.setValue("tags", tags)
                    }}
                    className="ml-1 hover:text-pink-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
          <Textarea
            label="Personal Notes / Takeaways"
            placeholder="What did you learn? Key takeaways, action items..."
            rows={4}
            {...form.register("notes")}
          />
          <div className="flex items-center gap-2">
            <input
              id="isRead"
              type="checkbox"
              checked={form.getValues("isRead")}
              onChange={(e) => form.setValue("isRead", e.target.checked)}
              className="rounded-full bg-pink-500"
            />
            <label htmlFor="isRead" className="text-sm text-plum-700">
              Mark as read
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { form.reset(); setShowBookmarkForm(false); setEditingBookmarkId(null) }}>
              Cancel
            </Button>
            <Button variant="pink" type="submit">
              {editingBookmarkId ? "Save Changes" : "Save Bookmark"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

interface SearchSectionProps {
  query: string
  setQuery: (v: string) => void
  provider: "serper" | "brave" | "google"
  setProvider: (p: "serper" | "brave" | "google") => void
  isSearching: boolean
  error: string | null
  onSearch: (e: React.FormEvent) => void
  results: any[]
  onSave: (result: any) => void
  configured: boolean
}

const SearchSection: React.FC<SearchSectionProps> = ({
  query,
  setQuery,
  provider,
  setProvider,
  isSearching,
  error,
  onSearch,
  results,
  onSave,
  configured,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-plum-100 p-6">
      <form onSubmit={onSearch} className="flex flex-col gap-4">
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AI, Python, tech articles, tutorials..."
            className="flex-1 px-4 py-3 text-sm border border-plum-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <Button variant="pink" type="submit" disabled={isSearching || !configured}>
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Searching...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Search
              </>
            )}
          </Button>
        </div>
        {!configured && (
          <p className="text-xs text-muted">
            Search requires an API key. Bookmarks still work offline.
          </p>
        )}
        <div className="flex items-center gap-3 text-xs">
          <span className="text-muted">Provider:</span>
          {["serper", "brave", "google"].map((p) => (
            <button
              key={p}
              onClick={() => setProvider(p as any)}
              className={cn(
                "px-2 py-1 rounded text-xs transition-colors",
                provider === p
                  ? "bg-pink-500 text-white"
                  : "text-plum-500 hover:bg-pink-50"
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div className="mt-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-sm">
          {error}
        </div>
      )}

      <div className="mt-6">
        {results.length > 0 ? (
          <div className="space-y-3">
            {results.map((result) => (
              <SearchResultCard key={result.id} result={result} onSave={onSave} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-muted">
            {query && <p>No results found for "{query}"</p>}
            {!query && <p>Enter a topic to search the web</p>}
          </div>
        )}
      </div>
    </div>
  )
}

interface SearchResultCardProps {
  result: any
  onSave: (result: any) => void
}

const SearchResultCard: React.FC<SearchResultCardProps> = ({ result, onSave }) => {
  return (
    <Card padding="none" className="hover:shadow-card transition-shadow border border-plum-100">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-plum-900 hover:text-pink-600 hover:underline"
            >
              {result.title}
            </a>
            <p className="text-sm text-muted mt-1 line-clamp-2">{result.snippet}</p>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted">
              <Link className="h-3 w-3" />
              <span className="truncate max-w-xs">{result.url}</span>
              <Badge variant="secondary" className="text-[10px]">
                Web Search • {result.source}
              </Badge>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.preventDefault(); onSave(result) }}
            className="text-pink-600 hover:bg-pink-50 border-pink-200"
          >
            <Save className="h-4 w-4 mr-1.5" /> Save
          </Button>
        </div>
      </div>
    </Card>
  )
}

interface LibrarySectionProps {
  bookmarks: Bookmark[]
  onEdit: (b: Bookmark) => void
  onDelete: (id: string) => void
  onToggleRead: (id: string) => void
}

const LibrarySection: React.FC<LibrarySectionProps> = ({
  bookmarks,
  onEdit,
  onDelete,
  onToggleRead,
}) => {
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all")

  const filtered = bookmarks.filter((b) => {
    if (filter === "unread") return !b.isRead
    if (filter === "read") return b.isRead
    return true
  })

  return (
    <div className="bg-white rounded-2xl shadow-card border border-plum-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-plum-900">My Library</h2>
        <div className="flex gap-1">
          {["all", "unread", "read"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                filter === f
                  ? "bg-plum-900 text-white border-plum-900"
                  : "bg-white text-plum-600 border-plum-200 hover:bg-pink-50"
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-300 mb-3">
            <BookOpen className="h-10 w-10 mx-auto opacity-50" />
          </div>
          <p className="text-muted text-sm">No saved bookmarks yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <BookmarkCard key={b.id} bookmark={b} onEdit={onEdit} onDelete={onDelete} onToggleRead={onToggleRead} />
          ))}
        </div>
      )}
    </div>
  )
}

interface BookmarkCardProps {
  bookmark: Bookmark
  onEdit: (b: Bookmark) => void
  onDelete: (id: string) => void
  onToggleRead: (id: string) => void
}

const BookmarkCard: React.FC<BookmarkCardProps> = ({ bookmark, onEdit, onDelete, onToggleRead }) => {
  return (
    <Card padding="none" className={cn("hover:shadow-card transition-shadow border border-plum-100", !bookmark.isRead && "border-l-2 border-l-pink-400")}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-semibold text-plum-900 hover:text-pink-600 hover:underline"
              >
                {bookmark.title}
              </a>
              {!bookmark.isRead && (
                <Badge variant="pink" className="text-xs">Unread</Badge>
              )}
            </div>
            {bookmark.description && (
              <p className="text-sm text-muted line-clamp-2 mb-3">{bookmark.description}</p>
            )}
            <div className="flex items-center gap-2 text-xs text-muted">
              <Badge variant="secondary" className="text-[10px]">{bookmark.category}</Badge>
              {bookmark.tags.map((tag) => (
                <span key={tag} className="text-[10px] text-plum-500">#{tag}</span>
              ))}
              <span className="ml-auto">
                {bookmark.source === "search" ? "Web Search" : "Manual"} • {bookmark.createdAt.slice(0, 10)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onToggleRead(bookmark.id) }}
              className={cn("p-1.5 rounded-full transition-colors", bookmark.isRead ? "bg-emerald-100 text-emerald-600" : "text-plum-400 hover:bg-pink-50 hover:text-pink-600")}
              title={bookmark.isRead ? "Mark as unread" : "Mark as read"}
            >
              {bookmark.isRead ? <CheckCircle2 className="h-4 w-4" /> : <BookmarkIcon className="h-4 w-4" />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); onEdit(bookmark) }} className="p-1.5 hover:bg-pink-50 text-plum-600 rounded-full" title="Edit">
              <Edit3 className="h-4 w-4" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(bookmark.id) }} className="p-1.5 hover:bg-pink-50 text-pink-600 rounded-full" title="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        {bookmark.notes && (
          <div className="mt-4 pt-4 border-t border-plum-100">
            <p className="text-xs font-medium text-plum-700 mb-1">My Notes</p>
            <p className="text-sm text-plum-900 bg-pink-50 p-3 rounded-lg">{bookmark.notes}</p>
          </div>
        )}
      </div>
    </Card>
  )
}
