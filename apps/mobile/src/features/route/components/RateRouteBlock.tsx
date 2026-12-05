import { FC } from 'react'

import { StyleSheet, View } from 'react-native'

import { AppText } from '@/src/shared/components/AppText'
import { StarRating } from '@/src/shared/components/StarRating'
import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'
import { typography } from '@/src/theme/typography'

interface RateRouteBlockProps {
  myRating: number | null
  onRate: (rating: number) => void
}

export const RateRouteBlock: FC<RateRouteBlockProps> = ({
  myRating,
  onRate,
}) => (
  <View style={styles.container}>
    <AppText style={styles.sectionTitle}>Оцініть маршрут</AppText>

    <View style={styles.row}>
      <StarRating
        value={myRating ?? 0}
        onChange={onRate}
        size={36}
        justify
        accessibilityLabel='Ваша оцінка маршруту'
      />
    </View>
  </View>
)

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    width: '100%',
  },
  sectionTitle: {
    fontFamily: typography.h2.fontFamily,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  caption: {
    flexShrink: 1,
    fontFamily: typography.body.fontFamily,
    fontSize: 13,
    color: colors.textSecondary,
  },
})
