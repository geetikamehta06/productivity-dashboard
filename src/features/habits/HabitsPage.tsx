import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  Heart,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Flame,
  Calendar,
} from "lucide-react"
import { useStore, Habit } from "@/store"
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, formatISO } from "date-fns"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"

const habitSchema = z.object({
  name: z.string().min(1, "Habit name is required").max(100),
  color: z.string().default("#ec4899"),
})

type HabitFormValues = z.infer<typeof habitSchema>

const HABIT_COLORS = ["#ec4899", "#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"]

export const HabitsPage: React.FC = () => {
  const {
    habits,
    addHabit,
    toggleHabit,
    deleteHabit,
  } = useStore()

  const [showForm, setShowForm] = useState(false)
  const today = new Date().toISOString().split("T")[0]

  const form = useForm<HabitFormValues>({
    defaultValues: { name: "", color: "#ec4899" },
  })

  const handleSubmit = (values: HabitFormValues) => {
    addHabit({ name: values.name, color: values.color, completions: {} })
    form.reset({ name: "", color: "#ec4899" })
    setShowForm(false)
  }

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this habit?")) {
      deleteHabit(id)
    }
  }

  const getStreak = (habit: Habit): number => {
    const dates = Object.keys(habit.completions).filter((d) => habit.completions[d]).sort()
    if (dates.length === 0) return 0
    let streak = 0
    let checkDate = new Date()
    while (true) {
      const d = formatISO(checkDate, { representation: "date" })
      if (dates.includes(d)) {
        streak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }
    return streak
  }

  const getCompletionRate = (habit: Habit): number => {
    const dates = Object.keys(habit.completions)
    if (dates.length === 0) return 0
    const completed = dates.filter((d) => habit.completions[d]).length
    return Math.round((completed / dates.length) * 100)
  }

  const weekDays = eachDayOfInterval({
    start: startOfWeek(new Date(), { weekStartsOn: 1 }),
    end: endOfWeek(new Date(), { weekStartsOn: 1 }),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-plum-900 serif">Habits</h1>
          <p className="text-muted text-sm">
            Build routines that stick. Track your daily streaks.
          </p>
        </div>
        <Button variant="pink" size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Habit
        </Button>
      </div>

      {habits.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-gray-300 mb-4">
            <Heart className="h-12 w-12 mx-auto opacity-50" />
          </div>
          <h3 className="text-lg font-medium text-plum-900 mb-2">No habits yet</h3>
          <p className="text-muted text-sm">Add your first habit to start tracking.</p>
          <Button variant="pink" onClick={() => setShowForm(true)}>Add Habit</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              streak={getStreak(habit)}
              completionRate={getCompletionRate(habit)}
              weekDays={weekDays}
              onToggle={(date) => toggleHabit(habit.id, date)}
              onEdit={() => {
                form.reset({ name: habit.name, color: habit.color })
                setShowForm(true)
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="New Habit">
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <Input
            label="Habit Name"
            placeholder="e.g. Morning meditation, Read 20 pages, Exercise"
            {...form.register("name")}
            formError={form.formState.errors.name?.message}
          />
          <div className="space-y-2">
            <label className="block text-xs font-medium text-plum-700">Color</label>
            <div className="flex gap-2">
              {HABIT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => form.setValue("color", color)}
                  className={cn(
                    "w-8 h-8 rounded-full border transition-all",
                    form.getValues("color") === color
                      ? "ring-2 ring-plum-900 ring-offset-2"
                      : "border-plum-200 hover:border-pink-400",
                    `bg-${color}`
                  )}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { form.reset(); setShowForm(false) }}>
              Cancel
            </Button>
            <Button variant="pink" type="submit">Create Habit</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

interface HabitCardProps {
  habit: Habit
  streak: number
  completionRate: number
  weekDays: Date[]
  onToggle: (date: string) => void
  onEdit: () => void
  onDelete: (id: string) => void
}

const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  streak,
  completionRate,
  weekDays,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const isCompletedToday = !!habit.completions[new Date().toISOString().split("T")[0]]

  return (
    <Card className="hover:shadow-card transition-shadow group">
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-plum-900">{habit.name}</h3>
            <div className="flex items-center gap-1.5 text-xs text-muted mt-1">
              <span className="flex items-center gap-1">
                <Flame className="h-3 w-3" />
                {streak} day streak
              </span>
              <span className="text-plum-400">•</span>
              <span>{completionRate}% this week</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onToggle(new Date().toISOString().split("T")[0]) }}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                isCompletedToday
                  ? "bg-emerald-500 text-white shadow-md"
                  : "bg-white border border-plum-200 text-plum-400 hover:bg-pink-50 hover:text-pink-600"
              )}
              aria-label={isCompletedToday ? "Mark incomplete" : "Mark complete"}
            >
              {isCompletedToday ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
            </button>
            <button onClick={(e) => { e.stopPropagation(); onEdit() }} className="p-1.5 hover:bg-pink-50 text-plum-600 rounded-full" title="Edit">
              <Edit3 className="h-4 w-4" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(habit.id) }} className="p-1.5 hover:bg-pink-50 text-pink-600 rounded-full" title="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-1">
          {weekDays.map((day) => {
            const dayStr = formatISO(day, { representation: "date" })
            const completed = !!habit.completions[dayStr]
            const isToday = isSameDay(day, new Date())
            return (
              <button
                key={dayStr}
                onClick={() => onToggle(dayStr)}
                className={cn(
                  "w-6 h-6 rounded-full transition-all",
                  completed
                    ? "bg-pink-500 text-white"
                    : isToday
                      ? "border border-plum-300 bg-white"
                      : "border-transparent bg-plum-50"
                )}
                aria-label={format(day, "EEE")}
              />
            )
          })}
        </div>
      </div>
    </Card>
  )
}
