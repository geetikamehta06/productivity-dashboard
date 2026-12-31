import { getCompletionRate } from "@/store"
import type { Goal, Task, JournalEntry, Habit } from "@/types"

const AI_PROVIDERS = {
  gemini: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
  openai: "https://api.openai.com/v1/chat/completions",
}

interface StructuredJournalResult {
  title: string
  mood: string | null
  gratitude: string[]
  highlights: string[]
  tags: string[]
}

interface ReflectionPromptResult {
  prompts: string[]
}

interface GoalBreakdownResult {
  target: number
  suggestedTasks: string[]
}

interface WeeklyDigestResult {
  summary: string
  gratitudeThemes: string[]
  encouragement: string
}

/**
 * Calls the LLM API to structure a freeform journal entry.
 * Returns fallback values when AI is disabled or offline.
 */
export async function generateStructuredJournal(
  rawText: string,
  settings: { provider: "gemini" | "openai" | "none"; apiKey: string; enabled: boolean }
): Promise<StructuredJournalResult> {
  if (!settings.enabled || settings.provider === "none") {
    return {
      title: rawText.split("\n")[0] || "",
      mood: null,
      gratitude: [],
      highlights: [],
      tags: [],
    }
  }

  try {
    const provider = settings.provider === "gemini" ? "gemini" : "openai"

    if (provider === "gemini") {
      const geminiUrl = `${AI_PROVIDERS.gemini}?key=${settings.apiKey}`
      const prompt = `Given the following journal entry, extract and return a JSON object with these exact fields: title (short summary, max 100 chars), mood (one word or null), gratitude (array of up to 3 strings), highlights (array of up to 3 strings), tags (array of up to 5 strings). Return ONLY the JSON, no prose.

Journal entry: "${rawText}"`

      const geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
      })

      if (!geminiResponse.ok) {
        throw new Error("Gemini API error")
      }
      const geminiData = await geminiResponse.json()
      const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || ""
      const parsed = JSON.parse(text)
      return {
        title: parsed.title || rawText.split("\n")[0] || "",
        mood: parsed.mood ?? null,
        gratitude: parsed.gratitude || [],
        highlights: parsed.highlights || [],
        tags: parsed.tags || [],
      }
    } else {
      const openaiUrl = AI_PROVIDERS.openai
      const prompt = `Given the following journal entry, extract and return a JSON object with these exact fields: title (short summary, max 100 chars), mood (one word or null), gratitude (array of up to 3 strings), highlights (array of up to 3 strings), tags (array of up to 5 strings). Return ONLY the JSON, no prose.

Journal entry: "${rawText}"`

      const openaiResponse = await fetch(openaiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        }),
      })

      if (!openaiResponse.ok) {
        throw new Error("OpenAI API error")
      }
      const openaiData = await openaiResponse.json()
      const content = openaiData.choices?.[0]?.message?.content || ""
      const parsed = JSON.parse(content)
      return {
        title: parsed.title || rawText.split("\n")[0] || "",
        mood: parsed.mood ?? null,
        gratitude: parsed.gratitude || [],
        highlights: parsed.highlights || [],
        tags: parsed.tags || [],
      }
    }
  } catch (error) {
    console.error("AI structured journal error:", error)
    return {
      title: rawText.split("\n")[0] || "",
      mood: null,
      gratitude: [],
      highlights: [],
      tags: [],
    }
  }
}

/**
 * Calls the LLM to generate personalized reflection prompts based on context.
 * Returns default prompts when AI is disabled or offline.
 */
