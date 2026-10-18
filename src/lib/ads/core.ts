import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency'
import { Platform } from 'react-native'
import mobileAds, {
  AdEventType,
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  InterstitialAd,
  RewardedAd,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads'
import { create } from 'zustand'

import { captureError } from '@/lib/monitoring'

import { adUnitId } from './units'

/** Set by the app; Plus members never see ads */
export const useAdsEnabled = create<{ enabled: boolean }>(() => ({ enabled: true }))
export const setAdsEnabled = (enabled: boolean) => useAdsEnabled.setState({ enabled })

let ready: Promise<boolean> | null = null
const startedAt = Date.now()
let lastInterstitialAt = 0

/**
 * Consent first (UMP: GDPR/US states), then the iOS tracking prompt, then the SDK.
 * Safe to call many times; resolves false when ads must not be requested.
 */
export function initAds() {
  ready ??= (async () => {
    try {
      const consent = await AdsConsent.gatherConsent()
      if (!consent.canRequestAds) return false
      if (Platform.OS === 'ios') await requestTrackingPermissionsAsync()
      await mobileAds().initialize()
      return true
    } catch (error) {
      captureError(error, { scope: 'ads.init' })
      return false
    }
  })()
  return ready
}

/** Show the rewarded ad. Resolves true only when the user earned the reward. */
export async function showRewardedAd(): Promise<boolean> {
  if (!(await initAds())) return false
  const ad = RewardedAd.createForAdRequest(adUnitId('rewarded'))
  return new Promise((resolve) => {
    let earned = false
    const unsubscribe = [
      ad.addAdEventListener(RewardedAdEventType.LOADED, () => void ad.show()),
      ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
        earned = true
      }),
      ad.addAdEventListener(AdEventType.CLOSED, () => finish(earned)),
      ad.addAdEventListener(AdEventType.ERROR, () => finish(false)),
    ]
    const timeout = setTimeout(() => finish(false), 15_000)
    function finish(result: boolean) {
      clearTimeout(timeout)
      unsubscribe.forEach((off) => off())
      resolve(result)
    }
    ad.load()
  })
}

const INTERSTITIAL_GAP_MS = 4 * 60_000
const INTERSTITIAL_GRACE_MS = 2 * 60_000

let interstitial: InterstitialAd | null = null
let interstitialReady = false

/** Loads an interstitial ahead of a natural break, so it can show instantly or not at all */
export async function prepareInterstitial() {
  if (interstitial || !useAdsEnabled.getState().enabled) return
  if (!(await initAds())) return
  const ad = InterstitialAd.createForAdRequest(adUnitId('interstitial'))
  interstitial = ad
  const reset = () => {
    if (interstitial === ad) interstitial = null
    interstitialReady = false
    offs.forEach((off) => off())
  }
  const offs = [
    ad.addAdEventListener(AdEventType.LOADED, () => {
      if (interstitial === ad) interstitialReady = true
    }),
    ad.addAdEventListener(AdEventType.ERROR, reset),
    ad.addAdEventListener(AdEventType.CLOSED, reset),
  ]
  ad.load()
}

/**
 * Full-screen ad at natural breaks (after cooking), at most every 4 minutes and
 * never in the first 2 minutes of a session. It only shows if it was already
 * loaded, so an ad never pops up late over another screen (AdMob policy).
 */
export function maybeShowInterstitial() {
  const now = Date.now()
  if (
    !useAdsEnabled.getState().enabled ||
    now - startedAt < INTERSTITIAL_GRACE_MS ||
    now - lastInterstitialAt < INTERSTITIAL_GAP_MS ||
    !interstitial ||
    !interstitialReady
  ) {
    return
  }
  lastInterstitialAt = now
  interstitialReady = false
  void interstitial.show()
}

/** Settings entry for users in regions that require it (GDPR) */
export async function privacyOptionsRequired() {
  try {
    const info = await AdsConsent.getConsentInfo()
    return (
      info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    )
  } catch {
    return false
  }
}

export async function showPrivacyOptions() {
  await AdsConsent.showPrivacyOptionsForm().catch((error) =>
    captureError(error, { scope: 'ads.privacy' }),
  )
}
