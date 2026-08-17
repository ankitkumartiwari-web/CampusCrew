interface ConfirmDialogProps {
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  danger?: boolean
}

export default function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm',
  danger = false,
}: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }}>
      <div className="p-8 w-full max-w-md border" style={{ background: '#1D1D1B', borderColor: '#30302E' }}>
        <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'Playfair Display, serif', color: '#F1EEE7' }}>
          {title}
        </h3>
        <p className="mb-6 text-sm" style={{ color: '#A7A39C' }}>{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm border transition-opacity hover:opacity-70"
            style={{ borderColor: '#30302E', color: '#A7A39C' }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm border transition-opacity hover:opacity-80"
            style={{
              borderColor: danger ? '#ef4444' : '#F05A28',
              color: danger ? '#ef4444' : '#F05A28',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
