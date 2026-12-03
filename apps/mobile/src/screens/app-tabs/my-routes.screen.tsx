import { useEffect } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

import { MyRoutesList } from '@/src/features/my-routes/components'
import { useMyRoutesStore } from '@/src/features/my-routes/store/my-routes.store'
import { AppText } from '@/src/shared/components'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

export default function MyRoutesScreen() {
  const router = useRouter()
  const loadMyRoutes = useMyRoutesStore((s) => s.loadMyRoutes)

  useEffect(() => {
    loadMyRoutes()
  }, [loadMyRoutes])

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
          Мої маршрути
        </AppText>
      </View>

      <MyRoutesList />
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
