import { useState } from "react"
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  Search,
  Clock,
  BarChart3,
  Settings,
  Menu,
  X,
  Heart,
  Pencil,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"

type Section = "dashboard" | "todos" | "journal" | "research" | "habits" | "calendar" | "insights" | "settings"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  activeSection: Section
  onSectionChange: (section: Section) => void
}

const sections: { id: Section; label: string; icon: React.FC<any> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "todos", label: "To-Do List", icon: CheckSquare },
  { id: "journal", label: "Journal", icon: BookOpen },
  { id: "research", label: "Research", icon: Search },
  { id: "habits", label: "Habits", icon: Heart },
  { id: "calendar", label: "Calendar", icon: Clock },
  { id: "insights", label: "Insights", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
]

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  activeSection,
  onSectionChange,
}) => {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-plum-100 shadow-xl transform transition-transform duration-300 flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-between px-6 py-5 border-b border-plum-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-pink-400 flex items-center justify-center text-white font-bold text-xs">
            P
          </div>
          <span className="font-bold text-xl text-plum-900 serif tracking-tight">Planner</span>
        </div>
        <button onClick={onClose} className="rounded-full p-1.5 hover:bg-pink-50 text-plum-400">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
        {sections.map((section) => {
          const isActive = activeSection === section.id
          return (
            <button
              key={section.id}
              onClick={() => {
                onSectionChange(section.id)
                onClose()
              }}
              className={cn(
                "flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-pink-50 text-plum-900 shadow-card border border-plum-100"
                  : "text-plum-600 hover:bg-pink-50 hover:text-plum-900"
              )}
            >
              <section.icon className="h-5 w-5" />
              {section.label}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

interface HeaderProps {
  onMenuClick: () => void
  userName?: string
  onNameChange?: (name: string) => void
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, userName = "There", onNameChange }) => {
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(userName)

  const displayName = userName.trim() || "There"

  const handleSave = () => {
    const trimmed = draftName.trim()
    if (trimmed && onNameChange) {
      onNameChange(trimmed)
    }
    setEditing(false)
  }

  return (
    <header className="px-6 py-4 bg-white/80 backdrop-blur border-b border-plum-100 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <button
          onClick={onMenuClick}
          className="rounded-full p-2 hover:bg-pink-50 text-plum-600 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex-1 flex justify-end">
          {editing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave()
                  if (e.key === "Escape") {
                    setDraftName(userName)
                    setEditing(false)
                  }
                }}
                placeholder="Enter your name"
                autoFocus
                className="px-3 py-1.5 text-sm text-plum-900 bg-white border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 w-40"
              />
              <button
                type="button"
                onClick={handleSave}
                className="p-1.5 rounded-full bg-pink-500 text-white hover:bg-pink-600 transition-colors"
                aria-label="Save name"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(userName)
                setEditing(true)
              }}
              className="group flex items-center gap-3 rounded-xl px-2 py-1 hover:bg-pink-50/80 transition-colors text-right"
              title="Click to edit your name"
            >
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-plum-900 flex items-center justify-end gap-1.5">
                  <span>{getGreeting()}, {displayName.split(" ")[0]}</span>
                  <Pencil className="h-3 w-3 text-plum-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                <p className="text-xs text-muted">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white font-medium text-sm shadow-soft">
                {displayName.charAt(0).toUpperCase()}
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
