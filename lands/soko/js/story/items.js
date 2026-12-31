// The things people hand PoWBoT. A line ["+", "screw"] in a conversation is the moment one changes hands, and
// ["-", "screw"] the moment it goes back. `since` is the flag that says an older save already has it.
SK.story.addItems({
  screw: { name: "A Loose Screw", from: "ziada", text: "A small screw. Its head has three sides.", since: "story.awake", until: "story.done" },
  wallet: { name: "A Phone, with a Wallet", from: "ziada", text: "Ziada's old phone. The wallet on it holds your sats, and every one of those sats is a loan.", since: "story.awake" },
  greens: { name: "Tomatoes and Onions", from: "njeri", text: "One bag of tomatoes and onions from Njeri. She weighed it fairly, and then she added one more onion.", since: "onboard.njeri" },
  pie: { name: "Pie", from: "vusi", text: "A hot pie from Vusi's grill, in a paper bag. Robots don't eat pies. Chisomo does.", since: "onboard.vusi" },
  bowl: { name: "Adjoa's Bowl", from: "adjoa", text: "Hot soup and fufu, for Sunday the barber. The bowl goes back to Adjoa.", since: "onboard.adjoa" },
  cloth: { name: "Polishing Cloth", from: "sunday", text: "Sunday's second-best polishing cloth. He keeps his best cloth on his own shoulder.", since: "onboard.sunday" },
  satchel: { name: "Blue Satchel, with Birds", from: "graca", text: "A blue satchel with yellow birds, sewn by Graça. It is the first pocket that you have owned.", since: "onboard.graca" },
  washer: { name: "Washer", from: "mulenga", text: "A small steel ring from one of Mulenga's drawers. It sits in your left wheel.", since: "onboard.mulenga" },
  coffee: { name: "Sack of Coffee", from: "speciose", text: "A sample sack of coffee from the cooperative, the size of your hand. Graça sewed the sack.", since: "onboard.speciose" }
});
