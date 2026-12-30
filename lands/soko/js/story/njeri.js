// Njeri, vegetables, Kenya. She talks while she serves. Her phone already takes money, so she wants to know what sats are for.
// Bosco the lorry driver is her answer: his money stops at the border.
SK.story.add("njeri", {
  start: [
    { if: "onboard.njeri && count.onboard >= 6 && seen.njeri.after_mid && !seen.njeri.after_late", go: "after_late" },
    { if: "onboard.njeri && count.onboard >= 3 && seen.njeri.after && !seen.njeri.after_mid", go: "after_mid" },
    { if: "onboard.njeri && seen.njeri.after", go: "after_again" },
    { if: "onboard.njeri", go: "after" },
    { if: "met.njeri", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.njeri"], cam: "wide",
      say: [
        ["njeri", "Two kilos. Hold your bag open, Mama Achieng. Wider.", "busy"],
        ["njeri", "You, the robot. You are standing on my onions.", "wary"],
        ["njeri", "If you are buying, go to the back of the queue. If you are selling, go to the back of the queue and stay there.", "busy"],
        ["HAGGLE", "Her scale is honest. But one soft tomato goes into every bag, at the bottom."]
      ],
      ask: [
        { t: "[Get off the onions and hold the next bag open]", go: "bag", trust: 1 },
        { t: "I would like to talk to you about bitcoin.", go: "cold" },
        { t: "Everybody! Who wants to pay faster than this queue?", as: "HYPE", go: "cold", trust: -1 }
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
      say: [
        ["njeri", "The last thing with that face stood on a stage beside a man in a white suit. Carrots! Who wanted carrots?", "wary"],
        ["you", "I don't remember a stage."],
        ["njeri", "I never went near it. I had customers.", "busy"]
      ],
      go: "wheels"
    },
    wheels: {
      say: [
        ["njeri", "Two men used to carry the Professor's robot past this stall, like a wardrobe. You came on your own wheels.", "thinking"],
        ["njeri", "So I will listen while I work. Keep it short.", "busy"]
      ],
      go: "hub"
    },
    again: {
      say: [["njeri", "You again. Stand where the onions are not.", "busy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "You think I am selling the Professor's coin.", if: "!njeri.crypto", go: "crypto" },
        { t: "Your phone already takes money. What is wrong with it?", if: "njeri.crypto && !njeri.want", go: "want" },
        { t: "How would Bosco's sats get to your phone?", if: "njeri.want && !seen.njeri.light_end", go: "light" },
        { t: "Where would your sats be kept?", if: "seen.njeri.light_end && !njeri.pocket", go: "pocket" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "njeri.pocket", minTrust: 4, go: "pay" },
        { t: "I told you payments are always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I told you it was too late for people like us. That was wrong.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody can trace a payment. That was wrong.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Shell peas for her]", if: "trust.njeri < 4 && !seen.njeri.peas", trust: 1, go: "peas" },
        { t: "[Carry the sack of cabbages to the counter]", if: "trust.njeri < 4 && seen.njeri.peas", trust: 1, go: "heavy" },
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
        ["njeri", "Aren't you? First it was his Golden Block. Then a boy came selling a coin with a dog on it. Then the boy's cousin came, with a different dog.", "busy"],
        ["njeri", "So tell me. Why is yours not just the next dog?", "thinking"]
      ],
      ask: [
        { t: "Because nobody can make more of it when they feel like it. The Professor could. So could the boy.", trust: 1, go: "crypto_yes" },
        { t: "Because the people who run ours are honest.", trust: -1, go: "crypto_no" },
        { t: "Because ours will be bigger than all the dogs put together!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "It doesn't matter. It is too late for people like us. The early ones have it all.", as: "FUD", if: "!bad.bb.late && !cleared.bb.late", bad: "bb.late", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["njeri", "So he could make more whenever he liked. If I could print onions, nobody would pay me for one.", "thinking"],
        ["njeri", "All right. Yours is a different vegetable. I am not buying it yet.", "neutral"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [
        ["njeri", "He said that too. Good people. He had a photograph of them.", "wary"],
        ["LEDGER", "Nobody runs bitcoin. That was the answer. Nobody can make more of it, because nobody is in charge."]
      ],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [
        ["njeri", "The cousin said that about his dog.", "wary"],
        ["LEDGER", "The true answer was shorter. Nobody can make more bitcoin when they feel like it."]
      ],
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
      say: [["njeri", "Next! Not you. You stay.", "busy"]],
      go: "hub"
    },

    // ---- What is it for? ---------------------------------------------------------------------------------------------
    want: {
      say: [
        ["njeri", "Nothing is wrong with it. Watch. She sends, it buzzes, I bag. Eight seconds.", "proud"],
        ["njeri", "My mother gets her money up in the hills before I have tied the knot. So don't tell me mine is broken. Tell me what yours is for.", "busy"]
      ],
      ask: [
        { t: "For a customer with a phone number in this country? Not much.", go: "want_honest", trust: 1 },
        { t: "For a customer whose money stops at the border.", need: "border", go: "want_border", trust: 2 },
        { t: "It is private. Nobody can ever trace a payment.", if: "!bad.bb.anon && !cleared.bb.anon", bad: "bb.anon", trust: -1, go: "anon" },
        { t: "Yours is the old way. This is the new way.", go: "want_new" }
      ]
    },
    want_honest: {
      say: [
        ["HYPE", "What are you DOING? She was asking!"],
        ["njeri", "Huh. Three people have tried to sell me a phone thing this year. Not one of them could say that sentence.", "happy"]
      ],
      go: "bosco"
    },
    want_border: {
      say: [["njeri", "That is Graça talking. Her son works across the border. All right, you have been listening to somebody.", "laugh"]],
      go: "bosco"
    },
    want_new: {
      say: [
        ["njeri", "New. My grandmother sold greens on this spot. People say \"new\" when they have run out of reasons.", "wary"],
        ["LEDGER", "Her way takes eight seconds, and you called it old."]
      ],
      go: "bosco"
    },
    anon: {
      say: [
        ["njeri", "Nobody, ever? Mulenga at the radio stall says there is one big book of every payment, and anybody can open it.", "wary"],
        ["njeri", "Go and argue with him before you argue with me."]
      ],
      go: "bosco"
    },
    bosco: {
      set: ["njeri.want"],
      say: [
        ["njeri", "I have one problem with my phone, and his name is Bosco. He drives the coffee lorry down from Spéciose's co-op. Every Thursday he buys thirty onions.", "busy"],
        ["njeri", "His mobile money stops at the border. So he pays me in notes from his own country. I change them with a man at the gate, and that man takes so much that my onions buy his lunch.", "angry"],
        ["njeri", "Twice Bosco has held out his phone and said, \"Sats?\" Twice I have said no. Ziada takes them. Ziada would take bottle tops, to see if they worked.", "thinking"]
      ],
      go: "hub"
    },

    // ---- How a payment travels ---------------------------------------------------------------------------------------
    light: {
      cam: "wide",
      say: [
        ["you", "They are passed along from phone to phone. Like a bag passed down your queue."],
        ["njeri", "Down this queue? Then somebody in the middle keeps my bag. Look at that boy's feet. He is ready to run.", "laugh"]
      ],
      ask: [
        { t: "Nobody in the middle can keep it. Either all of it reaches you, or all of it goes back to Bosco.", go: "light_right", trust: 1 },
        { t: "The company in charge would pay you back.", go: "light_company" },
        { t: "The people in the middle are honest.", go: "light_honest" }
      ]
    },
    light_right: {
      say: [
        ["njeri", "How?", "wary"],
        ["you", "Your phone makes a secret. Nobody in the line is paid until that secret has been passed back along it. If the payment stops anywhere, everybody's money goes back."],
        ["njeri", "So nobody carries my bag. They carry a promise, and the promise is worth nothing until my phone says it has come.", "thinking"]
      ],
      go: "light_cost"
    },
    light_company: {
      say: [
        ["njeri", "Which company? Where is its office? With mobile money I know the office. I have shouted in that office.", "wary"],
        ["LEDGER", "There is no company. Either the whole payment reaches her, or all of it goes back to the sender."]
      ],
      go: "light_cost"
    },
    light_honest: {
      say: [
        ["njeri", "If honest was enough, I would not own a scale.", "laugh"],
        ["LEDGER", "It doesn't need honest people. Either the whole payment reaches her, or all of it goes back."]
      ],
      go: "light_cost"
    },
    light_cost: {
      say: [["njeri", "And the people in the middle pass it along for love? What does it cost, and who pays?", "thinking"]],
      ask: [
        { t: "Nothing! Payments are always FREE!", as: "HYPE", if: "!bad.bb.free && !cleared.bb.free", bad: "bb.free", trust: -1, go: "free" },
        { t: "Bosco pays. It is usually very little. I can't promise it is nothing.", go: "cost_right", trust: 1 },
        { t: "You would pay, out of the onion money.", go: "cost_you" }
      ]
    },
    free: {
      say: [
        ["njeri", "Always free. People pass my money along all day in the sun, for nothing.", "wary"],
        ["njeri", "Vusi at the grill used to sell card machines. Go and say \"free\" to him. I want to watch his face.", "laugh"]
      ],
      go: "light_end"
    },
    cost_right: {
      say: [["njeri", "\"I can't promise.\" Nobody selling me a phone thing has ever said those words.", "happy"]],
      go: "light_end"
    },
    cost_you: {
      say: [
        ["LEDGER", "The sender pays what the line takes. Some wallet apps also charge the shopkeeper. Vusi knows about that."],
        ["you", "I had that the wrong way round. Bosco pays, and it is usually very little."]
      ],
      go: "light_end"
    },
    light_end: {
      learn: ["lightning"],
      say: [
        ["njeri", "And if the line is broken?", "busy"],
        ["you", "It tries another way round. If there is none, the payment fails, and Bosco still has his money. Both phones need a signal."],
        ["njeri", "Then he can't walk off saying, \"I sent it, I sent it.\" My phone rings, or it doesn't.", "thinking"]
      ],
      go: "hub"
    },

    // ---- Who holds the takings ---------------------------------------------------------------------------------------
    pocket: {
      set: ["njeri.pocket"],
      say: [
        ["njeri", "Yes. It has rung, and Bosco has gone. Where is my money? In this phone?", "busy"],
        ["you", "It depends on the app. With some, a company holds the money, and your phone only shows a number. With others, you hold the key yourself."],
        ["njeri", "Then I will start with the easy kind, and I will never keep more than one day's onion money in it. If it grows, I will go and sit with Spéciose and learn the hard kind.", "thinking"],
        ["LOCK", "I would have liked the hard kind today."]
      ],
      go: "hub"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [["njeri", "One bag, mixed. I have put the soft tomato on top, where you can see it. That will not happen again.", "happy"]],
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
        ["njeri", "On Thursday Bosco will hold out his phone, and I will hold out mine. The man at the gate can buy his own lunch.", "proud"],
        ["+", "greens"]
      ],
      go: "hush"
    },
    hush: {
      set: ["clue.njeri"],
      say: [
        ["njeri", "Wait. I am not serving anybody. That has not happened since six this morning.", "sad"],
        ["njeri", "The Professor bought from me, two weeks before that Saturday. Four mangoes. He argued with me over the price of one."],
        ["njeri", "A man who doubles money every thirty days, fighting over one mango. I thought, this man has no money. I laughed about it all afternoon, and I told nobody. I had a queue."],
        ["njeri", "On the third Saturday they walked past this stall to the stage. One of them was carrying a tin in both arms. I know that tin. I said good morning.", "sad"]
      ],
      ask: [
        { t: "You can tell them now, about the mangoes.", go: "lantern" },
        { t: "You didn't rob them.", go: "lantern_kind" },
        { t: "[Hold the next bag open]", go: "lantern_bag" }
      ]
    },
    lantern_kind: {
      say: [["njeri", "I know who robbed them. I saw what he was, and I weighed onions.", "sad"]],
      go: "lantern"
    },
    lantern_bag: {
      say: [
        ["*", "She looks at the open bag. Then she looks at your face, for the first time, and for a long while."],
        ["njeri", "You don't squeeze the fruit, at least.", "neutral"]
      ],
      go: "lantern"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["njeri", "I will not stand on a stage and say it. I will say it across this counter, one customer at a time, with their change.", "thinking"],
        ["njeri", "Chisomo! Hang it on the garlic nail. No, it does not mean a discount. It means Bosco can pay. Next!", "happy"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["njeri", "One lantern, and now they all ask what it is for. I have explained a sat more times today than I have said the word cabbage.", "busy"],
        ["njeri", "Most of them still pay the usual way. That is fine. They are the same onions.", "neutral"]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["njeri", "You. Hold this bag.", "busy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["njeri", "Have you seen the lanterns from here? I had to look up. I never look up. I drop things.", "happy"],
        ["njeri", "The man at the gate who changes notes came to ask how he could get a lantern. I told him the queue was behind him.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["njeri", "I have told them about the mangoes. One at a time, with their change.", "sad"],
        ["njeri", "Do you know what Sunday the barber said? \"He argued with me over the price of a haircut.\" He had kept that to himself for a year."],
        ["njeri", "The next time a rich man fights me over one mango, the whole road will hear about it.", "proud"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Does Adjoa pay you in sats?", if: "onboard.adjoa", go: "web_adjoa" },
        { t: "What does Vusi buy from you?", if: "onboard.vusi", go: "web_vusi" },
        { t: "Is that Spéciose's coffee?", if: "onboard.speciose", go: "web_speciose" },
        { t: "How is Bosco?", go: "web_bosco" },
        { t: "Was it me, on that stage?", if: "!seen.njeri.me", go: "me" },
        { t: "I told you payments are always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I told you it was too late for people like us. That was wrong.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody can trace a payment. That was wrong.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Leave her to her queue]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [
        ["njeri", "For tomatoes, every morning. She reads my screen, she reads her own screen, and then she reads mine again.", "laugh"],
        ["njeri", "I have stopped putting a soft one in her bag. Don't tell the queue.", "neutral"]
      ],
      go: "after_hub"
    },
    web_vusi: {
      say: [["njeri", "Onions for his grill, by the sack. He fries them and sells them at four times my price. I am going to speak to him about that.", "laugh"]],
      go: "after_hub"
    },
    web_speciose: {
      say: [
        ["njeri", "It is. Bosco pays me for onions. I pay the co-op for coffee with the same sats, and they go home up the hill in his lorry.", "happy"],
        ["njeri", "I went and sat with Spéciose for an hour, too. Now I have a piece of paper, and I am not telling you where it is.", "proud"],
        ["LOCK", "I like her very much."]
      ],
      go: "after_hub"
    },
    me: {
      say: [
        ["njeri", "I never went near that stage. I only say what I saw.", "thinking"],
        ["njeri", "Two men carried that robot past my stall every Saturday, and its arm waved the whole way. It waved at the wall. It waved at my onions."],
        ["njeri", "You have never waved at anything. Hold this bag.", "busy"]
      ],
      go: "after_hub"
    },
    web_bosco: {
      say: [["njeri", "He paid on Thursday. Then he came back for ten more onions, to sell up the hill at a profit. I am very pleased with him.", "happy"]],
      go: "after_hub"
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_free: {
      say: [
        ["you", "Vusi put me right. There is usually a small cost, and somebody always pays it."],
        ["njeri", "Was his face as good as I hoped?", "laugh"],
        ["you", "He stopped turning the meat."],
        ["njeri", "I knew it. Hold this bag.", "happy"]
      ],
      go: "own_back"
    },
    own_late: {
      say: [
        ["you", "Mzee Kito showed me. Nobody needs a whole bitcoin, and there is no closing date. I am sorry I said \"people like us\"."],
        ["njeri", "People like us were here before your bitcoin, and we will be here after lunch. Hold this bag.", "neutral"]
      ],
      go: "own_back"
    },
    own_anon: {
      say: [
        ["you", "Mulenga showed me. Payments are written in a public record, and anybody can read it. I told you the opposite."],
        ["njeri", "A book that anybody can open. I like that better than what you told me. Hold this bag.", "neutral"]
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
