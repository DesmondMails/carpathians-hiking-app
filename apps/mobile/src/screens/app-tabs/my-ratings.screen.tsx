import { useEffect } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MyRatingsList } from '@/src/features/my-ratings/components'
import { useMyRatingsStore } from '@/src/features/my-ratings/store/my-ratings.store'
import { AppText } from '@/src/shared/components'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

export default function MyRatingsScreen() {
  const router = useRouter()
  const loadRatedRoutes = useMyRatingsStore((s) => s.loadRatedRoutes)

  useEffect(() => {
    loadRatedRoutes()
  }, [loadRatedRoutes])

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole='button'
          accessibilityLabel='Назад'
          hitSlop={12}
          style={styles.back}
          onPress={() => router.back()}
        >
          <Feather name='arrow-left' size={24} color={colors.textPrimary} />
        </Pressable>

        <AppText variant='h1' accessibilityRole='header'>
          Мої оцінки
        </AppText>
      </View>

      <MyRatingsList />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  header: {
    gap: spacing.lg,
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  back: {
    alignSelf: 'flex-start',
  },
})
