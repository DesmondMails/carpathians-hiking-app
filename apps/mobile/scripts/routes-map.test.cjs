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
const {
  bboxContains,
  countRoutesInBbox,
  expandBbox,
  formatRoutesCount,
  toFiltersKey,
  toMapBbox,
} = require('../src/features/routes-map/utils/index.ts')

const line = (id, lng = 24, lat = 48) => ({
  type: 'Feature',
  id,
  geometry: { type: 'LineString', coordinates: [[lng, lat], [lng + 0.01, lat + 0.01]] },
  properties: { id },
})
const collection = (...ids) => ({
  type: 'FeatureCollection',
  features: ids.map((id) => line(id)),
  isTruncated: false,
})
const ids = () => store.getState().routes.features.map((f) => f.id)
const bbox = (minLng, minLat, maxLng, maxLat) => ({ minLng, minLat, maxLng, maxLat })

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
  store.getState().reset()
  const loaded = store.getState().loadRoutes({}, bbox(24, 48, 25, 49))
  requests.shift().resolve(collection('fresh'))
  await loaded
  store.getState().selectRoute({ id: 'fresh' })

  const failing = store.getState().loadRoutes({}, bbox(30, 48, 31, 49))
  requests.shift().reject(new Error('boom'))
  await failing

  assert.equal(store.getState().error, 'boom')
  assert.deepEqual(ids(), ['fresh'])
  assert.equal(store.getState().selectedRoute.id, 'fresh')

  // A response that arrives after the screen closed must not come back
  const late = store.getState().loadRoutes({}, bbox(40, 48, 41, 49))
  store.getState().reset()
  requests.shift().resolve(collection('late'))
  await late

  assert.deepEqual(store.getState().routes.features, [])
  assert.equal(store.getState().selectedRoute, null)
  assert.equal(store.getState().error, null)
})

test('bbox helpers', () => {
  assert.deepEqual(expandBbox(bbox(24, 48, 25, 49), 0.5), bbox(23.5, 47.5, 25.5, 49.5))
  assert.deepEqual(expandBbox(bbox(-179, -89, 179, 89), 0.5), bbox(-180, -90, 180, 90))
  assert.equal(bboxContains(bbox(23, 47, 26, 50), bbox(24, 48, 25, 49)), true)
  assert.equal(bboxContains(bbox(24, 48, 25, 49), bbox(23.9, 48, 25, 49)), false)

  const features = [line('in', 24.5, 48.5), line('edge', 24.995, 48.5), line('out', 30, 50)]
  assert.equal(countRoutesInBbox(features, bbox(24, 48, 25, 49)), 2)
  assert.equal(countRoutesInBbox(features, undefined), 3)

  assert.equal(
    toFiltersKey({ difficulty: ['EASY'], searchText: undefined, minRating: 4 }),
    toFiltersKey({ minRating: 4, difficulty: ['EASY'] }),
  )
  assert.notEqual(toFiltersKey({ minRating: 4 }), toFiltersKey({ minRating: 3 }))
})

test('routes map store accumulates routes and skips already loaded areas', async () => {
  store.getState().reset()
  const view = bbox(24, 48, 25, 49)

  const first = store.getState().loadRoutes({}, view)
  // Asked with a margin around the visible area
  assert.deepEqual(requests[0].bbox, bbox(23.5, 47.5, 25.5, 49.5))
  requests.shift().resolve(collection('a', 'b'))
  await first

  // A small pan stays inside the loaded margin: no request, lines stay
  await store.getState().loadRoutes({}, bbox(24.3, 48.2, 25.3, 49.2))
  assert.equal(requests.length, 0)
  assert.deepEqual(ids(), ['a', 'b'])

  // A far pan loads more and keeps what was already there
  const far = store.getState().loadRoutes({}, bbox(30, 48, 31, 49))
  assert.equal(requests.length, 1)
  requests.shift().resolve(collection('b', 'c'))
  await far
  assert.deepEqual(ids(), ['a', 'b', 'c'])

  // Panning back to the first area is served from memory
  await store.getState().loadRoutes({}, view)
  assert.equal(requests.length, 0)
})

test('routes map store replaces lines only when new filters answer', async () => {
  store.getState().reset()
  const view = bbox(24, 48, 25, 49)
  const first = store.getState().loadRoutes({}, view)
  requests.shift().resolve(collection('a', 'b'))
  await first

  const filtered = store.getState().loadRoutes({ difficulty: ['HARD'] }, view)
  assert.equal(requests.length, 1, 'new filters always ask the server')
  assert.deepEqual(ids(), ['a', 'b'], 'old lines stay until the answer')
  requests.shift().resolve(collection('h'))
  await filtered
  assert.deepEqual(ids(), ['h'])
})

