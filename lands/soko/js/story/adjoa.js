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
        ["adjoa", "Sit. You are frightening Mr Owusu.", "wary"],
        ["you", "I can't eat. I am a robot."],
        ["adjoa", "Nobody said eat. Hold this. It is the barber's soup, and the barber has not come for it.", "busy"],
        ["HAGGLE", "There are no prices on her board. She looks at the customer first, and then she decides."]
      ],
      ask: [
        { t: "[Hold the bowl with both hands]", go: "look", trust: 1 },
        { t: "While I hold it, may I tell you about a better way to save money?", go: "sit_save", trust: -1 },
        { t: "When is the barber coming?", go: "sit_late" }
      ]
    },
    sit_save: {
      say: [["adjoa", "No. A man with a microphone has already told me about a better way to save. Hold the bowl.", "angry"]],
      go: "look"
    },
    sit_late: {
      say: [["adjoa", "He is not coming. Keep it warm.", "neutral"]],
      go: "look"
    },
    look: {
      say: [
        ["adjoa", "The robot on that stage never held one thing. It stood beside the Professor, and it waved.", "thinking"],
        ["you", "I am holding this."],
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
      say: [["adjoa", "You. Sit down. This time keep your voice inside you.", "wary"]],
      go: "hub"
    },

    // ---- Crypto got here first: who holds the lock? --------------------------------------------------------------------
    q1: {
      say: [
        ["adjoa", "A woman I know gave her savings to that Professor. He told her they were locked up for ninety days, and she was glad. She thought a lock was a safe thing.", "neutral"],
        ["adjoa", "She asks me about your bitcoin. If she put her money into that, who holds the lock?", "thinking"],
        ["LEDGER", "Nobody can lock up bitcoin that she holds herself."]
      ],
      ask: [
        { t: "She would never want it back. The price only goes up.", as: "HYPE", if: "!bad.bb.up && !cleared.bb.up", bad: "bb.up", trust: -1, go: "q1_up" },
        { t: "Nobody. There is no lock. She can change it back into notes the same day, if somebody will buy it.", trust: 1, go: "q1_yes" },
        { t: "Nobody, if she keeps the key herself. If a company keeps it for her, the company can make her wait.", need: "keys", trust: 2, go: "q1_key" },
        { t: "She should lock it away herself, for years. Bitcoin is for people who can wait.", trust: -1, go: "q1_wait" },
        { t: "It makes no difference. By Christmas it will be worth nothing.", as: "FUD", if: "!bad.bb.zero && !cleared.bb.zero", bad: "bb.zero", trust: -1, go: "q1_fud" }
      ]
    },
    q1_yes: {
      say: [
        ["adjoa", "And who buys it from her?", "wary"],
        ["you", "Anybody who wants bitcoin. She gets that day's price, whatever it is."]
      ],
      go: "q1_done"
    },
    q1_key: {
      say: [
        ["adjoa", "You have been up the steps to the coffee women.", "thinking"],
        ["you", "If she loses the key, nobody can open it for her."],
        ["adjoa", "She has never lost a key in her life. She has lost other things."]
      ],
      go: "q1_done"
    },
    q1_wait: {
      say: [["adjoa", "That is what he told her. \"Madam, this is for people who can wait.\" Then he smiled at the people behind her.", "wary"]],
      go: "q1_done"
    },
    q1_up: {
      say: [
        ["adjoa", "Mr Owusu, did you hear? It only goes up.", "wary"],
        ["adjoa", "The Professor said that, and a robot with that face waved beside him. Mzee Kito plays bao under the baobab. He was a teacher. Go and say it to him."]
      ],
      go: "q1_done"
    },
    q1_fud: {
      say: [["adjoa", "Who told you that? Can you see as far as Christmas? I can't see as far as tomorrow's fish. Go and say it to the barber. He likes an argument.", "angry"]],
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
        { t: "I told you the price only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you she should put in all of it. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Count her clean bowls for her]", if: "trust.adjoa < 4 && !seen.adjoa.bowls", trust: 1, go: "bowls" },
        { t: "[Hold the soup and keep quiet]", if: "trust.adjoa < 4 && seen.adjoa.bowls", trust: 1, go: "quiet" },
        { t: "[Give the bowl back and leave]", go: "end" }
      ]
    },
    bowls: {
      say: [
        ["you", "Twenty-seven. Twenty-eight."],
        ["adjoa", "Twenty-nine. Kofi is sitting on one. Count again.", "neutral"]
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
        ["adjoa", "The woman I know has school fees to pay in ten weeks, and she has a third of them. Every month her notes buy less. Somebody has told her to put that third into bitcoin until the day. What do I tell her?", "wary"],
        ["LEDGER", "Bitcoin's price has fallen by half in less than ten weeks before now. It has also doubled."]
      ],
      ask: [
        { t: "Tell her to put in all of it. In ten weeks a third could be the whole fee.", as: "HYPE", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "fees_all" },
        { t: "Tell her no. In ten weeks it could be worth half.", trust: 1, go: "fees_no" },
        { t: "Tell her to put in a little, and see how it goes.", go: "fees_little" }
      ]
    },
    fees_no: {
      say: [["adjoa", "Then she keeps it in notes. She loses a little every month, and she knows what she has.", "thinking"]],
      go: "fees_done"
    },
    fees_little: {
      say: [["adjoa", "A little of a third. And on the day, does she tell the school that a little is missing?", "wary"]],
      go: "fees_done"
    },
    fees_all: {
      say: [
        ["adjoa", "All of it. The Professor told her that, and she did it.", "angry"],
        ["you", "I don't know why I said that."],
        ["adjoa", "I do. Somebody built you to say it. Go up the steps to the coffee women and say it to Spéciose. Forty-one families give her their savings to keep."]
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
        ["adjoa", "Hm. Ziada put a wallet on my phone when she mended it. I told her I would never open it.", "thinking"],
        ["adjoa", "Tomorrow morning I pay Njeri for tomatoes and the fish woman for fish, and they want notes. If I take your sats, what do I do with them tonight?", "wary"]
      ],
      ask: [
        { t: "Keep them. In a year they may buy two bowls.", trust: -1, go: "offer_keep" },
        { t: "I don't know. I only know that I can't pay you any other way.", go: "offer_true" },
        { t: "Spend them in the morning. Ask Njeri to take them for the tomatoes.", go: "offer_njeri" }
      ]
    },
    offer_keep: {
      say: [["adjoa", "And they may buy half of one. I have had a man tell me what my money will do in a year. Hold the bowl.", "angry"]],
      go: "hub"
    },
    offer_true: {
      say: [["adjoa", "No. Nor do I. Then we will both find out.", "neutral"]],
      go: "pay"
    },
    offer_njeri: {
      say: [["adjoa", "Njeri will laugh at me. Then Ziada can have them. Ziada would take bottle tops, to see if they worked.", "neutral"]],
      go: "pay"
    },
    pay: {
      say: [
        ["adjoa", "One bowl. If your sats are worth nothing in the morning, I have lost cold soup. I have typed in my price, and the phone says seven hundred and sixty.", "neutral"],
        ["adjoa", "Read it before you pay. I would."],
        ["LOCK", "The name first. Then the number."]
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
        ["adjoa", "Seven hundred and sixty. It has come.", "thinking"],
        ["adjoa", "Kofi! Take this phone to Njeri. Ask her if she will take these for tomorrow's tomatoes. If she laughs, go on to Ziada.", "busy"],
        ["*", "The boy runs off with her phone. She watches him out of sight."]
      ],
      go: "tin"
    },

    // ---- The blue tin ----------------------------------------------------------------------------------------------------
    tin: {
      cam: "close",
      say: [
        ["adjoa", "Now. Put the soup down, and lift that blue tin on to the counter for me.", "neutral"],
        ["*", "The tin is heavy. Something dry slides about inside it."],
        ["STATIC", "Coins do not slide like that.", "keep"],
        ["FUD", "Put it down. If we drop it, they will say that we stole it."]
      ],
      ask: [
        { t: "This is heavy! Is this where you keep your money?", as: "HYPE", once: true, trust: -1, go: "tin_loud" },
        { t: "[Put the tin on the counter and say nothing]", as: "UBUNTU", trust: 1, go: "tin_open" },
        { t: "Shall I put it back?", go: "tin_back" }
      ]
    },
    tin_loud: {
      say: [
        ["*", "Mr Owusu turns round on his bench. So does the woman beside him."],
        ["adjoa", "It is beans. Put it down. You may go.", "angry"]
      ],
      end: true
    },
    tin_back: {
      say: [["adjoa", "I have put it back every night for a year. Leave it there.", "sad"]],
      go: "tin_open"
    },
    tin_open: {
      set: ["clue.adjoa"],
      say: [
        ["*", "She turns her back to the benches and takes the lid off. The tin is full of dry maize."],
        ["adjoa", "A year ago there were school fees in this tin, for my granddaughter Esi. I carried it up to that stage in my arms. I count everything twice. That day I counted once.", "sad"],
        ["adjoa", "The man in the white suit took it from me, and the robot beside him waved."],
        ["you", "Did I take it from you?"],
        ["adjoa", "It had your face, and it gave nothing back. You have just put my tin down where I told you.", "thinking"],
        ["you", "Then it was not me."],
        ["adjoa", "Hold the lid.", "neutral"]
      ],
      go: "tin_hub"
    },
    tin_hub: {
      ask: [
        { t: "Why is it full of maize?", once: true, go: "tin_maize" },
        { t: "Who else knows?", once: true, go: "tin_who" },
        { t: "How will you pay the school?", once: true, go: "tin_due" },
        { t: "[Offer her every sat on your phone]", as: "HYPE", once: true, go: "tin_give" },
        { t: "[Put the lid back on the tin]", go: "lantern" }
      ]
    },
    tin_maize: {
      say: [["adjoa", "My grandson shakes every tin that he is told to leave alone. So it must be heavy, and it must make a noise. I tried rice first. Rice was too quiet.", "neutral"]],
      go: "tin_hub"
    },
    tin_who: {
      say: [
        ["adjoa", "You. My daughter thinks this tin is full. Esi thinks it is full.", "sad"],
        ["you", "Why did you show me?"],
        ["adjoa", "Because you can't tell anybody. Nobody listens to that face."]
      ],
      go: "tin_hub"
    },
    tin_due: {
      say: [
        ["adjoa", "Last term I sold my mother's cloth to Graça. I told her I was tired of the colour.", "sad"],
        ["adjoa", "For this term I have a third. Sixty bowls a day for ten weeks will make it a half."]
      ],
      go: "tin_hub"
    },
    tin_give: {
      say: [
        ["you", "Take these. There are thousands of sats on this phone."],
        ["adjoa", "Whose are they?", "wary"],
        ["you", "Ziada's. She lent them to me."],
        ["adjoa", "Then you are being kind with Ziada's money. I have met that before. Put the phone away."]
      ],
      go: "tin_hub"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Chisomo comes up the path with a roll of orange stickers. Adjoa takes one, and sticks it on the front of her counter herself. She presses it flat twice."],
        ["adjoa", "Don't stand there, child. Go and tell Ziada.", "busy"],
        ["*", "She pours the cold soup back into the pot, and fills the bowl again with fresh fufu."],
        ["adjoa", "The barber has not sat on that bench for a year. Every noon I fill his bowl, and every noon I pour it back. Take it across to him.", "sad"],
        ["adjoa", "The bowl is mine. I count them."],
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
        ["adjoa", "That B is on every second stall, and now everybody is telling everybody what they lost. I have only told a robot.", "thinking"],
        ["adjoa", "Take this ladle and stir. Don't let it burn. I have to telephone my granddaughter, and I need both hands for it."],
        ["*", "She holds the phone to her ear with both hands. You can only hear her side."],
        ["adjoa", "Esi. Are you sitting down? Then sit on the bed.", "neutral"],
        ["adjoa", "No, nobody has died. Listen to me. The blue tin. It is maize, Esi. For a year it has been maize."],
        ["adjoa", "Because I gave the money to the man in the white suit. Yes. Me.", "sad"],
        ["adjoa", "Why are you laughing? Stop that. Now don't cry."],
        ["adjoa", "No. You will not leave that school. I have a third, and on Monday I am going to ask them for time. You may come and cook on Saturdays.", "angry"],
        ["*", "She puts the phone in her apron and takes the ladle back."],
        ["adjoa", "She asked me how many cups of maize it was. She counts everything. I don't know where she gets it.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["adjoa", "Lift the tin again.", "neutral"],
        ["*", "It is lighter. Less maize slides about inside it, and paper rustles."],
        ["adjoa", "For every note that goes in, a cup of maize comes out. Esi told me to do it that way, so that I can see how far there is to go.", "thinking"],
        ["adjoa", "The school has given me until the end of term. I have never asked anybody for time before. I did not like it."]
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
        { t: "I told you the price only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you she should put in all of it. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Leave her to her pots]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["adjoa", "She put my phone on her scale, and said it weighed the same as before. Then she took them.", "neutral"],
        ["adjoa", "Kofi told me twice. He did her voice."]
      ],
      go: "after_hub"
    },
    web_none: {
      say: [["adjoa", "She laughed. So Kofi went on to Ziada, and Ziada gave him notes. Go and talk to Njeri.", "neutral"]],
      go: "after_hub"
    },
    web_drivers: {
      say: [
        ["adjoa", "Lorry drivers. The money on their phones stops at the border. They used to come with notes from three countries, and I could not make change. Half of them ate somewhere else.", "busy"],
        ["adjoa", "On Wednesday the price fell in the night. In the morning my sats bought four tomatoes fewer, and nobody gave them back. Now I spend them the same day.", "wary"]
      ],
      go: "after_hub"
    },
    bowl_back: {
      say: [
        ["adjoa", "Washed. Sunday has never washed a bowl in his life. Who ate it?", "wary"],
        ["you", "He said that Baba Tunde was hungry."],
        ["adjoa", "Tunde did not wash that bowl either.", "thinking"],
        ["adjoa", "Keep it. You are carrying his lunch tomorrow as well."]
      ],
      go: "after_hub"
    },
    web_sunday: {
      say: [
        ["adjoa", "At noon. He sat where you sat, and he ate, and he said nothing for the whole bowl. For Sunday that is a long speech.", "happy"],
        ["adjoa", "Then he paid in sats. He read my name off his phone, out loud, before he would press anything."]
      ],
      go: "after_hub"
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_up: {
      say: [
        ["you", "It goes down as well. Mzee Kito kept me until I stopped saying it."],
        ["adjoa", "How long?", "neutral"],
        ["you", "Until the shade of the baobab reached his board."],
        ["adjoa", "He kept my daughter until dark, once. Over fractions.", "laugh"]
      ],
      go: "own_back"
    },
    own_zero: {
      say: [
        ["you", "I don't know what it will be worth at Christmas. Nobody does."],
        ["adjoa", "My husband is like that about rain. He is always sure, and he is often wet.", "laugh"]
      ],
      go: "own_back"
    },
    own_allin: {
      say: [
        ["you", "Spéciose says only what a person could lose and still eat. I told you the opposite."],
        ["adjoa", "You went all the way up those steps to be told off by Spéciose. Then you came back to tell me.", "thinking"],
        ["adjoa", "That thing on the stage said the same words for three Saturdays."]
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
