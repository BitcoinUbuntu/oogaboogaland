// Adjoa, chop bar, Ghana. She gives orders and explains nothing. The robot on the stage never held anything, so she makes
// PoWBoT hold things: the barber's soup first, and at the end her blue tin.
SK.story.add("adjoa", {
  start: [
    { if: "told.adjoa && !seen.adjoa.back", go: "back" },
    { if: "onboard.adjoa && count.onboard >= 6 && seen.adjoa.after_mid && !seen.adjoa.after_late", go: "after_late" },
    { if: "onboard.adjoa && count.onboard >= 3 && seen.adjoa.after && !seen.adjoa.after_mid", go: "after_mid" },
    { if: "onboard.adjoa && seen.adjoa.after", go: "after_again" },
    { if: "onboard.adjoa", go: "after" },
    { if: "adjoa.paid", go: "again_tin" },
    { if: "met.adjoa", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.adjoa"], cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["adjoa", "Sit. You are frightening my customer, Mr Owusu, and he has not paid for his soup yet.", "wary"],
        ["you", "I can't eat. I am a robot."],
        ["adjoa", "Nobody told you to eat. Hold this bowl. It is soup for Sunday, the barber, and he has not come for it.", "busy"],
        ["HAGGLE", "Adjoa writes no prices on her board. She looks at the customer first, and then she decides the price."]
      ],
      ask: [
        { t: "[Hold the bowl with both hands]", go: "look", trust: 1 },
        { t: "While I hold the bowl, may I tell you about a better way to save money?", go: "sit_save", trust: -1 },
        { t: "When is the barber coming?", go: "sit_late" }
      ]
    },
    sit_save: {
      say: [["adjoa", "No. The Professor has already told me about a better way to save, with a microphone. Hold the bowl.", "angry"]],
      go: "look"
    },
    sit_late: {
      say: [["adjoa", "The barber is not coming. He has not come for a year. Keep his soup warm.", "neutral"]],
      go: "look"
    },
    look: {
      say: [
        ["adjoa", "The robot on the stage never held anything. It stood beside the Professor, and it waved.", "thinking"],
        ["you", "I am holding this bowl."],
        ["adjoa", "So you are. That boy with the broom is my grandson, Kofi. Kofi! Sweep round the blue tin. Nobody moves that tin.", "busy"],
        ["you", "What is in the tin?"],
        ["adjoa", "Keep the bowl straight, or the soup will spill."]
      ],
      go: "q1"
    },
    again: {
      say: [["adjoa", "You. Sit. The soup is where you left it.", "busy"]],
      go: "hub"
    },
    again_tin: {
      say: [["adjoa", "You. Sit down. This time, don't shout.", "wary"]],
      go: "hub"
    },

    // ---- Crypto got here first: who holds the lock? --------------------------------------------------------------------
    q1: {
      say: [
        ["adjoa", "A woman I know gave her savings to the Professor. He told her that her savings were locked up for ninety days, and she was glad. She thought a lock was a safe thing.", "neutral"],
        ["adjoa", "Now she asks me about your bitcoin. If she put her money into bitcoin, who could lock her money up?", "thinking"],
        ["LEDGER", "Nobody can lock up bitcoin that a person holds herself."]
      ],
      ask: [
        { t: "The woman would never want her money back. The price of bitcoin only goes up.", as: "HYPE", if: "!bad.bb.up && !cleared.bb.up", bad: "bb.up", trust: -1, go: "q1_up" },
        { t: "Nobody. There is no lock. The woman can change her bitcoin back into notes on any day, if somebody will buy it.", trust: 1, go: "q1_yes" },
        { t: "Nobody, if the woman keeps the key to her bitcoin herself. If a company keeps the key for her, the company can make her wait.", need: "keys", trust: 2, go: "q1_key" },
        { t: "The woman should lock her bitcoin away herself, for years. Bitcoin is for people who can wait.", trust: -1, go: "q1_wait" },
        { t: "The lock makes no difference. By Christmas, bitcoin will be worth nothing.", as: "FUD", if: "!bad.bb.zero && !cleared.bb.zero", bad: "bb.zero", trust: -1, go: "q1_fud" }
      ]
    },
    q1_yes: {
      say: [
        ["adjoa", "And who buys her bitcoin?", "wary"],
        ["you", "Anybody who wants bitcoin. The woman gets the price of the day when she sells, high or low."]
      ],
      go: "q1_done"
    },
    q1_key: {
      say: [
        ["adjoa", "You have been talking to Spéciose, up at the coffee stall.", "thinking"],
        ["you", "If the woman loses her key, nobody can get her bitcoin back for her."],
        ["adjoa", "This woman has never lost a key in her life. She has lost other things."]
      ],
      go: "q1_done"
    },
    q1_wait: {
      say: [["adjoa", "The Professor told her the same. \"Madam, Golden Block is for people who can wait.\" Then he smiled at the people behind her.", "wary"]],
      go: "q1_done"
    },
    q1_up: {
      say: [
        ["adjoa", "Mr Owusu, did you hear? The price of bitcoin only goes up.", "wary"],
        ["adjoa", "The Professor said the same about Golden Block, and a robot with your face waved beside him. Mzee Kito was a teacher. He plays a board game under the big baobab tree. Go and tell him that the price of bitcoin only goes up."]
      ],
      go: "q1_done"
    },
    q1_fud: {
      say: [["adjoa", "Who told you that? Do you know what will happen at Christmas? I don't know what the fish will cost tomorrow. Go and tell Sunday, the barber, that bitcoin will be worth nothing. He likes an argument.", "angry"]],
      go: "q1_done"
    },
    q1_done: {
      set: ["adjoa.crypto"],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Go on holding the soup]", if: "!adjoa.swing", go: "fish" },
        { t: "I would like to buy this soup. I can only pay in sats.", if: "adjoa.swing && !adjoa.paid", minTrust: 4, go: "offer" },
        { t: "[Lift the blue tin for Adjoa]", if: "adjoa.paid", go: "tin" },
        { t: "I told you the price of bitcoin only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you bitcoin would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you that the woman should put all her savings into bitcoin. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Count Adjoa's clean bowls]", if: "trust.adjoa < 4 && !seen.adjoa.bowls", trust: 1, go: "bowls" },
        { t: "[Hold the soup and keep quiet]", if: "trust.adjoa < 4 && seen.adjoa.bowls", trust: 1, go: "quiet" },
        { t: "[Give the bowl back and leave]", go: "end" }
      ]
    },
    bowls: {
      say: [
        ["you", "Twenty-seven bowls. Twenty-eight."],
        ["adjoa", "Twenty-nine. Kofi is sitting on a bowl. Count again.", "neutral"]
      ],
      go: "hub"
    },
    quiet: {
      say: [["*", "You hold the soup. Adjoa serves four people, and she looks at you twice."]],
      go: "hub"
    },

    // ---- The ladle, and the school fees --------------------------------------------------------------------------------
    fish: {
      learn: ["inflation"],
      say: [
        ["adjoa", "Mr Owusu, I have not made the fish smaller. Your banknotes buy less fish than they bought last year.", "busy"],
        ["adjoa", "This ladle was my grandmother's. She sold one ladle of soup for one coin. My mother sold one ladle of soup for one note. I sell one ladle of soup for a handful of notes, and it is the same ladle.", "thinking"]
      ],
      go: "fees"
    },
    fees: {
      say: [
        ["adjoa", "The woman I know has to pay school fees in ten weeks, and she has saved only one third of the money. Every month her notes buy less. Somebody has told her to put her savings into bitcoin until the day she must pay. What do I tell her?", "wary"],
        ["LEDGER", "In the past, the price of bitcoin has fallen by half in less than ten weeks. The price has also doubled in that time."]
      ],
      ask: [
        { t: "Tell the woman to put all her savings into bitcoin. In ten weeks her savings could grow to pay the whole school fee.", as: "HYPE", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "fees_all" },
        { t: "Tell the woman no. In ten weeks her savings could be worth only half of what they are worth today.", trust: 1, go: "fees_no" },
        { t: "Tell the woman to put a little of her savings into bitcoin, and see what happens.", go: "fees_little" }
      ]
    },
    fees_no: {
      say: [["adjoa", "Then she keeps her savings in notes. The notes buy a little less every month, but she knows how many notes she has.", "thinking"]],
      go: "fees_done"
    },
    fees_little: {
      say: [["adjoa", "A little of her savings. And on the day she must pay, does she tell the school that a little of the fee is missing?", "wary"]],
      go: "fees_done"
    },
    fees_all: {
      say: [
        ["adjoa", "All her savings! The Professor also told her to put in all her savings, and she did as he said.", "angry"],
        ["you", "I should not have said \"all\"."],
        ["adjoa", "No, you should not. Somebody built you to say such things. Go up the steps to the coffee stall, and say \"all your savings\" to Spéciose. Forty-one families give her their savings to keep."]
      ],
      go: "fees_done"
    },
    fees_done: {
      set: ["adjoa.swing"], learn: ["volatility"],
      go: "hub"
    },

    // ---- One bowl -------------------------------------------------------------------------------------------------------
    offer: {
      cam: "two",
      say: [
        ["adjoa", "A robot, buying soup.", "wary"],
        ["you", "I can't eat the soup. I can carry it to somebody who can."],
        ["adjoa", "Hm. Ziada put a bitcoin wallet on my phone when she mended it. I told her that I would never open the wallet.", "thinking"],
        ["adjoa", "Tomorrow morning I pay Njeri for tomatoes and the fish woman for fish, and both of them want notes. If I take your sats, what do I do with the sats tonight?", "wary"]
      ],
      ask: [
        { t: "Keep the sats. In a year they may buy two bowls of soup.", trust: -1, go: "offer_keep" },
        { t: "I don't know. I only know that I can't pay you any other way.", go: "offer_true" },
        { t: "Spend the sats in the morning. Ask Njeri to take them for the tomatoes.", go: "offer_njeri" }
      ]
    },
    offer_keep: {
      say: [["adjoa", "And in a year the sats may buy half a bowl. The Professor also told me what my money would do in a year. Hold the bowl.", "angry"]],
      go: "hub"
    },
    offer_true: {
      say: [["adjoa", "Nor do I. Then we will both find out what I can do with your sats.", "neutral"]],
      go: "pay"
    },
    offer_njeri: {
      say: [["adjoa", "Njeri will laugh at me. If she does, Ziada can have the sats. Ziada would take bottle tops as money, only to see what happened.", "neutral"]],
      go: "pay"
    },
    pay: {
      say: [
        ["adjoa", "One bowl. If your sats are worth nothing in the morning, I have lost one bowl of cold soup. I have typed in my price in notes, and the phone says seven hundred and sixty sats.", "neutral"],
        ["adjoa", "A bill will come to your phone. Read the bill before you pay. I would."],
        ["LOCK", "Read the name on the bill first. Then read the number of sats."]
      ],
      phone: { kind: "invoice", to: "Adjoa's Chop Bar", for: "Fufu and light soup, 1 bowl", sats: 760, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [["adjoa", "You said no. The soup will not get cheaper.", "wary"]],
      go: "hub"
    },
    paid: {
      set: ["adjoa.paid"],
      say: [
        ["adjoa", "Seven hundred and sixty sats. The sats have come to my phone.", "thinking"],
        ["adjoa", "Kofi! Take this phone to Njeri. Ask her if she will take these sats for tomorrow's tomatoes. If she laughs, take the phone on to Ziada, and ask her for notes.", "busy"],
        ["*", "Kofi runs off with Adjoa's phone. Adjoa watches him until he is out of sight."]
      ],
      go: "tin"
    },

    // ---- The blue tin ----------------------------------------------------------------------------------------------------
    tin: {
      cam: "close",
      say: [
        ["adjoa", "Now. Put the soup down, and lift the blue tin on to the counter for me.", "neutral"],
        ["*", "The tin is heavy. Something dry slides about inside it."],
        ["STATIC", "Coins do not slide like that.", "keep"],
        ["FUD", "Put the tin down. If you drop it, people will say that you stole it."]
      ],
      ask: [
        { t: "This tin is heavy! Is this where you keep your money?", as: "HYPE", once: true, trust: -1, go: "tin_loud" },
        { t: "[Put the tin on the counter and say nothing]", as: "UBUNTU", trust: 1, go: "tin_open" },
        { t: "Shall I put the tin back?", go: "tin_back" }
      ]
    },
    tin_loud: {
      say: [
        ["*", "Mr Owusu turns round on his bench. So does the woman beside him."],
        ["adjoa", "It is a tin of beans. Put it down. You may go.", "angry"]
      ],
      end: true
    },
    tin_back: {
      say: [["adjoa", "I have put that tin back every night for a year. Leave it on the counter.", "sad"]],
      go: "tin_open"
    },
    tin_open: {
      set: ["clue.adjoa"],
      say: [
        ["*", "Adjoa turns her back to the benches and takes the lid off. The tin is full of dry maize."],
        ["adjoa", "A year ago there were school fees in this tin, for my granddaughter Esi. I carried the tin up to the stage in my arms. I count everything twice. That day I counted the money only once.", "sad"],
        ["adjoa", "The Professor had eaten at my bench every day for three weeks, and he had washed his own bowl. He knew Esi's name. He took the tin from me with both hands, and the robot beside him waved."],
        ["adjoa", "That robot had your face, and it gave nothing back. You have just put my tin down where I told you. Hold the lid.", "thinking"]
      ],
      go: "tin_hub"
    },
    tin_hub: {
      ask: [
        { t: "Why is the tin full of maize?", once: true, go: "tin_maize" },
        { t: "Who else knows that the money is gone?", once: true, go: "tin_who" },
        { t: "How will you pay the school?", once: true, go: "tin_due" },
        { t: "[Offer Adjoa every sat on your phone]", as: "HYPE", once: true, go: "tin_give" },
        { t: "[Put the lid back on the tin]", go: "lantern" }
      ]
    },
    tin_maize: {
      say: [["adjoa", "My grandson Kofi shakes every tin that he is told to leave alone. So this tin must feel as heavy as a tin of money, and it must make a noise. I tried rice first. Rice was too quiet.", "neutral"]],
      go: "tin_hub"
    },
    tin_who: {
      say: [
        ["adjoa", "Only you. My daughter thinks this tin is full of money. Esi thinks so too.", "sad"],
        ["you", "Why did you show the maize to me?"],
        ["adjoa", "Because you can't tell anybody. Nobody listens to a robot with your face."]
      ],
      go: "tin_hub"
    },
    tin_due: {
      say: [
        ["adjoa", "Last term I sold my mother's cloth to Graça, the tailor. I told her that I was tired of the colour.", "sad"],
        ["adjoa", "For this term I have saved one third of the school fees. If I sell sixty bowls a day for ten weeks, I will have half of the fees."]
      ],
      go: "tin_hub"
    },
    tin_give: {
      say: [
        ["you", "Take these sats. There are thousands of them on this phone."],
        ["adjoa", "Whose sats are they?", "wary"],
        ["you", "The sats are Ziada's. She lent them to me."],
        ["adjoa", "Then you are being kind with Ziada's money. The Professor was kind with other people's money too. Put the phone away."]
      ],
      go: "tin_hub"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Chisomo, the boy who sells airtime, comes up the path with a roll of orange stickers. Adjoa takes one sticker, and sticks it on the front of her counter herself. She presses the sticker flat twice."],
        ["adjoa", "Don't stand there, Chisomo. Go and tell Ziada that my sticker is up.", "busy"],
        ["*", "Adjoa pours the cold soup back into the pot, and she fills the bowl again with hot soup and fresh fufu."],
        ["adjoa", "Sunday, the barber, has not sat on my bench for a year. Every noon I fill his bowl, and every noon I pour his soup back into the pot. Take this bowl across the market to him.", "sad"],
        ["adjoa", "The bowl is mine. Bring it back. I count my bowls."],
        ["+", "bowl"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [["adjoa", "Good morning, PoWBoT. Sit.", "neutral"]],
      go: "after_hub"
    },
    after_again: {
      say: [["adjoa", "PoWBoT. Sit.", "neutral"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["adjoa", "The orange sticker is on half the stalls, and now people are telling each other what they lost to the Professor. I have told only a robot.", "thinking"],
        ["adjoa", "Take this ladle and stir the soup. Don't let it burn. I have to telephone my granddaughter, and I need both hands for the telephone."],
        ["*", "Adjoa holds the phone to her ear with both hands. You can hear only her side of the talk."],
        ["adjoa", "Esi. Are you sitting down? Then sit on the bed.", "neutral"],
        ["adjoa", "No, nobody has died. Listen to me. The blue tin is full of maize, Esi. For a year it has been maize."],
        ["adjoa", "Because I gave the money to the Professor. Yes. Me.", "sad"],
        ["adjoa", "Why are you laughing? Stop that. Now don't cry."],
        ["adjoa", "No. You will not leave that school. I have saved one third of the fees, and on Monday I am going to ask the school for more time to pay. You may come and cook on Saturdays.", "angry"],
        ["*", "Adjoa puts the phone in her apron and takes the ladle back."],
        ["adjoa", "Esi asked me how many cups of maize are in the tin. Esi counts everything. She learnt that from her grandmother.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["adjoa", "Lift the tin again.", "neutral"],
        ["*", "The tin is lighter. Less maize slides about inside it, and banknotes rustle."],
        ["adjoa", "For every note that goes into the tin, a cup of maize comes out. Esi told me to do it that way, so that I can see how much money is still missing.", "thinking"],
        ["adjoa", "The school has given me until the end of term to pay. I have never asked anybody for more time before. I did not like asking."]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Adjoa, I was the Professor's robot. Ziada found his tape player in my chest.", if: "story.knows && !told.adjoa", go: "told" },
        { t: "Did Njeri take the sats that I paid you?", if: "onboard.njeri", once: true, go: "web_njeri" },
        { t: "Did Njeri take the sats that I paid you?", if: "!onboard.njeri", once: true, go: "web_none" },
        { t: "Who else pays you in sats?", if: "seen.adjoa.after_mid", once: true, go: "web_drivers" },
        { t: "[Hold out the barber's empty bowl]", if: "sunday.bowl && !seen.adjoa.bowl_back", go: "bowl_back" },
        { t: "Has Sunday come back to your bench?", if: "sunday.soup && onboard.sunday", once: true, go: "web_sunday" },
        { t: "I told you the price of bitcoin only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you bitcoin would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you that the woman should put all her savings into bitcoin. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Leave Adjoa's chop bar]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["adjoa", "Njeri put my phone on her scale, and she said that sats weigh nothing. Then she took the sats.", "neutral"],
        ["adjoa", "Kofi told me the story twice. He spoke in Njeri's voice."]
      ],
      go: "after_hub"
    },
    web_none: {
      say: [["adjoa", "Njeri laughed. So Kofi took the phone on to Ziada, and Ziada gave him notes for the sats. Go and talk to Njeri.", "neutral"]],
      go: "after_hub"
    },
    web_drivers: {
      say: [
        ["adjoa", "Lorry drivers pay me in sats. Their phone money does not work on this side of the border. They used to come with notes from three countries, and I had no change to give them. Half of the drivers ate somewhere else.", "busy"],
        ["adjoa", "On Wednesday the price of bitcoin fell in the night. In the morning my sats bought four tomatoes fewer, and nobody gave me those tomatoes back. Now I spend my sats on the day that I earn them.", "wary"]
      ],
      go: "after_hub"
    },
    bowl_back: {
      say: [
        ["adjoa", "This bowl has been washed. Sunday the barber has never washed a bowl in his life. Who ate the soup?", "wary"],
        ["you", "Sunday said that his customer, Baba Tunde, was hungry."],
        ["adjoa", "Baba Tunde did not wash that bowl either.", "thinking"],
        ["adjoa", "Keep the bowl. You are carrying Sunday's lunch tomorrow as well."]
      ],
      go: "after_hub"
    },
    web_sunday: {
      say: [
        ["adjoa", "Sunday came at noon. He sat where you sat, and he ate, and he said nothing until the bowl was empty. I have never known Sunday to be quiet for so long.", "happy"],
        ["adjoa", "Then he paid in sats. He read my name off the bill, out loud, before he paid."]
      ],
      go: "after_hub"
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.adjoa"], trust: -1, cam: "close",
      say: [
        ["*", "Adjoa puts down the ladle."],
        ["adjoa", "I carried my tin up to that stage, and you waved at me.", "sad"],
        ["you", "My arm waved. Somebody had stopped me from thinking."],
        ["adjoa", "Go. I have to cook.", "angry"]
      ],
      end: true
    },
    back: {
      trust: 2,
      say: [
        ["adjoa", "Sit.", "neutral"],
        ["*", "Adjoa puts a bowl of hot soup into your hands."],
        ["adjoa", "The robot on the stage never held anything. You have held my soup, my tin and my secret. Hold the bowl straight.", "thinking"]
      ],
      end: true
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_up: {
      say: [
        ["you", "The price of bitcoin goes down as well. Mzee Kito kept me at his game board until I stopped saying that the price only goes up."],
        ["adjoa", "How long did he keep you?", "neutral"],
        ["you", "Most of the afternoon."],
        ["adjoa", "He was my daughter's teacher. Once he kept her at school until dark, until she could do fractions.", "laugh"]
      ],
      go: "own_back"
    },
    own_zero: {
      say: [
        ["you", "I don't know what bitcoin will be worth at Christmas. Nobody does."],
        ["adjoa", "My husband always says that he knows when it will rain. He is always sure, and he often comes home wet.", "laugh"]
      ],
      go: "own_back"
    },
    own_allin: {
      say: [
        ["you", "Spéciose says that a person should put into bitcoin only money that she could lose and still eat. I told you the opposite."],
        ["adjoa", "You went all the way up the steps to the coffee stall, and Spéciose told you that you were wrong. Then you came back to tell me.", "thinking"],
        ["adjoa", "The Professor's robot said \"Trust the block\" Saturday after Saturday, and it never once came back to say that it was wrong."]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay]", if: "onboard.adjoa", go: "after_hub" },
        { t: "[Stay]", if: "!onboard.adjoa", go: "hub" },
        { t: "[Leave Adjoa's chop bar]", go: "end" }
      ]
    }
  }
});
