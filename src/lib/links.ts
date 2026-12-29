import type { Locale } from '@/locales'

export const links = {
  portal: 'https://app.21id.uz',
  directory: 'https://21app.uz',
  docs: 'https://docs.21id.uz',
  status: 'https://status.21id.uz',
  source: 'https://github.com/21id',
}

/** The documentation has English and Russian pages. */
export const guide = (locale: Locale, page: string) => `${links.docs}/${locale === 'ru' ? 'ru' : 'en'}/${page}`
