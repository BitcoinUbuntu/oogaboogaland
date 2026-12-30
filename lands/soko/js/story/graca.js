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
        ["HAGGLE", "Every roll of Graça's cloth has a ticket, and every ticket has a price. Graça never guesses a price."]
      ],
      ask: [
        { t: "[Stand still and lift your arms]", trust: 1, go: "measure" },
        { t: "You are not afraid of my face.", go: "resemble" },
        { t: "No need to measure me! Bitcoin is the same for everybody. It fits every person in the world!", as: "HYPE", trust: -1, go: "onesize" }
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
        ["graca", "You carry everything in your hands, and you have no pockets. I will make you a satchel, a bag to wear across your chest. If I decide that I like you, I will sell the satchel to you."]
      ],
      go: "crypto"
    },
    again: {
      say: [["graca", "Good morning. Be careful of the pins on the floor. You may talk while I sew.", "busy"]],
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
        { t: "You need not test bitcoin. If the name is bitcoin, it is good.", trust: -1, go: "crypto_no" },
        { t: "Nobody needs to test bitcoin. Bitcoin is the finest quality!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "Ask somebody to send you one sat. If the sat reaches your own phone, and you can spend the sat, then bitcoin works. Golden Block was only a number on the Professor's own web page.", trust: 1, go: "crypto_yes" },
        { t: "Don't test bitcoin. It is only for criminals. If people see you with it, the criminals will come.", as: "FUD", if: "!bad.bb.crime && !cleared.bb.crime", bad: "bb.crime", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [["graca", "One sat. I burn one thread to test a whole roll of cloth. So I can risk one sat to test bitcoin.", "thinking"]],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["graca", "A name is only a label. I have a box of labels here, and I can sew any label into any shirt.", "wary"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["graca", "The Professor said \"the finest quality\" as well. He rubbed my own cloth between his fingers while he said it.", "wary"]],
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
        { t: "I would like to buy the satchel, and pay in sats.", if: "clue.graca && !graca.noticed && !onboard.graca", minTrust: 4, go: "satchel" },
        { t: "I would like to pay for the satchel now.", if: "graca.noticed && !onboard.graca", go: "bill_true" },
        { t: "Is that cloth on the top shelf for sale?", once: true, go: "cloth" },
        { t: "Graça, I was the Professor's robot. Ziada found his tape player in my chest.", if: "story.knows && clue.graca && !told.graca", go: "told" },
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
        ["*", "You bend down to the floor. Forty pins jump up and stick to your chest."],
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
    cloth: {
      say: [["graca", "No. A woman of this market sold that cloth to me. She told me that she was tired of the colour. Nobody gets tired of a colour like that one. I am keeping the cloth on the shelf until she wants it back.", "neutral"]],
      go: "hub"
    },

    // ---- The envelope ----------------------------------------------------------------------------------------------------
    son: {
      set: ["graca.son"],
      say: [
        ["graca", "That envelope is from Nelito, my son. He builds kitchens in a city across the border. He has built two hundred kitchens for other people. He has no kitchen himself, and he eats his supper standing up.", "proud"],
        ["graca", "Every two weeks, on a Friday, the bus stops at the market gate, and Armando the driver climbs down with an envelope of Nelito's wages. He carries the envelope inside his shirt, so the money is warm when it arrives."],
        ["graca", "The money transfer counter takes nine notes out of every hundred, and I lose a morning in the queue. Armando takes ten notes out of every hundred, and he asks me how my knees are.", "neutral"],
        ["HAGGLE", "Armando costs Graça one note more in every hundred. But the queue at the counter costs her a morning of sewing."]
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
        ["graca", "Now tell me how the money gets from your hand to my baker. Name every person who is paid on the way."],
        ["LEDGER", "Sending sats across a border costs almost nothing. Buying the sats costs something, and changing the sats back into notes costs something."]
      ],
      ask: [
        { t: "The money goes straight to your phone. There is no fee, no queue and no Armando.", go: "nofee" },
        { t: "Nelito buys sats in his city, and the seller takes a fee. The sats reach your phone in seconds. Somebody here changes the sats into notes for you, and takes a fee too.", trust: 1, go: "ends" },
        { t: "Nobody moves money without being paid. I will name everybody who is paid, and you tell me who I have missed.", need: "fees", trust: 2, go: "ends" },
        { t: "Armando is robbing you.", trust: -1, go: "armando" },
        { t: "Think of bitcoin as a bank, but a better one.", as: "HYPE", if: "!bad.bb.bank && !cleared.bb.bank", bad: "bb.bank", trust: -1, go: "bank" }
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
      go: "ends"
    },
    bank: {
      say: [
        ["graca", "A bank. Then show me the counter. I like to know where to stand when I am angry.", "wary"],
        ["graca", "Go up the steps to the coffee stall, and say \"bank\" to Spéciose. She keeps the money of the coffee growers. Then come back."]
      ],
      go: "ends"
    },
    ends: {
      learn: ["border"],
      say: [
        ["graca", "So sending the sats across the border costs almost nothing. But one person sells the sats to Nelito, and another person changes the sats into notes for me, and both want to be paid.", "thinking"],
        ["graca", "And if I never change the sats into notes? If Njeri takes sats for her tomatoes?"],
        ["you", "Then you pay nobody on this side of the border."],
        ["graca", "How many traders here would take sats? I mean today. I don't mean some day in the future."]
      ],
      ask: [
        { t: "No trader yet. You would be the first, and being first would be a nuisance.", if: "count.onboard == 0", trust: 1, go: "who" },
        { t: "Count the orange stickers on the stalls. Each trader with a sticker takes sats, and nobody else does yet.", if: "count.onboard >= 1", trust: 1, go: "who" },
        { t: "Every trader will take sats very soon.", as: "HYPE", go: "soon" }
      ]
    },
    soon: {
      say: [["graca", "\"Very soon\" is what I tell a customer when his trousers are not ready.", "wary"]],
      go: "who"
    },

    // ---- Who has to agree? ---------------------------------------------------------------------------------------------
    who: {
      say: [
        ["graca", "I have a second question. At the money transfer counter, the clerk asks Nelito for his work permit. At the bank, a girl asked me for my address. I gave her this stall as my address, and she told me that a stall is not an address.", "neutral"],
        ["graca", "Who decides whether I may have a bitcoin wallet on my phone?", "wary"],
        ["LEDGER", "Nobody's permission is needed to make a wallet. But each country has its own law about bitcoin."]
      ],
      ask: [
        { t: "The wallet checks your identity papers first, and then you may use it.", go: "papers" },
        { t: "Nobody decides. You make a wallet on your phone, and people can pay you. You fill in no forms.", trust: 1, go: "nobody" },
        { t: "Nobody, if you hold the key to your bitcoin yourself. If a company holds the key for you, the company can ask for your papers, like the girl at the bank.", need: "keys", trust: 2, go: "nobody" },
        { t: "Nobody. Bitcoin is legal everywhere, and no questions are asked.", as: "HYPE", if: "!bad.bb.legal && !cleared.bb.legal", bad: "bb.legal", trust: -1, go: "legal" }
      ]
    },
    papers: {
      say: [
        ["graca", "Then the wallet is the same as the girl at the bank.", "sad"],
        ["you", "No. I said that wrongly. A company that holds your money for you asks for papers. If you hold the wallet yourself, nobody asks you for papers."]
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
        ["you", "No. The sats come back only if that person chooses to send them back."],
        ["graca", "The Professor told me only good things about Golden Block. You have just told me a bad thing about bitcoin. So I begin to believe you.", "happy"],
        ["graca", "Sending sats would cost less than Armando's bus. But Nelito will not send his wages as sats. I say no.", "neutral"]
      ],
      ask: [
        { t: "But sending sats costs less than the bus.", go: "sum" },
        { t: "Why do you say no?", go: "drawer" },
        { t: "It is your money.", as: "UBUNTU", trust: 1, go: "respect" }
      ]
    },
    sum: {
      say: [["graca", "I know. I worked out the saving while you were talking. I can sew and subtract at the same time.", "sad"]],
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
        { t: "Nelito can type a message with each payment. A payment has a space for a message.", go: "memo" },
        { t: "Armando can bring the envelope, with a letter in it and no money.", trust: 1, go: "letter" },
        { t: "I don't know.", go: "hers" }
      ]
    },
    memo: {
      say: [
        ["graca", "How long is the space for the message?", "neutral"],
        ["you", "About one sentence."],
        ["graca", "Nelito once covered both sides of an envelope to tell me that he had had a haircut. One sentence is not enough. Armando can bring me an envelope with no money in it."]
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
        ["graca", "With no money in the envelope, Nelito would have to write a real letter. He could not send me money and one line about a dog.", "laugh"],
        ["graca", "So I change my answer. Nelito may send me a few sats, enough to buy one loaf of bread. If the sats are worth less by the time I spend them, I have lost a little bread money, and I have learned something."]
      ],
      go: "hub"
    },

    // ---- The pinned page -------------------------------------------------------------------------------------------------
    suit: {
      cam: "close",
      say: [
        ["*", "Graça takes out the pin and opens the page. A small piece of white cloth is sewn to the page, beside a column of numbers."],
        ["graca", "This is the cloth of a white linen suit. White is a hard colour to sew, because every mistake shows. There were no mistakes in that suit.", "proud"],
        ["you", "The Professor's white suit."],
        ["graca", "Before the Professor looked in the mirror, he turned back the end of one sleeve to look at my stitching. In thirty years, no other customer has looked at my stitching before he looked at himself.", "sad"],
        ["graca", "He paid me with a cheque. The bank refused the cheque, because his account was empty, and then the bank charged me a fee."]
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
        ["LOCK", "Two pockets, for two passports."],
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
      say: [
        ["graca", "Here is your satchel. It is blue, with yellow birds. I cut the strap for somebody with no shoulders. The price is eight hundred and fifty sats.", "busy"],
        ["graca", "Nelito taught me to use the bitcoin wallet on my phone. He taught me over the telephone, and the lesson took a whole afternoon. Neither of us shouted."]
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
        ["graca", "I put one zero too many on the end of the price, to see what you would do. The Professor signed my bill without looking at it, and I thought, what a gentleman. But a person who intends to pay always checks the price.", "neutral"],
        ["graca", "I have sent the extra sats back to you. I did that because I am honest. Nothing in this telephone could have made me send them back."]
      ],
      go: "lantern"
    },
    noticed: {
      set: ["graca.noticed"],
      say: [
        ["you", "This bill says eight thousand five hundred sats. You said eight hundred and fifty."],
        ["graca", "So I did. I added a zero, to see what you would do.", "laugh"],
        ["graca", "The Professor signed my bill without looking at it, and I thought, what a gentleman. But a person who intends to pay always checks the price."]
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
      say: [["graca", "You have refused two bills, and the second bill was correct. Now you are only enjoying yourself. The satchel will be here when you want it.", "neutral"]],
      end: true
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["graca", "The sats have come to my phone. And nobody asked me for my address.", "thinking"],
        ["*", "Graça takes an orange sticker from Chisomo's roll. She measures from both edges of her counter before she presses the sticker down."],
        ["+", "satchel"],
        ["graca", "Wear the strap across your chest. No, not on one shoulder. Turn round, please, and I will put the satchel on you.", "happy"],
        ["UBUNTU", "Graça has a sheet of writing paper on her sewing table. So far her letter says, \"Nelito, this is called writing paper.\""]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["graca", "Nelito sent me enough sats to buy one loaf of bread. The sats arrived before I had found my glasses. By Friday the same sats bought a little less bread than on Monday.", "happy"],
        ["graca", "Every day I write down what the sats are worth. When I have a full page of numbers, I will tell you what I think of bitcoin."]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["graca", "Good morning, PoWBoT. Stand back from my pins. I need them.", "busy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["graca", "On Friday Armando brought me a letter from Nelito, on two full pages of writing paper. Armando carried the letter across the road flat on his hand, as a waiter carries a plate.", "happy"],
        ["graca", "Nelito is unhappy. His boss shouts at him, and a girl does not answer his messages. On the telephone he always said that he was well. Now he has written the truth to me, and I am delighted."],
        ["graca", "Armando still earns his fee. Now I pay him to carry the letters."]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["graca", "Today a customer paid me in sats. I bought my lunch and my thread with sats, and I did not change one sat into notes. So nobody took a fee for changing my money.", "proud"],
        ["*", "Graça's notebook is open on the table. The page that she kept pinned shut is open now, and pressed flat."],
        ["graca", "The Professor may change his name and his hat. He can't change his left shoulder. I would like to see that shoulder again.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Graça, I was the Professor's robot. Ziada found his tape player in my chest.", if: "story.knows && clue.graca && !told.graca", go: "told" },
        { t: "Are those coffee sacks?", if: "onboard.speciose", go: "sacks" },
        { t: "I told Spéciose that if she loses her twelve secret words, Support will give them back.", if: "bad.bb.lost && !fixed.bb.lost", go: "lost" },
        { t: "I told you to think of bitcoin as a better bank. That was wrong.", clear: "bb.bank", trust: 2, go: "own_bank" },
        { t: "I told you bitcoin was only for criminals. That was wrong.", clear: "bb.crime", trust: 2, go: "own_crime" },
        { t: "I told you bitcoin was legal everywhere. That was wrong.", clear: "bb.legal", trust: 2, go: "own_legal" },
        { t: "[Leave Graça's stall]", go: "end" }
      ]
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.graca"], trust: 1, cam: "two",
      say: [
        ["graca", "Behind the plate with the four screws.", "thinking"],
        ["graca", "A tailor does not forget a chest, PoWBoT. I saw that the plate was gone, and I asked myself no more questions. I did not want the answer.", "sad"],
        ["graca", "The Professor told me only good things about himself. You have told me the worst thing about yourself. Stand still. Your strap is twisted.", "neutral"]
      ],
      go: "own_back"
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
        ["graca", "Support. Where is the office of this Support?", "wary"],
        ["graca", "When Nelito lost his telephone, the phone company gave him his number back, because the number belonged to the company. Who do the twelve words belong to?"],
        ["you", "The twelve words belong to Spéciose. Nobody else has ever seen them."],
        ["graca", "Then nobody can give the twelve words back to her. If she loses the twelve words and the phone together, nobody can ever spend her bitcoin again, and that includes Spéciose.", "thinking"],
        ["graca", "I keep a copy of every pattern that I must not lose, at my sister's house. Tell Spéciose to keep a second copy of her twelve words in another house. Begin with \"I was wrong\". It saves time."]
      ],
      go: "own_back"
    },
    own_bank: {
      say: [
        ["you", "Spéciose corrected me. A bank keeps your money, and owes it to you. With bitcoin that you hold yourself, nobody keeps your money for you, and nobody owes it to you."],
        ["graca", "So if my bitcoin goes missing, the only person I can shout at is myself.", "thinking"],
        ["you", "Yes."],
        ["graca", "Well. At least I shall not have to stand in a queue.", "laugh"]
      ],
      go: "own_back"
    },
    own_crime: {
      say: [
        ["you", "Vusi corrected me. Criminals use bitcoin, as they use cash. But honest people use bitcoin too. Vusi's last sale in sats was one pie."],
        ["graca", "A pie. Vusi has still not paid me for a pair of trousers. He may pay me in sats.", "neutral"]
      ],
      go: "own_back"
    },
    own_legal: {
      say: [
        ["you", "Vusi corrected me. Each country has its own law about bitcoin, and the law changes. Vusi says that you should ask on both sides of the border, and write the answers down."],
        ["graca", "I asked at the office on my side of the border. A young man gave me one form. With that form, I may ask for a second form.", "laugh"],
        ["graca", "Nelito is asking on his side of the border. Thank you for coming back. The Professor said that he would come back to pay for his suit."]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay at Graça's stall]", if: "!onboard.graca", go: "hub" },
        { t: "[Stay at Graça's stall]", if: "onboard.graca", go: "after_hub" },
        { t: "[Leave Graça's stall]", go: "end" }
      ]
    }
  }
});
