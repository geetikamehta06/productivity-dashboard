import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import type {
  Task,
  JournalEntry,
  Bookmark,
  Habit,
  Goal,
  TaskCategory,
  TaskPriority,
  TaskFilter,
} from "@/types"

export type { Task, JournalEntry, Bookmark, Habit, Goal, TaskCategory, TaskPriority, TaskFilter } from "@/types"

const STORAGE_KEY = "productivity-dashboard-v1"

const now = () => new Date().toISOString()
const id: () => string = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)

type DashboardState = {
  tasks: Task[]
  addTask: (task: Omit<Task, "id" | "createdAt">) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleTask: (id: string) => void
  setTaskFilter: (filter: TaskFilter) => void
  taskFilter: TaskFilter
  carryForward: (date: string) => void

  journal: JournalEntry[]
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt">) => void
  updateJournalEntry: (id: string, patch: Partial<JournalEntry>) => void
  deleteJournalEntry: (id: string) => void

  bookmarks: Bookmark[]
  addBookmark: (bookmark: Omit<Bookmark, "id" | "createdAt">) => void
  updateBookmark: (id: string, patch: Partial<Bookmark>) => void
  deleteBookmark: (id: string) => void
  toggleBookmarkRead: (id: string) => void

  habits: Habit[]
  addHabit: (habit: Omit<Habit, "id">) => void
  toggleHabit: (id: string, date: string) => void
  deleteHabit: (id: string) => void

  goals: Goal[]
  addGoal: (goal: Omit<Goal, "id">) => void
  updateGoal: (id: string, patch: Partial<Goal>) => void
  updateGoalProgress: (id: string, current: number) => void
  deleteGoal: (id: string) => void

  focusMinutes: number
  addFocusMinutes: (minutes: number) => void

  userName: string
  setUserName: (name: string) => void

  quickNotes: string
  setQuickNotes: (notes: string) => void

  aiSettings: {
    provider: "gemini" | "openai" | "none"
    apiKey: string
    enabled: boolean
    redactTags: string[]
  }
  updateAISettings: (patch: Partial<DashboardState["aiSettings"]>) => void
}

export const useStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      tasks: [],
      taskFilter: "all",
      userName: "Alex",
      setUserName: (name: string) => set({ userName: name }),

      quickNotes: "",
      setQuickNotes: (notes: string) => set({ quickNotes: notes }),

      aiSettings: {
        provider: "none",
        apiKey: "",
        enabled: false,
        redactTags: [],
      },
      updateAISettings: (patch) =>
        set((state) => ({
          aiSettings: { ...state.aiSettings, ...patch },
        })),

      updateGoal: (id: string, patch: Partial<Goal>) =>
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),

      addTask: (task) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            { ...task, id: id(), createdAt: now(), completed: false, completedAt: null },
          ],
        })),

      updateTask: (id, patch) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, ...patch } : t
          ),
        })),

      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: !t.completed,
                  completedAt: !t.completed ? now() : null,
                }
              : t
          ),
        })),

      setTaskFilter: (filter) => set({ taskFilter: filter }),

      carryForward: (date) => {
        const { tasks } = get()
        const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]
        const unfinished = tasks.filter(
          (t) => !t.completed && t.dueDate && t.dueDate < date && t.carriedFrom !== yesterday
        )
        unfinished.forEach((t) => {
          get().updateTask(t.id, {
            dueDate: date,
            carriedFrom: yesterday,
          })
        })
      },

      journal: [],
      addJournalEntry: (entry) =>
        set((state) => ({
          journal: [
            ...state.journal,
            { ...entry, id: id(), createdAt: now(), updatedAt: now() },
          ],
        })),

      updateJournalEntry: (id, patch) =>
        set((state) => ({
          journal: state.journal.map((e) =>
            e.id === id ? { ...e, ...patch, updatedAt: now() } : e
          ),
        })),

      deleteJournalEntry: (id) =>
        set((state) => ({ journal: state.journal.filter((e) => e.id !== id) })),

      bookmarks: [],
      addBookmark: (bookmark) =>
        set((state) => ({
          bookmarks: [
            ...state.bookmarks,
            { ...bookmark, id: id(), createdAt: now(), isRead: false, notes: "" },
          ],
        })),

      updateBookmark: (id, patch) =>
        set((state) => ({
          bookmarks: state.bookmarks.map((b) =>
            b.id === id ? { ...b, ...patch } : b
          ),
        })),

      deleteBookmark: (id) =>
        set((state) => ({ bookmarks: state.bookmarks.filter((b) => b.id !== id) })),

      toggleBookmarkRead: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.map((b) =>
            b.id === id ? { ...b, isRead: !b.isRead } : b
          ),
        })),

      habits: [],
      addHabit: (habit) =>
        set((state) => ({ habits: [...state.habits, { ...habit, id: id(), completions: {} }] })),

      toggleHabit: (id, date) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id
              ? {
                  ...h,
                  completions: {
                    ...h.completions,
                    [date]: !h.completions[date],
                  },
                }
              : h
          ),
        })),

      deleteHabit: (id) =>
        set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),

      goals: [],
      addGoal: (goal) =>
        set((state) => ({ goals: [...state.goals, { ...goal, id: id(), current: 0 }] })),

      updateGoalProgress: (id, current) =>
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, current } : g)),
        })),

      deleteGoal: (id) =>
        set((state) => ({ goals: state.goals.filter((g) => g.id !== id) })),

      focusMinutes: 0,
      addFocusMinutes: (minutes) =>
        set((state) => ({ focusMinutes: state.focusMinutes + minutes })),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const getFilteredTasks = (tasks: Task[], filter: TaskFilter): Task[] => {
  const today = new Date().toISOString().split("T")[0]
  return tasks.filter((task) => {
    if (filter === "completed") return task.completed
    if (filter === "overdue") return !task.completed && task.dueDate && task.dueDate < today
    if (filter === "pending") return !task.completed
    return true
  })
}

export const getCompletionRate = (tasks: Task[]): number => {
  if (tasks.length === 0) return 0
  const completed = tasks.filter((t) => t.completed).length
  return Math.round((completed / tasks.length) * 100)
}

export const getTasksByCategory = (tasks: Task[]): Record<TaskCategory, number> => {
  const counts: Record<TaskCategory, number> = {} as Record<TaskCategory, number>
  tasks.forEach((t) => {
    counts[t.category] = (counts[t.category] ?? 0) + 1
  })
  return counts
}

export const getTasksByPriority = (tasks: Task[]): Record<TaskPriority, number> => {
  const counts: Record<TaskPriority, number> = {} as Record<TaskPriority, number>
  tasks.forEach((t) => {
    counts[t.priority] = (counts[t.priority] ?? 0) + 1
  })
  return counts
}
