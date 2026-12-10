import { ReactElement, ReactNode, useCallback, useState } from 'react'

import { StyleSheet, View } from 'react-native'

import { useFocusEffect } from 'expo-router'
import { setStatusBarStyle } from 'expo-status-bar'

import { colors } from '@/src/theme/colors'

import { RouteCollectionHeader } from './RouteCollectionHeader'
import type { DifficultyFilter, RouteCollectionStat } from './types'

export interface RouteCollectionListProps {
  ListHeaderComponent: ReactElement
  difficulty: DifficultyFilter
}

interface RouteCollectionLayoutProps {
  title: string
  stats: RouteCollectionStat[]
  /** Pass for screens pushed on a stack; tab roots have nowhere to go back to */
  onBack?: () => void
  renderList: (props: RouteCollectionListProps) => ReactNode
}

/**
 * Shared shell for the route collection screens (saved, my routes, my ratings):
 * dark header with stats and a difficulty filter that scrolls with the list.
 */
export const RouteCollectionLayout = ({
  title,
  stats,
  onBack,
  renderList,
}: RouteCollectionLayoutProps) => {
  const [difficulty, setDifficulty] = useState<DifficultyFilter>(null)

  // The header is dark, so the status bar needs light content while focused
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light')

      return () => setStatusBarStyle('auto')
    }, [])
  )

  return (
    <View style={styles.root}>
      {renderList({
        difficulty,
        ListHeaderComponent: (
          <RouteCollectionHeader
            title={title}
            stats={stats}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            onBack={onBack}
          />
        ),
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
})
