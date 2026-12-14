import { FC } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import Animated, { FadeOut } from 'react-native-reanimated'

import { AppText } from '@/src/shared/components/AppText'
import { RoutesLoader } from '@/src/shared/components/RoutesLoader'
import { colors } from '@/src/theme/colors'
import { fontFamily } from '@/src/theme/typography'

import { MAP_BACKGROUND_COLOR } from '../constants'

interface MapLoadingOverlayProps {
  hasFailed: boolean
  onRetry: () => void
}

// Covers the map until its style and first tiles are in, so the user never
// sees an empty or half-drawn map; fades out once the map is ready
export const MapLoadingOverlay: FC<MapLoadingOverlayProps> = ({
  hasFailed,
  onRetry,
}) => {
  return (
    <Animated.View
      exiting={FadeOut.duration(250)}
      style={styles.overlay}
      pointerEvents='box-none'
    >
      {hasFailed ? (
        <View style={styles.error}>
          <AppText style={styles.errorText}>
            Не вдалось завантажити мапу
          </AppText>
          <Pressable
            onPress={onRetry}
            accessibilityRole='button'
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <AppText style={styles.retryLabel}>Спробувати ще раз</AppText>
          </Pressable>
        </View>
      ) : (
        <RoutesLoader label='Завантажуємо мапу…' />
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MAP_BACKGROUND_COLOR,
  },
  error: { alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  errorText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  retryButton: {
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 999,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  retryLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.white,
  },
})
