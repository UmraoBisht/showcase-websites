import { useState, useRef, useLayoutEffect } from 'react'
import { stages, useControl, useFrame, useGesture } from './runtime'
import { reduce, smooth, mod, sheet } from './physics'
import { paint } from './gl'
import { rackMotion, templeMotion, setupRibbon } from './physical'
import { catalog, brand, lamps, style, railIds, railProduct, railMap, money, item } from './catalog'
import { Heading, Image, Buy, Arrow, Dots, discount, total, useShop } from './shop'

export function Rack() {
  const { open } = useShop()
  const [category, filter] = useState(0),
    [index, set] = useState(0)
  const list = railIds[category],
    first = Math.max(0, list.indexOf(index))
  const ids = list.slice(first).concat(list.slice(0, first))
  const step = (d) => set(list[mod(first + d, list.length)])
  useControl(5, step)
  useGesture(5, {
    end(dx) {
      if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1)
    },
  })
  useLayoutEffect(() => {
    const s = stages[5]
    s.el = document.getElementById('s5')
    s.select = (i) => {
      filter(0)
      set(i)
    }
    rackMotion(s, category)
    return () => {
      delete s.pointer
      delete s.drawRack
    }
  }, [category, index])
  useFrame(5, (s) => s.drawRack())
  return (
    <>
      <Heading n={5} first="Every silk," last="on the rail." />
      <p>Brush your hand through the silks, or take one off the rail.</p>
      <div className="rail" key={category + '-' + index}>
        {ids.map((k, j) => (
          <button
            data-rail={k}
            key={k}
            aria-label={railProduct(k, category).name}
            style={{ ...style(railMap[k]), '--j': j }}
            onClick={(e) =>
              open({ type: 'product', category, k, origin: e.currentTarget.getBoundingClientRect() })
            }
          >
            <Image name={category === 1 ? 'p1' : 'rail' + k} className={category === 1 ? 'tint' : ''} />
            <canvas />
          </button>
        ))}
      </div>
      <div className="tools">
        <Arrow step={step} dir={-1} />
        {['Silk Sarees　8', 'Blouses　8', 'Checked Sarees　4', 'Zari & Brocade　4'].map((label, i) => (
          <button
            key={label}
            className={i === category ? 'red' : ''}
            onClick={() => {
              filter(i)
              set(railIds[i][0])
            }}
          >
            {label}
          </button>
        ))}
        <Arrow step={step} dir={1} />
      </div>
    </>
  )
}

export function Bridal() {
  const [state, set] = useState({ index: 0, lit: new Set() })
  const active = useRef(state)
  active.current = state
  const light = (k) =>
    set((old) => (old.index === k && old.lit.has(k) ? old : { index: k, lit: new Set([...old.lit, k]) }))
  useLayoutEffect(() => {
    const s = stages[7]
    s.el = document.getElementById('s7')
    templeMotion(s, active, light)
    return () => {
      delete s.pointer
      delete s.drawLights
    }
  }, [])
  useFrame(7, (s) => s.drawLights())
  const { index, lit } = state,
    p = item(index)
  return (
    <>
      <Heading n={7} first="The Bridal" last="Collection." />
      <p>Carry the flame. Touch a lamp and its bride steps into the light.</p>
      <small className="counter">
        <span className="flames" aria-hidden="true">
          {lamps.map((k) => (
            <i key={k} className={lit.has(k) ? 'on' : ''} />
          ))}
        </span>
        {lit.size} of 7 lamps lit
      </small>
      <div className="reveal">
        {lit.size > 0 && (
          <>
            <Image key={index} name={index === 0 ? 'bride' : index} className="bride" eager alt={p.name} />
            <div className="caption">
              <h3>{p.name}</h3>
              <p>{p.kind} · Temple border</p>
              <strong>{money(p.price)}</strong>
              <Buy product={p} />
            </div>
          </>
        )}
      </div>
      <div className="lamps">
        {lamps.map((k, j) => (
          <button
            key={k}
            style={{ '--a': Math.abs(3 - j) }}
            className={lit.has(k) ? 'lit' : ''}
            aria-pressed={lit.has(k)}
            aria-label={'Light ' + catalog[k].name}
            onClick={() => light(k)}
          >
            <Image name="p8" />
          </button>
        ))}
      </div>
      <div className="petals">
        {Array.from({ length: 17 }, (_, j) => (
          <i
            key={j}
            style={{
              left: ((17 * j) % 100) + '%',
              animationDelay: -j * 0.97 + 's',
              animationDuration: 7 + (j % 6) + 's',
            }}
          />
        ))}
      </div>
      <canvas className="illumination" />
      <canvas className="illumination fallback" />
      <i className="hand" />
    </>
  )
}

