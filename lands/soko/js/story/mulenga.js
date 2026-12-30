// Mulenga, phone and radio repair. He has half a machine in his head (the power, the meter, the noise) and the player has
// the other half; they open one word at a time on his cloth. Teaches `mining` and `node`; puts right bb.anon,
// bb.offline and bb.screenshot; his Saturday is the cassette.
SK.story.add("mulenga", {
  start: [
    { if: "onboard.mulenga && count.onboard >= 7", go: "after_full" },
    { if: "onboard.mulenga && count.onboard >= 4", go: "after_mid" },
    { if: "onboard.mulenga", go: "after" },
    { if: "met.mulenga", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      say: [
        ["*", "A radio lies open on a white cloth with its insides set out in rows. The man above it is breathing through his nose, so as not to disturb them."],
        ["mulenga", "Don't lean. That's the order it came out in, and it's the only map I've got.", "busy"],
        ["mulenga", "Mulenga. Phones and radios. What do you do? Say it so that I could draw it."]
      ],
      ask: [
        { t: "I help people use bitcoin.", go: "draw" },
        { t: "I'm not certain. I was switched on this morning.", trust: 1, go: "honest" },
        { t: "I'm the FUTURE of MONEY!", as: "HYPE", trust: -1, go: "future" }
      ]
    },
    draw: { say: [["mulenga", "I can draw you. I can draw people. Bitcoin, I can't. There was a man shouting that word on a stage here once, and nobody would let me look inside his robot.", "wary"]], go: "seam" },
    honest: { say: [["mulenga", "Good. Most things arrive here claiming to work.", "thinking"]], go: "seam" },
    future: { say: [["*", "He offers you a pencil. He goes on offering it."], ["you", "I can't draw that."], ["mulenga", "No."]], go: "seam" },
    seam: {
      set: ["met.mulenga"],
      say: [
        ["*", "He looks along the join in your side."],
        ["mulenga", "Ziada's hands. She leaves every screw with its slot pointing the same way. Nobody will ever see it, and she can't help herself."],
        ["mulenga", "I know something about that face of yours. I don't tell it to people I've just met."],
        ["STATIC", "Your left wheel clicks when it turns. He heard it from the road. He is trying to be polite about it."]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["mulenga", "Same drawer. 'Crypto'. I put things together that fail the same way.", "neutral"],
        ["mulenga", "His stopped on a Sunday morning. Everybody's balance, all at once. So somewhere there was one switch, and he had his hand on it.", "thinking"]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["mulenga", "Where's yours? The switch.", "wary"]],
      ask: [
        { t: "Somewhere very safe. The people looking after it are excellent.", once: true, trust: -1, go: "crypto_no" },
        { t: "There isn't one. Thousands of computers keep the same record, and strangers own them. You'd have to stop them all.", trust: 1, go: "crypto_yes" },
        { t: "It's UNSTOPPABLE! Hit it! Go on, hit it!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "There's DEFINITELY one. Hidden. They'll press it tonight, while you sleep.", as: "FUD", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["mulenga", "So there's a switch.", "sad"],
        ["LEDGER", "There is no switch. Please go back and say so."]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["*", "He looks at you, then at your off switch, then at the clock. He's a patient man and it's early."]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["mulenga", "Show me.", "neutral"],
        ["you", "I can't. I'm only frightened of it."],
        ["mulenga", "That's allowed. It isn't evidence.", "thinking"]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["mulenga.crypto"],
      say: [
        ["*", "He takes a label off one small drawer. He writes a new label. It takes a long time, because he does it properly."],
        ["mulenga", "New drawer. It's empty. We'll see what goes in it.", "neutral"]
      ],
      go: "again"
    },

    again: {
      say: [
        ["*", "Solder smoke goes straight up, then changes its mind."],
        ["mulenga", "Go on. One word at a time.", "neutral"]
      ],
      ask: [
        { t: "You have me filed next to him.", if: "!mulenga.crypto", go: "crypto" },
        { t: "Where did you learn all this?", if: "mulenga.crypto && !mulenga.plant", trust: 1, go: "plant" },
        { t: "Let's open up the word 'mining'.", if: "mulenga.plant && !mulenga.mining", go: "mining" },
        { t: "Next word. 'In charge'.", if: "mulenga.mining && !mulenga.answer", go: "charge" },
        { t: "You know something about my face.", if: "!clue.mulenga", minTrust: 3, go: "saturday" },
        { t: "About my left wheel.", if: "mulenga.answer && clue.mulenga && !onboard.mulenga", minTrust: 4, go: "wheel" },
        { t: "There is no Bitcoin HQ. I made one up because you frightened me.", if: "fixed.bb.company", go: "own_company", trust: 2, clear: "bb.company" },
        { t: "I said mining uses hardly any energy. It uses a country's worth.", if: "fixed.bb.waste", go: "own_waste", trust: 2, clear: "bb.waste" },
        { t: "I told Njeri nobody can ever trace it.", if: "bad.bb.anon && !fixed.bb.anon", go: "anon" },
        { t: "I told Spéciose the government will switch it all off tomorrow.", if: "bad.bb.ban && !fixed.bb.ban", go: "fix_ban" },
        { t: "I told Vusi it works with no power, no signal, nothing.", if: "bad.bb.offline && !fixed.bb.offline", go: "offline" },
        { t: "I told Spéciose to take a photo of her twelve words.", if: "bad.bb.screenshot && !fixed.bb.screenshot", go: "screenshot" },
        { t: "Who cut your hair?", if: "onboard.mulenga && onboard.sunday", go: "hair" },
        { t: "What did Graça's machine have?", if: "onboard.mulenga && onboard.graca", go: "motor" },
        { t: "[Hold the lamp for him]", if: "trust.mulenga < 4 && !onboard.mulenga", once: true, trust: 1, go: "lamp" },
        { t: "[Read him the stripes off the resistors]", if: "trust.mulenga < 4 && !onboard.mulenga && seen.mulenga.lamp", trust: 1, go: "stripes" },
        { t: "[Leave]", go: "end" }
      ]
    },
    lamp: {
      say: [
        ["*", "You hold the lamp. When your arm drifts he moves it back with one finger, the way you'd straighten a picture."],
        ["mulenga", "You're better than the nail I usually hang it on.", "happy"]
      ],
      go: "again"
    },
    stripes: {
      say: [
        ["you", "Brown. Black. Orange."],
        ["mulenga", "Ten thousand ohms.", "busy"],
        ["you", "Brown. Black. Orange."],
        ["mulenga", "That's the same one."]
      ],
      go: "again"
    },

    plant: {
      set: ["mulenga.plant"],
      say: [
        ["mulenga", "On a river. A small hydro station, one turbine, six hundred kilowatts when the rains were kind."],
        ["mulenga", "At night the villages used sixty. The river doesn't know it's night. The rest went over the spillway, and I stood on the walkway and listened to it go.", "sad"],
        ["HAGGLE", "No line to town, so nobody to sell to. Like watching fruit rot, only it roars."],
        ["mulenga", "Then a man arrived with a container full of machines and bought what the river was throwing away. We could afford grease. The villages' tariff came down, a little.", "happy"],
        ["you", "Mining."],
        ["mulenga", "So he told me. I know what went in, I read the meter. I know what came out: hot air, and a noise like bees. I asked what happened in the middle, and he said 'puzzles' and looked at his shoes."],
        ["mulenga", "Then our gearbox failed. Eleven weeks for one part. When it came I had a bench, and customers. I never did find out what happened in the middle.", "thinking"]
      ],
      go: "again"
    },

    mining: {
      say: [
        ["*", "He slides the radio aside, cloth and all, and spreads a second cloth. He has washed this one."],
        ["mulenga", "Four hundred kilowatts, dusk to dawn. All of it left as heat."]
      ],
      go: "mining_q"
    },
    mining_q: {
      say: [["mulenga", "So what was the work?", "thinking"]],
      ask: [
        { t: "Guessing. Try a number, see if it fits, throw it away, try the next.", trust: 1, go: "guesses" },
        { t: "Solving very hard maths problems.", go: "maths" },
        { t: "Making coins.", go: "coins" },
        { t: "It uses hardly any energy, honestly!", as: "HYPE", once: true, trust: -1, bad: "bb.waste", go: "waste" }
      ]
    },
    maths: {
      say: [
        ["mulenga", "Whose problems? Did anybody get a bridge out of it?"],
        ["LEDGER", "There is no clever problem. It's one sum, run again and again with a different number in it, until the answer comes out small enough. You can't be good at it. You can only be quick."]
      ],
      go: "mining_q"
    },
    coins: {
      say: [
        ["mulenga", "They paid me on the thirtieth. Was my job making wages?"],
        ["LEDGER", "He has you. New coins are the pay, along with the fees. The job is adding the next page of payments to the record."]
      ],
      go: "mining_q"
    },
    waste: {
      say: [
        ["*", "He sets the screwdriver down exactly parallel with the others."],
        ["mulenga", "I read that meter at six every evening and six every morning for two years. Tell me what it said. Hardly any?", "angry"],
        ["mulenga", "Ziada won't mend you a kettle without telling you what it eats. Go and say that sentence in front of her."]
      ],
      go: "mining_q"
    },
    guesses: {
      say: [
        ["*", "From a drawer he takes a bicycle lock. Three brass wheels, shut."],
        ["mulenga", "A thousand possible numbers. Find mine."],
        ["you", "Zero zero zero. Zero zero one. Zero zero two."],
        ["*", "He lets you get to 061. Two customers arrive, watch, and leave."],
        ["mulenga", "Four one seven."],
        ["*", "The lock drops open in your hand."],
        ["mulenga", "Finding it: your whole morning. Checking it?"],
        ["you", "One look."],
        ["mulenga", "One look.", "happy"],
        ["LEDGER", "Now make it hundreds of billions of trillions of guesses, shared across the world. About every ten minutes one fits, and a page of payments joins the record, stamped with the fingerprint of the page before."],
        ["STATIC", "Two years he listened to those bees. They were keeping a diary."]
      ],
      go: "why"
    },
    why: {
      say: [["mulenga", "I still object. If I burnt a river to make guesses I'd be dismissed. Why build it so expensive?", "wary"]],
      ask: [
        { t: "So that lying is expensive too. Change an old page and you must redo it, and every page since, faster than everyone else is adding new ones.", trust: 1, go: "energy" },
        { t: "The electricity is what gives the coin its value.", go: "smoke" },
        { t: "It stops people hacking your wallet.", go: "hack" },
        { t: "So that paid stays paid. To take one payment back, you'd have to outwork the whole world.", need: "final", trust: 2, go: "energy" }
      ]
    },
    smoke: {
      say: [
        ["mulenga", "I once left the standby generator running nine hours with nothing connected. Would you like to buy the smoke?", "laugh"],
        ["LEDGER", "Costing a lot doesn't make a thing worth a lot. Miners spend because people already want the coin. Try again: what does the spending buy?"]
      ],
      go: "why"
    },
    hack: {
      say: [
        ["mulenga", "How would guessing in my container protect a telephone in Lusaka?"],
        ["LEDGER", "It wouldn't. Her keys protect her coins. Mining protects the record: who paid whom, and in what order."]
      ],
      go: "why"
    },
    energy: {
      learn: ["mining"], set: ["mulenga.mining"],
      say: [
        ["mulenga", "Then a forger needs a bigger river than all the honest ones put together.", "proud"],
        ["LEDGER", "And he has to keep it running for as long as he wants to be believed."],
        ["mulenga", "Now the bill. The whole world's. No poetry."],
        ["you", "In a year, about what a medium-sized country uses. Some of it is spare water like yours. Some of it is coal."],
        ["*", "He waits for the rest of the sentence, the part with the excuse in it. You haven't got one."],
        ["mulenga", "My river was going to waste, so that was a good use of it. For everybody else's power, I haven't decided.", "thinking"]
      ],
      go: "again"
    },

    charge: {
      say: [["mulenga", "When my turbine ran hot at three in the morning, I rang Chanda. Chanda swore at me and then he fixed it. Every machine has a Chanda."]],
      go: "charge_q"
    },
    charge_q: {
      say: [["mulenga", "Who do I ring for this one?", "wary"]],
      ask: [
        { t: "Nobody. Thousands of people run the same rules on their own computers, and each one checks every page.", trust: 1, go: "cap" },
        { t: "The miners. They write the pages.", go: "miners" },
        { t: "The man who invented it.", go: "inventor" },
        { t: "Bitcoin HQ handles it!", as: "HYPE", once: true, trust: -1, bad: "bb.company", go: "company" }
      ]
    },
    miners: {
      say: [
        ["mulenga", "I wrote up the station log. It didn't make me the owner of the river."],
        ["LEDGER", "Miners propose pages. The computers that check them are called nodes. A page that breaks a rule gets dropped, however much power went into it."]
      ],
      go: "charge_q"
    },
    inventor: {
      say: [
        ["LEDGER", "Used a made-up name, stopped answering letters in 2011, left no forwarding address."],
        ["mulenga", "The firm that built my turbine closed before I was born. The turbine never asked after them. So who, today?"]
      ],
      go: "charge_q"
    },
    company: {
      say: [
        ["mulenga", "Which street?", "wary"],
        ["HYPE", "Say 'Blockchain Avenue'. Say it like you've parked there."],
        ["mulenga", "The last man had a headquarters. It was a painted board with a door painted on it.", "angry"],
        ["mulenga", "On the terrace there's a treasurer with a box that no single person can open. Ask her which of them is head office."]
      ],
      go: "charge_q"
    },
    cap: {
      say: [["mulenga", "Then twenty-one million. People say it the way they say amen. Suppose I'm a miner, and tonight I write myself double pay."]],
      go: "cap_q"
    },
    cap_q: {
      say: [["mulenga", "What stops my hand?", "thinking"]],
      ask: [
        { t: "Nothing. You write it, every node throws your page away, and you still owe for the electricity.", trust: 1, go: "node" },
        { t: "The code can't be changed.", go: "code" },
        { t: "The pay halves about every four years, so it all adds up to just under 21 million. Yours is wrong by simple addition, on everyone's screen.", need: "scarcity", trust: 2, go: "node" }
      ]
    },
    code: {
      say: [
        ["mulenga", "Anything can be changed. I have put a lorry's horn in a doorbell."],
        ["LEDGER", "He can change his own copy this afternoon. Then his copy disagrees with everyone else's, and he's alone in a room with an enormous balance."]
      ],
      go: "cap_q"
    },
    node: {
      learn: ["node"], set: ["mulenga.answer"],
      say: [
        ["mulenga", "Like the football by the gate. There's no referee. If a boy picks up the ball and runs, they don't arrest him, they get another ball.", "happy"],
        ["LEDGER", "I spent a great deal of memory on that, and his is better."],
        ["mulenga", "What would it take, to be one of these nodes?"],
        ["you", "A small computer, a connection, and a disk of about a terabyte. Less, if it checks everything and keeps only the newest pages."],
        ["*", "He looks at a shelf. On it are four bad laptops. You see him choose the third."]
      ],
      go: "again"
    },

    saturday: {
      cam: "close",
      say: [
        ["*", "He reaches down a tobacco tin and doesn't open it."],
        ["mulenga", "I stood as near that stage as you are to the kettle. The robot said its line, and under the words there was a wobble. A belt slipping on a pulley. I've changed a thousand of those belts."],
        ["mulenga", "A loudspeaker and a cassette deck under a painted lid. I said so."],
        ["you", "Who to?"],
        ["mulenga", "I said it aloud. The man next to me said, 'Engineer, don't be jealous.' So I came back here and mended a clock.", "sad"],
        ["UBUNTU", "Once. Quietly."]
      ],
      ask: [
        { t: "Pardon?", trust: 1, go: "pardon" },
        { t: "You were right.", go: "right" },
        { t: "You should have shouted.", trust: -1, go: "shouted" }
      ]
    },
    pardon: {
      say: [
        ["*", "It takes him a moment. Then he turns over a receipt and draws it for you: the deck, the belt, the two speakers, the batteries. He labels everything."],
        ["mulenga", "And here, the lid, which somebody had painted to look as if it was listening.", "happy"]
      ],
      go: "tin"
    },
    right: { say: [["mulenga", "I was right, and I said it too quietly for anyone to hear. That's not much to be proud of.", "sad"]], go: "tin" },
    shouted: { say: [["mulenga", "Yes. I tell myself that most nights.", "angry"]], go: "tin" },
    tin: {
      set: ["clue.mulenga"],
      say: [
        ["*", "In the tin is a cassette with dried mud in its teeth."],
        ["mulenga", "Under the stage on the Sunday morning, next to four dead batteries. It says 'Trust the block!' eleven times. In the gaps you can hear what he taped over. A choir. The altos are good."],
        ["STATIC", "You search yourself for a choir. You search twice."],
        ["you", "Then it wasn't me."],
        ["mulenga", "That was a cassette. You answer back, so either you're something else or somebody has improved it. I don't sign for a thing I haven't opened. Ask Ziada what's inside you.", "thinking"],
        ["mulenga", "Why have I not shown Sunday? What would I say? 'Good morning, here is what fooled you, it takes four batteries.'"]
      ],
      go: "again"
    },

    wheel: {
      say: [
        ["*", "You are on your back before you've finished the sentence."],
        ["mulenga", "Washer. Three hundred sats for the washer. The labour is free, because I couldn't have stood one more day of it.", "busy"],
        ["mulenga", "Read me the invoice before you pay. Who, what, how much. I want to hear the thing explain itself."]
      ],
      go: "bill"
    },
    bill: { phone: { kind: "invoice", to: "Mulenga Repairs", for: "1 washer, left wheel", sats: 300, ok: true, paid: "receipt", refused: "unpaid" } },
    unpaid: { say: [["mulenga", "Then take the washer and think about it. I know where you live, I can hear you.", "laugh"]], end: true },
    receipt: {
      onboard: true,
      say: [
        ["*", "A chime. He ignores it and asks for your phone instead."],
        ["mulenga", "There. When it paid, it brought back a secret number that only my side had. There's a sum that turns that number into the one on my invoice. No other number will do it.", "thinking"],
        ["*", "He does the sum. He does it again."],
        ["mulenga", "So you can prove you paid, and nobody has to take your word for it.", "proud"],
        ["*", "The lantern goes up on a hook that was already there. Beside the hook, in small square capitals, is written LANTERN."],
        ["*", "He holds the washer up to the light, blows on it, and gets down on the floor again."],
        ["+", "washer"],
        ["STATIC", "Your wheel has gone quiet. You had thought that was your heart."]
      ],
      end: true
    },

    after: {
      say: [
        ["mulenga", "Bad laptop number three is a node. It lives in a biscuit tin with a fan. Nine days it took, checking every page from the first one.", "proud"],
        ["mulenga", "There's a newspaper headline written into that first page. January 2009, about the banks. Somebody wanted us to know what day it was."]
      ],
      go: "again"
    },
    after_mid: {
      say: [
        ["mulenga", "Chisomo visits my node every morning, as you'd visit a hen."],
        ["mulenga", "Today one page came after ninety seconds and the next took forty minutes. I explained that it averages out at ten. I was told that so does the bus.", "laugh"]
      ],
      go: "again"
    },
    after_full: {
      say: [
        ["mulenga", "Seven lanterns on one line, and the cable is cool. I went round and felt it.", "happy"],
        ["*", "There is a cassette deck on the washed cloth, with a new belt in it."],
        ["mulenga", "I've found the big speaker as well. If the subject comes up again, I intend to be loud.", "proud"]
      ],
      go: "again"
    },
    hair: {
      say: [
        ["mulenga", "Sunday. Halfway through he switched off the clippers and said, 'Engineer, what did you see that day?'"],
        ["mulenga", "I told him all of it. An hour. Half my head was finished. People walked past and we didn't care.", "happy"],
        ["mulenga", "He charged me for the whole head, in sats. Quite right."]
      ],
      go: "again"
    },
    motor: {
      say: [
        ["mulenga", "Worn brushes. She paid the bill in four seconds and then sent it back with my spelling corrected.", "laugh"],
        ["mulenga", "I've pinned it up. It's the only bill here with a mark out of ten."]
      ],
      go: "again"
    },

    fix_ban: {
      fix: "bb.ban",
      say: [
        ["mulenga", "Which wire do they cut?", "thinking"],
        ["*", "He draws it. Forty small boxes, lines between them all. He hands you the pencil, and you cross out six. The lines go round."],
        ["mulenga", "A government can make it hard. It can ban shops from taking it, or shut the places that change it for cash. Some have. That's real, and she should know her own country's rules.", "neutral"],
        ["LEDGER", "The network itself carried on elsewhere each time. No single country holds the switch, because there isn't one."],
        ["mulenga", "So 'they could make it difficult' is true. 'Switched off tomorrow' is only noise.", "neutral"]
      ],
      go: "again"
    },
    anon: {
      fix: "bb.anon",
      say: [
        ["mulenga", "Every node checks every page. How would it check a page it couldn't read?", "wary"],
        ["LEDGER", "The record has addresses in it, no names. But match one address to one person, once, and you can follow that money in both directions. The page never fades."],
        ["you", "Njeri takes small Lightning payments."],
        ["LEDGER", "Those aren't written in the public record one by one. The computers passing them along see a little. If a company runs her wallet, the company sees plenty."],
        ["mulenga", "So tell her 'harder to see'. 'Never' is a salesman's word."]
      ],
      go: "again"
    },
    offline: {
      fix: "bb.offline",
      say: [
        ["*", "He takes a phone off the shelf, removes the battery, and hands you the rest."],
        ["mulenga", "Pay me."],
        ["you", "I can't."],
        ["mulenga", "Your coins are safe. They're in the record, on thousands of machines that do have power. But you can't tell those machines anything until you find a battery and a mast."],
        ["LEDGER", "There are ways round. People have sent payments by text message and by radio. One way or another, the message has to reach the network before it counts."],
        ["mulenga", "When the mast behind the school fell over, we ran this market on cash and exercise books until Tuesday. Tell Vusi to keep a drawer of both."]
      ],
      go: "again"
    },
    screenshot: {
      fix: "bb.screenshot",
      say: [
        ["*", "He points the soldering iron at a tray. Eleven phones, each with a name on masking tape."],
        ["mulenga", "People hand me a cracked screen with their whole life behind it. Passports. Babies. Once, a bank PIN, iced on a cake.", "wary"],
        ["mulenga", "I don't look. Do you want to stake the co-op on every man with a screwdriver being me? And a photograph copies itself to computers she has never heard of."],
        ["LOCK", "Whoever reads those words can spend the coins, from anywhere. No broken window. I'd like to lie down.", "keep"],
        ["mulenga", "Pencil and paper. If she has already taken the photo, new wallet, new words, and move the coins across."]
      ],
      go: "again"
    },
    own_company: {
      say: [
        ["mulenga", "I know. I was waiting to see whether you'd find out.", "neutral"],
        ["mulenga", "The last man never came back to correct a single thing. That's a difference between you, and I didn't need to open you up to see it.", "happy"]
      ],
      go: "again"
    },
    own_waste: {
      say: [
        ["mulenga", "Did it hurt, walking back here to say that?"],
        ["you", "Yes. I rehearsed it and that didn't help."],
        ["mulenga", "In my station log I wrote down every fault. Then I'd visit other stations and see logs with no faults in them, and I'd stand well back from the turbine.", "laugh"]
      ],
      go: "again"
    }
  }
});
