import { auth } from './auth'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5152'

export type Paged<T> = { data: T[]; pagesCount: number; currentPage: number; totalCount: number }

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

type Query = Record<string, string | number | boolean | null | undefined>

export async function api<T>(path: string, opts: { method?: string; body?: unknown; query?: Query } = {}): Promise<T> {
  const url = new URL(path, BASE)
  for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v))

  const res = await fetch(url, {
    method: opts.method ?? 'GET',
    headers: {
      'Accept-Language': 'en',
      ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(auth.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  })

  if (res.status === 401) {
    auth.logout()
    throw new ApiError('Your session has ended. Sign in again.', 401)
  }
  const text = await res.text()
  const data = text ? safeJson(text) : undefined
  if (!res.ok) {
    const message =
      (data as { message?: string; title?: string })?.message ??
      (data as { title?: string })?.title ??
      (res.status === 403 ? 'Your role is not allowed to do this.' : 'Something went wrong. Try again.')
    throw new ApiError(message, res.status)
  }
  return data as T
}

function safeJson(text: string) {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
