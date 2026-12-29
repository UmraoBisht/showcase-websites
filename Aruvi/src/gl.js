import { curve, sheet, lettering, panelTexture, mobile, reduce } from './physics'
import { imageFor, size, stages } from './runtime'
import { catalog } from './catalog'

// Coordinates always run through the full source rectangle. Edge pinning keeps
// the hem and side threads attached when the centre of a hanging silk billows.
const vertex = `
attribute vec2 aUV;
attribute vec4 aPath;
uniform float time,fold,opening,tail,scroll,travel,still;
uniform vec2 pointer;
varying vec2 uv;
varying vec3 normal;
varying float farEdge;
void main(){
 uv=aUV;vec2 p=aUV;float z=0.;farEdge=0.;
 float x=p.x,y=p.y;
 float breath=time*.88;
 float phase=x*40.+.68*sin(15.*x+breath+y)+.45*sin(breath*1.5+y*.65);
 float d=x-fold;
 float crest=exp(-d*d*122.);
 float press=exp(-dot(p-pointer,p-pointer)*38.);
 float envelope=sin(3.14159265*x);
 float slope=.45*cos(phase)+.14*cos(phase*2.3);
 #ifdef HANG
 z=.011*sin(phase)+.006*sin(phase*2.3)+.053*crest-.044*press;
 slope+=-12.93*d*crest+3.34*(x-pointer.x)*press;
 p.x+=envelope*(.004*sin(phase)+.0021*sin(phase*2.3)+.48*d*crest+.31*(x-pointer.x)*press);
 p.y+=sin(3.14159265*y)*(.011*sin(phase*.65)+.022*press+.018*crest+scroll*.011);
 #endif
 #ifdef CURTAIN
 float left=step(.5,x);
 float halfU=2.*min(x,1.-x);
 float gather=clamp(mix(opening,tail,sin(1.57*y)),0.,1.09);
 float pinch=gather*(.7+.17*sin(y*3.15)-.22*exp(-y*7.));
 // Eight pleats per half. Each leg has a fixed arc length in local silk space.
 // Its shorter screen projection is compensated by depth, including at the swinging hem.
 float projection=.5*(1.-pinch);
 float lengthRatio=projection/.555;
 float depth=sqrt(1.-lengthRatio*lengthRatio);
 float phaseU=halfU*8.;
 float wave=phaseU*6.283185;
 float dist=projection*halfU;
 p.x=mix(dist,1.-dist,left);
 slope=sin(wave)*depth/lengthRatio*(1.-left*2.);
 z=.555/8.*depth*(abs(fract(phaseU)-.5)-.25);
 #endif
 #ifdef MUSE
 farEdge=abs(2.*aPath.x-1.);
 float ripple=.014*sin(29.*aPath.x+time);
 p=vec2(aPath.x,aPath.y+(y-.5)*aPath.z+ripple);
 p.x+=1.-travel;
 uv=vec2(aPath.w+fold+.5,y);
 slope=.52*sin(38.*aPath.x+time*.65)+.14*cos(78.*aPath.x);
 z=.1*farEdge;
 #endif
 #ifdef LOOM
 float wave=sin(12.*x+time*1.1+y);
 p.y+=opening*(.032*wave+.015*sin(20.*x-time)) * sin(3.14159*y);
 z=.03*wave; slope=.45*cos(12.*x+time*1.1+y);
 #endif
 normal=normalize(vec3(-slope,.08*sin(phase+y*2.),1.));
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,z,1.);
}`
const fragment = `
precision highp float;
varying vec2 uv;
varying vec3 normal;
varying float farEdge;
uniform sampler2D silk,decor;
uniform vec3 tintA,tintB;
uniform float fold,direction,time,mode,opening;
uniform vec2 resolution;
void main(){
 vec2 st=uv;
 vec3 n=normalize(normal);
 vec3 base=texture2D(silk,st).rgb;
 vec3 tint=tintA;
 float light=dot(n,normalize(vec3(.26,-.17,1.)));
 float glint=pow(max(0.,light),24.);
 vec2 pixels=st*resolution;
 float warp=sin(pixels.x*2.66),weft=cos(pixels.y*2.8);
 float crossThread=step(0.,warp*weft);
 float metal=smoothstep(.015,.19,base.g-base.b);
 #ifdef HANG
 float side=step(0.,direction*(gl_FragCoord.x/resolution.x-fold));
 tint=mix(tintA,tintB,side);
 if(mode>.5)metal=max(metal,smoothstep(.65,.88,st.y));
 #endif
 #ifdef MUSE
 vec2 cell=vec2(mod(floor(st.x),4.),mod(floor(st.x/4.),2.));
 vec2 coord=(cell+vec2(.001+.998*fract(st.x),st.y*.998+.001))/vec2(4.,2.);
 base=texture2D(silk,coord).rgb;
 metal=smoothstep(.0,.18,base.g-base.b);
 base=mix(base,vec3(.79,.49,.13)*(.32+base.r),smoothstep(.63,1.,farEdge));
 base*=1.-.48*farEdge*farEdge;
 #endif
 #ifdef LOOM
 vec3 row=texture2D(decor,vec2(.25,st.y)).rgb;
 vec3 border=texture2D(decor,vec2(.75,st.y)).rgb;
 float edge=min(st.x,1.-st.x);
 tint=mix(row,border,1.-step(.088,edge));
 float ornament=step(.46,cos(edge*270.+sin(st.y*91.)*2.));
 metal=max(metal,step(edge,.088)*max(.24,ornament));
 #endif
 #ifndef MUSE
 if(tint.r>=0.){
  float energy=dot(base,vec3(.45,.31,.24));
  vec3 dyed=tint*(.35+1.62*energy);
  base=mix(dyed,base,metal);
 }
 #endif
 #ifdef HANG
 vec4 letters=texture2D(decor,st);
 base=mix(base,letters.rgb,letters.a);metal=max(metal,letters.a);
 #endif
 vec3 along=base*vec3(1.035,.974,1.02),across=base*vec3(.82,1.04,1.19);
 vec3 woven=mix(along,across,clamp(.08+.56*abs(n.x)+.10*crossThread,0.,1.));
 float stripe=exp(-40.*(n.x-.24)*(n.x-.24));
 float flash=step(.935,weft)*step(.6,warp)*glint;
 vec3 color=woven*(.78+.23*light+.035*mix(weft,warp,crossThread));
 color+=vec3(.94,.69,.42)*(.115*stripe+.05*glint);
 color=mix(color,base*(.65+.46*light)+vec3(1.,.81,.46)*(.22*glint+.31*flash),metal);
 gl_FragColor=vec4(color,1.);
}`
// The light layer is composited across the stone, brass, petals and silk together.
const lightFragment = `
precision highp float;
varying vec2 uv;
uniform vec2 resolution;
uniform vec3 lights[8];
uniform sampler2D silk;
void main(){
 vec2 metric=resolution/max(resolution.x,resolution.y);
 vec2 st=uv;
 if(resolution.x<resolution.y) st.y=(uv.y-.1375)/.75;
 vec2 stepUV=vec2(.002,0.);
 float value=texture2D(silk,st).g;
 vec2 relief=vec2(texture2D(silk,st+stepUV).g-value,texture2D(silk,st+stepUV.yx).g-value);
 vec3 normal=normalize(vec3(2.*relief+vec2((.5-uv.x)*.65,0.),1.));
 vec3 sum=vec3(0.);
 for(int i=0;i<8;i++){
   vec3 lamp=lights[i];
   vec2 delta=(lamp.xy-uv)*metric;
   float rr=dot(delta,delta);
   float incidence=max(dot(normal,normalize(vec3(delta,.055))),0.);
   float glow=lamp.z/(1.+rr*490.);
   sum+=glow*(vec3(.64,.27,.075)*(.56+incidence*(.86+value)) + vec3(.37,.24,.10)*exp(-rr*1950.));
 }
 gl_FragColor=vec4(sum,1.);
}`
const states = new WeakMap()
function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
  return shader
}
function setup(canvas, kind) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    depth: false,
  })
  if (!gl) return null
  const prefix = '#define ' + kind + '\n'
  const program = gl.createProgram()
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, kind === 'LAMPS' ? lightFragment : fragment],
  ]) {
    const shader = compile(gl, type, prefix + code)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const loc = {}
  if (kind === 'LAMPS') loc.lights = gl.getUniformLocation(program, 'lights[0]')
  for (const key of [
    'time',
    'fold',
    'pointer',
    'resolution',
    'tintA',
    'tintB',
    'mode',
    'travel',
    'opening',
    'tail',
    'scroll',
    'direction',
    'silk',
    'decor',
  ])
    loc[key] = gl.getUniformLocation(program, key)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  for (const [name, count, offset] of [
    ['aUV', 2, 0],
    ['aPath', 4, 8],
  ]) {
    const a = gl.getAttribLocation(program, name)
    if (a >= 0) {
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, count, gl.FLOAT, false, 24, offset)
    }
  }
  const indices = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices)
  for (const [i, key] of ['silk', 'decor'].entries()) {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)
    gl.uniform1i(loc[key], i)
  }
  return { gl, loc, kind }
}
function mesh(r, w, h) {
  const { gl, kind } = r
  const path = kind === 'MUSE' ? curve(w, h) : null
  const nx = path ? path.length - 1 : kind === 'CURTAIN' ? 129 : kind === 'LAMPS' ? 1 : 166
  const ny = path || kind === 'LAMPS' ? 1 : kind === 'CURTAIN' ? 24 : 36
  const vertices = [],
    indices = []
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      // Separate centre vertices let the two curtain halves part without a connecting face.
      const seam = kind === 'CURTAIN'
      const mid = Math.floor(nx / 2)
      const u = seam ? (i <= mid ? (i / mid) * 0.49999 : 0.50001 + ((i - mid - 1) / mid) * 0.49999) : i / nx
      const point = path?.[i]
      vertices.push(
        u,
        j / ny,
        point ? point.x / w : 0,
        point ? point.y / h : 0,
        point ? point.width / h : 0,
        point?.u || 0,
      )
      if (!i || !j || (seam && i === mid + 1)) continue
      const k = j * (nx + 1) + i
      indices.push(k - nx - 2, k - nx - 1, k, k - nx - 2, k, k - 1)
    }
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)
  r.count = indices.length
  r.w = w
  r.h = h
}
function upload(gl, i, source) {
  gl.activeTexture(gl.TEXTURE0 + i)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
}
const dyes = catalog.map((p) =>
  p.c
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16) / 255),
)
const original = [-1, -1, -1]
let atlas,
  panels = 0
