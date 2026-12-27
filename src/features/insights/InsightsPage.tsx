import { ResponsiveContainer, PieChart, Pie, Tooltip } from "recharts"
import { useStore, getCompletionRate, getTasksByCategory, getTasksByPriority } from "@/store"
import type { Task, TaskCategory, TaskPriority } from "@/types"
import { BarChart3, Clock, CheckCircle2, BookOpen } from "lucide-react"
import { formatRelative, cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"

export const InsightsPage: React.FC = () => {
  const { tasks, journal, habits, focusMinutes } = useStore()

  const completionRate = getCompletionRate(tasks)
  const completedTasks = tasks.filter((t) => t.completed).length
  const pendingTasks = tasks.filter((t) => !t.completed).length
  const totalTasks = tasks.length
  const journalEntries = journal.length

  const categoryCounts = getTasksByCategory(tasks)
  const priorityCounts = getTasksByPriority(tasks)

  const topCategories = Object.entries(categoryCounts)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  const CATEGORY_COLORS: Record<string, string> = {
    Work: "#ec4899",
    Learning: "#3b82f6",
    Personal: "#8b5cf6",
    Fitness: "#10b981",
    Other: "#9ca3af",
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-plum-900 serif">Weekly Insights</h1>
          <p className="text-muted text-sm">
            A look at your productivity this week.
          </p>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Completion Rate"
          value={completionRate + "%"}
          icon={<CheckCircle2 className="h-5 w-5" />}
          color="bg-pink-500"
        />
        <StatCard
          label="Tasks Completed"
          value={completedTasks}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          color="bg-emerald-50"
        />
        <StatCard
          label="Pending Tasks"
          value={pendingTasks}
          icon={<Clock className="h-5 w-5 text-amber-600" />}
          color="bg-amber-50"
        />
        <StatCard
          label="Focus Minutes"
          value={focusMinutes}
          icon={<Clock className="h-5 w-5 text-blue-600" />}
          color="bg-blue-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-pink-600" /> Tasks by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategories.map(([cat, count]) => ({
                      name: cat as string,
                      value: count,
                      fill: CATEGORY_COLORS[cat as string] || "#ec4899",
                    }))}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                  >
                    <Tooltip />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {topCategories.map(([cat, count]) => (
                <div key={cat} className="flex items-center justify-between text-sm">
                  <span className="text-plum-600">{cat}</span>
                  <Badge variant="secondary" className="text-[10px]">{count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tasks by Priority */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-pink-600" /> Priority Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {["High", "Medium", "Low"].map((priority) => {
                const count = priorityCounts[priority as TaskPriority] || 0
                const color = priority === "High" ? "#fb7185" : priority === "Medium" ? "#fbbf24" : "#86efac"
                return (
                  <div key={priority} className="flex items-center gap-3">
                    <Badge
                      variant={priority === "High" ? "default" : priority === "Medium" ? "outline" : "secondary"}
                      className={cn("text-xs w-16", priority === "High" ? "bg-pink-500 text-white" : priority === "Medium" ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-emerald-100 text-emerald-700 border-emerald-200")}
                    >
                      {priority}
                    </Badge>
                    <div className="flex-1 h-1.5 bg-plum-100 rounded-full overflow-hidden">
                      <div
                        className="h-full"
                        style={{ width: `${totalTasks > 0 ? (count / totalTasks) * 100 : 0}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="text-xs text-muted w-8">{count}</span>
                  </div>
                )
              })}
              <div className="mt-3 pt-3 border-t border-plum-100">
                <p className="text-xs text-muted">Total tasks: {totalTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-purple-600" /> Recent Journal Entries
          </CardTitle>
        </CardHeader>
        <CardContent>
          {journal.slice(0, 5).map((entry) => (
            <div key={entry.id} className="flex items-center justify-between p-3 bg-pink-50 rounded-xl mb-2 last:mb-0">
              <div>
                <div className="text-sm font-medium text-plum-900">{entry.title}</div>
                <div className="text-xs text-muted">{formatRelative(entry.createdAt)} • {entry.tags.join(", ") || "no tags"}</div>
              </div>
              <div className="text-xs text-plum-400">{entry.mood || ""}</div>
            </div>
          ))}
          {journal.length === 0 && (
            <p className="text-muted text-sm text-center py-4">No journal entries yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ReactNode
  color: string
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, color }) => (
  <Card className="bg-white">
    <CardContent className="pt-5 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-plum-900">{value}</p>
        </div>
        <div className={cn("p-2 rounded-xl", color)}>{icon}</div>
      </div>
    </CardContent>
  </Card>
)
