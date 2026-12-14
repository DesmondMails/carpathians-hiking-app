import { FC } from 'react'

import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

import { Feather } from '@expo/vector-icons'
import type { RouteMapFeatureProperties } from '@hiking/shared'

import { DiffBadge } from '@/src/features/explore/components/DiffBadge'
import { getDifficultyColor } from '@/src/features/explore/utills/diificulties-colors'
import { AppText } from '@/src/shared/components/AppText'
import { formatDistance } from '@/src/shared/formatters'
import { colors } from '@/src/theme/colors'
import { fontFamily } from '@/src/theme/typography'

import { formatRoutesCount } from '../utils'

interface MapRoutePickerProps {
  routes: RouteMapFeatureProperties[]
  onPick: (route: RouteMapFeatureProperties) => void
  onClose: () => void
}

// Shown when a tap lands on several overlapping lines: the user picks one
export const MapRoutePicker: FC<MapRoutePickerProps> = ({
  routes,
  onPick,
  onClose,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText style={styles.title}>
          Тут {formatRoutesCount(routes.length)}
        </AppText>
        <Pressable
          onPress={onClose}
          accessibilityRole='button'
          accessibilityLabel='Закрити список маршрутів'
          hitSlop={8}
          style={styles.closeButton}
        >
          <Feather name='x' size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {routes.map((route) => (
          <Pressable
            key={route.id}
            onPress={() => onPick(route)}
            accessibilityRole='button'
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.colorBar,
                {
                  backgroundColor: route.difficulty
                    ? getDifficultyColor(route.difficulty)
                    : colors.primary,
                },
              ]}
            />
            <View style={styles.rowText}>
              <AppText style={styles.routeTitle} numberOfLines={1}>
                {route.title}
              </AppText>
              <View style={styles.meta}>
                {route.difficulty && <DiffBadge difficulty={route.difficulty} />}
                <AppText style={styles.metaText}>
                  {formatDistance(route.distanceM)}
                </AppText>
                {!!route.region && (
                  <AppText style={styles.metaText} numberOfLines={1}>
                    {route.region}
                  </AppText>
                )}
              </View>
            </View>
            <Feather name='chevron-right' size={18} color={colors.gray400} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    paddingTop: 14,
    paddingBottom: 8,
    borderRadius: 16,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 19,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  title: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // About four rows; more scroll
  list: { maxHeight: 264 },
  listContent: { paddingHorizontal: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 12,
  },
  pressed: { backgroundColor: colors.gray100 },
  colorBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  rowText: { flex: 1, gap: 4 },
  routeTitle: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { flexShrink: 1, fontSize: 12, color: colors.gray500 },
})
