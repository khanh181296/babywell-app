import * as Sharing from 'expo-sharing'
import { Share, type View } from 'react-native'
import { captureRef } from 'react-native-view-shot'

/** Share the card as an image when possible, otherwise as text */
export async function shareRecipe(card: React.RefObject<View | null>, message: string) {
  try {
    if (card.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(card, { format: 'png', quality: 1 })
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: message })
      return
    }
  } catch {
    // Fall back to text below
  }
  await Share.share({ message })
}
