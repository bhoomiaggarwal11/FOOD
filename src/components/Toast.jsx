import { useAppContext } from '../context/AppContext'

export default function Toast() {
  const { toast } = useAppContext()
  if (!toast) return null

  return (
    <div
      className="toast-notification"
      style={{ background: toast.color }}
      role="alert"
      aria-live="polite"
    >
      {toast.msg}
    </div>
  )
}
