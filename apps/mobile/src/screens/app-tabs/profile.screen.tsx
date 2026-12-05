import { ScrollView, StyleSheet, View } from 'react-native'

import { SafeAreaView } from 'react-native-safe-area-context'

import {
  ProfileInfo,
  Logout,
  ProfileLinkButton,
} from '@/src/features/profile/components'
import { AppText } from '@/src/shared/components'
import { TAB_BAR_HEIGHT } from '@/src/shared/constants'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppText variant='h1' style={styles.heading} accessibilityRole='header'>
          Профіль
        </AppText>

        <ProfileInfo />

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
          />
        </View>

        <Logout />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xxl,
    paddingTop: 32,
    paddingBottom: TAB_BAR_HEIGHT + spacing.xxl,
  },
  heading: {
    fontSize: 32,
    lineHeight: 40,
  },
  links: {
    marginTop: 36,
    gap: spacing.md,
  },
})
