// Generates the POI pin PNGs used by the SymbolLayer in
// src/features/map/components/MapLibrePreview/components/PoiMarkers.tsx:
// 18pt circle, 1pt border, white Feather glyph at 8pt, shadow (0,2) r3 @0.35.
// Writes poi-<type>[-selected][@2x|@3x].png. macOS only (AppKit/CoreText).
// Colors and glyphs are duplicated from src/features/map/constants: keep in sync.
// Usage (from apps/mobile): npm run gen:poi-pins
import AppKit
import CoreText

let args = CommandLine.arguments
guard args.count == 3 else { fatalError("usage: gen-poi-pins.swift <Feather.ttf> <outDir>") }
let fontURL = URL(fileURLWithPath: args[1]) as CFURL
let outDir = URL(fileURLWithPath: args[2])
try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)

guard let descs = CTFontManagerCreateFontDescriptorsFromURL(fontURL) as? [CTFontDescriptor],
      let desc = descs.first else { fatalError("cannot load font") }

// Values from src/features/map/constants and src/theme/colors
let types: [(name: String, color: UInt32, codepoint: UInt16)] = [
  ("water", 0x3b82f6, 61790),     // droplet
  ("shelter", 0xf59e0b, 61828),   // home
  ("camp", 0x16a34a, 61848),      // map-pin
  ("viewpoint", 0x8b5cf6, 61795), // eye
  ("peak", 0xef4444, 61946),      // triangle
]

func cg(_ hex: UInt32, _ alpha: CGFloat = 1) -> CGColor {
  CGColor(srgbRed: CGFloat((hex >> 16) & 0xff) / 255,
          green: CGFloat((hex >> 8) & 0xff) / 255,
          blue: CGFloat(hex & 0xff) / 255, alpha: alpha)
}

let pinSize: CGFloat = 18
let borderWidth: CGFloat = 1
let iconSize: CGFloat = 8
let padding: CGFloat = 6 // room for shadow (offset 2 + radius 3, rounded up)
let canvas = pinSize + padding * 2 // 30pt, symmetric -> icon-anchor 'center' stays exact

let borderNormal = cg(0xffffff, 0x99 / 255.0) // colors.textLightGray
let borderSelected = cg(0xffffff)             // colors.textWhite

for t in types {
  for selected in [false, true] {
    for scale in [1, 2, 3] {
      let s = CGFloat(scale)
      let px = Int(canvas * s)
      guard let ctx = CGContext(data: nil, width: px, height: px, bitsPerComponent: 8,
                                bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
      else { fatalError("ctx") }
      ctx.scaleBy(x: s, y: s) // draw in points; CG origin is bottom-left

      let circle = CGRect(x: padding, y: padding, width: pinSize, height: pinSize)

      // Fill + shadow (shadow offset is in device space, y up -> negative = down)
      ctx.saveGState()
      ctx.setShadow(offset: CGSize(width: 0, height: -2 * s), blur: 3 * s,
                    color: CGColor(srgbRed: 0, green: 0, blue: 0, alpha: 0.35))
      ctx.setFillColor(cg(t.color))
      ctx.fillEllipse(in: circle)
      ctx.restoreGState()

      // Border drawn inside the box, like RN borderWidth
      ctx.setStrokeColor(selected ? borderSelected : borderNormal)
      ctx.setLineWidth(borderWidth)
      ctx.strokeEllipse(in: circle.insetBy(dx: borderWidth / 2, dy: borderWidth / 2))

      // Feather glyph, centered by its bounding box
      let font = CTFontCreateWithFontDescriptor(desc, iconSize, nil)
      var chars: [UniChar] = [t.codepoint]
      var glyphs: [CGGlyph] = [0]
      guard CTFontGetGlyphsForCharacters(font, &chars, &glyphs, 1),
            let path = CTFontCreatePathForGlyph(font, glyphs[0], nil)
      else { fatalError("glyph \(t.name)") }
      let b = path.boundingBox
      ctx.translateBy(x: circle.midX - b.midX, y: circle.midY - b.midY)
      ctx.addPath(path)
      ctx.setFillColor(cg(0xffffff))
      ctx.fillPath()

      let image = ctx.makeImage()!
      let rep = NSBitmapImageRep(cgImage: image)
      let suffix = scale == 1 ? "" : "@\(scale)x"
      let file = "poi-\(t.name)\(selected ? "-selected" : "")\(suffix).png"
      try rep.representation(using: .png, properties: [:])!
        .write(to: outDir.appendingPathComponent(file))
      print(file)
    }
  }
}
