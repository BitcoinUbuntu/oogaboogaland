// Njeri, vegetables, Kenya. A conversation held between customers: what a sat is, how Lightning travels, who holds the takings.
SK.story.add("njeri", {
  start: [
    { if: "onboard.njeri && count.onboard >= 6", go: "after_late" },
    { if: "onboard.njeri && count.onboard >= 3", go: "after_mid" },
    { if: "onboard.njeri", go: "after" },
    { if: "met.njeri", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.njeri"], cam: "wide",
      say: [
        ["*", "Nine people are waiting at the vegetable stall. Njeri is serving four of them."],
        ["njeri", "Two kilos. Hold your bag open, Mama Achieng, wider, I'm not posting a letter. And you, shiny, you're parked on my onions.", "busy"],
        ["njeri", "Buying? Back of the queue. Selling? Back of the queue, and don't get comfortable.", "busy"],
        ["UBUNTU", "She has checked your wheels, your hands and the onions. She skipped your face, and she skipped it fast."],
        ["HAGGLE", "One soft tomato per bag, always at the bottom, always with a joke on top. The customers know. It's practically a tax."]
      ],
      ask: [
        { t: "[Roll off the onions and hold the next bag open.]", go: "bag", trust: 1 },
        { t: "I'd like to talk to you about bitcoin.", go: "cold" },
        { t: "LADIES! GENTLEMEN! WHO WANTS TO SKIP THIS QUEUE FOREVER?", as: "HYPE", go: "cold", trust: -1 }
      ]
    },
    cold: {
      say: [
        ["*", "The queue goes quiet, one person at a time, from the front to the back."],
        ["njeri", "Well. I've been trying to get them to shut up since six this morning.", "wary"],
        ["njeri", "The last thing with that face had a stage and a man in a white suit. You've got my onions. Carrots, who said carrots?", "busy"],
        ["you", "I don't remember a stage."],
        ["njeri", "I wasn't there either. I had customers.", "neutral"],
        ["STATIC", "She answered a question nobody had asked."]
      ],
      go: "again"
    },
    bag: {
      say: [
        ["*", "Eleven tomatoes drop into the bag without touching the sides."],
        ["njeri", "It has hands! My nephew has two as well, and I've yet to see them.", "laugh"],
        ["njeri", "Stand there. Hold what I give you. If you want to talk, keep it short.", "busy"]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["njeri", "Aren't you? First it was his Golden Block. Then a boy came with a coin that had a dog on it. Then his cousin, with a better dog.", "busy"],
        ["HAGGLE", "Three cryptos before we got here. She's heard our whole speech, and she's heard it with dogs."]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["njeri", "So. Yours. Why isn't it just the next boy's coin?", "thinking"]],
      ask: [
        { t: "Ours has much better people running it.", once: true, trust: -1, go: "crypto_no" },
        { t: "Because nobody can make more of it when they feel like it. He could. So could the boy.", trust: 1, go: "crypto_yes" },
        { t: "Because ours is going to be BIGGER than the dogs!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "It's too late anyway. You'd need a whole coin now, and people like us missed it.", as: "FUD", if: "!bad.bb.late && !cleared.bb.late", bad: "bb.late", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["LEDGER", "Nobody runs it. That is rather the point."],
        ["njeri", "He said that too. 'Good people.' He had a photograph of them.", "wary"]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["*", "A customer laughs. Njeri doesn't. She moves the good tomatoes a little further from you."]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["njeri", "People like who?", "angry"],
        ["*", "Nine customers take one step back, as people do from a dog that has gone quiet."]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["njeri.crypto"],
      say: [
        ["njeri", "So he could make more whenever he liked. If I could print onions, nobody would pay me for one.", "wary"],
        ["you", "He printed his, and sold them to you at the full price."],
        ["njeri", "All right. You're a different vegetable. I'm not saying I'm buying.", "neutral"]
      ],
      go: "again"
    },

    again: {
      say: [["*", "Between one customer and the next, Njeri has about forty seconds. She doesn't stop moving for any of them."]],
      ask: [
        { t: "You think I'm here to sell you his coin.", if: "!njeri.crypto", go: "crypto" },
        { t: "Your phone already takes money. What's it missing?", if: "njeri.crypto && !njeri.want", go: "want" },
        { t: "About Bosco and his onions. In sats.", if: "njeri.want && !njeri.sat", go: "sat" },
        { t: "You asked how it gets from his phone to yours.", if: "njeri.sat && !seen.njeri.light_end", go: "light" },
        { t: "We should talk about where the sats sit afterwards.", if: "seen.njeri.light_end && !njeri.pocket", go: "pocket" },
        { t: "Shall we do a real one? I'm next in the queue.", if: "njeri.pocket", minTrust: 4, go: "pay" },
        { t: "I told you payments were always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I said it was too late for you. It isn't, and I'm sorry about 'people like us'.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody could trace it. They can.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Shell peas until she forgets you're a robot.]", if: "trust.njeri < 4 && !seen.njeri.peas", trust: 1, go: "peas" },
        { t: "[Find something heavy and move it.]", if: "trust.njeri < 4 && seen.njeri.peas", trust: 1, go: "heavy" },
        { t: "[Leave her to it]", go: "end" }
      ]
    },
    peas: {
      say: [
        ["*", "You shell peas. After the second bowl you find a rhythm. After the third she stops checking the bowls."],
        ["njeri", "You know you can eat the odd one. No? What a waste of a good job.", "happy"]
      ],
      go: "again"
    },
    heavy: {
      say: [
        ["*", "You carry a sack of cabbages from the shade to the counter. She'd been walking round it since dawn, promising it things."],
        ["njeri", "Left a bit. That's it. If you'd come with a leaflet I'd have thrown it at you. A cabbage, I respect.", "busy"]
      ],
      go: "again"
    },

    want: {
      say: [
        ["njeri", "Missing? Watch. He sends, it buzzes, I bag. Eight seconds.", "proud"],
        ["njeri", "My mother gets hers up in the hills before I've tied the knot. School, water, rent, all from this one phone with the cracked corner.", "busy"],
        ["njeri", "So don't tell me it's broken. Tell me what yours is for."]
      ],
      ask: [
        { t: "For you, serving people who all have a local number? Not much.", go: "want_honest", trust: 1 },
        { t: "For whoever's standing here whose money stops at the border.", need: "border", go: "want_border", trust: 2 },
        { t: "It's private. Nobody can ever trace it.", if: "!bad.bb.anon && !cleared.bb.anon", bad: "bb.anon", trust: -1, go: "anon" },
        { t: "Yours is the old way. This is the new way.", go: "want_new" }
      ]
    },
    want_honest: {
      say: [
        ["HYPE", "What are you DOING? You had her! She was asking!"],
        ["njeri", "Huh. The last three people selling me a phone thing couldn't get that sentence out.", "happy"]
      ],
      go: "bosco"
    },
    want_border: {
      say: [
        ["njeri", "Who's been talking to you? Graça? That woman could talk her way across any border.", "laugh"],
        ["njeri", "All right. You've done your homework. Then there's somebody you should meet.", "thinking"]
      ],
      go: "bosco"
    },
    want_new: {
      say: [
        ["njeri", "New. My grandmother sold kale here. The kale is old. The hill she carried it down is very old. New is what people say when they've run out of reasons.", "wary"],
        ["LEDGER", "She has a system that settles in eight seconds and you called it old. I'd like it noted that I was not consulted."]
      ],
      go: "bosco"
    },
    anon: {
      say: [
        ["njeri", "Nobody. Ever.", "wary"],
        ["*", "She says it to the woman she's serving, who pulls the face you'd pull at fish that's going cheap."],
        ["njeri", "Mulenga, with the radios, told me there's a big book of it that anyone can open. You two should have a word before you have one with me.", "wary"],
        ["LOCK", "He's right. It's a public ledger. We just offered a grocer privacy we don't have."]
      ],
      go: "bosco"
    },
    bosco: {
      set: ["njeri.want"],
      say: [
        ["*", "A man in a dusty cap holds up a net of onions and, in the other hand, his phone, like someone showing a ticket for the wrong train."],
        ["njeri", "This is Bosco. Drives the coffee down from Spéciose's co-op. Every Thursday he wants thirty onions, and every Thursday his mobile money is on the wrong side of a border.", "busy"],
        ["njeri", "So it's notes from his country. I change them with a man by the gate, and he takes so much that my onions pay for his lunch.", "angry"],
        ["njeri", "So that's my problem. One man, thirty onions, and a border in the way. If your thing can fix that, I'll hear the rest of it.", "thinking"]
      ],
      go: "again"
    },

    sat: {
      say: [
        ["njeri", "I looked at the board by the gate. One bitcoin costs more than this stall, the ground under it and my brother-in-law.", "busy"],
        ["njeri", "The man wants onions. So what do I do, cut it with a knife?"]
      ],
      ask: [
        { t: "It comes cut. A hundred million pieces, and each piece is a sat.", need: "sat", go: "sat_right", trust: 1 },
        { t: "He sends you a whole one and you give him change.", go: "sat_change" },
        { t: "There's a second, smaller coin for shopping, called a sat.", go: "sat_second" },
        { t: "I know the word is 'sat'. I'm shaky on the rest.", go: "sat_shaky", trust: 1 }
      ]
    },
    sat_right: {
      say: [
        ["njeri", "A hundred million. So Bosco pays me in crumbs, but it's the same loaf.", "thinking"],
        ["LEDGER", "It is precisely the same loaf. I'm annoyed that I didn't say loaf."]
      ],
      go: "sat_done"
    },
    sat_change: {
      say: [
        ["njeri", "Change! Out of this apron! I'd owe that man a village.", "laugh"],
        ["*", "Bosco, hearing this, stands a little straighter."],
        ["LEDGER", "Nobody needs a whole one. It divides into a hundred million sats. He sends a few hundred and keeps the rest."]
      ],
      go: "sat_done"
    },
    sat_second: {
      say: [
        ["njeri", "A second coin. With its own price? And I watch two boards now?", "wary"],
        ["LEDGER", "One coin. One price. A sat is the smallest piece written in bitcoin's own ledger, a hundred-millionth. Please correct yourself before she buys a second board."],
        ["you", "I had that wrong. It's the same coin, counted small."]
      ],
      go: "sat_done"
    },
    sat_shaky: {
      say: [
        ["njeri", "Then that's two of us. Ask the clever one in your chest, I can see you listening to it.", "happy"],
        ["LEDGER", "I'm flattered. One bitcoin is a hundred million sats. A sat is a very small helping of the very same thing."]
      ],
      go: "sat_done"
    },
    sat_done: {
      set: ["njeri.sat"], learn: ["sat"],
      say: [
        ["njeri", "And my price? I'm not standing here doing sums in crumbs. Onions are in shillings. They were in shillings when I was born.", "busy"],
        ["you", "Keep it in shillings. You type that, the phone looks up today's rate and asks him for the sats."],
        ["njeri", "Good. I'd have had to change every sign, and the boy who paints them charges by the letter. Now, how does it get from his phone to mine? If you say 'the cloud', I'm serving someone else.", "thinking"]
      ],
      go: "again"
    },

    light: {
      cam: "wide",
      say: [
        ["you", "May I borrow your queue?"],
        ["njeri", "Everybody else does.", "busy"],
        ["*", "You stand Bosco at the far end with a coin. Mama Achieng is next, then a schoolboy, then a man who only came for a lemon."],
        ["you", "Each pair of neighbours has bitcoin set aside between them, and keeps a running tab on who owns how much of it. They can change that tab all day without telling the whole world."],
        ["you", "Bosco doesn't know you. But he's got a tab with her, she's got one with the boy, the boy with the lemon man, and the lemon man with you."],
        ["*", "The coin goes along the line. It reaches the schoolboy, who looks at it, and then at the gap between two stalls."],
        ["njeri", "And there goes my money. Look at his feet! What stops the boy?", "laugh"]
      ],
      ask: [
        { t: "Nothing moves until you show a secret. Then it all moves. Otherwise it all goes back.", go: "light_right", trust: 1 },
        { t: "The company in charge would pay you back.", go: "light_company" },
        { t: "He wouldn't. People who run these things are honest.", go: "light_honest" }
      ]
    },
    light_right: {
      say: [
        ["njeri", "So nobody hands over a coin. They hand over a promise. 'I'll pay you this when Njeri says it's arrived.'", "thinking"],
        ["LEDGER", "She has just described it better than the people who wrote it down."],
        ["*", "The schoolboy, finding himself unable to steal a promise, returns to the queue."]
      ],
      go: "light_cost"
    },
    light_company: {
      say: [
        ["njeri", "Which company? Point at them.", "wary"],
        ["*", "You raise your arm. There is nobody to point it at. It stays up for a bit."],
        ["LEDGER", "No company. Each hop only pays the next in exchange for a secret that Njeri's phone made. No secret, no payment, and the money is still Bosco's. The boy can be as crooked as he likes."]
      ],
      go: "light_cost"
    },
    light_honest: {
      say: [
        ["*", "The entire queue looks at the schoolboy. The schoolboy looks at the sky."],
        ["njeri", "If honest was enough I wouldn't own a scale.", "laugh"],
        ["LOCK", "Good woman. It's built for crooks. Every hop is paid only for passing on a secret her phone made. If it isn't passed on, nobody along the way gets a thing."]
      ],
      go: "light_cost"
    },
    light_cost: {
      say: [
        ["njeri", "And the boy just stands there passing things for love? What's this cost, and which end of the queue pays it?", "thinking"]
      ],
      ask: [
        { t: "FREE! Payments are ALWAYS free!", as: "HYPE", if: "!bad.bb.free && !cleared.bb.free", bad: "bb.free", trust: -1, go: "free" },
        { t: "Bosco usually pays a little. Sometimes it's nothing, but I can't promise that.", go: "cost_right", trust: 1 },
        { t: "You'd pay it, out of the onions.", go: "cost_you" }
      ]
    },
    free: {
      say: [
        ["*", "The lemon man lowers his lemon."],
        ["njeri", "Always. The boy stands in the sun all day, always, for free.", "wary"],
        ["njeri", "Vusi sold card machines. He can smell the word 'free' from across the market, and it puts him off his food. Go and say it to him, I'd like to watch.", "laugh"],
        ["HYPE", "She laughed! That's basically a yes!"]
      ],
      go: "light_end"
    },
    cost_right: {
      say: [
        ["njeri", "'I can't promise that.' Nobody selling me a phone thing has ever said those words. I'll have them on a sign.", "happy"],
        ["HAGGLE", "She trusts a small number far more than a round zero. She's heard zero before."]
      ],
      go: "light_end"
    },
    cost_you: {
      say: [
        ["LEDGER", "Wrong end. The sender covers what the hops take. Some wallets do charge a shopkeeper to receive, which is a separate question, and Vusi would adore it."],
        ["njeri", "Your eyes go sideways when it corrects you. I like that. My till never looks sorry.", "laugh"]
      ],
      go: "light_end"
    },
    light_end: {
      learn: ["lightning"],
      say: [
        ["njeri", "And if the line's broken? Lemon man goes home?", "busy"],
        ["you", "It tries another way round. If there isn't one, it fails, and Bosco still has his money. And you both need a signal."],
        ["njeri", "And he can't say 'I've sent it, I've sent it' while walking backwards. I'll hear mine ring.", "thinking"],
        ["*", "The queue stays in its new order. Three arguments break out about it."]
      ],
      go: "again"
    },

    pocket: {
      say: [
        ["njeri", "So it's rung. Bosco's gone. Where's my money? In here?", "busy"],
        ["*", "She taps the phone against the counter. It leaves a small dent in a courgette."]
      ],
      ask: [
        { t: "Yes, in the phone. Like notes in your apron.", go: "pocket_apron" },
        { t: "With some wallets a company holds it and your phone shows you a number.", go: "pocket_held", trust: 1 },
        { t: "Whoever holds the keys holds the sats. So ask who has them.", need: "keys", go: "pocket_keys", trust: 2 }
      ]
    },
    pocket_apron: {
      say: [
        ["LOCK", "No, no, no. Which wallet? Whose keys? You've just told her a number on a screen is a note in a pocket. That's how the Professor got people.", "keep"],
        ["you", "I went too fast. It could be a company holding it for you, with the phone only showing the number."]
      ],
      go: "pocket_choose"
    },
    pocket_held: {
      say: [
        ["njeri", "Then that's my mobile money all over again. Somebody else's drawer, my name on it.", "thinking"],
        ["you", "Yes. It's easier to start with. But if they lock the drawer, you can't open it."]
      ],
      go: "pocket_choose"
    },
    pocket_keys: {
      say: [
        ["njeri", "Spéciose. I can hear her padlocks when you talk.", "laugh"],
        ["njeri", "She's right. She also has a whole evening to do it in, and two people to help her. I have a queue.", "busy"]
      ],
      go: "pocket_choose"
    },
    pocket_choose: {
      set: ["njeri.pocket"],
      say: [
        ["njeri", "Mobile money, I know who holds it. I've been in their office. I have shouted in their office. There was a plant.", "proud"],
        ["njeri", "So I'll start with the easy kind, and never keep more than a day's onions in it. If it grows, I'll go and sit with Spéciose and learn the hard kind.", "thinking"],
        ["LOCK", "I'd have preferred the hard kind today."]
      ],
      go: "again"
    },

    pay: {
      cam: "two",
      say: [
        ["*", "Njeri wipes the phone on her apron, then the apron on the phone. She types in shillings. A square of black and white appears."],
        ["njeri", "One bag, mixed. I've put the soft one on top where you can see it. That's a courtesy. It won't happen again.", "happy"]
      ],
      phone: { kind: "invoice", to: "Njeri Greens", for: "Tomatoes and onions, 1 bag", sats: 420, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["njeri", "No? My name, my onions, my price, and it says no. Bosco, come and see, I've been turned down by a kettle.", "laugh"],
        ["you", "I was being careful."],
        ["njeri", "Be careful quicker. There's a woman behind you with a baby.", "busy"]
      ],
      go: "again"
    },
    paid: {
      cam: "close",
      say: [
        ["*", "The phone rings like a spoon on a glass. Njeri reads it. She has a cucumber in her other hand and has forgotten it."],
        ["njeri", "Bosco. Your phone. Thirty onions. Now, before I think about it.", "busy"],
        ["*", "Bosco squints at the square, checks her name on his screen, presses. Spoon on glass. He looks at the notes he's still holding, and puts them back in his shirt."],
        ["njeri", "And him by the gate can buy his own lunch.", "proud"],
        ["*", "She knots a bag, knots it again, and pushes it across the counter at you."],
        ["+", "greens"],
        ["*", "Then, for the first time today, Njeri doesn't serve anybody."]
      ],
      go: "hush"
    },
    hush: {
      set: ["clue.njeri"],
      say: [
        ["njeri", "He bought from me, you know. The Professor. Two weeks before that Saturday. Four mangoes, and he fought me over the price of one.", "sad"],
        ["njeri", "A man who can double money every thirty days, squeezing my mangoes to get a coin off the price. I thought: he hasn't got any money. It's all talk."],
        ["njeri", "I laughed about it to myself all afternoon. And I told nobody. I had a queue.", "sad"],
        ["njeri", "They walked past me on the Saturday with their envelopes. Adjoa stopped and asked if I could change a big note. I changed it. I said have a nice time."],
        ["STATIC", "The scale is still moving. There's nothing on it."]
      ],
      ask: [
        { t: "You could tell them now. About the mango.", go: "lantern" },
        { t: "You weren't the one who robbed them.", go: "lantern_kind" },
        { t: "[Hold the next bag open.]", go: "lantern_bag" }
      ]
    },
    lantern_kind: {
      say: [["njeri", "I know who robbed them. But I saw what he was, and I said nothing.", "sad"]],
      go: "lantern"
    },
    lantern_bag: {
      say: [["*", "She looks at the open bag, and then, at last and for a good long while, at your face."], ["njeri", "You don't squeeze the fruit, at least.", "neutral"]],
      go: "lantern"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["njeri", "I'm not standing on any stage about this. I'll say it across the counter, one at a time, with their change. That's how I talk.", "thinking"],
        ["*", "She climbs on a crate and hangs a lantern from the nail that holds the garlic. Someone in the queue asks if that means there's a discount."],
        ["njeri", "It means Bosco can pay! My phone still works for the rest of you, so put that hopeful face away. Next!", "happy"]
      ],
      end: true
    },

    after: {
      say: [
        ["njeri", "One lantern, and now they all want to know what it's for. I've explained a sat more times than I've said the word cabbage.", "busy"],
        ["njeri", "Most still pay the usual way. Fine by me. Same onions.", "neutral"]
      ],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["njeri", "Have you seen it from here? Lanterns. I had to look up. I never look up, I drop things.", "happy"],
        ["njeri", "The man at the gate who changed my notes asked how to get one. I said the queue is behind you.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["*", "It's lamplight now, and Njeri is selling to people she'd normally only see at breakfast."],
        ["njeri", "I told them about the mango. One by one. You know what Sunday said? 'He haggled over my haircut.' He'd been sitting on that a year.", "sad"],
        ["njeri", "Next time somebody squeezes the fruit like that, I'm shouting it down the whole road.", "proud"]
      ],
      go: "after_hub"
    },
    after_hub: {
      say: [["*", "She holds out a bag without looking. You open it. This is simply how it works now."]],
      ask: [
        { t: "Does Adjoa pay you in sats?", if: "onboard.adjoa", go: "web_adjoa" },
        { t: "What has Vusi been buying?", if: "onboard.vusi", go: "web_vusi" },
        { t: "Is that Spéciose's coffee?", if: "onboard.speciose", go: "web_speciose" },
        { t: "How's Bosco?", go: "web_bosco" },
        { t: "I told you payments were always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I said it was too late for you. It isn't, and I'm sorry about 'people like us'.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody could trace it. They can.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Leave her to it]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [
        ["njeri", "Tomatoes, peppers, onions. She reads my screen, she reads her screen, then she reads mine again.", "laugh"],
        ["njeri", "I've stopped putting a soft one in hers. Don't tell the queue.", "neutral"]
      ],
      go: "after_hub"
    },
    web_vusi: {
      say: [
        ["njeri", "Onions for his grill, by the sack. He says 'instant settlement' every time it rings. Out loud. To the onions.", "laugh"],
        ["HAGGLE", "He sells the onions fried at four times the price. She knows. She's working up to it."]
      ],
      go: "after_hub"
    },
    web_speciose: {
      say: [
        ["njeri", "It is. Bosco pays me for onions, and I pay the co-op for coffee with what he paid me, and it goes home in the lorry before he does.", "happy"],
        ["njeri", "I went and sat with her and the padlocks, too. A whole hour. My nephew ran the stall, may it recover. I have a piece of paper now and I'm not telling you where it is.", "proud"],
        ["LOCK", "I love her."]
      ],
      go: "after_hub"
    },
    web_bosco: {
      say: [
        ["njeri", "He came back for ten more. He's selling them on to somebody up the hill, the snake. I'm very pleased with him.", "happy"]
      ],
      go: "after_hub"
    },
    own_late: {
      say: [
        ["you", "You don't need a whole one. You can be paid forty sats for an onion today. You haven't missed anything."],
        ["njeri", "Forty sats an onion. That, I can start before lunch.", "laugh"],
        ["njeri", "I've been told I'm too late by better machines than you. The bank had one that gave me a ticket. Go on, you're forgiven, mind the crate.", "happy"]
      ],
      go: "own_back"
    },
    own_free: {
      say: [
        ["you", "The sender usually pays the hops a little. Your wallet may take something. And if you move sats outside Lightning, on bitcoin's main ledger, the fee climbs when it's busy, however small the amount."],
        ["njeri", "So the boy standing in the sun does get paid.", "thinking"],
        ["you", "A little, yes."],
        ["njeri", "You walked all the way back here to make your own thing sound worse. Hold this cabbage. No, that's the good one, it's for you.", "happy"]
      ],
      go: "own_back"
    },
    own_anon: {
      say: [
        ["you", "The main ledger is public, for good. It has no names on it, but once someone ties one payment to you, they can follow the thread. Lightning payments aren't listed there one by one, so they show less. They do still show something."],
        ["njeri", "So write nothing in it I'd be ashamed for my mother to read. That's how I run the phone already.", "neutral"],
        ["njeri", "Mulenga's face when you asked him, though. Was it the eyebrow?", "laugh"],
        ["you", "It was both eyebrows."]
      ],
      go: "own_back"
    },
    own_back: {
      say: [["UBUNTU", "She has moved you from the 'selling' side of the counter to the 'peas' side. There was no ceremony."]],
      ask: [
        { t: "[Go on helping]", if: "!onboard.njeri", go: "again" },
        { t: "[Go on helping]", if: "onboard.njeri", go: "after_hub" },
        { t: "[Leave her to it]", go: "end" }
      ]
    }
  }
});
