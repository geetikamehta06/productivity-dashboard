import { useStore } from "@/store"
import { Goal } from "@/types"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Plus, Trash2, Edit3 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"

const goalSchema = z.object({
  title: z.string().min(1, "Goal title is required").max(200),
  type: z.enum(["daily", "weekly"]),
  target: z.number().default(7),
  current: z.number().default(0),
  periodStart: z.string().optional(),
})

type GoalFormValues = z.infer<typeof goalSchema>

interface GoalsCardProps {
  showAddGoal?: boolean
  setShowAddGoal?: (v: boolean) => void
  editingGoalId?: string
  setEditingGoalId?: (v: string) => void
  goals: Goal[]
  updateGoal: (id: string, patch: Partial<Goal>) => void
  updateGoalProgress: (id: string, progress: number) => void
}

export const GoalsCard: React.FC<GoalsCardProps> = ({
  showAddGoal,
  setShowAddGoal,
  editingGoalId,
  setEditingGoalId,
}) => {
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    updateGoalProgress,
  } = useStore()

  const {
    register,
    handleSubmit,
    formState,
  } = useForm<GoalFormValues>({
    defaultValues: { title: "", type: "daily", target: 7, current: 0 },
  })

  const handleAddGoal = (values: GoalFormValues) => {
    useStore().addGoal({
      title: values.title,
      type: values.type,
      target: values.target,
      current: values.current,
    })
    setShowAddGoal?.(false)
  }

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
<Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddGoal?.(true)}
              className="p-1.5 hover:bg-pink-50 rounded-full text-plum-600"
            >
              <Plus className="h-4 w-4" />
            </Button>
          Daily & Weekly Goals
        </CardTitle>
      </CardHeader>

      <CardContent>
        {goals.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <p>No goals yet. Add your first goal above.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const progress = goal.current || 0
              const target = goal.target || (goal.type === "daily" ? 3 : 7)

              return (
                <div
                  key={goal.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-plum-100 bg-plum-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-plum-900">
                      {goal.title}
                    </span>
                    <span className="text-xs text-plum-500">
                      {goal.type} • {progress}/{target}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateGoalProgress(goal.id, progress + 1)}
                      className="h-6 w-6 rounded-full flex items-center justify-center text-pink-600"
                    >
                      +
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateGoalProgress(goal.id, Math.max(0, progress - 1))}
                      className="h-6 w-6 rounded-full flex items-center justify-center text-pink-400"
                    >
                      -
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteGoal(goal.id)}
                      className="h-6 w-6 rounded-full text-pink-400 hover:bg-pink-50 p-1.5"
                      title="Delete goal"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingGoalId?.(goal.id)}
                      className="h-6 w-6 rounded-full text-plum-600 hover:bg-pink-50 p-1.5"
                      title="Edit goal"
                    >
                      <Edit3 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}