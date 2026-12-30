// Spéciose, coffee co-op treasurer. A box that needs all three keys, a wallet that needs any two, and the difference between
// them found on her own table. Teaches `keys`, `backup` and `multisig`; puts right bb.allin, bb.bank and bb.company;
// her Saturday is what happened to the third key.
SK.story.add("speciose", {
  start: [
    { if: "onboard.speciose && count.onboard >= 7", go: "after_full" },
    { if: "onboard.speciose && count.onboard >= 4", go: "after_mid" },
    { if: "onboard.speciose", go: "after" },
    { if: "met.speciose", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      say: [
        ["*", "She takes a spoonful of coffee with the noise of a bicycle going through a puddle, considers it, and spits into a tin."],
        ["speciose", "It's meant to sound like that. Sit. From down there you were only a rumour.", "neutral"],
        ["speciose", "Spéciose, treasurer. It means that when forty-one families are asleep, I'm doing the other thing."],
        ["UBUNTU", "There is a green iron box under the table. She has her heel against it."]
      ],
      ask: [
        { t: "What did you taste?", trust: 1, go: "taste" },
        { t: "What's in the box?", go: "nosy" }
      ]
    },
    taste: {
      say: [
        ["speciose", "Blackcurrant. Black tea. And in the third cup, a potato.", "thinking"],
        ["you", "Who put a potato in it?"],
        ["speciose", "An insect bites the cherry on the tree, and one bean in thousands comes out tasting of raw potato. You can't see it. It ruins the cup.", "laugh"],
        ["speciose", "I think of it when people ask me what a treasurer is for."]
      ],
      go: "welcome"
    },
    nosy: { say: [["speciose", "Your manners, possibly. We'll look for them later.", "wary"]], go: "welcome" },
    welcome: {
      set: ["met.speciose"],
      say: [
        ["speciose", "Amahoro. It means peace. Where I come from we've learnt not to assume it, so we say it to everyone."],
        ["you", "Amahoro."],
        ["*", "She puts a cup in front of you. You both look at your lack of a mouth. She leaves it there, because you are a guest."]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["speciose", "Four of them. The last had a coin 'backed by coffee'. I asked which coffee. He said it was more of an idea.", "laugh"],
        ["speciose", "A co-operative down the valley bought the idea. They'd meant to buy a washing station.", "sad"]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["speciose", "He promised them twelve in the hundred, every month. What does yours promise my growers?", "thinking"]],
      ask: [
        { t: "Twelve? We can beat TWELVE!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "Nothing. It pays no interest, and the price can fall hard. Anyone who promises you a profit from it is selling something else.", trust: 1, go: "crypto_yes" },
        { t: "Steady growth, if they're patient.", once: true, trust: -1, go: "crypto_no" },
        { t: "Nothing! The government will switch it all off tomorrow, and you'll have beans.", as: "FUD", if: "!bad.bb.ban && !cleared.bb.ban", bad: "bb.ban", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["speciose", "Patient. My growers wait four years for a tree. They know what patience is, and they know when someone's borrowing the word.", "wary"]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["UBUNTU", "Forty-one families. She has their names on the page under her hand."],
        ["speciose", "Then you're worse than he was. Drink your coffee.", "wary"]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["speciose", "I already have beans.", "laugh"],
        ["speciose", "Governments I know something about. Do they own the switch? You don't seem sure. Come back when you are.", "thinking"]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["speciose.crypto"],
      say: [
        ["*", "She writes one word in the margin of her ledger and turns the book so you can see. The word is 'nothing'. She has underlined it."],
        ["speciose", "You're the first visitor to give me a number I believe.", "happy"]
      ],
      go: "again"
    },

    again: {
      say: [
        ["*", "Green beans tick across a tray: good to the left, bad to the right."],
        ["speciose", "I'm listening. I'm also counting.", "busy"]
      ],
      ask: [
        { t: "They've been up here too, haven't they? The crypto people.", if: "!speciose.crypto", go: "crypto" },
        { t: "Tell me about the box.", if: "speciose.crypto && !speciose.box", trust: 1, go: "box" },
        { t: "Would the co-op keep some sats?", if: "speciose.box && !speciose.keys", go: "river" },
        { t: "You asked me about the treasurer.", if: "speciose.keys && !speciose.locks", go: "treasurer" },
        { t: "Did the Professor ever climb up here?", if: "speciose.box && !clue.speciose", minTrust: 3, go: "wednesday" },
        { t: "What you owe the growers in June shouldn't sit in something that swings.", if: "speciose.box", need: "volatility", once: true, trust: 2, go: "swings" },
        { t: "Shall we begin with one sack?", if: "speciose.locks && clue.speciose && !onboard.speciose", minTrust: 4, go: "sale" },
        { t: "I told you to photograph the twelve words. Please never do that.", if: "fixed.bb.screenshot", go: "own_screenshot", trust: 2, clear: "bb.screenshot" },
        { t: "I said support would help if you lost the words. There is no support.", if: "fixed.bb.lost", go: "own_lost", trust: 2, clear: "bb.lost" },
        { t: "I said the government could switch it all off tomorrow. It can't. It can make it difficult.", if: "fixed.bb.ban", go: "own_ban", trust: 2, clear: "bb.ban" },
        { t: "I told Adjoa to put all her savings in.", if: "bad.bb.allin && !fixed.bb.allin", go: "allin" },
        { t: "I told Graça we're just a better bank.", if: "bad.bb.bank && !fixed.bb.bank", go: "bank" },
        { t: "I told Mulenga that Bitcoin HQ handles it.", if: "bad.bb.company && !fixed.bb.company", go: "company" },
        { t: "Does Vusi like the coffee?", if: "onboard.speciose && onboard.vusi", go: "vusi" },
        { t: "Does Njeri like the coffee?", if: "onboard.speciose && onboard.njeri", go: "njeri" },
        { t: "New sacks?", if: "onboard.speciose && onboard.graca", go: "sacks" },
        { t: "[Sort beans with her]", if: "trust.speciose < 4 && !onboard.speciose", once: true, trust: 1, go: "beans" },
        { t: "[Sort some more beans]", if: "trust.speciose < 4 && !onboard.speciose && seen.speciose.beans", trust: 1, go: "more_beans" },
        { t: "[Leave]", go: "end" }
      ]
    },
    beans: {
      say: [
        ["*", "Good. Good. Chipped. Good. After some time you hold one up to her in triumph."],
        ["speciose", "That is a stone.", "neutral"],
        ["*", "She puts it in her pocket all the same."]
      ],
      go: "again"
    },
    more_beans: {
      say: [
        ["*", "You find eleven bad beans. She reaches over and takes four more out of your good pile, still looking at the road."],
        ["speciose", "Better. Last time it was nine.", "happy"]
      ],
      go: "again"
    },

    box: {
      set: ["speciose.box"],
      say: [
        ["speciose", "Three padlocks. The brass one is mine, the blue is Consolate's, the rusty one is Déo's. Every Friday the members sit in a circle and watch it opened, and we count aloud.", "proud"],
        ["speciose", "One of us can't open it. Two of us can't open it. No two of us are cousins, and that took some arranging."],
        ["LOCK", "She has planned for conspiracy among cousins. I would like to be adopted."],
        ["STATIC", "There is dust on the padlocks. Friday was three days ago."]
      ],
      go: "again"
    },

    river: {
      say: [
        ["speciose", "'The co-op' means Immaculée's roof, and a boy's spectacles, and eleven people who can't stand each other. Say it slowly when you say it.", "wary"],
        ["speciose", "Now. Your money is in a telephone, and the telephone has gone in the river."]
      ],
      go: "river_q"
    },
    river_q: {
      say: [["speciose", "Where is the money?", "thinking"]],
      ask: [
        { t: "Not in the river. The phone only held the key, and twelve words can make that key again in another phone.", trust: 1, go: "keys" },
        { t: "The company behind the app gives you your account back.", go: "custodian" },
        { t: "Gone, I'm afraid.", go: "gone" },
        { t: "Then support will help! We have SUCH a team!", as: "HYPE", once: true, trust: -1, bad: "bb.lost", go: "support" }
      ]
    },
    custodian: {
      say: [
        ["speciose", "Then it was in the company's hand the whole time, and what fell in the river was a picture of it."],
        ["LEDGER", "Exactly so, for that kind of app. The company holds the coins and owes them to you. It can let you back in. It can also lock you out, or go under."],
        ["speciose", "I have met companies. What is the other kind?"]
      ],
      go: "river_q"
    },
    gone: {
      say: [
        ["speciose", "Then my box is better. My box floats."],
        ["LEDGER", "It's gone only if she kept nothing else. You've left out the twelve words."]
      ],
      go: "river_q"
    },
    support: {
      say: [
        ["speciose", "Who is Support? What's his surname?", "wary"],
        ["HYPE", "Helpdesk! Mister Helpdesk! Lovely man. Three children."],
        ["LOCK", "There's no such person. Graça has been arguing with counters for thirty years. Ask her which one you'd stand at for this.", "keep"]
      ],
      go: "river_q"
    },
    keys: {
      learn: ["keys"],
      say: [
        ["speciose", "So the telephone is the nail where the key was hanging.", "thinking"],
        ["you", "Yes. The coins are in the record, on thousands of computers. Whoever holds the key can move them."],
        ["speciose", "Whoever. You said that as if it was the good news."]
      ],
      go: "words_q"
    },
    words_q: {
      say: [["speciose", "And the twelve words will cut a new key for anyone who reads them. Where do they live?"]],
      ask: [
        { t: "In pencil, on paper, somewhere dry. Never on the phone.", trust: 1, go: "words" },
        { t: "Take a photo of the twelve words. Then they can't get lost.", once: true, trust: -1, bad: "bb.screenshot", go: "photo" },
        { t: "On paper, in two different houses. There's no office that can issue you another set.", need: "permission", trust: 2, go: "words" }
      ]
    },
    photo: {
      say: [
        ["speciose", "Chisomo took a photograph of my foot last week. By evening the whole market had an opinion about my shoe.", "wary"],
        ["LOCK", "Your idea, that one. Not even HYPE's. Mulenga mends phones for a living. Ask him what's in them.", "keep"]
      ],
      go: "words_q"
    },
    words: {
      say: [["*", "She sharpens a pencil with a kitchen knife. The wallet shows her twelve ordinary words, and she writes them one to a line behind her hand, though there's nobody here but you."]],
      go: "words_phone"
    },
    words_phone: { phone: { kind: "words", good: "words_good", poor: "words_poor" } },
    words_poor: {
      say: [
        ["speciose", "Would you put forty-one families there?", "wary"],
        ["LOCK", "On a screen, it gets copied. In a single place, it burns or a goat eats it. There is a goat. I've been watching it.", "keep"]
      ],
      go: "words_phone"
    },
    words_good: {
      learn: ["backup"], set: ["speciose.keys"],
      say: [
        ["speciose", "All this electricity, and at the bottom of it is a pencil.", "laugh"],
        ["*", "She folds the paper in four. Then she stops, with it in her hand, and the laugh goes."]
      ],
      go: "treasurer"
    },
    treasurer: {
      say: [
        ["speciose", "So on some bad night I could put this in my sleeve and be over the border by morning, with every family's year.", "sad"],
        ["speciose", "You've told me very well how to keep out thieves. I'm asking about the treasurer."]
      ],
      go: "locks_q"
    },
    locks_q: {
      say: [["speciose", "Who stops me?"]],
      ask: [
        { t: "I'm sure you would never do that.", go: "flatter" },
        { t: "Cut up the words. Four for you, four for Consolate, four for Déo.", go: "split" },
        { t: "Make three separate keys, one each, and a wallet that opens for any two.", trust: 1, go: "locks" },
        { t: "There's no headquarters to stop you, so the rule goes into the lock. Three keys, and every node refuses to move a coin without two.", need: "node", trust: 2, go: "locks" }
      ]
    },
    flatter: {
      say: [
        ["speciose", "You have known me for one cup of coffee, and you couldn't drink it.", "wary"],
        ["speciose", "Don't tell me about my character. Tell me about the lock."]
      ],
      go: "locks_q"
    },
    split: {
      say: [
        ["speciose", "All three pieces or nothing. Like my box."],
        ["LEDGER", "Worse than your box. Lose one piece and everything is lost. And anyone holding two pieces has only four words left to find, which is a job a computer can do. Never cut up a set of words."]
      ],
      go: "locks_q"
    },
    locks: {
      say: [["*", "She clears the cups away to make room. She fetches three real keys from somewhere in her dress and lays them out so she can think."]],
      go: "locks_phone"
    },
    locks_phone: { phone: { kind: "locks", done: "two" } },
    two: {
      learn: ["multisig"], set: ["speciose.locks"],
      say: [
        ["*", "She does it again without you. This time she puts one of the keys behind her back first."],
        ["speciose", "It opened."],
        ["you", "Any two. If one is lost, the other two can move everything to a new set."],
        ["LEDGER", "Each keyholder also keeps a copy of the wallet's plan: which three keys, any two. Without the plan, two good keys can't find their own door."],
        ["speciose", "Mine needs all three.", "thinking"],
        ["*", "Down in the market somebody drops a tray. She doesn't turn her head."]
      ],
      ask: [
        { t: "When did you last open the box?", trust: 1, go: "deo" },
        { t: "Isn't needing three safer than needing two?", go: "safer" }
      ]
    },
    safer: { say: [["LEDGER", "Safer against two crooks. Useless against a fever."], ["speciose", "Yes. Lungs, in this case."]], go: "deo" },
    deo: {
      cam: "close",
      say: [
        ["speciose", "Déo is in the hospital in town with his key round his neck. The rule says he hands it to nobody. He has never broken a rule, that's why we chose him.", "sad"],
        ["speciose", "Two Fridays now. I told the members the hinge was stuck."],
        ["HAGGLE", "School fees fall due at the end of the month. Someone is going to arrive with oil for that hinge."],
        ["you", "Two of three has a weakness as well. Two people can agree to do something bad. And if two keys are lost, it never opens again."],
        ["speciose", "Good, a fault. I was starting to think you were selling something.", "happy"]
      ],
      go: "again"
    },
    swings: {
      say: [
        ["speciose", "Adjoa taught you that. I can hear her counting it twice.", "laugh"],
        ["speciose", "What is owed stays in francs, and stays in the box. Yours can have the part we could watch shrink and still be on speaking terms."]
      ],
      go: "again"
    },

    wednesday: {
      say: [
        ["speciose", "On the Wednesday. He drank two cups and held the saucer correctly. He wanted to borrow the box. For one night, he said."],
        ["speciose", "Two of the three keyholders said no, and that's why there is still a co-op. Everybody here knows that story. I tell it at weddings.", "proud"],
        ["UBUNTU", "She told it to the tray."]
      ],
      ask: [
        { t: "Two said no. There are three keys.", go: "third" },
        { t: "That's a good story.", go: "good_story" }
      ]
    },
    good_story: { say: [["speciose", "Yes. It's very popular."], ["*", "She puts a good bean in the bad pile, and leaves it there."]], go: "again" },
    third: {
      cam: "close", set: ["clue.speciose"],
      say: [
        ["*", "Nine beans go across the tray."],
        ["speciose", "When Consolate came in, my padlock was already off. It was lying on the table, there, by your cup.", "sad"],
        ["speciose", "The washing station needed a roof. I had a column of figures. I'm good at figures."],
        ["speciose", "Consolate looked at the padlock, and she looked at me, and she said, 'I'll put some water on.' She said no to him with the kettle in her hand. She has never spoken of it."]
      ],
      ask: [
        { t: "Your padlocks worked.", trust: 1, go: "worked" },
        { t: "The members would forgive you.", go: "forgive" },
        { t: "He fooled everyone.", go: "everyone" }
      ]
    },
    forgive: {
      say: [
        ["speciose", "Oh, at once. In church, at the front, with singing. And on Monday there would be no school fees.", "angry"],
        ["speciose", "There's nobody in the world who could forgive that and have it be any use."]
      ],
      go: "worked"
    },
    everyone: { say: [["speciose", "He didn't fool Consolate. She can't add up, and he didn't fool her.", "laugh"]], go: "worked" },
    worked: {
      say: [
        ["speciose", "People see three padlocks and think of robbers. Those locks stopped me, on a Wednesday, in my good blouse.", "thinking"],
        ["speciose", "So I don't need your coin to be clever. It has to be able to tell me no."]
      ],
      go: "again"
    },

    sale: {
      say: [
        ["speciose", "One sack. We'll see how we feel about one sack."],
        ["*", "It's a sample sack, the size of your hand, with the same stripe as the big ones. Graça sews them out of the ends."],
        ["speciose", "Two thousand one hundred sats. Consolate! Come and be a witness.", "busy"],
        ["*", "Consolate wipes her hands and reads the screen aloud, name and purpose and every digit, to Spéciose, to you, and to the goat."]
      ],
      go: "bill"
    },
    bill: { phone: { kind: "invoice", to: "Terrace Coffee Co-op", for: "Coffee, 1 sample sack", sats: 2100, ok: true, paid: "lantern", refused: "unsold" } },
    unsold: { say: [["speciose", "Then nobody has lost anything. Drink your coffee. Well. Sit near it.", "neutral"]], end: true },
    lantern: {
      onboard: true,
      say: [
        ["*", "The phone chimes. The goat leaves."],
        ["+", "coffee"],
        ["speciose", "This telephone is the till, and the till can be small. When there's enough in it to be worth the network's fee, it goes up to the wallet with three keys.", "thinking"],
        ["LEDGER", "I was about to say that. I had a diagram."],
        ["*", "She and Consolate hang the lantern together, each with a hand on the wire."],
        ["speciose", "Tomorrow I'm going to tell the members about the hinge.", "proud"],
        ["*", "Her heel has come away from the box."]
      ],
      end: true
    },

    after: {
      say: [
        ["speciose", "I told them about the hinge. Nobody sang. Someone had brought oil."],
        ["speciose", "Consolate took the bus to the hospital, and Déo undid the key from his neck himself, as if she'd asked him for his trousers.", "laugh"],
        ["speciose", "We've voted. Each keyholder has a deputy now, sworn in, no cousins. The old box has learnt something from your telephone."]
      ],
      go: "again"
    },
    after_mid: {
      say: [
        ["speciose", "Déo is home, thin and full of questions. We showed him his key to the new wallet. He asked where he should put the oil.", "happy"],
        ["speciose", "Most of our money is still francs, in the green box, before you congratulate yourself."]
      ],
      go: "again"
    },
    after_full: {
      say: [
        ["speciose", "From here you can watch a sack go down the hill and count the lanterns it passes. This morning the same twenty-one hundred came back up. I knew it by its size.", "happy"],
        ["*", "Consolate is putting some water on."],
        ["speciose", "I told her. After a year. She said, 'Told me what?' and gave me the good cup.", "laugh"]
      ],
      go: "again"
    },
    vusi: {
      say: [
        ["speciose", "He takes a sack every week, pays before it's off my shoulder, and serves it with the milk already in.", "wary"],
        ["speciose", "I've asked him to stop. He has asked me to stop asking."]
      ],
      go: "again"
    },
    njeri: { say: [["speciose", "She drinks it standing, in two swallows, says 'lovely', and pays me with the other hand. How would she know?", "laugh"]], go: "again" },
    sacks: {
      say: [
        ["speciose", "Fifty, from Graça. We paid from the three-key wallet. Consolate and I pressed at the same moment. Graça said she ought to have brought rice to throw.", "laugh"]
      ],
      go: "again"
    },

    allin: {
      fix: "bb.allin",
      say: [
        ["*", "She puts the spoon down."],
        ["speciose", "Our harvest goes to the port on three lorries. It would fit in two. One year a lorry went into a ravine, and that year we were poor. We weren't finished.", "angry"],
        ["LEDGER", "Bitcoin has fallen by three quarters or more several times. Coming back took years, and nothing obliges it to come back next time."],
        ["speciose", "What you owe, what you'll eat, what the school will ask for: never those. A small part, that you could lose and still sleep. Go down and say 'small part' to Adjoa. Go now, the coffee will wait."]
      ],
      go: "again"
    },
    bank: {
      fix: "bb.bank",
      say: [
        ["speciose", "What does a bank do with your money?"],
        ["you", "It keeps it safe."],
        ["speciose", "It lends it to a man with a lorry, and writes in a book that it owes you. My box owes me nothing. It's a box.", "laugh"],
        ["LEDGER", "Hold your own keys and nobody owes you, nobody can refuse you, and nobody can rescue you. Let a company hold them and you're nearer to a bank, usually without the bank's guarantees."],
        ["speciose", "So go and tell Graça there's no manager. She'll be sorry. She enjoys a manager."]
      ],
      go: "again"
    },
    company: {
      fix: "bb.company",
      say: [
        ["speciose", "And which of us is the headquarters of this box?"],
        ["you", "You are the treasurer."],
        ["speciose", "I have one key and a pencil. Rob me, and you've got one key and a pencil."],
        ["LEDGER", "Bitcoin has no master key and no head office. Each person holds their own keys, and anyone who cares to can run the rules and check."],
        ["speciose", "He'll have asked you for a street. Tell him there isn't one. It'll make his week.", "happy"]
      ],
      go: "again"
    },
    own_screenshot: {
      say: [
        ["speciose", "I never did. The shoe decided it.", "laugh"],
        ["speciose", "But it's a steep hill, and you came back up it to tell me. The other one never climbed it twice."]
      ],
      go: "again"
    },
    own_ban: {
      say: [
        ["speciose", "Difficult. Yes. That I recognise.", "laugh"],
        ["you", "They can stop shops taking it, or close the places that change it. So we should know the rules here before we start."],
        ["speciose", "I'll ask at the office on Thursday. It'll take until Friday week. You see, I had planned for difficult. I hadn't planned for tomorrow.", "happy"]
      ],
      go: "again"
    },
    own_lost: {
      say: [
        ["speciose", "No surname, then.", "neutral"],
        ["you", "No surname. If the words are gone and the phone is gone, nobody can bring it back."],
        ["speciose", "Then I'll stop looking for him and sharpen the pencil. A second copy, at Consolate's sister's.", "happy"]
      ],
      go: "again"
    }
  }
});