const rows = 144
function advance(w, count, choices) {
  for (let i = 0; i < count; i++) {
    w.head = mod(w.head - 1, rows)
    // Store the end-piece boundary on the throw so older threads never change colour.
    w.rows[w.head] = {
      trim: choices[0] ?? 6,
      body: choices[1] ?? 0,
      pallu: w.remaining - i <= Math.round(rows * 0.64) ? choices[2] : undefined,
    }
  }
  w.version++
}
function rowTexture(w) {
  if (!w.texture) w.texture = sheet(2, rows)
  const g = w.texture
  if (!g) return
  if (w.upload !== w.version) {
    for (let y = 0; y < rows; y++) {
      const r = w.rows[mod(y + w.head, rows)]
      g.fillStyle = catalog[r.pallu ?? r.body].c
      g.fillRect(0, y, 1, 1)
      g.fillStyle = catalog[r.trim].c
      g.fillRect(1, y, 1, 1)
    }
    w.upload = w.version
  }
  return g.canvas
}
export function Loom() {
  const { add } = useShop()
  const [choices, set] = useState([]),
    [done, finish] = useState(false)
  const canvas = useRef(),
    shuttle = useRef(),
    reed = useRef()
  const w = useRef({
    rows: [],
    head: 0,
    version: 0,
    remaining: 0,
    cycle: 0,
    side: 1,
    last: 0.5,
    dir: 0,
  }).current
  const parts = ['Border', 'Body', 'Pallu'],
    group = choices.map((k) => item(k))
  useLayoutEffect(() => {
    const s = stages[8]
    if (!choices.length) advance(w, rows, choices)
    w.remaining = choices.length === 3 ? rows : 18
    w.cycle = 0
    finish(false)
    s.pointer = () => {
      const dx = s.x - w.last
      if (choices.length === 3 || Math.abs(dx) < 0.028) return
      if (Math.sign(dx) !== w.dir || Math.abs(dx) > 0.07) {
        w.dir = Math.sign(dx)
        w.remaining = Math.min(30, w.remaining + 6)
      }
      w.last = s.x
    }
    return () => delete s.pointer
  }, [choices])
  useFrame(8, (s) => {
    if (w.remaining) {
      w.cycle += s.dt * (choices.length === 3 ? 12 : 5)
      if (w.cycle >= 1 || reduce.matches) {
        const take = reduce.matches ? w.remaining : Math.min(w.remaining, choices.length === 3 ? 10 : 4)
        advance(w, take, choices)
        w.remaining -= take
        w.cycle = 0
        w.side *= -1
        if (!w.remaining && choices.length === 3) {
          finish(true)
          if (!reduce.matches)
            canvas.current.animate(
              [
                { translate: '0 24%', scale: '.85', rotate: '-4deg' },
                { translate: '0 -4%', scale: '1.02', rotate: '4deg', offset: 0.75 },
                { translate: '0 0', rotate: '2deg' },
              ],
              { duration: 860, easing: 'ease-out' },
            )
        }
      }
    }
    const travel = w.side > 0 ? smooth(w.cycle) : 1 - smooth(w.cycle)
    shuttle.current.style.left = 9 + 67 * travel + '%'
    reed.current.style.translate = '0 ' + Math.pow(w.cycle, 5) * 170 + '%'
    if (w.upload !== w.version)
      canvas.current.dataset.bodyHistory = [...new Set(w.rows.map((r) => r.body))].join(',')
    const pattern = rowTexture(w)
    if (pattern) paint(canvas.current, s, { kind: 'LOOM', pattern, version: w.version, open: done ? 1 : 0 })
    if (w.remaining) s.again = true
  })
  return (
    <>
      <Heading n={8} first="Three silks," last="one weave." />
      <p>
        Move across the loom to throw the shuttle.
        <br />
        Choose any three silks and take them home at 10% off.
      </p>
      <div className="selected">
        {parts.map((l, j) => (
          <button key={l} onClick={() => set(choices.filter((_, k) => k !== j))}>
            <small>{l}</small>　{catalog[choices[j]]?.name || 'Waiting for a silk'}
            {choices[j] != null ? '　×' : ''}
          </button>
        ))}
      </div>
      <div className={'machine ' + (done ? 'finished' : '')}>
        <Image name="frame" alt="Wooden handloom" />
        <div className="woven" style={{ ...style(choices[1] ?? 0), '--trim': catalog[choices[0] ?? 6].c }}>
          <div style={style(choices[2] ?? 0)} />
        </div>
        <i ref={shuttle} />
        <canvas className="loomCanvas" ref={canvas} data-body={choices[1] ?? 0} />
        <b ref={reed} className="reed" />
      </div>
      <div className="weavebottom">
        <p>
          {done
            ? 'Your saree, fresh off the loom'
            : choices.length === 3
              ? 'Weaving the pallu…'
              : 'Now a silk for the ' + parts[choices.length].toLowerCase()}
        </p>
        {choices.length < 3 && (
          <div className="dots">
            <Dots pick={(k) => set([...choices, k])} />
          </div>
        )}
        <h3>
          {money(total(discount(group)))} <del>{money(total(group))}</del>
        </h3>
        {choices.length === 3 && (
          <>
            <button className="red" onClick={(e) => add(discount(group), e.currentTarget)}>
              Add all three to bag ↗
            </button>
            <button onClick={() => set([])}>Weave another</button>
          </>
        )}
      </div>
    </>
  )
}

export function Ribbon() {
  const bar = useRef()
  useLayoutEffect(() => setupRibbon(bar.current), [])
  const message =
    '✦　 ' +
    brand +
    '　 Handwoven in Kanchipuram　 ✦　 PURE ZARI　 Gold in every fold　 ✦　 THE LOOM　 Choose three silks and save 10%　 '
  return (
    <aside ref={bar}>
      <div>
        <span>{message}</span>
        <span aria-hidden="true">{message.repeat(5)}</span>
      </div>
      <canvas aria-hidden="true" />
    </aside>
  )
}
