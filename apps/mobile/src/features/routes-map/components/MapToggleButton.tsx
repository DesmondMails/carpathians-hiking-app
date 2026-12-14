import { FC } from 'react'

import { Pressable, StyleSheet } from 'react-native'

import { Feather } from '@expo/vector-icons'

import { AppText } from '@/src/shared/components/AppText'
import { colors } from '@/src/theme/colors'
import { fontFamily } from '@/src/theme/typography'

interface MapToggleButtonProps {
  label: string
  iconName: 'map' | 'list'
  accessibilityLabel: string
  onPress: () => void
}

// The dark floating pill that switches Explore between the list and the map
export const MapToggleButton: FC<MapToggleButtonProps> = ({
  label,
  iconName,
  accessibilityLabel,
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Feather name={iconName} size={18} color={colors.white} />
      <AppText style={styles.label}>{label}</AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 999,
    backgroundColor: colors.background,
    shadowColor: colors.background,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  pressed: { opacity: 0.85 },
  label: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 14,
    color: colors.white,
  },
})
