import en from '@/translations/en.json'
import es from '@/translations/es.json'
import ja from '@/translations/ja.json'
import ko from '@/translations/ko.json'
import vi from '@/translations/vi.json'
import zh from '@/translations/zh.json'

export const resources = {
  en: { translation: en },
  vi: { translation: vi },
  es: { translation: es },
  ko: { translation: ko },
  ja: { translation: ja },
  zh: { translation: zh },
} as const

export type Language = keyof typeof resources

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'es', label: 'Español' },
  { code: 'ko', label: '한국어' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '简体中文' },
]

export const FALLBACK_LANGUAGE: Language = 'en'

export const isSupportedLanguage = (code: unknown): code is Language =>
  typeof code === 'string' && code in resources
