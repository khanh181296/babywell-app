import { LinearGradient } from 'expo-linear-gradient'
import type { PropsWithChildren } from 'react'
import { View } from 'react-native'

import { useThemeColors } from '@/lib/theme'

const DOTS = [
  { left: '8%', top: 10, size: 10 },
  { left: '30%', top: 54, size: 6 },
  { left: '62%', top: 8, size: 8 },
  { left: '86%', top: 40, size: 12 },
  { left: '74%', top: 78, size: 7 },
  { left: '46%', top: 86, size: 9 },
] as const

/** A peach-to-mint gradient card scattered with polka dots, like a bib */
export function DottedHeader({ children }: PropsWithChildren) {
  const { scheme } = useThemeColors()
  const colors: [string, string, string] =
    scheme === 'dark' ? ['#5A3328', '#5A4A24', '#244A3C'] : ['#FFC7AE', '#FFE7A3', '#BFEBD8']
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 32, overflow: 'hidden' }}
    >
      {DOTS.map((dot, index) => (
        <View
          key={index}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            borderRadius: dot.size,
            backgroundColor: '#FFFFFF',
            opacity: scheme === 'dark' ? 0.12 : 0.6,
          }}
        />
      ))}
      <View className="flex-row items-center gap-3 p-4">{children}</View>
    </LinearGradient>
  )
}
