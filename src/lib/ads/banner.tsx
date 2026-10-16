import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads'

import { initAds } from './core'
import { adUnitId } from './units'

/** Adaptive banner; renders nothing until consent allows ads. */
export function AdBanner() {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    void initAds().then(setAllowed)
  }, [])

  if (!allowed) return null

  return (
    <View className="items-center">
      <BannerAd unitId={adUnitId('banner')} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} />
    </View>
  )
}