export async function generateReflectionPrompts(
  context: {
    mood?: string | null
    goals: Goal[]
    pendingTasks: Task[]
    recentEntries: JournalEntry[]
  },
  settings: { provider: "gemini" | "openai" | "none"; apiKey: string; enabled: boolean }
): Promise<ReflectionPromptResult> {
  if (!settings.enabled || settings.provider === "none") {
    return {
      prompts: [
        "What did I accomplish today?",
        "What did I learn today?",
        "What made me happy?",
        "What could I have done better?",
      ],
    }
  }

  try {
    const provider = settings.provider === "gemini" ? "gemini" : "openai"
    const apiKey = settings.apiKey
    const mood = context.mood || "neutral"

    if (provider === "gemini") {
      const geminiUrl = `${AI_PROVIDERS.gemini}?key=${apiKey}`
      const goalsSummary = context.goals
        .map((g) => `- ${g.title}: progress ${g.current}/${g.target}`)
        .join("\n") || "No active goals"

      const pendingSummary = context.pendingTasks
        .slice(0, 3)
        .map((t) => `- ${t.title}`)
        .join("\n") || "No pending tasks"

      const recentEntriesSummary = context.recentEntries
        .slice(0, 3)
        .map((e) => `- ${e.title}`)
        .join("\n") || "No recent entries"

      const prompt = `Based on the following context, generate 3-4 personalized reflection prompts for a daily journal. Consider the user's mood (${mood}), their active goals (${goalsSummary}), pending tasks (${pendingSummary}), and recent entries (${recentEntriesSummary}). Each prompt should be unique and thought-provoking. Return as a JSON array of strings.

Context: mood=${mood}, goals=[${goalsSummary}], pending=[${pendingSummary}], recent=[${recentEntriesSummary}]`

      const geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
      })

      if (!geminiResponse.ok) {
        throw new Error("Gemini API error")
      }
      const geminiData = await geminiResponse.json()
      const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || ""
      const parsed = JSON.parse(text)
      return { prompts: Array.isArray(parsed) ? parsed : [prompt] }
    } else {
      const openaiUrl = AI_PROVIDERS.openai
      const goalsSummary = context.goals
        .map((g) => `${g.title}: ${g.current}/${g.target}`)
        .join("; ") || "No active goals"

      const pendingSummary = context.pendingTasks
        .slice(0, 3)
        .map((t) => t.title)
        .join(", ") || "No pending tasks"

      const recentEntriesSummary = context.recentEntries
        .slice(0, 3)
        .map((e) => e.title)
        .join(", ") || "No recent entries"

      const prompt = `Based on the following context, generate 3-4 personalized reflection prompts for a daily journal. Consider the user's mood (${mood}), their active goals (${goalsSummary}), pending tasks (${pendingSummary}), and recent entries (${recentEntriesSummary}). Each prompt should be unique and thought-provoking. Return as a JSON array of strings.

Context: mood=${mood}, goals=[${goalsSummary}], pending=[${pendingSummary}], recent=[${recentEntriesSummary}]`

      const openaiResponse = await fetch(openaiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        }),
      })

      if (!openaiResponse.ok) {
        throw new Error("OpenAI API error")
      }
      const openaiData = await openaiResponse.json()
      const content = openaiData.choices?.[0]?.message?.content || ""
      const parsed = JSON.parse(content)
      return { prompts: Array.isArray(parsed) ? parsed : JSON.parse("[" + content + "]") }
    }
  } catch (error) {
    console.error("AI reflection prompts error:", error)
    return {
      prompts: [
        "What did I accomplish today?",
        "What did I learn today?",
        "What made me happy?",
        "What could I have done better?",
      ],
    }
  }
}

/**
 * Calls the LLM to break down a high-level goal into measurable targets and starter tasks.
 * Returns default values when AI is disabled or offline.
 */
export async function suggestGoalBreakdown(
  goalTitle: string,
  type: "daily" | "weekly",
  settings: { provider: "gemini" | "openai" | "none"; apiKey: string; enabled: boolean }
): Promise<GoalBreakdownResult> {
  if (!settings.enabled || settings.provider === "none") {
    const defaultTarget = type === "daily" ? 3 : 7
    return {
      target: defaultTarget,
      suggestedTasks: [
        `${type === "daily" ? "Complete" : "Progress"} main objective`,
        "Review and plan next steps",
        "Reflect on learnings",
      ],
    }
  }

  try {
    const provider = settings.provider === "gemini" ? "gemini" : "openai"
    const apiKey = settings.apiKey
    const typeLabel = type === "daily" ? "daily" : "weekly"

    if (provider === "gemini") {
      const geminiUrl = `${AI_PROVIDERS.gemini}?key=${apiKey}`
      const prompt = `Given the goal: "${goalTitle}". Break it down into a ${typeLabel} target (number) and 3-5 starter to-do items. Return ONLY a JSON object with "target" (number) and "suggestedTasks" (array of strings). No prose.

Goal: "${goalTitle}"`

      const geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
      })

      if (!geminiResponse.ok) {
        throw new Error("Gemini API error")
      }
      const geminiData = await geminiResponse.json()
      const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || ""
      const parsed = JSON.parse(text)
      return {
        target: parsed.target || (type === "daily" ? 3 : 7),
        suggestedTasks: Array.isArray(parsed.suggestedTasks)
          ? parsed.suggestedTasks
          : [
              `${typeLabel === "daily" ? "Complete" : "Progress"} main objective`,
              "Review and plan next steps",
              "Reflect on learnings",
            ],
      }
    } else {
      const openaiUrl = AI_PROVIDERS.openai
      const prompt = `Given the goal: "${goalTitle}". Break it down into a ${typeLabel} target (number) and 3-5 starter to-do items. Return ONLY a JSON object with "target" (number) and "suggestedTasks" (array of strings). No prose.

Goal: "${goalTitle}"`

      const openaiResponse = await fetch(openaiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        }),
      })

      if (!openaiResponse.ok) {
        throw new Error("OpenAI API error")
      }
      const openaiData = await openaiResponse.json()
      const content = openaiData.choices?.[0]?.message?.content || ""
      const parsed = JSON.parse(content)
      return {
        target: parsed.target || (type === "daily" ? 3 : 7),
        suggestedTasks: Array.isArray(parsed.suggestedTasks)
          ? parsed.suggestedTasks
          : [
              `${typeLabel === "daily" ? "Complete" : "Progress"} main objective`,
              "Review and plan next steps",
              "Reflect on learnings",
            ],
      }
    }
  } catch (error) {
    console.error("AI goal breakdown error:", error)
    const defaultTarget = type === "daily" ? 3 : 7
    return {
      target: defaultTarget,
      suggestedTasks: [
        `${type === "daily" ? "Complete" : "Progress"} main objective`,
        "Review and plan next steps",
        "Reflect on learnings",
      ],
    }
  }
}

