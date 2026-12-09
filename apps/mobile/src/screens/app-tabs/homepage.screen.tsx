import { useCallback, useEffect } from 'react'

import { ScrollView, StyleSheet, View } from 'react-native'

import { useRouter } from 'expo-router'

import {
  HomapageHero,
  HomepageContent,
} from '@/src/features/homepage/components'
import { useHomepage } from '@/src/features/homepage/hooks/useHomepage'
import { AppSearch } from '@/src/shared/components/AppSearch'
import { useUserLocation } from '@/src/shared/hooks'

export default function HomepageScreen() {
  const { location, isLoading: isLocationLoading } = useUserLocation()
  const { loadHomePageData } = useHomepage()

  const router = useRouter()

  const handleSearchPress = () => {
    router.push('/explore')
  }

  const handleLoadHomePageData = useCallback(() => {
    if (isLocationLoading) {
      return
    }

    const params = {
      latitude: location?.coords.latitude,
      longitude: location?.coords.longitude,
    }

    loadHomePageData(params)
  }, [loadHomePageData, location?.coords, isLocationLoading])

  useEffect(() => {
    handleLoadHomePageData()
  }, [handleLoadHomePageData])

  return (
    <View style={styles.root}>
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <HomapageHero />

        <AppSearch
          editable={false}
          placeholder='Відкрийте для себе нову пригоду'
          preIconName='search'
          postIconName='sliders'
          onSearchPress={handleSearchPress}
        />

        <HomepageContent />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f7f7f7',
  },
})
