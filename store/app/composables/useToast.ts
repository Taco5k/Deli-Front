type Toast = { id: number; text: string; kind: 'ok' | 'error' }

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])
  function show(text: string, kind: Toast['kind'] = 'ok') {
    const id = Date.now() + Math.random()
    toasts.value.push({ id, text, kind })
    setTimeout(() => (toasts.value = toasts.value.filter((t) => t.id !== id)), 3500)
  }
  return { toasts, show }
}
