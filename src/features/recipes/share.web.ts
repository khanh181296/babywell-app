import { Share, type View } from 'react-native'

export async function shareRecipe(_card: React.RefObject<View | null>, message: string) {
  await Share.share({ message })
}
