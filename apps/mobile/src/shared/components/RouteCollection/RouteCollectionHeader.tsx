import { FC } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'

import { AppText } from '@/src/shared/components/AppText'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'
import { typography } from '@/src/theme/typography'

import { DifficultyFilterChips } from './DifficultyFilterChips'
import type { DifficultyFilter, RouteCollectionStat } from './types'
import { HeaderBacking } from '../HeaderBacking'

const BACK_BUTTON_SIZE = 44

interface RouteCollectionHeaderProps {
  title: string
  stats: RouteCollectionStat[]
  difficulty: DifficultyFilter
  onDifficultyChange: (value: DifficultyFilter) => void
  onBack?: () => void
}

export const RouteCollectionHeader: FC<RouteCollectionHeaderProps> = ({
  title,
  stats,
  difficulty,
  onDifficultyChange,
  onBack,
}) => {
  const { top } = useSafeAreaInsets()

  return (
    <View>
      <HeaderBacking />

      <View style={[styles.hero, { paddingTop: top + spacing.sm }]}>
        <View style={styles.navRow}>
          {onBack ? (
            <Pressable
              accessibilityRole='button'
              accessibilityLabel='Назад'
              style={styles.navSide}
              onPress={onBack}
            >
              <Feather name='arrow-left' size={24} color={colors.textWhite} />
            </Pressable>
          ) : (
            <View style={styles.navSide} />
          )}

          <AppText
            variant='title'
            color={colors.textWhite}
            style={styles.title}
            numberOfLines={1}
            accessibilityRole='header'
          >
            {title}
          </AppText>

          {/* Mirrors the back slot so the title stays centred */}
          <View style={styles.navSide} />
        </View>

        <View style={styles.stats}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.stat}>
              <AppText
                variant='title'
                color={colors.textWhite}
                style={styles.statValue}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {stat.value}
              </AppText>
              <AppText style={styles.statLabel} numberOfLines={1}>
                {stat.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      <Svg
        width='100%'
        height={56}
        viewBox='0 0 390 72'
        preserveAspectRatio='none'
        style={styles.ridge}
        accessibilityElementsHidden
        importantForAccessibility='no-hide-descendants'
      >
        <Path
          d='M0 0 H390 V34 L360 46 L320 28 L288 40 L250 18 L214 50 L170 24 L140 34 L104 8 L64 36 L38 22 L0 44 Z'
          fill={colors.background}
        />
        <Path
          d='M0 72 V44 L38 22 L64 36 L104 8 L140 34 L170 24 L214 50 L250 18 L288 40 L320 28 L360 46 L390 34 V72 Z'
          fill={colors.backgroundDark}
        />
        <Path
          d='M0 72 V58 L52 40 L92 54 L150 34 L196 56 L246 42 L300 60 L344 46 L390 58 V72 Z'
          fill={colors.primary}
          fillOpacity={0.55}
        />
        <Path
          d='M0 72 V66 L70 58 L130 68 L200 60 L270 68 L330 62 L390 68 V72 Z'
          fill={colors.backgroundPrimary}
        />
      </Svg>

      <DifficultyFilterChips value={difficulty} onChange={onDifficultyChange} />
    </View>
  )
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: BACK_BUTTON_SIZE,
  },
  navSide: {
    width: BACK_BUTTON_SIZE,
    height: BACK_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  stat: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.backgroundDark,
  },
  statValue: {
    fontSize: 18,
    lineHeight: 24,
  },
  statLabel: {
    fontFamily: typography.body.fontFamily,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textLightGray,
  },
  ridge: {
    marginTop: -1,
  },
})
