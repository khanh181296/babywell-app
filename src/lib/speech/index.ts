import * as Speech from 'expo-speech'

const cache = new Map<string, string | undefined>()

function score(voice: Speech.Voice, locale: string) {
  const id = voice.identifier.toLowerCase()
  let points = 0
  if (voice.language.toLowerCase() === locale.toLowerCase()) points += 4
  if (id.includes('premium')) points += 3
  if (voice.quality === Speech.VoiceQuality.Enhanced || id.includes('enhanced')) points += 2
  // Android network voices go silent offline, so keep to voices stored on the phone
  if (id.includes('network')) points -= 5
  if (id.includes('compact') || id.includes('eloquence')) points -= 2
  return points
}

/** The most natural voice installed for `locale`, or undefined to let the system choose */
export async function bestVoice(locale: string): Promise<string | undefined> {
  if (cache.has(locale)) return cache.get(locale)
  let pick: string | undefined
  try {
    const prefix = (locale.split('-')[0] ?? locale).toLowerCase()
    const voices = (await Speech.getAvailableVoicesAsync()).filter((voice) =>
      voice.language.toLowerCase().replace('_', '-').startsWith(prefix),
    )
    pick = voices.sort((a, b) => score(b, locale) - score(a, locale))[0]?.identifier
  } catch {
    pick = undefined
  }
  cache.set(locale, pick)
  return pick
}
