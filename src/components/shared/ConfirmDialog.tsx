import clsx from 'clsx'
import { AlertTriangle } from 'lucide-react'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
  confirmVariant?: 'danger' | 'primary'
  confirmLabel?: string
  cancelLabel?: string
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmVariant = 'danger',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
}: ConfirmDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <div
            className={clsx(
              'w-10 h-10 rounded-full flex items-center justify-center',
              confirmVariant === 'danger' ? 'bg-red-100' : 'bg-sage-100'
            )}
          >
            <AlertTriangle
              className={clsx(
                'w-5 h-5',
                confirmVariant === 'danger' ? 'text-red-600' : 'text-sage-600'
              )}
            />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>

        <p className="text-sm text-gray-600 mb-6">{message}</p>

        <div className="flex gap-3">
          <button onClick={onCancel} className="btn btn-secondary flex-1">
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={clsx(
              'btn flex-1',
              confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary'
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