test('routes map store does not remember truncated areas', async () => {
  store.getState().reset()
  const view = bbox(24, 48, 25, 49)
  const first = store.getState().loadRoutes({}, view)
  requests.shift().resolve({ ...collection('a'), isTruncated: true })
  await first
  assert.equal(store.getState().isTruncated, true)

  const again = store.getState().loadRoutes({}, view)
  assert.equal(requests.length, 1, 'a cut answer may miss routes, so ask again')
  requests.shift().resolve(collection('a', 'b'))
  await again
  assert.equal(store.getState().isTruncated, false)
  assert.deepEqual(ids(), ['a', 'b'])
})

test('a skipped load cancels an older request still in flight', async () => {
  store.getState().reset()
  const view = bbox(24, 48, 25, 49)
  const first = store.getState().loadRoutes({}, view)
  requests.shift().resolve(collection('a'))
  await first

  const far = store.getState().loadRoutes({}, bbox(30, 48, 31, 49))
  // The user pans back before the far area answers
  await store.getState().loadRoutes({}, view)
  requests.shift().resolve(collection('far'))
  await far

  assert.deepEqual(ids(), ['a'])
  assert.equal(store.getState().isLoading, false)
})

test('past the cache limit the oldest routes go and their areas are loaded again', async () => {
  store.getState().reset()
  const view = bbox(24, 48, 25, 49)
  const many = Array.from({ length: 1000 }, (_, i) => `r${i}`)

  const first = store.getState().loadRoutes({}, view)
  requests.shift().resolve(collection(...many))
  await first

  const far = store.getState().loadRoutes({}, bbox(30, 48, 31, 49))
  requests.shift().resolve(collection('new'))
  await far

  assert.equal(ids().length, 1000)
  assert.equal(ids()[0], 'r1')
  assert.equal(ids().at(-1), 'new')

  const back = store.getState().loadRoutes({}, view)
  assert.equal(requests.length, 1, 'r0 was dropped, so the first area is asked again')
  requests.shift().resolve(collection('r0'))
  await back
})

test('withHillshade adds relief under roads and labels, once', () => {
  const {
    HILLSHADE_LAYER_ID,
    HILLSHADE_SOURCE_ID,
    isMapStyleJson,
    withHillshade,
  } = require('../src/features/routes-map/utils/map-style.ts')

  const style = {
    version: 8,
    glyphs: 'https://example.test/{fontstack}/{range}.pbf',
    sources: { openmaptiles: { type: 'vector' } },
    layers: [
      { id: 'background' },
      { id: 'landcover_wood' },
      { id: 'water' },
      { id: 'tunnel_motorway_casing' },
      { id: 'road_minor' },
      { id: 'waterway_line_label' },
    ],
  }

  assert.equal(isMapStyleJson(style), true)
  assert.equal(isMapStyleJson({ layers: [] }), false)

  const result = withHillshade(style)
  assert.deepEqual(
    result.layers.map((layer) => layer.id),
    ['background', 'landcover_wood', 'water', HILLSHADE_LAYER_ID, 'tunnel_motorway_casing', 'road_minor', 'waterway_line_label'],
  )
  assert.equal(result.sources[HILLSHADE_SOURCE_ID].type, 'raster-dem')
  assert.equal(result.sources[HILLSHADE_SOURCE_ID].encoding, 'terrarium')
  assert.equal(result.glyphs, style.glyphs, 'the rest of the style is kept')
  assert.equal(style.layers.length, 6, 'the input is not mutated')
  assert.equal(withHillshade(result), result, 'adding twice changes nothing')

  // A style without road layers: relief goes right under the labels
  const plain = withHillshade({
    sources: {},
    layers: [{ id: 'background' }, { id: 'waterway_line_label' }],
  })
  assert.deepEqual(plain.layers.map((layer) => layer.id), ['background', HILLSHADE_LAYER_ID, 'waterway_line_label'])
})

test('uniqueRoutesFromPress keeps each tapped route once, in order', () => {
  const { uniqueRoutesFromPress } = require('../src/features/routes-map/utils/index.ts')

  // The same route comes back from the line and the casing layer
  const pressed = [
    { properties: { id: 'b', title: 'B' } },
    { properties: { id: 'a', title: 'A' } },
    { properties: { id: 'b', title: 'B' } },
    { properties: null },
    { properties: { title: 'no id' } },
    { properties: { id: 'a', title: 'A' } },
  ]

  assert.deepEqual(
    uniqueRoutesFromPress(pressed).map((route) => route.id),
    ['b', 'a'],
  )
  assert.deepEqual(uniqueRoutesFromPress([]), [])
})
