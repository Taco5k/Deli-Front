const iqd = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export function formatIQD(value: number | null | undefined, locale: 'en' | 'ar' = 'en') {
  if (value == null) return ''
  return locale === 'ar' ? `${iqd.format(value)} د.ع` : `${iqd.format(value)} IQD`
}
