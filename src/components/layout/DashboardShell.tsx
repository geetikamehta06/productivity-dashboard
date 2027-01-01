import { useState, useEffect, useRef } from "react"
import { Sidebar, Header } from "@/components/layout/Sidebar"
import { TodosPage } from "@/features/todos/TodosPage"
import { JournalPage } from "@/features/journal/JournalPage"
import { ResearchPage } from "@/features/research/ResearchPage"
import { HabitsPage } from "@/features/habits/HabitsPage"
import { CalendarPage } from "@/features/calendar/CalendarPage"
import { InsightsPage } from "@/features/insights/InsightsPage"
import { GoalsCard } from "@/features/goals/GoalsCard"
import { useStore } from "@/store"
import { Quote, Play, Pause, SkipForward, SkipBack, Music, Sun, Moon, BookOpen } from "lucide-react"
import { Goal } from "@/types"
import { Task, JournalEntry, Bookmark, Habit } from "@/types"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"

type Section = "dashboard" | "todos" | "journal" | "research" | "habits" | "calendar" | "insights" | "settings"

const sectionLabels: Record<Section, string> = {
  dashboard: "Dashboard",
  todos: "To-Do List",
  journal: "Journal",
  research: "Research",
  habits: "Habits",
  calendar: "Calendar",
  insights: "Insights",
  settings: "Settings",
}

const placeholderPages: Record<Section, React.FC> = {
  dashboard: () => <DashboardHome />,
  todos: TodosPage,
  journal: JournalPage,
  research: ResearchPage,
  habits: HabitsPage,
  calendar: CalendarPage,
  insights: InsightsPage,
  settings: () => <SettingsPage />,
}

export const DashboardShell: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<Section>("dashboard")

  const {
    userName,
    setUserName,
  } = useStore()

  const Page = placeholderPages[activeSection]

  return (
    <div className="flex h-screen overflow-hidden bg-pink-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="fixed inset-y-0 left-0 z-20 bg-black/20 backdrop-blur-sm hidden md:hidden" onClick={() => setSidebarOpen(false)} />
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          userName={userName}
          onUserNameChange={setUserName}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {activeSection === "dashboard" && (
              <>
                <h1 className="text-3xl font-bold text-plum-900 serif mb-2">{sectionLabels[activeSection]}</h1>
                <p className="text-muted text-sm mb-8">Welcome back to your personal planner.</p>
              </>
            )}
            <Page />
          </div>
        </main>
      </div>
    </div>
  )
}

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "Progress, not perfection.", author: "Unknown" },
  { text: "Your future self is counting on you.", author: "Unknown" },
  { text: "Small steps every day lead to big results.", author: "Unknown" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
]

