import { Toast as ToastType } from '../../types'

interface ToastContainerProps {
  toasts: ToastType[]
  removeToast: (id: string) => void
}

export default function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  if (toasts.length === 0) return null
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="flex items-start gap-3 px-4 py-3 border text-sm max-w-sm"
          style={{
            background: '#1D1D1B',
            borderColor: toast.type === 'error' ? '#ef4444' : toast.type === 'success' ? '#22c55e' : '#30302E',
            color: '#F1EEE7',
          }}
        >
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            style={{ color: '#A7A39C' }}
            className="hover:opacity-70 transition-opacity"
          >
            &#x2715;
          </button>
        </div>
      ))}
    </div>
  )
}
