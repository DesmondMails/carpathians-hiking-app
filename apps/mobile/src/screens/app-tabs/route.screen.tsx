import { useEffect, useState } from 'react'

import { ScrollView, Share, StyleSheet, View } from 'react-native'

import { Image } from 'expo-image'
import { useLocalSearchParams, useRouter } from 'expo-router'

import { useAuth } from '@/src/features/auth/hooks/useAuth'
import {
  DescriptionBlock,
  ElevationChart,
  ControlsTop,
  HeroSection,
  InfoBlocks,
  PrimaryActions,
  RateRouteBlock,
  RouteIdentity,
  StatsRow,
} from '@/src/features/route/components'
import { useFeaturedPoisPolling } from '@/src/features/route/hooks/useFeaturedPoisPolling'
import { usePoiEnrichmentRetry } from '@/src/features/route/hooks/usePoiEnrichmentRetry'
import { useRoute } from '@/src/features/route/hooks/useRoute'
import { ensureGpxFile, shareGpxFile } from '@/src/features/route/utils/gpxFile'
import { buildRouteLink } from '@/src/features/route/utils/routeLink'
import { useSharedRouteRemovalStore } from '@/src/shared/store/route-removal-shared.store'
import { useSharedSavedRouteStore } from '@/src/shared/store/saved-shared.store'
import { toast } from '@/src/shared/store/toast.store'
import { colors } from '@/src/theme/colors'

export default function RouteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()

  const {
    featuredPoiMarkers,
    poiStatus,
    featuredPoisError,
    route,
    setActiveRouteId,
    loadRoute,
    loadGpxUrl,
    rateRoute,
  } = useRoute()
  const { user } = useAuth()

  const saveRoute = useSharedSavedRouteStore((s) => s.saveRoute)
  const unsaveRoute = useSharedSavedRouteStore((s) => s.unsaveRoute)
  const removeRoute = useSharedRouteRemovalStore((s) => s.removeRoute)

  const [scrollEnabled, setScrollEnabled] = useState(true)

  const handleSave = () => {
    if (!route) return

    if (route.isSaved) {
      unsaveRoute(route.id)

      return
    }

    saveRoute(route.id)
  }

  const handleDelete = async () => {
    if (!route) return

    await removeRoute(route.id)
  }

  const handleShare = async () => {
    if (!route) return

    const url = buildRouteLink(id)

    try {
      await Share.share({
        title: route.title,
        message: `${route.title}\n${url}`,
        url,
      })
    } catch (error) {
      console.error('Share failed', error)
      toast.error('Не вдалось поділитись маршрутом')
    }
  }

  const gpxFilename = route?.title ?? `route-${id}`

  const handleDownloadGpx = async () => {
    try {
      const file = await ensureGpxFile(gpxFilename, () => loadGpxUrl(id))

      await shareGpxFile(file, 'Збереження GPX файлу')

      toast.success('GPX файл завантажено')
    } catch (error) {
      console.error('GPX download failed', error)
      toast.error('Не вдалось завантажити GPX файл')
    }
  }

  const handleOpenExternal = async () => {
    try {
      const file = await ensureGpxFile(gpxFilename, () => loadGpxUrl(id))

      await shareGpxFile(file, 'Відкрити в додатку для карт')
    } catch (error) {
      console.error('GPX open failed', error)
      toast.error('Не вдалось відкрити GPX файл')
    }
  }

  const handleRate = async (rating: number) => {
    try {
      await rateRoute(id, rating)
    } catch (error) {
      console.error('Rate route failed', error)
      toast.error('Не вдалося зберегти оцінку')
    }
  }

  const handleEdit = () => {
    router.push({
      pathname: '/(modals)/routes/[id]/edit',
      params: { id },
    })
  }

  useEffect(() => {
    if (id) {
      setActiveRouteId(id)
      void loadRoute(id).catch(() => {
        toast.error('Не вдалося завантажити маршрут')
      })
    }
  }, [id, loadRoute, setActiveRouteId])

  useEffect(() => {
    const hasRouteImages = route && route?.imageUrls?.length > 0

    if (hasRouteImages) {
      Image.prefetch(route.imageUrls.slice(0, 2))
    }
  }, [route])

  const isOwner = route?.id === id && route.createdBy.id === user?.id

  usePoiEnrichmentRetry(id, isOwner)

  useFeaturedPoisPolling(id)

  if (!route || route.id !== id) return null

  return (
    <View style={styles.root}>
      <ControlsTop
        saved={route.isSaved}
        onSave={handleSave}
        onShare={handleShare}
        onDelete={isOwner ? handleDelete : undefined}
        onEdit={isOwner ? handleEdit : undefined}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        scrollEnabled={scrollEnabled}
        bounces={false}
      >
        <HeroSection
          route={route}
          previewPoiMarkers={featuredPoiMarkers}
          poiStatus={poiStatus}
          poiError={featuredPoisError}
        />

        <View style={styles.card}>
          <RouteIdentity route={route} />

          <StatsRow route={route} />

          <View style={styles.section}>
            <ElevationChart
              data={route.elevationProfile}
              elevationGainM={route.elevationGainM}
              totalDistanceM={route.distanceM}
              onInteractionStart={() => setScrollEnabled(false)}
              onInteractionEnd={() => setScrollEnabled(true)}
            />
          </View>

          <View style={styles.section}>
            <DescriptionBlock route={route} />
          </View>

          <View style={styles.section}>
            <InfoBlocks route={route} />
          </View>

          {!isOwner && (
            <View style={styles.section}>
              <RateRouteBlock myRating={route.myRating} onRate={handleRate} />
            </View>
          )}
        </View>
      </ScrollView>

      <PrimaryActions
        onDownloadGpx={handleDownloadGpx}
        onOpenExternal={handleOpenExternal}
        gpxAvailable={route.gpxAvailable}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    paddingBottom: 72,
  },
  card: {
    position: 'relative',
    backgroundColor: colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -30,
  },
  section: {
    paddingTop: 4,
  },
  sectionBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.gray100,
  },
})
