// The things people hand PoWBoT. A line ["+", "screw"] in a conversation is the moment one changes hands, and
// ["-", "screw"] the moment it goes back. `since` is the flag that says an older save already has it.
SK.story.addItems({
  screw: { name: "A Loose Screw", from: "ziada", text: "Left over when Ziada finished mending you. It fits no hole that you have. Its head has three sides.", since: "story.awake", until: "story.done" },
  wallet: { name: "A Phone, with a Wallet", from: "ziada", text: "A phone from Ziada. The wallet on it is an app for paying people in sats, and for being paid. Ziada lent you the sats, and the loan is written in her book.", since: "story.awake" },
  greens: { name: "Tomatoes and Onions", from: "njeri", text: "One bag of tomatoes and onions from Njeri. She weighed it fairly, and then she added one more onion.", since: "onboard.njeri" },
  pie: { name: "Pie", from: "vusi", text: "A hot pie from Vusi. He says, be careful with the gravy.", since: "onboard.vusi" },
  bowl: { name: "Adjoa’s Bowl", from: "adjoa", text: "A bowl of soup from Adjoa, for Sunday the barber. Bring the bowl back. Adjoa counts her bowls.", since: "onboard.adjoa" },
  cloth: { name: "Polishing Cloth", from: "sunday", text: "A polishing cloth from Sunday. He says, polish your head in small circles.", since: "onboard.sunday" },
  satchel: { name: "Blue Satchel, with Birds", from: "graca", text: "A blue satchel with yellow birds, from Graça. She says, wear the strap across your chest.", since: "onboard.graca" },
  washer: { name: "Washer", from: "mulenga", text: "A small steel ring from Mulenga. It sits in your left wheel, and the wheel no longer clicks.", since: "onboard.mulenga" },
  coffee: { name: "Sack of Coffee", from: "speciose", text: "A sample sack of coffee from the cooperative, the size of your hand. Graça sewed the sack.", since: "onboard.speciose" }
});
