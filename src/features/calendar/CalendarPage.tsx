import { useState, useMemo } from "react"
import { Calendar, CheckSquare, BookOpen, Clock } from "lucide-react"
import { useStore, Task, JournalEntry } from "@/store"
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday as isTodayFns } from "date-fns"
import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"

type CalendarView = "month" | "week" | "day"

interface DaySummary {
  date: string
  tasks: Task[]
  journal: JournalEntry[]
}

export const CalendarPage: React.FC = () => {
  const { tasks, journal } = useStore()
  const [view, setView] = useState<CalendarView>("month")
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  const monthStart = startOfMonth(selectedDate)
  const monthEnd = endOfMonth(selectedDate)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const daySummaries = useMemo(() => {
    return days.map((day) => {
      const dateStr = day.toISOString().split("T")[0]
      return {
        date: dateStr,
        tasks: tasks.filter((t) => t.dueDate === dateStr),
        journal: journal.filter((e) => e.createdAt.startsWith(dateStr)),
      }
    })
  }, [days, tasks, journal])

  const prevMonth = () => {
    const d = new Date(selectedDate)
    d.setMonth(d.getMonth() - 1)
    setSelectedDate(d)
  }

  const nextMonth = () => {
    const d = new Date(selectedDate)
    d.setMonth(d.getMonth() + 1)
    setSelectedDate(d)
  }

  const selectedSummary = daySummaries.find((s) => s.date === selectedDate.toISOString().split("T")[0])

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-plum-900 serif">Calendar</h1>
          <p className="text-muted text-sm">
            View your tasks and journal entries by date.
          </p>
        </div>
        <div className="flex gap-1">
          {["month", "week", "day"].map((v) => (
            <button
              key={v}
              onClick={() => setView(v as CalendarView)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                view === v
                  ? "bg-plum-900 text-white border-plum-900"
                  : "bg-white text-plum-600 border-plum-200 hover:bg-pink-50"
              )}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-plum-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-plum-900">
            {selectedDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={prevMonth}>
              <Calendar className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              <Clock className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-3">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="text-xs font-medium text-plum-600 text-center">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const summary = daySummaries.find((s) => s.date === day.toISOString().split("T")[0])
            const isCurrentMonth = day.getMonth() === selectedDate.getMonth()
            const isToday = isTodayFns(day)
            const isSelected = isSameDay(day, selectedDate)
            const taskCount = summary?.tasks.length ?? 0
            const journalCount = summary?.journal.length ?? 0
            const completedTasks = summary?.tasks.filter((t) => t.completed).length ?? 0

            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={cn(
                  "aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-sm transition-all",
                  !isCurrentMonth && "text-plum-300 bg-transparent",
                  isSelected && "bg-pink-500 text-white",
                  isToday && !isSelected && "ring-2 ring-pink-500",
                  isSelected && !isToday && "bg-pink-200 text-plum-900",
                  !isSelected && !isToday && "bg-white hover:bg-pink-50"
                )}
              >
                <div className={`text-${isSelected && !isToday ? "plum-900" : "plum-900"} font-medium`}>
                  {day.getDate()}
                </div>
                {(taskCount > 0 || journalCount > 0) && (
                  <div className="flex gap-0.5">
                    {taskCount > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: completedTasks === taskCount && taskCount > 0 ? "#10b981" : "#fb7185" }} />
                    )}
                    {journalCount > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {selectedSummary && (
          <div className="mt-6 pt-6 border-t border-plum-100">
            <h3 className="text-sm font-semibold text-plum-900 mb-3">
              {format(selectedDate, "EEEE, MMMM d")}
            </h3>
            <div className="space-y-3">
              {selectedSummary.tasks.length > 0 && (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckSquare className="h-4 w-4 text-indigo-600" />
                    <span className="text-sm font-medium text-plum-700">
                      {selectedSummary.tasks.length} task(s)
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedSummary.tasks.map((t) => (
                      <Badge
                        key={t.id}
                        variant={t.completed ? "secondary" : "default"}
                        className={cn("text-xs", t.completed ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "")}
                      >
                        {t.title}
                      </Badge>
                    ))}
                  </div>
                </>
              )}
              {selectedSummary.journal.length > 0 && (
                <>
                  <div className="flex items-center gap-2 mt-2 mb-1">
                    <BookOpen className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium text-plum-700">
                      {selectedSummary.journal.length} journal entr{'y'}{selectedSummary.journal.length > 1 ? "ies" : ""}
                    </span>
                  </div>
                </>
              )}
              {selectedSummary.tasks.length === 0 && selectedSummary.journal.length === 0 && (
                <p className="text-sm text-muted">Nothing scheduled for this date.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
