export interface ToastItem {
  id: number
  title: string
  description?: string
  variant: 'default' | 'success' | 'error'
}

let counter = 0

export function useToast() {
  const toasts = useState<ToastItem[]>('thesisflow-toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function show(title: string, description?: string, variant: ToastItem['variant'] = 'default') {
    const id = ++counter
    toasts.value.push({ id, title, description, variant })
    if (import.meta.client) {
      setTimeout(() => dismiss(id), 4000)
    }
  }

  return {
    toasts,
    dismiss,
    success: (title: string, description?: string) => show(title, description, 'success'),
    error: (title: string, description?: string) => show(title, description, 'error'),
    info: (title: string, description?: string) => show(title, description, 'default'),
  }
}