function museAtlas(warming) {
  if (panels === catalog.length) return atlas.canvas
  const silk = imageFor('shot')
  if (!silk) return
  atlas ??= sheet(1920, 1300)
  if (!atlas) return
  // Build one band at a time in the idle queue, or finish when the strip comes on screen.
  const limit = warming ? panels + 1 : catalog.length
  if (!warming) catalog.forEach((p) => imageFor('editor' + p.id))
  while (panels < limit) {
    const photo = imageFor('editor' + panels)
    if (!photo) return
    atlas.drawImage(panelTexture(photo, silk), (panels % 4) * 480, Math.floor(panels / 4) * 650)
    panels++
  }
  return panels === catalog.length ? atlas.canvas : null
}
function draw(canvas, s, o, warming = false) {
  let r = states.get(canvas)
  if (!r) {
    r = setup(canvas, o.kind)
    if (!r) {
      canvas.classList.add('failed')
      return false
    }
    states.set(canvas, r)
    if (!canvas.dataset.renderer) {
      canvas.dataset.renderer = 'webgl'
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        canvas.classList.remove('ready')
        if (o.kind === 'CURTAIN') {
          s.el.querySelectorAll('.fabricReady').forEach((el) => el.classList.remove('fabricReady'))
          s.el.querySelectorAll('canvas.ready').forEach((el) => el.classList.remove('ready'))
        }
      })
      canvas.addEventListener('webglcontextrestored', () => {
        states.delete(canvas)
        stages.forEach((t) => (t.dirty = true))
      })
    }
  }
  const { gl, loc } = r
  if (gl.isContextLost()) return false
  const w = canvas.width,
    h = canvas.height
  const bg =
    o.kind === 'MUSE'
      ? museAtlas(warming)
      : imageFor(o.kind === 'LAMPS' ? 'corridor' : o.footer ? 'end' : 'shot')
  if (!bg) return false
  if (!r.base) {
    upload(gl, 0, bg)
    r.base = true
  }
  if (warming) return true
  if (r.w !== w || r.h !== h) {
    mesh(r, w, h)
    r.letter = false
  }
  if (!r.letter || (o.pattern && o.version !== r.version)) {
    const useLetters = o.kind === 'HANG' && !o.footer && !mobile() && innerWidth / innerHeight > 1.05
    const layer = sheet(useLetters ? w : 1, useLetters ? h : 1)
    if (!layer) return false
    if (useLetters) lettering(layer, w, h)
    upload(gl, 1, o.pattern || layer.canvas)
    r.letter = true
    r.version = o.version
  }
  gl.viewport(0, 0, w, h)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform2f(loc.resolution, w, h)
  if (o.lights) gl.uniform3fv(loc.lights, o.lights)
  gl.uniform2f(loc.pointer, s.inside && !reduce.matches ? s.x : -2, s.inside && !reduce.matches ? s.y : -2)
  gl.uniform3fv(loc.tintA, dyes[o.id] && o.id !== 1 ? dyes[o.id] : original)
  gl.uniform3fv(loc.tintB, dyes[o.next] && o.next !== 1 ? dyes[o.next] : original)
  for (const [key, value] of Object.entries({
    time: s.t,
    scroll: s.progress,
    fold: o.fold ?? -2,
    direction: o.dir ?? -1,
    mode: o.footer ? 1 : 0,
    travel: o.travel ?? 1,
    opening: o.open ?? 0,
    tail: o.tail ?? 0,
  }))
    gl.uniform1f(loc[key], value)
  gl.drawElements(gl.TRIANGLES, r.count, gl.UNSIGNED_SHORT, 0)
  canvas.classList.add('ready')
  return true
}
export function paint(canvas, s, o) {
  if (!canvas || canvas.classList.contains('failed') || !size(canvas, o.kind === 'LAMPS' ? 0.55 : 1))
    return false
  try {
    return draw(canvas, s, o)
  } catch (e) {
    console.warn('Silk layer unavailable', e)
    canvas.classList.add('failed')
    return false
  }
}
// All six arches use one GL context, so a phone never needs six extra texture caches.
let curtainSource
export function prepareScene(s) {
  const kind = { 0: 'HANG', 1: 'CURTAIN', 3: 'MUSE', 7: 'LAMPS', 8: 'LOOM', 9: 'HANG' }[s.n]
  if (!kind) return true
  const target =
    s.n === 1 ? (curtainSource ??= document.createElement('canvas')) : s.el.querySelector('canvas')
  if (target.classList.contains('failed')) return true
  try {
    return draw(target, s, { kind, footer: s.n === 9 }, true)
  } catch {
    target.classList.add('failed')
    return true
  }
}
export function curtains(canvas, s, o) {
  if (!size(canvas, 0.85)) return
  const source = (curtainSource ??= document.createElement('canvas'))
  if (source.classList.contains('failed')) return
  if (source.width !== 384) {
    source.width = 384
    source.height = 640
  }
  try {
    if (!draw(source, s, { ...o, kind: 'CURTAIN' })) return
    const c = canvas.getContext('2d')
    if (!c) return
    c.clearRect(0, 0, canvas.width, canvas.height)
    c.drawImage(source, 0, 0, canvas.width, canvas.height)
    canvas.classList.add('ready')
  } catch {
    source.classList.add('failed')
  }
}