/**
 * Calls the LLM to generate a weekly reflection digest.
 * Returns default values when AI is disabled or offline.
 */
export async function generateWeeklyDigest(
  data: {
    journal: JournalEntry[]
    goals: Goal[]
    tasks: Task[]
    habits: Habit[]
    focusMinutes: number
  },
  settings: { provider: "gemini" | "openai" | "none"; apiKey: string; enabled: boolean }
): Promise<WeeklyDigestResult> {
  if (!settings.enabled || settings.provider === "none") {
    const totalTasks = data.tasks.length
    const completedTasks = data.tasks.filter((t) => t.completed).length
    return {
      summary: `This week you completed ${completedTasks} of ${totalTasks} tasks and spent ${data.focusMinutes} minutes in focused work. Keep up the great work!`,
      gratitudeThemes: [],
      encouragement: "You're making progress—small steps add up over time.",
    }
  }

  try {
    const provider = settings.provider === "gemini" ? "gemini" : "openai"
    const apiKey = settings.apiKey

    if (provider === "gemini") {
      const geminiUrl = `${AI_PROVIDERS.gemini}?key=${apiKey}`

      const goalsSummary = data.goals
        .map((g) => `- ${g.title}: ${g.current}/${g.target}`)
        .join("\n") || "No goals set"

      const habitsSummary = data.habits
        .slice(0, 3)
        .map((h) => `- ${h.name}: ${Object.keys(h.completions).filter((d: string) => h.completions[d]).length} days streak`)
        .join("\n") || "No habits tracked"

      const taskStats = data.tasks.length
        ? `Completed ${data.tasks.filter((t: Task) => t.completed).length} of ${data.tasks.length} tasks`
        : "No tasks this week"

      const prompt = `Generate a concise weekly reflection digest (3-4 sentences) covering: 1) productivity summary focusing on ${taskStats}, 2) key gratitude themes from the journal entries, 3) habit progress highlighting ${habitsSummary}, 4) encouraging closing thought. Return as a JSON object with fields: "summary" (string), "gratitudeThemes" (array of strings), "encouragement" (string). No prose, just the JSON.

Journal count: ${data.journal.length}, Focus minutes: ${data.focusMinutes}`

      const geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
      })

      if (!geminiResponse.ok) {
        throw new Error("Gemini API error")
      }
      const geminiData = await geminiResponse.json()
      const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || ""
      const parsed = JSON.parse(text)
      return {
        summary: parsed.summary || "Keep pushing forward—every day counts!",
        gratitudeThemes: Array.isArray(parsed.gratitudeThemes) ? parsed.gratitudeThemes : [],
        encouragement: parsed.encouragement || "You're doing better than you think!",
      }
    } else {
      const openaiUrl = AI_PROVIDERS.openai

      const taskStats = data.tasks.length
        ? `Completed ${data.tasks.filter((t: Task) => t.completed).length} of ${data.tasks.length} tasks`
        : "No tasks this week"

      const prompt = `Generate a concise weekly reflection digest (3-4 sentences) covering: 1) productivity summary focusing on ${taskStats}, 2) key gratitude themes from the journal entries, 3) habit progress, 4) encouraging closing thought. Return as a JSON object with fields: "summary" (string), "gratitudeThemes" (array of strings), "encouragement" (string). No prose, just the JSON.

Journal count: ${data.journal.length}, Focus minutes: ${data.focusMinutes}`

      const openaiResponse = await fetch(openaiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        }),
      })

      if (!openaiResponse.ok) {
        throw new Error("OpenAI API error")
      }
      const openaiData = await openaiResponse.json()
      const content = openaiData.choices?.[0]?.message?.content || ""
      const parsed = JSON.parse(content)
      return {
        summary: parsed.summary || "Keep pushing forward—every day counts!",
        gratitudeThemes: Array.isArray(parsed.gratitudeThemes) ? parsed.gratitudeThemes : [],
        encouragement: parsed.encouragement || "You're doing better than you think!",
      }
    }
  } catch (error) {
    console.error("AI weekly digest error:", error)
    const totalTasks = data.tasks.length
    const completedTasks = data.tasks.filter((t: Task) => t.completed).length
    return {
      summary: `This week you completed ${completedTasks} of ${totalTasks} tasks and spent ${data.focusMinutes} minutes in focused work. Keep up the great work!`,
      gratitudeThemes: [],
      encouragement: "You're making progress—small steps add up over time.",
    }
  }
}

/**
 * Helper: gets the completion rate for tasks filtered by a category.
 * (Adapted from store helpers)
 */
export function getCategoryCompletionRate(
  tasks: Task[],
  category: string
): number {
  const categoryTasks = tasks.filter((t: Task) => t.category === category as any)
  if (categoryTasks.length === 0) return 0
  const completed = categoryTasks.filter((t: Task) => t.completed).length
  return Math.round((completed / categoryTasks.length) * 100)
}