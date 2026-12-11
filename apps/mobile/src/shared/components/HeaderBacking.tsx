import { StyleSheet, View } from 'react-native'

import { colors } from '@/src/theme/colors'

export const HeaderBacking = () => (
  <View style={styles.overscrollFill} pointerEvents='none' />
)

const styles = StyleSheet.create({
  overscrollFill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '100%',
    height: 1000,
    backgroundColor: colors.background,
  },
})
