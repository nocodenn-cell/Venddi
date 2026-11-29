import { useEffect, useId, useRef } from 'react'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Oculta o X padrão quando o conteúdo já tem o próprio botão de fechar. */
  showCloseButton?: boolean
}

export function Modal({ isOpen, onClose, title, description, children, size = 'md', showCloseButton = true }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  // Leva o foco para dentro do diálogo ao abrir (sem roubar o foco de um campo com autoFocus)
  // e devolve ao elemento que abriu ao fechar.
  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement)) {
      panel.focus({ preventScroll: true })
    }
    return () => {
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [isOpen])

  if (!isOpen) return null

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  }

  return (
    <div
      ref={overlayRef}
      className="enter-overlay fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-950/50 backdrop-blur-[2px] overflow-y-auto"
      onClick={(e) => e.target === overlayRef.current && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'enter-modal relative w-full bg-white shadow-xl ring-1 ring-gray-950/5 focus:outline-none',
          'rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto',
          sizeClasses[size]
        )}
      >
        {(title || description) && (
          <div className="border-b border-gray-200 px-6 py-4 pr-14">
            {title && <h2 id={titleId} className="text-lg font-semibold text-gray-900">{title}</h2>}
            {description && <p id={descriptionId} className="mt-1 text-sm text-gray-500">{description}</p>}
          </div>
        )}
        {showCloseButton && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="pressable absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        )}
        <div className={cn('p-6', showCloseButton && !title && !description && 'pt-14')}>{children}</div>
      </div>
    </div>
  )
}
