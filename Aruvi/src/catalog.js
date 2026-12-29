const brand = 'ARUVI',
  links = [
    'Home',
    'Moods',
    'Try the Look',
    'The Muse',
    'All Sarees',
    'The Rack',
    'Reels',
    'Bridal',
    'The Loom',
    'Visit the Store',
  ]
const catalog = [
  ['Arakku Nischayam Silk', 38700, 'Ruby', 'Bridal', '#81142a', 40],
  ['Magenta Shot Silk', 29800, 'Magenta', 'Shot silk', '#9c0768', 0],
  ['Maalai Marigold Linen', 8900, 'Orange', 'Kanjivaram', '#dd661a', 76],
  ['Turquoise Tide', 24600, 'Teal', 'Shot silk', '#007e78', -141],
  ['Rose Petal Silk', 24800, 'Pink', 'Kanjivaram', '#d71364', 18],
  ['Indigo Moon', 28600, 'Blue', 'Shot silk', '#20267a', -65],
  ['Temple Gold', 41500, 'Gold', 'Bridal', '#c28910', 94],
  ['Ivory Lotus', 36700, 'Ivory', 'Bridal', '#d6b986', 91],
].map(([name, price, color, kind, c, h], id) => ({ name, price, color, kind, c, h, id }))
const moods = [
  'Wedding Edit',
  'Kanchipuram Icons',
  'Banarasi Heirlooms',
  'Festive Radiance',
  'Zari Signatures',
  'Bridal Élan',
]
const pieces = ['Saree', 'Silk blouse', 'Temple choker', 'Jhumka pair', 'Gold bangles', 'Ottiyanam belt'],
  prices = [0, 3900, 8800, 4900, 3400, 10400]
const railNames = [
  'Koorai Rani Checks',
  'Neela Kanjivaram',
  'Ivory Brocade',
  'Koorai Madras Checks',
  'Magenta Shot Silk',
  'Temple Gold Brocade',
  'Mango Checks',
  'Ruby Checks',
]
const railMap = [4, 5, 7, 3, 1, 6, 2, 0]
const looks = [0, 5, 4, 3, 1, 6, 2, 7]
const anchors = [
  [
    [0.49, 0.66],
    [0.36, 0.26],
    [0.51, 0.2],
    [0.6, 0.14],
    [0.61, 0.44],
    [0.51, 0.47],
  ],
  [
    [0.48, 0.64],
    [0.31, 0.24],
    [0.5, 0.18],
    [0.62, 0.12],
    [0.42, 0.42],
    [0.48, 0.46],
  ],
  [
    [0.54, 0.62],
    [0.36, 0.25],
    [0.5, 0.18],
    [0.64, 0.12],
    [0.55, 0.42],
    [0.53, 0.46],
  ],
  [
    [0.52, 0.68],
    [0.34, 0.25],
    [0.49, 0.18],
    [0.36, 0.12],
    [0.28, 0.44],
    [0.49, 0.45],
  ],
  [
    [0.51, 0.67],
    [0.37, 0.23],
    [0.49, 0.17],
    [0.61, 0.12],
    [0.32, 0.43],
    [0.5, 0.44],
  ],
  [
    [0.51, 0.65],
    [0.32, 0.25],
    [0.49, 0.19],
    [0.61, 0.12],
    [0.4, 0.45],
    [0.5, 0.46],
  ],
  [
    [0.51, 0.66],
    [0.34, 0.25],
    [0.52, 0.19],
    [0.65, 0.13],
    [0.29, 0.43],
    [0.5, 0.45],
  ],
  [
    [0.5, 0.65],
    [0.32, 0.25],
    [0.5, 0.18],
    [0.63, 0.13],
    [0.42, 0.43],
    [0.5, 0.46],
  ],
]
const outlines = [
  'M3 186Q12 185 18 164L62 50Q46 23 21 48Q43 9 72 32C110 62 118 225 200 210Q140 251 101 169L92 142L39 142L31 168Q28 182 42 186ZM45 129L88 129L66 69Z',
  'M158 184Q171 183 171 168L171 53Q171 33 157 33C237 22 286 26 287 73Q288 114 245 112C279 156 300 208 368 209Q300 248 250 177L209 102Q250 100 247 66Q244 36 206 41L206 167Q206 181 224 184Z',
  'M280 35L345 31Q331 36 331 53V130Q331 169 368 169Q406 169 406 128V47Q407 11 456 4Q423 18 423 53V129Q423 182 363 182Q293 182 293 131V53Q294 36 280 35Z',
  'M432 46L509 41Q491 46 498 64L531 138L560 51Q582 -4 644 1Q595 12 577 51L525 184H507L455 67Q444 45 432 46Z',
  'M615 178Q631 174 631 154V44Q584 43 595 73Q585 88 575 72C568 36 610 31 681 29Q668 35 668 52V156Q669 175 687 178Z',
]
function item(i, k = 0) {
  let p = catalog[i]
  return {
    ...p,
    name: k ? p.color + ' ' + pieces[k] : p.name,
    price: prices[k] || p.price,
    pic: k ? 'p' + k : i,
    k,
  }
}
const railIds = [
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 1, 2, 3, 4, 5, 6, 7],
  [0, 3, 6, 7],
  [1, 2, 4, 5],
]
const reelIDs = [1, 3, 5, 7, 0],
  lamps = [1, 4, 6, 0, 7, 5, 3]
const allIds = catalog.map((p) => p.id)
const money = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
const style = (i) => ({ '--c': catalog[i].c, '--h': catalog[i].h + 'deg', '--sat': i === 7 ? 0.25 : 1 })
const src = (k) => 'assets/' + k + '.webp'
function railProduct(k, rail) {
  const p = item(railMap[k], rail === 1 ? 1 : 0)
  if (rail !== 1) {
    p.name = railNames[k]
    p.pic = 'rail' + k
    p.price = [14870, 28600, 36700, 16900, 29800, 35530, 21900, 18400][k]
  }
  return p
}
export {
  brand,
  links,
  catalog,
  moods,
  pieces,
  prices,
  looks,
  anchors,
  outlines,
  item,
  railProduct,
  railIds,
  railMap,
  railNames,
  allIds,
  money,
  style,
  src,
  reelIDs,
  lamps,
}
