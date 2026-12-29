const reduce = matchMedia('(prefers-reduced-motion:reduce)'),
  mobile = () => innerWidth <= 760
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t
const mod = (x, n) => ((x % n) + n) % n
const delta = (x, n) => mod(x + n / 2, n) - n / 2
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const makeSpring = (x = 0) => ({ x, v: 0, to: x })
function spring(s, dt, k = 175, d = 23) {
  if (reduce.matches) {
    s.x = s.to
    s.v = 0
    return true
  }
  for (let left = dt; left > 0; left -= 1 / 120) {
    const h = Math.min(left, 1 / 120)
    s.v += (k * (s.to - s.x) - d * s.v) * h
    s.x += s.v * h
  }
  if (Math.abs(s.to - s.x) + Math.abs(s.v) < 0.0008) {
    s.x = s.to
    s.v = 0
    return true
  }
  return false
}
function sheet(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
function gold(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, w, 0)
  for (let j = 0; j <= 20; j++)
    g.addColorStop(j / 20, ['#edc263', '#ffed9f', '#ba893d', '#fff3ac', '#dcaf5b'][j % 5])
  return g
}
function lettering(g, w, h) {
  g.fillStyle = gold(g, w)
  g.font = '820 ' + Math.round(Math.min(0.124 * w, 0.229 * h)) + 'px Inter'
  g.letterSpacing = -w * 0.0075 + 'px'
  g.textBaseline = 'top'
  ;['Silk', 'for the', 'woven', 'divine.'].forEach((word, j) => {
    let wid = [0.19, 0.343, 0.367, 0.37][j] * w
    g.save()
    g.translate(j < 2 ? w * 0.043 : w * 0.603, h * (0.119 + 0.202 * (j % 2)))
    g.scale(wid / g.measureText(word).width, 1)
    g.fillText(word, 0, 0)
    g.restore()
  })
  g.globalCompositeOperation = 'source-atop'
  g.strokeStyle = '#6e411a42'
  g.lineWidth = 1
  g.beginPath()
  for (let x = -h; x < w; x += 4) {
    g.moveTo(x, 0)
    g.lineTo(x + h, h)
  }
  g.stroke()
  g.globalCompositeOperation = 'source-over'
}
function brocade(g, w, h) {
  const b = gold(g, w)
  g.fillStyle = b
  for (let y of [0, h * 0.989, h * 0.087, h * 0.91]) g.fillRect(0, y, w, h * 0.011)
  for (let j = 0; j < 14; j++) {
    let x = ((j + 0.5) * w) / 14
    for (let y of [h * 0.049, h * 0.951]) {
      g.save()
      g.translate(x, y)
      for (let k = 0; k < 8; k++) {
        g.rotate(Math.PI / 4)
        g.beginPath()
        g.ellipse(0, h * 0.014, h * 0.006, h * 0.014, 0, 0, 7)
        g.fill()
      }
      g.restore()
    }
  }
}
function panelTexture(im, silk) {
  const g = sheet(480, 650),
    a = g.canvas
  if (!im || !silk) return
  g.drawImage(silk, 0, 0, 480, 650)
  g.fillStyle = '#830315'
  g.globalCompositeOperation = 'color'
  g.fillRect(0, 0, 480, 650)
  g.globalCompositeOperation = 'source-over'
  g.fillStyle = '#24121b'
  g.fillRect(64, 72, 352, 506)
  let ratio = Math.min(352 / im.width, 506 / im.height)
  g.drawImage(
    im,
    240 - (im.width * ratio) / 2,
    325 - (im.height * ratio) / 2,
    im.width * ratio,
    im.height * ratio,
  )
  g.strokeStyle = gold(g, 480)
  g.lineWidth = 6
  g.strokeRect(62, 70, 356, 510)
  brocade(g, 480, 650)
  g.font = '44px Georgia'
  g.fillStyle = gold(g, 480)
  for (let j = 0; j < 5; j++) for (let x of [10, 426]) g.fillText(j % 2 ? '❧' : '✤', x, 142 + j * 96)
  return a
}

function curve(w, h) {
  const points = []
  let length = 0
  for (let j = 0; j <= 900; j++) {
    const u = j / 900 - 0.5,
      x = w * (u + 0.5)
    const y = h * (0.5 - (mobile() ? 0.06 : 0.285) * Math.tanh(21 * u ** 3) + 0.019 * Math.sin(17 * u))
    const width = h * (mobile() ? 0.54 : 0.77 - (Math.abs(u) * 1.76) ** 3 * 0.66)
    if (j) length += Math.hypot(x - points[j - 1].x, y - points[j - 1].y)
    points.push({ x, y, width, length })
  }
  const table = []
  for (let j = 1, d = 0; d < length; d += 2.5) {
    while (j < 900 && points[j].length < d) j++
    const a = points[j - 1],
      b = points[j],
      f = (d - a.length) / (b.length - a.length)
    table.push({
      x: mix(a.x, b.x, f),
      y: mix(a.y, b.y, f),
      width: mix(a.width, b.width, f),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
      u: (d - length / 2) / (w * (mobile() ? 0.83 : 0.285)),
    })
  }
  return table
}
export {
  clamp,
  mix,
  mod,
  delta,
  smooth,
  makeSpring,
  spring,
  sheet,
  lettering,
  panelTexture,
  curve,
  reduce,
  mobile,
}
