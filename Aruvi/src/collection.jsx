import { useRef, useState, useLayoutEffect, useEffect } from 'react'
import { jump, stages, useFrame, useWheel, useControl, useGesture } from './runtime'
import { spring, makeSpring, mod, mobile, clamp, mix, delta, reduce } from './physics'
import {
  catalog,
  item,
  money,
  style,
  looks,
  allIds,
  prices,
  pieces,
  moods,
  anchors,
  reelIDs,
  src,
} from './catalog'
import { useShop, Heading, Image, Buy, Arrow, Arrows, discount, total } from './shop'
import { paint, curtains } from './gl'

const moodIds = [0, 3, 5, 2, 6, 4]
export function Moods() {
  const [index, set] = useState(mobile() ? 0 : 3)
  const m = useRef({
    auto: true,
    elapsed: 0,
    ignore: 0,
    gates: moodIds.map((id, j) => ({
      id,
      open: makeSpring(+(j === index)),
      hem: makeSpring(+(j === index)),
    })),
  }).current
  const choose = (i) => {
    m.auto = false
    set(i)
  }
  const step = (d) => choose(mod(index + d, 6))
  useControl(1, step)
  useGesture(1, {
    end(dx) {
      m.ignore = performance.now() + 550
      if (Math.abs(dx) > 24) step(dx < 0 ? 1 : -1)
    },
  })
  useFrame(1, (s) => {
    if (m.auto && !reduce.matches && (m.elapsed += s.dt) > 4.8) {
      m.elapsed = 0
      set((index + 1) % 6)
    }
    const x = s.inside && !reduce.matches ? s.x - 0.5 : 0
    m.gates.forEach((a, j) => {
      const b = s.el.querySelectorAll('.arch')[j]
      a.open.to = +(j === index)
      spring(a.open, s.dt, 132, 21)
      a.hem.to = a.open.x
      spring(a.hem, s.dt, 92, 10)
      const open = clamp(a.open.x)
      b.style.setProperty('--opening', open)
      if (!b.offsetWidth) return
      const frame = b.firstElementChild,
        canvas = frame.querySelector('canvas')
      frame.style.backgroundPosition = 50 - 12 * x + '% center'
      frame.querySelector('.archPerson').style.translate = x * 18 * open + 'px 0'
      const key = open + '-' + a.hem.x + '-' + canvas.clientWidth
      if (a.key !== key || s.dirty || !canvas.classList.contains('ready')) {
        curtains(canvas, s, { id: a.id, open, tail: a.hem.x })
        if (canvas.classList.contains('ready')) {
          frame.classList.add('fabricReady')
          a.key = key
        }
      }
    })
  })
  return (
    <>
      <Heading n={1} first="Six moods." last="Timeless drapes." />
      <p className="note">Six windows, six silks. Draw a curtain aside to see who is wearing it.</p>
      <div className="arches">
        {moods.map((label, j) => {
          const k = moodIds[j]
          return (
            <button
              key={label}
              className={'arch ' + (index === j ? 'active' : '')}
              aria-expanded={index === j}
              style={style(k)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && !e.buttons && !mobile() && performance.now() > m.ignore)
                  choose(j)
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) choose(j)
              }}
              onClick={() => {
                if (index === j) {
                  stages[2].select(k, true)
                  jump(2)
                } else choose(j)
              }}
            >
              <div>
                <Image name={'editor' + k} />
                <Image name={k} className="archPerson loaded" />
                <i />
                <i />
                <canvas />
                <span>Step inside　↗</span>
              </div>
              <u />
              {label}
            </button>
          )
        })}
      </div>
    </>
  )
}
const desktopPlaces = [
  [0, 1.13, 0, 0],
  [0.22, 0.86, 0, 0],
  [0.355, 0.73, 0.05, 0.65],
  [0.425, 0.61, 0.08, 1],
  [0.6, 0.52, 0.1, 1],
]
const phonePlaces = [
  [0, 1.1, 0, 0],
  [0.36, 0.81, 0, 0],
  [0.57, 0.68, 0.04, 0.65],
  [0.75, 0.54, 0.08, 1],
  [0.96, 0.48, 0.1, 1],
]
function softCopy(e) {
  const photo = e.currentTarget,
    soft = photo.nextElementSibling
  soft.width = 205
  soft.height = 410
  const g = soft.getContext('2d')
  if (g) {
    g.filter = 'blur(4px)'
    g.drawImage(photo, 0, 0, 205, 410)
    soft.classList.add('loaded')
    stages[2].dirty = true
  }
}
export function Looks() {
  const { add } = useShop(),
    [focus, zoom] = useState(null),
    hold = useRef({})
  const w = useWheel(2, looks, 3, {
    desktop: 0.133,
    phone: 0.36,
    position(s, x, model) {
      s.el.classList.toggle('turning', !model.settled)
      const points = mobile() ? phonePlaces : desktopPlaces
      s.el.querySelectorAll('.lineup button').forEach((b, j) => {
        const d = delta(j - x, 8),
          a = Math.abs(d),
          k = Math.min(3, Math.floor(a))
        const fraction = a - k
        const eased = fraction * fraction * (3 - 2 * fraction)
        const [left, height, y, blur] = points[k].map((v, i) =>
          mix(v, points[k + 1][i], i === 0 ? fraction : eased),
        )
        b.style.setProperty('--px', 50 + Math.sign(d) * left * 100 + '%')
        b.style.height = height * 100 + '%'
        b.style.bottom = y * 100 + '%'
        b.style.zIndex = Math.round(100 - 15 * a)
        b.inert = a > 3.2
        b.style.opacity = clamp((3.8 - a) * 2)
        if (b.lastElementChild.classList.contains('loaded')) {
          b.firstElementChild.style.opacity = 1 - blur
          b.lastElementChild.style.opacity = blur
        }
      })
    },
  })
  const i = w.index
  const accessories = useRef()
  useLayoutEffect(() => {
    const el = accessories.current
    let live = true
    function load() {
      const images = [...el.querySelectorAll('img')]
      el.classList.add('preparing')
      Promise.allSettled(
        images.map((photo) => {
          photo.loading = 'eager'
          return photo.decode()
        }),
      ).then(() => {
        if (live) el.classList.remove('preparing')
      })
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect()
          load()
        }
      },
      { rootMargin: '50% 0px' },
    )
    observer.observe(el)
    return () => {
      live = false
      observer.disconnect()
    }
  }, [])
  useLayoutEffect(() => {
    stages[2].select = (k, immediate) => {
      zoom(null)
      w.aim(k, true, immediate)
    }
  }, [w])
  useLayoutEffect(() => {
    const el = stages[2].el || document.getElementById('s2')
    el.classList.toggle('detailMode', focus != null)
    for (const b of el.querySelectorAll('.lineup button')) {
      const photo = b.firstElementChild
      if (focus == null || +b.dataset.id !== i) {
        photo.style.transform = ''
        continue
      }
      const [u, v] = anchors[i][focus],
        zoom = [1.38, 2.3, 2.9, 3.4, 2.75, 2.1][focus]
      const width = Math.min(b.clientWidth, b.clientHeight * 0.5),
        height = width * 2
      const px = b.clientWidth / 2 + (u - 0.5) * width,
        py = b.clientHeight - (1 - v) * height
      photo.style.transformOrigin = '0 0'
      photo.style.transform =
        'translate(' +
        (b.clientWidth / 2 - px * zoom) +
        'px,' +
        (b.clientHeight * 0.47 - py * zoom) +
        'px) scale(' +
        zoom +
        ')'
    }
  }, [focus, i])
  function inspect(k) {
    clearTimeout(hold.current.return)
    zoom(k)
  }
  function leave() {
    clearTimeout(hold.current.timer)
    clearTimeout(hold.current.return)
    hold.current.return = setTimeout(() => zoom(null), 135)
  }
  const group = discount(pieces.map((_, k) => item(i, k)))
  return (
    <>
      <Heading n={2} first="Try the" last="Look." />
      <p>Hold a piece to see how she wears it.</p>
      <div className="lineup">
        {looks.map((k) => (
          <button
            data-id={k}
            key={k}
            aria-label={catalog[k].name}
            className={focus != null && k === i ? 'viewing' : ''}
            onClick={() => {
              zoom(null)
              w.aim(k)
            }}
          >
            <Image name={k} onLoad={softCopy} />
            <canvas />
          </button>
        ))}
      </div>
      <div ref={accessories} className="pieces" style={style(i)} data-lenis-prevent-horizontal="">
        {pieces.map((label, k) => (
          <button
            key={label}
            className={focus != null && focus !== k ? 'dim' : ''}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') inspect(k)
            }}
            onPointerLeave={leave}
            onPointerDown={() => {
              const a = hold.current
              a.held = false
              clearTimeout(a.timer)
              a.timer = setTimeout(() => {
                a.held = true
                inspect(k)
              }, 230)
            }}
            onPointerUp={leave}
            onPointerCancel={leave}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) inspect(k)
            }}
            onBlur={leave}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => {
              if ((!hold.current.held || !e.detail) && w.model.settled) add([item(i, k)], e.currentTarget)
              hold.current.held = false
              zoom(null)
            }}
          >
            <Image name={'p' + k} className={k < 2 ? 'tint' : ''} />
            <span>
              {label} ＋<small>{money(prices[k] || catalog[i].price)}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="bottom">
        <div>
          <Arrow step={w.step} dir={-1} />
          <strong>
            {catalog[i].name}
            <small>{i + 1} of 8</small>
          </strong>
          <Arrow step={w.step} dir={1} />
        </div>
        <div>
          {money(total(group))}　
          <button className="red" onClick={(e) => add(group, e.currentTarget)}>
            Add full look · −10% <b>+</b>
          </button>
        </div>
      </div>
    </>
  )
}
export function Muse() {
  const canvas = useRef(),
    appeared = useRef(null)
  const w = useWheel(3, allIds, 0, { desktop: 0.285, phone: 0.83, drift: 0.109 })
  const rest = useRef(0)
  useFrame(3, (s) => {
    if (w.model.manual && w.model.settled) {
      if ((rest.current += s.dt) > 4) w.model.manual = false
    } else rest.current = 0
    const travel = reduce.matches ? 1 : clamp((s.t - (appeared.current ?? s.t)) / 1.05)
    const ready = paint(canvas.current, s, {
      kind: 'MUSE',
      fold: w.model.pos.x,
      travel: 1 - (1 - travel) ** 3,
    })
    if (ready && appeared.current === null) appeared.current = s.t
    s.el.classList.toggle('hasMuse', ready)
  })
  const i = w.index,
    p = i ? item(i) : { ...item(0), pic: 'editor0', name: 'Wine Georgette Flight', price: 34800 }
  return (
    <>
      <Heading n={3} first="One endless" last="saree." />
      <Image name={'editor' + i} className="stillMuse" />
      <canvas ref={canvas} />
      <Arrows step={w.step}>
        <small>{i + 1} of 8</small>
      </Arrows>
      <div className="caption">
        <small>{p.kind}</small>
        <h3>{p.name}</h3>
        <p>
          {i ? p.color + ' silk with a handwoven border.' : 'Plain wine drape, pallu caught mid-swirl.'}
        </p>
        <strong>{money(p.price)}</strong>
        <Buy product={p} />
      </div>
    </>
  )
}
const values = (p) => [p.kind, p.color, p.price < 30000 ? 'Under ₹30,000' : '₹30,000+']
const matches = (f) => catalog.filter((p) => f.every((v, j) => !v || v === values(p)[j])).map((p) => p.id)
const backgrounds = ['#ffbd31', '#a072dd', '#28abab', '#52b3e4', '#ef9346', '#dc5973', '#49a485', '#976ad4']
export function Collection() {
  const [filters, set] = useState(['', '', '']),
    list = matches(filters),
    row = useRef(),
    version = useRef(0)
  const w = useWheel(4, list, 2, {
    desktop: matchMedia('(max-aspect-ratio:1/1)').matches ? 0.5 : 0.2725,
    phone: 0.85,
    position(s, x) {
      for (const [j, b] of [...row.current.children].entries()) {
        const d = delta(j - x, list.length),
          a = Math.abs(d)
        b.style.setProperty('--d', d)
        b.style.setProperty('--sq', d * d)
        b.style.setProperty('--a', a)
        b.classList.toggle('centre', a < 0.5)
        b.inert = a > (mobile() ? 0.8 : 1.65)
        b.style.opacity = list.length <= 4 ? clamp((list.length / 2 - a) * 4) : 1
      }
    },
  })
  function next(j, v) {
    return filters.map((old, n) => (j === n ? v : old))
  }
  async function change(j, v) {
    const action = ++version.current
    if (!reduce.matches)
      await Promise.all(
        [...row.current.children].map((b) =>
          b
            .animate([{ opacity: 1 }, { opacity: 0, translate: '0 15%', scale: '.86' }], { duration: 170 })
            .finished.catch(() => {}),
        ),
      )
    if (action === version.current) set(next(j, v))
  }
  useLayoutEffect(() => {
    if (!version.current || reduce.matches) return
    ;[...row.current.children].forEach((b, j) => {
      const d = delta(j - w.model.pos.x, list.length)
      b.animate(
        [
          { opacity: 0, translate: -d * 100 + '% 24%', scale: 0.7 },
          { translate: '0 0', scale: 1 },
        ],
        {
          duration: 530,
          delay: Math.abs(d) * 30,
          fill: 'backwards',
          easing: 'cubic-bezier(.18,.84,.17,1)',
        },
      )
    })
  }, [filters])
  return (
    <>
      <Heading n={4} first="Find your" last="forever saree." />
      <Arrows step={w.step} />
      <div className="filters">
        <div>
          {['', ...new Set(catalog.map((p) => p.kind))].map((v) => (
            <button
              key={v}
              className={filters[0] === v ? 'red' : ''}
              onClick={() => change(0, v)}
              disabled={!matches(next(0, v)).length}
            >
              {v || 'All'}
            </button>
          ))}
        </div>
        {[1, 2].map((j) => (
          <select
            key={j}
            aria-label={j === 1 ? 'Colour' : 'Price'}
            value={filters[j]}
            onChange={(e) => change(j, e.target.value)}
          >
            <option value="">{j === 1 ? 'Colour' : 'Price'}</option>
            {[...new Set(catalog.map((p) => values(p)[j]))].map((v) => (
              <option key={v} disabled={!matches(next(j, v)).length}>
                {v}
              </option>
            ))}
          </select>
        ))}
      </div>
      <div className="gallery" ref={row}>
        {list.map((k) => (
          <div key={k} className="panel" style={{ ...style(k), '--bg': backgrounds[k] }}>
            <button aria-label={catalog[k].name} onClick={() => w.aim(k)}>
              <Image name={k} />
            </button>
            <div>
              <strong>{catalog[k].name}</strong>
              <small>{money(catalog[k].price)}</small>
              <Buy product={item(k)} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
const storyNames = ['Ponni Kanjivaram', 'Marina Morning', 'Kaali Banarasi', 'Pachai Pattu', 'Gali Sindoor']
export function Films() {
  const { open } = useShop()
  const row = useRef(),
    [paused, pause] = useState(reduce.matches)
  const w = useWheel(6, reelIDs, 3, {
    desktop: 0.188,
    phone: 0.713,
    drift: 0.145,
    position(s, x, m) {
      if (m.manual !== paused) pause(m.manual)
      for (const [j, b] of [...row.current.children].entries()) {
        const d = delta(j - x, 5),
          a = Math.abs(d),
          v = b.querySelector('video')
        b.style.setProperty('--d', d)
        b.style.setProperty('--a', a)
        b.style.zIndex = Math.round(100 - 10 * a)
        b.style.filter = 'brightness(' + (1.04 - 0.115 * a) + ')'
        b.classList.toggle('centre', a < 0.5)
        if (!m.manual && !m.drag && !reduce.matches && a < (mobile() ? 0.7 : 1.42)) {
          if (v.paused && !v.error && !v.dataset.pending) {
            v.dataset.pending = '1'
            v.play()
              .catch(() => {})
              .finally(() => delete v.dataset.pending)
          }
        } else {
          if (!v.paused) v.pause()
          if (a >= 1.42) v.classList.remove('playing')
        }
      }
    },
  })
  return (
    <>
      <Heading n={6} first="Silk," last="in motion." />
      <p className="note">
        Five drapes, from lamp rooms to a morning by the sea.
        <br />
        Tap the centre story to watch it full screen.
      </p>
      <Arrows step={w.step}>
        <button
          className="round red"
          onClick={() => {
            w.model.manual = !w.model.manual
            pause(w.model.manual)
          }}
          aria-label={paused ? 'Play strip' : 'Pause strip'}
        >
          {paused ? '▶' : 'Ⅱ'}
        </button>
      </Arrows>
      <div className="gallery" ref={row}>
        {reelIDs.map((k, j) => (
          <div key={k} className="panel">
            <button
              onClick={() =>
                Math.abs(delta(j - w.model.pos.x, 5)) < 0.55 ? open({ type: 'story', k }) : w.aim(k)
              }
              aria-label={storyNames[j]}
            >
              <Image name={'editor' + k} />
              <small>● REEL 0{j + 1}</small>
              <b>▶</b>
              <video
                preload="none"
                muted
                loop
                playsInline
                src={'assets/story-' + k + '-small.mp4'}
                onPlaying={(e) => e.currentTarget.classList.add('playing')}
              />
            </button>
            <div>
              <small>{catalog[k].kind}</small>
              <strong>{storyNames[j]}</strong>
              <small>{catalog[k].name}</small>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
