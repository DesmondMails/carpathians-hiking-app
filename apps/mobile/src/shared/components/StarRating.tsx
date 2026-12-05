import { FC, useRef, useState } from 'react'

import {
  AccessibilityActionEvent,
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native'

import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'

import { colors } from '@/src/theme/colors'

export const STAR_RATING_COLOR = '#f59e0b'

export type StarRatingProps = {
  /** Controlled value. When set, the component only reflects it. */
  value?: number
  /** Starting value for uncontrolled usage. Ignored when `value` is set. */
  initialValue?: number
  max?: number
  step?: number
  minValue?: number
  size?: number
  gap?: number
  justify?: boolean
  color?: string
  emptyColor?: string
  disabled?: boolean
  hapticFeedback?: boolean
  onChange?: (value: number) => void
  onChanging?: (value: number) => void
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
}

const ACCESSIBILITY_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const normalize = (value: number) => Number(value.toFixed(4))

export const StarRating: FC<StarRatingProps> = ({
  value,
  initialValue = 0,
  max = 5,
  step = 0.5,
  minValue = step,
  size = 28,
  gap = 6,
  justify = false,
  color = STAR_RATING_COLOR,
  emptyColor = colors.gray200,
  disabled = false,
  hapticFeedback = true,
  onChange,
  onChanging,
  style,
  accessibilityLabel,
}) => {
  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState(initialValue)
  const [dragValue, setDragValue] = useState<number | null>(null)
  const [rowWidth, setRowWidth] = useState(0)
  // Handlers read the latest gesture value without waiting for a re-render
  const lastGestureValue = useRef<number | null>(null)

  const committedValue = isControlled ? value : internalValue
  const displayValue = dragValue ?? committedValue

  // Hit-testing must use the rendered spacing, which justify derives from width
  const spacing =
    justify && rowWidth > 0 && max > 1
      ? Math.max(gap, (rowWidth - max * size) / (max - 1))
      : gap

  const handleLayout = (event: LayoutChangeEvent) => {
    setRowWidth(event.nativeEvent.layout.width)
  }

  const positionToValue = (x: number) => {
    const cell = size + spacing
    const index = Math.floor(x / cell)
    // Touching a gap counts as the whole star to its left
    const withinStar = clamp((x - index * cell) / size, 0, 1)
    // Round up so the left half of a star selects x.5 and the right half x+1
    const stepped = Math.ceil((index + withinStar) / step - 1e-6) * step

    return normalize(clamp(stepped, minValue, max))
  }

  const commitValue = (next: number) => {
    if (next === committedValue) return

    if (!isControlled) setInternalValue(next)
    onChange?.(next)
  }

  const updatePreview = (x: number) => {
    const next = positionToValue(x)

    if (lastGestureValue.current === next) return

    lastGestureValue.current = next
    setDragValue(next)
    onChanging?.(next)

    if (hapticFeedback) void Haptics.selectionAsync()
  }

  const finishGesture = (shouldCommit: boolean) => {
    const next = lastGestureValue.current

    lastGestureValue.current = null
    setDragValue(null)

    if (shouldCommit && next !== null) commitValue(next)
  }

  // runOnJS: handlers touch React state and haptics, and a 5-star control
  // has no frame-critical animation that would justify UI-thread worklets
  const pan = Gesture.Pan()
    .runOnJS(true)
    .enabled(!disabled)
    // Activate on a horizontal drag; give vertical movement back to the ScrollView
    .activeOffsetX([-4, 4])
    .failOffsetY([-12, 12])
    .onStart((event) => updatePreview(event.x))
    .onUpdate((event) => updatePreview(event.x))
    .onEnd((_event, success) => finishGesture(success))

  const tap = Gesture.Tap()
    .runOnJS(true)
    .enabled(!disabled)
    .onEnd((event, success) => {
      if (!success) return

      updatePreview(event.x)
      finishGesture(true)
    })

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    const delta = event.nativeEvent.actionName === 'increment' ? step : -step

    commitValue(normalize(clamp(committedValue + delta, minValue, max)))
  }

  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <View
        style={[styles.row, justify && styles.justified, { gap }, style]}
        onLayout={justify ? handleLayout : undefined}
        accessible
        accessibilityRole='adjustable'
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: 0,
          max,
          now: committedValue,
          text: `${committedValue} з ${max}`,
        }}
        accessibilityActions={disabled ? undefined : ACCESSIBILITY_ACTIONS}
        onAccessibilityAction={handleAccessibilityAction}
      >
        {Array.from({ length: max }, (_, index) => {
          const fill = clamp(displayValue - index, 0, 1)

          return (
            <View key={index} style={{ width: size, height: size }}>
              <Ionicons name='star' size={size} color={emptyColor} />

              {fill > 0 ? (
                // Clipping a filled star gives exact partial fills for any step
                <View style={[styles.fill, { width: size * fill }]}>
                  <Ionicons name='star' size={size} color={color} />
                </View>
              ) : null}
            </View>
          )
        })}
      </View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  justified: {
    // stretch fills a column parent, flexGrow fills a row parent
    alignSelf: 'stretch',
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
})
