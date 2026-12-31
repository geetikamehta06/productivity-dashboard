import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Plus, Trash2, Edit3, Target, Sparkles } from "lucide-react"
import { useStore } from "@/store"
import { Goal } from "@/types"
import { suggestGoalBreakdown } from "@/lib/ai"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Modal } from "@/components/ui/Modal"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { cn } from "@/lib/utils"

const goalSchema = z.object({
  title: z.string().min(1, "Goal title is required").max(200),
  type: z.enum(["daily", "weekly"]),
  target: z.number().min(1).default(3),
  current: z.number().min(0).default(0),
})

type GoalFormValues = z.infer<typeof goalSchema>

interface GoalsCardProps {
  goals?: Goal[]
  updateGoal?: (id: string, patch: Partial<Goal>) => void
  updateGoalProgress?: (id: string, progress: number) => void
}

export const GoalsCard: React.FC<GoalsCardProps> = () => {
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    updateGoalProgress,
    addTask,
    aiSettings,
  } = useStore()

  const [showModal, setShowModal] = useState(false)
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [suggestedTasks, setSuggestedTasks] = useState<string[]>([])

  const form = useForm<GoalFormValues>({
    defaultValues: { title: "", type: "daily", target: 3, current: 0 },
  })

  const openAddModal = () => {
    setEditingGoalId(null)
    setSuggestedTasks([])
    form.reset({ title: "", type: "daily", target: 3, current: 0 })
    setShowModal(true)
  }

  const openEditModal = (goal: Goal) => {
    setEditingGoalId(goal.id)
    setSuggestedTasks([])
    form.reset({
      title: goal.title,
      type: goal.type,
      target: goal.target,
      current: goal.current,
    })
    setShowModal(true)
  }

  const onSubmit = (values: GoalFormValues) => {
    const title = values.title.trim()
    if (!title) return

    if (editingGoalId) {
      updateGoal(editingGoalId, {
        title,
        type: values.type,
        target: Number(values.target) || 1,
        current: Number(values.current) || 0,
      })
    } else {
      addGoal({
        title,
        type: values.type,
        target: Number(values.target) || 1,
        current: Number(values.current) || 0,
        periodStart: new Date().toISOString().split("T")[0],
      })
      suggestedTasks.forEach((taskTitle) => {
        addTask({
          title: taskTitle,
          category: "Personal",
          priority: "Medium",
          dueDate: new Date().toISOString().split("T")[0],
          reminderTime: null,
        })
      })
    }

    setShowModal(false)
    setEditingGoalId(null)
    setSuggestedTasks([])
    form.reset()
  }

  const handleAiBreakdown = async () => {
    const title = form.getValues("title")?.trim()
    const type = form.getValues("type")
    if (!title) return
    setAiLoading(true)
    try {
      const result = await suggestGoalBreakdown(title, type, aiSettings)
      if (result.target > 0) {
        form.setValue("target", result.target)
      }
      setSuggestedTasks(result.suggestedTasks || [])
    } finally {
      setAiLoading(false)
    }
  }

  const goalType = form.watch("type")

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="h-5 w-5 text-pink-500" />
            Daily & Weekly Goals
          </CardTitle>
          <Button
            type="button"
            variant="pink"
            size="sm"
            onClick={openAddModal}
          >
            <Plus className="h-4 w-4 mr-1" /> Add Goal
          </Button>
        </CardHeader>

        <CardContent>
          {goals.length === 0 ? (
            <div className="text-center py-8 text-muted text-sm">
              <p>No goals yet. Add your first goal above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {goals.map((goal) => {
                const progress = goal.current || 0
                const target = goal.target || (goal.type === "daily" ? 3 : 7)
                const pct = Math.min(100, Math.round((progress / target) * 100))

                return (
                  <div
                    key={goal.id}
                    className="p-3 rounded-xl border border-plum-100 bg-pink-50/50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-plum-900 truncate">
                          {goal.title}
                        </div>
                        <div className="text-xs text-muted capitalize">
                          {goal.type} • {progress}/{target} ({pct}%)
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateGoalProgress(goal.id, Math.max(0, progress - 1))}
                          className="h-7 w-7 p-0 rounded-full text-plum-600"
                        >
                          -
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => updateGoalProgress(goal.id, progress + 1)}
                          className="h-7 w-7 p-0 rounded-full text-pink-600"
                        >
                          +
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(goal)}
                          className="h-7 w-7 p-0 rounded-full text-plum-600"
                          title="Edit goal"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteGoal(goal.id)}
                          className="h-7 w-7 p-0 rounded-full text-pink-500"
                          title="Delete goal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-pink-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-pink-500 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingGoalId ? "Edit Goal" : "New Goal"}
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Goal Title"
            placeholder="e.g., Write in journal every evening"
            {...form.register("title", { required: true })}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-plum-700">Frequency</label>
              <div className="flex gap-2">
                {(["daily", "weekly"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => form.setValue("type", t)}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs font-medium border capitalize transition-colors",
                      goalType === t
                        ? "bg-pink-50 text-pink-700 border-pink-300"
                        : "bg-white text-plum-600 border-plum-200 hover:bg-pink-50"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <Input
              label="Target Count"
              type="number"
              min={1}
              {...form.register("target", { valueAsNumber: true })}
            />
          </div>

          {!editingGoalId && aiSettings.enabled && (
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAiBreakdown}
                isLoading={aiLoading}
              >
                <Sparkles className="h-3.5 w-3.5 mr-1.5 text-pink-500" />
                AI Breakdown (Suggest Target & Starter Tasks)
              </Button>
              {suggestedTasks.length > 0 && (
                <div className="p-3 rounded-xl bg-pink-50 border border-pink-200 text-xs text-plum-700 space-y-1">
                  <div className="font-semibold">Starter tasks to be added to To-Do:</div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {suggestedTasks.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="pink">
              {editingGoalId ? "Save Changes" : "Create Goal"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
