# ARUVI motion audit

Open [index.html](index.html) in Chrome, or run `npm start` and open http://127.0.0.1:5173. The site runs with local assets. No account or backend is required.

The reference is the 19-part pseudocode in `D:\repos\aruvi-saree\pseudocode.md`. It describes behavior and contains no executable motion code, numerical solver parameters or time-coded footage. Spring stiffness, damping, lighting curves, breakpoints and gesture thresholds here are implementation choices. The implementation uses visual approximations for cloth and lighting.

## Build and architecture

- Run `npm ci` for a fresh checkout. `npm run build` bundles the React entry point in [src/main.jsx](src/main.jsx) with esbuild. `npm run watch` updates the bundle on edits. The deployable files are `index.html`, the root stylesheets, `build/` and `assets/`.
- [src/runtime.js](src/runtime.js) drives Lenis and the visible scene callbacks from one animation clock. Horizontal drags belong to the scene. Lenis handles wheel, vertical touch inertia and section links. Dialogs pause the underlying scenes. Reduced motion bypasses Lenis and automatic movement.
- [src/gl.js](src/gl.js) builds the WebGL meshes and runs the shared silk and gold shaders. Six curtains share a single rendering surface. A separate fragment shader handles seven wicks and a moving light. [src/physical.js](src/physical.js) uses Canvas 2D for the hanger chains, ribbon and fallback lighting.
- [src/shop.jsx](src/shop.jsx) owns the shared in-memory bag, wishlist and modal state. Prices and garment anchors are in [src/catalog.js](src/catalog.js).
- Direct file previews use `build/local-textures.js` to resolve local WebGL texture restrictions. The HTTP build loads ordinary WebP files on demand. The generated artwork remains unchanged. The inspection zoom and fold transitions temporarily reveal only part of a picture.

## Walkthrough

| Step | Behavior to check | Implementation |
| --- | --- | --- |
| 1 | Leave a scene or hide the tab. Its clock stops. Come back and the scene resumes. If WebGL is lost the hero returns to a static image while waiting for restoration. | src/runtime.js |
| 2 | Stop scrolling to prepare nearby scenes. The warm-up queue decodes images individually and pauses during scroll. Visible images take priority. | src/runtime.js |
| 3 | The canvas budget starts at device density with a cap of 1.85 million pixels per canvas. Sustained late frames reduce resolution in steps down to 60% of the initial scale. | src/runtime.js |
| 4 | Follow a highlight across a fold. The texture mixes two thread colors with a fold-dependent sheen and stronger highlights on gold. | src/gl.js |
| 5 | Open the page at the top. The thread crosses the crest, letters settle, the year rolls to 1952, and the seal lands. Skip bypasses the sequence. | src/house.jsx, motion.css |
| 6 | The cloth drops behind the crest, which moves to the measured header position. The reveal waits for image decoding and fonts with a hard timeout. | src/house.jsx |
| 7 | Scroll down and up past the jitter threshold. The bar hides and returns. Hover or focus links to move the active pill. Narrow screens have a menu. | src/house.jsx |
| 8 | Drag horizontally across the hero. The old and new model share the cloth boundary. A release before halfway returns to the current silk. Swatches, arrows and keyboard also turn the silk. | src/house.jsx, src/gl.js |
| 9 | Hover an arch or swipe the phone row. The opening and hem run on separate springs. Each curtain half retains its source length while the folds gather. | src/collection.jsx, src/gl.js |
| 10 | Drag the line-up. A position table interpolates distance, scale, floor height and softness. Soft copies are rendered once per model. Motion rests when the destination is reached. | src/collection.jsx |
| 11 | Hover, focus or hold a piece. The framing uses the selected model’s garment anchors. A short release delay lets the pointer cross between pieces. Tap to add a piece. | src/collection.jsx |
| 12 | Drag or step through the continuous saree. Equal-distance samples on its curve position each textured band. Far panels fade toward metal as the central panel comes forward. | src/collection.jsx, src/gl.js |
| 13 | Fling the arc and filter by kind, color or price. Each match has one card, wrapped by shortest distance. Unavailable combinations are disabled. | src/collection.jsx |
| 14 | Brush the hangers. Each hook drives eight points with lateral, depth and twist springs. Contact transfers momentum. Select a garment to inspect its size and views. | src/craft.jsx, src/physical.js |
| 15 | The strip drifts on desktop and pauses between slides on phones. Open the center film, hold to pause, tap either side to change, swipe down or use Escape to close. | src/collection.jsx, qa/films.cjs |
| 16 | Move a flame or activate a lamp by touch or keyboard. Seven lights accumulate under a moving hand light. Only the current bride appears. | src/craft.jsx, src/physical.js |
| 17 | Choose a border, move the shuttle, then change the body. The 144-row buffer keeps older colors until the cloth advances. The third selection completes and lifts the silk. | src/craft.jsx, src/physical.js |
| 18 | Cross the lower ribbon to disturb its 53 linked points. Phones translate the single text strip. | src/craft.jsx, src/physical.js |
| 19 | Add an item, a full look or a set of three. The shared bag shows discounted lines, the total and the item count. Reload clears both lists. | src/shop.jsx |

## Verification

The Playwright scripts use installed Chrome, with software WebGL available for headless runs. Run `npm ci` on a new development machine, then `npm run test:all`.

- `npm test` checks page dimensions and successful WebGL draws, then captures desktop and phone stills.
- `npm run test:edges` asserts one visible stage at section stops, reduced motion, keyboard navigation, state reset and a disabled-canvas fallback. Sizes include 320×568, 375×667, 414×896, 768×1024, 1280×720 and 1920×1080.
- `npm run test:shopping` exercises a swatch, the muse, a card, a rear view, a size and a three-product bundle.
- `npm run test:motion` runs with a desktop mouse and Chrome emulated touch events. It checks short and long hero drags, arch selection, line-up movement, accessory holds, collection filtering, film playback and gestures, lamp selection, row history, completed weaving, shopping and mobile vertical scroll.
- `npm run test:lifecycle` records WebGL calls, checks idle texture preparation, suspends and resumes a scene, delays frames to check adaptive resolution, and measures the ribbon movement in canvas pixels.
- `npm run test:web` starts a temporary loopback HTTP server. It checks wheel interpolation, header visibility, section navigation, menu and drawer behavior, and simulated WebGL loss and restoration.

## Media and limits

The five local ten-second MP4s are original animated product stories using the existing artwork, a pleated silk transition and synthesized wind and fabric sounds. The 256×384 previews have no audio track. Full versions are 640×960 with AAC audio. They can be rebuilt using `python -m pip install --target qa/video-tools imageio-ffmpeg` and `node qa/films.cjs`. Original photos stay intact.

These checks use Chrome with emulated touch. They do not establish timing on physical phones, other browser engines or actual GPU loss. The disabled-canvas test checks the fallback path. This build uses the eight generated looks for the card row and the woven gallery, with eight pairs of rack photographs and color variants for blouses. The write-up describes 42 real catalog photos, ten editorial panels and 25 clothing items. The reference folder contains screenshots and descriptions only. Shopping and newsletter signup are demos and no data is saved.
