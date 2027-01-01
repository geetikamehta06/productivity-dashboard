import { useState, useMemo } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Search,
  Calendar,
  Tag,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
} from "lucide-react"
import { Sparkles, RefreshCw, Heart } from "lucide-react"
import { useStore, JournalEntry, getFilteredTasks } from "@/store"
import { formatRelative, formatDate, cn, initials } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Textarea } from "@/components/ui/Input"
import { Badge, TagBadge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import CalendarComponent from "react-calendar"
import { generateStructuredJournal, generateReflectionPrompts } from "@/lib/ai"

const journalSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  content: z.string().min(1, "Entry content is required"),
  mood: z.string().optional(),
  tags: z.array(z.string()).default([]),
  gratitude: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
})

type JournalFormValues = z.infer<typeof journalSchema>

const REFLECTION_PROMPTS = [
  "What did I accomplish today?",
  "What did I learn today?",
  "What made me happy?",
  "What could I have done better?",
  "What are my priorities for tomorrow?",
]

const MOODS = ["😊 Great", "😐 Okay", "😔 Tough", "🤗 Grateful", "🔥 Energized"]

export const JournalPage: React.FC = () => {
  const {
    journal,
    tasks,
    goals,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    aiSettings,
  } = useStore()

  const [viewMode, setViewMode] = useState<"list" | "calendar">("list")
  const [showEntry, setShowEntry] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [activePrompt, setActivePrompt] = useState<string | null>(null)

  const form = useForm<JournalFormValues>({
    defaultValues: { title: "", content: "", mood: "", tags: [], gratitude: [], highlights: [] },
  })

  const today = new Date().toISOString().split("T")[0]

  const handleSubmit = (values: JournalFormValues) => {
    const entryData = {
      title: values.title,
      content: values.content,
      mood: values.mood || null,
      tags: values.tags.filter(Boolean),
      gratitude: values.gratitude.filter(Boolean),
      highlights: values.highlights.filter(Boolean),
    }
    if (editingId) {
      updateJournalEntry(editingId, entryData)
      setEditingId(null)
    } else {
      addJournalEntry(entryData)
    }
    form.reset({ title: "", content: "", mood: "", tags: [], gratitude: [], highlights: [] })
    setShowEntry(false)
  }

  const handleEdit = (entry: JournalEntry) => {
    form.reset({
      title: entry.title,
      content: entry.content,
      mood: entry.mood || "",
      tags: entry.tags,
      gratitude: entry.gratitude,
      highlights: entry.highlights,
    })
    setEditingId(entry.id)
    setShowEntry(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this journal entry?")) {
      deleteJournalEntry(id)
    }
  }

  const filteredEntries = useMemo(() => {
    let result = journal
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
      )
    }
    if (selectedDate) {
      result = result.filter((e) => e.createdAt.startsWith(selectedDate))
    }
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [journal, searchQuery, selectedDate])

  const entriesByDate = useMemo(() => {
    const map: Record<string, JournalEntry[]> = {}
    journal.forEach((e) => {
      const date = e.createdAt.split("T")[0]
      if (!map[date]) map[date] = []
      map[date].push(e)
    })
    return map
  }, [journal])

  const addTag = (tag: string, type: "tags" | "gratitude" | "highlights") => {
    if (!tag.trim()) return
    form.setValue(type, [...(form.getValues(type) || []), tag.trim()])
  }

  const removeTag = (type: "tags" | "gratitude" | "highlights", index: number) => {
    const current = form.getValues(type) as string[]
    form.setValue(type, current.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-plum-900 serif">Journal</h1>
          <p className="text-muted text-sm">
            Reflect on your day, capture gratitude, and track your growth.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="pink" size="sm" onClick={() => { setEditingId(null); form.reset(); setShowEntry(true) }}>
            <Plus className="h-4 w-4 mr-2" /> New Entry
          </Button>
        </div>
      </div>

      {/* View toggle */}
      <div className="flex items-center gap-2 border border-plum-200 rounded-xl bg-white p-1">
        <button
          onClick={() => setViewMode("list")}
          className={cn("px-3 py-1.5 rounded-lg text-sm font-medium transition-colors", viewMode === "list" ? "bg-plum-900 text-white" : "text-plum-600 hover:bg-pink-50")}
        >
          List
        </button>
        <button
          onClick={() => setViewMode("calendar")}
          className={cn("px-3 py-1.5 rounded-lg text-sm font-medium transition-colors", viewMode === "calendar" ? "bg-plum-900 text-white" : "text-plum-600 hover:bg-pink-50")}
        >
          Calendar
        </button>
      </div>

      {viewMode === "list" ? (
        <div className="space-y-4">
          {/* Search & Date filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="w-full sm:flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400 z-10 pointer-events-none" />
              <Input
                placeholder="Search entries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-full sm:w-48 shrink-0">
              <Input
                type="date"
                value={selectedDate || ""}
                onChange={(e) => setSelectedDate(e.target.value || null)}
              />
            </div>
          </div>

          {/* Entries list */}
          <div className="space-y-3">
            {filteredEntries.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-300 mb-3">
                  <BookOpen className="h-10 w-10 mx-auto opacity-50" />
                </div>
                <p className="text-muted text-sm">No journal entries found</p>
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-card border border-plum-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-plum-900">Journal Calendar</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => {
    const d = new Date(selectedDate || today)
    d.setMonth(d.getMonth() - 1)
    setSelectedDate(d.toISOString().split("T")[0])
  }}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium text-plum-700">
                {new Date(selectedDate || today).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
              </span>
              <Button variant="outline" size="sm" onClick={() => {
    const d = new Date(selectedDate || today)
    d.setMonth(d.getMonth() + 1)
    setSelectedDate(d.toISOString().split("T")[0])
  }}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <CalendarComponent
            onChange={(dates) => {
              const date = Array.isArray(dates) ? dates[0] : dates
              if (date) {
                const d = date.toISOString().split("T")[0]
                setSelectedDate(d)
                setViewMode("list")
              }
            }}
            className="w-full"
          />
          {selectedDate && entriesByDate[selectedDate] && entriesByDate[selectedDate].length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-plum-900 mb-3">Entries on {formatDate(selectedDate + "T00:00:00")}</h3>
              <div className="space-y-2">
                {entriesByDate[selectedDate].map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-pink-50 rounded-xl cursor-pointer hover:bg-pink-100 transition-colors" onClick={() => handleEdit(entry)}>
                    <div>
                      <div className="text-sm font-medium text-plum-900">{entry.title}</div>
                      <div className="text-xs text-muted">{entry.content.slice(0, 60)}{entry.content.length > 60 ? "..." : ""}</div>
                    </div>
                    <span className="text-xs text-plum-600">{entry.tags.join(", ") || "no tags"}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Entry Modal */}
      <Modal isOpen={showEntry} onClose={() => setShowEntry(false)} title={editingId ? "Edit Entry" : "New Journal Entry"}>
        <form
          onSubmit={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
              e.preventDefault()
            }
          }}
          className="space-y-5 max-h-[65vh] overflow-y-auto overflow-x-hidden pr-1"
        >
          <div className="space-y-4">
            <Input
              label="Title"
              placeholder="Dear journal..."
              {...form.register("title")}
              formError={form.formState.errors.title?.message}
            />
            <SelectMood value={form.watch("mood")} onChange={(v) => form.setValue("mood", v)} />
          </div>

          <Textarea
            label="How was your day?"
            placeholder="Write about your thoughts, feelings, and experiences..."
            rows={6}
            {...form.register("content")}
            formError={form.formState.errors.content?.message}
          />
          {aiSettings.enabled && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const content = form.getValues("content")
                generateStructuredJournal(content as string, aiSettings).then((result) => {
                  form.setValue("title", result.title)
                  form.setValue("mood", result.mood || "")
                  form.setValue("gratitude", result.gratitude)
                  form.setValue("highlights", result.highlights)
                  form.setValue("tags", result.tags)
                })
              }}
              disabled={!form.watch("content")?.trim()}
            >
              <Sparkles className="h-3.5 w-3.5 mr-1" /> Auto-Organize with AI
            </Button>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-plum-900 uppercase tracking-wider">Reflection Prompts</h3>
            <div className="flex flex-wrap gap-2">
              {REFLECTION_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setActivePrompt(prompt)
                    form.setValue("content", prompt + "\n\n" + (form.getValues("content") || ""))
                  }}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-medium border transition-colors",
                    activePrompt === prompt
                      ? "bg-pink-50 text-pink-700 border-pink-200"
                      : "bg-white text-plum-600 border-plum-200 hover:bg-pink-50"
                  )}
                >
                  {prompt}
                </button>
              ))}
              {aiSettings.enabled && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const pendingTasks = tasks.filter((t) => !t.completed)
                    const recentEntries = [...journal]
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .slice(0, 3)
                    generateReflectionPrompts(
                      {
                        mood: form.getValues("mood") as string | undefined,
                        goals,
                        pendingTasks,
                        recentEntries,
                      },
                      aiSettings
                    ).then((result) => {
                      const prompts = result.prompts
                      if (prompts.length > 0) {
                        setActivePrompt(prompts[0])
                        form.setValue(
                          "content",
                          prompts[0] + "\n\n" + (form.getValues("content") || "")
                        )
                      }
                    })
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh Prompts
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <TagInput
              label="Tags"
              value={form.watch("tags") || []}
              onAdd={(v) => addTag(v, "tags")}
              onRemove={(i) => removeTag("tags", i)}
            />
            <TagInput
              label="Gratitude"
              value={form.watch("gratitude") || []}
              onAdd={(v) => addTag(v, "gratitude")}
              onRemove={(i) => removeTag("gratitude", i)}
            />
            <TagInput
              label="Highlights"
              value={form.watch("highlights") || []}
              onAdd={(v) => addTag(v, "highlights")}
              onRemove={(i) => removeTag("highlights", i)}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => { form.reset(); setShowEntry(false); setEditingId(null) }}>
              Cancel
            </Button>
            <Button type="button" variant="pink" onClick={form.handleSubmit(handleSubmit)}>
              {editingId ? "Save Entry" : "Save Entry"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

interface JournalEntryCardProps {
  entry: JournalEntry
  onEdit: (entry: JournalEntry) => void
  onDelete: (id: string) => void
}

const JournalEntryCard: React.FC<JournalEntryCardProps> = ({ entry, onEdit, onDelete }) => {
  return (
    <Card padding="none" className="hover:shadow-card transition-shadow cursor-pointer" onClick={() => onEdit(entry)}>
      <div className="p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-plum-900">{entry.title}</h3>
          <span className="text-xs text-muted">{formatRelative(entry.createdAt)}</span>
        </div>
        <p className="text-sm text-muted line-clamp-2 mb-3">{entry.content}</p>
        <div className="flex items-center gap-2">
          {entry.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
          {entry.mood && <span className="text-xs text-muted">{entry.mood}</span>}
          {entry.gratitude.length > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <Heart className="h-2.5 w-2.5 text-pink-500" />
              {entry.gratitude.map((g, i) => (
                <span key={i} className="text-pink-600">✨ {g}</span>
              ))}
            </span>
          )}
          {entry.highlights.length > 0 && (
            <span className="flex items-center gap-1 text-xs">
              {entry.highlights.map((h, i) => (
                <span key={i} className="text-amber-500">🔖 {h}</span>
              ))}
            </span>
          )}
        </div>
      </div>
      <div className="border-t border-plum-100 bg-pink-50 px-5 py-3 flex justify-between items-center">
        <button onClick={(e) => { e.stopPropagation(); onEdit(entry) }} className="text-xs text-pink-600 hover:underline">
          Edit
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(entry.id) }} className="text-xs text-pink-600 hover:underline">
          Delete
        </button>
      </div>
    </Card>
  )
}

