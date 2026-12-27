import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { createPortal } from "react-dom"

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className,
}) => {
  if (!isOpen) return null

  return createPortal(
    <>
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <div
          className={cn(
            "bg-white rounded-2xl shadow-2xl border border-plum-100 w-full max-w-lg max-h-[90vh] flex flex-col",
            className
          )}
        >
          {title && (
            <div className="flex items-center justify-between px-6 py-4 border-b border-plum-100">
              <h2 className="text-xl font-semibold text-plum-900 serif">{title}</h2>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 hover:bg-pink-100 text-plum-400 transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          )}
          <div className="px-6 py-4 overflow-y-auto">{children}</div>
        </div>
      </div>
    </>,
    document.body
  )
}

Modal.displayName = "Modal"
