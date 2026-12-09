import { FC, useState } from 'react'

import { Pressable, StyleSheet, View } from 'react-native'

import { Feather, Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { ConfirmDeleteModal } from '@/src/shared/components'
import { colors } from '@/src/theme/colors'

interface ControlsTopProps {
  onSave: () => void
  onShare: () => void
  onEdit?: () => void
  onDelete?: () => Promise<void>
  saved: boolean
}

export const ControlsTop: FC<ControlsTopProps> = ({
  onSave,
  onShare,
  onEdit,
  onDelete,
  saved,
}) => {
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false)
  const [isRouteDeleting, setIsRouteDeleting] = useState(false)

  const { top } = useSafeAreaInsets()

  const router = useRouter()

  const confirmRemoveRoute = async () => {
    if (!onDelete) return

    setIsRouteDeleting(true)

    try {
      await onDelete()

      setIsDeleteModalVisible(false)

      handleRouteBack()
    } catch {
      setIsDeleteModalVisible(false)
    } finally {
      setIsRouteDeleting(false)
    }
  }

  const handleRouteBack = () => {
    if (!router.canGoBack()) {
      router.push('/(app)/(tabs)/explore')

      return
    }

    router.back()
  }

  return (
    <View style={[styles.topRow, { paddingTop: top + 10 }]}>
      <Pressable style={styles.iconBtn} onPress={handleRouteBack} hitSlop={8}>
        <Feather name='arrow-left' size={18} color={colors.textWhite} />
      </Pressable>

      <View style={styles.rightCluster}>
        {onEdit ? (
          <Pressable style={styles.iconBtn} onPress={onEdit} hitSlop={8}>
            <Feather name='edit-2' size={16} color={colors.textWhite} />
          </Pressable>
        ) : null}

        {onDelete ? (
          <Pressable
            style={styles.iconBtn}
            disabled={isRouteDeleting}
            onPress={() => setIsDeleteModalVisible(true)}
            hitSlop={8}
          >
            <Ionicons name='trash' size={18} color={colors.textWhite} />
          </Pressable>
        ) : (
          <Pressable style={styles.iconBtn} onPress={onSave} hitSlop={8}>
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={saved ? colors.primary : colors.textWhite}
            />
          </Pressable>
        )}

        <Pressable style={styles.iconBtn} onPress={onShare} hitSlop={8}>
          <Feather name='share-2' size={16} color={colors.textWhite} />
        </Pressable>
      </View>

      <ConfirmDeleteModal
        visible={isDeleteModalVisible}
        title='Видалити маршрут?'
        message='Маршрут буде видалено назавжди. Цю дію неможливо скасувати.'
        loading={isRouteDeleting}
        onConfirm={confirmRemoveRoute}
        onCancel={() => setIsDeleteModalVisible(false)}
      />
    </View>
  )
}

export const styles = StyleSheet.create({
  topRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    zIndex: 9999,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.transparentDark,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
})
