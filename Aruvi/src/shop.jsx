import { createContext, useContext, useState, useLayoutEffect, useEffect, useRef } from 'react'
import {
  money,
  links,
  brand,
  item,
  catalog,
  style,
  src,
  railProduct,
  railIds,
  railMap,
  reelIDs,
} from './catalog'
import { mod, reduce } from './physics'
import { runtime, stages } from './runtime'

const ShopContext = createContext(null)
export const useShop = () => useContext(ShopContext)

export function Icon({ cart = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path
        d={
          cart
            ? 'M5 8H19L20 21H4Z M9 10V6a3 3 0 016 0V10'
            : 'M12 21L3.5 12C-2 5 7 0 12 6C17 0 26 5 20.5 12Z'
        }
      />
    </svg>
  )
}
export function Image({ name, alt = '', className = '', eager = false, ...rest }) {
  return (
    <img
      src={src(name)}
      alt={alt}
      className={className}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      {...rest}
    />
  )
}
export function Heading({ n, first, last }) {
  const label = [
    '',
    'The ' + brand + ' archive, since 1952',
    'Styled head to toe',
    'The Muse',
    'All sarees',
    'The Rack',
    'THE MUSE REELS',
    'For the muhurtham, and every vow after',
    'Weave your own',
  ][n]
  return (
    <div className="heading">
      <small>⸻　{label}</small>
      <h2>
        {first} <em>{last}</em>
      </h2>
    </div>
  )
}
export function Arrow({ step, dir, plain = false }) {
  return (
    <button
      aria-label={dir === 1 ? 'Next' : 'Previous'}
      className={plain ? '' : 'round'}
      onClick={() => step(dir)}
    >
      {dir === 1 ? '›' : '‹'}
    </button>
  )
}
export function Arrows({ step, children }) {
  return (
    <div className="arrows">
      <Arrow step={step} dir={-1} />
      {children}
      <Arrow step={step} dir={1} />
    </div>
  )
}
export function Dots({ index, pick }) {
  return catalog.map((p, i) => (
    <button
      key={i}
      style={style(i)}
      aria-label={p.name}
      aria-pressed={i === index}
      className={'dot ' + (i === index ? 'active' : '')}
      onClick={() => pick(i)}
    />
  ))
}
export function Heart({ product }) {
  const { wish, save } = useShop(),
    saved = wish.some((p) => p.name === product.name)
  return (
    <button
      className={'round ' + (saved ? 'saved' : '')}
      aria-label={'Save ' + product.name}
      aria-pressed={saved}
      data-save={product.id}
      onClick={() => save(product)}
    >
      <Icon />
    </button>
  )
}
export function Buy({ product }) {
  const { add } = useShop()
  return (
    <div className="actions">
      <Heart product={product} />
      <button
        className="red"
        aria-label={'Add to bag ' + product.name}
        onClick={(e) => add([product], e.currentTarget)}
      >
        Add to bag <b>+</b>
      </button>
    </div>
  )
}
export const discount = (group) =>
  group.map((p) => ({ ...p, price: Math.round(p.price * 0.9), size: '10% off' }))
export const total = (group) => group.reduce((sum, p) => sum + p.price, 0)

