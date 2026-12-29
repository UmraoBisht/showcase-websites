import { useEffect, useLayoutEffect, useState, useRef } from 'react'
import { links, brand, outlines, catalog, style, item, railMap } from './catalog'
import { runtime, jump, useFrame, stages, useControl, useGesture, size } from './runtime'
import { makeSpring, spring, reduce, mobile, delta, clamp, mod, sheet } from './physics'
import { paint } from './gl'
import { useShop, Icon, Buy, Image, Arrow, Dots } from './shop'
import { money } from './catalog'

function Crest({ stitch = false }) {
  return (
    <svg viewBox="0 0 150 60" aria-label={brand}>
      <path
        fill="#861429"
        stroke="#eac16d"
        strokeWidth="2"
        pathLength="1"
        d="M2 30Q13 23 14 8L64 6 75 2 86 6 136 8Q137 23 148 30Q137 37 136 52L86 54 75 58 64 54 14 52Q13 37 2 30Z"
      />
      <text
        x="75"
        y="41"
        textAnchor="middle"
        fontFamily="Georgia"
        fontSize="34"
        fontWeight="bold"
        fill="#ffedce"
      >
        {stitch
          ? [...brand].map((l, i) => (
              <tspan key={i} style={{ animationDelay: 920 + i * 105 + 'ms' }}>
                {l}
              </tspan>
            ))
          : brand}
      </text>
    </svg>
  )
}
export function Intro() {
  const [show, setShow] = useState(!location.hash),
    logo = useRef(),
    veil = useRef()
  function finish() {
    runtime.opening = false
    setShow(false)
  }
  useEffect(() => {
    if (!show) {
      runtime.opening = false
      return
    }
    if (reduce.matches) {
      const id = setTimeout(finish, 350)
      return () => clearTimeout(id)
    }
    const escape = (e) => {
      if (e.key === 'Escape') finish()
    }
    addEventListener('keydown', escape)
    const limit = setTimeout(finish, 4690)
    const clock = setTimeout(async () => {
      if (!logo.current) return
      const to = document.querySelector('header>a').getBoundingClientRect(),
        from = logo.current.querySelector('svg').getBoundingClientRect()
      logo.current.style.transformOrigin = '50% ' + from.height / 2 + 'px'
      const x = to.x + to.width / 2 - from.x - from.width / 2,
        y = to.y + to.height / 2 - from.y - from.height / 2
      const flight = logo.current.animate(
        [
          { transform: 'none' },
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + to.width / from.width + ')' },
        ],
        { duration: 580, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' },
      )
      await Promise.all([
        flight.finished,
        Promise.race([
          Promise.all([document.querySelector('.woman').decode(), document.fonts.ready]).catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 1050)),
        ]),
      ])
      if (!logo.current) return
      logo.current.style.opacity = 0
      veil.current.parentElement.style.background = 'transparent'
      veil.current
        .animate([{ translate: '0 0' }, { translate: '0 102%' }], {
          duration: 620,
          easing: 'cubic-bezier(.54,.02,.86,.38)',
          fill: 'forwards',
        })
        .finished.then(finish)
    }, 2930)
    return () => {
      clearTimeout(clock)
      clearTimeout(limit)
      removeEventListener('keydown', escape)
    }
  }, [show])
  return show ? (
    <div id="intro">
      <section ref={veil} className="veil">
        <span>{('✥　' + brand + '　').repeat(20)}</span>
      </section>
      <div ref={logo}>
        <Crest stitch />
        <span className="established">
          ESTD　
          {[1, 9, 5, 2].map((digit, j) => (
            <span key={j}>
              <i style={{ '--digit': digit, animationDelay: 1400 + j * 90 + 'ms' }}>0123456789</i>
            </span>
          ))}
        </span>
        <span className="seal">
          <svg viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="27" stroke="currentColor" fill="#85162d" />
            <path
              fill="currentColor"
              d="M30 43Q19 29 30 13Q41 29 30 43M28 43Q12 39 12 22Q24 25 28 43M32 43Q48 39 48 22Q36 25 32 43"
            />
          </svg>
        </span>
      </div>
      <button onClick={finish}>Skip ↗</button>
    </div>
  ) : null
}
function Link({ i, children, ...props }) {
  return (
    <a
      href={'#s' + i}
      onClick={(e) => {
        e.preventDefault()
        jump(i)
      }}
      {...props}
    >
      {children || links[i]}
    </a>
  )
}
export function Header() {
  const { open, wish, bag } = useShop()
  const [current, setCurrent] = useState(0),
    [hover, point] = useState(null),
    [expanded, expand] = useState(false)
  const header = useRef(),
    nav = useRef(),
    marker = useRef()
  useEffect(() => {
    let previous = scrollY
    function position() {
      const y = window.scrollY,
        bar = header.current
      if (y < 60 || Math.abs(y - previous) > 12) {
        bar.classList.toggle('hidden', y > previous && y > 60)
        previous = y
        expand(false)
      }
      const height = document.getElementById('s0').getBoundingClientRect().height
      setCurrent(clamp(Math.round(y / height), 0, 9))
      bar.style.setProperty(
        '--read',
        100 * clamp(y / Math.max(1, document.body.offsetHeight - innerHeight)) + '%',
      )
    }
    position()
    addEventListener('scroll', position, { passive: true })
    addEventListener('resize', position)
    return () => {
      removeEventListener('scroll', position)
      removeEventListener('resize', position)
    }
  }, [])
  useLayoutEffect(() => {
    const move = () => {
      if (!nav.current) return
      const target = nav.current.querySelectorAll('a')[hover ?? current]
      marker.current.style.width = target.offsetWidth + 'px'
      marker.current.style.transform = 'translateX(' + target.offsetLeft + 'px)'
    }
    move()
    document.fonts.ready.then(move)
    addEventListener('resize', move)
    return () => removeEventListener('resize', move)
  }, [hover, current, expanded])
  return (
    <header ref={header}>
      <Link i={0}>
        <Crest />
      </Link>
      <nav
        ref={nav}
        className={expanded ? 'open' : ''}
        onClick={() => expand(false)}
        onMouseLeave={() => point(null)}
        onBlur={() => point(null)}
      >
        <i className="marker" ref={marker} />
        {links.map((v, i) => (
          <Link
            key={v}
            i={i}
            aria-current={current === i ? 'location' : undefined}
            className={(i === current ? 'active ' : '') + (i === (hover ?? current) ? 'here' : '')}
            onMouseEnter={() => point(i)}
            onFocus={() => point(i)}
          />
        ))}
      </nav>
      <button
        className="round wishes"
        data-count={wish.length || ''}
        aria-label="Wishlist"
        onClick={() => open({ type: 'drawer', saved: true })}
      >
        <Icon />
      </button>
      <button
        className="round cart"
        data-count={bag.length || ''}
        aria-label="Shopping bag"
        onClick={() => open({ type: 'drawer' })}
      >
        <Icon cart />
      </button>
      <button className="red store" onClick={() => jump(9)}>
        Visit the Store <b>↗</b>
      </button>
      <button
        className="round menu"
        aria-label="Menu"
        aria-expanded={expanded}
        onClick={() => expand(!expanded)}
      >
        ☰
      </button>
    </header>
  )
}
export function Hero() {
  const [shown, show] = useState(1),
    [next, setNext] = useState(null)
  const web = useRef(),
    model = useRef(),
    crease = useRef(),
    incoming = useRef()
  const m = useRef({ shown: 1, elapsed: 0, turns: 0, manual: false }).current
  const complete = (i) => {
    m.shown = i
    m.transition = null
    m.elapsed = 0
    show(i)
    setNext(null)
    if (model.current) model.current.style.clipPath = ''
    stages[0].dirty = true
  }
  const begin = (id, dir, drag = false, manual = true) => {
    if (manual) m.manual = true
    if (m.transition) complete(m.transition.id)
    if (id === m.shown) return
    if (reduce.matches && !drag) {
      complete(id)
      return
    }
    m.transition = { id, dir, drag, edge: makeSpring(), waiting: 0 }
    m.transition.edge.to = 1
    setNext(id)
  }
  const step = (d) => begin(mod((m.transition?.id ?? m.shown) + d, 8), d)
  useControl(0, step)
  useGesture(0, {
    start(dx) {
      const d = dx < 0 ? 1 : -1
      begin(mod(m.shown + d, 8), d, true)
    },
    slide(dx) {
      const t = m.transition
      if (t) t.edge.x = clamp((-t.dir * dx) / innerWidth)
    },
    end(dx, v, cancel) {
      const t = m.transition
      if (t) {
        t.drag = false
        t.edge.to = +(!cancel && t.edge.x >= 0.5)
      }
    },
  })
  useFrame(0, (s) => {
    const t = m.transition
    if (!t) {
      paint(web.current, s, { kind: 'HANG', id: m.shown })
      if (!runtime.opening && !reduce.matches && !m.manual && m.turns < 7 && (m.elapsed += s.dt) > 6.4) {
        m.turns++
        begin(mod(m.shown + 1, 8), 1, false, false)
      }
      return
    }
    if (!incoming.current || !crease.current) {
      s.again = true
      return
    }
    t.waiting += s.dt
    if (!t.drag && (incoming.current.complete || t.waiting > 1.1)) spring(t.edge, s.dt, 180, 23)
    const p = clamp(t.edge.x),
      f = t.dir > 0 ? 1 - p : p
    paint(web.current, s, { kind: 'HANG', id: m.shown, next: t.id, fold: f, dir: t.dir })
    const rect = model.current.getBoundingClientRect(),
      local = clamp((innerWidth * f - rect.x) / rect.width) * 100
    incoming.current.style.clipPath =
      t.dir > 0 ? 'inset(0 0 0 ' + local + '%)' : 'inset(0 ' + (100 - local) + '% 0 0)'
    model.current.style.clipPath =
      t.dir > 0 ? 'inset(0 ' + (100 - local) + '% 0 0)' : 'inset(0 0 0 ' + local + '%)'
    crease.current.style.left = f * 100 + '%'
    crease.current.style.opacity = clamp(Math.min(p, 1 - p) * 10)
    if (!t.drag && Math.abs(t.edge.x - t.edge.to) < 0.006) complete(t.edge.to ? t.id : m.shown)
    else s.again = true
  })
  const p = catalog[shown]
  return (
    <>
      <div className="hero" style={style(shown)}>
        <div className="fabric" />
        <h1>
          <span>
            Silk
            <br />
            for the
          </span>{' '}
          <span>
            woven
            <br />
            divine.
          </span>
        </h1>
        <canvas ref={web} aria-hidden="true" />
        {next != null && (
          <img
            className="woman"
            draggable={false}
            ref={incoming}
            src={'assets/' + (next === 1 ? 'lead' : next) + '.webp'}
            alt=""
          />
        )}
        <img
          ref={model}
          className="woman"
          src={'assets/' + (shown === 1 ? 'lead' : shown) + '.webp'}
          draggable={false}
          alt={p.name}
        />
      </div>
      {next != null && <div ref={crease} className="crease" />}
      <div className="introcopy">
        <p>
          Handwoven silk sarees from the temple looms of
          <br />
          Kanchipuram, bordered in real zari.
        </p>
        <div className="actions">
          <button
            className="red"
            onClick={() => {
              stages[2].select(shown, true)
              jump(2)
            }}
          >
            Try the look <b>↗</b>
          </button>
          <button
            onClick={() => {
              stages[5].select(railMap.indexOf(shown))
              jump(5)
            }}
          >
            Browse the rack <b>↗</b>
          </button>
        </div>
      </div>
      <div className="detail">
        <div className="dots">
          <Arrow step={step} dir={-1} plain />
          <Dots index={next ?? shown} pick={(i) => begin(i, delta(i - shown, 8) >= 0 ? 1 : -1)} />
          <Arrow step={step} dir={1} plain />
        </div>
        <h3>{p.name}</h3>
        <p>
          {shown === 1 ? 'Shot silk, magenta on violet' : p.kind + ' · ' + p.color}　
          <strong>{money(p.price)}</strong>
        </p>
        <Buy product={item(shown)} />
      </div>
    </>
  )
}
export function Footer() {
  const web = useRef(),
    [subscribed, submit] = useState(false)
  useFrame(9, (s) => paint(web.current, s, { kind: 'HANG', footer: true }))
  return (
    <>
      <canvas ref={web} />
      <div className="fabric" />
      <h1>
        <svg viewBox="0 0 690 238" aria-label={brand} preserveAspectRatio="none">
          <defs>
            <linearGradient id="threadGold">
              {Array.from({ length: 17 }, (_, j) => (
                <stop
                  key={j}
                  offset={j / 16}
                  stopColor={['#c89146', '#ffde89', '#ffe9a2', '#b78039'][j % 4]}
                />
              ))}
            </linearGradient>
            <pattern
              id="threads"
              width="3"
              height="3"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-17)"
            >
              <path d="M0 0H3" stroke="#52250b" strokeOpacity=".35" />
            </pattern>
          </defs>
          {outlines.map((d) => (
            <g key={d}>
              <path
                pathLength="1"
                fillRule="evenodd"
                stroke="url(#threadGold)"
                fill="url(#threadGold)"
                d={d}
              />
              <path fillRule="evenodd" fill="url(#threads)" d={d} />
            </g>
          ))}
        </svg>
      </h1>
      <footer>
        <div>
          <h3>
            Woven with heritage.
            <br />
            Draped for today.
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(true)
            }}
          >
            {subscribed ? (
              'Thank you · Demo only, no email saved.'
            ) : (
              <>
                <input type="email" required placeholder="Your email address" />
                <button>Subscribe ↗</button>
              </>
            )}
          </form>
        </div>
        <div>
          Shop
          <Link i={4} />
          <Link i={5} />
          <Link i={7} />
        </div>
        <div>
          Explore
          <Link i={1} />
          <Link i={2} />
          <Link i={8} />
        </div>
        <div>
          Visit us
          <p>
            Kanchipuram
            <br />
            Tamil Nadu, India
          </p>
          <Link i={0}>Back to top ↑</Link>
        </div>
        <div>
          Support<Link i={2}>Styling</Link>
          <Link i={8}>Custom weave</Link>
          <Link i={1}>Collections</Link>
        </div>
      </footer>
      <small>© {brand}　 ·　 ESTD 1952　 ·　 Concept store</small>
    </>
  )
}
