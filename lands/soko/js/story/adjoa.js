// Adjoa, chop bar, Ghana. She gives orders and explains nothing. The robot on the stage never held anything, so she makes
// PoWBoT hold things: the barber's soup first, and at the end her blue tin.
SK.story.add("adjoa", {
  start: [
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
        ["adjoa", "Sit. You are frightening Mr Owusu, and he has not paid yet.", "wary"],
        ["you", "I can't eat. I am a robot."],
        ["adjoa", "Nobody said eat. Hold this bowl. It is the barber's soup, and the barber has not come for it.", "busy"],
        ["HAGGLE", "There are no prices on her board. She looks at the customer first, and then she decides the price."]
      ],
      ask: [
        { t: "[Hold the bowl with both hands]", go: "look", trust: 1 },
        { t: "While I hold the bowl, may I tell you about a better way to save money?", go: "sit_save", trust: -1 },
        { t: "When is the barber coming?", go: "sit_late" }
      ]
    },
    sit_save: {
      say: [["adjoa", "No. A man with a microphone has already told me about a better way to save. Hold the bowl.", "angry"]],
      go: "look"
    },
    sit_late: {
      say: [["adjoa", "He is not coming. Keep his soup warm.", "neutral"]],
      go: "look"
    },
    look: {
      say: [
        ["adjoa", "The robot on the stage never held anything. It stood beside the Professor, and it waved.", "thinking"],
        ["you", "I am holding this bowl."],
        ["adjoa", "So you are. Kofi! Sweep round the blue tin. Nobody moves that tin.", "busy"],
        ["you", "What is in the tin?"],
        ["adjoa", "Keep the bowl level."]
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
        ["adjoa", "Now she asks me about your bitcoin. If she put her money into bitcoin, who holds the lock?", "thinking"],
        ["LEDGER", "Nobody can lock up bitcoin that she holds herself."]
      ],
      ask: [
        { t: "She would never want her money back. The price of bitcoin only goes up.", as: "HYPE", if: "!bad.bb.up && !cleared.bb.up", bad: "bb.up", trust: -1, go: "q1_up" },
        { t: "Nobody. There is no lock. She can change her bitcoin back into notes the same day, if somebody will buy it.", trust: 1, go: "q1_yes" },
        { t: "Nobody, if she keeps the key herself. If a company keeps it for her, the company can make her wait.", need: "keys", trust: 2, go: "q1_key" },
        { t: "She should lock her bitcoin away herself, for years. Bitcoin is for people who can wait.", trust: -1, go: "q1_wait" },
        { t: "The lock makes no difference. By Christmas, bitcoin will be worth nothing.", as: "FUD", if: "!bad.bb.zero && !cleared.bb.zero", bad: "bb.zero", trust: -1, go: "q1_fud" }
      ]
    },
    q1_yes: {
      say: [
        ["adjoa", "And who buys her bitcoin?", "wary"],
        ["you", "Anybody who wants bitcoin. She gets the price of that day, high or low."]
      ],
      go: "q1_done"
    },
    q1_key: {
      say: [
        ["adjoa", "You have been up the steps to the coffee women.", "thinking"],
        ["you", "If she loses the key, nobody can get her bitcoin back for her."],
        ["adjoa", "She has never lost a key in her life. She has lost other things."]
      ],
      go: "q1_done"
    },
    q1_wait: {
      say: [["adjoa", "That is what the Professor told her. \"Madam, this is for people who can wait.\" Then he smiled at the people behind her.", "wary"]],
      go: "q1_done"
    },
    q1_up: {
      say: [
        ["adjoa", "Mr Owusu, did you hear? The price only goes up.", "wary"],
        ["adjoa", "The Professor said so, and a robot with your face waved beside him. Mzee Kito plays bao under the baobab. He was a teacher. Go and tell him that the price only goes up."]
      ],
      go: "q1_done"
    },
    q1_fud: {
      say: [["adjoa", "Who told you that? Can you see as far as Christmas? I can't see as far as tomorrow's fish. Go and tell the barber that bitcoin will be worth nothing. He likes an argument.", "angry"]],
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
        { t: "[Lift the blue tin for her]", if: "adjoa.paid", go: "tin" },
        { t: "I told you the price of bitcoin only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you bitcoin would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you she should put all her savings into bitcoin. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Count her clean bowls for her]", if: "trust.adjoa < 4 && !seen.adjoa.bowls", trust: 1, go: "bowls" },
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
      say: [["*", "You hold the soup. She serves four people, and looks at you twice."]],
      go: "hub"
    },

    // ---- The ladle, and the school fees --------------------------------------------------------------------------------
    fish: {
      learn: ["inflation"],
      say: [
        ["adjoa", "Mr Owusu, I have not made the fish smaller. Your notes buy less of it than they did last year.", "busy"],
        ["adjoa", "This ladle was my grandmother's. She sold one ladle of soup for one coin. My mother sold it for one note. I sell it for a handful of notes, and it is the same ladle.", "thinking"]
      ],
      go: "fees"
    },
    fees: {
      say: [
        ["adjoa", "The woman I know has to pay school fees in ten weeks, and she has saved only one third of the money. Every month her notes buy less. Somebody has told her to put her savings into bitcoin until the day she must pay. What do I tell her?", "wary"],
        ["LEDGER", "In the past, the price of bitcoin has fallen by half in less than ten weeks. It has also doubled."]
      ],
      ask: [
        { t: "Tell her to put all her savings into bitcoin. In ten weeks they could grow to pay the whole school fee.", as: "HYPE", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "fees_all" },
        { t: "Tell her no. In ten weeks her savings could be worth half as much.", trust: 1, go: "fees_no" },
        { t: "Tell her to put a little of her savings into bitcoin, and see what happens.", go: "fees_little" }
      ]
    },
    fees_no: {
      say: [["adjoa", "Then she keeps her savings in notes. The notes buy a little less every month, and she knows what she has.", "thinking"]],
      go: "fees_done"
    },
    fees_little: {
      say: [["adjoa", "A little of her savings. And on the day she must pay, does she tell the school that a little of the fee is missing?", "wary"]],
      go: "fees_done"
    },
    fees_all: {
      say: [
        ["adjoa", "All her savings. The Professor told her the same, and she did as he said.", "angry"],
        ["you", "I don't know why I said that."],
        ["adjoa", "I do. Somebody built you to say such things. Go up the steps to the coffee women, and say \"all your savings\" to Spéciose. Forty-one families give her their savings to keep."]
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
        ["you", "I can't eat it. I can carry it to somebody who can."],
        ["adjoa", "Hm. Ziada put a wallet on my phone when she mended the phone. I told her I would never open that wallet.", "thinking"],
        ["adjoa", "Tomorrow morning I pay Njeri for tomatoes and the fish woman for fish, and they want notes. If I take your sats, what do I do with them tonight?", "wary"]
      ],
      ask: [
        { t: "Keep the sats. In a year they may buy two bowls of soup.", trust: -1, go: "offer_keep" },
        { t: "I don't know. I only know that I can't pay you any other way.", go: "offer_true" },
        { t: "Spend the sats in the morning. Ask Njeri to take them for the tomatoes.", go: "offer_njeri" }
      ]
    },
    offer_keep: {
      say: [["adjoa", "And they may buy half a bowl. A man has already told me what my money will do in a year. Hold the bowl.", "angry"]],
      go: "hub"
    },
    offer_true: {
      say: [["adjoa", "Nor do I. Then we will both find out what your sats are good for.", "neutral"]],
      go: "pay"
    },
    offer_njeri: {
      say: [["adjoa", "Njeri will laugh at me. Then Ziada can have the sats. Ziada would take bottle tops, to see if they worked.", "neutral"]],
      go: "pay"
    },
    pay: {
      say: [
        ["adjoa", "One bowl. If your sats are worth nothing in the morning, I have lost one bowl of cold soup. I have typed in my price in notes, and the phone says seven hundred and sixty sats.", "neutral"],
        ["adjoa", "Read the bill before you pay. I would."],
        ["LOCK", "Read the name on the bill first. Then the number."]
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
        ["adjoa", "Seven hundred and sixty sats. They have come.", "thinking"],
        ["adjoa", "Kofi! Take this phone to Njeri. Ask her if she will take these sats for tomorrow's tomatoes. If she laughs, go on to Ziada.", "busy"],
        ["*", "Kofi runs off with her phone. She watches him until he is out of sight."]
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
        ["FUD", "Put the tin down. If we drop it, people will say that we stole it."]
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
        ["*", "She turns her back to the benches and takes the lid off. The tin is full of dry maize."],
        ["adjoa", "A year ago there were school fees in this tin, for my granddaughter Esi. I carried the tin up to the stage in my arms. I count everything twice. That day I counted once.", "sad"],
        ["adjoa", "The man in the white suit took the tin from me, and the robot beside him waved."],
        ["you", "Was I the robot beside him?"],
        ["adjoa", "That robot had your face, and it gave nothing back. You have just put my tin down where I told you.", "thinking"],
        ["you", "Then it was not me."],
        ["adjoa", "Hold the lid.", "neutral"]
      ],
      go: "tin_hub"
    },
    tin_hub: {
      ask: [
        { t: "Why is the tin full of maize?", once: true, go: "tin_maize" },
        { t: "Who else knows that the money is gone?", once: true, go: "tin_who" },
        { t: "How will you pay the school?", once: true, go: "tin_due" },
        { t: "[Offer her every sat on your phone]", as: "HYPE", once: true, go: "tin_give" },
        { t: "[Put the lid back on the tin]", go: "lantern" }
      ]
    },
    tin_maize: {
      say: [["adjoa", "My grandson Kofi shakes every tin that he is told to leave alone. So this tin must be heavy, and it must make a noise. I tried rice first. Rice was too quiet.", "neutral"]],
      go: "tin_hub"
    },
    tin_who: {
      say: [
        ["adjoa", "Only you. My daughter thinks this tin is full of money. Esi thinks so too.", "sad"],
        ["you", "Why did you show me?"],
        ["adjoa", "Because you can't tell anybody. Nobody listens to a robot with your face."]
      ],
      go: "tin_hub"
    },
    tin_due: {
      say: [
        ["adjoa", "Last term I sold my mother's cloth to Graça. I told her I was tired of the colour.", "sad"],
        ["adjoa", "For this term I have saved one third of the school fees. If I sell sixty bowls a day for ten weeks, I will have half of the fees."]
      ],
      go: "tin_hub"
    },
    tin_give: {
      say: [
        ["you", "Take these sats. There are thousands of them on this phone."],
        ["adjoa", "Whose are they?", "wary"],
        ["you", "Ziada's. She lent them to me."],
        ["adjoa", "Then you are being kind with Ziada's money. The Professor was kind with other people's money too. Put the phone away."]
      ],
      go: "tin_hub"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Chisomo comes up the path with a roll of orange stickers. Adjoa takes one, and sticks it on the front of her counter herself. She presses it flat twice."],
        ["adjoa", "Don't stand there, child. Go and tell Ziada that the sticker is up.", "busy"],
        ["*", "She pours the cold soup back into the pot, and fills the bowl again with fresh fufu."],
        ["adjoa", "The barber has not sat on that bench for a year. Every noon I fill his bowl, and every noon I pour it back. Take this bowl across to him.", "sad"],
        ["adjoa", "The bowl is mine. I count my bowls."],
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
        ["adjoa", "The B sticker is on every second stall, and now everybody is telling everybody what they lost to the Professor. I have only told a robot.", "thinking"],
        ["adjoa", "Take this ladle and stir the soup. Don't let it burn. I have to telephone my granddaughter, and I need both hands for the telephone."],
        ["*", "She holds the phone to her ear with both hands. You can hear only what Adjoa says."],
        ["adjoa", "Esi. Are you sitting down? Then sit on the bed.", "neutral"],
        ["adjoa", "No, nobody has died. Listen to me. The blue tin is full of maize, Esi. For a year it has been maize."],
        ["adjoa", "Because I gave the money to the man in the white suit. Yes. Me.", "sad"],
        ["adjoa", "Why are you laughing? Stop that. Now don't cry."],
        ["adjoa", "No. You will not leave that school. I have saved one third of the fees, and on Monday I am going to ask the school for more time. You may come and cook on Saturdays.", "angry"],
        ["*", "She puts the phone in her apron and takes the ladle back."],
        ["adjoa", "She asked me how many cups of maize are in the tin. Esi counts everything. I wonder who taught her that.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["adjoa", "Lift the tin again.", "neutral"],
        ["*", "The tin is lighter. Less maize slides about inside it, and paper rustles."],
        ["adjoa", "For every note that goes into the tin, a cup of maize comes out. Esi told me to do it that way, so that I can see how much money is still missing.", "thinking"],
        ["adjoa", "The school has given me until the end of term to pay. I have never asked anybody for more time before. I did not like asking."]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "What did Njeri say to my sats?", if: "onboard.njeri", once: true, go: "web_njeri" },
        { t: "What did Njeri say to my sats?", if: "!onboard.njeri", once: true, go: "web_none" },
        { t: "Who else pays you in sats?", if: "seen.adjoa.after_mid", once: true, go: "web_drivers" },
        { t: "[Hold out the barber's empty bowl]", if: "sunday.bowl && !seen.adjoa.bowl_back", go: "bowl_back" },
        { t: "Has the barber come back to your bench?", if: "sunday.soup && onboard.sunday", once: true, go: "web_sunday" },
        { t: "I told you the price of bitcoin only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you bitcoin would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you she should put all her savings into bitcoin. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Leave her to her pots]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["adjoa", "Njeri put my phone on her scale, and said it weighed the same as before. Then she took the sats.", "neutral"],
        ["adjoa", "Kofi told me the story twice. He did Njeri's voice."]
      ],
      go: "after_hub"
    },
    web_none: {
      say: [["adjoa", "Njeri laughed. So Kofi went on to Ziada, and Ziada gave him notes for the sats. Go and talk to Njeri.", "neutral"]],
      go: "after_hub"
    },
    web_drivers: {
      say: [
        ["adjoa", "Lorry drivers. The money on their phones stops at the border. They used to come with notes from three countries, and I could not make change. Half of the drivers ate somewhere else.", "busy"],
        ["adjoa", "On Wednesday the price of bitcoin fell in the night. In the morning my sats bought four tomatoes fewer, and nobody gave me those tomatoes back. Now I spend my sats the same day.", "wary"]
      ],
      go: "after_hub"
    },
    bowl_back: {
      say: [
        ["adjoa", "Washed. Sunday has never washed a bowl in his life. Who ate the soup?", "wary"],
        ["you", "He said that Baba Tunde was hungry."],
        ["adjoa", "Tunde did not wash that bowl either.", "thinking"],
        ["adjoa", "Keep the bowl. You are carrying Sunday's lunch tomorrow as well."]
      ],
      go: "after_hub"
    },
    web_sunday: {
      say: [
        ["adjoa", "At noon. He sat where you sat, and he ate, and he said nothing until the bowl was empty. I have never known Sunday to be quiet for so long.", "happy"],
        ["adjoa", "Then he paid in sats. He read my name off his phone, out loud, before he would press anything."]
      ],
      go: "after_hub"
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_up: {
      say: [
        ["you", "The price goes down as well. Mzee Kito kept me at his board until I stopped saying that it only goes up."],
        ["adjoa", "How long did he keep you?", "neutral"],
        ["you", "Until the shade of the baobab reached his board."],
        ["adjoa", "He kept my daughter until dark, once, because of fractions.", "laugh"]
      ],
      go: "own_back"
    },
    own_zero: {
      say: [
        ["you", "I don't know what bitcoin will be worth at Christmas. Nobody does."],
        ["adjoa", "My husband always knows when it will rain. He is always sure, and he is often wet.", "laugh"]
      ],
      go: "own_back"
    },
    own_allin: {
      say: [
        ["you", "Spéciose says that a person should put in only money that she could lose and still eat. I told you the opposite."],
        ["adjoa", "You went all the way up those steps to be told off by Spéciose. Then you came back to tell me.", "thinking"],
        ["adjoa", "The Professor's robot said the same words for three Saturdays."]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay]", if: "onboard.adjoa", go: "after_hub" },
        { t: "[Stay]", if: "!onboard.adjoa", go: "hub" },
        { t: "[Leave her to her pots]", go: "end" }
      ]
    }
  }
});
