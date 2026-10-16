import { Platform } from 'react-native'

import { Env, isDev } from '@/lib/env'

// Google's official test unit IDs (https://developers.google.com/admob/android/test-ads)
const TEST = {
  banner: {
    android: 'ca-app-pub-3940256099942544/9214589741',
    ios: 'ca-app-pub-3940256099942544/2435281174',
  },
  rewarded: {
    android: 'ca-app-pub-3940256099942544/5224354917',
    ios: 'ca-app-pub-3940256099942544/1712485313',
  },
  interstitial: {
    android: 'ca-app-pub-3940256099942544/1033173712',
    ios: 'ca-app-pub-3940256099942544/4411468910',
  },
}

const REAL = {
  banner: { android: Env.ADMOB_BANNER_ANDROID, ios: Env.ADMOB_BANNER_IOS },
  rewarded: { android: Env.ADMOB_REWARDED_ANDROID, ios: Env.ADMOB_REWARDED_IOS },
  interstitial: { android: Env.ADMOB_INTERSTITIAL_ANDROID, ios: Env.ADMOB_INTERSTITIAL_IOS },
}

export type AdFormat = keyof typeof TEST

/** Test ads in development or until real IDs are configured, never real ads while developing. */
export function adUnitId(format: AdFormat) {
  const platform = Platform.OS === 'ios' ? 'ios' : 'android'
  const real = REAL[format][platform]
  return !isDev && real ? real : TEST[format][platform]
}
