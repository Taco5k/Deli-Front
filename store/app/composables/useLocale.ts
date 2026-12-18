import { messages, type MessageKey } from '~/utils/messages'

export type Locale = 'en' | 'ar'

export function useLocale() {
  const locale = useCookie<Locale>('locale', { default: () => 'en', sameSite: 'lax' })
  const dir = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

  function t(key: MessageKey, vars?: Record<string, string | number>) {
    let text: string = messages[locale.value][key] ?? messages.en[key]
    if (vars) for (const [k, v] of Object.entries(vars)) text = text.replace(`{${k}}`, String(v))
    return text
  }

  function toggle() {
    locale.value = locale.value === 'ar' ? 'en' : 'ar'
  }

  return { locale, dir, t, toggle }
}
