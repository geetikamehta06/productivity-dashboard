export type TaskPriority = "High" | "Medium" | "Low"
export type TaskCategory = "Work" | "Learning" | "Personal" | "Fitness" | "Other"
export type TaskFilter = "all" | "pending" | "completed" | "overdue"

export interface Task {
  id: string
  title: string
  category: TaskCategory
  priority: TaskPriority
  dueDate: string | null
  reminderTime: string | null
  completed?: boolean
  completedAt?: string | null
  carriedFrom?: string | null
  goalId?: string | null
}

export interface QuickNote {
  id: string
  content: string
  createdAt: string
}

export interface AISettings {
  provider: "gemini" | "openai" | "none"
  apiKey: string
  enabled: boolean
  redactTags: string[]
}

export interface JournalEntry {
  id: string
  title: string
  content: string
  mood: string | null
  tags: string[]
  gratitude: string[]
  highlights: string[]
  createdAt: string
  updatedAt: string
}

export interface Bookmark {
  id: string
  title: string
  url: string
  description: string
  category: string
  tags: string[]
  isRead: boolean
  source: "search" | "saved" | "manual"
  createdAt: string
  notes: string
}

export interface Habit {
  id: string
  name: string
  color: string
  completions: Record<string, boolean>
}

export interface Goal {
  id: string
  title: string
  type: "daily" | "weekly"
  target: number
  periodStart?: string
  current: number
}

export interface SearchResult {
  id: string
  title: string
  url: string
  snippet: string
  source: string
}

export interface DashboardStats {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  completionRate: number
  journalEntriesThisWeek: number
  habitsStreak: number
  focusMinutes: number
}

export const TASK_CATEGORIES: TaskCategory[] = ["Work", "Learning", "Personal", "Fitness", "Other"]
export const TASK_PRIORITIES: TaskPriority[] = ["High", "Medium", "Low"]

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  High: "bg-pink-500 text-white",
  Medium: "bg-amber-500 text-white",
  Low: "bg-emerald-500 text-white",
}

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  Work: "bg-indigo-100 text-indigo-700 border-indigo-200",
  Learning: "bg-blue-100 text-blue-700 border-blue-200",
  Personal: "bg-pink-100 text-pink-700 border-pink-200",
  Fitness: "bg-green-100 text-green-700 border-green-200",
  Other: "bg-gray-100 text-gray-700 border-gray-200",
}
