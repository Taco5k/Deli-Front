import { reactive } from 'vue'

export const toasts = reactive<{ id: number; text: string; error: boolean }[]>([])

export function toast(text: string, error = false) {
  const id = Date.now() + Math.random()
  toasts.push({ id, text, error })
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id)
    if (i >= 0) toasts.splice(i, 1)
  }, 3500)
}

export function toastError(e: unknown) {
  toast(e instanceof Error ? e.message : 'Something went wrong.', true)
}
