// Spéciose, treasurer of the coffee cooperative, Burundi. She speaks like the minutes of a meeting: it is proposed, it is noted, the
// members vote. Her box needs all three keys. On a Wednesday the Professor asked for the whole box, and her padlock was the one that came off.
SK.story.add("speciose", {
  start: [
    { if: "onboard.speciose && count.onboard >= 7 && !seen.speciose.after_full", go: "after_full" },
    { if: "onboard.speciose && count.onboard >= 4 && seen.speciose.after && !seen.speciose.after_mid", go: "after_mid" },
    { if: "onboard.speciose && seen.speciose.after", go: "after_again" },
    { if: "onboard.speciose", go: "after" },
    { if: "met.speciose", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["speciose", "Amahoro. That is the greeting of my country. It means peace.", "neutral"]
      ],
      ask: [
        { t: "Amahoro.", trust: 1, go: "welcome" },
        { t: "What is in the box with three padlocks?", go: "nosy" }
      ]
    },
    nosy: {
      say: [
        ["speciose", "The box holds money, and your question holds no greeting. We shall begin again. Amahoro.", "wary"],
        ["you", "Amahoro."]
      ],
      go: "welcome"
    },
    welcome: {
      set: ["met.speciose"],
      say: [
        ["speciose", "I am Spéciose, the treasurer of the coffee cooperative. Forty-one families sleep at night, and I lie awake for them.", "neutral"],
        ["speciose", "So I was awake on the night the Professor left. I saw his van go out of the gate with no lights. His robot lay on its back in the van, and its arm was still waving.", "thinking"],
        ["you", "Was that robot me?"],
        ["speciose", "Two men had to lift that robot. You have just climbed my steps by yourself. That is noted. The meeting has not voted on anything else. Sit down.", "neutral"],
        ["HAGGLE", "She tastes every sack. One bad bean makes a cup taste of raw potato, and then the buyer pays less for the whole sack."]
      ],
      go: "crypto"
    },
    again: {
      say: [["speciose", "Amahoro, PoWBoT. Sit down. Is there any other business?", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: what does bitcoin promise? ------------------------------------------------------------
    crypto: {
      say: [
        ["speciose", "Four men have climbed these steps to sell us crypto. The last man's coin was \"backed by coffee\". I asked him which coffee. He said that it was more of an idea.", "laugh"],
        ["speciose", "A cooperative down the valley bought the idea. They had meant to buy a washing station. The man promised them twelve francs on every hundred, each month.", "sad"],
        ["speciose", "What does your bitcoin promise my growers?", "thinking"],
        ["LEDGER", "Bitcoin promises nothing. It pays no interest, and its price can fall a long way."]
      ],
      ask: [
        { t: "Twelve francs? Bitcoin can beat twelve!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "Bitcoin promises nothing. It pays no interest, and its price can fall hard. Anybody who promises your growers a profit is selling something else.", trust: 1, go: "crypto_yes" },
        { t: "Bitcoin promises steady growth, if your growers are patient.", trust: -1, go: "crypto_no" },
        { t: "Bitcoin promises nothing. The government will switch it off, and your growers will lose every sat.", as: "FUD", if: "!bad.bb.ban && !cleared.bb.ban", bad: "bb.ban", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["*", "She writes one word in her account book, and turns the book so that you can read it. The word is \"nothing\". She has underlined it."],
        ["speciose", "You are the first visitor who has given me a number that I believe.", "happy"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["speciose", "Patient. My growers wait four years for a coffee tree to give fruit. They know what patience is. They also know when a salesman borrows the word.", "wary"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["speciose", "The man with the idea began in the same way. That is noted, and it is not in your favour.", "wary"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [["speciose", "I know something about governments. Does a government hold a switch for bitcoin? You don't look sure. Mulenga, at the radio stall, knows about switches. Ask him, and come back when you are sure.", "thinking"]],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["speciose.crypto"],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "Tell me about the box with three padlocks.", if: "!speciose.box", go: "box" },
        { t: "Ask me again about the telephone in the river.", if: "speciose.box && !speciose.river", go: "river_q" },
        { t: "Ask me again where you should keep the twelve words.", if: "speciose.river && !speciose.keys", go: "words_q" },
        { t: "Ask me again who stops the treasurer.", if: "speciose.keys && !speciose.locks", go: "locks_q" },
        { t: "Did the Professor ever come up these steps?", if: "speciose.box && !clue.speciose", minTrust: 3, go: "wednesday" },
        { t: "I would like to buy one sack of coffee, and pay in sats.", if: "speciose.locks && clue.speciose && !onboard.speciose", minTrust: 4, go: "sale" },
        { t: "Does Vusi like your coffee?", if: "onboard.speciose && onboard.vusi", go: "vusi" },
        { t: "Does Njeri like your coffee?", if: "onboard.speciose && onboard.njeri", go: "njeri" },
        { t: "Are those new coffee sacks?", if: "onboard.speciose && onboard.graca", go: "sacks" },
        { t: "I told Adjoa that a woman should put all her savings into bitcoin.", if: "bad.bb.allin && !fixed.bb.allin", go: "allin" },
        { t: "I told Graça to think of bitcoin as a better bank.", if: "bad.bb.bank && !fixed.bb.bank", go: "bank" },
        { t: "I told Mulenga that a bitcoin company deals with cheats from its head office.", if: "bad.bb.company && !fixed.bb.company", go: "company" },
        { t: "I told you to take a photograph of your twelve words. That was wrong.", clear: "bb.screenshot", trust: 2, go: "own_screenshot" },
        { t: "I told you that Support would give back your twelve words if you lost them. That was wrong.", clear: "bb.lost", trust: 2, go: "own_lost" },
        { t: "I told you that the government would switch bitcoin off. That was wrong.", clear: "bb.ban", trust: 2, go: "own_ban" },
        { t: "[Sort coffee beans with her]", if: "trust.speciose < 4 && !onboard.speciose", once: true, trust: 1, go: "beans" },
        { t: "[Sort some more beans]", if: "trust.speciose < 4 && !onboard.speciose && seen.speciose.beans", trust: 1, go: "more_beans" },
        { t: "[Leave her to her coffee]", go: "end" }
      ]
    },
    beans: {
      say: [
        ["*", "You sort beans into two bowls, the good beans and the bad beans. After a long time you hold one up to her proudly."],
        ["speciose", "That is a stone.", "neutral"],
        ["*", "She puts the stone in her pocket all the same."]
      ],
      go: "hub"
    },
    more_beans: {
      say: [
        ["*", "You find eleven bad beans. She takes four more bad beans out of your bowl of good ones, without looking down."],
        ["speciose", "Better. Last time you found a stone.", "happy"]
      ],
      go: "hub"
    },

    // ---- The box, the telephone in the river, and the twelve words ---------------------------------------------------
    box: {
      set: ["speciose.box"], cam: "close",
      say: [
        ["speciose", "This box has three padlocks. The brass padlock is mine, the blue one is Consolate's, and the iron one is Immaculée's. No two of us are cousins. That took some arranging.", "proud"],
        ["LOCK", "She has planned for cousins who steal together. I should like her to adopt me."],
        ["speciose", "Every Friday the members sit in a circle. The three of us open the box, and we count the money aloud."],
        ["speciose", "Now your money. It is in a telephone, and the telephone has fallen into the river.", "thinking"],
        ["LEDGER", "The phone holds only a key. The sats are in bitcoin's record, and twelve secret words can make the same key again."]
      ],
      go: "river_q"
    },
    river_q: {
      say: [["speciose", "Where is the money?", "thinking"]],
      ask: [
        { t: "The money is gone.", once: true, go: "gone" },
        { t: "The money is not in the river. The phone held only a key, and twelve secret words can make the same key in a new phone.", trust: 1, go: "keys" },
        { t: "The company that made the app gives you your money back.", once: true, go: "custodian" }
      ]
    },
    gone: {
      say: [
        ["speciose", "Then my box is better than your telephone. My box floats.", "laugh"],
        ["you", "No. I forgot the twelve secret words."]
      ],
      go: "river_q"
    },
    custodian: {
      say: [
        ["speciose", "Then the company held the money all the time, and only a picture of the money fell into the river. I have met companies.", "wary"],
        ["you", "Some apps do work in that way, and the company can also refuse to pay you. I mean the other kind of app, where you hold the key yourself."]
      ],
      go: "river_q"
    },
    keys: {
      learn: ["keys"], set: ["speciose.river"],
      say: [["speciose", "So the telephone only keeps the key, and whoever holds the key can move the money. You say \"whoever\" as if it were good news.", "thinking"]],
      go: "words_q"
    },
    words_q: {
      say: [["speciose", "And anybody who reads the twelve words can make the key. Where do I keep the twelve words?", "wary"]],
      ask: [
        { t: "Write the twelve words on paper, with a pencil, and keep the paper somewhere dry. Never keep them in the phone.", trust: 1, go: "words" },
        { t: "Take a photograph of the twelve words. Then the words can't get lost.", if: "!bad.bb.screenshot && !cleared.bb.screenshot", bad: "bb.screenshot", trust: -1, go: "photo" },
        { t: "Keep them anywhere. If you lose the twelve words, Support will give them back.", as: "HYPE", if: "!bad.bb.lost && !cleared.bb.lost", bad: "bb.lost", trust: -1, go: "support" }
      ]
    },
    photo: {
      say: [
        ["speciose", "Last week Chisomo took a photograph of my foot. By the evening, the whole market had an opinion of my shoe.", "wary"],
        ["speciose", "Mulenga mends telephones. Go and ask him what he finds inside them. Until then, I shall use a pencil."]
      ],
      go: "words"
    },
    support: {
      say: [
        ["speciose", "Who is Support? What is his surname?", "wary"],
        ["speciose", "Graça has argued with every office in this country. Go and ask her which office gives back lost words. Until then, I shall use a pencil."]
      ],
      go: "words"
    },
    words: {
      say: [["*", "She sharpens a pencil with a kitchen knife. The phone shows her twelve ordinary words, and she copies them onto paper, one word on each line."]],
      go: "words_phone"
    },
    words_phone: {
      phone: { kind: "words", good: "words_good", poor: "words_poor" }
    },
    words_poor: {
      say: [
        ["speciose", "Would you keep the savings of forty-one families in that place?", "wary"],
        ["LOCK", "A copy on a screen can be copied again. A single paper can burn, or a goat can eat it.", "keep"]
      ],
      go: "words_phone"
    },
    words_good: {
      learn: ["backup"], set: ["speciose.keys"],
      say: [
        ["speciose", "Thousands of computers, and in the end the secret is kept with a pencil.", "laugh"],
        ["*", "She folds the paper in four. Then she stops, with the paper in her hand, and she is not laughing."]
      ],
      go: "treasurer"
    },

    // ---- Her own question: who stops the treasurer? -------------------------------------------------------------------
    treasurer: {
      say: [
        ["speciose", "So on a bad night I could put this paper in my sleeve, and be across the border by morning, with a year of every family's money.", "sad"],
        ["speciose", "You have told me how to keep thieves out. I am asking you about the treasurer."],
        ["LOCK", "A wallet can be made with three keys, so that no sat moves unless two of the three keys agree."]
      ],
      go: "locks_q"
    },
    locks_q: {
      say: [["speciose", "Who stops me?", "wary"]],
      ask: [
        { t: "I am sure that you would never do such a thing.", once: true, go: "flatter" },
        { t: "Make three keys, one for each of you, and a wallet that opens for any two of the three.", trust: 1, go: "locks" },
        { t: "No office can stop you, so the rule goes into the lock. Make three keys. Every node will refuse to move one sat unless two of the keys agree.", need: "node", trust: 2, go: "locks" }
      ]
    },
    flatter: {
      say: [["speciose", "You have known me for one cup of coffee, and you could not even drink it. Don't tell me about my character. Tell me about the lock.", "wary"]],
      go: "locks_q"
    },
    locks: {
      say: [["*", "She pushes the cups aside. She takes three real keys from a pocket in her dress, and lays them on the table."]],
      go: "locks_phone"
    },
    locks_phone: {
      phone: { kind: "locks", done: "two" }
    },
    two: {
      learn: ["multisig"], set: ["speciose.locks"],
      say: [
        ["*", "She plays the game again without you. This time she hides one key behind her back first."],
        ["speciose", "The wallet opened with two keys.", "thinking"],
        ["you", "Any two of the three. If one key is lost, the other two keys can move the money to a new wallet."],
        ["speciose", "My box needs all three keys. Immaculée has been in hospital for two weeks, with her key on a string round her neck. The rule says that she gives the key to nobody, and she has never broken a rule.", "sad"],
        ["speciose", "So for two Fridays the box has stayed shut. I told the members that the hinge was stuck."],
        ["you", "A wallet that needs two keys has a fault as well. Two of the key-holders can agree to steal."],
        ["speciose", "Good. A fault. I was beginning to think that you were selling something.", "happy"]
      ],
      go: "hub"
    },

    // ---- The Wednesday ---------------------------------------------------------------------------------------------------
    wednesday: {
      cam: "close",
      say: [
        ["speciose", "He came up on a Wednesday. He drank two cups of coffee, and he held the saucer correctly. He proposed that the cooperative should put the whole box into Golden Block for thirty days.", "neutral"],
        ["speciose", "Two of the three key-holders voted no, and that is why the cooperative still has its money. Everybody in this market knows that story. I tell it at weddings.", "proud"],
        ["UBUNTU", "She did not look at you once while she told that story."]
      ],
      ask: [
        { t: "Two key-holders voted no. But the box has three keys.", go: "third" },
        { t: "That is a good story.", go: "good_story" }
      ]
    },
    good_story: {
      say: [
        ["speciose", "Yes. People like it very much.", "neutral"],
        ["*", "She drops a good bean into the bowl of bad beans, and leaves it there."]
      ],
      go: "hub"
    },
    third: {
      set: ["clue.speciose"],
      say: [
        ["speciose", "When Consolate came in, my padlock was already off the box. It was lying on this table, beside your cup.", "sad"],
        ["speciose", "The washing station needed a new roof, and I had written a column of figures. I am good with figures."],
        ["speciose", "Consolate looked at my padlock, and then at me. She said, \"I will put some water on.\" She voted no with the kettle in her hand. She has never spoken of it since."],
        ["speciose", "I taste every cup for one bad bean. On that Wednesday, the bad bean was the treasurer."]
      ],
      ask: [
        { t: "The three padlocks worked.", trust: 1, go: "worked" },
        { t: "The members would forgive you.", go: "forgive" },
        { t: "The Professor fooled everybody.", go: "everyone" }
      ]
    },
    forgive: {
      say: [["speciose", "They would forgive me at once, in church, with singing. But if the box had gone, their forgiveness would not have paid one school fee.", "angry"]],
      go: "worked"
    },
    everyone: {
      say: [["speciose", "The Professor did not fool Consolate. Consolate can't add up, and he did not fool her.", "laugh"]],
      go: "worked"
    },
    worked: {
      say: [
        ["speciose", "People see three padlocks, and they think of robbers. On that Wednesday the padlocks stopped me, in my good blouse.", "thinking"],
        ["speciose", "So I don't need your bitcoin to be clever. I need it to be able to tell me no."]
      ],
      go: "hub"
    },

    // ---- One sack ------------------------------------------------------------------------------------------------------
    sale: {
      cam: "two",
      say: [
        ["speciose", "I propose that the cooperative sells one small sack of coffee to a robot, for sats. Consolate! Come and vote.", "busy"],
        ["*", "A woman comes out, drying her hands. She raises one hand. Spéciose raises hers."],
        ["speciose", "Two of the three key-holders. It is agreed. One sample sack costs two thousand one hundred sats.", "neutral"],
        ["LOCK", "Consolate is reading the bill aloud, the name and every figure. Read the bill with her."]
      ],
      go: "bill"
    },
    bill: {
      phone: { kind: "invoice", to: "Café des Trois Clés", for: "Coffee, 1 sample sack", sats: 2100, ok: true, paid: "lantern", refused: "unsold" }
    },
    unsold: {
      say: [["speciose", "Then nobody has lost anything. The sack will wait for you.", "neutral"]],
      end: true
    },
    lantern: {
      onboard: true, cam: "wide",
      say: [
        ["speciose", "The sats have arrived. This telephone is our till, and a till should be small. When the till is full, the sats will go up to a wallet with three keys.", "thinking"],
        ["+", "coffee"],
        ["speciose", "I propose a sticker on the front of our counter. Those in favour?", "happy"],
        ["*", "Two hands go up. Then Spéciose and Consolate press the sticker down together, each with one hand."],
        ["speciose", "Tomorrow I shall tell the members the truth about the hinge.", "proud"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["speciose", "I told the members the truth about the hinge. Nobody sang. One member had already brought oil.", "neutral"],
        ["speciose", "The members have voted. Each key-holder now has a deputy, and no deputy is a cousin. And I have apologised to Ziada. She made that hinge.", "happy"]
      ],
      go: "hub"
    },
    after_again: {
      say: [["speciose", "Amahoro, PoWBoT. Sit down. Is there any other business?", "busy"]],
      go: "hub"
    },
    after_mid: {
      say: [
        ["speciose", "Immaculée is home from the hospital, thin and full of questions. We showed her the key to the new wallet. She asked where she should put the oil.", "happy"],
        ["speciose", "Most of our money is still in francs, in the box. I say so before you congratulate yourself."]
      ],
      go: "hub"
    },
    after_full: {
      say: [
        ["speciose", "This morning a sack of coffee went down my steps. By noon the same two thousand one hundred sats had come back up. I knew them by the number.", "happy"],
        ["speciose", "I have told Consolate about the Wednesday, after a whole year. She said, \"Told me what?\" Then she gave me the good cup.", "laugh"]
      ],
      go: "hub"
    },
    vusi: {
      say: [["speciose", "Vusi takes a sack every week, and he serves my coffee with the milk already in it. I have asked him to stop. He has asked me to stop asking.", "wary"]],
      go: "hub"
    },
    njeri: {
      say: [["speciose", "Njeri drinks my coffee standing up, in two swallows. She says \"lovely\", and she pays me with her other hand.", "laugh"]],
      go: "hub"
    },
    sacks: {
      say: [["speciose", "Graça sewed us fifty sacks. Consolate and I pressed our two telephones at the same moment to pay her. Graça said that she should have brought rice to throw.", "laugh"]],
      go: "hub"
    },

    // ---- Putting other wrong claims right, and owning up ---------------------------------------------------------------
    allin: {
      fix: "bb.allin",
      say: [
        ["speciose", "Our coffee goes to the port on three lorries. It would fit on two. One year a lorry went into a ravine. That year we were poor, but we were not finished.", "angry"],
        ["LEDGER", "The price of bitcoin has fallen by three quarters more than once, and each time it took years to come back."],
        ["speciose", "Money that is owed, money for food, money for school fees: never. A person should put in only money that she could lose and still eat. Go down and tell Adjoa. The coffee will wait."]
      ],
      go: "hub"
    },
    bank: {
      fix: "bb.bank",
      say: [
        ["speciose", "What does a bank do with your money?", "thinking"],
        ["you", "A bank keeps my money safe."],
        ["speciose", "A bank lends your money to a man with a lorry, and writes in a book that it owes you. My box owes me nothing. It is a box.", "laugh"],
        ["speciose", "Bitcoin that you hold yourself is like the box. Nobody keeps it for you, and nobody owes it to you. Go and tell Graça that bitcoin has no manager. She will be sorry. She enjoys a manager."]
      ],
      go: "hub"
    },
    company: {
      fix: "bb.company",
      say: [
        ["speciose", "Where is the head office of this box?", "wary"],
        ["you", "You are the treasurer."],
        ["speciose", "I hold one key and a pencil. A thief who robs me gets one key and a pencil. The cooperative has no head office. It has forty-one families and a book of rules.", "proud"],
        ["you", "Bitcoin is the same. It has no company. It has rules, and everybody who runs a node keeps the same rules."],
        ["speciose", "Mulenga will ask you for a street. Tell him that there is no street.", "happy"]
      ],
      go: "hub"
    },
    own_screenshot: {
      say: [
        ["you", "Mulenga put me right. A phone copies its photographs to other computers, and anybody who reads the twelve words can take the money."],
        ["speciose", "I never took the photograph. I remembered my shoe.", "laugh"],
        ["speciose", "But my steps are steep, and you climbed them a second time to tell me. The Professor never came back up.", "happy"]
      ],
      go: "hub"
    },
    own_lost: {
      say: [
        ["you", "Graça put me right. Nobody but you has ever seen the twelve words, so nobody can give them back. She keeps a second copy of anything precious in a second house."],
        ["speciose", "So Support has no surname. I propose a second copy of the twelve words, at Consolate's sister's house. I am the only member voting. It is agreed.", "happy"]
      ],
      go: "hub"
    },
    own_ban: {
      say: [
        ["you", "Mulenga put me right. A government can forbid shops to take bitcoin, and it can close the places that change bitcoin into notes. It can't switch bitcoin off."],
        ["speciose", "Difficult, then. I can plan for difficult. I shall ask at the office about our own rules on Thursday, and I shall have an answer by the Friday after next.", "laugh"]
      ],
      go: "hub"
    }
  }
});
