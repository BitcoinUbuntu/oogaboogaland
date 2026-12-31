// Graça, cloth and tailoring, Mozambique. She measures everybody, and she believes a number only when she has taken it herself.
// Her son's wages come across the border in a bus driver's shirt. She made the Professor's black suit, and was never paid for it.
// Her first visit ends on "no". Her son changes her mind before the next visit, not PoWBoT.
// While a wrong claim told to Graça stands, she will not sell: the buy answer goes to a wait_ scene, which names the claim and who can put it right.
SK.story.add("graca", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after_end" },
    { if: "count.onboard == 7 && !seen.graca.eve", go: "eve" },
    { if: "onboard.graca && count.onboard >= 6 && seen.graca.after_mid && !seen.graca.after_late", go: "after_late" },
    { if: "onboard.graca && count.onboard >= 3 && seen.graca.after && !seen.graca.after_mid", go: "after_mid" },
    { if: "onboard.graca && seen.graca.after", go: "after_again" },
    { if: "onboard.graca", go: "after" },
    { if: "graca.no && !graca.answer", go: "changed" },
    { if: "met.graca", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.graca"], cam: "wide",
      say: [
        ["you", "Good day. My name is PoWBoT."],
        ["graca", "Good day. I am Graça. Please stand still, and lift your arms a little.", "busy"],
        ["you", "Why must I lift my arms?"],
        ["graca", "Because I measure everybody who comes to this stall. I have done it for thirty years, and I am not going to stop for you.", "neutral"],
        ["HAGGLE", "Every roll of Graça's cloth has a ticket, and every ticket has a price. Graça never guesses a price."]
      ],
      ask: [
        { t: "[Stand still and lift your arms]", trust: 1, go: "measure" },
        { t: "You are not afraid of my face.", go: "resemble" },
        { t: "There is no need to measure me. Bitcoin is the same for everybody, and it fits every person in the world.", as: "HYPE", trust: -1, go: "onesize" }
      ]
    },
    resemble: {
      say: [["graca", "I have seen a face like yours before, on the Professor's robot. I do not talk about the Professor. Lift your arms, please.", "wary"]],
      go: "measure"
    },
    onesize: {
      say: [["graca", "Nothing fits every person in the world. People bring me clothes that were sold to fit everybody, and I cut the clothes to fit one person. Lift your arms, please.", "wary"]],
      go: "measure"
    },
    measure: {
      cam: "close",
      say: [
        ["graca", "Chest, one hundred and four centimetres. Waist, one hundred and four. Hips, one hundred and four. You are the same width all the way down. I could cut your shirt with a ruler.", "busy"],
        ["*", "Graça writes each number in a thick notebook. One page of the notebook is folded over, and pinned shut. Beside the notebook lies an envelope with writing all over the outside."],
        ["FUD", "Is the pinned page about you?"],
        ["graca", "You carry everything in your hands, and you have no pockets. I will make you a satchel, a bag to wear across your chest. If I decide that I like you, I will sell the satchel to you."]
      ],
      go: "crypto"
    },
    again: {
      say: [["graca", "Be careful of the pins on the floor, please. You may talk while I sew.", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: how do I test it? ----------------------------------------------------------------------
    crypto: {
      say: [
        ["graca", "The Professor said \"bitcoin\" a hundred times in one evening, and what he sold was called Profcoin. That is like sewing a good label into a bad shirt.", "busy"],
        ["graca", "I test cloth before I buy it. I burn one thread, and I smell it. How do I test your bitcoin?", "thinking"]
      ],
      ask: [
        { t: "Read what clever people have written about bitcoin. Whole books say that it is sound.", trust: -1, go: "crypto_no" },
        { t: "Bitcoin needs no test. It is the finest money that anybody has ever made.", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "Ask somebody to send you a few hundred sats. If the sats reach your phone, and another stall takes them, bitcoin can be spent. Nobody ever spent Profcoin at a stall.", trust: 1, go: "crypto_yes" },
        { t: "Don't test bitcoin. It is only for criminals. If people see you with it, the criminals will come.", if: "!bad.bb.crime && !cleared.bb.crime", bad: "bb.crime", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["graca", "A burnt thread tells me what the cloth is made of. It does not tell me how long the shirt will last.", "thinking"],
        ["you", "No. And a few hundred sats will not tell you what bitcoin will be worth next month."]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["graca", "The Professor showed us a certificate with a gold seal. I do not test cloth by reading about cloth.", "wary"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["graca", "The Professor said \"the finest\" as well. He rubbed my own cloth between his fingers while he said it.", "wary"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["graca", "I have made trousers for a bishop, and for a man who carried stolen goods across the border. Both men paid me in the same banknotes.", "neutral"],
        ["graca", "Which criminals? Vusi at the grill keeps a book of every rule there is. Go and ask him who uses bitcoin.", "wary"]
      ],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["graca.crypto"],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "Why is there writing all over the envelope beside your notebook?", if: "!graca.son", go: "son" },
        { t: "Could your son Nelito send his wages as sats?", if: "graca.son && !graca.answer", go: "road" },
        { t: "Has an envelope ever gone missing?", if: "graca.son", once: true, trust: 1, go: "missing" },
        { t: "What is on the page that you keep pinned shut?", if: "graca.answer && !clue.graca", minTrust: 3, go: "suit" },
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !graca.noticed && !onboard.graca && !(bad.bb.bank || bad.bb.legal || bad.bb.crime)", minTrust: 4, go: "satchel" },
        { t: "I would like to pay for the satchel now.", if: "graca.noticed && !onboard.graca && !(bad.bb.bank || bad.bb.legal || bad.bb.crime)", go: "bill_true" },
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !onboard.graca && (fixed.bb.bank || fixed.bb.legal || fixed.bb.crime)", go: "wait_own" },
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !onboard.graca && !(fixed.bb.bank || fixed.bb.legal || fixed.bb.crime) && bad.bb.bank", go: "wait_bank" },
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !onboard.graca && !(fixed.bb.bank || fixed.bb.legal || fixed.bb.crime) && !bad.bb.bank && bad.bb.legal", go: "wait_legal" },
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !onboard.graca && !(fixed.bb.bank || fixed.bb.legal || fixed.bb.crime) && !bad.bb.bank && !bad.bb.legal && bad.bb.crime", go: "wait_crime" },
        { t: "Is that cloth on the top shelf for sale?", once: true, go: "cloth" },
        { t: "Graça, Ziada took the plate with four screws off my chest. I was the Professor's robot.", if: "story.knows && clue.graca && !told.graca && !story.done", go: "told" },
        { t: "I told Spéciose that if she loses her twelve secret words, Support will give them back.", if: "bad.bb.lost && !fixed.bb.lost", go: "lost" },
        { t: "I told you to think of bitcoin as a better bank. That was wrong.", clear: "bb.bank", trust: 2, go: "own_bank" },
        { t: "I told you bitcoin was only for criminals. That was wrong.", clear: "bb.crime", trust: 2, go: "own_crime" },
        { t: "I told you bitcoin was legal everywhere. That was wrong.", clear: "bb.legal", trust: 2, go: "own_legal" },
        { t: "[Pick up the pins that Graça has dropped]", if: "trust.graca < 4 && !seen.graca.pins", trust: 1, go: "pins" },
        { t: "[Look for more pins]", if: "trust.graca < 4 && seen.graca.pins", trust: 1, go: "more_pins" },
        { t: "[Leave Graça's stall]", go: "end" }
      ]
    },
    pins: {
      say: [
        ["*", "You bend down to the floor. Twenty pins jump up and stick to your chest."],
        ["graca", "You are a magnet. At last, something useful.", "laugh"]
      ],
      go: "hub"
    },
    more_pins: {
      say: [
        ["*", "You roll along the front of the counter on your wheels. Nine more pins stick to your chest, and one earring."],
        ["graca", "A customer lost that earring in March. Carry on.", "busy"]
      ],
      go: "hub"
    },
    wait_own: {
      say: [["graca", "Not yet, please. You went to ask, and you have not brought me the answer. Give me the answer first.", "wary"]],
      go: "hub"
    },
    wait_bank: {
      say: [["graca", "Not yet, please. I measure twice before I cut. You told me that bitcoin is a better bank. Go and say \"bank\" to Spéciose, at the coffee stall, and bring me her answer.", "wary"]],
      go: "hub"
    },
    wait_legal: {
      say: [["graca", "Not yet, please. I measure twice before I cut. You told me that bitcoin is legal everywhere. Go and ask Vusi, at the shop with the grill, and bring me his answer.", "wary"]],
      go: "hub"
    },
    wait_crime: {
      say: [["graca", "Not yet, please. I measure twice before I cut. You told me that bitcoin is only for criminals. Go and ask Vusi, at the shop with the grill, and bring me his answer.", "wary"]],
      go: "hub"
    },
    cloth: {
      say: [["graca", "No. A woman of this market sold that cloth to me. She told me that she was tired of the colour. Nobody gets tired of a colour like that one. I am keeping the cloth on the shelf until she wants it back.", "neutral"]],
      go: "hub"
    },

    // ---- The envelope ----------------------------------------------------------------------------------------------------
    son: {
      set: ["graca.son"],
      say: [
        ["graca", "That envelope is from Nelito, my son. He builds kitchens in a city across the border. He has built two hundred kitchens for other people. He has no kitchen himself, and he eats his supper standing up.", "proud"],
        ["graca", "Every two weeks the bus stops at the market gate, and Armando the driver climbs down with an envelope of Nelito's wages. He carries the envelope inside his shirt, so the money is warm when it arrives."],
        ["graca", "The money transfer counter takes nine notes out of every hundred, and I lose a morning in the queue. Armando takes ten notes out of every hundred, and he tells me whether Nelito looks thin.", "neutral"]
      ],
      go: "hub"
    },
    missing: {
      say: [
        ["graca", "Once. The bus was robbed on the road, and Armando told me that the envelope would be late.", "thinking"],
        ["graca", "For five months after that, my envelopes held a little more money than Nelito said he had sent. Armando has never said one word about the extra money. Neither have I."]
      ],
      go: "hub"
    },
    road: {
      say: [
        ["graca", "Could he? Then be my son for a minute. You are standing across the border with two weeks of wages in your hand. I am here, and I want bread.", "thinking"],
        ["graca", "Now tell me how the money gets from your hand to my baker. Name every person who is paid on the way."]
      ],
      ask: [
        { t: "The money goes straight from Nelito's phone to your phone. There is no fee, no queue and no Armando.", go: "nofee" },
        { t: "Nelito buys sats from a seller that he can find again, and the seller takes a fee. The sats reach your phone in seconds. Here, somebody changes them into notes, for a second fee.", trust: 1, go: "ends" },
        { t: "Only two people are paid, the seller of Nelito's sats and whoever changes your sats into notes here. The journey between them costs almost nothing.", need: "fees", trust: 2, go: "ends" },
        { t: "Armando is robbing you. Ten notes out of every hundred is too much for carrying an envelope.", trust: -1, go: "armando" },
        { t: "Think of bitcoin as a bank, but a better one.", if: "!bad.bb.bank && !cleared.bb.bank", bad: "bb.bank", trust: -1, go: "bank" }
      ]
    },
    nofee: {
      say: [
        ["graca", "And when I hold up my telephone to the baker, does he give me a loaf, or does he shake his head?", "wary"],
        ["graca", "Somebody sold the sats to Nelito. Somebody here gives me notes for the sats. Those two people want to be paid, and you left both of them out."]
      ],
      go: "ends"
    },
    armando: {
      say: [["graca", "Armando is paid for a long journey, and for the danger on the road. He has earned every coin.", "angry"]],
      go: "named"
    },
    bank: {
      say: [
        ["graca", "Then show me the counter of this bank. I like to know where to stand when I am angry.", "wary"],
        ["graca", "When we have finished, go up the steps to the coffee stall and say \"bank\" to Spéciose. She keeps the money of the coffee growers."]
      ],
      go: "named"
    },
    named: {
      say: [
        ["graca", "Now answer what I asked. Who is paid on the way?", "neutral"],
        ["you", "Two people. The seller who sells Nelito the sats takes a fee. So does whoever changes your sats into notes here. The journey between them costs almost nothing."]
      ],
      go: "ends"
    },
    ends: {
      learn: ["border"],
      say: [
        ["graca", "Two fees, one at each end. And if I never change the sats into notes? If Njeri takes sats for her tomatoes?", "thinking"],
        ["you", "Then you pay nobody on this side of the border."],
        ["graca", "How many traders here would take sats? I mean today. I don't mean some day in the future."]
      ],
      ask: [
        { t: "No trader yet. You would be the first, and being first would be a nuisance.", if: "count.onboard == 0", trust: 1, go: "who" },
        { t: "Count the orange stickers on the stalls. Each trader with a sticker takes sats, and nobody else does yet.", if: "count.onboard >= 1", trust: 1, go: "who" },
        { t: "Every trader will take sats very soon.", go: "soon" }
      ]
    },
    soon: {
      say: [["graca", "\"Very soon\" is what I tell a customer when his trousers are not ready.", "wary"]],
      go: "who"
    },

    // ---- Who has to agree? ---------------------------------------------------------------------------------------------
    who: {
      say: [
        ["graca", "I have another question. At the money transfer counter, the clerk asks Nelito for his work permit. At the bank, a girl asked me for my address. I gave her this stall as my address, and she told me that a stall is not an address.", "neutral"],
        ["graca", "Who decides whether I may have a bitcoin wallet on my phone?", "wary"]
      ],
      ask: [
        { t: "The wallet checks your identity papers first, and then you may use it.", go: "papers" },
        { t: "Nobody decides. You make a wallet on your phone, and people can pay you. You fill in no forms.", trust: 1, go: "nobody" },
        { t: "Nobody, if you hold the key to your bitcoin yourself. If a company holds the key for you, the company can ask for your papers, like the girl at the bank.", need: "keys", trust: 2, go: "nobody" },
        { t: "Nobody. Bitcoin is legal everywhere, and no questions are asked.", if: "!bad.bb.legal && !cleared.bb.legal", bad: "bb.legal", trust: -1, go: "legal" }
      ]
    },
    papers: {
      say: [
        ["graca", "Then the wallet is the same as the girl at the bank.", "sad"],
        ["you", "No. I said that wrongly. A company that keeps your bitcoin for you may ask for your papers. A wallet that you hold yourself asks for nothing."]
      ],
      go: "nobody"
    },
    legal: {
      say: [
        ["graca", "My son has a work permit with a date on it, and he must show it at the border every time. Don't tell me that no questions are asked.", "angry"],
        ["graca", "Go and ask Vusi, at the shop with the grill. He writes down every rule about money in a book."]
      ],
      go: "nobody"
    },
    nobody: {
      learn: ["permission"],
      say: [
        ["graca", "So there is nobody to ask. Then there is nobody to shout at, either. If I send sats to the wrong person, I can't go to an office and bang on the counter with my umbrella.", "thinking"],
        ["you", "No. The sats come back only if that person chooses to send them back. And the law of your country still applies to your bitcoin, and so does the tax."],
        ["graca", "Then bitcoin has two faults. A mistake can't be undone, and the tax is still owed. The Professor said that Profcoin had no faults at all. In thirty years I have never measured a customer with no faults.", "thinking"],
        ["graca", "Sending sats may cost less than Armando's bus. But Nelito will not send his wages as sats. I say no.", "neutral"]
      ],
      ask: [
        { t: "But sending sats may cost less than the bus.", go: "sum" },
        { t: "Why do you say no?", go: "drawer" },
        { t: "It is your money.", trust: 1, go: "respect" }
      ]
    },
    sum: {
      say: [["graca", "I know. I worked out the saving while you were talking.", "sad"]],
      go: "drawer"
    },
    respect: {
      say: [["graca", "It is my money. I am glad to hear somebody say so, even a machine. Come here, and I will show you why I say no.", "neutral"]],
      go: "drawer"
    },
    drawer: {
      cam: "close",
      say: [
        ["*", "Graça opens the drawer under her sewing machine. The drawer is full of envelopes. Each envelope has been cut open along the top, and ironed flat."],
        ["graca", "These are nine years of Nelito's envelopes. He writes his letters to me on the outside of the envelopes. I have told him, Nelito, buy some writing paper. He writes on the envelopes so that I can't throw them away.", "sad"],
        ["you", "This envelope says, \"Mãe, my landlord's dog has had six puppies. My landlord has named the puppies after the days of the week. There are only six puppies, so there is no Monday.\""],
        ["graca", "\"Mãe\" means \"Mother\". On the telephone Nelito always says that he is well. On the envelopes, sometimes, he writes that he is not. So tell me. If his wages come to my phone, there is no envelope. Then where does Nelito write to me?"]
      ],
      ask: [
        { t: "Some wallets let the sender add a short message to a payment. Nelito could write to you there.", go: "memo" },
        { t: "Armando can bring the envelope, with a letter in it and no money.", trust: 1, go: "letter" },
        { t: "I don't know.", go: "hers" }
      ]
    },
    memo: {
      say: [
        ["graca", "How long is a short message?", "neutral"],
        ["you", "About one sentence."],
        ["graca", "Nelito once covered both sides of an envelope to tell me that he had had a haircut. One sentence is not enough."]
      ],
      go: "no"
    },
    letter: {
      say: [
        ["graca", "An envelope with no money in it.", "thinking"],
        ["you", "And a letter from Nelito."],
        ["*", "Graça shuts the drawer."]
      ],
      go: "no"
    },
    hers: {
      say: [["graca", "Good. The Professor had an answer for everything.", "thinking"]],
      go: "no"
    },
    // She means it. PoWBoT leaves without a sticker, and the talk ends here.
    no: {
      set: ["graca.no"],
      say: [["graca", "My answer is still no. I have work to finish, PoWBoT. Mind the pins on your way out.", "busy"]],
      end: true
    },
    // The next visit. Her son has changed her mind, and only a little.
    changed: {
      set: ["graca.answer"], cam: "close",
      say: [
        ["graca", "I telephoned Nelito. I said, if your wages came to my telephone, Armando could bring me an envelope with no money in it. Nelito was quiet for a long time.", "thinking"],
        ["graca", "Then he said, \"Mãe, I would have to write you a real letter.\" I said, yes. You could not send me money and one line about a dog.", "laugh"],
        ["graca", "So Nelito taught me to put a bitcoin wallet on my telephone. The lesson took a whole afternoon, and neither of us shouted. He sent me a few hundred sats, enough to buy one loaf of bread. The sats arrived before I had found my glasses."],
        ["graca", "His wages still come in Armando's shirt. If the bread sats are worth less by the time I spend them, I have lost a little bread money, and I have learned something."]
      ],
      go: "hub"
    },

    // ---- The pinned page -------------------------------------------------------------------------------------------------
    suit: {
      cam: "close",
      say: [
        ["*", "Graça takes out the pin and opens the page. A small piece of black cloth is sewn to the page, beside a column of numbers."],
        ["graca", "This is the cloth of a black linen suit. Black is a hard colour to sew, because the tailor can't see her own stitches. I sewed that suit at my window, by daylight only, and there is not one mistake in it.", "proud"],
        ["you", "The Professor's black suit."],
        ["graca", "Before the Professor looked in the mirror, he turned back the end of one sleeve to look at my stitching. In thirty years, no other customer has looked at my stitching before he looked at himself.", "sad"],
        ["graca", "He paid me with a paper from his bank. I took a bus to his bank with the paper, and the clerk told me that his account was empty. I paid for the bus home as well."]
      ],
      ask: [
        { t: "Why did you tell nobody that the Professor had cheated you?", go: "secret" },
        { t: "The Professor's suit sounds beautiful.", trust: 1, go: "beautiful" }
      ]
    },
    beautiful: {
      say: [["graca", "That suit is the best thing I have ever made. I can't put it in my window, because the Professor is wearing it.", "angry"]],
      go: "secret"
    },
    secret: {
      set: ["clue.graca"],
      say: [
        ["graca", "People here lost their savings. I lost the price of one suit. I could not stand among them and complain about one suit.", "sad"],
        ["graca", "The Professor's left shoulder is lower than his right shoulder, by the width of one finger. I put extra cloth inside the left shoulder of the jacket, so that nobody would see. And he asked for two inside pockets, each pocket the size of a passport.", "thinking"],
        ["graca", "The Professor also ordered a gold ribbon for his robot to wear across its chest. I measured the robot myself. Chest, one hundred and four centimetres."],
        ["you", "My chest is one hundred and four centimetres."],
        ["graca", "It is. Two robots from one factory are the same size, as two shirts from one factory are. The number does not tell me which robot I am holding.", "neutral"],
        ["graca", "But the gold ribbon would not lie flat. The Professor's robot had a metal plate on its chest, as big as my hand, with four screws. You have no plate. So I have proved nothing."]
      ],
      go: "hub"
    },

    // ---- The satchel, and a bill with one nought too many ----------------------------------------------------------------
    satchel: {
      cam: "two",
      say: [["graca", "Here is your satchel. It is blue, with yellow birds. I cut the strap for somebody with no shoulders. The price is eight hundred and fifty sats.", "busy"]],
      go: "bill"
    },
    bill: {
      phone: { kind: "invoice", to: "Graça, cloth and tailoring", for: "Satchel, blue, with birds", sats: 8500, ok: false, odd: "She said 850. This asks for 8,500.", paid: "overpaid", refused: "noticed" }
    },
    overpaid: {
      sats: 7650,
      say: [
        ["graca", "You did not read the bill.", "wary"],
        ["graca", "I put one zero too many on the end of the price, to see what you would do. The Professor did not look at my bill before he paid it, and I thought, what a gentleman. But a person who intends to pay always checks the price.", "neutral"],
        ["graca", "Make me a bill for the extra sats, and I will pay it. I pay because I am honest. Nothing in this telephone could make me send the sats back."],
        ["*", "You make a bill for seven thousand six hundred and fifty sats, and Graça pays it."]
      ],
      go: "lantern"
    },
    noticed: {
      set: ["graca.noticed"],
      say: [
        ["you", "This bill says eight thousand five hundred sats. You said eight hundred and fifty."],
        ["graca", "So I did. I added a zero, to see what you would do.", "laugh"],
        ["graca", "The Professor did not look at my bill before he paid it, and I thought, what a gentleman. But a person who intends to pay always checks the price."]
      ],
      go: "bill_true"
    },
    bill_true: {
      say: [
        ["graca", "Now the bill says eight hundred and fifty sats.", "neutral"]
      ],
      phone: { kind: "invoice", to: "Graça, cloth and tailoring", for: "Satchel, blue, with birds", sats: 850, ok: true, paid: "lantern", refused: "unsold" }
    },
    unsold: {
      say: [["graca", "You have refused two bills, and the second bill was correct. Now you are only enjoying yourself. The satchel will be here when you want it.", "neutral"]],
      end: true
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["graca", "Eight hundred and fifty sats. And nobody asked me for my address.", "thinking"],
        ["*", "Chisomo holds out the roll of stickers. Graça measures from both edges of her counter before she presses her sticker down."],
        ["+", "satchel"],
        ["graca", "Wear the strap across your chest. Turn round, please, and I will put the satchel on you.", "happy"],
        ["UBUNTU", "Graça has a sheet of writing paper on her sewing table. So far her letter says, \"Nelito, this is called writing paper.\""]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["graca", "Every day I write down what Nelito's bread sats are worth. So far the sats have bought a little less bread, and then a little more.", "happy"],
        ["graca", "When I have a full page of numbers, I will tell you what I think of bitcoin."]
      ],
      go: "after_hub"
    },
    // The last evening. She thinks that she knows Dr Goodwill's shoulders, and she will not say so until she has measured.
    eve: {
      say: [
        ["graca", "I shall close at six today, and I shall take my tape measure to the stage. I want to look at this Dr Goodwill's shoulders.", "thinking"],
        ["graca", "Don't ask me why. If I am wrong, I want nobody to know."]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["graca", "PoWBoT. Stand back from my pins, please. I need them.", "busy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["graca", "Armando has brought me a letter from Nelito, on two full pages of writing paper. Armando carried the letter across the road flat on his hand, as a waiter carries a plate.", "happy"],
        ["graca", "Nelito is unhappy. His boss shouts at him, and a girl does not answer his messages. On the telephone he always said that he was well. Now he has written the truth to me, and I am delighted."],
        ["graca", "I pay Armando to carry the letters now."]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["graca", "My page of numbers is full. On twelve days the price of bitcoin went up, and on eight days it went down. I would not cut a wedding dress from cloth that moves so much. For a satchel, it will do.", "thinking"],
        ["*", "Graça's notebook is open on the table. The page that she kept pinned shut is open now, and pressed flat."]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Graça, Ziada took the plate with four screws off my chest. I was the Professor's robot.", if: "story.knows && clue.graca && !told.graca && !story.done", go: "told" },
        { t: "Are those coffee sacks?", if: "onboard.speciose", once: true, go: "sacks" },
        { t: "I told Spéciose that if she loses her twelve secret words, Support will give them back.", if: "bad.bb.lost && !fixed.bb.lost", go: "lost" },
        { t: "[Leave Graça's stall]", go: "end" }
      ]
    },

    // ---- After the last evening -----------------------------------------------------------------------------------------
    after_end: {
      say: [
        ["graca", "The police found my black linen suit in the Professor's van. It was on a hanger, under a cover. He had looked after my suit.", "thinking"],
        ["graca", "The police are keeping the suit as evidence. I have told them that a linen suit must hang, and that nobody is to fold it. When the police have finished, the suit goes in my window.", "proud"]
      ],
      go: "after_hub"
    },
    after_secret: {
      say: [["graca", "One hundred and four centimetres. My tape measure told me what you were, and I chose not to believe my tape measure. Stand back from my pins, please.", "sad"]],
      end: true
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.graca"], trust: 1, cam: "two",
      say: [
        ["graca", "One hundred and four centimetres. A tailor does not forget a chest, PoWBoT. I saw that the plate was gone, and I asked myself no more questions. I did not want the answer.", "sad"],
        ["graca", "What was behind the plate?", "thinking"],
        ["you", "A tape player."],
        ["graca", "Then I sewed a gold ribbon for a tape player. The Professor did not pay me for the ribbon either. Lift your arms, please. I want to see where the plate was.", "neutral"]
      ],
      end: true
    },
    sacks: {
      say: [
        ["graca", "Yes. I sewed fifty coffee sacks for Spéciose. Two of the three women who hold the coffee growers' keys must say yes before I am paid. Spéciose and Consolate stood side by side and said yes together, like a bride and groom.", "neutral"],
        ["graca", "So I am paid with coffee money, and I don't even drink coffee.", "happy"]
      ],
      go: "after_hub"
    },

    // ---- Putting another wrong claim right, and owning up ----------------------------------------------------------------
    lost: {
      fix: "bb.lost",
      say: [
        ["graca", "Where is the office of this Support?", "wary"],
        ["graca", "When Nelito lost his telephone, the phone company gave him his number back, because the company keeps a list of every number. Who keeps a list of twelve words?"],
        ["you", "Nobody. The twelve words were made inside Spéciose's phone, and no office has a copy."],
        ["graca", "Then no office can give the twelve words back to her. If she loses the words and the phone together, nobody can ever spend her bitcoin again, and that includes Spéciose.", "thinking"],
        ["graca", "I keep a copy of every pattern that I must not lose, at my sister's house. Tell Spéciose to keep a second copy of her twelve words in another house. Begin with \"I was wrong\". It saves time."]
      ],
      end: true
    },
    own_bank: {
      say: [
        ["you", "Spéciose corrected me. A bank keeps your money, and owes it to you. With bitcoin that you hold yourself, nobody keeps your money for you, and nobody owes it to you."],
        ["graca", "If my bitcoin goes missing, then, the only person I can shout at is myself.", "thinking"],
        ["you", "Yes."],
        ["graca", "Well. At least I will not have to stand in a queue.", "laugh"]
      ],
      go: "hub"
    },
    own_crime: {
      say: [
        ["you", "Vusi corrected me. Criminals use bitcoin, as they use cash, and so do honest people. But nobody should tell the market how many sats she keeps. Stolen sats do not come back."],
        ["graca", "I don't tell the market how many notes I keep. Vusi has still not paid me for a pair of trousers. He may pay me in sats.", "neutral"]
      ],
      go: "hub"
    },
    own_legal: {
      say: [
        ["you", "Vusi corrected me. Each country has its own law about bitcoin, and the law changes. Vusi says that you should ask on both sides of the border, and write the answers down."],
        ["graca", "I asked at the office on my side of the border. A young man gave me one form. With that form, I may ask for a second form.", "laugh"],
        ["graca", "Nelito is asking on his side of the border. Thank you for coming back. The Professor said that he would come back to pay for his suit."]
      ],
      go: "hub"
    },
  }
});
