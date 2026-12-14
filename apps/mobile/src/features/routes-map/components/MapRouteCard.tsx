import { FC } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather, Ionicons } from '@expo/vector-icons'
import type { RouteMapFeatureProperties } from '@hiking/shared'

import { DiffBadge } from '@/src/features/explore/components/DiffBadge'
import { AppText } from '@/src/shared/components/AppText'
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatRating,
} from '@/src/shared/formatters'
import { colors } from '@/src/theme/colors'
import { fontFamily } from '@/src/theme/typography'

interface MapRouteCardProps {
  route: RouteMapFeatureProperties
  onOpen: () => void
  onClose: () => void
}

export const MapRouteCard: FC<MapRouteCardProps> = ({
  route,
  onOpen,
  onClose,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <AppText style={styles.title} numberOfLines={2}>
            {route.title}
          </AppText>
          {!!route.region && (
            <AppText style={styles.region} numberOfLines={1}>
              {route.region}
            </AppText>
          )}
        </View>
        <Pressable
          onPress={onClose}
          accessibilityRole='button'
          accessibilityLabel='Закрити картку маршруту'
          hitSlop={8}
          style={styles.closeButton}
        >
          <Feather name='x' size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.badgeRow}>
        {route.difficulty && <DiffBadge difficulty={route.difficulty} />}
        <View style={styles.ratingRow}>
          <Ionicons name='star' size={12} color='#f59e0b' />
          <AppText style={styles.ratingText}>
            {formatRating(route.rating, route.reviewCount)}
          </AppText>
        </View>
      </View>

      <View style={styles.metrics}>
        <AppText style={styles.metric}>{formatDistance(route.distanceM)}</AppText>
        <AppText style={styles.metric}>
          {formatElevation(route.elevationGainM)} набору
        </AppText>
        <AppText style={styles.metric}>
          ~{formatDuration(route.durationH)}
        </AppText>
      </View>

      <Pressable
        onPress={onOpen}
        accessibilityRole='button'
        style={({ pressed }) => [styles.openButton, pressed && styles.pressed]}
      >
        <AppText style={styles.openLabel}>Відкрити маршрут</AppText>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 19,
    elevation: 10,
  },
  header: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  titleWrap: { flex: 1, gap: 2 },
  title: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  region: { fontSize: 12, color: colors.gray500 },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 12, color: colors.gray500 },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.backgroundPrimary,
  },
  metric: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  openButton: {
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  openLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 15,
    color: colors.white,
  },
})
