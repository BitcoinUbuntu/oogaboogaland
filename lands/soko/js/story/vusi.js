// Vusi, spaza shop and grill, South Africa. An old salesman makes you answer the card of questions he was paid to dodge:
// fees, settlement, refunds, prices, power cuts, records.
SK.story.add("vusi", {
  start: [
    { if: "onboard.vusi && count.onboard >= 6", go: "after_late" },
    { if: "onboard.vusi && count.onboard >= 3", go: "after_mid" },
    { if: "onboard.vusi", go: "after" },
    { if: "met.vusi", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.vusi"], cam: "wide",
      say: [
        ["*", "A card machine props the shop door open. It has been there long enough for a gecko to move into the paper slot."],
        ["vusi", "Welcome, welcome, how's business, I love what you've done with the wheels. See that? Eleven years in sales. It doesn't wash off.", "happy"],
        ["vusi", "I sold those things from here to the coast. So go on. Pitch me. I'll tell you which page of the manual you're on.", "neutral"],
        ["HYPE", "A COLLEAGUE!"],
        ["LOCK", "He knows every trick we have. He probably had them laminated."]
      ],
      ask: [
        { t: "I haven't got a pitch.", go: "p_none", trust: 1 },
        { t: "How many lanterns can I put you down for today?", as: "HYPE", go: "p_close", trust: -1 },
        { t: "Why is it holding the door?", go: "p_door", trust: 1 }
      ]
    },
    p_none: {
      say: [
        ["vusi", "Page nine. 'Disarm the prospect.'", "laugh"],
        ["you", "I really don't have one."],
        ["vusi", "And you say it so well! I'd have hired you.", "thinking"]
      ],
      go: "card"
    },
    p_close: {
      say: [
        ["vusi", "Page two! The assumptive close! 'How many', never 'would you like'. I haven't heard it done that badly since I trained a man called Gift.", "laugh"],
        ["vusi", "It worked on my own aunt. She still has the contract in a drawer. She still has the machine.", "wary"]
      ],
      go: "card"
    },
    p_door: {
      say: [
        ["vusi", "Because it's heavy and it's mine. Thirty-six months I paid for that machine. I could've bought a door that stays open by itself.", "neutral"],
        ["vusi", "And I got the staff rate.", "sad"]
      ],
      go: "card"
    },
    card: {
      say: [
        ["*", "From under the till he takes a card, laminated, soft at the corners. OBJECTIONS, it says. Under each question is a reply in blue. The replies have all been crossed out."],
        ["vusi", "What shopkeepers ask, and what I was paid to say so they'd stop asking. I never answered one straight in eleven years."],
        ["vusi", "You'll do it for me. All the questions, no page numbers. If you don't know, say you don't know. That one's not in the manual at all.", "thinking"],
        ["HAGGLE", "He wants something to believe in, and he'd like it itemised."]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["vusi", "Heard it? I admired it. 'Crypto, my friend. Get in early.' And for every two mates you brought him, he paid you a bonus.", "neutral"],
        ["vusi", "A product that pays you to find the next customer. I've sold a lot of rubbish, and even I never had that one.", "laugh"]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["vusi", "So here's a sales question. I bring you two mates. What's my cut?", "thinking"]],
      ask: [
        { t: "Nothing. Nobody pays you to bring people in, and I'm not paid if you do.", trust: 1, go: "crypto_yes" },
        { t: "Bring TEN and we'll put your face on a banner!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "I could find you something small, for the first few.", once: true, trust: -1, go: "crypto_no" },
        { t: "There's a cut, isn't there? There's always a catch. Don't trust it. Don't trust ME.", as: "FUD", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["LOCK", "Find it where? From whom? Think about who pays that.", "keep"],
        ["vusi", "And there it is. Page nine. The small something comes out of the next bloke's pocket.", "wary"]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["vusi", "I've had the banner. My mother's still got the banner.", "sad"]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["vusi", "You've come into my shop to talk me out of your own product.", "laugh"],
        ["vusi", "I asked what the cut is. If you don't know, say you don't know. 'Be afraid' isn't an answer, it's a different pitch.", "thinking"]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["vusi.crypto"],
      say: [
        ["vusi", "Nothing. That's the worst offer I've had in eleven years.", "laugh"],
        ["vusi", "It's also the first one that didn't need my mates' money. Right. The card. Let's hear your answers.", "neutral"]
      ],
      go: "again"
    },

    again: {
      say: [["*", "Smoke, onions, a coil of sausage. Vusi turns the meat with one hand and holds the laminated card in the other, well clear of the fat."]],
      ask: [
        { t: "You've heard this pitch before. From him.", if: "!vusi.crypto", go: "crypto" },
        { t: "Question one. 'What does it cost me?'", if: "vusi.crypto && !vusi.fees", go: "fees" },
        { t: "Question two. 'When is it mine, and who can take it back?'", if: "vusi.crypto && !vusi.final", go: "final" },
        { t: "Question three. 'What do I write on my price board?'", if: "vusi.crypto && !vusi.price", go: "price" },
        { t: "The last one's in biro. 'And when the lights go?'", if: "vusi.crypto && !vusi.lights", go: "lights" },
        { t: "What's in the hardback book?", if: "vusi.fees && vusi.final && !clue.vusi", minTrust: 3, go: "book" },
        { t: "That's the whole card. One pie, please.", if: "vusi.fees && vusi.final && vusi.price && clue.vusi", minTrust: 4, go: "pay" },
        { t: "I told Njeri payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça it's only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça it's legal everywhere, no questions.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I said you could just reverse a payment. You can't.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I said it works with no power and no signal. It doesn't.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Take the tongs. Mind the sausage.]", if: "trust.vusi < 4", trust: 1, go: "tongs" },
        { t: "[Leave]", go: "end" }
      ]
    },
    tongs: {
      say: [
        ["vusi", "Quarter turn. Leave it. Everybody wants to turn it, and it only wants to be left. Eleven years, nobody taught me that about people.", "neutral"],
        ["*", "You leave it. It is harder than turning it."]
      ],
      go: "again"
    },

    fees: {
      say: [
        ["vusi", "Mine first, so it's fair. Hundred rand on the card: two ninety-five gone. Then the monthly rental, busy or dead. Then the paper roll, which they sell you, so you can print the customer proof of what they took.", "busy"],
        ["vusi", "And the magic words were 'your customer never sees it'. True! I never saw it either, till I bought a shop.", "laugh"],
        ["vusi", "Now yours. What does it cost me?", "neutral"]
      ],
      ask: [
        { t: "The payer covers the trip. Your wallet may charge you to receive it. Turning it into rand costs again.", need: "lightning", go: "fees_full", trust: 2 },
        { t: "Usually under one percent.", go: "fees_usually" },
        { t: "Nothing at all.", go: "fees_nothing" },
        { t: "I don't know all of it. Where would you look?", go: "fees_ask", trust: 1 }
      ]
    },
    fees_full: {
      say: [
        ["*", "Vusi puts the tongs down. The sausage, unsupervised, does very well."],
        ["vusi", "Three places. You said three places, and one of them was bad news for you.", "happy"]
      ],
      go: "fees_done"
    },
    fees_usually: {
      say: [
        ["vusi", "'Usually.' Page six. I wore a hole in 'usually'.", "laugh"],
        ["vusi", "I believe your number. I'm asking for the names. Who takes it, off whom, when? A percentage with no name on it is somebody hiding.", "thinking"]
      ],
      go: "fees_done"
    },
    fees_nothing: {
      say: [
        ["vusi", "Every man who ever told me 'nothing' had a something he hadn't got to yet. I know, I was him. I had the shoes.", "wary"],
        ["LEDGER", "He's correct. There are three somethings. May we?"]
      ],
      go: "fees_done"
    },
    fees_ask: {
      say: [
        ["vusi", "I'd stand at every door the money goes through and see who's got a hand out. Come. Let's walk it.", "happy"]
      ],
      go: "fees_done"
    },
    fees_done: {
      set: ["vusi.fees"], learn: ["fees"],
      say: [
        ["LEDGER", "Door one, the computers that pass the payment along. The payer covers those, often a fraction of a percent. Door two, your wallet. Some charge to open a channel, which is the room that money arrives in. Some take a cut of what comes in."],
        ["LEDGER", "Door three, whoever swaps sats for rand. And if you use bitcoin's main ledger instead of Lightning, that fee goes by how busy it is. A pie can cost the same to move as a house."],
        ["vusi", "So for pies, never the main ledger. And I must read what my wallet charges before I love it.", "thinking"],
        ["*", "He writes three words on the card, in the white margin: PAYER. WALLET. SWAP. He blows on the ink."],
        ["vusi", "Cheaper than the machine, if I choose properly. 'If I choose properly' would have got me fired.", "happy"]
      ],
      go: "again"
    },

    final: {
      say: [
        ["vusi", "Settlement. I take a card on Friday night, it lands Tuesday. Long weekend, Wednesday. My butcher has never heard the word settlement. He has heard the word Friday.", "neutral"],
        ["vusi", "Then the chargeback. Three months later a man I've never met tells his bank he never ate my chicken. The bank writes to me. Can I prove he chewed?", "angry"],
        ["vusi", "So somebody pays me on yours, and it's wrong. Wrong amount, bad pie, whatever. What do I do?", "thinking"]
      ],
      ask: [
        { t: "Easy. If it goes wrong, you just reverse it.", if: "!bad.bb.refund && !cleared.bb.refund", bad: "bb.refund", trust: -1, go: "refund_bad" },
        { t: "You pay them back. A new payment, from you to them.", go: "final_right", trust: 1 },
        { t: "The wallet app can cancel it if you ring quickly.", go: "final_ring" }
      ]
    },
    refund_bad: {
      say: [
        ["vusi", "Reverse. You came to the one man in this market who still dreams about reversals and told him there's a button.", "angry"],
        ["vusi", "Who presses it? If there's a button, somebody's finger is on it, and we're back to the bank and the chicken.", "wary"],
        ["vusi", "Go and sit in Sunday's chair. Ask the barber how much of that Saturday he managed to reverse. Ask gently, he holds the razor.", "neutral"]
      ],
      go: "final_done"
    },
    final_right: {
      say: [
        ["vusi", "So I refund because I decide to. Like cash. I open the till, I put it in her hand.", "thinking"],
        ["LEDGER", "Exactly like cash, except that she gives you an invoice for it, since you can't see her hand."]
      ],
      go: "final_done"
    },
    final_ring: {
      say: [
        ["vusi", "I've been on that phone line. Press one for grief.", "laugh"],
        ["LEDGER", "Once a Lightning payment lands, no app, bank or bitcoin employee can pull it back. There are also no bitcoin employees."]
      ],
      go: "final_done"
    },
    final_done: {
      say: [
        ["vusi", "Seconds, and it's mine for good. That's lovely for the shop. Now stand on her side of the counter.", "thinking"],
        ["vusi", "Mrs Dlamini down my road bought a fridge. The box had bricks in it. The chargeback I hate is the only reason she's got a fridge. What do you say to Mrs Dlamini?", "wary"]
      ],
      ask: [
        { t: "That she's less protected. Paying a stranger this way is like handing them cash, so she should only do it when she'd hand over cash.", go: "dlamini_right", trust: 1 },
        { t: "That sellers will be honest, because the technology is.", go: "dlamini_tech" },
        { t: "That it's for pies, face to face. Fridges, let her use the card.", go: "dlamini_right", trust: 1 }
      ]
    },
    dlamini_right: {
      set: ["vusi.final"], learn: ["final"],
      say: [
        ["vusi", "You just told me when to use the other product.", "proud"],
        ["vusi", "Then I do refunds big and loud. On the wall: BAD PIE, MONEY BACK, ASK VUSI. If no bank's going to make me do it, they'd better know I will.", "happy"]
      ],
      go: "again"
    },
    dlamini_tech: {
      set: ["vusi.final"], learn: ["final"],
      say: [
        ["vusi", "The bricks were very honest. They weighed exactly what a fridge weighs.", "neutral"],
        ["you", "She's less protected this way. For a fridge from a stranger she should use the card."],
        ["vusi", "Better. For pies, she knows where I live. I'll put it on the wall: BAD PIE, MONEY BACK, ASK VUSI.", "happy"]
      ],
      go: "again"
    },

    price: {
      say: [
        ["*", "The board says PIE 22. The second 2 has been a 0, and possibly an 18, in other lives."],
        ["vusi", "Rate moves all day. Do I stand here with a wet cloth and a stick of chalk like a man bailing a boat?", "busy"]
      ],
      ask: [
        { t: "Leave it in rand. The phone works out the sats when each customer pays.", go: "price_right", trust: 1 },
        { t: "Work it out once, in the morning, and use that till you close.", go: "price_morning" },
        { t: "Pick a price in sats and never touch it again.", go: "price_fixed" }
      ]
    },
    price_right: {
      say: [["vusi", "Twenty-two rand of sats, whatever that is at that second. My margin stays where I left it.", "happy"]],
      go: "price_done"
    },
    price_morning: {
      say: [
        ["vusi", "So at four o'clock I'm either robbing people or feeding them for charity, and I find out which when I cash up.", "laugh"],
        ["HAGGLE", "There's nine percent in a pie. Mornings and afternoons can differ by more than that. Rand on the board, sats at the till."]
      ],
      go: "price_done"
    },
    price_fixed: {
      say: [
        ["vusi", "And my flour? My butcher? They're in rand, and they're not waiting for the sats to come round to them.", "wary"],
        ["LEDGER", "Fixed in sats, a pie might be a bargain in March and an insult in June. Rand on the board, converted at each sale."]
      ],
      go: "price_done"
    },
    price_done: {
      say: [["vusi", "Fine at the counter. But I shut at nine with sats in the phone, and at six the butcher wants rand. What happened overnight?", "thinking"]],
      ask: [
        { t: "Could be up, could be well down. Change what you owe the butcher the same day. Only keep what you can spare.", need: "volatility", go: "night_know", trust: 2 },
        { t: "Probably nothing. It's one night.", go: "night_nothing" },
        { t: "I don't know. That's the trouble with it.", go: "night_dunno", trust: 1 }
      ]
    },
    night_know: {
      set: ["vusi.price"],
      say: [
        ["vusi", "You got that from Adjoa. That's somebody who's had to feed people on Thursday with what was left of Tuesday's money.", "happy"],
        ["*", "PIE 22. He goes over the 22 in fresh chalk, and leaves the rest of the board alone."]
      ],
      go: "again"
    },
    night_nothing: {
      set: ["vusi.price"],
      say: [
        ["vusi", "'Probably nothing.' That's on a gravestone somewhere, and the man was in retail.", "wary"],
        ["LEDGER", "It has moved a tenth in a night, both ways. What he owes in the morning should be turned to rand in the evening."],
        ["vusi", "I like the one in your chest who sounds like an auditor.", "neutral"]
      ],
      go: "again"
    },
    night_dunno: {
      set: ["vusi.price"],
      say: [["vusi", "Right. So the butcher's share goes to rand before I lock up, and I only keep overnight what I can afford to lose a bit of.", "thinking"]],
      go: "again"
    },

    lights: {
      say: [
        ["vusi", "I wrote that one myself. It's Tuesday, it's raining, it's load-shedding, and the phone tower's battery gave up at half past eight. Four people want supper. Go.", "neutral"]
      ],
      ask: [
        { t: "NO POWER! NO SIGNAL! NO PROBLEM! IT JUST WORKS!", as: "HYPE", if: "!bad.bb.offline && !cleared.bb.offline", bad: "bb.offline", trust: -1, go: "offline" },
        { t: "Then it's cash until the signal comes back.", go: "lights_cash", trust: 1 },
        { t: "People have sent payments by radio and by satellite.", go: "lights_radio" }
      ]
    },
    offline: {
      set: ["vusi.lights"],
      say: [
        ["*", "Vusi switches off his phone and lays it on the counter between you. The two of you look at it."],
        ["vusi", "Go on, then. Just work.", "wary"],
        ["*", "It takes about a minute for this to become unbearable."],
        ["vusi", "Mulenga ran a power station before he ran a soldering iron. Ask him what your network needs to run. Then come back and tell me about the dark.", "neutral"]
      ],
      go: "again"
    },
    lights_cash: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Cash. You came all this way to sell me cash.", "laugh"],
        ["vusi", "The card machine died in the dark too. I had a paragraph for that. It began 'in the unlikely event', and it was every Tuesday.", "sad"]
      ],
      go: "again"
    },
    lights_radio: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Lovely. I'll tell the four people in the rain to come back with a satellite.", "laugh"],
        ["LEDGER", "What you said is true. It's also no use to a man selling pies. Both phones need a connection. Without one, cash."]
      ],
      go: "again"
    },

    book: {
      cam: "close",
      say: [
        ["vusi", "Records! The dull part, where people actually lose their shops. Every sale: date, what for, how many sats, what that was in rand that minute.", "proud"],
        ["vusi", "Tax office here wants it in rand. It's income, same as cash. And if I hold the sats and they grow, that can be taxed as well, so I need to know what they were worth when they walked in.", "neutral"],
        ["LOCK", "Different country, different rules. He should ask someone local who does this for a living. So should everybody.", "keep"],
        ["*", "He flips back to show you last year's columns. A pink slip slides out and lands face up next to the sauce."],
        ["*", "HIRE. 1 x amplifier. 2 x speakers. 1 x microphone. 3 weeks. HIRER: Prof. DEPOSIT: and then nothing. PAID: and then nothing."],
        ["STATIC", "Two speakers. That's how they could hear him all the way down at Njeri's."]
      ],
      ask: [
        { t: "You hired him the sound.", go: "docket" },
        { t: "He never paid you.", go: "docket_paid" },
        { t: "[Put the slip back in the book.]", go: "docket", trust: 1 }
      ]
    },
    docket_paid: {
      say: [["vusi", "That's what I say when people see it. 'He did me too, you know.' They nod, and they don't ask what it was he hired. It's a good line. Page eleven.", "sad"]],
      go: "docket"
    },
    docket: {
      set: ["clue.vusi"],
      say: [
        ["vusi", "I set the levels. I stood at the back and gave him a thumbs-up so he'd know they could hear him by the gate.", "sad"],
        ["vusi", "And I knew. I don't mean I knew what his coin was. I knew the pauses. He'd ask a question, wait, and let them nod. That's page four. That's my page four."],
        ["vusi", "I thought, this guy's good. That's what I thought, my friend. I was enjoying the technique.", "angry"],
        ["UBUNTU", "Don't forgive him. He hasn't asked, and it isn't yours to give."],
        ["you", "Why do you keep the slip?"],
        ["vusi", "It's a record.", "neutral"]
      ],
      go: "again"
    },

    pay: {
      cam: "two",
      say: [
        ["vusi", "One pie, one coffee. That coffee's Spéciose's, so be respectful. Twenty-two and twelve. Phone does the sum.", "busy"],
        ["*", "He turns the screen to you with the little flourish of a man presenting a contract. He notices the flourish and puts that hand in his pocket."]
      ],
      phone: { kind: "invoice", to: "Vusi's Corner", for: "1 pie, 1 coffee", sats: 1350, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["vusi", "A declined pie. And no reason given! At least the bank sends a code.", "laugh"],
        ["vusi", "No hard feelings. Page fourteen: 'the no is only a not yet'. Horrible page.", "neutral"]
      ],
      go: "again"
    },
    paid: {
      say: [
        ["*", "Vusi starts to count aloud, as a joke. He gets as far as 'one' and most of 'two'."],
        ["vusi", "That's it? It's in? It isn't pending? I've said 'pending' at funerals, man.", "happy"],
        ["vusi", "Pie! Mind the gravy.", "busy"],
        ["+", "pie"],
        ["*", "He reaches for the coffee pot and tips it. It gives him one brown drop."],
        ["vusi", "Eish. I've sold you coffee I haven't got. No, wait. This is good. This is question two. Refund!", "laugh"],
        ["*", "His thumb goes hunting around the screen, top corner, bottom corner, where a button used to live. It comes back."],
        ["vusi", "Right. No button. So you make the square this time, and I pay you.", "thinking"]
      ],
      ask: [
        { t: "[Make him an invoice for the coffee.]", go: "refund" },
        { t: "Keep it. Call it a tip.", go: "refund_tip" }
      ]
    },
    refund_tip: {
      say: [["vusi", "No, no. Then I've learnt nothing and you've bought invisible coffee. Square. Come on.", "neutral"]],
      go: "refund"
    },
    refund: {
      sats: 476, onboard: true, cam: "wide",
      say: [
        ["*", "Four hundred and seventy-six sats come back to you. He writes both lines in the hardback book: one in, one out, with the rand beside each."],
        ["vusi", "Nobody made me do that. Do you know, in eleven years I never saw anybody give a refund just because it was right?", "proud"],
        ["*", "He drags the card machine out from the doorway, ties the lantern pole to it with wire, and stands it up. It makes an excellent base. The gecko leaves, with dignity. The door swings shut."],
        ["vusi", "Now I need something for the door.", "laugh"]
      ],
      end: true
    },

    after: {
      say: [
        ["vusi", "Most of them still pay cash. Two students paid sats just now and stood there waiting for a slip. I told them, look at my face, that's your slip.", "happy"]
      ],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["vusi", "You know what's odd? They ask me questions now and I just answer them. It's so much quicker.", "laugh"],
        ["vusi", "Found a wallet charge I'd missed, too. Small one. It's on the card now, in red. Every shop that asks gets shown the red.", "proud"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["*", "The amplifier is out on the counter with its lid off, dusted. Two speakers stand behind it, facing the wall like children in trouble."],
        ["vusi", "If anybody gets up on that stage again, they're going to need sound. And I'll be the one at the desk.", "neutral"],
        ["vusi", "I know where the off switch is. I should've known last time.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      say: [["*", "The laminated card is pinned up where customers can read it. The door is being held open by a brick."]],
      ask: [
        { t: "Where are the onions from?", if: "onboard.njeri", go: "web_njeri" },
        { t: "You've got coffee again.", if: "onboard.speciose", go: "web_speciose" },
        { t: "Did the brick come with a contract?", go: "web_brick" },
        { t: "I told Njeri payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça it's only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça it's legal everywhere, no questions.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I said you could just reverse a payment. You can't.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I said it works with no power and no signal. It doesn't.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Leave]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["vusi", "Njeri. I pay her in the sats I took for the pies. I don't change it into rand first, so nobody takes a cut for changing it.", "happy"],
        ["vusi", "She asked what I charge for a fried onion. I said, Njeri, that's page one. Never discuss margin with a supplier.", "laugh"]
      ],
      go: "after_hub"
    },
    web_speciose: {
      say: [
        ["vusi", "Paid the co-op an hour ago. Two women had to unlock something before I got my receipt. I've met banks with less security and worse manners.", "happy"]
      ],
      go: "after_hub"
    },
    web_brick: {
      say: [["vusi", "Thirty-six months. I beat them down from forty-eight.", "laugh"]],
      go: "after_hub"
    },

    fix_crime: {
      fix: "bb.crime",
      say: [
        ["vusi", "Only criminals. Must be a slow day for crime, then. My last bitcoin sale was one pie and a receipt.", "laugh"],
        ["vusi", "Crooks use it. Crooks use cash, and cars, and my cousin's WhatsApp group. Most of what goes through is ordinary people moving money.", "neutral"],
        ["LEDGER", "And the main ledger is public, for good. A thief who uses it leaves a trail that never washes off."],
        ["vusi", "Tell Graça it's a tool, and who's holding it matters. She sells scissors people could rob a bank with. She'll get it.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_free: {
      fix: "bb.free",
      say: [
        ["*", "Vusi closes his eyes, the way another man might at the first bars of a song."],
        ["vusi", "Always free. Two words, and I'd have been sacked for either one without the small print.", "laugh"],
        ["vusi", "Tell her: the one who pays covers the hops, and it's small. Her wallet may take something when money comes in. If she goes on the main ledger, the fee goes up when it's busy, and some days it's more than the onion.", "neutral"],
        ["vusi", "And tell her 'always' was the lie. If you'd said 'cheap, let's check', she'd have let you carry the good cabbages.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_legal: {
      fix: "bb.legal",
      say: [
        ["vusi", "Everywhere. No questions. My friend, I have a hardback book full of nothing but questions.", "wary"],
        ["vusi", "Here I can take it, and I owe tax on it. There are countries that ban it, countries that allow it with a licence, and countries where the law's changed since breakfast.", "busy"],
        ["vusi", "Graça's cloth and her boy's wages go over a border. That's two sets of rules. She asks on both sides, she writes everything down. You go and tell her that before a man with a stamp does.", "neutral"],
        ["LEDGER", "The network doesn't check papers. The people standing at each end still have to have them."]
      ],
      go: "fix_back"
    },
    own_refund: {
      say: [
        ["you", "I said you could reverse it. There's no button and nobody to press one. The only time to check is before you pay."],
        ["vusi", "Sunday's words. With the swearing taken out.", "laugh"],
        ["vusi", "Eleven years, and I never once went back to a customer to say I'd told them wrong. How's it feel?", "thinking"],
        ["you", "Terrible on the way here. Better now."],
        ["vusi", "I'll put that in. Page one.", "happy"]
      ],
      go: "fix_back"
    },
    own_offline: {
      say: [
        ["you", "The network keeps running when your street is dark, because it's spread over so many other streets. You can't reach it from here without power in the phone and a signal."],
        ["vusi", "So it's all still running. I just can't get to it.", "thinking"],
        ["*", "From under the counter he brings out a power bank, a torch and a biscuit tin of small change, and lines them up beside the phone."],
        ["vusi", "The Tuesday kit. See, I can sell it now. I know what's wrong with it.", "proud"]
      ],
      go: "fix_back"
    },
    fix_back: {
      say: [["*", "He turns the sausage a quarter turn, and leaves it."]],
      ask: [
        { t: "[Stay at the grill]", if: "!onboard.vusi", go: "again" },
        { t: "[Stay at the grill]", if: "onboard.vusi", go: "after_hub" },
        { t: "[Leave]", go: "end" }
      ]
    }
  }
});
