import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, formatDistanceToNow, parseISO, isToday, isYesterday, startOfDay, endOfDay, differenceInDays, formatISO } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  return format(parseISO(dateString), "MMM d, yyyy")
}

export function formatRelative(dateString: string): string {
  const date = parseISO(dateString)
  if (isToday(date)) return "Today"
  if (isYesterday(date)) return "Yesterday"
  return format(date, "MMM d")
}

export function formatTime(dateString: string | null): string {
  if (!dateString) return ""
  return format(parseISO(dateString), "h:mm a")
}

export function getDaysAgo(dateString: string): number {
  return differenceInDays(new Date(), parseISO(dateString))
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function formatDateInput(date: Date): string {
  return formatISO(date, { representation: "date" })
}

export function generateId(): string {
  return crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)
}
