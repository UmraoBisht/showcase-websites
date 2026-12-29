<div align="center">

<img src="screenshots/01-hero.jpg" alt="The first screen of Bunzo Burger: a tall burger with fries and a cola in front of giant letters on a red wall" width="100%">

# BUNZO BURGER

### Swipe it. Stack it. Watch it being packed.

An interactive 3D-styled website for **Bunzo Burger**, built with vanilla HTML, CSS, JavaScript, custom SVG lettering, and Lenis smooth scrolling. Swipe combos, build a burger layer by layer, turn the pages of a menu book, pile items on a kitchen scale, stretch pizza cheese, tear off poster offers, and watch your order go into the bag.

**[Run locally](#run-the-local-website)** &nbsp;·&nbsp; **[What is in here](#what-is-in-here)** &nbsp;·&nbsp; **[Take the tour](#take-the-tour)** &nbsp;·&nbsp; **[Prompts](prompts.md)** &nbsp;·&nbsp; **[Pseudocode](pseudocode.md)** &nbsp;·&nbsp; **[How we made it](how-we-made.md)**

</div>

---

## Run the local website

**Bunzo Burger** runs as a zero-framework local web app with generated food artwork in `assets/` (`.webp`), custom SVG brand lettering (`art.js` and `type.js`), Web Audio sound effects, and a static Node.js server (`server.mjs`). The [screenshots](screenshots) below are captured directly from the live Bunzo Burger scenes across desktop and mobile.

Use **Node.js 20 or later**. Run `npm ci` once, then `npm start` (or `npm run dev`) and open [the local preview](http://127.0.0.1:5173/). Set `PORT` to serve on a different port, and run `npm test` for the catalog and motion checks.

- **Browse & play:** Pick a combo with the tabs, arrows, Left/Right keys, or a swipe. Scroll to stack the 11-layer **Bunzo Double**, turn menu pages, and pull a pizza slice; tap items on the weighing scale to automatically detect combo savings. The ticket in the nav bar tracks total order weight in grams.
- **Motion & audio:** The pause button next to the logo reduces motion and saves the preference in `localStorage` (`bunzo.motion`), defaulting to your operating system setting. The site uses `Lenis` (`motion.js`) for short desktop scrolls and native touch scrolling on mobile, while distant section jumps go straight to the scene. Use the speaker button to toggle synthesized sound effects.
- **Local checkout simulation:** Orders stay in the browser (`bunzo.order` in `localStorage`). Submitting the checkout form boxes pizzas, drops items into a **Bunzo Burger** carrier bag, folds it shut, and stamps an order number—no contact details are sent, no real order is placed, and no payment is taken.

## What is in here

| Path | What you get |
|---|---|
| 🌐 **[index.html](index.html)** | Single-page markup for all 10 scenes, checkout form, and credits dialog |
| ⚡ **[app.js](app.js)** | Scene controllers, shared cart, packing sequence, and footer physics playground |
| 🍔 **[catalog.js](catalog.js)** | Dish catalog, prices, weights, burger layers, offers, and combo matching |
| 🎨 **[art.js](art.js)** & **[type.js](type.js)** | **Bunzo Burger** SVG logo mark, sprite-sheet food helpers, and bent SVG display lettering |
| 🎞️ **[motion.js](motion.js)** | Web Animations slide keyframes and idle-aware `Lenis` scroll controller |
| 🎭 **[style.css](style.css)**, **[scenes.css](scenes.css)** & **[mobile.css](mobile.css)** | Scene themes, 3D menu book, kitchen scale, tear posters, and portrait mobile layouts |
| 🖥️ **[server.mjs](server.mjs)** | Zero-dependency Node.js static server with `ETag` and cache headers |
| 🖼️ **[assets](assets)** | Local `.webp` food artwork, sprite sheets, studio backdrop, and `.svg` textures/icon |
| ✅ **[test](test)** | `node --test` checks for catalog data, combo pricing, asset presence, and scroll behavior |
| 📸 **[screenshots](screenshots)** | 19 full-size screenshots captured from the live Bunzo Burger desktop and mobile scenes |
| 🧩 **[prompts.md](prompts.md)** | 13 short prompts with the idea behind each part |
| ⚙️ **[pseudocode.md](pseudocode.md)** | The general logic in a few plain lines |
| 📖 **[how-we-made.md](how-we-made.md)** | The short story behind the design and layout |

---

## The visit in one line

<div align="center">

**Combos** &nbsp;→&nbsp; **Burger** &nbsp;→&nbsp; **Menu** &nbsp;→&nbsp; **Range** &nbsp;→&nbsp; **Scale** &nbsp;→&nbsp; **Pizza** &nbsp;→&nbsp; **Offers** &nbsp;→&nbsp; **Photo blocks** &nbsp;→&nbsp; **Order** &nbsp;→&nbsp; **Footer**

<table>
<tr>
<td align="center" width="280"><h2>10</h2>sections to play with</td>
<td align="center" width="280"><h2>11</h2>layers in the burger</td>
<td align="center" width="280"><h2>5</h2>offers to tear off</td>
</tr>
</table>

</div>

---

## Take the tour

### 1. The logo stacks itself

<img src="screenshots/02-preloader.jpg" alt="Four moments of the preloader: the bun landing, falling letters, a small burst, and the finished Bunzo Burger logo" width="100%">

The logo builds itself on a white page, then flies up into the nav bar.

<sub>The idea: [prompt 2](prompts.md#2-preloader-and-nav-bar) · The logic: [pseudocode 1](pseudocode.md#1-from-logo-to-page)</sub>

### 2. Swipe the combos

<img src="screenshots/03-the-crunch.jpg" alt="A chicken bucket with wings, nuggets, fries and a cola on a yellow wall" width="100%">

<img src="screenshots/04-the-lot.jpg" alt="Pizza, burger, chicken, fries, cola and donuts together on a blue wall" width="100%">

Four combos, four colours. Swipe, and the whole room changes.

<sub>The idea: [prompt 3](prompts.md#3-the-combos) · The logic: [pseudocode 2](pseudocode.md#2-one-order-for-the-whole-site)</sub>

### 3. Eleven layers land

<img src="screenshots/05-burger-layers.jpg" alt="A half-built burger with the weight so far in huge red numbers" width="100%">

<img src="screenshots/06-burger.jpg" alt="The finished burger with the list of its layers" width="100%">

Scroll, and the burger builds itself. The number behind it is its weight.

<sub>The idea: [prompt 4](prompts.md#4-the-burger-layer-by-layer) · The logic: [pseudocode 4](pseudocode.md#4-stacking-the-burger)</sub>

### 4. Open the menu

<img src="screenshots/07-menu-book.jpg" alt="An open menu book on a wooden table, with a burger standing up from the page" width="100%">

A real book on a wooden table. The pages turn as you scroll.

<sub>The idea: [prompt 5](prompts.md#5-the-menu-book) · The logic: [pseudocode 5](pseudocode.md#5-turning-the-menu)</sub>

### 5. Pick from the range

<img src="screenshots/08-range-burgers.jpg" alt="Six burgers on cards of different sizes on a red wall" width="100%">

<img src="screenshots/09-range-fries.jpg" alt="Six kinds of fries on cards on a yellow wall" width="100%">

<img src="screenshots/10-range-combos.jpg" alt="Six combos on cards on a green wall" width="100%">

Burgers, fries and combos. The cards turn over and the wall changes colour.

<sub>The idea: [prompt 6](prompts.md#6-the-range) · The logic: [pseudocode 2](pseudocode.md#2-one-order-for-the-whole-site)</sub>

### 6. Pile it up

<img src="screenshots/11-scale.jpg" alt="A red kitchen scale with a pile of food on its pan" width="100%">

Tap a food and it drops on the scale. Weight and price follow.

<sub>The idea: [prompt 7](prompts.md#7-the-weighing-scale) · The logic: [pseudocode 6](pseudocode.md#6-filling-the-scale)</sub>

### 7. Pull a slice

<img src="screenshots/12-pizza.jpg" alt="A pizza on green tiles with one slice pulled away and the cheese stretching" width="100%">

Spin the pizza, change the topping, and see how far the cheese goes.

<sub>The idea: [prompt 8](prompts.md#8-the-pizza) · The logic: [pseudocode 3](pseudocode.md#3-one-section-at-a-time)</sub>

### 8. Tear off the offers

<img src="screenshots/13-offer.jpg" alt="A loud red poster with the words Double Date, two burgers and a circled price" width="100%">

<img src="screenshots/14-offer-tear.jpg" alt="The poster tearing down the middle with a green one behind it" width="100%">

Five loud posters. Tear one off and the next is behind it.

<sub>The idea: [prompt 9](prompts.md#9-the-offers) · The logic: [pseudocode 7](pseudocode.md#7-changing-the-offer)</sub>

### 9. Turn the blocks

<img src="screenshots/15-photo-blocks.jpg" alt="A wall of small blocks that together show a man biting into pizza" width="100%">

Tap one block and the whole wall shows someone else eating.

<sub>The idea: [prompt 10](prompts.md#10-the-photo-blocks)</sub>

### 10. Watch it being packed

<img src="screenshots/16-order.jpg" alt="A paper bag, the order slip and a short form" width="100%">

<img src="screenshots/17-packed.jpg" alt="A sealed paper bag on a pizza box, next to the ticked slip" width="100%">

Place the order and it is boxed, bagged and sealed in front of you. Nothing is sent anywhere yet.

<sub>The idea: [prompt 11](prompts.md#11-order-and-packing) · The logic: [pseudocode 8](pseudocode.md#8-packing-the-order)</sub>

### 11. Knock the food about

<img src="screenshots/18-footer.jpg" alt="The word Bunzo in huge red letters with food lying around them" width="100%">

The last screen is a playground.

<sub>The idea: [prompt 12](prompts.md#12-the-footer)</sub>

### 12. On a phone

<img src="screenshots/19-phone.jpg" alt="Four phone screens: the first combo, the range, the scale and an offer" width="100%">

Every section has its own upright version, with the buttons near the thumb.

<sub>The idea: [prompt 13](prompts.md#13-on-a-phone) · The logic: [pseudocode 9](pseudocode.md#9-keeping-it-smooth)</sub>

---

## Make something of your own

1. Look through the [screenshots](screenshots) and pick the part you like most.
2. Read the matching idea in [prompts.md](prompts.md).
3. Try it with your own food, your own name and your own colours.

<div align="center">

**[See the ideas →](prompts.md)**

</div>

<sub>Dishes, prices and offers are made up for demo purposes. Food, people, studio backdrop and kitchen props in Bunzo Burger are generated artwork.</sub>