export function Store({ children }) {
  const [bag, setBag] = useState([]),
    [wish, setWish] = useState([]),
    [modal, open] = useState(null)
  const dialog = useRef(null)
  const close = () => open(null)
  useLayoutEffect(() => {
    const d = dialog.current
    runtime.paused = !!modal
    if (modal) {
      runtime.scroll?.stop()
      document.querySelectorAll('main video').forEach((v) => v.pause())
      if (!d.open) d.showModal()
      d.scrollTop = 0
    } else {
      if (d.open) d.close()
      runtime.scroll?.start()
      stages.forEach((s) => (s.dirty = true))
    }
  }, [modal])
  function pulse(selector) {
    if (!reduce.matches)
      document
        .querySelector(selector)
        ?.animate([{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], { duration: 430 })
  }
  function add(group, b) {
    if (b) {
      b.classList.add('accepted')
      setTimeout(() => b.classList.remove('accepted'), 1200)
    }
    setBag((old) => old.concat(group))
    pulse('.cart')
    open({ type: 'drawer', added: group.length })
  }
  function save(p) {
    setWish((old) =>
      old.some((q) => q.name === p.name) ? old.filter((q) => q.name !== p.name) : [...old, p],
    )
    pulse('.wishes')
    open({ type: 'drawer', saved: true })
  }
  return (
    <ShopContext.Provider value={{ wish, bag, add, save, open, close, modal }}>
      {children}
      <dialog
        ref={dialog}
        data-lenis-prevent=""
        aria-label={modal?.saved ? 'Wishlist' : modal?.type}
        className={modal?.type || ''}
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClick={(e) => {
          if (e.target === dialog.current && e.clientX < e.currentTarget.getBoundingClientRect().left)
            close()
        }}
      >
        {modal && (
          <>
            <button className="round close" aria-label="Close" onClick={close}>
              ×
            </button>
            {modal.type === 'drawer' && (
              <Drawer
                saved={modal.saved}
                added={modal.added}
                remove={(j) => setBag((old) => old.filter((_, k) => j !== k))}
              />
            )}
            {modal.type === 'product' && <Product key={modal.k} {...modal} />}
            {modal.type === 'story' && <Story key={modal.k} k={modal.k} />}
          </>
        )}
      </dialog>
    </ShopContext.Provider>
  )
}
function Drawer({ saved, added, remove }) {
  const { wish, bag, add, save, close } = useShop(),
    group = saved ? wish : bag
  return (
    <>
      {!!added && (
        <output key={group.length}>{added === 1 ? 'Added to bag' : added + ' pieces added'}</output>
      )}
      <h2>
        {saved ? 'Wishlist' : 'Shopping bag'} ({group.length})
      </h2>
      {group.map((p, j) => (
        <article key={p.name + j}>
          <Image name={p.pic} eager />
          <div>
            {p.name}
            <p>
              {money(p.price)}　{p.size}
            </p>
            {saved && (
              <button className="red" onClick={() => add([p])}>
                Add to bag
              </button>
            )}
          </div>
          <button
            className="round"
            aria-label={'Remove ' + p.name}
            onClick={() => (saved ? save(p) : remove(j))}
          >
            ×
          </button>
        </article>
      ))}
      {!group.length ? (
        <p>No pieces yet.</p>
      ) : (
        <>
          <h3>Total　{money(total(group))}</h3>
          {!saved && <p>Demo bag · Checkout unavailable</p>}
        </>
      )}
      <button className="red" onClick={close}>
        Continue browsing ↗
      </button>
    </>
  )
}
function Product({ k, category, origin }) {
  const { open, add } = useShop(),
    [back, turn] = useState(false),
    [size, select] = useState(0),
    pic = useRef(null)
  const product = railProduct(k, category),
    list = railIds[category],
    j = list.indexOf(k)
  const step = (d) => open({ type: 'product', k: list[mod(j + d, list.length)], category })
  useEffect(() => {
    if (reduce.matches) return
    const rect = pic.current.getBoundingClientRect()
    const x = origin ? origin.left + origin.width / 2 - rect.left - rect.width / 2 : 0,
      y = origin ? origin.top + origin.height / 2 - rect.top - rect.height / 2 : 0
    pic.current.animate(
      [
        {
          transform:
            'translate(' +
            x +
            'px,' +
            y +
            'px) scale(' +
            (origin ? origin.height / rect.height : 1) +
            ') perspective(900px) rotateY(58deg)',
        },
        { transform: 'scale(1.04) rotateY(-6deg)', offset: 0.76 },
        { transform: 'none' },
      ],
      { duration: 700, easing: 'cubic-bezier(.18,.7,.2,1)' },
    )
  }, [])
  return (
    <>
      <div className="productPic" ref={pic} style={style(railMap[k])}>
        <Image
          key={String(back)}
          name={back ? 'back' + k : product.pic}
          className={category === 1 ? 'tint' : ''}
          eager
          alt={product.name}
        />
      </div>
      <div>
        <Arrows step={step} />
        <small>
          {category === 1 ? 'Blouse' : 'Silk saree'} · {j + 1} of {list.length}
        </small>
        <h2>{product.name}</h2>
        <h3>{money(product.price)}</h3>
        {category !== 1 &&
          ['Front', 'Back'].map((label, i) => (
            <button key={label} aria-pressed={back === !!i} onClick={() => turn(!!i)}>
              {label}
            </button>
          ))}
        <p>Blouse size</p>
        <div className="sizes">
          {[34, 36, 38, 40, 42].map((x) => (
            <button className={x === size ? 'red' : ''} key={x} onClick={() => select(x)}>
              {x}
            </button>
          ))}
        </div>
        <p>
          <button
            className="red order"
            disabled={!size}
            onClick={() => add([{ ...product, size: 'Size ' + size }])}
          >
            {size ? 'Add to bag ＋' : 'Select a size'}
          </button>{' '}
          <Heart product={product} />
        </p>
      </div>
    </>
  )
}
function Story({ k }) {
  const { open, close, add } = useShop(),
    [playing, setPlaying] = useState(false)
  const j = reelIDs.indexOf(k),
    video = useRef(null),
    meter = useRef(null),
    finger = useRef(null)
  const step = (d) => open({ type: 'story', k: reelIDs[mod(j + d, reelIDs.length)] })
  const play = () => video.current?.play().catch(() => setPlaying(false))
  const toggle = () => (video.current.paused ? play() : video.current.pause())
  useEffect(() => {
    const v = video.current
    const keys = (e) => {
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    play()
    addEventListener('keydown', keys)
    return () => {
      v.pause()
      removeEventListener('keydown', keys)
    }
  }, [])
  function start(e) {
    finger.current = { y: e.clientY, t: e.timeStamp, playing }
    e.currentTarget.setPointerCapture(e.pointerId)
    video.current.pause()
  }
  function end(e) {
    const from = finger.current
    if (!from) return
    finger.current = null
    if (e.clientY - from.y > 65) return close()
    const x = e.clientX / innerWidth
    if (e.timeStamp - from.t < 245 && (x < 0.38 || x > 0.62)) step(x < 0.38 ? -1 : 1)
    else if (from.playing) play()
  }
  return (
    <>
      <div className="bars">
        {reelIDs.map((id, n) => (
          <progress key={id} ref={n === j ? meter : null} max="1" value={n < j ? 1 : 0} />
        ))}
      </div>
      <video
        ref={video}
        playsInline
        autoPlay
        poster={src('editor' + k)}
        src={'assets/story-' + k + '.mp4'}
        onTimeUpdate={(e) => {
          const v = e.currentTarget
          if (v.duration && meter.current) meter.current.value = v.currentTime / v.duration
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onPointerDown={start}
        onPointerUp={end}
        onPointerCancel={() => {
          if (finger.current?.playing) play()
          finger.current = null
        }}
        onEnded={() => !reduce.matches && step(1)}
      />
      <h3>{catalog[k].name}</h3>
      <div className="player">
        <Arrow step={step} dir={-1} />
        <button className="round toggle" onClick={toggle}>
          {playing ? 'Ⅱ' : '▶'}
        </button>
        <button className="red" onClick={() => add([item(k)])}>
          Add to bag ＋
        </button>
        <Arrow step={step} dir={1} />
      </div>
    </>
  )
}
