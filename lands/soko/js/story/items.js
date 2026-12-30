// The things people hand PoWBoT. A line ["+", "screw"] in a conversation is the moment one changes hands, and
// ["-", "screw"] the moment it goes back. `since` is the flag that says an older save already has it.
SK.story.addItems({
  screw: { name: "A Loose Screw", from: "ziada", text: "Left over when Ziada finished mending you. It fits nowhere.", since: "story.awake", until: "story.done" },
  wallet: { name: "A Wallet", from: "ziada", text: "Sats lent by Ziada. The loan is written in her book.", since: "story.awake" },
  greens: { name: "Tomatoes and Onions", from: "njeri", text: "One bag, knotted twice.", since: "onboard.njeri" },
  pie: { name: "Pie", from: "vusi", text: "Hot. He says mind the gravy.", since: "onboard.vusi" },
  bowl: { name: "Adjoa’s Bowl", from: "adjoa", text: "The barber’s lunch goes in it. Adjoa counts her bowls.", since: "onboard.adjoa" },
  cloth: { name: "Polishing Cloth", from: "sunday", text: "Small circles, he said.", since: "onboard.sunday" },
  satchel: { name: "Blue Satchel, with Birds", from: "graca", text: "Worn across. Across.", since: "onboard.graca" },
  washer: { name: "Washer", from: "mulenga", text: "A small steel ring from Mulenga. It sits in your left wheel, and the wheel no longer clicks.", since: "onboard.mulenga" },
  coffee: { name: "Sack of Coffee", from: "speciose", text: "A sample sack of coffee from the cooperative, the size of your hand. Graça sewed the sack.", since: "onboard.speciose" }
});
