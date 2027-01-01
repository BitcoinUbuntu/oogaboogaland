// Njeri, vegetables, Kenya. She talks while she serves, and PoWBoT holds the bags. Her phone already takes money,
// so she wants to know what sats are for. Bosco the lorry driver is her answer: his money stops at the border.
// She decides at once that PoWBoT is a different robot, and she says so to her whole queue.
SK.story.add("njeri", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after_end" },
    { if: "told.njeri && !seen.njeri.back", go: "back" },
    { if: "count.onboard == 7 && !seen.njeri.eve", go: "eve" },
    { if: "onboard.njeri && count.onboard >= 6 && seen.njeri.after_mid && !seen.njeri.after_late", go: "after_late" },
    { if: "onboard.njeri && count.onboard >= 3 && seen.njeri.after && !seen.njeri.after_mid", go: "after_mid" },
    { if: "onboard.njeri && seen.njeri.after", go: "after_again" },
    { if: "onboard.njeri", go: "after" },
    { if: "met.njeri", go: "again" },
    { if: "ziada.called", go: "first_heard" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.njeri"], cam: "wide",
      say: [
        ["you", "Good day. My name is PoWBoT."],
        ["njeri", "Two kilos of onions for Mama Achieng. Hold your bag open, Mama. Wider.", "busy"]
      ],
      go: "onions"
    },
    first_heard: {
      set: ["met.njeri"], cam: "wide",
      say: [
        ["you", "Good day. My name is PoWBoT."],
        ["njeri", "I know your name. You shouted it at the bread man, and everybody on this road heard. Hold your bag open, Mama Achieng. Wider.", "busy"]
      ],
      go: "onions"
    },
    onions: {
      say: [
        ["njeri", "You, the robot. You are standing on my onions.", "wary"],
        ["HAGGLE", "Nine people are waiting in Njeri's queue. Every minute that you stand on her onions costs her money."]
      ],
      ask: [
        { t: "[Get off the onions and hold the next bag open]", go: "bag", trust: 1 },
        { t: "I would like to talk to you about bitcoin.", go: "cold" },
        { t: "Everybody! Who wants a faster way to pay?", as: "HYPE", go: "loud", trust: -1 }
      ]
    },
    bag: {
      say: [
        ["njeri", "The robot has hands, and it uses them. My nephew has two hands as well, and I have never seen them do any work.", "laugh"],
        ["UBUNTU", "Njeri looks at your hands and your wheels. She has not looked at your face once."]
      ],
      go: "wheels"
    },
    cold: {
      say: [["njeri", "The last robot with your face sold this market a coin called Profcoin. Carrots! Who asked for carrots?", "wary"]],
      go: "wheels"
    },
    loud: {
      say: [["njeri", "Mama Achieng, did you hear? The robot wants to be faster than you. Stand over there, robot, where the onions are not.", "wary"]],
      go: "wheels"
    },
    wheels: {
      say: [
        ["njeri", "Two men used to carry the Professor's robot past this stall every Saturday, like a wardrobe. That robot could wave, and it could do nothing else.", "thinking"],
        ["njeri", "Mama Achieng, look at this robot's hands. This is not the Professor's robot. Next customer!", "busy"],
        ["HAGGLE", "Njeri's scale weighs fairly. But she puts one soft tomato at the bottom of every bag."]
      ],
      ask: [
        { t: "[Hold the next bag open, and say nothing]", go: "crypto" },
        { t: "Ziada gave me my wheels. I can't tell you what I was before.", if: "!story.knows", go: "wheels_honest" },
        { t: "Njeri, I was that robot. I found out at Ziada's bench. Two men carried me, because I had no wheels then.", if: "story.knows && !told.njeri", go: "told" }
      ]
    },
    wheels_honest: {
      say: [["njeri", "And your hands? Did Ziada give you those as well? That robot never held a bag in its life. Next customer!", "busy"]],
      go: "crypto"
    },
    again: {
      say: [["njeri", "You again. Stand where the onions are not.", "busy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Hold the next bag open]", if: "!njeri.crypto", go: "crypto" },
        { t: "[Hold the next bag open]", if: "njeri.crypto && !njeri.want", go: "want" },
        { t: "[Hold the next bag open]", if: "njeri.want && !seen.njeri.light_end", go: "light" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "seen.njeri.light_end && !bad.bb.free && !bad.bb.late && !bad.bb.anon", minTrust: 4, go: "pay" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "seen.njeri.light_end && (fixed.bb.free || fixed.bb.late || fixed.bb.anon)", go: "wait_own" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "seen.njeri.light_end && !(fixed.bb.free || fixed.bb.late || fixed.bb.anon) && bad.bb.free", go: "wait_free" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "seen.njeri.light_end && !(fixed.bb.free || fixed.bb.late || fixed.bb.anon) && !bad.bb.free && bad.bb.late", go: "wait_late" },
        { t: "I would like to buy a bag of tomatoes and onions, and pay in sats.", if: "seen.njeri.light_end && !(fixed.bb.free || fixed.bb.late || fixed.bb.anon) && !bad.bb.free && !bad.bb.late && bad.bb.anon", go: "wait_anon" },
        { t: "I told you bitcoin payments are always free. That was wrong.", clear: "bb.free", trust: 2, go: "own_free" },
        { t: "I told you it was too late for people like us to get any bitcoin. That was wrong.", clear: "bb.late", trust: 2, go: "own_late" },
        { t: "I told you nobody can trace a bitcoin payment. That was wrong.", clear: "bb.anon", trust: 2, go: "own_anon" },
        { t: "[Shell peas for her]", if: "trust.njeri < 4 && !seen.njeri.peas", trust: 1, go: "peas" },
        { t: "[Carry a sack of cabbages to the counter]", if: "trust.njeri < 4 && seen.njeri.peas", trust: 1, go: "heavy" },
        { t: "[Leave Njeri's stall]", go: "end" }
      ]
    },
    wait_own: {
      say: [["njeri", "You went to ask, and you have not told me the answer. Tell me the answer first. Then you can buy.", "busy"]],
      go: "hub"
    },
    wait_free: {
      say: [["njeri", "I don't sell to a customer who owes me an answer. You told me that bitcoin payments are always free. Go and say \"free\" to Vusi, at the grill. Next!", "busy"]],
      go: "hub"
    },
    wait_late: {
      say: [["njeri", "I don't sell to a customer who owes me an answer. You told me that people like us are too late for bitcoin. Go and tell Mzee Kito, under the baobab. Next!", "busy"]],
      go: "hub"
    },
    wait_anon: {
      say: [["njeri", "I don't sell to a customer who owes me an answer. You told me that nobody can trace a bitcoin payment. Go and ask Mulenga, at the radio stall. Next!", "busy"]],
      go: "hub"
    },
    peas: {
      say: [["njeri", "You may eat a pea now and then, you know. No? You can't eat? Then the best job in the market is wasted on you.", "happy"]],
      go: "hub"
    },
    heavy: {
      say: [["njeri", "Put the sack down there. A little to the left. If you had come with a leaflet, I would have thrown it at you. But I respect a robot that carries cabbages.", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: why is this not just the next coin? --------------------------------------------------
    crypto: {
      say: [
        ["njeri", "First it was the Professor and his Profcoin. Then a boy came selling a coin with a picture of a dog on it. Then the boy's cousin came, and his coin had a different dog. All three were called crypto.", "busy"],
        ["njeri", "Now you come with bitcoin. Why is bitcoin not just the next dog coin?", "thinking"]
      ],
      ask: [
        { t: "Because the people who run bitcoin are honest.", trust: -1, go: "crypto_no" },
        { t: "Maybe it is. And it is too late for people like us anyway. The people who came early have all the bitcoin.", if: "!bad.bb.late && !cleared.bb.late", bad: "bb.late", trust: -1, go: "crypto_fud" },
        { t: "Because nobody can make extra bitcoin. The Professor could make more Profcoin whenever he liked, and the boy could make more dog coins.", trust: 1, go: "crypto_yes" },
        { t: "Because bitcoin is the biggest coin, and the biggest coin is the safest.", trust: -1, go: "crypto_hype" }
      ]
    },
    crypto_yes: {
      say: [
        ["njeri", "If I could print onions, nobody would pay me for one. But the boy said the same about his dog coin. How would I check?", "thinking"],
        ["you", "Bitcoin has one record of every payment and every coin. Thousands of people keep a copy of that record, and anybody may keep one."],
        ["njeri", "Anybody. Then Mulenga at the radio stall will want one. He checked my scale once, for nothing, because he could not walk past it. If Mulenga counts your coins, and he tells me that the count is right, I will believe Mulenga."],
        ["njeri", "I am still not buying any bitcoin. Hold this bag.", "busy"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["njeri", "The Professor said the same about Profcoin. Honest people, he said. He had a photograph of them.", "wary"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["njeri", "The boy's cousin said that his dog coin was the biggest and the safest.", "wary"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["njeri", "People like us? Then why are you standing at my stall?", "angry"],
        ["njeri", "Go and tell Mzee Kito, the old teacher under the baobab, that it is too late. He is eighty-one, and last week he planted a mango tree.", "wary"]
      ],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["njeri.crypto"],
      go: "hub"
    },

    // ---- What is it for? ---------------------------------------------------------------------------------------------
    want: {
      say: [
        ["njeri", "Watch. This customer sends me money from her phone. My phone buzzes, and I give her the bag. It takes eight seconds.", "proud"],
        ["njeri", "With the same phone I send money to my mother, in her village. She has the money before I have tied the knot in the bag. So what are your sats for?", "busy"]
      ],
      ask: [
        { t: "Phone money is the old way. Bitcoin is the new way.", go: "want_new" },
        { t: "Sats are for a customer whose phone money does not work on this side of the border.", need: "border", go: "want_border", trust: 2 },
        { t: "For a customer with a phone number in this country, sats are not much use.", go: "want_honest", trust: 1 },
        { t: "Bitcoin is private. Nobody can ever trace a payment.", if: "!bad.bb.anon && !cleared.bb.anon", bad: "bb.anon", trust: -1, go: "anon" }
      ]
    },
    want_honest: {
      say: [
        ["HYPE", "What are you doing? Njeri asked what sats are for, and you told her \"not much use\"!"],
        ["njeri", "Then why are you in my queue?", "laugh"],
        ["you", "Ziada told me to buy one thing from each of the seven traders."],
        ["njeri", "Ziada. Hm.", "thinking"]
      ],
      go: "bosco"
    },
    want_border: {
      say: [["njeri", "You have been talking to Graça. Her son works across the border.", "laugh"]],
      go: "bosco"
    },
    want_new: {
      say: [["njeri", "New is not a reason. My grandmother sold greens on this spot, and people still eat greens.", "wary"]],
      go: "bosco"
    },
    anon: {
      say: [["njeri", "Nobody, ever? Then no customer could ever prove that she had paid me. I don't like that at all. Mulenga at the radio stall reads about bitcoin every night. Go and ask him if it is true.", "wary"]],
      go: "bosco"
    },
    bosco: {
      set: ["njeri.want"],
      say: [
        ["*", "Njeri takes a roll of banknotes out of her apron. They are a different colour from her other banknotes."],
        ["njeri", "These notes are from Bosco. He drives the coffee lorry down from the hills across the border, and every Thursday he buys thirty onions from me. His phone money does not work on this side of the border, so he pays me with notes from his country.", "busy"],
        ["njeri", "A man at the gate changes those notes for me, and he keeps a part of the money for himself. He buys his lunch with what he keeps from my onions.", "angry"],
        ["njeri", "Twice Bosco has held out his phone and said, \"Sats?\" Twice I have said no.", "thinking"]
      ],
      go: "hub"
    },

    // ---- Being paid: whose phone to look at, what it costs, and where the sats can go ---------------------------------
    light: {
      cam: "wide",
      say: [["njeri", "Suppose that I say yes to Bosco. He holds up his phone, and his phone has a green tick on it. \"Paid, Mama Njeri,\" he says. Do I give him the onions?", "busy"], ["FUD", "A green tick! Anybody can draw a green tick."]],
      ask: [
        { t: "Yes. If Bosco's phone says \"paid\", the sats are yours.", trust: -1, go: "light_tick" },
        { t: "Look at your own phone. If your own phone shows the sats, you have been paid.", trust: 1, go: "light_right" },
        { t: "Yes. If the payment went wrong, the bitcoin company would pay you back.", go: "light_company" }
      ]
    },
    light_right: {
      say: [["njeri", "Good. A boy showed me a green tick once, with phone money. He had made the picture at home.", "laugh"]],
      go: "light_cost"
    },
    light_tick: {
      say: [
        ["njeri", "A boy showed me a green tick once, with phone money. He had made the picture at home. I chased him across the railway, as far as the pump.", "wary"],
        ["you", "Then look at your own phone, and never at Bosco's phone."]
      ],
      go: "light_cost"
    },
    light_company: {
      say: [
        ["njeri", "Which company? Where is its office? With phone money I know the office. I have shouted in that office.", "wary"],
        ["you", "Bitcoin has no office. So look at your own phone. If your own phone shows the sats, you have been paid."]
      ],
      go: "light_cost"
    },
    light_cost: {
      say: [
        ["njeri", "And if Bosco's sats get lost between his phone and mine?", "busy"],
        ["you", "Then the payment fails, and Bosco still has his sats. All of the sats reach your phone, or none of them leave his."],
        ["you", "Bitcoin has a slow way to pay, which takes about ten minutes, and a quick way for stalls. The quick way is called Lightning."],
        ["njeri", "I don't care what it is called. I keep the onions until my own wallet shows the sats. Now, what does a payment cost, and who pays?", "thinking"]
      ],
      ask: [
        { t: "You would pay the cost, out of the onion money.", go: "cost_you" },
        { t: "Nothing. Bitcoin payments are always free.", if: "!bad.bb.free && !cleared.bb.free", bad: "bb.free", trust: -1, go: "free" },
        { t: "Bosco pays the cost. The fee is usually very small. I can't promise that the fee is nothing.", go: "cost_right", trust: 1 }
      ]
    },
    free: {
      say: [
        ["njeri", "Always free? The man at the gate says that his price is \"almost free\".", "wary"],
        ["njeri", "Vusi at the grill used to sell card machines. Go and say \"free\" to him. I want to see his face.", "laugh"]
      ],
      go: "light_end"
    },
    cost_right: {
      say: [
        ["njeri", "Is the fee smaller than the lunch of the man at the gate?", "wary"],
        ["you", "Much smaller. On Bosco's thirty onions, the fee would usually not buy one onion. Some wallets also charge the person who is paid, mostly the first time. Ask your nephew about yours."],
        ["njeri", "You tell me what you can't promise. The man at the gate has never done that.", "neutral"]
      ],
      go: "light_end"
    },
    cost_you: {
      say: [
        ["njeri", "Then I am paying to be paid. The man at the gate makes me do that already.", "angry"],
        ["you", "I said that wrongly. Bosco pays the fee for sending, and the fee is usually very small. Some wallets also charge the person who is paid, mostly the first time. Ask your nephew about yours."],
        ["njeri", "Decide what is true before you speak. I have a queue.", "busy"]
      ],
      go: "light_end"
    },
    light_end: {
      learn: ["lightning"],
      say: [
        ["njeri", "One more question. Bosco pays me in sats. What do I do with sats?", "busy"],
        ["you", "You can spend the sats at any stall with an orange sticker. Ziada changes sats into notes for the lorry drivers, but she is one woman with one tin."],
        ["njeri", "Then I will count the orange stickers before I take many sats. Are you buying anything, robot, or do you only hold bags?", "thinking"]
      ],
      go: "hub"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["njeri", "My nephew put a bitcoin wallet on this phone last year, to show me how clever he is. It is the only work that I have ever seen his two hands do.", "neutral"],
        ["*", "Njeri weighs a bag of tomatoes and onions. She lays the soft tomato on top of the bag, where you can see it. When the scale has stopped, she adds one more onion."],
        ["njeri", "The phone says four hundred and twenty sats. One bag is not much to lose. Pay, robot.", "happy"]
      ],
      phone: { kind: "invoice", to: "Njeri Greens", for: "Tomatoes and onions, 1 bag", sats: 420, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["njeri", "No? The bill has my name, my onions and my price on it, and the robot says no.", "laugh"],
        ["you", "I was being careful."],
        ["njeri", "Be careful faster. There is a woman behind you with a baby.", "busy"]
      ],
      go: "hub"
    },
    paid: {
      cam: "close",
      say: [
        ["njeri", "There. My phone buzzed, and my wallet shows four hundred and twenty sats. I counted two seconds. A payment with my phone money takes eight.", "thinking"],
        ["njeri", "On Thursday Bosco will hold out his phone and say \"Sats?\", and I will say yes, for ten of his thirty onions. He pays for the other twenty onions in notes, until I have spent his first sats myself.", "proud"],
        ["+", "greens"]
      ],
      go: "hush"
    },
    hush: {
      set: ["clue.njeri"],
      say: [
        ["njeri", "Wait. Nobody is in my queue. That never happens.", "sad"],
        ["njeri", "In his first week here, the Professor bought four mangoes from me. He called me Mama Njeri, as my own customers do, and he asked about my mother's bad knee. Then he argued over the price of one mango. Here was a man who said he could double money every thirty days, and he fought me over one mango."],
        ["njeri", "I laughed about the mango all afternoon, and I told nobody. I had a queue."],
        ["njeri", "On the Professor's last Saturday, people walked past this stall to the stage, carrying their savings. One woman carried a blue tin in both arms. She buys her tomatoes from me. I said good morning to her, and nothing else.", "sad"]
      ],
      ask: [
        { t: "You can tell people now, about the four mangoes.", go: "lantern" },
        { t: "You didn't rob those people.", go: "lantern_kind" },
        { t: "[Hold the next bag open]", go: "lantern_bag" }
      ]
    },
    lantern_kind: {
      say: [["njeri", "I know who robbed those people. I saw that the Professor was a cheat, and I went on weighing onions.", "sad"]],
      go: "lantern"
    },
    lantern_bag: {
      say: [["njeri", "There is nobody to fill that bag. You may put it down.", "neutral"]],
      go: "lantern"
    },
    lantern: {
      say: [
        ["*", "Njeri looks at your face, for the first time."],
        ["njeri", "Good day, PoWBoT.", "neutral"],
        ["njeri", "I am not going to stand on a stage and tell people about the mangoes. I will tell them over this counter, one customer at a time, with their change.", "thinking"],
        ["njeri", "Chisomo! Bring a sticker, and put it where the queue can see it. No, Mama Achieng, the sticker does not mean a discount. Next!", "happy"]
      ],
      go: "stuck"
    },
    stuck: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Chisomo brings the sticker, and a parcel with your name on it. In the parcel are a yellow bow tie and a message: \"For the robot on Ziada's bench, to wear when people are looking. From a friend.\""],
        ["you", "I have no neck."],
        ["chiso", "Then I will keep the bow tie for you. The parcel came on the night bus. A banknote was pinned to it, for me, and somebody had folded the banknote as small as a stamp.", "thinking"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["njeri", "Now every customer asks what the orange sticker is for. I have said \"sat\" more often than \"cabbage\".", "busy"],
        ["njeri", "Most customers still pay with phone money. I sell them the same onions as I sell you.", "neutral"]
      ],
      go: "after_hub"
    },
    // The last evening. She has sent for Bosco's lorry, and she does not say why.
    eve: {
      say: [
        ["njeri", "I am closing early. A man has hired the stage for tonight, and his poster promises good news. When my onions are good, I don't print a poster.", "busy"],
        ["njeri", "I have sent a message up to the coffee hills. Don't ask me what the message says. Hold this bag."]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["njeri", "You. Hold this bag.", "busy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [["njeri", "The man at the gate who changes notes came to ask how he could get a sticker. I told him to join the back of the queue.", "laugh"]],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["njeri", "I have told my customers about the four mangoes. One customer at a time, with their change.", "sad"],
        ["njeri", "Do you know what Sunday the barber said? \"The Professor argued with me over the price of a haircut.\" Sunday had kept that to himself for a year."],
        ["njeri", "The next rich man who argues with me over the price of one mango, I will tell the whole market before the sun goes down.", "proud"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Njeri, I was the Professor's robot. I found out at Ziada's bench. Two men did carry me past this stall.", if: "story.knows && !told.njeri && !story.done", go: "told" },
        { t: "Does Adjoa pay you in sats?", if: "onboard.adjoa", once: true, go: "web_adjoa" },
        { t: "What does Vusi buy from you?", if: "onboard.vusi", once: true, go: "web_vusi" },
        { t: "Do you buy coffee from Spéciose?", if: "onboard.speciose && seen.njeri.web_bosco", once: true, go: "web_speciose" },
        { t: "Has Mulenga counted the coins?", if: "seen.njeri.crypto_yes && seen.mulenga.after", once: true, go: "web_mulenga" },
        { t: "Has Bosco paid you in sats yet?", if: "!seen.njeri.after_mid && !story.done", go: "web_bosco_wait" },
        { t: "Has Bosco paid you in sats yet?", if: "seen.njeri.after_mid && !story.done", once: true, go: "web_bosco" },
        { t: "[Leave Njeri's stall]", go: "end" }
      ]
    },
    web_vusi: {
      say: [["njeri", "Vusi buys onions for his grill, by the sack, and he pays in sats. He fries the onions, and he sells them at four times my price. I am going to speak to him about his price.", "busy"]],
      go: "after_hub"
    },
    web_speciose: {
      say: [["njeri", "I do. Bosco pays me in sats for onions, and I pay Spéciose's cooperative for coffee with the same sats. The man at the gate keeps no part of them.", "neutral"]],
      go: "after_hub"
    },
    web_adjoa: {
      say: [
        ["njeri", "Her grandson Kofi runs here with her phone as if the phone were on fire. I put the phone on my scale, and I told him that sats weigh nothing. He didn't laugh. He is as serious as his grandmother.", "laugh"],
        ["njeri", "I take her sats for tomatoes now. And I have stopped putting a soft tomato in her bag. Don't tell the queue.", "neutral"]
      ],
      go: "after_hub"
    },
    web_mulenga: {
      say: [["njeri", "Mulenga came here with his laptop under his arm. His copy of the record has counted every coin, and nobody has made one coin too many. He took an hour to tell me so. I believed him after one minute.", "laugh"]],
      go: "after_hub"
    },
    web_bosco_wait: {
      say: [["njeri", "Bosco comes on Thursday. I have put thirty onions aside for him already.", "busy"]],
      go: "after_hub"
    },
    web_bosco: {
      say: [
        ["njeri", "Bosco paid me in sats for ten onions. The payment failed twice, because the signal by the gate is bad. He stood there with all thirty onions in his arms.", "laugh"],
        ["njeri", "The third time, my phone buzzed. Next Thursday he may pay for all thirty onions in sats."]
      ],
      go: "after_hub"
    },

    // ---- After the last evening -----------------------------------------------------------------------------------------
    after_end: {
      say: [["njeri", "Bosco paid for his thirty onions in sats. The man who used to change notes at the gate holds my bags now. He is slower than you. Next!", "busy"]],
      go: "after_hub"
    },
    after_secret: {
      say: [["*", "Njeri does not answer your greeting. After a while she pushes an open bag across the counter, and you hold it."]],
      end: true
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.njeri"], trust: -1, cam: "two",
      say: [
        ["*", "Njeri stops weighing."],
        ["njeri", "So two men did carry you past this stall, like a wardrobe. And I told Mama Achieng that you were a different robot. I told my whole queue.", "thinking"],
        ["njeri", "Go away, robot. I have a queue, and I can't serve customers and think.", "angry"]
      ],
      end: true
    },
    back: {
      trust: 2,
      say: [
        ["njeri", "You are still here. Good. Listen, because I will say this once.", "busy"],
        ["njeri", "I saw that the Professor was a cheat, and I told nobody for a year. You found out what you were, and you came and told me over my own counter.", "neutral"],
        ["njeri", "I have told Mama Achieng that I was wrong about you. She says that she always knew. She did not. Hold this bag."]
      ],
      end: true
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_free: {
      say: [
        ["you", "Vusi corrected me. The customer who sends sats usually pays a small fee. The fee is seldom nothing, and I must never promise that it is."],
        ["njeri", "How was Vusi's face?", "laugh"],
        ["you", "Vusi stopped turning the meat on his grill."],
        ["njeri", "I knew he would.", "happy"]
      ],
      go: "hub"
    },
    own_late: {
      say: [
        ["you", "Mzee Kito corrected me. Nobody needs a whole bitcoin, and it is never too late to earn a few sats. I am sorry I said \"people like us\"."],
        ["njeri", "People like us were here before your bitcoin, and we will be here after it. Hold this bag.", "neutral"]
      ],
      go: "hub"
    },
    own_anon: {
      say: [
        ["you", "Mulenga corrected me. Bitcoin's record is open, and anybody can read it. A payment that is written there can be followed for ever. Quick payments like yours are not written there one by one, but I told you that nobody could follow a payment, and that was false."],
        ["njeri", "A book that anybody can open. I keep a book like that myself. My book lists the people who owe me money.", "laugh"]
      ],
      go: "hub"
    }
  }
});
