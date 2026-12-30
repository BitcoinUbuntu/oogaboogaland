// Njeri, vegetables, Kenya. She talks while she serves, and PoWBoT holds the bags. Her phone already takes money,
// so she wants to know what sats are for. Bosco the lorry driver is her answer: his money stops at the border.
SK.story.add("njeri", {
  start: [
    { if: "onboard.njeri && count.onboard >= 6 && seen.njeri.after_mid && !seen.njeri.after_late", go: "after_late" },
    { if: "onboard.njeri && count.onboard >= 3 && seen.njeri.after && !seen.njeri.after_mid", go: "after_mid" },
    { if: "onboard.njeri && seen.njeri.after", go: "after_again" },
    { if: "onboard.njeri", go: "after" },
    { if: "met.njeri", go: "again" },
    { if: "ziada.called", go: "first_heard" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.njeri"], cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["njeri", "Two kilos. Hold your bag open, Mama Achieng. Wider.", "busy"]
      ],
      go: "onions"
    },
    first_heard: {
      set: ["met.njeri"], cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["njeri", "I know. You shouted it at the bread man, and the whole avenue heard. Hold your bag open, Mama Achieng. Wider.", "busy"]
      ],
      go: "onions"
    },
    onions: {
      say: [
        ["njeri", "You, the robot. You are standing on my onions.", "wary"],
        ["HAGGLE", "Her scale is honest. But one soft tomato goes into every bag, at the bottom."]
      ],
      ask: [
        { t: "[Get off the onions and hold the next bag open]", go: "bag", trust: 1 },
        { t: "I would like to talk to you about bitcoin.", go: "cold" },
        { t: "Everybody! Who wants to pay faster than this queue?", as: "HYPE", go: "loud", trust: -1 }
      ]
    },
    bag: {
      say: [
        ["njeri", "It has hands. My nephew has two as well, and I am still waiting to see them.", "laugh"],
        ["UBUNTU", "She looks at your hands and your wheels. She has not looked at your face once."]
      ],
      go: "wheels"
    },
    cold: {
      say: [["njeri", "The last thing with that face sold this market a coin. Carrots! Who wanted carrots?", "wary"]],
      go: "wheels"
    },
    loud: {
      say: [["njeri", "Mama Achieng, did you hear? It wants to be faster than you. Stand over there, robot, where the onions are not.", "wary"]],
      go: "wheels"
    },
    wheels: {
      say: [
        ["njeri", "Two men used to carry the Professor's robot past this stall every Saturday, like a wardrobe.", "thinking"],
        ["you", "Then it was not me. I came here on my own wheels."],
        ["njeri", "Ziada put wheels on a wheelbarrow last month. Next!", "busy"]
      ],
      go: "crypto"
    },
    again: {
      say: [["njeri", "You again. Stand where the onions are not.", "busy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Hold the next bag open]", if: "!njeri.crypto", go: "crypto" },
        { t: "[Hold the next bag open]", if: "njeri.crypto && !njeri.want", go: "want" },
        { t: "[Hold the next bag open]", if: "njeri.want && !seen.njeri.light_end", go: "light" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "seen.njeri.light_end", minTrust: 4, go: "pay" },
        { t: "I told you payments are always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I told you it was too late for people like us. That was wrong.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody can trace a payment. That was wrong.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Shell peas for her]", if: "trust.njeri < 4 && !seen.njeri.peas", trust: 1, go: "peas" },
        { t: "[Carry a sack of cabbages to the counter]", if: "trust.njeri < 4 && seen.njeri.peas", trust: 1, go: "heavy" },
        { t: "[Leave her to her queue]", go: "end" }
      ]
    },
    peas: {
      say: [["njeri", "You can eat one now and then, you know. No? What a waste of a good job.", "happy"]],
      go: "hub"
    },
    heavy: {
      say: [["njeri", "Left a little. There. If you had come with a leaflet, I would have thrown it at you. A cabbage, I respect.", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: why is this not just the next coin? --------------------------------------------------
    crypto: {
      say: [
        ["njeri", "First it was his Golden Block. Then a boy came selling a coin with a dog on it. Then the boy's cousin came, with a different dog.", "busy"],
        ["njeri", "Now you. Why is yours not just the next dog?", "thinking"],
        ["LEDGER", "Nobody is in charge of bitcoin, and nobody can make more of it than the rules allow."]
      ],
      ask: [
        { t: "Because the people who run ours are honest.", trust: -1, go: "crypto_no" },
        { t: "It doesn't matter. It is too late for people like us. The early ones have it all.", as: "FUD", if: "!bad.bb.late && !cleared.bb.late", bad: "bb.late", trust: -1, go: "crypto_fud" },
        { t: "Because nobody can make more of it when they feel like it. The Professor could. So could the boy.", trust: 1, go: "crypto_yes" },
        { t: "Because ours is the biggest one, and the biggest is the safest.", as: "HYPE", trust: -1, go: "crypto_hype" }
      ]
    },
    crypto_yes: {
      say: [
        ["njeri", "If I could print onions, nobody would pay me for one.", "thinking"],
        ["njeri", "I am still not buying it. Hold this bag.", "busy"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [
        ["njeri", "He said that too. Good people. He had a photograph of them.", "wary"]
      ],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["njeri", "The cousin said that about his dog.", "wary"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["njeri", "People like us? Then why are you standing at my stall?", "angry"],
        ["njeri", "Go and tell Mzee Kito that it is too late. He is eighty-one, and last week he planted a mango tree.", "wary"]
      ],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["njeri.crypto"],
      go: "hub"
    },

    // ---- What is it for? ---------------------------------------------------------------------------------------------
    want: {
      say: [
        ["njeri", "Watch this. She sends, it buzzes, I bag. Eight seconds.", "proud"],
        ["njeri", "My mother has her money, up in the hills, before I have tied the knot. So what is yours for?", "busy"]
      ],
      ask: [
        { t: "Yours is the old way. This is the new way.", go: "want_new" },
        { t: "For a customer whose money stops at the border.", need: "border", go: "want_border", trust: 2 },
        { t: "For a customer with a phone number in this country? Not much.", go: "want_honest", trust: 1 },
        { t: "It is private. Nobody can ever trace a payment.", if: "!bad.bb.anon && !cleared.bb.anon", bad: "bb.anon", trust: -1, go: "anon" }
      ]
    },
    want_honest: {
      say: [
        ["HYPE", "What are you DOING? She was asking!"],
        ["njeri", "Then why are you in my queue?", "laugh"],
        ["you", "Ziada told me to buy one thing from each of you."],
        ["njeri", "Ziada. Hm.", "thinking"]
      ],
      go: "bosco"
    },
    want_border: {
      say: [["njeri", "You have been talking to Graça. Her son works across the border.", "laugh"]],
      go: "bosco"
    },
    want_new: {
      say: [
        ["njeri", "New. My grandmother sold greens on this spot.", "wary"]
      ],
      go: "bosco"
    },
    anon: {
      say: [["njeri", "Nobody, ever? Mulenga at the radio stall says there is one big book of every payment, and anybody can open it. Go and argue with him first.", "wary"]],
      go: "bosco"
    },
    bosco: {
      set: ["njeri.want"],
      say: [
        ["*", "She takes a roll of notes out of her apron. They are a different colour from her other notes."],
        ["njeri", "These are Bosco's. He drives the coffee lorry down from the cooperative, and every Thursday he buys thirty onions. His phone money stops at the border, so he pays me with these.", "busy"],
        ["njeri", "A man at the gate changes them for me. He takes so much that my onions buy his lunch.", "angry"],
        ["njeri", "Twice Bosco has held out his phone and said, \"Sats?\" Twice I have said no.", "thinking"]
      ],
      go: "hub"
    },

    // ---- How a payment travels, and what it costs ----------------------------------------------------------------------
    light: {
      cam: "wide",
      say: [
        ["njeri", "On a Wednesday Bosco is up in the hills, and I am here. How do his sats get to my phone?", "busy"],
        ["you", "They are passed along. From his phone to a computer, from that computer to another, and then to you."],
        ["njeri", "Then one of them keeps my money. If I pass a bag down this queue, look at that boy's feet. He is ready to run.", "laugh"],
        ["LEDGER", "A payment like that arrives whole, or it goes back whole. Nobody in the middle can keep a piece."]
      ],
      ask: [
        { t: "The people in the middle are honest.", go: "light_honest" },
        { t: "Nobody in the middle can keep it. Either all of it reaches you, or all of it goes back to Bosco.", go: "light_right", trust: 1 },
        { t: "The company in charge would pay you back.", go: "light_company" }
      ]
    },
    light_right: {
      say: [
        ["njeri", "How?", "wary"],
        ["you", "Your phone makes a secret word. Nobody in the middle is paid until that word comes back, and it only comes back when you have been paid."],
        ["njeri", "A secret word. Hm. I will find out for myself, with something small.", "thinking"]
      ],
      go: "light_cost"
    },
    light_honest: {
      say: [
        ["njeri", "If honest was enough, I would not own a scale.", "laugh"]
      ],
      go: "light_cost"
    },
    light_company: {
      say: [
        ["njeri", "Which company? Where is its office? With phone money I know the office. I have shouted in that office.", "wary"]
      ],
      go: "light_cost"
    },
    light_cost: {
      say: [["njeri", "And these people in the middle pass it along for love? What does it cost, and who pays?", "thinking"]],
      ask: [
        { t: "You would pay, out of the onion money.", go: "cost_you" },
        { t: "Nothing. Payments are always free.", as: "HYPE", if: "!bad.bb.free && !cleared.bb.free", bad: "bb.free", trust: -1, go: "free" },
        { t: "Bosco pays. It is usually very little. I can't promise it is nothing.", go: "cost_right", trust: 1 }
      ]
    },
    free: {
      say: [
        ["njeri", "Always free. People pass my money along all day in the sun, for nothing.", "wary"],
        ["njeri", "Vusi at the grill used to sell card machines. Go and say \"free\" to him. I want to see his face.", "laugh"]
      ],
      go: "light_end"
    },
    cost_right: {
      say: [["njeri", "The man at the gate has never once told me what he can't promise.", "neutral"]],
      go: "light_end"
    },
    cost_you: {
      say: [
        ["njeri", "Then I am paying to be paid. The man at the gate does that to me already.", "angry"],
        ["you", "No. I had that the wrong way round. Bosco pays, and it is usually very little."],
        ["njeri", "Make up your mind before you open your mouth. I have a queue.", "busy"]
      ],
      go: "light_end"
    },
    light_end: {
      learn: ["lightning"],
      say: [
        ["njeri", "And if it gets lost on the way?", "busy"],
        ["you", "Then it fails, and Bosco still has his sats. Both phones need a signal."],
        ["njeri", "So he can't walk off saying, \"I sent it, I sent it.\" My phone rings, or it doesn't.", "thinking"]
      ],
      go: "hub"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["njeri", "Ziada put a wallet on this phone when she mended the screen. I told her to take it off. She said it weighs nothing.", "neutral"],
        ["njeri", "One bag, mixed. The phone says four hundred and twenty. If it goes wrong, I have lost one bag. I have put the soft tomato on top, where you can see it.", "happy"],
        ["LOCK", "Four hundred and twenty. Check that the bill says what she said."]
      ],
      phone: { kind: "invoice", to: "Njeri Greens", for: "Tomatoes and onions, 1 bag", sats: 420, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["njeri", "No? My name, my onions, my price, and the robot says no.", "laugh"],
        ["you", "I was being careful."],
        ["njeri", "Be careful faster. There is a woman behind you with a baby.", "busy"]
      ],
      go: "hub"
    },
    paid: {
      cam: "close",
      say: [
        ["njeri", "It rang. I counted two. Mine takes eight.", "thinking"],
        ["njeri", "On Thursday Bosco will hold out his phone, and I will hold out mine.", "proud"],
        ["+", "greens"]
      ],
      go: "hush"
    },
    hush: {
      set: ["clue.njeri"],
      say: [
        ["njeri", "Wait. Nobody is in my queue. That has not happened since six this morning.", "sad"],
        ["njeri", "In his first week here, the Professor bought four mangoes from me. He argued over the price of one. A man who doubles money every thirty days, and he fought me for one mango."],
        ["njeri", "I laughed about it all afternoon. I told nobody. I had a queue."],
        ["njeri", "On his last Saturday people walked past this stall to the stage, carrying their savings. One woman had a tin in both arms. I know that tin. I said good morning.", "sad"]
      ],
      ask: [
        { t: "You can tell them now, about the mangoes.", go: "lantern" },
        { t: "You didn't rob them.", go: "lantern_kind" },
        { t: "[Hold the next bag open]", as: "UBUNTU", go: "lantern_bag" }
      ]
    },
    lantern_kind: {
      say: [["njeri", "I know who robbed them. I saw what he was, and I went on weighing onions.", "sad"]],
      go: "lantern"
    },
    lantern_bag: {
      say: [["njeri", "There is nobody to fill it. You don't squeeze the fruit, at least.", "neutral"]],
      go: "lantern"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["*", "She looks at your face, for the first time."],
        ["njeri", "Good morning, PoWBoT.", "neutral"],
        ["njeri", "I am not going to stand on a stage and say it. I will say it over this counter, one customer at a time, with their change.", "thinking"],
        ["njeri", "Chisomo! Bring a sticker, and put it where the queue looks. No, Mama Achieng, it does not mean a discount. Next!", "happy"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["njeri", "One sticker, and now they all ask what it is for. I have said \"sat\" more times today than \"cabbage\".", "busy"],
        ["njeri", "Most of them still pay the usual way. They are the same onions.", "neutral"]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["njeri", "You. Hold this bag.", "busy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [["njeri", "The man at the gate who changes notes came to ask how he could get a sticker. I told him the queue was behind him.", "laugh"]],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["njeri", "I have told them about the mangoes. One at a time, with their change.", "sad"],
        ["njeri", "Do you know what Sunday the barber said? \"He argued with me over the price of a haircut.\" He had kept that to himself for a year."],
        ["njeri", "The next rich man who fights me over one mango will hear about it from the whole road.", "proud"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Does Adjoa pay you in sats?", if: "onboard.adjoa", go: "web_adjoa" },
        { t: "What does Vusi buy from you?", if: "onboard.vusi", go: "web_vusi" },
        { t: "Is that Spéciose's coffee?", if: "onboard.speciose", go: "web_speciose" },
        { t: "Has Bosco paid you in sats yet?", if: "!seen.njeri.after_mid", go: "web_bosco_wait" },
        { t: "Has Bosco paid you in sats yet?", if: "seen.njeri.after_mid", go: "web_bosco" },
        { t: "I told you payments are always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I told you it was too late for people like us. That was wrong.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody can trace a payment. That was wrong.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Leave her to her queue]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [
        ["njeri", "Her grandson runs here with her phone as if it were on fire. I put it on my scale, and told him it weighed the same as before. He didn't laugh. He is his grandmother's boy.", "laugh"],
        ["njeri", "I take them now. And I have stopped putting a soft one in her bag. Don't tell the queue.", "neutral"]
      ],
      go: "after_hub"
    },
    web_vusi: {
      say: [["njeri", "Onions for his grill, by the sack. He fries them and sells them at four times my price. I am going to speak to him about that.", "laugh"]],
      go: "after_hub"
    },
    web_speciose: {
      say: [["njeri", "It is. Bosco pays me for onions. I pay the cooperative for coffee with the same sats, and they go home up the hill in his lorry.", "happy"]],
      go: "after_hub"
    },
    web_bosco_wait: {
      say: [["njeri", "He comes on Thursday. I have put thirty onions aside already.", "busy"]],
      go: "after_hub"
    },
    web_bosco: {
      say: [
        ["njeri", "On Thursday. It failed twice, because the signal by the gate is bad. He stood there holding thirty onions like a baby.", "laugh"],
        ["njeri", "The third time it rang. Then he came back for ten more, to sell up the hill."]
      ],
      go: "after_hub"
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_free: {
      say: [
        ["you", "Vusi put me right. The customer pays a little, every time."],
        ["njeri", "How was his face?", "laugh"],
        ["you", "He stopped turning the meat."],
        ["njeri", "I knew it.", "happy"]
      ],
      go: "own_back"
    },
    own_late: {
      say: [
        ["you", "Mzee Kito put me right. Nobody needs a whole bitcoin, and there is no closing date. I am sorry I said \"people like us\"."],
        ["njeri", "People like us were here before your bitcoin, and we will be here after lunch. Hold this bag.", "neutral"]
      ],
      go: "own_back"
    },
    own_anon: {
      say: [
        ["you", "Mulenga put me right. Bitcoin's record is open, and anybody can read it. Payments can be followed. I told you nobody could."],
        ["njeri", "A book that anybody can open. I keep one of those myself. Mine is for people who owe me.", "laugh"]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay and hold bags]", if: "!onboard.njeri", go: "hub" },
        { t: "[Stay and hold bags]", if: "onboard.njeri", go: "after_hub" },
        { t: "[Leave her to her queue]", go: "end" }
      ]
    }
  }
});
