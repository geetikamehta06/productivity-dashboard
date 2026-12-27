import { useState, useEffect, useRef } from "react"
import { Sidebar, Header } from "@/components/layout/Sidebar"
import { TodosPage } from "@/features/todos/TodosPage"
import { JournalPage } from "@/features/journal/JournalPage"
import { ResearchPage } from "@/features/research/ResearchPage"
import { HabitsPage } from "@/features/habits/HabitsPage"
import { CalendarPage } from "@/features/calendar/CalendarPage"
import { InsightsPage } from "@/features/insights/InsightsPage"
import { useStore } from "@/store"
import { Quote, Play, Pause, SkipForward, SkipBack, Music, Sun, Moon, BookOpen } from "lucide-react"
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
  const [userName] = useState("Alex")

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
        <Header onMenuClick={() => setSidebarOpen(true)} userName={userName} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-plum-900 serif mb-2">{sectionLabels[activeSection]}</h1>
            <p className="text-muted text-sm mb-8">Welcome back to your personal planner.</p>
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
  const { tasks, journal, bookmarks, habits } = useStore()
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [isDark, setIsDark] = useState(false)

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
            <p className={`text-xl font-serif italic text-${isDark ? "pink-100" : "plum-900"} leading-relaxed`}>
              “{QUOTES[quoteIndex].text}”
            </p>
            <p className={`mt-2 text-sm font-medium text-${isDark ? "pink-200" : "plum-700"}`}>
              — {QUOTES[quoteIndex].author}
            </p>
          </div>
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-full bg-white/80 hover:bg-white text-plum-600 transition-colors"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </Card>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Tasks" value={tasks.length} completed={tasks.filter((t) => t.completed).length} icon={<CheckCircle2 className="h-5 w-5 text-pink-600" />} />
        <StatCard label="Journal" value={journal.length} icon={<BookOpen className="h-5 w-5 text-purple-600" />} />
        <StatCard label="Bookmarks" value={bookmarks.length} icon={<SaveIcon className="h-5 w-5 text-blue-600" />} />
        <StatCard label="Habits" value={habits.length} icon={<HeartIcon className="h-5 w-5 text-emerald-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-500" /> Daily Goals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-plum-50 rounded-xl border border-plum-100">
              <span className="text-sm text-plum-700">Focus on today's priorities</span>
              <Badge variant="pink" className="text-xs">Set goals</Badge>
            </div>
            <div className="text-xs text-muted text-center py-2">
              Add daily goals from the To-Do tab to track progress here.
            </div>
          </CardContent>
        </Card>

        {/* Pomodoro Timer */}
        <PomodoroTimer />
      </div>

      {/* Quick Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Music className="h-4 w-4 text-pink-500" /> Quick Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TextareaQuick />
        </CardContent>
      </Card>

      <div className="text-center py-8">
        <p className="text-xs text-muted">Your personal digital planner • Built with care</p>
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

const PomodoroTimer: React.FC = () => {
  const [seconds, setSeconds] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [mode, setMode] = useState<"work" | "break">("work")
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = window.setInterval(() => setSeconds((s) => s - 1), 1000)
    } else if (seconds === 0) {
      setIsRunning(false)
      setMode(mode === "work" ? "break" : "work")
      setSeconds(mode === "work" ? 5 * 60 : 25 * 60)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning, seconds, mode])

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

const TextareaQuick: React.FC = () => {
  const [text, setText] = useState("")
  return (
    <div className="flex items-start gap-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Jot down a quick thought..."
        className="flex-1 h-24 px-4 py-3 text-sm text-plum-900 border border-plum-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
      />
      <Button variant="pink" size="sm" onClick={() => setText("")} disabled={!text.trim()}>
        Save
      </Button>
    </div>
  )
}

const SettingsPage: React.FC = () => {
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)

  const handleExport = () => {
    setExporting(true)
    const data = {
      tasks: JSON.parse(localStorage.getItem("productivity-dashboard-v1") || "{}"),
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
        localStorage.setItem("productivity-dashboard-v1", JSON.stringify(parsed.tasks || parsed))
        window.location.reload()
      } catch {
        alert("Invalid backup file")
      } finally {
        setImporting(false)
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="max-w-md space-y-6">
      <h2 className="text-xl font-semibold text-plum-900 serif">Settings</h2>
      <div className="space-y-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" className="rounded-full bg-pink-500" />
          <span className="text-sm text-plum-700">Enable notifications</span>
        </label>
      </div>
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
          Export saves all your tasks, journal entries, bookmarks, and habits to a JSON file.
        </p>
      </div>
    </div>
  )
}
