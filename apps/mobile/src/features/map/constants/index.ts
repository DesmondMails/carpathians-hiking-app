import type { RoutePoiType } from '@hiking/shared'

export const POI_COLOR: Record<RoutePoiType, string> = {
  WATER: '#3b82f6',
  SHELTER: '#f59e0b',
  CAMP: '#16a34a',
  VIEWPOINT: '#8b5cf6',
  PEAK: '#ef4444',
}

export const POI_ICON: Record<RoutePoiType, string> = {
  WATER: 'droplet',
  SHELTER: 'home',
  CAMP: 'map-pin',
  VIEWPOINT: 'eye',
  PEAK: 'triangle',
}

export const POI_LABEL: Record<RoutePoiType, string> = {
  WATER: 'Вода',
  SHELTER: 'Прихисток',
  CAMP: 'Кемпінг',
  VIEWPOINT: 'Оглядовий майданчик',
  PEAK: 'Вершина',
}

export const SELECTED_SCALE = 1.2
export const PIN_RADIUS = 12
export const PIN_HITBOX = { width: 8, height: 8 }
