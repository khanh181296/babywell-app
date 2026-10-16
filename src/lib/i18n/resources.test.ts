import { resources } from './resources'

/** Flatten keys and fold i18next plural suffixes, so "count_one/_other" count as one key */
function keys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  )
}
const normalize = (list: string[]) =>
  [...new Set(list.map((key) => key.replace(/_(zero|one|two|few|many|other)$/, '')))].sort()

describe('translations', () => {
  const english = normalize(keys(resources.en.translation))

  it.each(Object.keys(resources).filter((language) => language !== 'en'))(
    '%s has exactly the English keys',
    (language) => {
      const translated = normalize(keys(resources[language as keyof typeof resources].translation))
      expect(translated).toEqual(english)
    },
  )

  it('every language has an "other" plural form wherever English pluralizes', () => {
    for (const [language, { translation }] of Object.entries(resources)) {
      const all = keys(translation)
      const plurals = all.filter((key) => key.endsWith('_other'))
      const english = keys(resources.en.translation).filter((key) => key.endsWith('_other'))
      expect({ language, plurals: plurals.sort() }).toEqual({ language, plurals: english.sort() })
    }
  })
})
