import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads'

import { initAds, useAdsEnabled } from './core'
import { adUnitId } from './units'

/** Adaptive banner; renders nothing until consent allows ads. */
export function AdBanner() {
  const [allowed, setAllowed] = useState(false)
  const enabled = useAdsEnabled((state) => state.enabled)

  useEffect(() => {
    void initAds().then(setAllowed)
  }, [])

  if (!allowed || !enabled) return null

  return (
    <View className="items-center">
      <BannerAd unitId={adUnitId('banner')} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  )
}
