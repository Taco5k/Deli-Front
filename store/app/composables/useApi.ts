// The API localises names and descriptions from Accept-Language and reads the JWT from the
// Authorization header. Both helpers below send them.

function headers(): Record<string, string> {
  const { locale } = useLocale()
  const token = useCookie<string | null>('deli_token')
  return {
    'Accept-Language': locale.value,
    ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
  }
}

/** Reactive GET for page data. */
export function useApi<T>(
  path: string | (() => string),
  opts: { query?: Record<string, unknown> | Ref<Record<string, unknown>>; key?: string; lazy?: boolean } = {},
) {
  const config = useRuntimeConfig()
  const { locale } = useLocale()
  return useFetch<T>(path, {
    baseURL: config.public.apiBase,
    query: opts.query,
    lazy: opts.lazy,
    key: opts.key ? `${opts.key}:${locale.value}` : undefined,
    headers: computed(headers),
    watch: [locale],
  })
}

/** Imperative call for actions (login, add to cart, place order). Throws ApiError with the API's message. */
export async function api<T>(path: string, opts: { method?: string; body?: unknown; query?: Record<string, unknown> } = {}) {
  const config = useRuntimeConfig()
  try {
    return await $fetch<T>(path, {
      baseURL: config.public.apiBase,
      method: (opts.method ?? 'GET') as 'GET',
      body: opts.body as Record<string, unknown> | undefined,
      query: opts.query,
      headers: headers(),
    })
  } catch (err: unknown) {
    const e = err as { data?: { message?: string; title?: string } | string; statusCode?: number }
    const message = typeof e.data === 'object' ? e.data?.message ?? e.data?.title : undefined
    throw new ApiError(message ?? 'Something went wrong. Please try again.', e.statusCode)
  }
}

export class ApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message)
  }
}
