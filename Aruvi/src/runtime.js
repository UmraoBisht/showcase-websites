import { useLayoutEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { clamp, delta, mod, spring, makeSpring, reduce, mobile, smooth } from './physics'
import { src } from './catalog'

export const stages = Array.from({ length: 10 }, (_, n) => ({
  n,
  draw: new Set(),
  x: 0.5,
  y: 0.5,
  t: 0,
  visible: false,
  dirty: true,
}))
export const runtime = { current: 0, paused: false, quality: 1, scroll: null, opening: true }
export const scene = (n) => document.getElementById('s' + n)
export function jump(n) {
  const target = scene(n)
  history.replaceState(null, '', '#s' + n)
  if (runtime.scroll)
    runtime.scroll.scrollTo(target, {
      immediate: reduce.matches,
      duration: Math.min(1.6, 0.74 + 0.13 * Math.abs(n - runtime.current)),
    })
  else target.scrollIntoView({ behavior: 'instant' })
}
export function useFrame(n, fn) {
  const f = useRef(fn)
  useLayoutEffect(() => {
    f.current = fn
    stages[n].dirty = true
  })
  useLayoutEffect(() => {
    const run = (s) => f.current(s)
    stages[n].draw.add(run)
    return () => stages[n].draw.delete(run)
  }, [n])
}
export function useControl(n, fn) {
  useLayoutEffect(() => {
    stages[n].control = fn
    return () => {
      delete stages[n].control
    }
  }, [n, fn])
}
export function useGesture(n, methods) {
  const ref = useRef(methods)
  ref.current = methods
  useLayoutEffect(() => {
    const el = scene(n),
      abort = new AbortController(),
      listen = (name, fn, capture = false) =>
        el.addEventListener(name, fn, { capture, signal: abort.signal })
    let drag,
      block = 0
    listen('pointerdown', (e) => {
      if (
        !e.isPrimary ||
        e.button !== 0 ||
        e.target.closest(
          '.actions,.arrows,.detail,.introcopy,.filters,.tools,.pieces,.bottom,.caption,select,input',
        )
      )
        return
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, at: e.timeStamp, v: 0 }
    })
    listen('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return
      let d = e.clientX - drag.x
      if (!drag.on) {
        if (Math.max(Math.abs(d), Math.abs(e.clientY - drag.y)) < 7) return
        if (Math.abs(d) < Math.abs(e.clientY - drag.y)) {
          drag = null
          return
        }
        el.setPointerCapture(e.pointerId)
        drag.on = true
        ref.current.start?.(d)
      }
      drag.v =
        drag.v * 0.55 + 0.45 * clamp((e.clientX - drag.last) / Math.max(5, e.timeStamp - drag.at), -3, 3)
      drag.last = e.clientX
      drag.at = e.timeStamp
      ref.current.slide?.(d)
      stages[n].dirty = true
    })
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      if (drag.on) {
        const cancel = e.type === 'pointercancel'
        block = performance.now() + 320
        ref.current.end?.(
          cancel ? 0 : e.clientX - drag.x,
          e.timeStamp - drag.at > 110 || cancel ? 0 : drag.v,
          cancel,
        )
        stages[n].dirty = true
      }
      drag = null
    }
    listen('pointerup', end)
    listen('pointercancel', end)
    listen(
      'click',
      (e) => {
        if (e.detail && performance.now() < block) {
          e.stopImmediatePropagation()
          e.preventDefault()
        }
      },
      true,
    )
    return () => abort.abort()
  }, [n])
}
// One unbounded turn value for the portrait line, woven strip, wheel and films.
export function useWheel(n, ids, initial, options = {}) {
  const [index, setIndex] = useState(initial)
  const model = useRef({
    pos: makeSpring(Math.max(0, ids.indexOf(initial))),
    drag: false,
    manual: false,
    settled: true,
    pause: 0,
  }).current
  const { pos } = model
  const pitch = () => innerWidth * (mobile() ? options.phone : options.desktop)
  function aim(i, manual = true, immediate = false) {
    if (!ids.includes(i)) return
    if (manual) model.manual = true
    pos.to = pos.x + delta(ids.indexOf(i) - pos.x, ids.length)
    if (immediate || !stages[n].visible || reduce.matches) {
      pos.x = pos.to
      pos.v = 0
      setIndex(i)
    }
    model.settled = false
    stages[n].dirty = true
  }
  const step = (d) => aim(ids[mod(Math.round(pos.to) + d, ids.length)])
  useControl(n, step)
  useGesture(n, {
    start() {
      model.origin = pos.x
      model.drag = true
      model.manual = true
    },
    slide(dx) {
      pos.x = model.origin - dx / pitch()
      pos.v = 0
    },
    end(dx, v, cancel) {
      model.drag = false
      pos.v = cancel ? 0 : clamp((-v * 1000) / pitch(), -7, 7)
      pos.to = cancel ? Math.round(model.origin) : Math.round(pos.x + pos.v * 0.18)
      if (!cancel && pos.to === Math.round(model.origin) && Math.abs(dx) > pitch() * 0.22)
        pos.to += dx < 0 ? 1 : -1
    },
  })
  const key = ids.join('-')
  useLayoutEffect(() => {
    const active = ids.includes(index) ? index : ids[0]
    pos.x = pos.to = ids.indexOf(active)
    pos.v = 0
    model.settled = false
    setIndex(active)
  }, [key])
  useFrame(n, (s) => {
    if (model.settled && !model.drag && !options.drift && !s.dirty) return
    const auto = options.drift && !model.manual && !model.drag && !reduce.matches
    const gliding = auto && !(n === 6 && mobile())
    if (gliding) {
      pos.x += s.dt * options.drift
      pos.to = Math.round(pos.x)
    }
    model.settled = !gliding && !model.drag && spring(pos, s.dt, 146, 23)
    if (auto && !gliding && model.settled && (model.pause += s.dt) > 3.8) {
      pos.to++
      model.pause = 0
    }
    const nearest = ids[mod(Math.round(pos.x), ids.length)]
    if (nearest !== index && (model.settled || options.drift)) setIndex(nearest)
    s.el.dataset.settled = String(model.settled)
    if (!model.settled) s.again = true
    options.position?.(s, pos.x, model)
  })
  return { index, model, aim, step }
}
const pool = new Map()
export function imageFor(key) {
  if (!pool.has(key)) {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => stages.forEach((s) => (s.dirty = true))
    im.src = window.localTextures?.[key] || src(key)
    pool.set(key, im)
  }
  const im = pool.get(key)
  return im.complete && im.naturalWidth ? im : null
}
export function size(canvas, scale = 1) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return false
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(1850000 / (w * h))) * runtime.quality * scale
  const x = Math.round(w * ratio),
    y = Math.round(h * ratio)
  if (canvas.width !== x || canvas.height !== y) {
    canvas.width = x
    canvas.height = y
  }
  return true
}
// The hill grows from the dark scene's edge. Mirroring the same curve on exit
// keeps reverse scrolling continuous and leaves section heights and links intact.
function revealBoundary(layer, first, last) {
  const darkAbove = first?.el.hasAttribute('data-dark')
  if (reduce.matches || !first || !last || darkAbove === last.el.hasAttribute('data-dark')) {
    layer.hidden = true
    return
  }
  const p = clamp(darkAbove ? 1 - first.progress : first.progress)
  layer.hidden = false
  layer.classList.toggle('from-top', darkAbove)
  // Let the pale rim clear the upper corners before opening the dark centre.
  const swell = smooth((p - 0.22) / 0.17)
  const height = Math.min(2.8, 2.95 * p + 4.2 * p * p + 0.62 * swell)
  const offset = p * 1.15 * (1 - smooth(p / 0.43))
  const width = (mobile() ? 2 : 1.7) + 0.95 * p + 0.48 * swell
  layer.firstElementChild.style.transform =
    'translateY(' + 100 * offset + '%) scale(' + width + ',' + height + ')'
  const feather = Math.min(0.08, (1 - p) * 0.65)
  const alpha = 1 - smooth((p - 0.35) / 0.19)
  layer.style.maskImage =
    'linear-gradient(to top,rgba(0,0,0,' + alpha + ') ' + 100 * (p - feather) + '%,black ' + 100 * p + '%)'
}
export function useEngine(prepare) {
  useLayoutEffect(() => {
    const abort = new AbortController(),
      signal = abort.signal
    let clock,
      last = 0,
      late = 0,
      idle = 0,
      busy = false
    const configure = () => {
      runtime.scroll?.destroy()
      runtime.scroll = reduce.matches
        ? null
        : new Lenis({
            autoRaf: false,
            lerp: 0.105,
            smoothWheel: true,
            syncTouch: true,
            syncTouchLerp: 0.09,
            touchInertiaExponent: 1.35,
            virtualScroll: ({ event, deltaX, deltaY }) =>
              event.type !== 'touchmove' || Math.abs(deltaY) >= Math.abs(deltaX),
            prevent: (el) => el.closest('dialog,[data-lenis-prevent]'),
          })
      if (runtime.paused) runtime.scroll?.stop()
      stages.forEach((s) => (s.dirty = true))
    }
    const hill = document.querySelector('.hill-reveal')
    configure()
    function visible() {
      const bottom = innerHeight - document.querySelector('aside').offsetHeight
      let nearest = 0
      let first, last
      for (const s of stages) {
        const b = s.el.getBoundingClientRect()
        const active = Math.min(bottom, b.bottom) - Math.max(0, b.top) > 1
        if (active) {
          first ??= s
          last = s
        }
        if (b.top <= bottom / 2 && b.bottom > bottom / 2) nearest = s.n
        s.progress = -b.top / b.height
        if (s.visible !== active) {
          s.visible = active
          s.dirty = true
          s.el.classList.toggle('visible', active)
          if (!active) s.el.querySelectorAll('video').forEach((v) => v.pause())
        }
      }
      runtime.current = nearest
      revealBoundary(hill, first, last)
    }
    for (const s of stages) {
      s.el = scene(s.n)
      const point = (e) => {
        const b = s.el.getBoundingClientRect()
        s.x = clamp((e.clientX - b.left) / b.width)
        s.y = clamp((e.clientY - b.top) / b.height)
        s.inside = true
        if (!reduce.matches) s.pointer?.(e)
      }
      for (const k of ['pointermove', 'pointerdown']) s.el.addEventListener(k, point, { signal })
      for (const k of ['pointerleave', 'pointerup', 'pointercancel'])
        s.el.addEventListener(
          k,
          (e) => {
            if (k !== 'pointerup' || e.pointerType !== 'mouse') s.inside = false
          },
          { signal },
        )
      s.el.addEventListener('load', () => (s.dirty = true), { capture: true, signal })
    }
    visible()
    addEventListener(
      'scroll',
      () => {
        visible()
        idle = performance.now() + 230
      },
      { passive: true, signal },
    )
    addEventListener(
      'resize',
      () => {
        visible()
        stages.forEach((s) => (s.dirty = true))
      },
      { signal },
    )
    reduce.addEventListener(
      'change',
      () => {
        configure()
        visible()
      },
      { signal },
    )
    addEventListener(
      'keydown',
      (e) => {
        if (runtime.paused || e.target.closest('input,select,textarea')) return
        if (['ArrowLeft', 'ArrowRight'].includes(e.key) && stages[runtime.current].control) {
          e.preventDefault()
          stages[runtime.current].control(e.key === 'ArrowLeft' ? -1 : 1)
        }
      },
      { signal },
    )
    // Do one decode or GPU upload per idle callback. Re-sort after every scroll.
    const pending = stages.flatMap((s) => [
      { n: s.n },
      ...[...s.el.querySelectorAll('img')].map((im) => ({ im, n: s.n })),
    ])
    const timer = setInterval(() => {
      if (document.hidden || busy || !pending.length || performance.now() < idle) return
      busy = true
      ;(window.requestIdleCallback || setTimeout)(async () => {
        try {
          if (performance.now() < idle || document.hidden || runtime.paused) return
          for (let i = pending.length - 1; i >= 0; i--) {
            const { im, n } = pending[i]
            if (im ? !im.isConnected || im.complete : stages[n].visible) pending.splice(i, 1)
          }
          if (!pending.length) {
            clearInterval(timer)
            return
          }
          pending.sort((a, b) => Math.abs(a.n - runtime.current) - Math.abs(b.n - runtime.current))
          const { im, n } = pending.shift()
          if (!im) {
            if (!prepare(stages[n])) pending.push({ n })
            return
          }
          im.loading = 'eager'
          await im.decode()
          stages[n].dirty = true
        } catch {
        } finally {
          busy = false
        }
      })
    }, 140)
    function tick(t) {
      if (document.hidden) return
      clock = requestAnimationFrame(tick)
      const ms = last ? t - last : 16
      last = t
      if (runtime.paused) return
      runtime.scroll?.raf(t)
      late = Math.max(0, late + (ms > 28 ? 2 : -1))
      if (late > 38) {
        late = 0
        runtime.quality = Math.max(0.6, runtime.quality - 0.1)
        stages.forEach((s) => (s.dirty = true))
      }
      const dt = Math.min(0.083, ms / 1000)
      for (const s of stages) {
        if (!s.visible || (!s.dirty && reduce.matches)) continue
        s.t += reduce.matches ? 0 : dt
        s.dt = dt
        s.again = false
        for (const draw of s.draw) draw(s)
        s.dirty = s.again
      }
      if (!mobile() && !reduce.matches) runtime.ribbon?.(dt)
    }
    document.addEventListener(
      'visibilitychange',
      () => {
        cancelAnimationFrame(clock)
        last = 0
        document.body.classList.toggle('sleeping', document.hidden)
        if (document.hidden) document.querySelectorAll('video').forEach((v) => v.pause())
        else {
          stages.forEach((s) => (s.dirty = true))
          clock = requestAnimationFrame(tick)
        }
      },
      { signal },
    )
    clock = requestAnimationFrame(tick)
    if (/^#s[0-9]$/.test(location.hash)) jump(+location.hash.slice(2))
    return () => {
      abort.abort()
      clearInterval(timer)
      cancelAnimationFrame(clock)
      runtime.scroll?.destroy()
    }
  }, [])
}
