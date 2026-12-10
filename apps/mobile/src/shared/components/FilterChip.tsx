import { ComponentProps, FC } from 'react'

import { Pressable, StyleSheet } from 'react-native'

import { Feather } from '@expo/vector-icons'

import { AppText } from '@/src/shared/components/AppText'
import { colors } from '@/src/theme/colors'
import { typography } from '@/src/theme/typography'

type FeatherIconName = ComponentProps<typeof Feather>['name']

interface FilterChipProps {
  label: string
  icon?: FeatherIconName
  isActive: boolean
  onPress: () => void
}

export const FilterChip: FC<FilterChipProps> = ({
  label,
  icon,
  isActive,
  onPress,
}) => {
  return (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{ selected: isActive }}
      style={[styles.chip, isActive && styles.chipActive]}
      onPress={onPress}
    >
      {icon ? (
        <Feather
          name={icon}
          size={13}
          color={isActive ? colors.white : colors.textSecondary}
        />
      ) : null}
      <AppText style={[styles.label, isActive && styles.labelActive]}>
        {label}
      </AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 200,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.gray200,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: {
    fontFamily: typography.bodyMedium.fontFamily,
    fontSize: 13,
    color: colors.textSecondary,
  },
  labelActive: { color: colors.white },
})
