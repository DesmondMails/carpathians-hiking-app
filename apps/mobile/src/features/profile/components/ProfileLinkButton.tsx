import { ComponentProps, FC } from 'react'

import { Pressable, StyleSheet } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { Href, useRouter } from 'expo-router'

import { AppText } from '@/src/shared/components'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

interface ProfileLinkButtonProps {
  icon: ComponentProps<typeof Feather>['name']
  title: string
  route?: Href
}

export const ProfileLinkButton: FC<ProfileLinkButtonProps> = ({
  icon,
  title,
  route,
}) => {
  const router = useRouter()

  return (
    <Pressable
      accessibilityRole='button'
      onPress={route ? () => router.navigate(route) : undefined}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Feather name={icon} size={24} color={colors.textPrimary} />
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
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  title: {
    flex: 1,
  },
  pressed: {
    opacity: 0.65,
  },
})
