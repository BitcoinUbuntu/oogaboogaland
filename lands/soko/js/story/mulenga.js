// Mulenga, phone and radio repair, Zambia. He worked at a power station where a steel box of computers mined bitcoin, and nobody
// would tell him what the computers did. He heard that the Professor's robot was a tape player, said so once, quietly, and stopped.
SK.story.add("mulenga", {
  start: [
    { if: "onboard.mulenga && count.onboard >= 7 && !seen.mulenga.after_full", go: "after_full" },
    { if: "onboard.mulenga && count.onboard >= 4 && seen.mulenga.after && !seen.mulenga.after_mid", go: "after_mid" },
    { if: "onboard.mulenga && seen.mulenga.after", go: "after_again" },
    { if: "onboard.mulenga", go: "after" },
    { if: "met.mulenga", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["mulenga", "Good morning. Don't lean on the bench. This radio is my patient, and I must put its parts back in the order that they came out.", "busy"],
        ["mulenga", "I am Mulenga. Your left wheel clicks. I heard the click from the road. One washer, a small steel ring, would cure it.", "neutral"],
        ["HAGGLE", "Mulenga's sign says WE FIX: SCREENS, BATTERIES, RADIOS, HONEST OPINIONS. Nobody pays him for an honest opinion."],
        ["mulenga", "First, tell me what you do. I understand a thing when I can draw it.", "thinking"]
      ],
      ask: [
        { t: "I help people to use bitcoin.", go: "draw" },
        { t: "I am not sure what I do. Ziada has only just mended me.", trust: 1, go: "honest" },
        { t: "I am the future of money!", as: "HYPE", trust: -1, go: "future" }
      ]
    },
    draw: {
      say: [["mulenga", "I can draw a radio. I can draw a person. I can't draw \"bitcoin\". The Professor shouted that word from the stage, and he would not let me look inside his robot.", "wary"]],
      go: "seam"
    },
    honest: {
      say: [["mulenga", "Good. Most people who bring a radio to this bench begin by telling me that nothing is wrong with it.", "thinking"]],
      go: "seam"
    },
    future: {
      say: [
        ["*", "Mulenga holds out a pencil to you. He goes on holding out the pencil."],
        ["you", "I can't draw the future of money."],
        ["mulenga", "No. Nobody can.", "neutral"]
      ],
      go: "seam"
    },
    seam: {
      set: ["met.mulenga"],
      say: [
        ["mulenga", "Ziada mended you. I can tell by your screws. She turns every screw until the line on its head points the same way as all the others. Nobody will ever look at your screws, and she can't stop herself.", "happy"],
        ["mulenga", "People here are afraid of your face. On a machine, the face is only a lid. I mend what is under the lid.", "neutral"]
      ],
      go: "crypto"
    },
    again: {
      say: [["mulenga", "Good morning, PoWBoT. Don't lean on the bench.", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: where is the switch? -------------------------------------------------------------------
    crypto: {
      say: [
        ["*", "Mulenga pulls a small drawer half out of his bench. The drawer has a label: CRYPTO."],
        ["mulenga", "Things that fail in the same way go into the same drawer. The Professor shouted \"bitcoin\", and he sold Golden Block. So Golden Block and bitcoin are both in this drawer.", "neutral"],
        ["mulenga", "Golden Block failed on a Sunday morning. Every person's money disappeared from the Professor's web page in the same minute. So somewhere there was one switch, and the Professor had his hand on that switch.", "thinking"],
        ["LEDGER", "Bitcoin has no single switch. Thousands of computers, owned by strangers in many countries, each keep a copy of bitcoin's record."]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["mulenga", "Where is the switch for bitcoin?", "wary"]],
      ask: [
        { t: "The switch for bitcoin is somewhere very safe. Good people look after it.", once: true, trust: -1, go: "crypto_no" },
        { t: "Bitcoin has no switch. Thousands of computers each keep a copy of the same record, and strangers own those computers.", trust: 1, go: "crypto_yes" },
        { t: "Bitcoin can never break! Nothing can ever switch it off!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "Bitcoin does have a switch, and somebody is hiding it. One night they will press it.", as: "FUD", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: {
      say: [["mulenga", "Then bitcoin has a switch, and somebody's hand is on it. Golden Block had the same fault.", "sad"]],
      go: "crypto_q"
    },
    crypto_hype: {
      say: [["mulenga", "Every machine on this bench was sold as a machine that could never break. I asked you where the switch is.", "wary"]],
      go: "crypto_q"
    },
    crypto_fud: {
      say: [
        ["mulenga", "Show me the hidden switch.", "neutral"],
        ["you", "I can't show you the switch. I am only afraid that there is one."],
        ["mulenga", "You may be afraid. A fear is not a measurement.", "thinking"]
      ],
      go: "crypto_q"
    },
    crypto_yes: {
      set: ["mulenga.crypto"],
      say: [
        ["mulenga", "So bitcoin runs on thousands of computers, and it has no switch. If that is true, bitcoin is in the wrong drawer. I shall want to look for myself.", "thinking"]
      ],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "You asked me where the switch for bitcoin is.", if: "!mulenga.crypto", go: "crypto_q" },
        { t: "What is the big wheel beside your stall?", if: "mulenga.crypto && !mulenga.plant", trust: 1, go: "plant" },
        { t: "Ask me again about the computers in the steel box.", if: "mulenga.plant && !mulenga.guessed", go: "mining_q" },
        { t: "Ask me again why bitcoin is built to use so much power.", if: "mulenga.guessed && !mulenga.mining", go: "why_q" },
        { t: "What else do you want to know about bitcoin?", if: "mulenga.mining && !mulenga.asked", go: "charge" },
        { t: "Ask me again who stops a miner who cheats.", if: "mulenga.asked && !mulenga.answer", go: "charge_q" },
        { t: "What do you keep in the drawer marked CRYPTO?", if: "mulenga.crypto && !clue.mulenga", minTrust: 3, go: "saturday" },
        { t: "Please mend the click in my left wheel. I will pay you in sats.", if: "mulenga.answer && clue.mulenga && !onboard.mulenga", minTrust: 4, go: "wheel" },
        { t: "[Show Mulenga your loose screw]", if: "!story.knows && !story.done", once: true, go: "screw" },
        { t: "Mulenga, I was the Professor's robot. Ziada found his tape player in my chest.", if: "story.knows && clue.mulenga && !told.mulenga", go: "told" },
        { t: "What was wrong with Graça's sewing machine?", if: "onboard.mulenga && onboard.graca", go: "motor" },
        { t: "I told Njeri that nobody can trace a bitcoin payment.", if: "bad.bb.anon && !fixed.bb.anon", go: "anon" },
        { t: "I told Vusi that bitcoin works with no power and no signal.", if: "bad.bb.offline && !fixed.bb.offline", go: "offline" },
        { t: "I told Spéciose to take a photograph of her twelve secret words.", if: "bad.bb.screenshot && !fixed.bb.screenshot", go: "screenshot" },
        { t: "I told Spéciose that the government will switch bitcoin off.", if: "bad.bb.ban && !fixed.bb.ban", go: "fix_ban" },
        { t: "I told you that a bitcoin company deals with cheats from its head office. That was wrong.", clear: "bb.company", trust: 2, go: "own_company" },
        { t: "I told you that mining bitcoin uses hardly any electricity. That was wrong.", clear: "bb.waste", trust: 2, go: "own_waste" },
        { t: "[Hold a small lamp over the radio for Mulenga]", if: "trust.mulenga < 4 && !onboard.mulenga", once: true, trust: 1, go: "lamp" },
        { t: "[Read Mulenga the coloured stripes on the small radio parts]", if: "trust.mulenga < 4 && !onboard.mulenga && seen.mulenga.lamp", trust: 1, go: "stripes" },
        { t: "[Leave Mulenga's bench]", go: "end" }
      ]
    },
    lamp: {
      say: [
        ["*", "You hold the lamp over the open radio. When your arm moves, Mulenga pushes your arm back into place with one finger."],
        ["mulenga", "You are steadier than the nail that I hang that lamp on.", "happy"]
      ],
      go: "hub"
    },
    stripes: {
      say: [
        ["you", "Brown stripe. Black stripe. Orange stripe."],
        ["mulenga", "Those stripes mean ten thousand ohms. Read me the next part.", "busy"],
        ["you", "Brown stripe. Black stripe. Orange stripe."],
        ["mulenga", "You have read me the same part twice."]
      ],
      go: "hub"
    },
    screw: {
      say: [
        ["mulenga", "This screw is not one of Ziada's. Its head has three sides, and no screwdriver on my bench fits it.", "thinking"],
        ["mulenga", "A factory puts such a screw in a lid that the owner must not open. Where is the lid?"],
        ["you", "Ziada says that the screw fits nowhere on me."],
        ["mulenga", "Then somebody has closed a hole in you. I should like to know what was behind that hole.", "neutral"]
      ],
      go: "hub"
    },
    told: {
      set: ["told.mulenga"], trust: 1, cam: "two",
      say: [
        ["mulenga", "A tape player, in your chest, behind a plate. So there was a tape, and I was right.", "thinking"],
        ["mulenga", "And there was a robot round the tape player, with its own thinking switched off. So I was also wrong. I called you a painted lid.", "sad"],
        ["mulenga", "At my station, one machine that reported its own fault was worth two machines that hid their faults. Come round to my side of the bench. Show me where the plate was.", "neutral"]
      ],
      go: "hub"
    },

    // ---- The power station: what did the computers do? ---------------------------------------------------------------
    plant: {
      set: ["mulenga.plant"],
      say: [
        ["mulenga", "That wheel came out of a turbine, the machine that a river turns to make electricity. I was the engineer at the power station. The wheel is not for sale.", "proud"],
        ["mulenga", "At night the villages slept, and they needed only a little of our power. But a river runs all night. Most of the water went past the turbine, and did no work.", "sad"],
        ["mulenga", "Then a man came with a steel box as big as a lorry, full of computers. He paid us for the power that nobody else wanted, and the villages paid less for their light.", "happy"],
        ["you", "The man was mining bitcoin."],
        ["mulenga", "So the man said. Power went into his steel box, and I read the meter. Hot air came out of the box, and a hum like a hive of bees.", "thinking"],
        ["mulenga", "I asked the man what his computers did with all that power. He said, \"Puzzles,\" and he looked at his shoes."]
      ],
      go: "mining_q"
    },
    mining_q: {
      say: [["mulenga", "What did those computers do with all that power?", "thinking"]],
      ask: [
        { t: "The computers were solving very hard sums.", once: true, go: "maths" },
        { t: "The computers were making new coins.", once: true, go: "coins" },
        { t: "The computers were guessing. Each computer tried a number, checked it, threw it away, and tried the next number.", trust: 1, go: "guesses" }
      ]
    },
    maths: {
      say: [
        ["mulenga", "Whose sums were they? Did anybody build a bridge with the answers?", "wary"],
        ["you", "No. Nobody uses the answers for anything else."]
      ],
      go: "mining_q"
    },
    coins: {
      say: [
        ["mulenga", "The power station paid me my wages on the thirtieth of every month. Was it my job to make wages?", "wary"],
        ["you", "No. The new coins are the computers' wages. The work is something else."]
      ],
      go: "mining_q"
    },
    guesses: {
      cam: "close", set: ["mulenga.guessed"],
      say: [
        ["*", "Mulenga hands you a bicycle lock. The lock has three rings of numbers, and it is shut."],
        ["mulenga", "This lock has a thousand possible numbers. Find the number that opens it.", "neutral"],
        ["you", "Zero zero zero. Zero zero one. Zero zero two."],
        ["*", "Mulenga lets you go on as far as zero six one. Two customers come, watch you, and go away again."],
        ["mulenga", "The number is four one seven."],
        ["*", "The lock falls open in your hands."],
        ["mulenga", "You tried sixty-two numbers, and none of them was right. Then I gave you the right number. How long did you need to check it?", "thinking"],
        ["you", "One look."],
        ["mulenga", "One look. So the man's computers were not solving a puzzle. They were trying every number on a lock.", "happy"],
        ["LEDGER", "All the mining computers in the world guess together. About every ten minutes, one computer finds a number that fits, and that computer adds a new page of payments to bitcoin's record."]
      ],
      go: "why"
    },
    why: {
      say: [
        ["mulenga", "But I still object. If I had used a river's power to guess numbers, the power station would have taken my job away.", "wary"],
        ["LEDGER", "Each page of the record is locked to the page before it. To change an old page, a cheat must do the guessing again for that page, and for every page after it."]
      ],
      go: "why_q"
    },
    why_q: {
      say: [["mulenga", "Why is bitcoin built to use so much power?", "thinking"]],
      ask: [
        { t: "The electricity is what gives bitcoin its value.", once: true, go: "smoke" },
        { t: "The guessing makes cheating expensive. To change the record, a cheat must guess faster than all the honest computers in the world together.", trust: 1, go: "energy" },
        { t: "Bitcoin does not use much power. Mining bitcoin uses hardly any electricity.", as: "HYPE", if: "!bad.bb.waste && !cleared.bb.waste", bad: "bb.waste", trust: -1, go: "waste" },
        { t: "The guessing means that a payment stays paid. To take a payment back, a cheat must guess faster than all the honest computers in the world together.", need: "final", trust: 2, go: "energy" }
      ]
    },
    smoke: {
      say: [
        ["mulenga", "I once left the spare generator running for nine hours with nothing connected to it. Would you like to buy the smoke?", "laugh"],
        ["you", "No. A thing is not worth more because it cost a lot to make."]
      ],
      go: "why_q"
    },
    energy: {
      learn: ["mining"], set: ["mulenga.mining"],
      say: [
        ["mulenga", "Then a cheat needs more power than all the honest miners together. He needs a very big river.", "proud"],
        ["mulenga", "Now tell me the cost. How much power does all the mining in the world use?", "wary"],
        ["you", "In a year, about as much electricity as a middle-sized country. Some of that electricity is spare, like the water at your station. Some of it comes from burning coal."],
        ["*", "Mulenga waits for you to add an excuse. You don't add one."],
        ["mulenga", "The water at my station was going to waste, so the mining there was a good use of the water. About the coal, I have not decided.", "thinking"]
      ],
      go: "hub"
    },
    waste: {
      say: [
        ["*", "Mulenga puts down his screwdriver, exactly in line with his other screwdrivers."],
        ["mulenga", "For two years I read that meter at six every evening, and at six every morning. Don't tell me what the meter said.", "angry"],
        ["mulenga", "Ziada will not mend a kettle without telling its owner how much power the kettle uses. Go and say \"hardly any\" to Ziada."]
      ],
      go: "hub"
    },

    // ---- His own question: who is in charge? --------------------------------------------------------------------------
    charge: {
      set: ["mulenga.asked"],
      say: [
        ["mulenga", "When my turbine ran hot at three in the morning, I telephoned my chief, Chanda. Chanda swore at me, and then he told me what to do.", "neutral"],
        ["mulenga", "Now suppose that I am a miner. Tonight I write in bitcoin's record that I am paid double.", "thinking"],
        ["LEDGER", "The computers that keep copies of the record are called nodes. Every node checks every new page against the same rules."]
      ],
      go: "charge_q"
    },
    charge_q: {
      say: [["mulenga", "Who is the chief of bitcoin? Who stops me?", "wary"]],
      ask: [
        { t: "The bitcoin company stops you. Its head office deals with cheats.", as: "HYPE", if: "!bad.bb.company && !cleared.bb.company", bad: "bb.company", trust: -1, go: "company" },
        { t: "Nobody telephones anybody. You write your false page, every node checks the page, and every node throws it away. You have still paid for the electricity.", trust: 1, go: "node" },
        { t: "The man who invented bitcoin stops you.", once: true, go: "inventor" },
        { t: "The rules stop you. The rules say how many new coins a miner may take, and every node can see that your page takes too many coins.", need: "scarcity", trust: 2, go: "node" }
      ]
    },
    inventor: {
      say: [
        ["mulenga", "Give me the inventor's telephone number.", "neutral"],
        ["you", "Nobody has his number. The inventor used a made-up name, and he stopped answering messages in 2011."],
        ["mulenga", "The company that built my turbine closed before I was born, and the turbine went on turning.", "thinking"]
      ],
      go: "charge_q"
    },
    company: {
      say: [
        ["mulenga", "On which street is the head office?", "wary"],
        ["mulenga", "The Professor told us that a great company owned Golden Block. Nobody ever saw the door of that company.", "angry"],
        ["mulenga", "Spéciose, at the coffee stall up the steps, keeps a money box that no person can open alone. Go and ask her where bitcoin's head office is."]
      ],
      go: "hub"
    },
    node: {
      learn: ["node"], set: ["mulenga.answer"],
      say: [
        ["mulenga", "So bitcoin is like Mzee Kito's board game under the baobab tree. That game has no referee. If a player puts an extra seed onto the board, nobody arrests him. Everybody who is watching counts the seeds, and the cheat must take his seed back.", "happy"],
        ["LEDGER", "I have explained nodes many times, at great length. Mulenga's game of seeds explains them better."],
        ["mulenga", "Could an old laptop be one of these nodes?", "thinking"],
        ["you", "Yes, if the laptop has room to store the whole record."],
        ["*", "Mulenga takes a broken laptop down from his shelf. Then he writes a new label for an empty drawer: BITCOIN."],
        ["mulenga", "The new drawer is empty. We shall see what goes into it.", "neutral"]
      ],
      go: "hub"
    },

    // ---- What he heard on the Professor's last Saturday ---------------------------------------------------------------
    saturday: {
      cam: "close",
      say: [
        ["*", "Mulenga opens the drawer marked CRYPTO. Inside are four dead batteries, and a cassette tape with dried mud on it."],
        ["mulenga", "On the Professor's last Saturday, I stood as near to the stage as you are to my lamp. The robot said, \"Trust the block.\" Its voice wobbled, as a song wobbles on an old tape.", "thinking"],
        ["mulenga", "A rubber belt was slipping inside a tape player. I have changed a thousand of those belts. So I said, \"That robot is a tape player with a painted lid.\" I said it once.", "neutral"],
        ["you", "Did anybody hear you?"],
        ["mulenga", "The man beside me heard. He said, \"Engineer, don't be jealous.\" The Professor was the first person in this market to call me Engineer. After his first Saturday, everybody did.", "sad"],
        ["mulenga", "So I came back to this bench, and I mended a clock."],
        ["UBUNTU", "Mulenga speaks quietly. With the Professor's music playing, the people around him could not have heard him."]
      ],
      ask: [
        { t: "Draw the inside of the Professor's robot for me.", trust: 1, go: "drawn" },
        { t: "You were right about the Professor's robot.", go: "right" },
        { t: "You should have shouted.", trust: -1, go: "shouted" }
      ]
    },
    drawn: {
      say: [
        ["*", "Mulenga turns over a receipt and draws a tape player, a rubber belt, two loudspeakers and four batteries. He writes a name beside each part."],
        ["mulenga", "And over all those parts, a lid with a face painted on it, so that the box seemed to be listening.", "happy"]
      ],
      go: "tin"
    },
    right: {
      say: [["mulenga", "I was right, and I said it too quietly. Being right quietly saved nobody's money.", "sad"]],
      go: "tin"
    },
    shouted: {
      say: [["mulenga", "Yes. I should have shouted. I tell myself so most nights.", "angry"]],
      go: "tin"
    },
    tin: {
      set: ["clue.mulenga"],
      say: [
        ["mulenga", "On the Sunday morning, after the Professor had gone, I found this cassette under the stage, beside the four dead batteries. The tape says \"Trust the block\" eleven times.", "neutral"],
        ["mulenga", "Between the words, you can hear an older recording underneath. The Professor recorded his robot's voice over a choir. The women's voices are good."],
        ["STATIC", "You look through your memory for a choir. You find only the tune that Ziada hums."],
        ["mulenga", "Now you. Say \"Trust the block\", and say it slowly.", "thinking"],
        ["you", "Trust. The. Block."],
        ["mulenga", "A tape can't slow down because I ask it to."],
        ["you", "So I am not a tape."],
        ["mulenga", "You are not a tape. I have measured nothing more. Somebody could have taken the tape player out of the Professor's robot, and put a better machine in.", "neutral"],
        ["mulenga", "I say nothing for certain about a machine that I have not opened. Ziada has opened you. Ask her what she found inside.", "thinking"],
        ["mulenga", "I have never shown this cassette to Sunday, the barber. He believed the Professor more than anybody did. What would I say to him? \"Good morning. This tape fooled you. It runs on four batteries.\"", "sad"]
      ],
      go: "hub"
    },

    // ---- The wheel, and a bill read aloud ------------------------------------------------------------------------------
    wheel: {
      cam: "two",
      say: [
        ["*", "Mulenga tips you onto your back on the bench before you have finished speaking."],
        ["mulenga", "The wheel needs one washer, and the washer costs three hundred sats. The work is free. I could not have listened to that click for one more day.", "busy"],
        ["mulenga", "Before you pay, read the bill aloud to me. Say who is paid, what for, and how much.", "neutral"],
        ["LOCK", "Mulenga Repairs. One washer, left wheel. Three hundred sats. Check that the bill says the same."]
      ],
      go: "bill"
    },
    bill: {
      phone: { kind: "invoice", to: "Mulenga Repairs", for: "1 washer, left wheel", sats: 300, ok: true, paid: "receipt", refused: "unpaid" }
    },
    unpaid: {
      say: [["mulenga", "Then the click stays in your wheel. I shall hear you when you come back.", "laugh"]],
      end: true
    },
    receipt: {
      onboard: true, cam: "wide",
      say: [
        ["mulenga", "The sats have come. When you paid, your phone received a secret number that only my phone had. So your phone can prove that you paid this bill.", "thinking"],
        ["mulenga", "Show me the secret number. Yes. I shall check it again. Yes. Now the washer. Turn your left wheel for me.", "busy"],
        ["+", "washer"],
        ["you", "My left wheel makes no sound."],
        ["STATIC", "All morning you had thought that the click was your heart."],
        ["mulenga", "Your paid bill goes into the drawer marked BITCOIN. It is the first thing in that drawer.", "proud"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["mulenga", "One of my broken laptops is a node now. It sits in a biscuit tin, with a fan. For nine days it checked every page of bitcoin's record, and it asked me for nothing except electricity.", "proud"]
      ],
      go: "hub"
    },
    after_again: {
      say: [["mulenga", "Good morning, PoWBoT. Your left wheel is still quiet. I listened.", "happy"]],
      go: "hub"
    },
    after_mid: {
      say: [
        ["mulenga", "Chisomo comes to look at my node every morning, the way a boy goes to look at a hen.", "happy"],
        ["mulenga", "Today one page of the record came after ninety seconds, and the next page took forty minutes. I told Chisomo that a page comes every ten minutes on average. Chisomo said that the bus also comes every ten minutes on average.", "laugh"]
      ],
      go: "hub"
    },
    after_full: {
      say: [
        ["*", "A tape player lies open on Mulenga's bench. The tape player has a new rubber belt in it."],
        ["mulenga", "I have mended this tape player, and I have played the Professor's cassette on it at half speed. At half speed, the voice on the cassette is not a robot's voice.", "thinking"],
        ["mulenga", "I have also found my big loudspeaker. This time I shall not be quiet.", "proud"]
      ],
      go: "hub"
    },
    motor: {
      say: [
        ["mulenga", "The belt on Graça's sewing machine was slipping. I sent her a bill with five lines. She corrected my spelling, and she gave me seven marks out of ten. Then she paid. I have pinned that bill to my wall.", "laugh"]
      ],
      go: "hub"
    },

    // ---- Putting other wrong claims right, and owning up ---------------------------------------------------------------
    anon: {
      fix: "bb.anon",
      say: [
        ["mulenga", "Every node checks every page of bitcoin's record. A node can't check a page that it can't read. So the record is open, and anybody may read it.", "wary"],
        ["you", "The record shows numbers called addresses, and no names."],
        ["mulenga", "And if I learn that one of those addresses is Njeri's?"],
        ["you", "Then you can follow her money from that address. Her small, fast payments are harder to follow. But the company that made her wallet may see every one of those payments."],
        ["mulenga", "Then tell Njeri that a bitcoin payment is hard to trace. \"Nobody can trace it\" is what a salesman says.", "neutral"]
      ],
      go: "hub"
    },
    offline: {
      fix: "bb.offline",
      say: [
        ["mulenga", "I worked at a power station. Tell me which part of bitcoin needs no power.", "wary"],
        ["you", "No part. The computers that keep the record need power. My phone needs power, and a signal as well."],
        ["mulenga", "Good. Now the true answer for Vusi. When his street is dark, bitcoin's record is still safe, because thousands of computers in other places still have power. But his phone can't reach those computers without a battery and a signal.", "thinking"],
        ["mulenga", "When the phone mast behind the school fell over, this market ran on cash and exercise books until Tuesday. Tell Vusi to keep some cash in a drawer."]
      ],
      go: "hub"
    },
    screenshot: {
      fix: "bb.screenshot",
      say: [
        ["*", "Mulenga points at a tray of eleven phones. Each phone has its owner's name on a strip of tape."],
        ["mulenga", "People give me a phone with a broken screen, and their whole life is inside that phone. I have seen passports, and babies. Once I saw the secret number of a bank card, written in icing on a birthday cake.", "wary"],
        ["mulenga", "I do not look at people's photographs. But not every man who mends phones is like me. And a phone copies its photographs to computers that Spéciose has never seen."],
        ["LOCK", "Anybody who reads the twelve words can take all the money, from anywhere in the world.", "keep"],
        ["mulenga", "Tell Spéciose to write the twelve words on paper, with a pencil. If she has already taken the photograph, she must make a new wallet with new words, and move the money into the new wallet."]
      ],
      go: "hub"
    },
    fix_ban: {
      fix: "bb.ban",
      say: [
        ["mulenga", "Which wire does the government cut?", "thinking"],
        ["*", "Mulenga draws forty small boxes on the back of a receipt, and joins each box to several others with lines. He gives you the pencil. You cross out six boxes. Every other box is still joined to the rest."],
        ["mulenga", "A government can make bitcoin hard to use. It can forbid shops to take bitcoin, and it can close the places that change bitcoin into notes. Some governments have done so. Spéciose should learn the rules of her own country.", "neutral"],
        ["mulenga", "But no government can switch all of bitcoin off, because bitcoin has no one switch. \"The government can make it difficult\" is true. \"The government will switch it off\" is only a noise."]
      ],
      go: "hub"
    },
    own_company: {
      say: [
        ["you", "Spéciose corrected me. Bitcoin has no company and no head office. It has rules, and everybody who runs a node keeps the same rules."],
        ["mulenga", "I know. I was waiting to see if you would find out.", "neutral"],
        ["mulenga", "The Professor never came back to correct one word. That is one difference between you and his robot, and I did not have to open you to see it.", "happy"]
      ],
      go: "hub"
    },
    own_waste: {
      say: [
        ["you", "Ziada corrected me. Mining bitcoin uses a great deal of electricity, as much as some whole countries use."],
        ["mulenga", "Did it hurt, to walk back here and say so?"],
        ["you", "Yes. I practised the words on the way, and practising did not help."],
        ["mulenga", "At my station I wrote every fault in the log book. Then I visited other stations, and their log books had no faults in them. I stood well away from their turbines.", "laugh"]
      ],
      go: "hub"
    }
  }
});
