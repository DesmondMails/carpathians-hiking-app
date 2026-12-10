import { ComponentProps, FC } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { Href, useRouter } from 'expo-router'

import { AppText } from '@/src/shared/components'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

interface ProfileLinkButtonProps {
  icon: ComponentProps<typeof Feather>['name']
  title: string
  route?: Href
  iconColor?: string
  iconBackground?: string
}

export const ProfileLinkButton: FC<ProfileLinkButtonProps> = ({
  icon,
  title,
  route,
  iconColor = colors.primaryDark,
  iconBackground = colors.primaryLight,
}) => {
  const router = useRouter()

  return (
    <Pressable
      accessibilityRole='button'
      onPress={route ? () => router.navigate(route) : undefined}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={[styles.iconTile, { backgroundColor: iconBackground }]}>
        <Feather name={icon} size={20} color={iconColor} />
      </View>
      <AppText variant='button' style={styles.title}>
        {title}
      </AppText>

      <Feather name='chevron-right' size={22} color={colors.gray400} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    backgroundColor: colors.surface,
    borderColor: colors.gray200,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
  },
  pressed: {
    opacity: 0.65,
  },
})
