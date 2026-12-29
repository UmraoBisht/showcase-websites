// Prices are in rupees. The same item IDs drive the menu, scale, receipt and packing.
const Kitchen = (() => {
  const dishes = {};
  function dish(id, name, price, grams, description, art = id, boxed = false) {
    dishes[id] = { id, name, price, grams, description, art, boxed };
  }
  dish('double', 'Bunzo Double', 349, 486, 'Two lamb patties, cheddar twice, tomato, onion, pickles.');
  dish('single', 'Bunzo Single', 269, 342, 'One thick lamb patty, pink onions, shiny brioche.');
  dish('tower', 'Bunzo Tower', 379, 468, 'Grilled lamb, crisp turkey rashers, pink onion, tomato, lettuce.');
  dish('smoke', 'Bunzo Smoke', 319, 352, 'Cheddar, smoky sauce and crisp turkey rashers.');
  dish('crunch', 'Bunzo Crunch', 279, 338, 'Crispy chicken, purple slaw, chilli and pickles.');
  dish('rye', 'Bunzo Rye', 339, 398, 'Grilled lamb, onions and melted cheese on toasted rye.');
  dish('garden', 'Bunzo Garden', 199, 264, 'Cheddar, tomato, onion, pickles, a lot of lettuce.');
  dish('cone', 'Cone to Go', 189, 230, 'Cheese sauce, crispy bits and one hand free.');
  dish('loaded', 'Smoky Cheese', 219, 320, 'Smoked barbecue sauce and molten cheddar.');
  dish('garlic', 'Garlic Herb', 179, 280, 'Golden potatoes tossed with garlic and parsley.');
  dish('sweet', 'Sweet Potato', 169, 200, 'Crisp outside, soft and sweet inside.');
  dish('wedges', 'Fat Wedges', 159, 260, 'Big, fluffy wedges with a pot of ketchup.');
  dish('fries', 'Boat of Fries', 129, 180, 'Hand-cut, skin-on fries with a shake of sea salt.');
  dish('bucket', 'Chicken Bucket', 399, 520, 'A whole bucket of buttermilk fried chicken.');
  dish('wings', 'Wings', 259, 270, 'Spiced wings with a crunchy coat.');
  dish('nuggets', 'Nuggets', 229, 260, 'Bite-sized pieces of golden fried chicken.');
  dish('cola', 'Bunzo Cola', 69, 330, 'Cold, fizzy, straight from the can.');
  dish('lime', 'Bunzo Lime', 69, 330, 'A sharp squeeze of sparkling lime.');
  dish('dips', 'Dips', 79, 100, 'Ketchup, garlic mayo and cheddar.');
  dish('donuts', 'Choc Donuts', 149, 150, 'Two rings of chocolate and sprinkles.');
  dish('slice', 'Slice', 99, 98, 'A single slice of Hot Wheel.');
  dish('hot', 'Hot Wheel', 599, 780, 'Chicken pepperoni edge to edge, mozzarella, basil.', 'hot', true);
  dish('white', 'White Out', 549, 720, 'Mushrooms, olives, smoked ham and a blanket of mozzarella.', 'white', true);
  dish('burnt', 'Burnt Edge', 629, 810, 'Blistered crust, spicy salami and fresh mozzarella.', 'burnt', true);
  dish('chicken', 'Chicken Wheel', 579, 765, 'Roast chicken, tomato, mozzarella and basil.', 'hot', true);
  dish('doubleMeal', 'The Double', 499, 1036, 'Two patties, a boat of fries and a cold can.');
  dish('wheelMeal', 'The Wheel', 699, 1540, 'A Hot Wheel pizza, two cold cans and three dips.', 'wheelMeal', true);
  dish('crunchMeal', 'The Crunch', 899, 1560, 'A chicken bucket, wings, nuggets and real fries.');
  dish('lotMeal', 'The Lot', 1499, 2326, 'Can’t choose? Pizza, burger, wings, the lot.', 'lotMeal', true);
  dish('two', 'Two’s Company', 849, 1840, 'Tower, Smoke, loaded fries, two colas.');
  dish('solo', 'Just Me', 479, 1008, 'Bunzo Rye, fat wedges and a cold lime.');
  const hero = ['doubleMeal', 'wheelMeal', 'crunchMeal', 'lotMeal'];
  const pizzas = ['hot','white','burnt'];
  const range = [
    ['Burgers', ['tower','double','smoke','crunch','rye','garden']],
    ['French fries', ['cone','loaded','garlic','sweet','wedges','fries']],
    ['Combos', ['two','doubleMeal','lotMeal','wheelMeal','crunchMeal','solo']]
  ];
  const menu = [
    ['Combos','Better together, down to the last fry.', hero],
    ['Burgers','Grilled over flame, stacked by hand.', ['double','single','crunch','garden']],
    ['Pizzas','Eight slices. How many are yours?', [...pizzas, 'chicken']],
    ['Chicken & fries','Hot from the fryer. Cold drinks advised.', ['bucket','wings','nuggets','fries']],
    ['Cold & sweet','One last bite, one last sip.', ['cola','lime','donuts','dips']]
  ];
  const layers = [
    ['Toasted heel',52,'A warm, buttery landing pad.'],
    ['Flame-grilled lamb',112,'The reason for the grill marks.'],
    ['Melted cheddar',20,'Sharp enough to cut through.'],
    ['More lamb',112,'Yes, there’s another one.'],
    ['More cheddar',20,'No patty gets left behind.'],
    ['Pickles',14,'Thick coins, sour and cold.'],
    ['White onion',18,'A little bite in every bite.'],
    ['Tomato',46,'Juicy enough to need a napkin.'],
    ['Ketchup',14,'A tiny red traffic jam.'],
    ['Lettuce and mayo',24,'Ruffled, cool and a little messy.'],
    ['Sesame crown',54,'Soft, shiny, just seeded enough.']
  ];
  const offers = [
    ['Double Date',799,1055,'A Tower, a Smoke, loaded fries and two colas.',1840, ['tower','cola','loaded','cola','smoke'],'two'],
    ['Wheel Deal',599,816,'The Hot Wheel, a cola, a lime and three dips.',1540, ['hot','cola','dips','lime'],'wheelMeal'],
    ['Party Pack',799,1085,'A bucket of chicken, wings, nuggets, fries and a cola.',1560,['bucket','wings','cola','nuggets','fries'],'crunchMeal'],
    ['Big Bite',399,547,'A Bunzo Double, fries and a cold cola.',1036,['double','fries','cola'],'doubleMeal'],
    ['Sweet Spot',249,367,'Two pairs of chocolate donuts and a cola.',630,['donuts','cola','donuts'],'donuts']
  ];
  offers.forEach(([name,price,,desc,grams,,art], i) => dish('deal'+i,name,price,grams,desc,art,i===1));
  const bites = [
    ['Eyes on|the slice.', 'burnt','First the crispy edge. Then the rest.'],
    ['Going,|going…', 'hot','That last slice was never going to last.'],
    ['Both hands.|Always.', 'double','Two patties take a little commitment.'],
    ['Fine,|one bite.', 'chicken','Eight slices, so nobody has to ask.'],
    ['Get your|own fries.', 'fries','Sharing is optional. Ketchup is essential.'],
    ['Look who’s|hungry.', 'donuts','One for each eye. Both for you.']
  ];
  const tray = ['double','slice','fries','bucket','wings','nuggets','cola','dips','donuts'];
  const recipes = [
    ['crunchMeal',['bucket','wings','nuggets','fries','cola']],
    ['wheelMeal',[...Array(8).fill('slice'),'cola','cola','dips']],
    ['doubleMeal',['double','fries','cola']]
  ];
  function totals(order) {
    let price=0, grams=0;
    for (const [id,qty] of Object.entries(order)) {
      price += dishes[id].price * qty;
      grams += dishes[id].grams * qty;
    }
    return {price, grams};
  }
  function weigh(pile) {
    const left = [...pile], items = {}, matches = [];
    const count = id => { items[id] = (items[id] || 0)+1; };
    // A drink or side can only be used once. Apply the larger bundle saving first.
    for (const [id,recipe] of recipes) {
      while (left.length >= recipe.length) {
        const remaining = [...left];
        if (!recipe.every(food => {
          const i = remaining.indexOf(food);
          return i >= 0 && remaining.splice(i,1).length;
        })) break;
        left.splice(0,left.length,...remaining);
        count(id);
        matches.push(id);
      }
    }
    left.forEach(count);
    const original = pile.reduce((sum,id) => sum+dishes[id].price,0);
    return {items, matches, original, ...totals(items)};
  }
  return {dishes, hero, range, menu, layers, offers, bites, pizzas, tray, totals, weigh};
})();
if (typeof module !== 'undefined') module.exports = Kitchen;

