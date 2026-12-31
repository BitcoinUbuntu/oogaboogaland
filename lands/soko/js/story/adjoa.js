// Adjoa, chop bar, Ghana. She gives orders and explains nothing. The robot on the stage never held anything, so she makes
// PoWBoT hold things: the barber's soup first, and at the end her blue tin.
// While a wrong claim told to Adjoa stands, she will not sell: the buy answer goes to a wait_ scene, which names the claim and who can put it right.
SK.story.add("adjoa", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after_end" },
    { if: "told.adjoa && !seen.adjoa.back", go: "back" },
    { if: "count.onboard == 7 && !seen.adjoa.eve", go: "eve" },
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
        ["you", "Good day. My name is PoWBoT."],
        ["adjoa", "Sit. You are frightening my customer, Mr Owusu, and he has not paid for his soup yet.", "wary"],
        ["you", "I can't eat. I am a robot."],
        ["adjoa", "Nobody told you to eat. Hold this bowl. It is soup for Sunday, the barber, and he has not come for it.", "busy"],
        ["HAGGLE", "Adjoa knows that Mr Owusu has not paid yet. She has still filled a bowl for the barber, and the barber is not even here."]
      ],
      ask: [
        { t: "[Hold the bowl with both hands]", go: "look", trust: 1 },
        { t: "While I hold the bowl, may I tell you about a better way to save money?", as: "HYPE", go: "sit_save", trust: -1 },
        { t: "When is the barber coming?", go: "sit_late" }
      ]
    },
    sit_save: {
      say: [["adjoa", "No. The Professor has already told this whole market about a better way to save money. He used a microphone. Keep the bowl level.", "angry"]],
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
        ["adjoa", "Yes, you are. That boy with the broom is my grandson, Kofi.", "busy"],
        ["*", "\"The Professor's robot had a P on its face,\" says Kofi. \"This robot has a B.\""],
        ["adjoa", "Kofi! Sweep round the blue tin. Nobody moves that tin.", "busy"],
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
        ["adjoa", "Now she asks me about your bitcoin. If she put her money into bitcoin, who could lock her money up?", "thinking"]
      ],
      ask: [
        { t: "The woman would never want her money back. The price of bitcoin only goes up.", if: "!bad.bb.up && !cleared.bb.up", bad: "bb.up", trust: -1, go: "q1_up" },
        { t: "Nobody. There is no lock. The woman can change her bitcoin back into notes on any day, if somebody will buy it.", trust: 1, go: "q1_yes" },
        { t: "Nobody, if the woman keeps the key to her bitcoin herself. If a company keeps the key for her, the company can make her wait.", need: "keys", trust: 2, go: "q1_key" },
        { t: "The woman should lock her bitcoin away herself, for years. Bitcoin is for people who can wait.", trust: -1, go: "q1_wait" },
        { t: "The lock makes no difference. By Christmas, bitcoin will be worth nothing.", if: "!bad.bb.zero && !cleared.bb.zero", bad: "bb.zero", trust: -1, go: "q1_fud" }
      ]
    },
    q1_yes: {
      say: [
        ["adjoa", "And who buys her bitcoin?", "wary"],
        ["you", "Anybody who wants bitcoin. People all over the world buy and sell bitcoin all day, and the price is whatever they pay each other. The woman gets the price of the day when she sells, high or low."],
        ["adjoa", "Like fish. Then the price may be low on the very day that she needs her money.", "thinking"]
      ],
      go: "q1_done"
    },
    q1_key: {
      say: [
        ["adjoa", "Spéciose taught you that. Nobody else in this market talks about keys.", "thinking"],
        ["you", "If the woman loses her key, nobody can get her bitcoin back for her."],
        ["adjoa", "This woman has never lost a key in her life. She has lost other things."]
      ],
      go: "q1_done"
    },
    q1_wait: {
      say: [["adjoa", "The Professor told her the same. \"Madam, Profcoin is for people who can wait.\" Then he smiled at the people behind her.", "wary"]],
      go: "q1_done"
    },
    q1_up: {
      say: [
        ["adjoa", "The Professor said the same about Profcoin, and a robot with your face waved beside him.", "wary"],
        ["adjoa", "Mzee Kito was a teacher. He plays a board game under the big baobab tree. Go and tell him that the price of bitcoin only goes up."]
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
        { t: "I would like to buy this soup. I can only pay in sats.", if: "adjoa.swing && !adjoa.paid && !bad.bb.up && !bad.bb.zero && !bad.bb.allin", minTrust: 4, go: "offer" },
        { t: "I would like to buy this soup. I can only pay in sats.", if: "adjoa.swing && !adjoa.paid && (fixed.bb.up || fixed.bb.zero || fixed.bb.allin)", go: "wait_own" },
        { t: "I would like to buy this soup. I can only pay in sats.", if: "adjoa.swing && !adjoa.paid && !(fixed.bb.up || fixed.bb.zero || fixed.bb.allin) && bad.bb.up", go: "wait_up" },
        { t: "I would like to buy this soup. I can only pay in sats.", if: "adjoa.swing && !adjoa.paid && !(fixed.bb.up || fixed.bb.zero || fixed.bb.allin) && !bad.bb.up && bad.bb.zero", go: "wait_zero" },
        { t: "I would like to buy this soup. I can only pay in sats.", if: "adjoa.swing && !adjoa.paid && !(fixed.bb.up || fixed.bb.zero || fixed.bb.allin) && !bad.bb.up && !bad.bb.zero && bad.bb.allin", go: "wait_allin" },
        { t: "[Lift the blue tin for Adjoa]", if: "adjoa.paid", go: "tin" },
        { t: "I told you the price of bitcoin only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you bitcoin would be worth nothing by Christmas. That was wrong.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you that the woman should put all her savings into bitcoin. That was wrong.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Count Adjoa's clean bowls]", if: "trust.adjoa < 4 && !seen.adjoa.bowls", trust: 1, go: "bowls" },
        { t: "[Fan the charcoal under Adjoa's pot]", if: "trust.adjoa < 4 && seen.adjoa.bowls", trust: 1, go: "quiet" },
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
      say: [["*", "You fan the charcoal. Adjoa serves four people, and she looks at you twice."]],
      go: "hub"
    },
    wait_own: {
      say: [["adjoa", "No. You went to ask, and you have not told me what you heard. Tell me first. The soup will keep.", "wary"]],
      go: "hub"
    },
    wait_up: {
      say: [["adjoa", "No. You said on my bench that the price of bitcoin only goes up. Go and say it to Mzee Kito, under the baobab. The soup will keep.", "wary"]],
      go: "hub"
    },
    wait_zero: {
      say: [["adjoa", "No. You said on my bench that bitcoin will be worth nothing by Christmas. Go and say it to Sunday, the barber. The soup will keep.", "wary"]],
      go: "hub"
    },
    wait_allin: {
      say: [["adjoa", "No. You said on my bench that a woman should put all her savings into bitcoin. Go and say it to Spéciose, at the coffee stall. The soup will keep.", "wary"]],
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
        { t: "Tell the woman to put all her savings into bitcoin. In ten weeks her savings could grow to pay the whole school fee.", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "fees_all" },
        { t: "Tell the woman no. In ten weeks her savings could be worth only half of what they are worth today.", if: "!bad.bb.up", trust: 1, go: "fees_no" },
        { t: "Tell the woman no. In ten weeks her savings could be worth only half of what they are worth today.", if: "bad.bb.up", go: "fees_turn" },
        { t: "Tell the woman to put a little of her savings into bitcoin, and see what happens.", go: "fees_little" }
      ]
    },
    fees_no: {
      say: [["adjoa", "Then she keeps her savings in notes. The notes buy a little less every month, but she knows how many notes she has.", "thinking"]],
      go: "fees_done"
    },
    fees_turn: {
      say: [["adjoa", "You told me that the price of bitcoin only goes up. Now you tell me that it can fall by half. I asked one robot, and I have two answers.", "wary"]],
      go: "fees_done"
    },
    fees_little: {
      say: [["adjoa", "A little of her savings. And on the day she must pay, does she tell the school that a little of the fee is missing?", "wary"]],
      go: "fees_done"
    },
    fees_all: {
      say: [
        ["adjoa", "All her savings! The Professor also told this woman to put in all her savings, and she did as he said.", "angry"],
        ["adjoa", "Somebody built you to say such things. Go up the steps to the coffee stall, and say \"all your savings\" to Spéciose. Forty-one families give her their savings to keep."]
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
        ["adjoa", "My granddaughter Esi put a bitcoin wallet on my phone in the school holidays. I told her that I would never open the wallet.", "thinking"],
        ["adjoa", "Tomorrow morning I pay the fish woman for fish and the charcoal man for charcoal, and both of them want notes. If I take your sats, what do I do with the sats tonight?", "wary"]
      ],
      ask: [
        { t: "Keep the sats. In a year they may buy two bowls of soup.", trust: -1, go: "offer_keep" },
        { t: "I don't know. I only know that I can't pay you any other way.", go: "offer_true" },
        { t: "Spend the sats in the morning. Ask Njeri to take them for the tomatoes.", go: "offer_njeri" }
      ]
    },
    offer_keep: {
      say: [["adjoa", "And in a year the sats may buy half a bowl. The Professor also told me what my money would do in a year.", "angry"]],
      go: "hub"
    },
    offer_true: {
      say: [["adjoa", "Nor do I. Then we will both find out what I can do with your sats.", "neutral"]],
      go: "pay"
    },
    offer_njeri: {
      say: [["adjoa", "Njeri may laugh at me. If she does, Ziada can have the sats. Ziada would take bottle tops as money, only to see what happened.", "neutral"]],
      go: "pay"
    },
    pay: {
      say: [
        ["adjoa", "One bowl. If your sats are worth nothing in the morning, I have lost one bowl of cold soup. I have typed in my price in notes, and the phone says seven hundred and sixty sats.", "neutral"],
        ["adjoa", "A bill will come to your phone. Read the bill before you pay. I would."]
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
        ["adjoa", "Seven hundred and sixty sats, and all of them are on my phone.", "thinking"],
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
        ["FUD", "Put the tin down. If you drop it, people will say that you stole it."]
      ],
      ask: [
        { t: "This tin is heavy! Is this where you keep your money?", once: true, trust: -1, go: "tin_loud" },
        { t: "[Put the tin on the counter and say nothing]", trust: 1, go: "tin_open" },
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
        { t: "Who else has seen inside this tin?", once: true, go: "tin_who" },
        { t: "How will you pay the school?", once: true, go: "tin_due" },
        { t: "[Offer Adjoa every sat on your phone]", once: true, go: "tin_give" },
        { t: "[Put the lid back on the tin]", if: "onboard.njeri", go: "kofi_njeri" },
        { t: "[Put the lid back on the tin]", if: "!onboard.njeri", go: "kofi_ziada" },
        { t: "[Hold the lid, and wait]", go: "tin_wait" }
      ]
    },
    tin_maize: {
      say: [["adjoa", "My grandson Kofi shakes every tin that he is told to leave alone. So this tin must feel as heavy as a tin of money, and it must make a noise. I tried rice first. Rice was too quiet.", "neutral"]],
      go: "tin_hub"
    },
    tin_who: {
      say: [
        ["adjoa", "Nobody. Half the market saw me carry this tin up to the stage, and they think that I gave the Professor a little, as they did. My daughter thinks that the tin is still full of money. Esi thinks so too.", "sad"],
        ["you", "Why did you show the maize to me?"],
        ["adjoa", "Because you can't tell anybody. Nobody listens to a robot with your face."]
      ],
      go: "tin_hub"
    },
    tin_due: {
      say: [
        ["adjoa", "Last term I sold my mother's cloth to Graça, the tailor. I told her that I was tired of the colour.", "sad"],
        ["adjoa", "For this term I have saved one third of the school fees. If I sell sixty bowls a day for ten weeks, I will have half of the fees in total."]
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
    tin_wait: {
      say: [["adjoa", "The lid goes on the tin, PoWBoT. It is not a hat.", "neutral"]],
      go: "tin_hub"
    },
    kofi_njeri: {
      say: [
        ["*", "Kofi runs back with Adjoa's phone, and with a bag of tomatoes."],
        ["adjoa", "Njeri took my sats for tomatoes. Then your sats are money in this market. Chisomo! Bring me a sticker.", "thinking"]
      ],
      go: "lantern"
    },
    kofi_ziada: {
      say: [
        ["*", "Kofi runs back with Adjoa's phone, and with banknotes in his other hand."],
        ["adjoa", "Njeri laughed, and Ziada gave him notes for the sats. One woman who will change my sats is enough to begin with. Chisomo! Bring me a sticker.", "thinking"]
      ],
      go: "lantern"
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Adjoa takes the sticker from Chisomo, and she puts it up herself."],
        ["*", "Then she pours the cold soup back into the pot, and she fills the bowl again with hot soup and fresh fufu."],
        ["adjoa", "Sunday, the barber, has not sat on my bench for a year. Every noon I fill his bowl, and every noon I pour his soup back into the pot. Take this bowl across the market to him.", "sad"],
        ["adjoa", "The bowl is mine. Bring it back. I count my bowls."],
        ["+", "bowl"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [["adjoa", "PoWBoT. Sit. Mr Owusu is not frightened of you any more, and he has paid for his soup.", "neutral"]],
      go: "after_hub"
    },
    // The last evening. She means to pay Dr Goodwill's fee, and she tells nobody.
    eve: {
      say: [
        ["adjoa", "PoWBoT. Don't sit. I am closing early, because I have something to do at the stage tonight.", "neutral"],
        ["*", "The blue tin stands on the bench beside her, with a roll of banknotes on its lid. Adjoa counts the banknotes, and then she counts them again."]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["adjoa", "PoWBoT. Sit.", "neutral"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["adjoa", "People on my benches have begun to say what they lost to the Professor. Every one of them says \"a little\". I have told only a robot.", "thinking"],
        ["adjoa", "Take this ladle and stir the soup. Don't let it burn. I have to telephone my granddaughter, and I need both hands for the telephone."],
        ["*", "Adjoa holds the phone to her ear with both hands. You can hear only her side of the talk."],
        ["adjoa", "Esi. Are you sitting down? Then sit on the bed.", "neutral"],
        ["adjoa", "No, nobody has died. Listen to me. The blue tin is full of maize, Esi. For a year it has been maize."],
        ["adjoa", "Because I gave the money to the Professor. Yes. Me.", "sad"],
        ["adjoa", "Why are you laughing? Stop that. Now don't cry."],
        ["adjoa", "No. You will not leave that school. I have saved one third of the fees, and I am going to ask the school for more time to pay. You may come and cook on Saturdays.", "angry"],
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
        { t: "[Think about telling Adjoa what you were]", if: "story.knows && !told.adjoa && !story.done", go: "tell" },
        { t: "Does Njeri take your sats?", if: "onboard.njeri", once: true, go: "web_njeri" },
        { t: "Who else pays you in sats?", once: true, go: "web_drivers" },
        { t: "[Hold out the barber's empty bowl]", if: "sunday.bowl && !seen.adjoa.bowl_back && !story.done", go: "bowl_back" },
        { t: "Has Sunday come back to your bench?", if: "seen.adjoa.bowl_back && onboard.sunday && !story.done", once: true, go: "web_sunday" },
        { t: "[Leave Adjoa's chop bar]", go: "end" }
      ]
    },
    web_njeri: {
      say: [["adjoa", "Njeri takes my sats. Kofi says that she made a joke first, with her scale. He will not tell me the joke. He says that it was not funny.", "neutral"]],
      go: "after_hub"
    },
    web_drivers: {
      say: [
        ["adjoa", "The lorry drivers. They used to pay me with notes from three countries, and I never had the right change.", "busy"],
        ["adjoa", "One night the price of bitcoin fell. In the morning my sats bought four tomatoes fewer, and nobody gave me those tomatoes back. Now I spend my sats on the day that I earn them.", "wary"]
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
        ["adjoa", "No. But his bowl comes back washed, and today Baba Tunde brought a message with the bowl. Sunday will cut Kofi's hair for nothing.", "thinking"],
        ["adjoa", "Sunday cuts hair for nothing when he owes a person money. He does not owe me money. I think that the haircut is for the soup. I have told Kofi to go."]
      ],
      go: "after_hub"
    },

    // ---- After the last evening -----------------------------------------------------------------------------------------
    after_end: {
      say: [
        ["*", "Sunday is sitting on Adjoa's bench, with a bowl of soup in front of him."],
        ["adjoa", "For a year, nobody told me that my soup needs salt. Now Sunday tells me every noon. PoWBoT, sit.", "neutral"]
      ],
      go: "after_hub"
    },
    after_secret: {
      say: [
        ["*", "Adjoa is pouring dry maize into her blue tin. She shuts the lid when she sees you."],
        ["adjoa", "The bench is for customers.", "sad"]
      ],
      end: true
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.adjoa"], trust: -1, cam: "close",
      say: [
        ["*", "Adjoa puts down the ladle."],
        ["adjoa", "I showed you my maize. I have shown nobody else. And all that time you were the robot that waved at me.", "sad"],
        ["you", "I did not know what I was, until Ziada showed me."],
        ["*", "Adjoa turns her back, and she goes on cooking. She does not tell you to sit."]
      ],
      end: true
    },
    tell: {
      say: [
        ["UBUNTU", "Adjoa showed you what is in her tin. She has not shown anybody else."],
        ["FUD", "She carried that tin up to the stage, and a robot waved at her. You were the robot."]
      ],
      ask: [
        { t: "Adjoa, the robot that waved when the Professor took your tin was me.", go: "told" },
        { t: "[Say nothing today]", go: "after_hub" }
      ]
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
        ["you", "The price of bitcoin goes down as well as up. Mzee Kito says that a rare thing has a price only while somebody wants to buy it."],
        ["adjoa", "Mzee Kito was my daughter's teacher. Once he kept her at school until dark, until she could do fractions. He let you go early.", "laugh"]
      ],
      go: "hub"
    },
    own_zero: {
      say: [
        ["you", "I don't know what bitcoin will be worth at Christmas. Nobody does."],
        ["adjoa", "My husband always says that he knows when it will rain. He is always sure, and he often comes home wet.", "laugh"]
      ],
      go: "hub"
    },
    own_allin: {
      say: [
        ["you", "Spéciose says that a person should put into bitcoin only money that she could lose and still eat. I told you the opposite."],
        ["adjoa", "You went all the way up the steps to the coffee stall, and Spéciose told you that you were wrong. Then you came back to tell me.", "thinking"],
        ["adjoa", "Sit down. You have walked enough."]
      ],
      go: "hub"
    },
  }
});
