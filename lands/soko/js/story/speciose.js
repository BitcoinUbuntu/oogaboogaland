// Spéciose, treasurer of the coffee cooperative, Burundi. She speaks like the minutes of a meeting: it is proposed, it is noted, the
// members vote. Her box needs all three keys. On a Wednesday the Professor asked for the whole box, and her padlock was the one that came off.
// The sticker goes up in "stuck", after she has proposed it and two hands have gone up.
// While a wrong claim told at her table stands, the cooperative will not sell: the buy answer goes to a wait_ scene, which names the claim and who can put it right.
SK.story.add("speciose", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after_end" },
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
        ["you", "Good day. My name is PoWBoT."],
        ["speciose", "Amahoro. That is the greeting of my country. It means peace.", "neutral"]
      ],
      ask: [
        { t: "Amahoro.", trust: 1, go: "welcome" },
        { t: "What is in the box with three padlocks?", go: "nosy" }
      ]
    },
    nosy: {
      say: [
        ["speciose", "The box holds money. You did not answer my greeting. We shall begin again. Amahoro.", "wary"],
        ["you", "Amahoro."]
      ],
      go: "welcome"
    },
    welcome: {
      set: ["met.speciose"],
      say: [
        ["speciose", "I am Spéciose, the treasurer of the coffee cooperative. Forty-one families grow coffee and sell it together, and I keep their money. Those families sleep at night, and I lie awake for them.", "neutral"],
        ["speciose", "So I was awake on the night the Professor left. From these steps I saw two men lay his robot in a long box behind the stage. Its arm was still waving when they shut the lid.", "thinking"],
        ["you", "Could the Professor's robot not walk?"],
        ["speciose", "It could not move one step. Two men carried it everywhere. You have just climbed my steps by yourself. That is noted. Nothing else is decided. Sit down.", "neutral"],
        ["HAGGLE", "Spéciose tastes the coffee from every sack. One bad bean makes a cup taste of raw potato, and then the buyer pays less for the whole sack."]
      ],
      go: "crypto"
    },
    again: {
      say: [["speciose", "Amahoro, PoWBoT. Sit down. What is your business today?", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: what does bitcoin promise? ------------------------------------------------------------
    crypto: {
      say: [
        ["speciose", "Four men have climbed these steps to sell us crypto. The last man said that every one of his coins stood for a bag of coffee. I asked him which coffee. He said that the coffee was more of an idea.", "laugh"],
        ["speciose", "He promised my growers twelve francs on every hundred francs, each month. What does your bitcoin promise them?", "thinking"]
      ],
      ask: [
        { t: "Bitcoin promises that there will never be more than twenty-one million bitcoin. So its price must rise.", trust: -1, go: "crypto_hype" },
        { t: "Bitcoin promises your growers nothing. It pays no interest, and its price can fall hard. Anybody who promises them a profit is selling something else.", trust: 1, go: "crypto_yes" },
        { t: "Bitcoin promises steady growth, if your growers are patient.", trust: -1, go: "crypto_no" },
        { t: "Bitcoin promises nothing. The government will switch it off, and your growers will lose every sat.", if: "!bad.bb.ban && !cleared.bb.ban", bad: "bb.ban", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["*", "Spéciose writes one word in her account book, and turns the book so that you can read it. The word is \"nothing\". She has underlined it."],
        ["speciose", "That is the first promise about money that I have ever believed.", "happy"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["speciose", "Patient. My growers wait four years for a coffee tree to give fruit. They know what patience is. They also know when a salesman says \"patient\" to keep their money a little longer.", "wary"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["speciose", "The number of bitcoin is a fact, and I shall note it. \"The price must rise\" is a promise. The man with the coffee coin also began with a fact.", "wary"]],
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
        { t: "I would like to buy one sack of coffee, and pay in sats.", if: "speciose.locks && clue.speciose && !onboard.speciose && !bad.bb.screenshot && !bad.bb.lost && !bad.bb.ban", minTrust: 4, go: "sale" },
        { t: "I would like to buy one sack of coffee, and pay in sats.", if: "speciose.locks && clue.speciose && !onboard.speciose && (fixed.bb.screenshot || fixed.bb.lost || fixed.bb.ban)", go: "wait_own" },
        { t: "I would like to buy one sack of coffee, and pay in sats.", if: "speciose.locks && clue.speciose && !onboard.speciose && !(fixed.bb.screenshot || fixed.bb.lost || fixed.bb.ban) && bad.bb.screenshot", go: "wait_screenshot" },
        { t: "I would like to buy one sack of coffee, and pay in sats.", if: "speciose.locks && clue.speciose && !onboard.speciose && !(fixed.bb.screenshot || fixed.bb.lost || fixed.bb.ban) && !bad.bb.screenshot && bad.bb.lost", go: "wait_lost" },
        { t: "I would like to buy one sack of coffee, and pay in sats.", if: "speciose.locks && clue.speciose && !onboard.speciose && !(fixed.bb.screenshot || fixed.bb.lost || fixed.bb.ban) && !bad.bb.screenshot && !bad.bb.lost && bad.bb.ban", go: "wait_ban" },
        { t: "Spéciose, I was the robot that two men shut in the box. Please note it in your book.", if: "story.knows && clue.speciose && !told.speciose && !story.done", go: "told" },
        { t: "Who buys your coffee with sats?", if: "onboard.speciose && onboard.njeri", once: true, go: "njeri" },
        { t: "Does Vusi buy your coffee?", if: "onboard.speciose && onboard.vusi", once: true, go: "vusi" },
        { t: "I told Adjoa that a woman should put all her savings into bitcoin.", if: "bad.bb.allin && !fixed.bb.allin", go: "allin" },
        { t: "I told Graça to think of bitcoin as a better bank.", if: "bad.bb.bank && !fixed.bb.bank", go: "bank" },
        { t: "I told Mulenga that a bitcoin company keeps bitcoin's switch at its head office.", if: "bad.bb.company && !fixed.bb.company", go: "company" },
        { t: "I told you to take a photograph of your twelve words. That was wrong.", clear: "bb.screenshot", trust: 2, go: "own_screenshot" },
        { t: "I told you that Support would give back your twelve words if you lost them. That was wrong.", clear: "bb.lost", trust: 2, go: "own_lost" },
        { t: "I told you that the government would switch bitcoin off. That was wrong.", clear: "bb.ban", trust: 2, go: "own_ban" },
        { t: "[Sort coffee beans with Spéciose]", if: "trust.speciose < 4 && !onboard.speciose", once: true, trust: 1, go: "beans" },
        { t: "[Sort some more beans]", if: "trust.speciose < 4 && !onboard.speciose && seen.speciose.beans", trust: 1, go: "more_beans" },
        { t: "[Leave Spéciose's coffee stall]", go: "end" }
      ]
    },
    beans: {
      say: [
        ["*", "You sort beans into two bowls, the good beans and the bad beans. After a long time you hold up one bad bean to Spéciose, proudly."],
        ["speciose", "That is a stone.", "neutral"],
        ["*", "Spéciose puts the stone in her pocket anyway."]
      ],
      go: "hub"
    },
    more_beans: {
      say: [
        ["*", "You find nine bad beans. Spéciose takes four more bad beans out of your bowl of good beans, without looking down."],
        ["speciose", "Better. Last time you found a stone.", "happy"]
      ],
      go: "hub"
    },
    wait_own: {
      say: [["speciose", "Not today. You have asked, and the question is still open in my book. Tell me the answer, and I shall close it. Then the cooperative can sell to you.", "wary"]],
      go: "hub"
    },
    wait_screenshot: {
      say: [["speciose", "Not today. The cooperative has one question open. Is a photograph of the twelve words safe? Ask Mulenga, at the radio stall. Until that question is closed, we sell nothing to you. That is our rule, and I wrote it myself.", "wary"]],
      go: "hub"
    },
    wait_lost: {
      say: [["speciose", "Not today. The cooperative has one question open. Who gives back twelve words that are lost? Ask Graça, the tailor. Until that question is closed, we sell nothing to you. That is our rule, and I wrote it myself.", "wary"]],
      go: "hub"
    },
    wait_ban: {
      say: [["speciose", "Not today. The cooperative has one question open. Can a government switch bitcoin off? Ask Mulenga, at the radio stall. Until that question is closed, we sell nothing to you. That is our rule, and I wrote it myself.", "wary"]],
      go: "hub"
    },

    // ---- The box, the telephone in the river, and the twelve words ---------------------------------------------------
    box: {
      set: ["speciose.box"], cam: "close",
      say: [
        ["speciose", "This box has three padlocks. The brass padlock is mine, the blue padlock is Consolate's, and the iron padlock is Immaculée's. No two of us are cousins. In our hills, that was not easy to arrange.", "proud"],
        ["LOCK", "Spéciose has even planned for cousins who steal together. I want her to adopt me."],
        ["speciose", "Every Friday the members sit in a circle. The three of us open the box, and we count the money aloud."],
        ["speciose", "Now your kind of money. Your sats are in a telephone, and the telephone has fallen into the river.", "thinking"]
      ],
      go: "river_q"
    },
    river_q: {
      say: [["speciose", "Where are the sats now?", "thinking"]],
      ask: [
        { t: "The sats are gone, with the telephone.", once: true, go: "gone" },
        { t: "The sats are not in the river. The phone held only a key to the sats, and twelve secret words can make the same key in a new phone.", trust: 1, go: "keys" },
        { t: "The company that made the wallet gives you your sats back.", once: true, go: "custodian" }
      ]
    },
    gone: {
      say: [
        ["speciose", "Then my box is better than your telephone. My box floats.", "laugh"],
        ["speciose", "But I don't believe you. Ziada is no fool, and she keeps her sats in a telephone. Think again."]
      ],
      go: "river_q"
    },
    custodian: {
      say: [
        ["speciose", "Then the company held the sats all the time, and my telephone held only a picture of the sats. I have met companies like that.", "wary"],
        ["you", "Some wallets do work in that way, and the company can also refuse to pay you. I mean the other kind of wallet, where you hold the key yourself."]
      ],
      go: "river_q"
    },
    vusi: {
      say: [["speciose", "Vusi buys a sack of my coffee every week, and he serves the coffee with the milk already in it. I have asked him to stop. He has asked me to stop asking.", "wary"]],
      go: "hub"
    },
    keys: {
      learn: ["keys"], set: ["speciose.river"],
      say: [
        ["speciose", "So anybody who holds the key can move the money. \"Anybody\" is not a word that a treasurer likes.", "wary"],
        ["speciose", "And if a thief takes the telephone out of my bag? Then the key is in his hand.", "thinking"],
        ["you", "Then you make the key again in a new phone, with the twelve words, and you move the sats to a new wallet before the thief can open the old phone."],
        ["speciose", "A race against a thief. I would run. Who holds the twelve words for the telephone in your hand?", "wary"],
        ["you", "Ziada. She wrote the words down before she lent me the phone."],
        ["speciose", "Then Ziada can take back her sats on any day, with you or without you. She is a careful woman.", "neutral"]
      ],
      go: "words_q"
    },
    words_q: {
      say: [["speciose", "And anybody who reads the twelve words can make the key. Where do I keep the twelve words?", "wary"]],
      ask: [
        { t: "Write the twelve words on paper, with a pencil, and keep the paper somewhere dry. Never keep the words in the phone.", trust: 1, go: "words" },
        { t: "Take a photograph of the twelve words. Then the words can't get lost.", if: "!bad.bb.screenshot && !cleared.bb.screenshot", bad: "bb.screenshot", trust: -1, go: "photo" },
        { t: "Keep the twelve words anywhere. If you lose them, Support will give them back.", if: "!bad.bb.lost && !cleared.bb.lost", bad: "bb.lost", trust: -1, go: "support" }
      ]
    },
    photo: {
      say: [
        ["speciose", "Last week the boy Chisomo took a photograph of my foot. By the evening, everybody in the market had seen my shoe, and had something to say about it.", "wary"],
        ["speciose", "Mulenga mends telephones. Go and ask him what he finds inside them. Until then, I shall use a pencil."]
      ],
      go: "words"
    },
    support: {
      say: [
        ["speciose", "Who is Support? What is his surname?", "wary"],
        ["speciose", "Graça, the tailor, has argued with every office in this country. Go and ask her which office gives back lost words. Until then, I shall use a pencil."]
      ],
      go: "words"
    },
    words: {
      say: [["*", "You show Spéciose how to make a wallet on her own telephone. The telephone shows twelve ordinary words. Spéciose turns the screen away from you. She sharpens a pencil with a kitchen knife, and she copies the words onto paper, one word on each line."]],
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
        ["speciose", "Bitcoin has thousands of computers, and in the end I keep its secret with a pencil.", "laugh"],
        ["*", "Spéciose folds the paper in four. Then she stops, with the paper in her hand, and she is not laughing."]
      ],
      go: "treasurer"
    },

    // ---- Her own question: who stops the treasurer? -------------------------------------------------------------------
    treasurer: {
      say: [
        ["speciose", "On a bad night I could put this paper in my sleeve, and be across the border by morning, with a year of every family's money.", "sad"],
        ["FUD", "Spéciose has planned that bad night very carefully. She even knows which sleeve."],
        ["speciose", "You have told me how to keep thieves out. I am asking you about the treasurer."]
      ],
      go: "locks_q"
    },
    locks_q: {
      say: [["speciose", "Who stops me?", "wary"]],
      ask: [
        { t: "I am sure that you would never do such a thing.", once: true, go: "flatter" },
        { t: "Make three keys, one for each key-holder, and a wallet that opens for any two of the three keys.", trust: 1, go: "locks" },
        { t: "No office can stop you, so the rule must be part of the wallet. Make a wallet with three keys. Every node will refuse to move one sat unless two of the three keys agree.", need: "node", trust: 2, go: "locks" }
      ]
    },
    flatter: {
      say: [["speciose", "You have known me for one cup of coffee, and you could not even drink the coffee. Don't tell me what kind of woman I am. Tell me about the lock.", "wary"]],
      go: "locks_q"
    },
    locks: {
      say: [["*", "Spéciose pushes the cups aside. She lays three keys on the table: the key of the stall, the key of the store, and the key of her own house."]],
      go: "locks_phone"
    },
    locks_phone: {
      phone: { kind: "locks", done: "two" }
    },
    two: {
      learn: ["multisig"], set: ["speciose.locks"],
      say: [
        ["*", "Spéciose opens the wallet again without your help. This time she hides one key behind her back first."],
        ["speciose", "The wallet opened with two keys.", "thinking"],
        ["you", "Any two of the three keys open it. If one key is lost, the other two keys can move the money to a new wallet. Each key-holder must also keep a paper with the wallet's plan, which lists all three keys."],
        ["speciose", "My box needs all three keys. Immaculée has been in hospital for two weeks, with her key on a string round her neck. The rule says that she gives the key to nobody, and she has never broken a rule.", "sad"],
        ["speciose", "So for two Fridays the box has stayed shut. I told the members that the hinge was stuck."],
        ["you", "A wallet that needs two keys has a fault as well. Two of the key-holders can agree to steal."],
        ["speciose", "That is noted. To steal, I would have to persuade Consolate or Immaculée. I should like to see anybody try.", "happy"]
      ],
      go: "hub"
    },

    // ---- The Wednesday ---------------------------------------------------------------------------------------------------
    wednesday: {
      cam: "close",
      say: [
        ["speciose", "The Professor came up these steps on a Wednesday. He drank two cups of coffee, and he held his saucer correctly. He proposed that the cooperative should put all the money in the box into Golden Block for thirty days.", "neutral"],
        ["speciose", "Two of the three key-holders voted no, and that is why the cooperative still has its money. Everybody in this market knows that story. I tell it at weddings.", "proud"],
        ["UBUNTU", "Spéciose did not look at you once while she told that story."]
      ],
      ask: [
        { t: "Two key-holders voted no. How did the third key-holder vote?", go: "third" },
        { t: "That is a good story.", go: "good_story" }
      ]
    },
    good_story: {
      say: [
        ["speciose", "Yes. People like it very much.", "neutral"],
        ["*", "Spéciose drops a good bean into the bowl of bad beans, and she leaves it there."]
      ],
      go: "hub"
    },
    third: {
      set: ["clue.speciose"],
      say: [
        ["speciose", "I am the third key-holder. When Consolate came in, my padlock was already off the box. It was lying on this table, where your cup is now.", "sad"],
        ["speciose", "The shed where we wash the coffee needed a new roof. I had worked out how soon Golden Block would pay for the roof. I am good with figures."],
        ["speciose", "Consolate looked at my padlock, and then at me. She said, \"I will boil some water.\" She voted no with the kettle in her hand. She has never spoken of my padlock since."],
        ["speciose", "I taste every cup for one bad bean. On that Wednesday, the bad bean was the treasurer."]
      ],
      ask: [
        { t: "The three padlocks worked.", trust: 1, go: "worked" },
        { t: "The members would forgive you.", go: "forgive" },
        { t: "The Professor fooled everybody.", go: "everyone" }
      ]
    },
    forgive: {
      say: [["speciose", "The members would forgive me at once, in church, with singing. But if the money had gone, their forgiveness would not have paid one school fee.", "angry"]],
      go: "worked"
    },
    everyone: {
      say: [["speciose", "The Professor did not fool Consolate. Consolate can't add up, and he did not fool her.", "laugh"]],
      go: "worked"
    },
    worked: {
      say: [
        ["speciose", "People see three padlocks, and they think of robbers. On that Wednesday the other two padlocks stopped the treasurer herself, in her good blouse.", "thinking"],
        ["speciose", "So I don't need your bitcoin to be clever. I need it to be able to tell me no."]
      ],
      go: "hub"
    },

    // ---- One sack ------------------------------------------------------------------------------------------------------
    sale: {
      cam: "two",
      say: [
        ["speciose", "I propose that the cooperative sells one small sack of coffee to a robot, for sats. Consolate! Come and vote.", "busy"],
        ["*", "Consolate comes out, drying her hands. She raises one hand. Spéciose raises one hand as well."],
        ["speciose", "Two of the three key-holders agree. One small sack costs two thousand one hundred sats. The bill will come from the Café des Trois Clés. That is the name of this stall, and it means the café of the three keys.", "neutral"]
      ],
      go: "bill"
    },
    bill: {
      phone: { kind: "invoice", to: "Café des Trois Clés", for: "Coffee, 1 small sack", sats: 2100, ok: true, paid: "lantern", refused: "unsold" }
    },
    unsold: {
      say: [["speciose", "Then nobody has lost anything. The sack will wait for you.", "neutral"]],
      end: true
    },
    lantern: {
      say: [
        ["speciose", "Two thousand one hundred sats. I have written them in the book. This telephone is our small cash box. When there is enough in it, we shall move the sats to a wallet with three keys.", "thinking"],
        ["+", "coffee"],
        ["speciose", "I propose that this stall takes an orange sticker. Who is in favour?", "happy"]
      ],
      go: "stuck"
    },
    stuck: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Two hands go up."],
        ["speciose", "At the next meeting I shall tell the members the truth about the hinge.", "proud"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["speciose", "I told the members that the hinge was never stuck. Nobody was angry. One member had already brought oil for the hinge.", "neutral"],
        ["speciose", "The members have voted. Each key-holder now has a deputy, who keeps the key when she is ill. No deputy is a cousin. And I have apologised to Ziada. She made that hinge.", "happy"],
        ["speciose", "Consolate and I have tested my twelve words on her old telephone. The same sats showed there. Then we took the wallet off her telephone again."]
      ],
      go: "hub"
    },
    after_again: {
      say: [["speciose", "Amahoro, PoWBoT. Sit down. What is your business today?", "busy"]],
      go: "hub"
    },
    after_mid: {
      say: [
        ["speciose", "Immaculée is home from the hospital, thin and full of questions. We gave her a telephone with her own key in it. She has tied the telephone to a string round her neck.", "happy"],
        ["speciose", "Most of our money is still in francs, in the box. Don't be too pleased with yourself."]
      ],
      go: "hub"
    },
    after_full: {
      say: [
        ["speciose", "Vusi has paid me in sats for a sack of coffee. He says that he will never again sell a cup of coffee that he has not got. I have paid Graça for new sacks with the same sats.", "happy"],
        ["speciose", "After a whole year, I have spoken to Consolate about my padlock on that Wednesday. She said, \"What padlock?\" Then she gave me the best cup.", "laugh"],
        ["speciose", "Tonight I shall take the cooperative's book to the stage, and I shall write down every promise that this Dr Goodwill makes. I have also written down the telephone number of the police.", "neutral"]
      ],
      go: "hub"
    },
    njeri: {
      say: [["speciose", "Njeri. She drinks my coffee standing up, in two swallows. She says \"lovely\", and she pays me with her other hand.", "laugh"]],
      go: "hub"
    },

    // ---- After the last evening -----------------------------------------------------------------------------------------
    after_end: {
      say: [["speciose", "The money from the Professor's van has been shared out. I counted it, and then two members counted it after me, because I asked them to. It is written in the book.", "happy"]],
      go: "hub"
    },
    after_secret: {
      say: [["speciose", "Amahoro. It is noted that you came back. Nothing else is decided.", "neutral"]],
      end: true
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.speciose"], trust: 1, cam: "two",
      say: [
        ["*", "Spéciose looks at you for a long time. Then she stands up."],
        ["speciose", "I will boil some water.", "neutral"],
        ["*", "Spéciose makes two cups of coffee, and she puts one cup in front of you. She knows that you can't drink coffee."],
        ["speciose", "It is noted that the Professor's robot climbed these steps, and said so himself. Nothing else is decided. Sit down.", "thinking"]
      ],
      go: "hub"
    },

    // ---- Putting other wrong claims right, and owning up ---------------------------------------------------------------
    allin: {
      fix: "bb.allin",
      say: [
        ["speciose", "Our coffee goes to the port on three lorries. All the coffee would fit on two lorries. One year a lorry fell off the mountain road. That year we were poor, but we were not finished.", "angry"],
        ["LEDGER", "The price of bitcoin has fallen by about three quarters more than once. Each time, so far, the price took years to come back."],
        ["speciose", "Money that she owes, money for food, money for school fees: never. A person should put into bitcoin only money that she could lose and still eat. Go down and tell Adjoa."]
      ],
      go: "hub"
    },
    bank: {
      fix: "bb.bank",
      say: [
        ["speciose", "What does a bank do with your money?", "thinking"],
        ["you", "A bank keeps my money safe."],
        ["speciose", "A bank lends your money to a man with a lorry, and writes in a book that it owes you. My box owes me nothing. It is a box.", "laugh"],
        ["speciose", "Bitcoin that you hold yourself is like the box. Nobody keeps your bitcoin for you, and nobody owes it to you. Go and tell Graça that bitcoin has no manager. She will be sorry. Graça likes to have a manager to shout at."]
      ],
      go: "hub"
    },
    company: {
      fix: "bb.company",
      say: [
        ["speciose", "Where is the head office of this box?", "wary"],
        ["you", "You are the treasurer."],
        ["speciose", "I hold one key and a pencil. A thief who robs me gets one key and a pencil. The cooperative has no head office. It has forty-one families and a book of rules.", "proud"],
        ["you", "Bitcoin is the same. It has no company, and no switch in any office. It has rules, and thousands of computers keep the same rules."],
        ["speciose", "Mulenga will ask you for a street. Tell him that there is no street.", "happy"]
      ],
      go: "hub"
    },
    own_screenshot: {
      say: [
        ["you", "Mulenga corrected me. A phone copies its photographs to other computers, and anybody who reads the twelve words can take the money."],
        ["speciose", "I never took the photograph. I remembered my shoe. But it is noted that you climbed my steps a second time to say so.", "laugh"]
      ],
      go: "hub"
    },
    own_lost: {
      say: [
        ["you", "Graça corrected me. The twelve words were made inside your phone, and no office has a copy. So no office can give them back. Graça says that you should keep a second copy of the words in another house."],
        ["speciose", "Support has no surname, then. I propose a second copy of the twelve words, at my own sister's house. I am the only member voting. It is agreed.", "happy"]
      ],
      go: "hub"
    },
    own_ban: {
      say: [
        ["you", "Mulenga corrected me. A government can make bitcoin difficult to use. It can forbid shops to take bitcoin, and it can close the places that change bitcoin into notes. It can't switch bitcoin off."],
        ["speciose", "I can plan for difficult. I shall ask at the office about the rules of this country. The office will answer me in two weeks, if I am lucky.", "laugh"]
      ],
      go: "hub"
    }
  }
});
