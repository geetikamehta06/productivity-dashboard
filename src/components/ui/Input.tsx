import * as React from "react"
import { cn } from "@/lib/utils"

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  formError?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, formError, id, ...props }, ref) => {
    const err = error || formError
    return (
      <div className="w-full space-y-1">
        {label && (
          <label className="block text-sm font-medium text-plum-700" htmlFor={id}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "flex h-10 w-full rounded-full border border-plum-200 bg-white px-4 py-2 text-sm text-plum-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:cursor-not-allowed disabled:opacity-50",
            err && "border-pink-500 focus:ring-pink-500",
            className
          )}
          {...props}
        />
        {err && <p className="text-xs text-pink-600">{err}</p>}
      </div>
    )
  }
)

Input.displayName = "Input"

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  formError?: string
  rows?: number
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, formError, id, rows = 4, ...props }, ref) => {
    const err = error || formError
    return (
      <div className="w-full space-y-1">
        {label && (
          <label className="block text-sm font-medium text-plum-700" htmlFor={id}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={cn(
            "flex w-full rounded-xl border border-plum-200 bg-white px-4 py-3 text-sm text-plum-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:cursor-not-allowed disabled:opacity-50",
            err && "border-pink-500 focus:ring-pink-500",
            className
          )}
          {...props}
        />
        {err && <p className="text-xs text-pink-600">{err}</p>}
      </div>
    )
  }
)

Textarea.displayName = "Textarea"

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  formError?: string
  children: React.ReactNode
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, formError, id, children, ...props }, ref) => {
    const err = error || formError
    return (
      <div className="w-full space-y-1">
        {label && (
          <label className="block text-sm font-medium text-plum-700" htmlFor={id}>
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={cn(
            "flex h-10 w-full rounded-full border border-plum-200 bg-white px-4 py-2 text-sm text-plum-900 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 disabled:cursor-not-allowed disabled:opacity-50",
            err && "border-pink-500 focus:ring-pink-500",
            className
          )}
          {...props}
        >
          {children}
        </select>
        {err && <p className="text-xs text-pink-600">{err}</p>}
      </div>
    )
  }
)

Select.displayName = "Select"
