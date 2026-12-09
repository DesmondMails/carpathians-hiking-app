import React from 'react'

import { Modal, Pressable, StyleSheet, View } from 'react-native'

import { Ionicons } from '@expo/vector-icons'

import { colors } from '@/src/theme/colors'
import { spacing } from '@/src/theme/spacing'

import { AppButton } from './AppButton'
import { AppText } from './AppText'

type ConfirmDeleteModalProps = {
  visible: boolean
  onConfirm: () => void
  onCancel: () => void
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  loading?: boolean
}

export function ConfirmDeleteModal({
  visible,
  onConfirm,
  onCancel,
  title = 'Підтвердіть видалення',
  message = 'Цю дію неможливо скасувати.',
  confirmText = 'Видалити',
  cancelText = 'Скасувати',
  loading = false,
}: ConfirmDeleteModalProps) {
  const handleCancel = () => {
    if (loading) return

    onCancel()
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType='fade'
      onRequestClose={handleCancel}
    >
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={handleCancel} />

        <View style={styles.dialog}>
          <View style={styles.iconWrapper}>
            <Ionicons name='trash' size={22} color={colors.warning} />
          </View>

          <AppText
            variant='title'
            color={colors.textPrimary}
            style={styles.centered}
          >
            {title}
          </AppText>

          <AppText
            variant='body'
            color={colors.textSecondary}
            style={styles.centered}
          >
            {message}
          </AppText>

          <View style={styles.actions}>
            <AppButton
              title={cancelText}
              variant='outline'
              size='medium'
              disabled={loading}
              onPress={handleCancel}
              style={styles.action}
            />
            <AppButton
              title={confirmText}
              variant='warning'
              size='medium'
              loading={loading}
              onPress={onConfirm}
              style={styles.action}
            />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.transparentDark,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: 24,
    backgroundColor: colors.white,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warningLight,
  },
  centered: {
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
    alignSelf: 'stretch',
  },
  action: {
    flex: 1,
    width: undefined,
  },
})
