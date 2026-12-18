import { ref, watch, type Ref, type WatchSource } from 'vue'

/** Loads data, re-runs when the sources change, and exposes loading and error states. */
export function useQuery<T>(load: () => Promise<T>, sources: WatchSource[] = []) {
  const data = ref<T | null>(null) as Ref<T | null>
  const loading = ref(true)
  const error = ref<string | null>(null)

  async function run() {
    loading.value = true
    error.value = null
    try {
      data.value = await load()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Could not load data.'
    } finally {
      loading.value = false
    }
  }

  watch(sources, run, { immediate: true })
  return { data, loading, error, reload: run }
}
