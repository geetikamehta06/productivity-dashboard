import * as React from "react"
import { cn } from "@/lib/utils"

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "pink" | "outline" | "secondary"
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", children, ...props }, ref) => {
    const variants = {
      default: "bg-plum-900 text-white",
      pink: "bg-pink-500 text-white",
      outline: "border border-plum-200 bg-white text-plum-900",
      secondary: "bg-pink-100 text-plum-700",
    }

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Badge.displayName = "Badge"

export interface PriorityBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  priority: "High" | "Medium" | "Low"
}

export const PriorityBadge = React.forwardRef<HTMLSpanElement, PriorityBadgeProps>(
  ({ className, priority, ...props }, ref) => {
    const styles = {
      High: "bg-pink-500 text-white",
      Medium: "bg-amber-500 text-white",
      Low: "bg-emerald-500 text-white",
    }

    return (
      <span
        ref={ref}
        className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", styles[priority], className)}
        {...props}
      >
        {priority}
      </span>
    )
  }
)

PriorityBadge.displayName = "PriorityBadge"

export interface CategoryBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  category: string
}

export const CategoryBadge = React.forwardRef<HTMLSpanElement, CategoryBadgeProps>(
  ({ className, category, ...props }, ref) => {
    const styles: Record<string, string> = {
      Work: "bg-indigo-100 text-indigo-700 border-indigo-200",
      Learning: "bg-blue-100 text-blue-700 border-blue-200",
      Personal: "bg-pink-100 text-pink-700 border-pink-200",
      Fitness: "bg-green-100 text-green-700 border-green-200",
      Other: "bg-gray-100 text-gray-700 border-gray-200",
    }

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
          styles[category] || styles.Other,
          className
        )}
        {...props}
      >
        {category}
      </span>
    )
  }
)

CategoryBadge.displayName = "CategoryBadge"

export interface TagBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tag: string
  onRemove?: () => void
}

export const TagBadge = React.forwardRef<HTMLSpanElement, TagBadgeProps>(
  ({ className, tag, onRemove, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full border border-plum-200 bg-pink-50 text-plum-700 px-2.5 py-0.5 text-xs font-semibold",
        className
      )}
      {...props}
    >
      {tag}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="ml-1.5 -mr-1 text-plum-400 hover:text-pink-600 transition-colors"
        >
          ×
        </button>
      )}
    </span>
  )
)

TagBadge.displayName = "TagBadge"