interface MoodOptionProps {
  value: string | undefined
  onChange: (v: string) => void
}

const SelectMood: React.FC<MoodOptionProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-plum-700">Mood</label>
      <div className="flex flex-wrap gap-2">
        {MOODS.map((mood) => (
          <button
            key={mood}
            type="button"
            onClick={() => onChange(mood)}
            className={cn(
              "px-3 py-2 rounded-lg text-xs font-medium border transition-colors",
              value === mood
                ? "bg-pink-50 text-pink-700 border-pink-200"
                : "bg-white text-plum-600 border-plum-200 hover:bg-pink-50"
            )}
          >
            {mood}
          </button>
        ))}
      </div>
    </div>
  )
}

interface TagInputProps {
  label: string
  value: string[]
  onAdd: (v: string) => void
  onRemove: (i: number) => void
}

const TagInput: React.FC<TagInputProps> = ({ label, value, onAdd, onRemove }) => {
  const [input, setInput] = useState("")
  const commit = () => {
    if (!input.trim()) return
    onAdd(input)
    setInput("")
  }
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-plum-700">{label}</label>
      <div className="flex flex-wrap items-center gap-1.5">
        {value.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 rounded-full border border-plum-200 bg-pink-50 text-plum-700 px-2.5 py-1 text-xs">
            {tag}
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="ml-0.5 hover:text-pink-600"
            >
              ×
            </button>
          </span>
        ))}
        <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                e.stopPropagation()
                commit()
              }
            }}
            placeholder="+ add"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-plum-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-pink-500"
          />
          <button
            type="button"
            onClick={commit}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-plum-200 text-plum-700 hover:bg-pink-50 shrink-0"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
