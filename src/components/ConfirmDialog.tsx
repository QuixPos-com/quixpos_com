import { useEffect, useId, useRef } from 'preact/hooks'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Bestätigen',
  cancelLabel = 'Abbrechen',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || typeof window === 'undefined') return
    if (open && !dialog.open) {
      dialog.returnValue = ''
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleClose = () => {
    const dialog = dialogRef.current
    if (!dialog) return
    const result = dialog.returnValue
    dialog.returnValue = ''
    if (result === 'confirm') {
      onConfirm()
    } else {
      onCancel()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      class="blog-confirm-dialog"
      aria-labelledby={headingId}
      onClose={handleClose}
    >
      <div class="blog-confirm-inner">
        <h1 id={headingId} class="blog-confirm-title">
          {title}
        </h1>
        <p class="blog-confirm-message">{message}</p>
        <form method="dialog" class="blog-confirm-actions">
          <button type="submit" value="cancel" class="acc-btn secondary" autoFocus>
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            class={danger ? 'acc-btn blog-btn-danger' : 'acc-btn'}
          >
            {confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  )
}