const DashboardHome: React.FC = () => {
  const {
    tasks,
    journal,
    bookmarks,
    habits,
    goals,
    quickNotes,
    setQuickNotes,
    updateGoal,
    updateGoalProgress,
    addFocusMinutes,
  } = useStore()
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [isDark, setIsDark] = useState(false)
  const [noteSaved, setNoteSaved] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setQuoteIndex((i) => (i + 1) % QUOTES.length), 8000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="space-y-6">
      {/* Motivational Quote */}
      <Card className="relative overflow-hidden p-8" style={{ background: isDark ? "linear-gradient(135deg, #4b004d 0%, #7f1d6d 100%)" : "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)" }}>
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Quote className="h-12 w-12" />
        </div>
        <div className="relative z-10 flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-white/90 text-pink-600">
            <Quote className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <p className={cn("text-xl font-serif italic leading-relaxed", isDark ? "text-pink-100" : "text-plum-900")}>
              “{QUOTES[quoteIndex].text}”
            </p>
            <p className={cn("mt-2 text-sm font-medium", isDark ? "text-pink-200" : "text-plum-700")}>
              — {QUOTES[quoteIndex].author}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-full bg-white/80 hover:bg-white text-plum-600 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </Card>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Tasks" value={tasks.length} completed={tasks.filter((t) => t.completed).length} icon={<CheckCircle2 className="h-5 w-5 text-pink-600" />} />
        <StatCard label="Journal" value={journal.length} icon={<BookOpen className="h-5 w-5 text-purple-600" />} />
        <StatCard label="Bookmarks" value={bookmarks.length} icon={<SaveIcon className="h-5 w-5 text-blue-600" />} />
        <StatCard label="Habits" value={habits.length} icon={<HeartIcon className="h-5 w-5 text-emerald-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Goals */}
        <GoalsCard
          goals={goals}
          updateGoal={updateGoal}
          updateGoalProgress={updateGoalProgress}
        />

        {/* Pomodoro Timer - wired to addFocusMinutes */}
        <PomodoroTimer addFocusMinutes={addFocusMinutes} />

        {/* Quick Notes - wired to Zustand quickNotes */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-lg">
              <span className="flex items-center gap-2">
                <Music className="h-4 w-4 text-pink-500" /> Quick Notes
              </span>
              {noteSaved && <span className="text-xs font-normal text-emerald-600">Saved</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TextareaQuick
              value={quickNotes}
              onChange={(e) => {
                setQuickNotes(e.target.value)
                setNoteSaved(false)
              }}
              onSave={() => {
                setNoteSaved(true)
                setTimeout(() => setNoteSaved(false), 2000)
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ label, value, completed, icon }: { label: string; value: number; completed?: number; icon: React.ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-plum-900">{completed !== undefined ? `${completed} / ${value}` : value}</p>
        </div>
        <div className="p-2 rounded-xl bg-pink-50 text-pink-600">{icon}</div>
      </div>
    </Card>
  )
}

function SaveIcon({ className }: { className?: string }) { return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 3" /></svg> }
function HeartIcon({ className }: { className?: string }) { return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> }
function CheckCircle2({ className }: { className?: string }) { return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> }

const PomodoroTimer: React.FC<{ addFocusMinutes: (minutes: number) => void }> = ({ addFocusMinutes }) => {
  const [seconds, setSeconds] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState<"work" | "break">("work")
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = window.setInterval(() => setSeconds((s) => s - 1), 1000)
    } else if (seconds === 0) {
      setIsRunning(false)
      const completedMinutes = 25
      addFocusMinutes(completedMinutes)
      setMode(mode === "work" ? "break" : "work")
      setSeconds(mode === "work" ? 5 * 60 : 25 * 60)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning, seconds, mode, addFocusMinutes])

  const mm = Math.floor(seconds / 60)
  const ss = seconds % 60

  return (
    <Card className="p-5">
      <div className="flex flex-col items-center gap-4">
        <div className="text-xs font-medium text-muted uppercase tracking-wider">Focus Timer</div>
        <div className="text-4xl font-mono font-bold text-plum-900">
          {mm.toString().padStart(2, "0")}:{ss.toString().padStart(2, "0")}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className={cn("font-medium", mode === "work" ? "text-pink-600" : "text-emerald-600")}>
            {mode === "work" ? "Work" : "Break"}
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant={isRunning ? "outline" : "pink"} size="sm" onClick={() => setIsRunning(!isRunning)}>
            {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" onClick={() => { setIsRunning(false); setSeconds(25 * 60); setMode("work") }}>
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => { setIsRunning(false); setSeconds(5 * 60); setMode("break") }}>
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

const TextareaQuick: React.FC<{
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  onSave: () => void
}> = ({ value, onChange, onSave }) => {
  return (
    <div className="flex items-start gap-3">
      <textarea
        value={value}
        onChange={onChange}
        placeholder="Jot down a quick thought..."
        className="flex-1 h-24 px-4 py-3 text-sm text-plum-900 border border-plum-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
      />
      <Button variant="pink" size="sm" onClick={onSave} disabled={!value.trim()}>
        Save
      </Button>
    </div>
  )
}

const SettingsPage: React.FC = () => {
  const {
    userName,
    setUserName,
    aiSettings,
    updateAISettings,
    quickNotes,
    tasks,
    journal,
    bookmarks,
    habits,
    goals,
  } = useStore()
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)
  const [showAiSettings, setShowAiSettings] = useState(false)
  const [draftUserName, setDraftUserName] = useState(userName)
  const [nameSaved, setNameSaved] = useState(false)
  const [draftProvider, setDraftProvider] = useState<"gemini" | "openai" | "none">(aiSettings.provider)
  const [draftEnabled, setDraftEnabled] = useState(aiSettings.enabled)
  const [draftApiKey, setDraftApiKey] = useState(aiSettings.apiKey)
  const [savedMsg, setSavedMsg] = useState(false)

  const handleExport = () => {
    setExporting(true)
    const data = {
      tasks,
      journal,
      bookmarks,
      habits,
      goals,
      quickNotes,
      exportedAt: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `planner-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setExporting(false)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string)
        const payload = parsed.state || parsed
        useStore.setState({
          tasks: payload.tasks || [],
          journal: payload.journal || [],
          bookmarks: payload.bookmarks || [],
          habits: payload.habits || [],
          goals: payload.goals || [],
          quickNotes: payload.quickNotes || "",
        })
        alert("Backup imported successfully!")
      } catch {
        alert("Invalid backup file")
      } finally {
        setImporting(false)
      }
    }
    reader.readAsText(file)
  }

  const openAiSettings = () => {
    setDraftProvider(aiSettings.provider)
    setDraftEnabled(aiSettings.enabled)
    setDraftApiKey(aiSettings.apiKey)
    setShowAiSettings(true)
  }

  const handleAiSettingsSave = () => {
    updateAISettings({
      provider: draftProvider,
      enabled: draftEnabled,
      apiKey: draftApiKey.trim(),
    })
    setShowAiSettings(false)
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2000)
  }

  return (
    <div className="max-w-md space-y-6">
      <h2 className="text-xl font-semibold text-plum-900 serif">Settings</h2>

      {/* User Name */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-medium text-plum-700">Your name</label>
          {nameSaved && <span className="text-xs text-emerald-600">Saved</span>}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={draftUserName}
            onChange={(e) => {
              setDraftUserName(e.target.value)
              setNameSaved(false)
            }}
            placeholder="Enter your name"
            className="flex-1 px-3 py-2 border border-plum-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <Button
            type="button"
            variant="pink"
            size="sm"
            onClick={() => {
              const trimmed = draftUserName.trim()
              if (!trimmed) return
              setUserName(trimmed)
              setNameSaved(true)
              setTimeout(() => setNameSaved(false), 2000)
            }}
          >
            Save
          </Button>
        </div>
      </div>

      {/* AI Companion Settings */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openAiSettings}
        >
          <Sun className="h-3.5 w-3.5 mr-1.5 text-pink-500" />
          Configure AI Companion
        </Button>
        {savedMsg && <span className="text-xs text-emerald-600">AI settings saved</span>}
      </div>

      {showAiSettings && (
        <div className="border border-plum-200 rounded-xl p-6 bg-white space-y-4">
          <h3 className="text-sm font-semibold text-plum-900 uppercase tracking-wider">AI Companion</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-plum-700 mb-1.5">Provider</label>
              <div className="flex gap-2">
                {(["none", "gemini", "openai"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setDraftProvider(p)}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs font-medium capitalize border transition-colors",
                      draftProvider === p
                        ? "bg-pink-500 text-white border-pink-500"
                        : "text-plum-600 border-plum-200 hover:bg-pink-50"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftEnabled}
                  onChange={(e) => setDraftEnabled(e.target.checked)}
                  className="rounded accent-pink-500"
                />
                <span className="text-sm text-plum-700">Enable AI features</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-plum-700 mb-1">API Key</label>
              <input
                type="password"
                value={draftApiKey}
                onChange={(e) => setDraftApiKey(e.target.value)}
                className="w-full px-3 py-2 border border-plum-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                placeholder="Enter your API key (BYOK)"
              />
              <p className="mt-1.5 text-xs text-muted">
                Bring Your Own Key — stored locally in your browser only.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowAiSettings(false)}>
              Cancel
            </Button>
            <Button type="button" variant="pink" onClick={handleAiSettingsSave}>
              Save
            </Button>
          </div>
        </div>
      )}

      {/* Data Backup */}
      <div className="border border-plum-200 rounded-xl p-6 bg-white">
        <h3 className="text-sm font-semibold text-plum-900 mb-4 uppercase tracking-wider">Data Backup</h3>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleExport} disabled={exporting} className="flex-1">
            {exporting ? "Exporting..." : "Export Data (JSON)"}
          </Button>
          <div className="relative flex-1">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="sr-only"
            />
            <button
              onClick={(e) => { e.stopPropagation(); const input = (e.currentTarget as HTMLElement).parentElement?.querySelector('input[type=file]') as HTMLInputElement | null; input?.click() }}
              className="w-full py-3 border border-plum-200 rounded-xl text-sm text-plum-700 hover:bg-pink-50 disabled:opacity-50"
              disabled={importing}
            >
              {importing ? "Importing..." : "Import Data (JSON)"}
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">
          Export saves all your tasks, journal entries, bookmarks, habits, and quick notes to a JSON file.
        </p>
      </div>
    </div>
  )
}