// Run from the repository root: node --test apps/mobile/scripts/routes-map.test.cjs
const assert = require('node:assert/strict')
const Module = require('node:module')
const path = require('node:path')
const { test } = require('node:test')

// Resolve the app's `@/` alias (tsconfig paths) to apps/mobile
const mobileRoot = path.dirname(require.resolve('../package.json'))
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  const mapped = request.startsWith('@/')
    ? path.join(mobileRoot, request.slice(2))
    : request
  return resolveFilename.call(this, mapped, ...rest)
}

require('ts-node').register({
  transpileOnly: true,
  preferTsExts: true,
  compilerOptions: { module: 'CommonJS', moduleResolution: 'Node' },
})

// Isolate the store from the native API client; control response ordering.
const requests = []
const apiPath = require.resolve('../src/features/routes-map/api/routes-map.api.ts')
require.cache[apiPath] = {
  id: apiPath,
  filename: apiPath,
  loaded: true,
  exports: {
    routesMapApi: {
      loadRoutesMap: (filters, bbox) =>
        new Promise((resolve, reject) => {
          requests.push({ filters, bbox, resolve, reject })
        }),
    },
  },
}

const {
  useRoutesMapStore: store,
} = require('../src/features/routes-map/store/routes-map.store.ts')
const { toMapBbox, formatRoutesCount } = require('../src/features/routes-map/utils/index.ts')

const collection = (...ids) => ({
  type: 'FeatureCollection',
  features: ids.map((id) => ({ type: 'Feature', id, geometry: null, properties: { id } })),
  isTruncated: false,
})

test('toMapBbox converts MapLibre [northEast, southWest] bounds', () => {
  assert.deepEqual(
    toMapBbox([
      [24.9, 48.6],
      [23.5, 47.9],
    ]),
    { minLng: 23.5, minLat: 47.9, maxLng: 24.9, maxLat: 48.6 },
  )
  // Zoomed far out: clamped instead of sending values the API rejects
  assert.deepEqual(
    toMapBbox([
      [200, 95],
      [-250, -100],
    ]),
    { minLng: -180, minLat: -90, maxLng: 180, maxLat: 90 },
  )
  assert.equal(
    toMapBbox([
      [24, 48],
      [24, 48],
    ]),
    undefined,
  )
})

test('formatRoutesCount uses Ukrainian plural forms', () => {
  const cases = {
    1: '1 маршрут',
    2: '2 маршрути',
    4: '4 маршрути',
    5: '5 маршрутів',
    11: '11 маршрутів',
    12: '12 маршрутів',
    21: '21 маршрут',
    22: '22 маршрути',
    111: '111 маршрутів',
  }
  for (const [count, expected] of Object.entries(cases)) {
    assert.equal(formatRoutesCount(Number(count)), expected)
  }
})

test('routes map store keeps only the latest response', async () => {
  const first = store.getState().loadRoutes({ difficulty: ['EASY'] }, { minLng: 1, minLat: 1, maxLng: 2, maxLat: 2 })
  const second = store.getState().loadRoutes({}, undefined)
  assert.equal(requests.length, 2)
  assert.deepEqual(requests[0].filters, { difficulty: ['EASY'] })

  requests[1].resolve(collection('fresh'))
  await second
  requests[0].resolve(collection('stale'))
  await first

  assert.deepEqual(
    store.getState().routes.features.map((f) => f.id),
    ['fresh'],
  )
  assert.equal(store.getState().isLoading, false)
  requests.length = 0
})

test('routes map store keeps the previous lines on error and reset clears all', async () => {
  store.getState().selectRoute({ id: 'fresh' })
  const failing = store.getState().loadRoutes({}, undefined)
  requests.shift().reject(new Error('boom'))
  await failing

  assert.equal(store.getState().error, 'boom')
  assert.deepEqual(store.getState().routes.features.map((f) => f.id), ['fresh'])
  assert.equal(store.getState().selectedRoute.id, 'fresh')

  // A response that arrives after the screen closed must not come back
  const late = store.getState().loadRoutes({}, undefined)
  store.getState().reset()
  requests.shift().resolve(collection('late'))
  await late

  assert.deepEqual(store.getState().routes.features, [])
  assert.equal(store.getState().selectedRoute, null)
  assert.equal(store.getState().error, null)
})
