import { mod, clamp, mobile, mix, makeSpring, spring, reduce, sheet } from './physics'
import { size, runtime } from './runtime'
import { catalog, railMap, lamps } from './catalog'
import { paint } from './gl'
function surface(c, scale = 1) {
  if (!size(c, scale)) return
  const g = c.getContext('2d')
  if (!g || g.isContextLost?.()) {
    c.classList.remove('ready')
    return
  }
  return { g, w: c.width, h: c.height }
}
export function rackMotion(s, rail) {
  let garments = [],
    previous = 0.5
  function mount() {
    garments = [...s.el.querySelectorAll('.rail button')].map((b, j) => {
      const c = b.querySelector('canvas')
      b.style.setProperty('--stagger', j * 0.048 + 's')
      const chain = Array.from({ length: 8 }, (_, m) => ({
        x: makeSpring(reduce.matches ? 0 : (j % 2 ? 1 : -1) * m * 1.8),
        z: makeSpring(),
        r: makeSpring(),
      }))
      return { c, b, chain, photo: b.firstElementChild }
    })
    previous = 0.5
  }
  mount()
  s.pointer = () => {
    const dx = clamp((s.x - previous) * s.el.clientWidth, -55, 55)
    previous = s.x
    for (const { b, chain } of garments) {
      const rect = b.getBoundingClientRect()
      const d = (s.x * s.el.clientWidth - rect.left) / rect.width - 0.5
      const v = (s.y * s.el.clientHeight - b.offsetParent.offsetTop) / rect.height
      if (v < 0 || v > 1.1 || Math.abs(d) > 0.85) continue
      const force = (dx * 3 - d * 25) * Math.exp(-d * d * 6)
      chain.slice(1).forEach((p, m) => {
        const impulse = force * Math.exp(-(((m + 1) / 7 - v) ** 2) * 6)
        p.x.v += impulse
        p.z.v += Math.abs(impulse) * 0.8
        p.r.v += impulse * 0.022
      })
    }
  }
  s.drawRack = () => {
    const keys = ['x', 'z', 'r']
    const width = garments[0]?.b.clientWidth || 100
    const gap = (mobile() ? 0.38 : 0.112) * s.el.clientWidth
    // Contact impulses are symmetric, so a brushed skirt passes motion down the row.
    for (let m = 1; m < 8; m++)
      for (let j = 1; j < garments.length; j++) {
        const left = garments[j - 1].chain[m],
          right = garments[j].chain[m]
        const overlap = left.x.x - right.x.x - gap * 0.055
        if (overlap > 0) {
          let impulse = Math.min(overlap, width * 0.18) * s.dt * 122
          left.x.v -= impulse
          right.x.v += impulse
        }
      }
    for (const [j, { chain, b, c, photo }] of garments.entries()) {
      const ctx = surface(c, 0.88)
      if (!ctx || !photo.naturalWidth) continue
      const { g, w, h } = ctx
      for (let m = 1; m < 8; m++)
        for (const key of keys) {
          const p = chain[m][key]
          p.to =
            chain[m - 1][key].x +
            0.35 * p.x -
            0.35 * chain[m - 1][key].x +
            (key === 'x' ? Math.sin(1.42 * s.t + j * 0.5 - m * 0.3) * 0.48 : 0)
          spring(p, s.dt, 185, 14)
          p.x = clamp(p.x, key === 'r' ? -0.85 : -width * 0.29, key === 'r' ? 0.85 : width * 0.29)
        }
      if (b.getBoundingClientRect().left > innerWidth + width) continue
      const scale = Math.min(w / 1.6 / photo.naturalWidth, h / 1.1 / photo.naturalHeight)
      const iw = photo.naturalWidth * scale,
        ih = photo.naturalHeight * scale
      g.clearRect(0, 0, w, h)
      if (rail === 1) g.filter = 'hue-rotate(' + catalog[railMap[+b.dataset.rail]].h + 'deg)'
      for (let m = 0; m < 35; m++) {
        const k = Math.floor(m / 5),
          a = chain[k],
          q = chain[k + 1],
          f = (m % 5) / 5
        const x = (mix(a.x.x, q.x.x, f) * w) / (width * 1.6)
        const z = mix(a.z.x, q.z.x, f) / width,
          r = mix(a.r.x, q.r.x, f)
        const size = iw * Math.cos(r * 0.72) * (1 + z * 0.38)
        const y = (ih * m) / 35
        g.save()
        g.translate(w / 2 + x, y)
        g.transform(1, 0, ((q.x.x - a.x.x) * 7 * w) / (1.6 * width * ih), 1, 0, 0)
        g.globalAlpha = clamp(1 - 0.13 * Math.abs(r) - 0.045 * Math.abs(z))
        g.drawImage(
          photo,
          0,
          (m * photo.naturalHeight) / 35,
          photo.naturalWidth,
          photo.naturalHeight / 35,
          -size / 2,
          0,
          size,
          ih / 35 + 0.7,
        )
        g.restore()
      }
      c.classList.add('ready')
    }
  }
}
export function templeMotion(s, active, light) {
  let canvas,
    hand,
    points = [],
    buttons = [],
    prev = 0
  function measure() {
    const r = s.el.getBoundingClientRect()
    points = buttons.map((b, j) => {
      const rect = b.getBoundingClientRect()
      return {
        x: (rect.left + rect.width / 2 - r.x) / r.width,
        y: (rect.top - r.y) / r.height,
        level: points[j]?.level || makeSpring(0),
      }
    })
  }

  const shader = s.el.querySelector('canvas'),
    lights = new Float32Array(24)
  canvas = s.el.querySelector('.fallback')
  hand = s.el.querySelector('.hand')
  buttons = [...s.el.querySelectorAll('.lamps button')]
  measure()
  s.resize = measure
  s.pointer = () => {
    const point = points.findIndex(
      (p) =>
        Math.hypot((s.x - p.x) * s.el.clientWidth, (s.y - p.y) * s.el.clientHeight) < (mobile() ? 23 : 39),
    )
    if (point >= 0) light(lamps[point])
  }
  s.drawLights = () => {
    const { lit, index } = active.current
    if (s.dirty) measure()
    const held = s.inside && !reduce.matches
    hand.style.opacity = held ? 1 : 0
    hand.style.left = s.x * 100 + '%'
    hand.style.top = s.y * 100 + '%'
    points.forEach((p, j) => {
      p.level.to = +lit.has(lamps[j])
      spring(p.level, s.dt, 145, 10)
      lights[3 * j] = p.x
      lights[3 * j + 1] = p.y
      lights[3 * j + 2] = p.level.x * (0.8 + 0.04 * Math.cos(s.t * 13 + j))
    })
    lights[21] = s.x
    lights[22] = s.y
    lights[23] = held ? 1 : 0
    if (!paint(shader, s, { kind: 'LAMPS', lights })) fallback()
    function fallback() {
      const ctx = surface(canvas, 0.55)
      if (!ctx) return
      const { g, w, h } = ctx
      g.clearRect(0, 0, w, h)
      g.globalCompositeOperation = 'lighter'
      function glow(x, y, value, size) {
        const r = Math.max(w, h) * size
        const grad = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r)
        for (const [stop, alpha] of [
          [0, 0.96],
          [0.08, 0.7],
          [0.28, 0.24],
          [0.65, 0.065],
          [1, 0],
        ])
          grad.addColorStop(stop, 'rgba(255,136,43,' + clamp(value * alpha) + ')')
        g.fillStyle = grad
        g.fillRect(x * w - r, y * h - r, 2 * r, 2 * r)
      }
      points.forEach((p, j) => {
        if (lights[j * 3 + 2]) glow(p.x, p.y, lights[j * 3 + 2], 0.24)
      })
      if (held) glow(s.x, s.y, 1, 0.19)
    }
    if (lit.size) {
      const b = s.el.querySelector('.bride')
      if (b && b !== prev) {
        prev = b
        const p = points[lamps.indexOf(index)]
        const rect = b.getBoundingClientRect(),
          box = s.el.getBoundingClientRect()
        const origin =
          box.left + p.x * box.width - rect.left + 'px ' + (box.top + p.y * box.height - rect.top) + 'px'
        if (!reduce.matches)
          b.animate(
            [
              { clipPath: 'circle(0px at ' + origin + ')', filter: 'brightness(.24)' },
              {
                clipPath: 'circle(' + Math.hypot(box.width, box.height) + 'px at ' + origin + ')',
                filter: 'brightness(1)',
              },
            ],
            { duration: 930, easing: 'ease-out' },
          )
      }
    }
  }
}
export function setupRibbon(ribbon) {
  const knots = Array.from({ length: 53 }, () => makeSpring())
  const belt = ribbon.querySelector('canvas')
  const g = belt.getContext('2d')
  if (!g) return
  let strip,
    phase = 0,
    pixelRatio,
    headroom
  ribbon.onpointermove = (e) => {
    if (reduce.matches || mobile()) return
    const mid = Math.round((e.clientX / innerWidth) * 52)
    for (let j = 0; j < knots.length; j++) knots[j].v -= 72 * Math.exp(-((mid - j) ** 2) / 2)
  }
  const invalidate = () => (strip = null)
  const resize = new ResizeObserver(invalidate)
  resize.observe(belt)
  document.fonts.ready.then(invalidate)
  runtime.ribbon = drawRibbon
  return () => {
    runtime.ribbon = null
    ribbon.onpointermove = null
    resize.disconnect()
  }
  function drawRibbon(dt) {
    if (g.isContextLost?.()) {
      ribbon.classList.remove('ready')
      invalidate()
      return
    }
    // The ticker is text. Keep its backing store and its cached glyphs at the
    // same density, even when the more expensive WebGL scenes lower theirs.
    const density = Math.min(devicePixelRatio, 2)
    if (!strip || pixelRatio !== density) {
      if (!belt.clientWidth || !belt.clientHeight) return
      pixelRatio = density
      belt.width = Math.round(belt.clientWidth * density)
      belt.height = Math.round(belt.clientHeight * density)
      headroom = belt.height - Math.round(ribbon.clientHeight * density)
      const text = ribbon.querySelector('span').textContent
      const font = '550 ' + parseFloat(getComputedStyle(ribbon).fontSize) * density + 'px Inter'
      strip = sheet(1, belt.height)
      if (!strip) return
      strip.font = font
      const metrics = strip.measureText(text)
      strip.canvas.width = Math.ceil(metrics.width)
      strip.font = font
      const mid = (belt.height + headroom / 2) / 2
      const baseline = mid + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
      strip.fillStyle = '#ffdcb7'
      strip.fillText(text, 0, Math.round(baseline))
      ribbon.classList.add('ready')
    }
    const w = belt.width,
      h = belt.height
    phase += dt
    g.clearRect(0, 0, w, h)
    const values = knots.map((s) => s.x)
    knots.forEach((p, j) => {
      p.to = 0.52 * Math.sin(j * 0.34 + phase * 2) + 0.405 * ((values[j - 1] ?? 0) + (values[j + 1] ?? 0))
      spring(p, dt, 155, 8)
      p.x = clamp(p.x, -6, 5)
    })
    const span = strip.canvas.width
    const offset = Math.round(phase * 60 * pixelRatio)
    g.fillStyle = '#390b0f'
    for (let x = 0; x < w;) {
      const i = (x / w) * 52,
        j = Math.floor(i),
        y = mix(knots[j].x, knots[j + 1].x, i - j) * pixelRatio
      const u = mod(x + offset, span)
      const width = Math.min(w - x, span - u, Math.round(5 * pixelRatio))
      // The moving crest stays above the next scene's straight edge.
      g.fillRect(x, headroom / 2 + y, width, h)
      g.drawImage(strip.canvas, u, 0, width, h, x, Math.round(y * 0.55), width, h)
      x += width
    }
  }
}
