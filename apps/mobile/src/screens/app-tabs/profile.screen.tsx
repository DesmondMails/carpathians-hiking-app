import { useCallback } from 'react'

import { ScrollView, StyleSheet, View } from 'react-native'

import { useFocusEffect } from 'expo-router'
import { setStatusBarStyle } from 'expo-status-bar'

import {
  Logout,
  ProfileHeader,
  ProfileLinkButton,
} from '@/src/features/profile/components'
import { TAB_BAR_HEIGHT } from '@/src/shared/constants'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

// Not in the theme: amber tile for ratings, matches the star colour family
const RATINGS_ICON_BACKGROUND = '#fef3c7'
const RATINGS_ICON_COLOR = '#92400e'

export default function ProfileScreen() {
  // The cover is dark, so the status bar needs light content while focused
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light')

      return () => setStatusBarStyle('auto')
    }, [])
  )

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <ProfileHeader />

      <View style={styles.body}>
        <View style={styles.links}>
          <ProfileLinkButton
            icon='map'
            title='Мої маршрути'
            route='/profile/my-routes'
          />
          <ProfileLinkButton
            icon='star'
            title='Мої оцінки'
            route='/profile/my-ratings'
            iconBackground={RATINGS_ICON_BACKGROUND}
            iconColor={RATINGS_ICON_COLOR}
          />
        </View>

        <Logout />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  content: {
    flexGrow: 1,
    paddingBottom: TAB_BAR_HEIGHT + spacing.xxxl,
  },
  body: {
    flexGrow: 1,
    paddingHorizontal: spacing.xxl,
  },
  links: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
})
