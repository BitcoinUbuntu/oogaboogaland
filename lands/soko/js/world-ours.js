// Our own stalls, shop fronts and props, made in Blender, and where they stand in the market. The shapes are in world-models.js.
// world.js asks `gives` before it puts a drawn thing down, and calls `build` once before the market is baked together.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { node, add, vec } = SK.math, G = SK.marketProps, F = SK.kit.FLOATS, PACK = SK.marketModels, PI = Math.PI, E = PI / 2;

  // One place: at [x, z], facing yaw like everything in world.js. Within it, x runs to its left hand and y to its back.
  //   stall: a dressed stall from the pack, or things: [name, x, y, height, turn in degrees, colours to swap].
  //   solid: [x, y, half width, half depth], what nobody walks through. lift: for a ground sheet, clear of the painted paths.
  //   seller: [x, y, what is on the head]. folk: [x, y, turn, act, kid], others standing about: 0 faces the front. lamp: [x, y, height, reach].
  //   hot: [x, y, height, how much], a fire with something on it: smoke, and its light. paint: { thing: colours to swap, or a list, one for each of them }.
  //   edge: part of the town round the market, which casts no shadow on it.
  const stall = (name, x, z, yaw, seller, ...solid) => ({ stall: name, at: [x, z], yaw, seller, solid, lamp: [0, -0.8, 2.1, 4.6] });
  const shop = (name, x, z, yaw, w, front, back, more = {}) => ({ at: [x, z], yaw, solid: [[0, (back - front) / 2, w / 2, (back + front) / 2]], lamp: [0, -front - 0.9, 2.5, 5.5], ...more, things: [[name, 0, 0, 0, 0], ...(more.things || [])] });
  // The same bus or motorbike in another paint: each colour's own numbers, and what it becomes.
  const GREEN = { "244,189,43": "#2f9e6b", "245,185,46": "#3aa978" }, SUN = { "241,237,226": "#f2c04a", "201,195,184": "#c9962f", "244,189,43": "#f4ead2", "245,185,46": "#f4ead2" }, BLUE = { "207,47,42": "#2f62b8", "232,86,74": "#4d86d8" };
  const LORRIES = ["", "#2f6fc4", "#2f9e6b", "#e8842c"].map(c => c ? { "217,67,47": c } : null);
  // Things on something that is itself turned: their places are its own.
  const on = (x, y, h, deg, list) => { const a = deg * PI / 180, c = Math.cos(a), e = Math.sin(a); return list.map(([name, u, v, up = 0, d = 0, swap]) => [name, x + u * c - v * e, y + u * e + v * c, h + up, d + deg, swap]); };
  // The traders' own shops and things, round where each of them stands (SPOTS in world.js). The painted boards are in world-stalls.js.
  const AT = { ziada: [-13, 33, 1.15], njeri: [-20, 17, 0.92], vusi: [20, 17, -0.85], adjoa: [-29, -2, 1.15], sunday: [29, -2, -0.95], graca: [-20, -22, 0.75], mulenga: [20, -22, -0.75], speciose: [-37, -20, E, 2.4] };
  const trader = (id, things, ...solid) => ({ at: AT[id].slice(0, 2), yaw: AT[id][2], lift: AT[id][3] || 0, things, solid });
  const lay = (name, h) => PACK.layouts[name].map(([n, x, y, up, d, s]) => [n, x, y, up + h, d, s]);
  // What a working place leaves about. Drawn things standing there give way.
  const bits = (x, z, yaw, things, ...solid) => ({ at: [x, z], yaw, things: things.map(([name, a = 0, b = 0, h = 0, deg = 0, swap]) => [name, a, b, h, deg, swap]), solid });
  const line = (x, z, yaw) => bits(x, z, yaw, [["washing-line"]], [-1.62, 0, 0.1, 0.1], [1.62, 0, 0.1, 0.1]);
  const bush = (x, z, yaw, more = 0) => bits(x, z, yaw, more ? [["bush", -0.45, 0, 0, 10], ["bush", 0.5, 0.05, 0, 160]] : [["bush"]], [0, 0, more ? 0.95 : 0.5, 0.36]);
  const PLACES = [
    // Njeri: her shop, the crates on its steps full, and the scale on its hook; one more counter beside it.
    trader("njeri", [...on(0, 2.85, 0, 0, [["greengrocer", 0, 0], ["tomatoes", -2.3, -0.42, 0.823], ["mangoes", -1.75, -0.42, 0.823], ["onions", -1.2, -0.42, 0.823], ["sukuma", -2.3, -0.9, 0.583], ["avocados", -1.7, -0.9, 0.583], ["sukuma", -1.1, -0.9, 0.583, 180],
      ["tomatoes", -2.3, -1.35, 0.343, 180], ["mangoes", -1.7, -1.35, 0.343, 180], ["avocados", -1.05, -1.35, 0.343, 180], ["scale", -1.25, -1.66, 1.265]]),
      ...on(-4.75, 0.9, 0, 28, [["box-counter", 0, 0], ["tomato-heap", -0.3, -0.04, 0.7135], ["maize", 0.52, -0.02, 0.7135, 8], ["pumpkins", 1.3, -0.15, 0, 12], ["watermelons", 1.4, 0.5], ["basket-tall", -1.3, 0]])],
      [0, 3.3, 3.06, 2.3], [-4.75, 0.9, 1.05, 0.6]),
    // Vusi: his shop with the grill beside it, the sound system he once rented out, cold drinks and a table in the shade.
    trader("vusi", [...on(0, 3.0, 0, 0, [["spazashop", 0, 0], ["braai", 1.62, 1.12, 0.1]]), ["speakers", -3.55, 1.75, 0, 15], ["speakers", -4.55, 1.3, 0, 32], ["coolbox", -0.75, 1.75, 0, -4], ["coolbox", -4.9, 0.1, 0, 70],
      ["table", -3.6, -1.0, 0, 12], ["umbrella-blue", -3.65, -0.35, 0, 0, { "247,240,220": "#d8402f" }], ["chair-orange", -4.7, -1.05, 0, 95], ["chair-blue", -2.5, -0.8, 0, -80], ["stool-red", -3.4, -1.7, 0, 0]],
      [0, 4.02, 3.5, 1.9], [-3.55, 1.75, 0.5, 0.42], [-4.55, 1.3, 0.45, 0.45], [-0.75, 1.75, 0.38, 0.32], [-4.9, 0.1, 0.32, 0.38], [-3.6, -0.8, 0.8, 0.55], [-4.7, -1.05, 0.3, 0.32], [-2.5, -0.8, 0.3, 0.32]),
    // Adjoa: the chop bar with its tables laid, and one more outside.
    trader("adjoa", [["chopbar", 0, 1.6, 0, 0], ...on(0, 1.6, 0.12, 0, [["chopbar-table", -1.75, 1.0], ["chopbar-bench", -1.75, 0.48], ["chair-blue", -2.2, 1.7], ["chair-orange", -1.35, 1.72], ["chopbar-table", 1.9, 1.05], ["chopbar-bench", 1.9, 0.52], ["chair-blue", 1.5, 1.74], ["chair-orange", 2.35, 1.72]]),
      ...on(4.95, 0.75, 0, -28.6, [["chopbar-table", 0, 0], ["chopbar-bench", 0, -0.82], ["chopbar-bench", 0, 0.78]]), ["basket-tall", 1.75, 0.25, 0, 0], ["tin", 2.6, 0.45, 0, 0]],
      [0, 3.5, 3.45, 1.9], [4.95, 0.75, 0.75, 0.95]),
    // Sunday: the barbershop, open, with everything he works with.
    trader("sunday", on(0, 2.1, 0, 0, [["barber", 0, 0], ["barber-counter", 0.25, 1.9, 0.18], ["barber-mirror", 0.25, 2.155, 1.0222], ["barber-chair", 0.25, 0.98, 0.18, 205], ["fan", -1.45, 1.8, 0.18, 25], ["steriliser", -0.35, 1.93, 1.022], ["comb-jar", 0.92, 1.92, 1.022], ["clippers", 0.45, 1.82, 1.022], ["chair-orange", -1.75, -0.75, 0, -12]]),
      [0, 3.4, 2.45, 1.3], [-1.75, 1.35, 0.33, 0.33]),
    // Graça: her own stall of printed cloth, with the machine, a dress on its stand and her flags; more cloth on a table beside it.
    trader("graca", [...on(0, 0.9, 0, 0, PACK.layouts.graca),
      ...on(4.75, 1.3, 0, -28, [["cloth-table", 0, 0], ["capulana-pile", -0.42, 0, 0.66], ["capulana-pile-low", 0, 0, 0.66, 180], ["capulana-pile", 0.42, 0, 0.66, 180], ["satchel", 0, -0.62, 0, 10], ["capulana-rail", 0.1, 0.85]])],
      [-2.1, 1.5, 0.65, 0.55], [2.35, 1.35, 0.28, 0.28]),
    // Mulenga: his shop, sets to the ceiling, the bench inside, and on its plinth the wheel that is not for sale.
    trader("mulenga", [...on(0, 3.05, 0, 0, [["radioshop", 0, 0], ["turbine", -2.36, -1.52, 0.523], ["soldering", -0.7, 0.6, 0.92], ["radio-open", -0.15, 0.6, 0.92], ["phone-open", 0.3, 0.5, 0.92]]), ["speakers", 4.0, 1.7, 0, -22], ["radio-saucepan", 4.75, 1.35, 0, -30], ["stool-red", -3.75, 1.5, 0, 0]],
      [0, 3.5, 3.06, 2.55], [4.0, 1.7, 0.45, 0.4]),
    // Ziada: her workshop, the bench PoWBoT wakes on, and what is nearly working.
    trader("ziada", [...on(-0.6, 3.1, 0, 0, [["mender", 0, 0], ["bench", -1.75, -0.95, 0.14], ["fan", 1.05, -1.35, 0.14, -20]]), ["bicycle", -5.0, 2.7, 0, 55], ["jerrycan", 3.15, 1.0, 0, 20], ["speakers", 3.6, 2.2, 0, -25], ["radio-saucepan", -4.35, 1.2, 0, 24]],
      [-0.6, 3.3, 3.2, 2.3], [-5.0, 2.7, 0.75, 0.6], [3.6, 2.2, 0.5, 0.42]),
    // Spéciose: the co-operative, with the box with three locks behind its railing, the cups, the drum over its fire, sacks, and beds of cherries at the rail.
    trader("speciose", [...on(0, 2.85, 0, 0, [["coffeecoop", 0, 0], ["cups", -2.15, 0, 0.99], ["strongbox", 2.06, 1.3, 1.195]]), ["roaster", -3.7, 1.1, 0, 15], ["coffee-sacks", 2.75, 1.45, 0, 20], ["coffee-sack-open", 3.75, 1.2, 0, 0]],
      [0, 4.05, 3.46, 2.2], [-3.7, 1.1, 0.55, 0.45], [2.75, 1.45, 0.62, 0.5]),

    // The avenue, gate to tree.
    stall("baskets", -6.35, 26.0, E, [-0.95, 0.68, "wrap"], [0, 0.05, 1.45, 0.8]), stall("books", -6.35, 22.2, E, [0.3, 0.72, "cap"], [0, -0.1, 1.35, 0.95]),
    stall("oranges", -6.35, 18.4, E, [0.2, 0.68, "scarf"], [0, 0.1, 1.45, 0.75], [1.55, -0.1, 0.4, 0.25]),
    stall("yams", -9.6, 23.0, -E, [0.12, 0.62, "cap"], [0, 0.05, 1.55, 0.8]), stall("kapenta", -9.6, 19.1, -E, [-0.15, 0.64, "wrap"], [0, 0.05, 1.55, 0.85], [1.9, -0.3, 0.27, 0.27]),
    stall("claypots", 6.35, 26.6, -E, [-0.15, 0.74, "scarf"], [0, 0.05, 1.55, 0.8]), stall("rolex", 6.35, 22.7, -E, [-0.45, 0.5, "cap"], [0, 0.12, 1.3, 0.8], [-1.78, -0.3, 0.3, 0.32]),
    stall("plastics", 6.35, 18.2, -E, [-0.5, 0.7, "wrap"], [0, 0.05, 1.45, 0.8], [1.79, 0, 0.18, 0.42]),
    stall("bread", 9.7, 24.0, E, [0.1, 0.68, ""], [0.1, 0.2, 1.6, 0.7]), stall("beans", 9.7, 19.8, E, [0.15, 0.74, "scarf"], [0, 0.05, 1.4, 0.8], [-1.78, 0, 0.3, 0.85]),
    stall("bananas", -7.1, 14.4, 1.2, [0.7, 0.3, "cap"], [0, 0.1, 0.35, 1.0]), stall("melons", -11.8, 16.4, 0.6, [-0.2, 0.85, "cap"], [0.1, 0, 1.4, 0.55]), stall("cane", 12.0, 16.3, -0.6, [-0.2, 0.85, "cap"], [0.1, 0, 1.4, 0.55]),

    // Shops behind it: three in a row on the right, the chemist on the left beside Ziada, two cabinets by the plaza.
    shop("butchery", 16.8, 24.2, -2.128, 3.66, 0.5, 2.27, { folk: [[-0.4, -1.3, 0, "browse"]] }),
    shop("salon", 14.4, 28.1, -2.128, 4.7, 0.9, 2.32, { folk: [[0.5, -1.9, 0.4, "browse"]], things: [["stool-red", -1.6, -0.75, 0, 0]] }),
    shop("duka", 11.9, 32.1, -2.128, 3.95, 0.8, 2.08, { folk: [[-0.4, -1.6, 0, "browse"], [0.5, -1.9, 0.3, "stand", true]], things: [["coolbox", 1.35, -0.75, 0.1, 0]] }),
    shop("chemist", -16.95, 23.5, 2.128, 5.04, 1.2, 2.54, { folk: [[1.2, -2.0, 0.3, "browse"]] }),
    shop("kiosk", -11.6, 12.8, 2.4, 2.2, 0.6, 1.53, { folk: [[0.2, -1.5, 0, "browse"]] }), shop("bakery", 11.8, 12.2, -2.4, 1.9, 0.5, 0.86, { folk: [[0.2, -1.5, 0, "browse"]] }),
    shop("moneybooth", 13.6, 39.8, PI, 2.4, 0.5, 1.6, { folk: [[0, -1.5, 0, "browse"], [0.9, -2.0, 0.2, "stand"]] }),

    // The south side of town, either side of the gate.
    shop("gatewall", 11.6, 46.4, PI, 5.93, 0.2, 0.6, { edge: true }), shop("hardware", 18.1, 46.4, PI, 6.96, 1.87, 2.9, { edge: true }),
    shop("tavern", 25.15, 46.4, PI, 6.46, 1.2, 3.26, { edge: true, folk: [[-1.2, -2.2, 1.6, "stand"], [-2.1, -2.2, -1.5, "stand"]] }), shop("videohall", 31.42, 46.4, PI, 6.21, 0.9, 4.1, { edge: true, folk: [[-0.9, -1.8, 0.2, "browse", true]], things: [["speakers", 2.2, -1.2, 0, 10]] }),
    shop("mosque", -12.3, 46.4, PI, 7.03, 2.46, 3.66, { edge: true, folk: [[1.6, -3.4, 1.5, "stand"], [0.7, -3.4, -1.6, "stand"]] }), shop("school", -20.26, 46.4, PI, 8.56, 1.0, 4.89, { edge: true, folk: [[-1.6, -2.4, 1.2, "stand", true], [-2.4, -2.1, -1.4, "stand", true], [-1.9, -3.1, 2.8, "stand", true], [2.6, -1.8, 0, "browse", true]] }),

    // The other three sides of town.
    shop("coasthouse", -46.2, 14.21, E, 7.53, 0.57, 4.1, { edge: true, folk: [[-1.4, -1.6, 1.3, "stand"], [-0.5, -1.7, -1.5, "stand"]] }), shop("coffee", -46.2, 21.23, E, 6.4, 0.78, 3.3, { edge: true, folk: [[0.6, -1.7, 0.2, "browse"]], things: [["coffee-sack-open", 2.6, -1.1, 0, 20]] }), shop("grocery", -46.2, 25.81, E, 2.63, 0.66, 2.1, { edge: true, folk: [[0, -1.6, 0, "browse", true]] }),
    shop("tyres", 46.2, 8.14, -E, 5.43, 1.04, 2.2, { edge: true, folk: [[0.6, -1.9, 0.2, "browse"]] }), 
    shop("tailor", -24.35, -43.4, 0, 6.45, 1.0, 2.6, { edge: true, folk: [[-1.2, -2.0, 0.2, "browse"]] }),

    // Two storeys each: the cinema at the end of its lane, the hotel by the road to the town, cloth near Graça, music near Mulenga, books beside the school.
    shop("cinema", -17.14, -43.4, 0, 7.76, 1.45, 3.2, { edge: true, folk: [[-1.4, -2.6, 0.2, "browse"], [1.7, -2.7, 1.5, "stand"], [2.5, -2.7, -1.5, "stand"]] }), shop("clothhouse", -31.38, -43.4, 0, 7.58, 0.92, 3.5, { edge: true, folk: [[0.3, -2.0, 0.2, "browse"]], things: [["stool-blue", 2.9, -0.7, 0, 0]] }),
    shop("hotel", 36.4, -43.4, 0, 7.74, 1.77, 3.4, { edge: true, folk: [[-1.5, -2.7, 1.4, "stand"]], things: [["bicycle", 3.0, -2.35, 0, 80]] }), shop("bookshop", -28.18, 46.4, PI, 7.16, 1.29, 3.4, { edge: true, folk: [[0.2, -2.2, 0.2, "browse", true]], things: [["planter", -3.1, -1.55, 0, 0]] }),
    shop("musicshop", 46.2, -13.93, -E, 7.9, 0.95, 3.6, { edge: true, folk: [[-1.6, -1.9, 0.1, "browse"]], things: [["speakers", -3.3, -1.2, 0, 12]] }), shop("photostudio", 46.2, 21.75, -E, 6.44, 1.37, 3.4, { edge: true, folk: [[1.0, -2.2, 0.3, "stand"]], things: [["planter", 2.7, -1.62, 0, 0]] }),

    // The laundry on the corner where the road to the town leaves, bicycles near Mulenga, fish near Adjoa, hats by the bookshop; electrics, low, where the
    // sun comes up, and the carpenter by the minibuses.
    shop("laundry", 16.4, -43.4, 0, 7.6, 1.48, 3.4, { edge: true, folk: [[0.4, -2.3, 0.2, "browse"]] }), shop("bikeshop", 46.2, -21.04, -E, 6.2, 1.79, 3.5, { edge: true, folk: [[1.3, -2.7, 0.3, "browse", true]], things: [["shop-bicycle", -1.9, -2.3, 0, 8]] }),
    shop("fishshop", -46.2, -2.1, E, 8.09, 0.98, 3.8, { edge: true, folk: [[-1.9, -1.9, 0.1, "browse"], [0.5, -2.3, 1.4, "stand"]], things: [["fish-crate", -3.3, -1.25, 0, 12]] }), shop("hatshop", -34.79, 46.4, PI, 5.94, 1.15, 3.5, { edge: true, folk: [[0.6, -2.1, 0.2, "browse"]], things: [["hat-stands", -1.7, -1.5, 0, 4]] }),
    shop("electrics", 46.2, 28.67, -E, 7.28, 1.21, 3.2, { edge: true, folk: [[-1.9, -2.0, 0.2, "browse"]], things: [["washing-machine", 2.75, -0.42, 0, 0]] }), shop("carpenter", 45.16, 36.4, -1.8239, 8.32, 1.76, 4.0, { edge: true, folk: [[0.4, -2.7, 1.5, "stand"], [1.3, -2.7, -1.5, "stand"]], things: [["plank-stack", -3.2, -2.35, 0, 6], ["wooden-chair", -1.9, -2.3, 0, -24]] }),

    // Ice cream beside the cinema, the shoe mender beside the fish; in the south-west, where the sun sets, the low milk bar and noodles; by the bicycles
    // the pottery, and on the corner the watchmaker, its tower outwards.
    shop("icecream", -9.54, -43.4, 0, 7.32, 2.02, 3.6, { edge: true, folk: [[0.9, -2.7, 0.2, "browse", true], [1.7, -2.8, -0.2, "stand"]] }), shop("noodleshop", -45.27, 38.71, 1.8151, 7.66, 1.65, 3.7, { edge: true, folk: [[0.6, -2.4, 0.3, "browse"]], things: [["stool-red", -2.6, -0.9, 0, 0], ["stool-red", -1.7, -0.9, 0, 30]] }),
    shop("milkbar", -46.2, 31.06, E, 7.74, 1.5, 4.1, { edge: true, folk: [[-0.6, -2.3, 0.2, "stand"], [0.5, -2.3, 1.5, "stand"]], things: [["milk-churns", 3.0, -1.9, 0, 15]] }), shop("shoemender", -46.2, -9.69, E, 6.96, 0.9, 3.7, { edge: true, folk: [[0.3, -1.9, 0.2, "browse"]], things: [["shoe-rack", 2.4, -1.35, 0, 0]] }),
    shop("pottery", 46.2, -27.75, -E, 7.0, 0.98, 3.6, { edge: true, folk: [[-0.7, -2.0, 0.2, "browse"]], things: [["big-jars", 2.6, -1.6, 0, 20], ["bowl-bench", -2.2, -1.5, 0, 0]] }), shop("watchmaker", 46.2, -34.72, -E, 7.3, 0.96, 4.0, { edge: true, folk: [[1.0, -2.0, 0.2, "browse"]], things: [["planter", 2.6, -1.35, 0, 0]] }),

    // Spices in the north-west with chocolate across the corner, lamps beside the painted hands, juice by the tyre mender. Two corners are cut: the silver-
    // smith and the carpenter follow the curve by the taxi rank, noodles and drums the one across from it. Places from the studio's 012-soko-market/edge.
    shop("spiceshop", -46.2, -37.97, E, 8.06, 1.15, 4.6, { edge: true, folk: [[0.4, -2.1, 0.2, "browse"], [2.4, -2.3, 1.5, "stand"]] }), shop("chocolate", -41.94, -43.4, 0, 7.92, 1.25, 4.4, { edge: true, folk: [[0.7, -2.1, 0.2, "browse", true]] }),
    shop("lampshop", 46.2, -6.47, -E, 6.9, 1.18, 4.0, { edge: true, folk: [[-1.2, -2.0, 0.2, "browse"]] }), shop("juicebar", 46.2, 14.69, -E, 7.56, 0.92, 4.1, { edge: true, folk: [[-1.4, -1.8, 0.1, "browse"], [-0.3, -2.0, -0.3, "stand"]] }),
    shop("silversmith", 37.59, 45.18, -2.7576, 6.6, 1.82, 4.6, { edge: true, folk: [[1.0, -2.6, 0.2, "browse"]] }), shop("drummaker", -41.13, 44.44, 2.6093, 7.4, 1.48, 4.5, { edge: true, folk: [[-0.9, -2.5, 0.3, "browse", true], [1.6, -2.3, -0.2, "stand"]] }),

    // Toys and cashews behind the stage; perfume across the third cut corner; the post office and the blankets stand up on the coffee terrace, behind the
    // co-operative; the sign painter has his back to its bare wall, with the water kiosk beside him. Newspapers are sold where the minibuses wait.
    shop("cashewshop", 8.77, -43.4, 0, 7.52, 1.92, 4.5, { edge: true, folk: [[-1.9, -2.5, 0.2, "browse"]] }), shop("toyshop", 1.12, -43.4, 0, 7.66, 1.94, 4.39, { edge: true, folk: [[-0.6, -2.7, 0.1, "browse", true], [0.6, -2.8, -0.3, "stand", true]] }),
    shop("perfumery", 43.86, -41.8, -0.677, 7.52, 1.25, 3.89, { edge: true, folk: [[-1.2, -2.1, 0.2, "browse"]] }),
    { ...shop("postoffice", -46.8, -24.57, E, 7.8, 1.36, 4.69, { edge: true }), lift: 2.4 }, { ...shop("blanketshop", -46.8, -16.88, E, 7.38, 1.73, 4.6, { edge: true }), lift: 2.4 },
    shop("signpainter", -37.2, -32.65, PI, 6.62, 1.76, 4.08, { folk: [[1.4, -2.6, 0.2, "browse"], [-0.6, -2.9, 0.5, "stand", true]] }),
    shop("waterkiosk", -44.1, -31.3, E, 2.82, 1.07, 2.25, { folk: [[-0.5, -1.7, 0.1, "browse"], [0.6, -1.9, -0.2, "stand", true]] }),
    shop("newsstand", 37.6, 38.4, -2.2, 3.33, 1.0, 1.81, { folk: [[0.2, -1.7, 0, "browse"]] }),

    // West of the plaza, two rings of four stalls with their backs together, and sellers on the ground beside them.
    { ...stall("suya", -17.2, 7.7, 1.0, [-1.4, 0.62, "cap"], [-1.0, -0.1, 0.78, 0.36], [0.95, 0.3, 0.98, 0.66]), hot: [-0.55, -0.1, 1.05, 0.38] }, stall("hats", -19.4, 3.8, 2.9, [-0.3, 0.74, "cap"], [0, 0.05, 1.45, 0.9], [-1.95, 0, 0.34, 0.98], [1.9, -0.05, 0.2, 0.48]),
    stall("bowls", -24.2, 6.4, -1.7, [-0.5, 0.72, "wrap"], [0, 0.3, 1.18, 0.7], [-1.75, 0.05, 0.55, 0.47], [1.45, -0.05, 0.24, 0.22]), stall("clocks", -21.3, 8.8, -0.3, [-0.35, 0.74, "cap"], [0, 0.05, 1.45, 0.9], [-1.84, 0, 0.26, 0.2]),
    stall("greens", -20.45, -6.7, 0, [0.1, 0.72, "wrap"], [0, 0.05, 1.6, 0.85], [-1.9, -0.62, 0.25, 0.25], [1.9, -0.35, 0.28, 0.28]), stall("spices", -19.4, -12.3, 2.8, [0.3, 0.84, "wrap"], [0, 0.1, 1.6, 0.85]),
    stall("beads", -23.6, -10.1, -1.2, [0.1, 0.74, "scarf"], [0, 0, 1.4, 0.85], [-1.98, -0.12, 0.5, 0.25], [1.98, -0.12, 0.5, 0.25]), stall("radios", -16.5, -9.3, 0.95, [0.3, 0.74, "cap"], [0, 0.05, 1.4, 0.8], [1.95, 0, 0.48, 0.4]),
    { ...stall("pots", -12.8, 2.6, 1.6, [0, 0.9, "scarf"], [0.1, 0.1, 2.4, 0.7]), lift: 0.016 }, { ...stall("mahindi", -13.8, -6.6, 1.4, [-0.42, 0.72, "scarf"], [-0.05, 0.3, 1.2, 0.8], [1.42, 0.05, 0.2, 0.16]), lift: 0.016, hot: [-0.8, 0, 0.7, 0.3], paint: { "umbrella-blue": { "47,111,196": "#2f9e6b" } } },
    stall("strawwork", -40.4, 3.2, 1.57, [-0.4, 0.85, "wrap"], [0, 0.1, 2.2, 0.6]), stall("coconuts", -31.2, 20.8, 1.9, [0.3, 0.95, "cap"], [0.1, 0, 1.4, 0.55], [-1.6, 0, 0.35, 0.5]), stall("hens", -40.6, 25.8, 1.5, [-0.3, 0.9, "scarf"], [0, 0.3, 1.45, 0.5]),
    stall("tea", -30.0, 8.2, 1.3, [0.35, 0.8, "wrap"], [0.05, 0.05, 1.3, 0.5], [-1.35, 0, 0.42, 0.38], [0.1, -0.95, 0.62, 0.16]), { ...stall("mandazi", -30.4, 24.6, 0.9, [-0.55, 0.64, "wrap"], [-1.42, -0.12, 0.5, 0.46], [0.15, 0.3, 0.85, 0.7], [1.55, -0.05, 0.6, 0.38]), hot: [-1.42, -0.12, 0.55, 0.4], paint: { "umbrella-yellow": { "251,197,49": "#d8402f", "230,169,28": "#b52f2a" } } },
    // East of it, the same again, and none of them the same.
    { ...stall("juice", 21.2, 8.5, 0.2, [0.03, 0.68, "cap"], [0, 0.3, 1.0, 0.75], [1.37, 0.05, 0.34, 0.45], [-1.37, -0.12, 0.34, 0.24]), paint: { "umbrella-blue": { "47,111,196": "#e8842c" } } }, { ...stall("toys", 17.2, 7.7, -1.0, [-0.6, 0.72, "scarf"], [0, 0.1, 1.45, 0.8], [-2.35, -0.05, 0.68, 0.58], [2.06, -0.08, 0.2, 0.58]), paint: { "toy-lorry": LORRIES } },
    stall("blankets", 24.2, 6.4, 1.7, [0.1, 0.18, "wrap"], [0.1, 0.25, 1.75, 0.8]), stall("shoemender", 19.4, 3.9, -2.9, [0.78, 0.68, "cap"], [-0.05, 0.3, 1.2, 0.7], [1.0, 0, 0.75, 0.38], [-1.75, -0.16, 0.5, 0.22], [2.16, -0.05, 0.38, 0.38]),
    stall("fruit", 20.45, -6.7, 0, [0.62, 0.74, "scarf"], [0, 0.1, 1.62, 0.95], [2.05, -0.45, 0.25, 0.25], [-1.98, -0.55, 0.25, 0.25]), stall("fish", 23.4, -10.1, 1.2, [-0.25, 0.42, "scarf"], [0, 0.1, 1.55, 0.85], [2.02, -0.1, 0.35, 0.3]),
    stall("eggs", 19.4, -12.3, -2.8, [0.22, 0.66, "wrap"], [0, 0.03, 1.45, 0.9]), stall("pineapples", 16.7, -9.2, -0.9, [0, 0.85, "cap"], [0.3, 0, 1.2, 0.5], [-1.2, 0.1, 0.25, 0.25]),
    { ...stall("jikos", 13.6, -7.3, -1.2, [0.75, 0.95, "scarf"], [-0.4, 0.2, 1.6, 0.8]), lift: 0.016 }, { ...stall("scents", 13.0, 2.8, -1.6, [0.72, 0.8, "wrap"], [0.05, 0.35, 0.7, 0.68], [-1.45, -0.05, 0.7, 0.45], [1.25, 0, 0.54, 0.5]), paint: { "umbrella-yellow": { "251,197,49": "#8a4fa3", "230,169,28": "#6d3a86" } } },
    stall("cocobarrow", 26.6, 11.6, 0.9, [0, 1.15, ""], [0, 0, 0.45, 0.8]), stall("foodtable", 40.2, 7.2, -1.57, [0.2, 0.6, "wrap"], [0, 0.05, 0.75, 0.45], [-1.5, 0.35, 0.42, 0.36], [-1.75, -0.65, 0.8, 0.4], [1.2, 0, 0.35, 0.35]),
    stall("orangecart", 30.2, 19.4, -2.2, [0.2, 0.85, "scarf"], [0.3, 0, 1.2, 0.5], [-1.2, -0.1, 0.25, 0.25]), stall("drinks", 36.6, 22.2, -1.9, [0.6, 0.85, "cap"], [0.1, 0.05, 1.1, 0.5], [1.5, 0.1, 0.35, 0.35]), stall("seats", 38.4, 26.8, -1.7, [-0.2, 0.7, "cap"], [-0.1, -0.2, 1.7, 0.75]),
    { ...stall("cashews", 30.6, -23.6, 0.4, [-0.95, 0.72, "cap"], [-1.4, -0.05, 0.64, 0.44], [0.15, 0.3, 0.85, 0.7], [1.5, 0.05, 0.55, 0.28], [2.65, -0.05, 0.54, 0.5]), hot: [-1.7, -0.05, 0.75, 0.3], paint: { "umbrella-yellow": { "251,197,49": "#ef8a2e", "230,169,28": "#cf6d1e" } } }, stall("roadtailor", 41, -3.2, -1.57, [-0.6, 0.72, "scarf"], [0.7, 0.1, 1.75, 0.5]),
    // The pen, a cow in the shade, and what a working place leaves about.
    { at: [-39.2, 19], yaw: 0, things: [["goat", -1.55, 1.15, 0, 95], ["goat-black", -0.75, -1.3, 0, -80], ["goat", 1.85, 0.42, 0, -8], ["hay-heap", -0.42, 1.1, 0, 0], ["hay-sheaves", -2.0, -1.15, 0, 70], ["goat-trough", 1.72, -0.5, 0, 4], ["goat-water", 0.35, -1.5, 0, 0]] }, { at: [-34.6, 30.4], yaw: 0.6, things: [["cow", 0, 0, 0, 0]], solid: [[0, 0.1, 0.4, 1.0]] },
    { at: [-25.8, 9.6], yaw: 1.1 + E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] }, { at: [33.2, -9.2], yaw: 1.5 + E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] }, { at: [23.8, -14.0], yaw: 0.4 + E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] },
    { at: [25.8, 3.6], yaw: 2.2, things: [["boda", 0, 0, 0, 0, { "207,47,42": "#e0a52f", "232,86,74": "#f2c65a" }]], solid: [[0, 0, 0.42, 1.0]] }, { at: [-14.6, -30.6], yaw: 2.6, things: [["handcart", 0, 0, 0, 0, { "58,127,181": "#c9486a", "42,97,144": "#983250" }], ["coffee-sacks", -1.5, 0.2, 0, 20]], solid: [[0.3, 0, 1.2, 0.5], [-1.5, 0.2, 0.5, 0.5]] },
    { at: [-33.4, -9.6], yaw: 0.2, things: [["wheelbarrow", 0, 0, 0, 0], ["coffee-sacks", 1.3, 0, 0, 0]], solid: [[0, 0, 0.35, 0.95], [1.3, 0, 0.5, 0.5]] }, { at: [-36, 33.6], yaw: 0.5, things: [["handcart", 0, 0, 0, 0], ["jerrycan", -0.4, 0, 0.64, 0], ["jerrycan", 0, 0.05, 0.64, 20], ["jerrycan", 0.4, 0, 0.64, 5]], solid: [[0.3, 0, 1.2, 0.5]] },
    { at: [-39.4, -13.55], yaw: 0, lift: 2.4, things: [["drying-bed", 0, 0, 0, 0], ["drying-bed-washed", -2.6, 0, 0, 0]], solid: [[-1.3, 0, 2.6, 0.62]] },
    // The stage end.
    { ...stall("grain", -6.8, -14.6, 1.2, [-0.65, 0.9, "wrap"], [0, 0.2, 1, 0.95]), lift: 0.016 }, { ...stall("bookmat", 6.8, -14.7, -1.2, [0.3, 0.92, "cap"], [0, 0.15, 1.05, 0.95], [-1.75, -0.1, 0.7, 0.25]), lift: 0.016 },
    stall("waterpots", -11.2, -15.8, 0.9, [-0.1, 0.8, "scarf"], [-0.3, 0.1, 2.0, 0.45]), stall("drums", 10.8, -15.6, -0.9, [0.36, 0.86, "cap"], [0, 0.1, 1.6, 0.85]),
    stall("cloth", -7.4, -21.4, 1.5, [0.55, 0.3, "wrap"], [-0.1, 0.1, 1.9, 0.75]), stall("lamps", 7.4, -21.6, -1.5, [1.85, 0.05, "cap"], [0, 0.1, 1.45, 0.8], [-2.45, -0.1, 0.77, 0.58]),
    stall("coffee", -28.6, -10.4, 1.9, [0.1, 0.65, "scarf"], [-0.05, 0.05, 1.4, 0.45]), stall("fundi", 28.8, -14.4, 0.2, [0.1, 0.75, "cap"], [0.1, 0, 1.15, 0.4]),

    // Sellers on the open sand by the school and the rank.
    stall("shoes", -22.8, 38.4, 2.95, [-0.3, 0.72, "cap"], [0, 0, 1.35, 0.85]), { ...stall("clothes", -28.0, 36.9, 2.6, [1.4, 0.1, ""], [-0.2, 0, 1.4, 0.9]), lift: 0.016 },
    stall("sunglasses", 17.4, 40.0, 2.95, [0.8, 0.68, "cap"], [0.15, 0.25, 1.75, 0.7]), stall("popcorn", 29.0, 42.2, 3.0, [-0.25, 0.72, "cap"], [0.1, 0.1, 0.95, 0.6]),

    // The minibus rank, and motorbikes waiting for a fare by the gate.
    { at: [22.5, 38.6], yaw: 0.12 + E, things: [["minibus", 0, 0, 0, 0]], solid: [[0, 0, 1.0, 2.45]] }, { at: [30.2, 35.6], yaw: 2.7 + E, things: [["minibus", 0, 0, 0, 0, SUN]], solid: [[0, 0, 1.0, 2.45]] }, { at: [30.6, 27.6], yaw: 0.35 + E, things: [["minibus", 0, 0, 0, 0, GREEN]], solid: [[0, 0, 1.0, 2.45]] },
    { at: [9.6, 40.8], yaw: 2.7, things: [["boda", 0, 0, 0, 0], ["boda", 1.15, 0.2, 0, 8, BLUE]], solid: [[0.55, 0.1, 1.0, 0.95]] },
    { at: [-10.2, 36.8], yaw: 2.6 - E, things: [["bicycle", 0, 0, 0, 0]], solid: [[0, 0, 0.32, 0.95]] },
    { at: [15.4, 42.8], yaw: 2.6, things: [["wheelbarrow", 0, 0, 0, 0]], solid: [[0, 0, 0.4, 0.8]] },
    { at: [9.0, 34.6], yaw: 0, things: [["hen", 0, 0, 0, 30], ["hen", 0.75, -0.45, 0, -70], ["chick", 0.25, -0.35, 0, 10], ["chick", 0.02, -0.48, 0, 80], ["chick", 0.42, -0.72, 0, -40]] },
    { at: [18.6, 21.9], yaw: 0.6, things: [["goat", 0, 0, 0, 0], ["goat-black", 0.95, 0.75, 0, -100]], solid: [[0, 0, 0.2, 0.45], [0.95, 0.75, 0.45, 0.2]] },

    // Loose things. Tyres and barrels by the rank and the workshops:
    bits(36.8, 30.5, -E, [["tyre-stack", -0.55, 0.2], ["tyre-pile", 0.3, 0.25, 0, 40], ["car-wheel", 0.95, 0.1, 0, 20]], [0.1, 0.2, 1.1, 0.45]), bits(25.4, 41, PI, [["tyre-pile"], ["car-wheel", 0.75, 0.1, 0, -15]], [0.3, 0, 0.75, 0.4]), bits(-34.6, -4.2, 1.2, [["tyre-pile"]], [0, 0, 0.36, 0.36]),
    bits(-11.6, 28.0, 0.5, [["oil-drum", -0.35, 0], ["oil-drum", 0.3, 0.12, 0, 70]], [0, 0, 0.65, 0.35]), bits(15.9, 33.4, 0, [["oil-drum"]], [0, 0, 0.27, 0.27]), bits(35.6, -5.4, 0.7, [["oil-drum"]], [0, 0, 0.27, 0.27]), bits(40.5, 1.9, -E, [["oil-drum", -0.35, 0, 0, 30], ["oil-drum", 0.3, 0.1]], [0, 0, 0.65, 0.35]),
    // washing in the sun,
    line(-23.4, 27.2, 0.5), line(28.4, -27.4, -0.6), line(-30.0, -34.1, 0.2), line(35.6, 1.4, 1.5), line(-27.9, 15.4, 1.2),
    // deliveries,
    bits(21.2, 43.9, PI, [["pallet"], ["cement-sacks", 0, 0, 0.1]], [0, 0, 0.8, 0.4]), bits(24.6, 43.5, PI, [["crate-bench"], ["drinks-crates", 1.25, 0.05]], [0.5, 0, 1.25, 0.24]), bits(-23.1, -31.3, 0.2, [["flat-sacks", -0.45, 0], ["flat-sacks", 0.45, 0.06, 0, 172]], [0, 0, 0.9, 0.3]),
    bits(14.9, -4.3, 0.4, [["drinks-crates"]], [0, 0, 0.5, 0.24]), bits(-21.4, 26.7, 1.0, [["drinks-crates"]], [0, 0, 0.5, 0.24]), bits(38.3, 23.9, -1.9, [["drinks-crates"]], [0, 0, 0.5, 0.24]), bits(-34.4, -41.7, 0, [["clothes-rail"]], [0, 0, 1.05, 0.25]),
    // somewhere to sit, to wash and to throw things away,
    bits(42.2, 14.2, -E, [["plank-bench"]], [0, 0, 0.7, 0.16]), bits(34.4, -12.6, -2.3, [["plank-bench"]], [0, 0, 0.7, 0.16]), bits(-17.4, 43.7, PI, [["wash-stand"]], [0, 0, 0.22, 0.22]), bits(-33.6, 3.4, 1.3, [["water-jar", -0.2, 0], ["water-jar", 0.24, 0.08, 0, 50]], [0, 0, 0.42, 0.22]),
    bits(-14.0, 11.2, 0.6, [["bin"]], [0, 0, 0.28, 0.34]), bits(16.9, -28.4, -0.6, [["bin"]], [0, 0, 0.28, 0.34]), bits(-6.9, -32.4, 0.4, [["bin"]], [0, 0, 0.28, 0.34]), bits(32.7, 31.2, -1, [["bin"]], [0, 0, 0.28, 0.34]),
    // green along the walls, a plant at the hotel's door, and a wheel for the wind by the borehole.
    bush(-43.8, 10.6, E, 1), bush(41.03, 43.0, -2.33, 1),
    bits(33.1, -40.9, 0, [["potted-plant"]], [0, 0, 0.22, 0.22]), bits(40.6, -17.6, -0.8, [["wind-wheel"]], [0, 0, 0.6, 0.5])
  ];

  // Something in every opening between two buildings of the edge, so that nobody can walk out there. Place, turn, width, kind, height of the floor.
  // Where something shows behind: iron bars, diamond wire (`wire`), planks (`plank` rough, `boards` straight) or poles. In a slit with nothing to see: a wall.
  const FENCES = [
    [14.67, 46.85, PI, 0.37, "wall"], [21.83, 46.85, PI, 0.97, "iron"], [28.37, 46.85, PI, 0.75, "boards"], [34.42, 46.82, -3.068, 0.87, "wire"], [42.67, 42.35, -2.329, 5.77, "iron"], [46.61, 32.5, -1.741, 0.58, "wall"], 
    [46.65, 24.96, -E, 0.33, "wall"], [46.65, 18.47, -E, 0.47, "wall"], [46.65, 10.91, -E, 0.48, "wall"], [46.65, -10.15, -E, 0.68, "iron"], [46.65, -17.78, -E, 0.82, "wire"], [46.65, -24.15, -E, 0.52, "wall"], 
    [46.65, -31.34, -E, 0.49, "wall"], [-13.24, -43.85, 0, 0.32, "wall"], [-21.19, -43.85, 0, 0.63, "wall"], [-27.66, -43.85, 0, 0.95, "wire"], [-36.55, -43.85, 0, 3.87, "iron"], 
    [-46.06, -42.71, 1.091, 2.69, "plank"], [-46.65, -6.09, E, 0.89, "plank"], [-46.65, 18.07, E, 0.84, "pole"], [-46.65, 24.31, E, 0.67, "wall"], [-46.65, 27.28, E, 0.69, "iron"], [-46.6, 34.99, 1.677, 0.98, "boards"], 
    [-44.62, 42.64, 2.103, 1.08, "iron"], [-37.86, 46.73, 2.892, 1.09, "boards"], [-31.89, 46.85, PI, 0.73, "iron"], [-24.52, 46.85, PI, 0.64, "wall"], [-15.92, 46.85, PI, 0.81, "pole"], 
    [-46.65, 1.81, E, 0.49, "wall"], [-46.65, 10.55, E, 0.43, "wall"], [48.15, 6.87, -E, 2.65, "wire"],
    [12.48, -43.85, -0.000, 0.55, "wall"], [5.07, -43.85, -0.000, 0.52, "wall"], [-4.29, -43.85, -0.000, 3.43, "wire"], [-46.65, -31.41, 1.571, 6.04, "boards"], [46.79, -39.00, 1.375, 1.56, "plank"], [40.69, -44.10, -2.666, 1.21, "wire"],
    [-46.65, -20.56, 1.571, 0.53, "wall", 2.4], [-46.65, -13.04, 1.571, 1.20, "iron", 2.4] // up on the terrace
  ].concat(SK.station.fences).map(([x, z, yaw, w, kind, lift = 0]) => ({ at: [x, z], yaw, edge: true, things: [], fence: [w, kind], lift, solid: [[0, 0, w / 2, 0.15]] }));
  PLACES.push(...FENCES, ...SK.station.places(stall));
  const fence = (w, kind) => {
    const k = SK.kit.mesh(), n = Math.max(2, Math.round(w / { iron: 0.17, plank: 0.2, boards: 0.17, pole: 0.13 }[kind] || 1)), step = w / n, wood = ["#a8764a", "#8f6240", "#b98a5a", "#7f6a58"], posts = Math.max(1, Math.ceil(w / 2.2));
    const lie = (h, z, thick, color) => k.box({ size: [w, thick, 0.05], at: [0, h, z], color }), jag = i => Math.sin(i * 12.9 + w * 7) * 0.5 + 0.5;
    if (kind === "iron") {
      for (const h of [0.22, 1.42]) lie(h, 0, 0.06, "#2f5d57");
      for (let i = 0; i < n; i++) k.box({ size: [0.035, 1.66, 0.035], at: [-w / 2 + step * (i + 0.5), 0.83, 0], color: "#2f5d57" });
      if (w > 1.5) for (let i = 0; i <= posts; i++) k.box({ size: [0.3, 1.8, 0.3], at: [-w / 2 + 0.15 + (w - 0.3) * i / posts, 0.9, 0], color: "#d98a5a" }).box({ size: [0.4, 0.12, 0.4], at: [-w / 2 + 0.2 + (w - 0.4) * i / posts, 1.86, 0], color: "#f3e3c3" });
    } else if (kind === "plank") {
      for (const h of [0.42, 1.2]) lie(h, -0.07, 0.1, "#6d4c35");
      for (let i = 0; i < n; i++) k.box({ size: [step * 0.74, 1.5 + jag(i) * 0.22, 0.04], at: [-w / 2 + step * (i + 0.5), 0.75 + jag(i) * 0.11, 0], color: wood[(i * 3 + Math.round(w * 10)) % 4] });
    } else if (kind === "boards") {
      for (const h of [0.35, 1.3]) lie(h, -0.07, 0.1, "#6d4c35");
      for (let i = 0; i < n; i++) { const x = -w / 2 + step * (i + 0.5), b = step * 0.41, tall = 1.62; k.plate({ outline: [[-b, 0.05], [b, 0.05], [b, tall - 0.09], [0, tall], [-b, tall - 0.09]], depth: 0.035, at: [x, 0, 0], color: wood[(i % 2) * 2] }); }
    } else if (kind === "wire") {
      // Diamonds of wire between posts of cement, each wire cut off where it meets the frame.
      const lo = 0.08, hi = 1.72, gap = 0.2, grey = "#c3c9c4", L = -w / 2, R = w / 2;
      for (const m of [1, -1]) for (let c = L - (hi - lo); c < R; c += gap) { const u0 = Math.max(0, L - c), u1 = Math.min(hi - lo, R - c); if (u1 - u0 < 0.05) continue; const at = u => [m * (c + u), lo + u, m * 0.008]; k.tube({ path: [at(u0), at(u1)], r: 0.011, sides: 3, color: grey }); }
      for (const h of [lo, 0.9, hi]) k.tube({ path: [[L, h, 0], [R, h, 0]], r: 0.014, sides: 4, color: "#9aa39f" });
      const many = w < 1.5 ? 1 : Math.ceil(w / 1.9); for (let i = 0; i <= many; i++) k.box({ size: [0.11, 1.95, 0.11], at: [L + 0.055 + (w - 0.11) * i / many, 0.975, -0.075], color: "#cdbfae" });
    } else if (kind === "wall") {
      // Plaster on brick, darker at the foot, a slab on top; heights and colours vary with the width.
      const q = jag(3), hue = Math.floor(jag(8) * 4.99), high = 2.1 + q * 0.45, [plaster, foot] = [["#e3b98a", "#a86a48"], ["#d9905f", "#8f4f3a"], ["#c9a7b0", "#7f5a72"], ["#ead6b0", "#b98a5a"], ["#9fbcae", "#4f7a72"]][hue];
      k.box({ size: [w, high - 0.45, 0.2], at: [0, 0.45 + (high - 0.45) / 2, 0], color: plaster }).box({ size: [w, 0.45, 0.24], at: [0, 0.225, 0], color: foot }).box({ size: [w, 0.1, 0.32], at: [0, high + 0.05, 0], color: "#f3e3c3" });
      if (w > 0.45 && jag(26) > 0.7) for (const [x, y] of [[-0.09, 0], [0.07, 0.012], [-0.02, 0.085], [0.1, 0.095], [0.03, -0.08]]) k.box({ size: [0.14, 0.062, 0.02], at: [x * Math.min(1, w) + (jag(6) - 0.5) * 0.12, 0.75 + jag(5) * 0.95 + y, 0.104], color: "#b5613f" });
    } else {
      for (const h of [0.5, 1.28]) lie(h, -0.09, 0.07, "#7a5a3c");
      for (let i = 0; i < n; i++) { const x = -w / 2 + step * (i + 0.5), h = 1.5 + jag(i) * 0.3; k.tube({ path: [[x, 0, 0], [x + (jag(i + 5) - 0.5) * 0.05, h, 0]], r: 0.038, sides: 5, color: i % 3 ? "#c79a5c" : "#a87b45" }); }
    }
    return k.done();
  };

  // Blocks of flats behind the edge, so that a gap between two shops shows more town. One row close behind the shops, so that each is seen, the
  // tallest set back a few metres; every kind has one good place. Kept low or open: the sunrise (south-east) and the sunset (south-west). Kept open:
  // the gate, the mountain, and north of -50 the road to the town and the railway (world-rail.js). Measured by the studio's 011-soko-corner/see_flats.mjs.
  const FLATS = [
    ["brick", 61.5, -40.6, -E], ["curves", 54.4, -26.6, -E], ["long", 55.5, -7.6, -E], ["arches", 54.6, 13.0, -E], ["eaves", 57, 33.5, -E * 1.11],
    ["condo", -53.4, -37.3, E], ["screens", -56, -18.8, E], ["drum", -61.5, -3.8, E], ["rising", -54.3, 9.4, E], ["round", -55.2, 23, E], ["eaves", -59, 40, E],
    ["curves", -44.5, 56, PI], ["condo", -29.5, 53.4, PI], ["narrow", -15.8, 56.8, PI], ["gallery", 19.5, 59, PI], ["arches", 39.5, 62.5, -PI * 0.955], ["arches", -37, -66.6, 0], ["eaves", 4.5, -66, 0],
    ["arches", -57, 55, E * 1.5], ["rising", 59, 60, -E * 1.5], // the two southern corners
  ].map(([name, x, z, yaw]) => ({ at: [x, z], yaw, edge: true, things: [["flats-" + name, 0, 0, 0, 0]] }));
  PLACES.push(...FLATS);
  // How far each reaches from its place: left, right, behind, in front.
  const REACH = { eaves: [7, 8.3, 9.4, 1], gallery: [7.6, 7.6, 7.6, 0.3], long: [11.1, 11.1, 8.7, 2.8], curves: [5.1, 5.1, 8.8, 1.7], arches: [7.9, 7.9, 9, 1.9], condo: [9.1, 9.1, 9.2, 0.7], round: [6.5, 6.5, 10.1, 1.1], narrow: [4, 4, 10.1, 1.3], brick: [7.6, 6.9, 9.1, 0.4], screens: [8.1, 8.1, 8.1, 0.1], drum: [5.5, 5.5, 10.9, 0.1], rising: [6.2, 5.7, 8, 1.6] };

  // Life outside the walls, seen through the fences: loops people walk between the shops' backs and the blocks of flats, how many walk each, how far to
  // the side of it (from, more), and `road` for the one that climbs to the town. Nobody here meets the market's own outlines, so a loop must itself keep
  // clear of what stands there: the studio's 011-soko-corner/check_outside.mjs looks. Then pairs who talk, and some who just stand (x, z, turn, kid).
  const FREE = { resolve(x, z, r, out) { out.x = x; out.z = z; return out; }, groundAt: () => 0 };
  const ROAD = { resolve(x, z, r, out) { for (const [a, b] of SK.train.POSTS) { const dx = x - a, dz = z - b, d = Math.hypot(dx, dz), m = r + 0.1; if (d < m && d > 1e-4) { x = a + dx / d * m; z = b + dz / d * m; } } out.x = x; out.z = z; return out; }, groundAt(x, z) { const r = Math.hypot(x, z); return r < 77 ? 0.03 + SK.rail.ramp(x, z) : SK.land.height(x, z) + 0.35 * Math.min(1, (r - 76) / 3); } };
  const OUTSIDE = {
    walks: [
      { many: 10, side: [0.2, 0.6], pts: [[53.2, 34], [52.8, 25.5], [62, 24], [68.3, 26.5], [68.3, 39], [62.5, 45], [54.5, 46.5], [50, 51.3], [44, 54.6], [33, 55], [30, 57.5], [30, 68.3], [10, 68.3], [10, 55], [28, 53], [42, 52.3], [48, 49], [52, 43]] },
      { many: 7, side: [0.15, 0.4], pts: [[-46.5, -50.6], [-27.4, -51], [-27.2, -55.4], [-46.3, -55.2]] },
      { many: 11, side: [0.45, 0.1], road: true, pts: [[28, -49], [28.3, -54], [28.5, -65.5], [28.5, -68], [30.6, -70.8], [33.2, -73.8], [47.5, -85.3], [50.6, -100], [49.4, -100.3], [46.3, -86.6], [31.6, -75], [27, -69.6], [26.4, -68], [26.4, -65.5], [26.4, -54], [26.7, -49]] },
      { many: 5, side: [0.15, 0.4], pts: [[49, -56.4], [51, -47], [52.4, -38], [52.2, -20.6], [51.8, -22], [51.4, -38], [49.8, -47.6], [48.4, -56]] },
      { many: 4, side: [0.05, 0.25], pts: [[-51.6, -47.4], [-51.3, -31], [-52.3, -28.6], [-54, -26.4], [-53.8, -10], [-66, -10.1], [-66.4, -12], [-66, -28], [-64, -28.2], [-64, -47.4]] },
      { many: 5, side: [0.05, 0.2], pts: [[-52.3, 2.2], [-52.1, 9], [-52.1, 17], [-52.3, 30.5], [-55, 36], [-55.2, 47], [-50, 52.5], [-44, 53.3], [-46, 51.5], [-52, 47], [-53.5, 37], [-54, 31.2], [-66, 30.4], [-66, 2.2]] },
      { many: 5, side: [0.05, 0.3], pts: [[52.1, 4.4], [51.9, -8], [52.2, -20.2], [64.8, -20.2], [64.8, 4.4], [52.4, 4.4], [51.6, 12], [52.4, 22.8], [64.9, 22.6], [64.9, 4.6]] }
    ],
    pairs: [[45.6, 46.4, 46.4, 47.0], [-37.6, -49.6, -36.8, -50.0], [8.35, -48.5, 9.1, -48.3], [-50.2, -33.4, -49.9, -32.5]],
    stand: [[51.4, 7.6, -1.9], [50.2, 44.6, -2.4], [22.4, -47.9, 0.3], [44.6, 49.6, 2.6, true], [-37.9, -51.9, 1.2, true]],
    platform: [[5.2, -55.2, 0.6]] // the passengers are in world-train.js
  };

  // Where a place's own (x, y) lands in the market.
  const spot = p => { const [x, z] = p.at, c = Math.cos(p.yaw), e = Math.sin(p.yaw); return (a, b) => [x + a * c - b * e, z - a * e - b * c]; };
  const outlines = PLACES.flatMap(p => { const to = spot(p); return (p.solid || []).map(([x, y, hw, hd]) => [...to(x, y), hw, hd, p.yaw]); });

  // One node's corners as the ink renderer wants them: place, facing, colour, glow, ink, sway, no picture.
  let busy = false;
  const shapes = new Map(), moving = [], number = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const unpack = (pack, e, reach, swap) => {
    pack.bytes ||= Uint8Array.from(atob(pack.data), c => c.charCodeAt(0));
    const bytes = pack.bytes, b = bytes.buffer, places = new Int16Array(b, e.at, e.n * 3), from = new Uint16Array(b, e.at + e.n * 6, e.i), at = e.at + e.n * 6 + e.i * 2;
    const facing = new Int8Array(b, at, e.n * 3), look = new Uint8Array(b, at + e.n * 3, e.n * 3), data = new Float32Array(e.n * F), k = reach / 32000;
    const colours = swap ? pack.palette.map(c => { const to = swap[c.slice(0, 3).join()]; return to ? [...number(to), c[3]] : c; }) : pack.palette;
    for (let i = 0; i < e.n; i++) {
      const o = i * F, q = i * 3, c = colours[look[q] + look[q + 1] * 256];
      for (let a = 0; a < 3; a++) { data[o + a] = places[q + a] * k; data[o + 3 + a] = facing[q + a] / 127; data[o + 6 + a] = c[a] / 255; }
      data[o + 9] = c[3]; data[o + 10] = look[q + 2]; data[o + 12] = data[o + 13] = -1;
    }
    return G.bounds(data, Uint32Array.from(from));
  };
  const shape = (name, swap) => {
    const key = swap ? name + JSON.stringify(swap) : name; let s = shapes.get(key);
    if (!s) { const pack = PACK.models[name] ? PACK : SK.eveningModels, m = pack.models[name]; if (!m) throw new Error(`no model called ${name}`); shapes.set(key, s = m.nodes.map(e => ({ name: e.name, home: e.home, g: unpack(pack, e, m.reach, swap) }))); }
    return s;
  };

  // The painted ads, posters and graffiti (world-art.js) are one picture, painted onto the shared sheet as soon as it is in. Until then the walls are bare.
  const ART = SK.marketArt, painted = new Image(); painted.src = ART.file;
  let block = null;
  const picture = (x, y, w, h) => {
    if (!block) {
      const draw = c => c.drawImage(painted, 0, 0), here = () => painted.complete && painted.naturalWidth > 0;
      block = SK.kit.paint(...ART.size, c => { if (here()) draw(c); }); if (!here()) painted.addEventListener("load", () => block.repaint(draw), { once: true });
    }
    const [W, H] = ART.size, u = v => block.u0 + (block.u1 - block.u0) * v / W, t = v => block.v0 + (block.v1 - block.v0) * v / H;
    return { u0: u(x), u1: u(x + w), v0: t(y), v1: t(y + h), aspect: w / h };
  };
  // Paint is part of its wall: it takes the wall's own number, so that no line is drawn round it. Paper is a thing of its own, with a line round it.
  const hang = (p, stood, put) => {
    for (const [at, kind, x, y, h, w, high, deg, front, ...where] of ART.hung) {
      if (at[0] !== p.at[0] || at[1] !== p.at[1]) continue;
      const g = SK.kit.mesh().picture({ patch: picture(...where), size: [w, high], rot: [0, 0, deg * PI / 180], both: !!front }).done(), [wx, wz] = spot(p)(x, y), up = h + (p.lift || 0);
      let ink = null;
      if (kind === "paint") { const wall = behind(stood, x, y, h); for (let i = 0; i < g.data.length; i += F) g.data[i + 10] = wall.look; ink = wall.ink; }
      put(g, wx, up, wz, p.yaw + (front ? 0 : PI), 1, ink === null ? { glow: 0.2 } : { glow: 0.2, ink });
    }
  };
  // The wall just behind a spot of paint: the ink numbers it was given.
  const behind = (stood, x, y, h) => {
    for (const { g, ink, px, py, ph } of stood) {
      const d = g.data, u = x - px, v = h - ph, back = py - y;
      for (let i = 0; i < g.index.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => g.index[i + k] * F), q = (d[b] - d[a]) * (d[c + 1] - d[a + 1]) - (d[b + 1] - d[a + 1]) * (d[c] - d[a]);
        if (Math.abs(q) < 1e-9 || Math.abs(d[a + 2] - back) > 0.02 || Math.abs(d[b + 2] - back) > 0.02 || Math.abs(d[c + 2] - back) > 0.02) continue;
        const s = ((u - d[a]) * (d[c + 1] - d[a + 1]) - (v - d[a + 1]) * (d[c] - d[a])) / q, t = ((d[b] - d[a]) * (v - d[a + 1]) - (d[b + 1] - d[a + 1]) * (u - d[a])) / q;
        if (s >= 0 && t >= 0 && s + t <= 1) return { ink, look: d[a + 10] };
      }
    }
    throw new Error(`no wall behind the paint at ${x}, ${h}`);
  };

  SK.ours = {
    places: PLACES, shape,
    // Inside one of our outlines, with 0.35 m to spare, the drawn grass, jars and stools give way.
    // Is there a block of flats here? The plain far roofs keep clear of them.
    flats: (x, z) => FLATS.some(p => { const [a, b] = spot(p)(0, 5); return Math.hypot(x - a, z - b) < 15; }),
    // Would a tree here, its crown so wide, stand in a block of flats?
    inFlats: (x, z, crown) => FLATS.some(p => { const [l, r, back, front] = REACH[p.things[0][0].slice(6)], dx = x - p.at[0], dz = z - p.at[1], c = Math.cos(p.yaw), e = Math.sin(p.yaw), a = dx * c - dz * e, b = dx * e + dz * c; return a > -l - crown && a < r + crown && b > -back - crown && b < front + crown; }),
    outside: { ...OUTSIDE, flat: FREE, road: ROAD, raised: { resolve: FREE.resolve, groundAt: () => SK.rail.FLOOR } },
    gives: (x, z) => !busy && outlines.some(([a, b, hw, hd, yaw]) => { const dx = x - a, dz = z - b, c = Math.cos(yaw), e = Math.sin(yaw); return Math.abs(dx * c - dz * e) < hw + 0.35 && Math.abs(dx * e + dz * c) < hd + 0.35; }),
    sellers: PLACES.filter(p => p.seller).map(p => { const [x, y, wear] = p.seller, [a, b] = spot(p)(x, y); return { x: a, z: b, yaw: p.yaw, wear: wear || undefined, fem: wear !== "cap" }; }),
    folk: PLACES.flatMap(p => (p.folk || []).map(([x, y, turn, act, kid]) => { const [a, b] = spot(p)(x, y); return { x: a, z: b, yaw: p.yaw + PI + turn, act, kid }; })),
    build({ put, solid, lamp, smoke, root }) {
      busy = true;
      for (const p of PLACES) {
        const to = spot(p), up = p.lift || 0, stood = [], seen = {};
        if (p.fence) put(fence(...p.fence), p.at[0], up, p.at[1], p.yaw, 1, { glow: 0.2 }, `townOurs${Math.floor(p.at[0] / 24)}`);
        for (const [name, x, y, h, deg = 0, own] of p.things || PACK.layouts[p.stall]) {
          const dye = p.paint && p.paint[name], nth = seen[name] = (seen[name] ?? -1) + 1, swap = own || (Array.isArray(dye) ? dye[nth % dye.length] : dye) || undefined;
          const [wx, wz] = to(x, y), turn = p.yaw + deg * PI / 180;
          for (const s of shape(name, swap)) {
            if (!s.name) { const { ink } = put(s.g, wx, h + up, wz, turn, 1, { glow: 0.2 }, p.edge ? `townOurs${Math.floor(wx / 24)}` : null); if (!deg) stood.push({ g: s.g, ink, px: x, py: y, ph: h }); continue; }
            const hold = node({ position: vec(wx, h + up, wz), rotation: vec(0, turn, 0) }), joint = node({ matrix: s.home }), part = node({ geometry: s.g });
            add(joint, part); add(hold, joint); add(root, hold); moving.push({ part, kind: `${name}/${s.name}`, seed: moving.length * 2.4 });
          }
        }
        hang(p, stood, put);
        if (p.lamp) { const [x, y, h, reach] = p.lamp, [a, b] = to(x, y); lamp(a, h, b, reach, 1.0, 0.64, 0.33); }
        if (p.hot) { const [x, y, h, size] = p.hot, [a, b] = to(x, y), [fa, fb] = to(x, y - 0.4); smoke(a, up + h, b, size); lamp(fa, up + h, fb, 3, 1.0, 0.42, 0.14, true); }
      }
      for (const o of outlines) solid(...o);
      busy = false;
    },
    update(t) {
      for (let i = 0; i < moving.length; i++) {
        const { part, kind, seed } = moving[i], r = part.rotation;
        if (kind.endsWith("/Tail")) r.z = Math.sin(t * 7 + seed) * 0.35 * Math.max(0, Math.sin(t * 0.7 + seed));
        else if (kind === "fan/Blades") r.y = t * 11 + seed;
        else if (kind.endsWith("/Wind wheel")) r.y = t * 1.5 + Math.sin(t * 0.31 + seed) * 1.6; // the breeze comes and goes
        else if (kind.endsWith("/Sail")) r.z = Math.sin(t * 0.6 + seed) * 0.16 + Math.sin(t * 1.7 + seed * 2) * 0.05;
        else if (kind.startsWith("goat")) r.x = 0.25 + Math.sin(t * 0.5 + seed) * 0.3;
        else { const peck = Math.max(0, Math.sin(t * 0.9 + seed)); r.x = peck * (0.7 + 0.35 * Math.sin(t * 9 + seed)); }
      }
    }
  };
})();
