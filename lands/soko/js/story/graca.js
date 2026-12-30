// Graça, cloth and tailoring, Mozambique. She measures everybody, and she believes a number only when she has taken it herself.
// Her son's wages come across the border in a bus driver's shirt. She made the Professor's white suit, and was never paid for it.
SK.story.add("graca", {
  start: [
    { if: "onboard.graca && count.onboard >= 6 && seen.graca.after_mid && !seen.graca.after_late", go: "after_late" },
    { if: "onboard.graca && count.onboard >= 3 && seen.graca.after && !seen.graca.after_mid", go: "after_mid" },
    { if: "onboard.graca && seen.graca.after", go: "after_again" },
    { if: "onboard.graca", go: "after" },
    { if: "met.graca", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.graca"], cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["graca", "Good morning. I am Graça. Please stand still, and lift your arms a little.", "busy"],
        ["you", "Why must I lift my arms?"],
        ["graca", "Because I measure everybody who comes to this stall. I have done it for thirty years, and I am not going to stop for you.", "neutral"],
        ["HAGGLE", "Every roll of cloth has a ticket, and every ticket has a price. She does not guess a price."]
      ],
      ask: [
        { t: "[Stand still and lift your arms]", trust: 1, go: "measure" },
        { t: "You are not afraid of my face.", go: "resemble" },
        { t: "There is no need to measure. With bitcoin, one size fits everybody.", as: "HYPE", trust: -1, go: "onesize" }
      ]
    },
    resemble: {
      say: [["graca", "I have seen your face before. I don't discuss the man who stood beside it. Lift your arms, please.", "wary"]],
      go: "measure"
    },
    onesize: {
      say: [["graca", "Nothing fits everybody. I have a drawer full of clothes that were supposed to fit everybody. Lift your arms, please.", "wary"]],
      go: "measure"
    },
    measure: {
      cam: "close",
      say: [
        ["graca", "Chest, one hundred and four centimetres. Waist, one hundred and four. Hips, one hundred and four. You are the same all the way down. That makes the arithmetic easy.", "busy"],
        ["*", "She writes each number in a thick notebook. One page of the notebook is folded over, and pinned shut. Beside the notebook lies an envelope with writing all over the outside."],
        ["graca", "You carry everything in your hands, and you have no pockets. I will make you a satchel, a bag to wear across your chest. If I come to like you, I will sell it to you."]
      ],
      go: "crypto"
    },
    again: {
      say: [["graca", "Good morning. Mind the pins. You may talk while I sew.", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: how do I test it? ----------------------------------------------------------------------
    crypto: {
      say: [
        ["graca", "The Professor said \"bitcoin\" forty times in one evening, and what he sold was called Golden Block. That is like sewing a good label into a bad shirt.", "busy"],
        ["graca", "I test cloth before I buy it. I burn one thread, and I smell it. How do I test your bitcoin?", "thinking"],
        ["LEDGER", "Golden Block was only a number on the Professor's own web page. One sat can be sent to Graça's own phone, and she can spend it."]
      ],
      ask: [
        { t: "This time you can trust the label.", trust: -1, go: "crypto_no" },
        { t: "Nobody can fake bitcoin. Feel the quality.", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "Ask somebody to send you one sat. If the sat reaches your own phone, and you can spend it, it is real. Golden Block was only ever on the Professor's own web page.", trust: 1, go: "crypto_yes" },
        { t: "Don't test bitcoin. It is only for criminals. If people see you with it, the criminals will come.", as: "FUD", if: "!bad.bb.crime && !cleared.bb.crime", bad: "bb.crime", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [["graca", "One sat. So I risk one thread, and not the whole cloth. That is how cloth is tested.", "thinking"]],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["graca", "I have a drawer full of labels. I could sew a French label into you by lunchtime.", "wary"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["graca", "The Professor said that as well. He rubbed my own cloth between his fingers while he said it.", "wary"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["graca", "I have hemmed trousers for a bishop and for a smuggler. They paid me with the same money.", "neutral"],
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
        { t: "Why is there writing all over that envelope?", if: "!graca.son", go: "son" },
        { t: "Could your son Nelito send his wages as sats?", if: "graca.son && !graca.answer", go: "road" },
        { t: "Has an envelope ever gone missing?", if: "graca.son", once: true, trust: 1, go: "missing" },
        { t: "What is on the page that you keep pinned shut?", if: "graca.answer && !clue.graca", minTrust: 3, go: "suit" },
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !graca.noticed && !onboard.graca", minTrust: 4, go: "satchel" },
        { t: "I would like to pay for the satchel now.", if: "graca.noticed && !onboard.graca", go: "bill_true" },
        { t: "Is that cloth on the top shelf for sale?", once: true, go: "cloth" },
        { t: "I told Spéciose that if she loses her twelve backup words, the wallet company will give them back.", if: "bad.bb.lost && !fixed.bb.lost", go: "lost" },
        { t: "I told you to think of bitcoin as a better bank. That was wrong.", clear: "bb.bank", trust: 2, go: "own_bank" },
        { t: "I told you bitcoin was only for criminals. That was wrong.", clear: "bb.crime", trust: 2, go: "own_crime" },
        { t: "I told you bitcoin was legal everywhere. That was wrong.", clear: "bb.legal", trust: 2, go: "own_legal" },
        { t: "[Pick up the pins she has dropped]", if: "trust.graca < 4 && !seen.graca.pins", trust: 1, go: "pins" },
        { t: "[Look for more pins]", if: "trust.graca < 4 && seen.graca.pins", trust: 1, go: "more_pins" },
        { t: "[Leave her to her sewing]", go: "end" }
      ]
    },
    pins: {
      say: [
        ["*", "You bend down to the floor. Forty pins jump up and stick to your chest."],
        ["graca", "You are a magnet. At last, something useful.", "laugh"]
      ],
      go: "hub"
    },
    more_pins: {
      say: [
        ["*", "You roll along the counter. Nine more pins stick to you, and somebody's earring."],
        ["graca", "That earring has been lost since March. Carry on.", "busy"]
      ],
      go: "hub"
    },
    cloth: {
      say: [["graca", "No. A woman sold that cloth to me, and told me that she was tired of the colour. Nobody gets tired of that colour. The cloth stays up there until she wants it back.", "neutral"]],
      go: "hub"
    },

    // ---- The envelope ----------------------------------------------------------------------------------------------------
    son: {
      set: ["graca.son"],
      say: [
        ["graca", "That envelope is from Nelito, my son. He fits kitchens in a city across the border. He has fitted two hundred kitchens, and he eats his own supper standing up.", "proud"],
        ["graca", "Every second Friday the bus stops at the gate, and Armando the driver climbs down with an envelope of Nelito's wages. He carries the envelope inside his shirt, so the money is warm when it arrives."],
        ["graca", "The money transfer counter takes nine notes out of every hundred, and I lose a morning in the queue. Armando takes ten notes out of every hundred, and he asks after my knees.", "neutral"],
        ["HAGGLE", "Ten notes is more than nine. But a morning of her sewing is worth more than one note in a hundred."]
      ],
      go: "hub"
    },
    missing: {
      say: [
        ["graca", "Once. The bus was robbed on the road, and Armando told me that the envelope was delayed.", "thinking"],
        ["graca", "For five months after that, my envelopes held a little more money than Nelito said he had sent. Armando has never spoken of it. Neither have I."]
      ],
      go: "hub"
    },
    road: {
      say: [
        ["graca", "Could he? Then be my son for a minute. You are standing across the border with a week's wages in your hand. I am here, and I want bread.", "thinking"],
        ["graca", "Now tell me how the money gets from your hand to my bread. Leave out nobody who is paid on the way."],
        ["LEDGER", "Sats cross a border for almost nothing. Buying them costs something, and changing them back into notes costs something."]
      ],
      ask: [
        { t: "The money goes straight to your phone. There is no fee, no queue and no Armando.", go: "nofee" },
        { t: "Nelito buys sats there, and buying them costs something. The sats reach your phone in seconds. Somebody here changes them into notes, and changing them costs something too.", trust: 1, go: "ends" },
        { t: "Nobody carries money for nothing. I will count everybody who is paid, and you tell me who I have missed.", need: "fees", trust: 2, go: "ends" },
        { t: "Armando is robbing you.", trust: -1, go: "armando" },
        { t: "Think of bitcoin as a bank, only better.", as: "HYPE", if: "!bad.bb.bank && !cleared.bb.bank", bad: "bb.bank", trust: -1, go: "bank" }
      ]
    },
    nofee: {
      say: [
        ["graca", "And when I hold up my telephone to the baker, does he give me a loaf, or does he shake his head?", "wary"],
        ["graca", "Somebody sold Nelito those sats. Somebody gives me notes for them. Those two people want to be paid. Put them back into your answer."]
      ],
      go: "ends"
    },
    armando: {
      say: [["graca", "Armando is paid for the road, and for the risk. He has earned every coin.", "angry"]],
      go: "ends"
    },
    bank: {
      say: [
        ["graca", "A bank. Then show me the counter. I like to know where to stand when I am angry.", "wary"],
        ["graca", "Go up the steps to the coffee women, and say \"bank\" to Spéciose. She is their treasurer. Then come back."]
      ],
      go: "ends"
    },
    ends: {
      learn: ["border"],
      say: [
        ["graca", "So sending the sats across the border costs almost nothing. But there is somebody at each end who wants to be paid.", "thinking"],
        ["graca", "And if I never change the sats into notes? If Njeri takes sats for her tomatoes?"],
        ["you", "Then there is nobody to pay at your end."],
        ["graca", "How many traders here would take sats? I mean today. I don't mean some day in the future."]
      ],
      ask: [
        { t: "No trader yet. You would be the first, and being first would be a nuisance.", if: "count.onboard == 0", trust: 1, go: "who" },
        { t: "Count the orange stickers on the stalls. That many traders, and no more.", if: "count.onboard >= 1", trust: 1, go: "who" },
        { t: "Every trader will take sats, any day now.", as: "HYPE", go: "soon" }
      ]
    },
    soon: {
      say: [["graca", "\"Any day now\" is what I tell people about their trousers.", "wary"]],
      go: "who"
    },

    // ---- Who has to agree? ---------------------------------------------------------------------------------------------
    who: {
      say: [
        ["graca", "Then there is my other question. At the transfer counter they ask Nelito for his permit. At the bank they asked me for my address. I gave the bank this stall as my address, and the girl there told me that a stall is not an address.", "neutral"],
        ["graca", "Who decides whether I may have a bitcoin wallet?", "wary"],
        ["LEDGER", "Nobody's permission is needed to make a wallet. The law of each country is another matter."]
      ],
      ask: [
        { t: "The wallet app checks your papers, and then it lets you in.", go: "papers" },
        { t: "Nobody decides. You make a wallet, and people can pay into it. There is no form.", trust: 1, go: "nobody" },
        { t: "Nobody, if you hold the key yourself. If a company holds the key for you, the company can ask for your papers, like the girl at the bank.", need: "keys", trust: 2, go: "nobody" },
        { t: "Nobody. Bitcoin is legal everywhere, and no questions are asked.", as: "HYPE", if: "!bad.bb.legal && !cleared.bb.legal", bad: "bb.legal", trust: -1, go: "legal" }
      ]
    },
    papers: {
      say: [
        ["graca", "Then I am back in front of the girl at the bank.", "sad"],
        ["you", "No. I had that wrong. A company that holds your money asks for papers. A wallet that you hold yourself asks nobody."]
      ],
      go: "nobody"
    },
    legal: {
      say: [
        ["graca", "My son has a work permit with a date on it, and he must show it at the border every time. Don't tell me that no questions are asked.", "angry"],
        ["graca", "Vusi keeps a book of every rule there is. Go and ask him what you should have said."]
      ],
      go: "nobody"
    },
    nobody: {
      learn: ["permission"],
      say: [
        ["graca", "So there is nobody to ask. Then there is nobody to shout at, either. If I send sats to the wrong person, I can't go to an office with my umbrella.", "thinking"],
        ["you", "No. The money only comes back if that person sends it back."],
        ["graca", "That is the first thing anybody has told me about bitcoin that sounded like a nuisance. I am inclined to believe you.", "happy"],
        ["graca", "Sending sats is cheaper than the bus. My answer is still no.", "neutral"]
      ],
      ask: [
        { t: "But sats are cheaper than the bus.", go: "sum" },
        { t: "Why is your answer no?", go: "drawer" },
        { t: "It is your money.", as: "UBUNTU", trust: 1, go: "respect" }
      ]
    },
    sum: {
      say: [["graca", "I know. I did the sum while you were talking. I can sew and subtract at the same time.", "sad"]],
      go: "drawer"
    },
    respect: {
      say: [["graca", "It is my money. How restful, to hear a machine say so. Come here, and I will show you why my answer is no.", "neutral"]],
      go: "drawer"
    },
    drawer: {
      cam: "close",
      say: [
        ["*", "She opens the drawer under her sewing machine. It is full of envelopes. Each envelope has been cut open along the top, and ironed flat."],
        ["graca", "These are nine years of Nelito's envelopes. He writes his letters on the outside. I have told him, Nelito, paper exists. He writes on the envelopes so that I can't throw them away.", "sad"],
        ["you", "This envelope says, \"Mãe, the landlord's dog has had six puppies. He has named them after the days of the week. There is no Sunday.\""],
        ["graca", "On the telephone Nelito is always well. On the envelopes, sometimes, he is not. So tell me. If his wages come to my phone, what does Armando bring me on Friday?"]
      ],
      ask: [
        { t: "Nelito can type a note with each payment. There is a space for a note.", go: "memo" },
        { t: "Armando can bring the envelope, with a letter in it and no money.", trust: 1, go: "letter" },
        { t: "I don't know.", go: "hers" }
      ]
    },
    memo: {
      say: [
        ["graca", "How long is the space for the note?", "neutral"],
        ["you", "About one sentence."],
        ["graca", "Nelito once took four sides of paper to tell me that he had had his hair cut. No. Armando can bring me an envelope with no money in it."]
      ],
      go: "small"
    },
    letter: {
      say: [
        ["graca", "An envelope with no money in it.", "thinking"],
        ["you", "And a letter from Nelito."]
      ],
      go: "small"
    },
    hers: {
      say: [
        ["graca", "Good. The Professor had an answer for everything.", "thinking"],
        ["graca", "Armando could bring me an envelope with no money in it."]
      ],
      go: "small"
    },
    small: {
      set: ["graca.answer"],
      say: [
        ["graca", "Then Nelito would have to fill a whole page. He could not send me money and one line about a dog.", "laugh"],
        ["graca", "We will begin with sats for the price of one loaf. If they are worth less by the time I spend them, I have lost a little bread money, and I have learned something."]
      ],
      go: "hub"
    },

    // ---- The pinned page -------------------------------------------------------------------------------------------------
    suit: {
      cam: "close",
      say: [
        ["*", "She takes out the pin and opens the page. A small piece of white cloth is sewn to the page, beside a column of numbers."],
        ["graca", "This is the cloth of a white linen suit. White is a hard colour to sew, because every mistake shows. There were no mistakes in that suit.", "proud"],
        ["you", "The Professor's white suit."],
        ["graca", "Before he looked in the mirror, he turned back the cuff to look at my stitching. In thirty years, two customers have done that.", "sad"],
        ["graca", "Then his cheque came back from the bank unpaid, and the bank charged me for the trouble."]
      ],
      ask: [
        { t: "Why did you tell nobody that he had cheated you?", go: "secret" },
        { t: "It sounds like a beautiful suit.", trust: 1, go: "beautiful" }
      ]
    },
    beautiful: {
      say: [["graca", "That suit is the best thing I have ever made. I can't put it in my window, because the Professor is wearing it.", "angry"]],
      go: "secret"
    },
    secret: {
      set: ["clue.graca"],
      say: [
        ["graca", "People here lost their savings. I lost the price of one suit. Was I to stand among them and complain?", "sad"],
        ["graca", "The Professor's left shoulder sits a finger lower than his right shoulder. I built up the left side of the jacket with canvas, so that nobody would know. And he asked for two inside pockets, each pocket cut to hold a passport.", "thinking"],
        ["LOCK", "Two pockets, for two passports."],
        ["graca", "He ordered a gold sash for his robot as well. I went to measure the robot. He stood in my way, and read me its measurements off a card. Chest, one hundred and two centimetres."],
        ["you", "You measured my chest. It is one hundred and four centimetres."],
        ["graca", "It is. But the Professor read me those numbers. I believe a measuring tape only when I am the one holding it.", "neutral"]
      ],
      go: "hub"
    },

    // ---- The satchel, and a bill with one nought too many ----------------------------------------------------------------
    satchel: {
      cam: "two",
      say: [
        ["graca", "Here is your satchel. It is blue, with yellow birds. I cut the strap for somebody with no shoulders. The price is eight hundred and fifty sats.", "busy"],
        ["graca", "Nelito taught me to use this wallet over the telephone. The lesson took a whole afternoon, and we are still speaking to each other."]
      ],
      go: "bill"
    },
    bill: {
      phone: { kind: "invoice", to: "Graça, cloth and tailoring", for: "Satchel, blue, with birds", sats: 8500, ok: false, odd: "She said 850. This asks for 8,500.", paid: "overpaid", refused: "noticed" }
    },
    overpaid: {
      sats: 7650,
      say: [
        ["graca", "You did not read the bill.", "wary"],
        ["graca", "I put one nought too many on the end of the price, to see what you would do. The Professor signed my bill without looking at it, and I thought, what a gentleman. A person who means to pay always checks the price.", "neutral"],
        ["graca", "I have sent the extra sats back to you. I did that because I am honest. Nothing in this telephone could have made me send them back."]
      ],
      go: "lantern"
    },
    noticed: {
      set: ["graca.noticed"],
      say: [
        ["you", "This bill says eight thousand five hundred sats. You said eight hundred and fifty."],
        ["graca", "So I did.", "laugh"],
        ["graca", "The Professor signed my bill without looking at it, and I thought, what a gentleman. A person who means to pay always checks the price."]
      ],
      go: "bill_true"
    },
    bill_true: {
      say: [
        ["graca", "Now the bill says eight hundred and fifty sats.", "neutral"],
        ["LOCK", "Read the new bill as well."]
      ],
      phone: { kind: "invoice", to: "Graça, cloth and tailoring", for: "Satchel, blue, with birds", sats: 850, ok: true, paid: "lantern", refused: "unsold" }
    },
    unsold: {
      say: [["graca", "That is two bills refused. Now you are only enjoying yourself. The satchel will be here when you want it.", "neutral"]],
      end: true
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["graca", "The sats have come. And nobody asked me for my address.", "thinking"],
        ["*", "She takes a sticker from Chisomo. She measures from both edges of her counter before she presses the sticker down."],
        ["+", "satchel"],
        ["graca", "Wear the strap across your chest. No, not on one shoulder. Turn round, please, and I will put it on you.", "happy"],
        ["UBUNTU", "There is a sheet of paper on her sewing table. So far it says, \"Nelito, paper exists.\""]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["graca", "Nelito sent me sats for the price of a loaf. They arrived before I had found my glasses. By Friday those sats bought a little less bread than on Monday.", "happy"],
        ["graca", "Every day I write down what the sats are worth. When I have a full page of numbers, I will tell you what I think of bitcoin."]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["graca", "Good morning, PoWBoT. Mind the pins.", "busy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["graca", "On Friday Armando brought me a letter from Nelito, two full pages. He carried the letter across the road flat on his hand, like a waiter.", "happy"],
        ["graca", "Nelito is unhappy. His foreman shouts, and there is a girl who does not answer his messages. He wrote me two pages about it! I am delighted."],
        ["graca", "Armando still has his fee. Now I pay him for carrying the letter."]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["graca", "Today I was paid in sats, I ate, and I bought thread, and I did not change one sat into notes. So nobody was paid for changing my money.", "proud"],
        ["*", "Her notebook is open on the table. The pinned page is unpinned, and pressed flat."],
        ["graca", "I find that I would like to see the Professor's left shoulder again.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Is the sewing machine running well?", if: "onboard.mulenga", go: "motor" },
        { t: "Are those coffee sacks?", if: "onboard.speciose", go: "sacks" },
        { t: "Is that cloth on the top shelf for sale?", if: "!seen.graca.cloth && !seen.graca.cloth_after", go: "cloth_after" },
        { t: "I told Spéciose that if she loses her twelve backup words, the wallet company will give them back.", if: "bad.bb.lost && !fixed.bb.lost", go: "lost" },
        { t: "I told you to think of bitcoin as a better bank. That was wrong.", clear: "bb.bank", trust: 2, go: "own_bank" },
        { t: "I told you bitcoin was only for criminals. That was wrong.", clear: "bb.crime", trust: 2, go: "own_crime" },
        { t: "I told you bitcoin was legal everywhere. That was wrong.", clear: "bb.legal", trust: 2, go: "own_legal" },
        { t: "[Leave her to her sewing]", go: "end" }
      ]
    },
    motor: {
      say: [["graca", "Mulenga mended the machine, and sent me a bill with five lines. I read all five lines, and I corrected his spelling. Then I paid the bill.", "laugh"]],
      go: "after_hub"
    },
    sacks: {
      say: [
        ["graca", "Fifty coffee sacks, for Spéciose. Two of the coffee women must agree before I am paid. They stand side by side and say yes, like a wedding.", "neutral"],
        ["graca", "So I am paid with coffee money, and I don't even drink coffee.", "happy"]
      ],
      go: "after_hub"
    },
    cloth_after: {
      say: [["graca", "No. A woman sold that cloth to me, and told me that she was tired of the colour. Nobody gets tired of that colour. The cloth stays up there until she wants it back.", "neutral"]],
      go: "after_hub"
    },

    // ---- Putting another wrong claim right, and owning up ----------------------------------------------------------------
    lost: {
      fix: "bb.lost",
      say: [
        ["graca", "The wallet company. Where is its office?", "wary"],
        ["graca", "When Nelito lost his telephone, the phone company gave him his number back, because the number belonged to the company. Who do the twelve words belong to?"],
        ["you", "They belong to Spéciose. Nobody else has ever seen them."],
        ["graca", "Then nobody can give them back to her. If she loses the twelve words and the phone together, her bitcoin stays where it is for ever.", "thinking"],
        ["graca", "I keep a copy of anything that I can't bear to lose, in a second house. Go and tell Spéciose that. Begin with \"I was wrong\". It saves time."]
      ],
      go: "own_back"
    },
    own_bank: {
      say: [
        ["you", "Spéciose put me right. A bank keeps your money, and owes it to you. With bitcoin that you hold yourself, nobody keeps your money for you, and nobody owes it to you."],
        ["graca", "So if my bitcoin goes missing, there is nobody to be angry with except me.", "thinking"],
        ["you", "Yes."],
        ["graca", "Well. At least I am easy to find.", "laugh"]
      ],
      go: "own_back"
    },
    own_crime: {
      say: [
        ["you", "Vusi put me right. Criminals use bitcoin, as they use cash. Most people who use it are only paying for things. He said that you sell scissors, and nobody asks you who the scissors are for."],
        ["graca", "Did he. Vusi still owes me for a pair of trousers.", "neutral"]
      ],
      go: "own_back"
    },
    own_legal: {
      say: [
        ["you", "Vusi put me right. The law on bitcoin depends on the country, and the law changes. He says to ask on both sides of the border, and to write everything down."],
        ["graca", "I asked on my side of the border. A young man gave me a form to ask for the form.", "laugh"],
        ["graca", "Nelito is asking on his side. Thank you for coming back. The last thing that came back to me was the Professor's cheque."]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay]", if: "!onboard.graca", go: "hub" },
        { t: "[Stay]", if: "onboard.graca", go: "after_hub" },
        { t: "[Leave her to her sewing]", go: "end" }
      ]
    }
  }
});
