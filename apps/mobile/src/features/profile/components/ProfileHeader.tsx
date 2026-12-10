import { useState } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Ellipse, G, Path } from 'react-native-svg'

import { AppText } from '@/src/shared/components'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

import { EditNameSheet } from './EditNameSheet'
import { useAuthStore } from '../../auth/store/auth.store'

const TITLE_ROW_HEIGHT = 44
// Space under the title row; the avatar overlaps the bottom half of it
const COVER_BODY_HEIGHT = 96
const AVATAR_SIZE = 88
const AVATAR_BORDER = 4
const AVATAR_OUTER_SIZE = AVATAR_SIZE + AVATAR_BORDER * 2

// Topographic contour lines drawn over the cover
const CONTOUR_PATHS = [
  'M-20 60 C60 20 120 90 200 50 S340 10 420 60',
  'M-20 90 C70 50 130 120 210 80 S340 40 420 90',
  'M-20 120 C80 80 140 150 220 110 S340 70 420 120',
  'M-20 150 C90 110 150 180 230 140 S350 100 420 150',
  'M-20 180 C100 140 160 210 240 170 S350 130 420 180',
  'M-20 210 C110 170 170 240 250 200 S360 160 420 210',
]

/**
 * Profile cover: dark banner with contour lines and a ridge, the avatar
 * overlapping onto the light screen background, name and email below it.
 */
export const ProfileHeader = () => {
  const { top } = useSafeAreaInsets()
  const user = useAuthStore((state) => state.user)
  const [isEditing, setIsEditing] = useState(false)

  const firstLetter = user?.name?.charAt(0).toUpperCase() ?? 'U'

  return (
    <View>
      <View
        style={[
          styles.cover,
          {
            paddingTop: top + spacing.sm,
            height: top + spacing.sm + TITLE_ROW_HEIGHT + COVER_BODY_HEIGHT,
          },
        ]}
      >
        <Svg
          width='100%'
          height='100%'
          viewBox='0 0 390 200'
          preserveAspectRatio='xMidYMid slice'
          style={StyleSheet.absoluteFill}
          accessibilityElementsHidden
          importantForAccessibility='no-hide-descendants'
        >
          <G fill='none' stroke={colors.primary} strokeOpacity={0.22} strokeWidth={1.5}>
            {CONTOUR_PATHS.map((d) => (
              <Path key={d} d={d} />
            ))}
            <Ellipse cx={300} cy={70} rx={38} ry={16} />
            <Ellipse cx={300} cy={70} rx={18} ry={7} />
          </G>
        </Svg>

        <Svg
          width='100%'
          height={64}
          viewBox='0 0 390 72'
          preserveAspectRatio='none'
          style={styles.ridge}
          accessibilityElementsHidden
          importantForAccessibility='no-hide-descendants'
        >
          <Path
            d='M0 72 V44 L38 22 L64 36 L104 8 L140 34 L170 24 L214 50 L250 18 L288 40 L320 28 L360 46 L390 34 V72 Z'
            fill={colors.backgroundDark}
          />
          <Path
            d='M0 72 V58 L52 40 L92 54 L150 34 L196 56 L246 42 L300 60 L344 46 L390 58 V72 Z'
            fill={colors.primary}
            fillOpacity={0.55}
          />
        </Svg>

        <View style={styles.titleRow}>
          <AppText
            variant='title'
            color={colors.textWhite}
            accessibilityRole='header'
          >
            Профіль
          </AppText>
        </View>
      </View>

      <View style={styles.avatar} accessible={false}>
        <AppText
          variant='h1'
          color={colors.primaryDark}
          style={styles.initial}
          maxFontSizeMultiplier={1.3}
          accessible={false}
        >
          {firstLetter}
        </AppText>
      </View>

      <View style={styles.userInfo}>
        <View style={styles.nameRow}>
          <AppText variant='h2' style={styles.name}>
            {user?.name ?? 'Невідомий мандрівник'}
          </AppText>

          <Pressable
            accessibilityRole='button'
            accessibilityLabel='Редагувати ім’я'
            hitSlop={6}
            onPress={() => setIsEditing(true)}
            style={({ pressed }) => [styles.editName, pressed && styles.pressed]}
          >
            <Feather name='edit-2' size={14} color={colors.primaryDark} />
          </Pressable>
        </View>

        <AppText color={colors.textSecondary} style={styles.email}>
          {user?.email}
        </AppText>
      </View>

      {isEditing && (
        <EditNameSheet
          currentName={user?.name ?? ''}
          onClose={() => setIsEditing(false)}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  cover: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
  },
  ridge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  titleRow: {
    height: TITLE_ROW_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: AVATAR_OUTER_SIZE,
    height: AVATAR_OUTER_SIZE,
    borderRadius: AVATAR_OUTER_SIZE / 2,
    borderWidth: AVATAR_BORDER,
    borderColor: colors.backgroundPrimary,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -AVATAR_OUTER_SIZE / 2,
    marginLeft: spacing.xxl,
  },
  initial: {
    fontSize: 40,
    lineHeight: 48,
  },
  userInfo: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flexShrink: 1,
  },
  editName: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  email: {
    fontSize: 13,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.65,
  },
})
