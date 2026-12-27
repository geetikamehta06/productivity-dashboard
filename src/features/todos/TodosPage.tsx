import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useStore, Task, TaskCategory, TaskPriority, TaskFilter, getFilteredTasks, getCompletionRate } from "@/store"
import { TASK_CATEGORIES, TASK_PRIORITIES } from "@/types"
import { formatRelative, formatDate, cn } from "@/lib/utils"
import { Plus, Trash2, Edit3, Check, Calendar, Clock, Search, ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input, Select } from "@/components/ui/Input"
import { Badge, PriorityBadge, CategoryBadge } from "@/components/ui/Badge"
import { Modal } from "@/components/ui/Modal"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Textarea } from "@/components/ui/Input"

const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  category: z.enum(TASK_CATEGORIES as any) as z.ZodType<TaskCategory>,
  priority: z.enum(["High", "Medium", "Low"]),
  dueDate: z.string().optional().or(z.literal("")),
  reminderTime: z.string().optional().or(z.literal("")),
})

type TaskFormValues = z.infer<typeof taskSchema>

export const TodosPage: React.FC = () => {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    setTaskFilter,
    taskFilter,
    carryForward,
    focusMinutes,
    addFocusMinutes,
  } = useStore()

  const [showAdd, setShowAdd] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [viewDate, setViewDate] = useState(new Date().toISOString().split("T")[0])

  const filteredByFilter = getFilteredTasks(tasks, taskFilter)
  const filteredBySearch = filteredByFilter.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const completionRate = getCompletionRate(tasks)

  const form = useForm<TaskFormValues>({
    defaultValues: { title: "", category: "Personal", priority: "Medium", dueDate: "", reminderTime: "" },
  })

  const handleSubmit = (values: TaskFormValues) => {
    const taskData = {
      title: values.title,
      category: values.category as TaskCategory,
      priority: values.priority as TaskPriority,
      dueDate: values.dueDate || null,
      reminderTime: values.reminderTime || null,
    }
    if (editingId) {
      updateTask(editingId, taskData)
      setEditingId(null)
    } else {
      addTask(taskData)
    }
    form.reset()
    setShowAdd(false)
  }

  const handleEdit = (task: Task) => {
    form.reset({
      title: task.title,
      category: task.category,
      priority: task.priority,
      dueDate: task.dueDate || "",
      reminderTime: task.reminderTime || "",
    })
    setEditingId(task.id)
    setShowAdd(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this task?")) {
      deleteTask(id)
    }
  }

  const handleCarryForward = () => {
    carryForward(viewDate)
  }

  const pendingCount = tasks.filter((t) => !t.completed).length
  const completedCount = tasks.filter((t) => t.completed).length
  const overdueCount = tasks.filter((t) => {
    const today = new Date().toISOString().split("T")[0]
    return !t.completed && t.dueDate && t.dueDate < today
  }).length

  const prevDay = () => {
    const d = new Date(viewDate)
    d.setDate(d.getDate() - 1)
    setViewDate(d.toISOString().split("T")[0])
  }

  const nextDay = () => {
    const d = new Date(viewDate)
    d.setDate(d.getDate() + 1)
    setViewDate(d.toISOString().split("T")[0])
  }

  const todayStr = new Date().toISOString().split("T")[0]
  const isTodayView = viewDate === todayStr

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-plum-900 serif">To-Do List</h1>
          <p className="text-muted text-sm">
            {pendingCount} pending • {completedCount} completed{overdueCount > 0 ? ` • {overdueCount} overdue` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="pink" size="sm" onClick={() => setShowAdd(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Task
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <Card padding="sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-plum-700">Daily Completion</span>
          <span className="text-sm font-bold text-plum-900">{completionRate}%</span>
        </div>
        <div className="w-full bg-pink-100 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-pink-400 to-pink-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-muted mt-2">
          <span>{completedCount} of {tasks.length} tasks done</span>
          <span>{focusMinutes} min focused today</span>
        </div>
      </Card>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="flex-1">
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        </div>
        <div className="flex gap-1">
          {["all", "pending", "completed", "overdue"].map((f) => {
            const label = f.charAt(0).toUpperCase() + f.slice(1)
            return (
              <button
                key={f}
                onClick={() => setTaskFilter(f as TaskFilter)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                  taskFilter === f
                    ? "bg-plum-900 text-white border-plum-900"
                    : "bg-white text-plum-600 border-plum-200 hover:bg-pink-50"
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredBySearch.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-300 mb-3">
              <Check className="h-10 w-10 mx-auto opacity-50" />
            </div>
            <p className="text-muted text-sm">No tasks found</p>
            {taskFilter !== "all" && (
              <Button variant="outline" size="sm" onClick={() => setTaskFilter("all")}>
                Show all tasks
              </Button>
            )}
          </div>
        ) : (
          filteredBySearch.map((task) => {
            const isOverdue = !task.completed && task.dueDate && task.dueDate < todayStr
            return (
              <TaskItem
                key={task.id}
                task={task}
                isOverdue={Boolean(isOverdue)}
                onToggle={toggleTask}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )
          })
        )}
      </div>

      {/* Date Navigation & Carry Forward */}
      <div className="flex items-center justify-between pt-4 border-t border-plum-100">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={prevDay} disabled={isTodayView}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-plum-900">
            {formatDate(viewDate)}{isTodayView ? " (Today)" : ""}
          </span>
          <Button variant="outline" size="sm" onClick={nextDay}>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={handleCarryForward} disabled={pendingCount === 0}>
          <Clock className="h-4 w-4 mr-2" /> Carry Forward Unfinished
        </Button>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title={editingId ? "Edit Task" : "Add New Task"}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <Input
            label="Task Title"
            placeholder="What do you need to do?"
            {...form.register("title")}
            formError={form.formState.errors.title?.message}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              {...form.register("category")}
              formError={form.formState.errors.category?.message}
            >
              {TASK_CATEGORIES.map((cat: TaskCategory) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
            <Select
              label="Priority"
              {...form.register("priority")}
              formError={form.formState.errors.priority?.message}
            >
              {TASK_PRIORITIES.map((p: TaskPriority) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="date"
              label="Due Date"
              {...form.register("dueDate")}
              formError={form.formState.errors.dueDate?.message}
            />
            <Input
              type="time"
              label="Reminder"
              {...form.register("reminderTime")}
              formError={form.formState.errors.reminderTime?.message}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { form.reset(); setShowAdd(false); setEditingId(null) }}>
              Cancel
            </Button>
            <Button variant="pink" type="submit">
              {editingId ? "Save Changes" : "Create Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

interface TaskItemProps {
  task: Task
  isOverdue: boolean
  onToggle: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

const TaskItem: React.FC<TaskItemProps> = ({ task, isOverdue, onToggle, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <Card padding="none" className={cn("group border-l-4 transition-all", isOverdue ? "border-pink-500" : "border-transparent")}>
      <div className="flex items-center gap-3 p-4">
        <button
          onClick={() => onToggle(task.id)}
          className={cn(
            "rounded-full p-1.5 transition-all",
            task.completed
              ? "bg-emerald-500 text-white"
              : "bg-white border border-plum-200 hover:bg-pink-50"
          )}
          aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
        >
          {task.completed ? (
            <Check className="h-4 w-4" />
          ) : (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M1 5h12m-1 6v6m-6-6H6" />
            </svg>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <CategoryBadge category={task.category} />
            <PriorityBadge priority={task.priority} />
            {isOverdue && (
              <Badge variant="pink" className="text-xs">Overdue</Badge>
            )}
          </div>
          <div className={cn("text-sm leading-tight", task.completed ? "line-through text-gray-400" : "text-plum-900")}>
            {task.title}
          </div>
          {task.dueDate && (
            <div className="flex items-center gap-1 text-xs text-muted mt-1">
              <Calendar className="h-3 w-3" />
              <span>{formatRelative(task.dueDate)}</span>
              {task.reminderTime && (
                <>
                  <span>•</span>
                  <Clock className="h-3 w-3" />
                  <span>{new Date(task.reminderTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={(e) => { e.stopPropagation(); setIsEditing(true) }} className="p-1.5 hover:bg-pink-50 rounded-full text-plum-600" title="Edit">
            <Edit3 className="h-4 w-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(task.id) }} className="p-1.5 hover:bg-pink-50 rounded-full text-pink-600" title="Delete">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      {isEditing && (
        <div className="border-t border-plum-100 bg-pink-50/50 p-4">
          <input
            defaultValue={task.title}
            className="w-full bg-white border border-plum-200 rounded-lg px-3 py-2 text-sm text-plum-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
            onBlur={(e) => {
              onEdit({ ...task, title: e.target.value })
              setIsEditing(false)
            }}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    onEdit({ ...task, title: (e.target as HTMLInputElement).value })
                    setIsEditing(false)
                  }
                }}
            autoFocus
          />
        </div>
      )}
    </Card>
  )
}
