// Thin wrapper over useFetch that points at the API and sends the current language.
// The API localises names and descriptions based on Accept-Language.
export function useApi<T>(path: string | (() => string), opts: { query?: Record<string, unknown>; key?: string } = {}) {
  const config = useRuntimeConfig()
  const { locale } = useLocale()
  return useFetch<T>(path, {
    baseURL: config.public.apiBase,
    query: opts.query,
    key: opts.key ? `${opts.key}:${locale.value}` : undefined,
    headers: computed(() => ({ 'Accept-Language': locale.value })),
    watch: [locale],
  })
}

export type Paged<T> = {
  data: T[]
  pagesCount: number
  currentPage: number
  totalCount: number
}
