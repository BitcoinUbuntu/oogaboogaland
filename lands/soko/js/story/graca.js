// Graça, capulana cloth and tailoring. A fitting that turns into a sum, and a sum that turns out to be about a drawer.
// Teaches `border` and `permission`; puts right bb.lost; her Saturday is the white suit.
SK.story.add("graca", {
  start: [
    { if: "onboard.graca && count.onboard >= 7", go: "after_full" },
    { if: "onboard.graca && count.onboard >= 4", go: "after_mid" },
    { if: "onboard.graca", go: "after" },
    { if: "met.graca", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      say: [
        ["*", "She is pinning a hem on a dummy with no head. Five pins stand in the corner of her mouth. They do not move when she speaks."],
        ["graca", "Stand straight. Ah. That is straight. How unfortunate.", "busy"],
        ["graca", "Graça. Cloth is by the metre, opinions are free. You resemble someone I don't discuss. Arms."]
      ],
      ask: [
        { t: "They are up. What are we doing?", go: "measure" },
        { t: "Who do I resemble?", go: "resemble" },
        { t: "Have you heard of bitcoin?", go: "heard" }
      ]
    },
    resemble: { say: [["graca", "A bad debt. Arms."]], go: "measure" },
    heard: { say: [["graca", "At length, from a stage. Arms."]], go: "measure" },
    measure: {
      set: ["met.graca"],
      say: [
        ["*", "The tape is round you twice before you can object."],
        ["graca", "Chest, a hundred and four. Waist, a hundred and four. Hips, a hundred and four. I have dressed cupboards.", "busy"],
        ["graca", "Neck, none. Inside leg."],
        ["*", "She considers your wheels."],
        ["graca", "We shall leave that blank."],
        ["*", "It all goes into a fat notebook held shut with elastic. One of the earlier pages has been folded over and pinned."],
        ["STATIC", "There is somebody pinned in that book. She has not taken him out for a year."],
        ["graca", "You talk about money and you have no pockets. It makes people nervous. I'll cut you a satchel, and when I like you, I'll sell it to you."],
        ["you", "Thank you. I've been carrying everything in my arms."]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["graca", "I have eyes. He said 'bitcoin' forty times in one evening, and sold a thing called Golden Block. That is sewing a good label into a bad shirt.", "busy"],
        ["graca", "People here bought the label. Now they think it is all one shirt. Crypto, bitcoin, blocks. Why would they not?", "sad"]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["graca", "I can test cloth with a match. How do I test yours?", "thinking"]],
      ask: [
        { t: "Ask for one sat, sent to a wallet you chose yourself. His coin only ever showed up on his own web page.", trust: 1, go: "crypto_yes" },
        { t: "You can trust the label this time.", once: true, trust: -1, go: "crypto_no" },
        { t: "Feel that QUALITY! You can't fake this!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "You can't. It's only for criminals. If they see you with it, they'll come.", as: "FUD", if: "!bad.bb.crime && !cleared.bb.crime", bad: "bb.crime", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["graca", "I have a drawer of labels. I can make you French by lunchtime.", "wary"]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["graca", "I have now met two of you who said so. Arms down.", "wary"]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["graca", "I have hemmed trousers for a bishop and for a smuggler. The money was the same money.", "neutral"],
        ["graca", "Who are 'they'? When a person says 'they', I start counting my scissors.", "wary"]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["graca.crypto"],
      say: [
        ["*", "She takes a pin out of her mouth. It is, you gather, a compliment."],
        ["graca", "One sat. So I risk one thread, and not the whole cloth. That is how one tests cloth.", "neutral"],
        ["LOCK", "One sat. I like her.", "keep"]
      ],
      go: "again"
    },

    again: {
      say: [
        ["*", "The needle runs, and the coloured cloth walks away from it across the table."],
        ["graca", "Speak. It's the mouth that's full of pins. The ears are free.", "busy"]
      ],
      ask: [
        { t: "You think I am cut from his cloth.", if: "!graca.crypto", go: "crypto" },
        { t: "Who is that envelope from?", if: "graca.crypto && !graca.son", go: "son" },
        { t: "Nelito could send you sats.", if: "graca.son && !graca.road", go: "road" },
        { t: "You had a second question for me.", if: "graca.road && !graca.asked", go: "who" },
        { t: "You keep looking at that drawer.", if: "graca.asked && !graca.answer", go: "drawer" },
        { t: "Who is folded over in your notebook?", if: "!clue.graca", minTrust: 3, go: "suit" },
        { t: "I would like my satchel now, please.", if: "graca.answer && clue.graca && !onboard.graca", minTrust: 4, go: "satchel" },
        { t: "We are not a better bank. Nobody keeps it for you, and nobody owes it to you.", if: "fixed.bb.bank", go: "own_bank", trust: 2, clear: "bb.bank" },
        { t: "I said it was only for criminals. That was fear talking.", if: "fixed.bb.crime", go: "own_crime", trust: 2, clear: "bb.crime" },
        { t: "I said it was legal everywhere, no questions. It isn't, and there are.", if: "fixed.bb.legal", go: "own_legal", trust: 2, clear: "bb.legal" },
        { t: "I told Spéciose that if she loses her twelve words, support will help.", if: "bad.bb.lost && !fixed.bb.lost", go: "lost" },
        { t: "Anyone can copy a face. Would you know him by his shoulder?", if: "clue.graca", need: "signature", once: true, trust: 1, go: "shoulder" },
        { t: "How is the sewing machine?", if: "onboard.graca", go: "motor" },
        { t: "Are those coffee sacks?", if: "onboard.graca && onboard.speciose", go: "sacks" },
        { t: "[Pick up the pins she has dropped]", if: "trust.graca < 4 && !onboard.graca", once: true, trust: 1, go: "pins" },
        { t: "[Look for more pins]", if: "trust.graca < 4 && !onboard.graca && seen.graca.pins", trust: 1, go: "more_pins" },
        { t: "[Leave]", go: "end" }
      ]
    },
    pins: {
      say: [
        ["*", "You lower your chest to the floor. Forty pins jump on to you with a noise like rain on a tin roof."],
        ["graca", "Magnetic. At last, a quality.", "laugh"]
      ],
      go: "again"
    },
    more_pins: {
      say: [
        ["*", "You roll the length of the counter. Nine pins, a bobbin, somebody's earring."],
        ["graca", "That earring is from March. Continue.", "busy"]
      ],
      go: "again"
    },

    son: {
      say: [
        ["graca", "Nelito. My son. He fits kitchens in Johannesburg. Two hundred kitchens, and he eats his supper standing up.", "proud"],
        ["graca", "Every second Thursday the bus stops at the gate and Armando climbs down with my envelope. He drives with it inside his shirt, so the money arrives warm."],
        ["UBUNTU", "She flattened the envelope with her thumb before she said the word money."]
      ],
      ask: [
        { t: "Has one ever gone missing?", go: "missing", once: true, trust: 1 },
        { t: "What does it cost to send?", go: "costs" }
      ]
    },
    missing: {
      say: [
        ["graca", "Once. The bus was robbed on the road, and Armando told me the envelope was late.", "thinking"],
        ["graca", "For five months after that my envelopes were a little fatter than Nelito said they were. Armando has never mentioned it. Nor have I."]
      ],
      go: "costs"
    },
    costs: {
      set: ["graca.son"],
      say: [
        ["graca", "At the transfer counter, nine in every hundred. Then an exchange rate they hope you won't check. Then I lose a morning in the queue behind a man with an argument."],
        ["graca", "Armando takes ten in the hundred and asks after my knees."],
        ["HAGGLE", "Ten beats nine. A morning of her sewing is worth more than the difference. She worked that out years ago, probably mid-seam."]
      ],
      go: "again"
    },

    road: {
      say: [["graca", "Could he. Then be my son. You are standing in Johannesburg with a week's rand in your hand, and I'm here wanting bread.", "thinking"]],
      go: "road_q"
    },
    road_q: {
      say: [["graca", "From your hand to my bread. Leave out nobody who gets paid."]],
      ask: [
        { t: "He buys sats there. They reach your phone in seconds. Then someone here changes them for you. Both ends take a cut.", trust: 1, go: "ends" },
        { t: "Straight to your phone. No fees, no queue, no Armando.", go: "nofee" },
        { t: "Armando is robbing you.", once: true, trust: -1, go: "armando" },
        { t: "Think of us as a bank, only better! With wheels!", as: "HYPE", once: true, trust: -1, bad: "bb.bank", go: "bank" },
        { t: "Nobody carries money for nothing. I'll count the slices, and you tell me which one I missed.", need: "fees", trust: 2, go: "ends" }
      ]
    },
    nofee: {
      say: [
        ["graca", "And when I hold my telephone up to the baker, does he give me a loaf or a look?"],
        ["graca", "Somebody sold Nelito those sats. Somebody hands me meticais for them. They have children in school as well. Put the people back in."]
      ],
      go: "road_q"
    },
    armando: {
      say: [
        ["graca", "Armando charges for the road, the risk and the shirt.", "angry"],
        ["*", "A pin goes into the dummy, somewhat to the left of the hem."]
      ],
      go: "road_q"
    },
    bank: {
      say: [
        ["graca", "Then show me the counter. I like to know where to stand when I'm cross.", "wary"],
        ["HYPE", "Tell her it's a counter of the MIND."],
        ["LOCK", "A bank holds your money and owes it to you. You offered her something else and used the bank's name. The coffee treasurer up on the terrace would have your bolts for that.", "keep"]
      ],
      go: "road_q"
    },
    ends: {
      learn: ["border"], set: ["graca.road"],
      say: [
        ["*", "She chalks two crosses on an offcut and joins them with a line. Then she licks her thumb and rubs out the line."],
        ["graca", "So the road between us costs almost nothing. But there is still somebody at each end who wants paying.", "thinking"],
        ["LEDGER", "Yes. Sats cross a border as cheaply as they cross this table. Rand into sats, and sats into meticais, cost whatever the changers charge that day."],
        ["graca", "And if I never change them? If the woman with the tomatoes takes them as they are?"],
        ["you", "Then there's nobody to pay at your end."],
        ["graca", "And how many people here would take them? I mean today. Not one day."]
      ],
      ask: [
        { t: "None. You would be the first, and it would be inconvenient.", if: "count.onboard == 0", trust: 1, go: "who" },
        { t: "Count the lanterns. That many, and no more.", if: "count.onboard >= 1", trust: 1, go: "who" },
        { t: "Everybody! Any day now!", as: "HYPE", go: "soon" }
      ]
    },
    soon: {
      say: [["graca", "'Any day now' is what I say about trousers.", "wary"]],
      go: "who"
    },

    who: {
      say: [
        ["graca", "Second question. I went to open an account once, and the girl wanted proof of address. I gave her this stall. She told me a stall isn't an address."],
        ["*", "She has clearly been waiting some years to repeat this to somebody."]
      ],
      go: "who_q"
    },
    who_q: {
      say: [["graca", "Who decides whether I may have one of your wallets?", "wary"]],
      ask: [
        { t: "Nobody. You make a wallet and it can receive. There isn't a form.", trust: 1, go: "nobody" },
        { t: "The app checks your papers, and then you're approved.", go: "papers" },
        { t: "It's legal everywhere, no questions!", as: "HYPE", once: true, trust: -1, bad: "bb.legal", go: "legal" },
        { t: "Nobody, if the keys are yours. If a company keeps them for you, you're back in front of that girl.", need: "keys", trust: 2, go: "nobody" }
      ]
    },
    papers: {
      say: [
        ["graca", "Then I have walked a long way round to the same girl."],
        ["LEDGER", "Half right. Companies that change money or hold it for you usually do ask for papers. A wallet that keeps its key on her own phone has nobody in it to ask."]
      ],
      go: "who_q"
    },
    legal: {
      say: [
        ["graca", "My son has a permit with a date on it. When he comes home I iron it. Do not tell me borders ask no questions.", "angry"],
        ["LEDGER", "Some countries license it, some tax it, a few forbid it, and they change their minds. Vusi keeps records. He'd know what you should have said."],
        ["HYPE", "I said it with confidence. That's a KIND of law."]
      ],
      go: "who_q"
    },
    nobody: {
      learn: ["permission"], set: ["graca.asked"],
      say: [
        ["graca", "Nobody to ask.", "thinking"],
        ["*", "She takes one pin out of her mouth and looks at it."],
        ["graca", "So nobody to shout at. If I send it to a stranger I can't go down there with my umbrella."],
        ["you", "No. It comes back only if the stranger sends it back."],
        ["graca", "And there's a law on his side and another on mine, whatever your coin thinks of them."],
        ["you", "Yes. He should ask there and you should ask here, about changing it and about tax."],
        ["graca", "That's the first thing anybody has told me about this that sounded like a nuisance. I'm inclined to believe it.", "happy"],
        ["graca", "Your way is cheaper than the bus. My answer is still no.", "neutral"],
        ["*", "She looks at the drawer under the machine."]
      ],
      ask: [
        { t: "What is in the drawer?", go: "drawer" },
        { t: "But it's cheaper than the bus.", go: "sum" },
        { t: "All right. It's your money.", go: "respect" }
      ]
    },
    sum: {
      say: [["graca", "I know. I did it while you were talking. I can sew and subtract.", "sad"]],
      ask: [
        { t: "Then it isn't about the money. What is in the drawer?", go: "drawer" },
        { t: "[Let it be]", go: "again" }
      ]
    },
    respect: { say: [["graca", "It is. How restful, to hear a machine say so."]], go: "again" },
    drawer: {
      cam: "close",
      say: [
        ["*", "Envelopes. Nine years of them, each slit along the top with good scissors and ironed flat."],
        ["graca", "He writes on the outside. I said, Nelito, paper exists. He does it so I can't throw them away."],
        ["*", "You read the top one. 'Mãe, the landlord's dog had six puppies and he has named them after the days of the week. There is no Sunday.'"],
        ["graca", "When he rings me he is always fine. On the envelopes, sometimes, he isn't.", "sad"]
      ],
      go: "drawer_q"
    },
    drawer_q: {
      say: [["graca", "So the money goes through the air. What does Armando bring me on Thursday?"]],
      ask: [
        { t: "I don't have an answer for that.", trust: 1, go: "hers" },
        { t: "The letter. Without the cash.", trust: 1, go: "letter" },
        { t: "Nelito can type a note with the payment. There's a space for it.", go: "memo" }
      ]
    },
    memo: {
      say: [
        ["graca", "How long is the space?"],
        ["you", "About a sentence."],
        ["graca", "It took him four sides once to say he'd had a haircut."]
      ],
      go: "drawer_q"
    },
    hers: {
      say: [
        ["*", "She waits for you to add something. You don't. The machine ticks as it cools."],
        ["graca", "Good. The last man had answers the way a dog has fleas.", "thinking"],
        ["graca", "Armando could bring an envelope with no money in it. He needn't even keep it in his shirt."]
      ],
      go: "small"
    },
    letter: {
      say: [
        ["graca", "An envelope with no money in it.", "thinking"],
        ["you", "And a letter from Nelito."],
        ["*", "She takes the remaining pins out of her mouth, all of them, and puts them in a dish."]
      ],
      go: "small"
    },
    small: {
      set: ["graca.answer"],
      say: [
        ["graca", "He would have to fill a whole page. He couldn't hide behind two hundred rand and a dog.", "laugh"],
        ["graca", "We'll start with the price of a loaf. If it's worth less by the time I spend it, I've only lost a little bread money finding out."]
      ],
      go: "again"
    },

    suit: {
      cam: "close",
      say: [
        ["*", "She unpins the page and holds it so that you can't see it."],
        ["graca", "White linen, half lined. White is a cruel colour to sew. Every mistake is on the front page. Look as long as you like, there are none.", "proud"],
        ["you", "The Professor's suit."],
        ["graca", "Before he looked in the mirror, he turned back the cuff to see my stitching. In thirty years, two customers have done that.", "sad"],
        ["graca", "Then his cheque came home, and the bank charged me for its disappointment."]
      ],
      ask: [
        { t: "Why didn't you tell anyone?", go: "secret" },
        { t: "It sounds like a beautiful suit.", trust: 1, go: "beautiful" }
      ]
    },
    beautiful: {
      say: [
        ["graca", "It's the best thing I have ever made.", "proud"],
        ["graca", "And I can't put it in the window, because it's out somewhere, on him.", "angry"]
      ],
      go: "secret"
    },
    secret: {
      set: ["clue.graca"],
      say: [
        ["graca", "Sunday lost a shop. Was I to stand behind him and complain about a sleeve?"],
        ["*", "A white scrap the size of a stamp is stitched to the page, beside a column of figures."],
        ["graca", "The left shoulder sits a finger lower than the right. I built it up with canvas so nobody would know. And he wanted two inside pockets, each cut to hold a passport."],
        ["LOCK", "TWO?"],
        ["graca", "He can change his name and his hair. He'll still want that shoulder seen to.", "wary"],
        ["graca", "He ordered a gold sash for his machine as well. I went to measure it. He stood in the way and read me the figures off a card."],
        ["you", "Were they my figures?"],
        ["graca", "They were his figures. I believe a tape when I'm the one holding it."]
      ],
      go: "again"
    },
    shoulder: {
      say: [
        ["*", "You tell her about Ziada, and the key, and the signature nobody else can make."],
        ["graca", "A shoulder tells me where to look. Your signature tells me who I've found.", "thinking"],
        ["graca", "I'd bring both. And the umbrella."]
      ],
      go: "again"
    },

    satchel: {
      say: [
        ["*", "Blue cloth, yellow birds. The strap has been cut for somebody with no shoulders to speak of."],
        ["graca", "Eight hundred and fifty sats, we'll say. Nelito talked me through this wallet on the telephone. It took a whole Sunday and we are still speaking.", "busy"],
        ["*", "She holds out the screen. She is watching you, and threading a needle without looking at it."]
      ],
      go: "bill"
    },
    bill: { phone: { kind: "invoice", to: "Graça, cloth and tailoring", for: "Satchel, blue, with birds", sats: 8500, ok: false, odd: "She said 850. This asks for 8,500.", paid: "overpaid", refused: "noticed" } },
    overpaid: {
      sats: 7650,
      say: [
        ["graca", "You didn't read it.", "wary"],
        ["*", "She lets that hang for about the length of a seam."],
        ["graca", "I put a nought on the end to see what you'd do. The Professor signed my bill without a glance. People who mean to pay always argue."],
        ["graca", "I've sent you the difference. I did that because I'm honest. Nothing in this telephone could have made me."]
      ],
      go: "lantern"
    },
    noticed: {
      say: [
        ["you", "This says 8,500. You said 850."],
        ["graca", "I did, didn't I.", "laugh"],
        ["graca", "The Professor signed my bill without a glance, and I thought, what a gentleman. People who mean to pay always argue."]
      ],
      go: "bill_true"
    },
    bill_true: { phone: { kind: "invoice", to: "Graça, cloth and tailoring", for: "Satchel, blue, with birds", sats: 850, ok: true, paid: "lantern", refused: "unsold" } },
    unsold: { say: [["graca", "Two refusals. Now you're only enjoying yourself. It will be here when you want it.", "neutral"]], end: true },
    lantern: {
      onboard: true,
      say: [
        ["*", "The phone chimes. She looks at it, then over her glasses at the road south."],
        ["graca", "And nobody asked me for a form.", "thinking"],
        ["*", "She hangs the lantern, steps back, and moves it a finger to the left."],
        ["+", "satchel"],
        ["graca", "Wear the strap across. Across. Dear God, turn round, I'll do it.", "happy"],
        ["UBUNTU", "There is a sheet of paper on the sewing table, addressed to Johannesburg. So far it says 'Nelito, paper exists.'"]
      ],
      end: true
    },

    after: {
      say: [
        ["graca", "Nelito sent the price of a loaf. It arrived before I'd found my glasses. By Friday it had lost a crumb.", "happy"],
        ["graca", "I write down what it's worth every day. When I have a full page, I'll tell you what I think of it."]
      ],
      go: "again"
    },
    after_mid: {
      say: [
        ["graca", "Two full pages on Thursday. Armando carried them across the road on his palm, like a waiter.", "happy"],
        ["graca", "Nelito is wretched. The foreman is a brute and there's a girl who won't answer him. Two pages! I'm delighted."],
        ["*", "Armando still takes his fee. She pays him by the letter now."]
      ],
      go: "again"
    },
    after_full: {
      say: [
        ["graca", "I have been paid, been fed and bought thread today, and I didn't change one sat into anything. That's one fee gone. I've rubbed it off my drawing.", "proud"],
        ["*", "The notebook is open on the table. The folded page has been unfolded and pressed."],
        ["graca", "I find I would like to see that shoulder again."]
      ],
      go: "again"
    },
    motor: {
      say: [
        ["graca", "Mulenga put in new brushes and sent me a bill with five lines. The fourth line was 'cough, removal of'.", "laugh"],
        ["graca", "I corrected his spelling and paid all five."]
      ],
      go: "again"
    },
    sacks: {
      say: [
        ["graca", "Fifty, for Spéciose. It takes two of them to pay me. They stand side by side and confirm it, like a wedding."],
        ["graca", "Then I eat at Adjoa's on coffee money. I don't even drink coffee.", "happy"]
      ],
      go: "again"
    },

    lost: {
      fix: "bb.lost",
      say: [
        ["graca", "Support. Which floor are they on?", "wary"],
        ["graca", "When Nelito lost his telephone, the company gave him his number back, because the number was theirs to give. Whose are the twelve words?"],
        ["you", "Hers. Nobody else has ever seen them."],
        ["graca", "Then who is going to read them back to her?"],
        ["LEDGER", "If a company holds the coins, it may let her back in. If she holds them herself, the words are the only way in. Lose the phone and the words together, and the coins stay where they are for ever."],
        ["graca", "Whatever I can't stand to lose, I keep in two houses. Tell her that. Begin with 'I was wrong', it saves time."]
      ],
      go: "again"
    },
    own_crime: {
      say: [
        ["you", "Crooks use it, as they use cash. Mostly it's people paying for things. Vusi says to mention your scissors."],
        ["graca", "Does he. Vusi still owes me for a pair of trousers.", "neutral"],
        ["graca", "Good. I didn't care to be the criminal in the story. I haven't the shoes for it.", "laugh"]
      ],
      go: "again"
    },
    own_bank: {
      say: [
        ["graca", "So when it goes missing there is nobody to be cross with but me.", "thinking"],
        ["you", "Yes. I'm sorry I made it sound otherwise."],
        ["graca", "Well. At least I'm always in.", "laugh"]
      ],
      go: "again"
    },
    own_legal: {
      say: [
        ["you", "It depends on the country, and it changes. You should keep a record of what comes in and what it was worth that day."],
        ["graca", "I asked on my side. A young man gave me a form for requesting the form.", "laugh"],
        ["graca", "Nelito is asking on his. Thank you for coming back. The last thing that came back to me was a cheque."]
      ],
      go: "again"
    }
  }
});
