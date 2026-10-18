import * as StoreReview from 'expo-store-review'

import { captureError } from '../monitoring'
import { kvStorage } from '../storage'

const ASKED_KEY = 'review-asked'
const COOKS_BEFORE_ASKING = 3

/**
 * Asks once for a store rating, after the user has cooked a few dishes and is
 * likely happy with the app. The OS decides whether the prompt actually shows.
 */
export async function maybeAskForReview(dishesCooked: number) {
  if (dishesCooked < COOKS_BEFORE_ASKING || kvStorage.getString(ASKED_KEY)) return
  try {
    if (!(await StoreReview.hasAction())) return
    kvStorage.setString(ASKED_KEY, new Date().toISOString())
    await StoreReview.requestReview()
  } catch (error) {
    captureError(error, { area: 'review' })
  }
}
