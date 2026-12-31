// Sunday, barber, Nigeria. He lost the most, and he brought eleven friends in with him. He talks to his whole shop at once,
// and to PoWBoT only through the mirror, until he turns the chair. His test is a bill with the wrong name on it.
// While a wrong claim told in his shop stands, he will not sell: the pay answer goes to a wait_ scene, which names the claim and who can put it right.
SK.story.add("sunday", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after_end" },
    { if: "told.sunday && !seen.sunday.after_told", go: "after_told" },
    { if: "count.onboard == 7 && !seen.sunday.eve", go: "eve" },
    { if: "onboard.sunday && count.onboard >= 5 && !sunday.chalk", go: "chalk" },
    { if: "onboard.sunday && count.onboard >= 6 && seen.sunday.after && !seen.sunday.after_late", go: "after_late" },
    { if: "onboard.sunday && seen.sunday.after", go: "after_again" },
    { if: "onboard.sunday", go: "after" },
    { if: "sunday.turned", go: "again" },
    { if: "met.sunday", go: "back" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.sunday", "sunday.later"], cam: "wide",
      say: [
        ["you", "Good day. My name is PoWBoT."],
        ["sunday", "Baba Tunde, keep your head still. I am holding clippers.", "angry"],
        ["sunday", "There is a robot in my mirror, standing behind me in my own shop. If I turn round, I will shout words at it that children should not hear. And there are children on my bench.", "angry"],
        ["HAGGLE", "His board shows nine haircuts, and you have no hair. What can you buy here?"]
      ],
      ask: [
        { t: "I am not the Professor's robot. You can trust me.", if: "!story.knows && !bad.bb.trustme && !cleared.bb.trustme", bad: "bb.trustme", trust: -1, go: "trustme" },
        { t: "I can't remember the Professor's three Saturdays. I remember only rain, and then Ziada's bench.", go: "unknown", trust: 1 },
        { t: "Shall I go?", go: "leave_offer" }
      ]
    },
    trustme: {
      say: [
        ["sunday", "Baba Tunde, did you hear the robot? It said \"trust\". The robot on the stage said \"trust\" all day long, Saturday after Saturday, and it never got tired.", "angry"],
        ["sunday", "Go back to Ziada, robot. She mended you. Ask her what the word \"trust\" has cost the people in this shop.", "wary"]
      ],
      go: "mirror"
    },
    unknown: {
      say: [
        ["sunday", "The robot doesn't know! Baba Tunde, a robot helped to rob us, and now a robot comes back and says that it can't remember.", "angry"],
        ["sunday", "What? Baba Tunde says that the robot on the stage never once said \"I don't know\". Baba Tunde should keep his head still.", "wary"]
      ],
      go: "mirror"
    },
    leave_offer: {
      say: [
        ["sunday", "Now the robot asks if it should go! It should have asked that a year ago, before the Professor's first Saturday.", "angry"],
        ["sunday", "No. The robot stays where I can see it, beside the broom.", "wary"]
      ],
      go: "mirror"
    },
    back: {
      set: ["sunday.later"],
      say: [["sunday", "Baba Tunde. The robot is in my mirror again.", "wary"]],
      go: "mirror"
    },
    // He works with his back to PoWBoT. What he has to say, he says to the man in the chair.
    mirror: {
      ask: [
        { t: "[Put Adjoa's soup on Sunday's shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup" },
        { t: "[Look at the bowl on Sunday's shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "[Take the broom and sweep the floor]", if: "trust.sunday < 2 && !seen.sunday.sweep", trust: 1, go: "sweep" },
        { t: "[Sweep under the bench as well]", if: "trust.sunday < 2 && seen.sunday.sweep", trust: 1, go: "sweep_more" },
        { t: "[Baba Tunde, the man in the chair, is whispering to you. Listen]", if: "!seen.sunday.tunde", go: "tunde" },
        { t: "[Sunday's hair clippers have stopped. Wait]", if: "trust.sunday >= 2", go: "turned" },
        { t: "I said \"trust me\" in this shop. That was wrong.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I told Baba Tunde that bitcoin was guaranteed to double. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave Sunday's shop quietly]", go: "end" }
      ]
    },
    sweep: {
      say: [
        ["sunday", "Baba Tunde, tell the robot that it missed the corner.", "neutral"],
        ["you", "I did miss the corner."]
      ],
      go: "mirror"
    },
    sweep_more: {
      say: [
        ["*", "Under the bench you find a comb, a button and many sweet wrappers."],
        ["sunday", "Baba Tunde, tell the robot that the comb has been missing since my daughter's wedding.", "wary"]
      ],
      go: "mirror"
    },
    tunde: {
      say: [["*", "Baba Tunde leans towards you from the barber's chair. His name means the father of Tunde, and nobody in the market calls him anything else. \"Your bitcoin,\" he whispers, loudly enough for the whole shop to hear. \"Does it double, like Golden Block?\""]],
      ask: [
        { t: "Yes. Bitcoin is guaranteed to double.", if: "!bad.bb.double && !cleared.bb.double", bad: "bb.double", trust: -1, go: "double" },
        { t: "No. The price of bitcoin can go down, and nobody can promise that it will go up.", go: "tunde_no", trust: 1 },
        { t: "Bitcoin only doubles if you wait long enough.", go: "tunde_wait" }
      ]
    },
    double: {
      say: [
        ["sunday", "Baba Tunde, ask the robot who gives the guarantee. I want his name, his address, and his mother's village.", "angry"],
        ["sunday", "Mzee Kito taught half the people in this market to count. Let the robot go and say \"guaranteed\" to him. I want to hear the old man laugh from here.", "wary"]
      ],
      go: "mirror"
    },
    tunde_wait: {
      say: [["sunday", "\"Long enough.\" How long is long enough, Baba Tunde? I will tell you. It is always one day longer than you have waited.", "wary"]],
      go: "mirror"
    },
    tunde_no: {
      say: [["sunday", "Baba Tunde! Why do you look disappointed? You wanted bitcoin to double! That is how the Professor fooled us!", "angry"]],
      go: "mirror"
    },

    // ---- Adjoa's bowl. It is eaten between one visit and the next ------------------------------------------------------
    soup: {
      set: ["sunday.soup"], unset: ["sunday.later"],
      say: [
        ["sunday", "What is that on my shelf? That is one of Adjoa's bowls. Baba Tunde, nobody asked you to smell it.", "wary"],
        ["you", "I paid Adjoa for the soup in sats."],
        ["sunday", "Adjoa took sats? From you? Adjoa trusts nobody. She counts the money twice, even when the priest pays her.", "thinking"],
        ["you", "She says that she has filled your bowl every noon for a year."],
        ["sunday", "Every noon.", "sad"],
        ["sunday", "Leave the bowl there. I am not hungry."]
      ],
      end: true
    },
    bowl: {
      set: ["sunday.bowl"],
      say: [
        ["*", "The bowl is empty. It has been washed."],
        ["sunday", "Baba Tunde was hungry. Take the bowl back to Adjoa.", "neutral"]
      ],
      end: true
    },

    // ---- The chair -------------------------------------------------------------------------------------------------------
    turned: {
      set: ["sunday.turned"], cam: "close",
      say: [
        ["*", "Sunday turns round at last. He is smaller than he looked in the mirror."],
        ["sunday", "Good day. My mother taught me to answer a greeting, whoever gives it. Baba Tunde, get up, your haircut is finished. You, robot. Sit in the chair.", "wary"],
        ["sunday", "No hair, no beard, and no opinion about football. You are the quietest customer who has ever sat in this chair.", "neutral"],
        ["sunday", "I can't cut your hair, so I will polish your head. Whatever robot you are, your head is dirty.", "thinking"]
      ],
      go: "chair"
    },
    again: {
      set: ["sunday.later"],
      say: [["sunday", "Sit in the chair. I have not finished your head.", "neutral"]],
      go: "chair"
    },
    chair: {
      ask: [
        { t: "[Sit still while Sunday polishes your head]", if: "!sunday.crypto", go: "crypto" },
        { t: "How did the Professor fool you? You see everything in that mirror.", if: "sunday.crypto && !sunday.trap", go: "promise" },
        { t: "What is written on the back of your mirror?", if: "sunday.trap && !clue.sunday", minTrust: 3, go: "list" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday && !bad.bb.trustme && !bad.bb.double", minTrust: 4, go: "pay" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday && (fixed.bb.trustme || fixed.bb.double)", go: "wait_own" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday && !(fixed.bb.trustme || fixed.bb.double) && bad.bb.trustme", go: "wait_trustme" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday && !(fixed.bb.trustme || fixed.bb.double) && !bad.bb.trustme && bad.bb.double", go: "wait_double" },
        { t: "[Think about telling Sunday what you were]", if: "story.knows && clue.sunday && !told.sunday && !story.done", go: "tell" },
        { t: "[Put Adjoa's soup on Sunday's shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup" },
        { t: "[Look at the bowl on Sunday's shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "I told Vusi that a bitcoin payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa that bitcoin would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in this shop. That was wrong.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I told Baba Tunde that bitcoin was guaranteed to double. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Sit still and be polished]", if: "sunday.crypto && trust.sunday < 4", trust: 1, go: "polish" },
        { t: "[Leave Sunday's shop]", go: "end" }
      ]
    },
    polish: {
      say: [["sunday", "Do you know what I like about you? You can't tell me about your marriage. Everybody else who sits in this chair talks about his marriage for half an hour.", "neutral"]],
      go: "chair"
    },
    wait_own: {
      say: [["sunday", "Pay? Baba Tunde, the robot wants to pay! First let the robot tell this shop what he heard when he went to ask. We are listening, robot.", "wary"]],
      go: "chair"
    },
    wait_trustme: {
      say: [["sunday", "Pay? Baba Tunde, the robot wants to pay! First go back to Ziada, robot. Ask her what the word \"trust\" has cost the people in this shop. Your head will still be dirty when you come back.", "wary"]],
      go: "chair"
    },
    wait_double: {
      say: [["sunday", "Pay? Baba Tunde, the robot wants to pay! First go and say \"guaranteed to double\" to Mzee Kito, under the baobab. Your head will still be dirty when you come back.", "wary"]],
      go: "chair"
    },

    // ---- Crypto got here first: how many did the maker keep? ---------------------------------------------------------
    crypto: {
      say: [
        ["sunday", "After the Professor ran away, my nephew found out how Golden Block was made. The Professor made every coin of Golden Block himself, in one afternoon. He gave himself nine coins out of every ten. Then he came here and sold us the tenth coin.", "angry"],
        ["sunday", "So don't tell me about the future. Tell me how many bitcoins the maker of bitcoin gave to himself, before anybody else could have one.", "wary"]
      ],
      ask: [
        { t: "The maker of bitcoin kept only a fair share for himself, for all his work.", trust: -1, go: "crypto_no" },
        { t: "The maker of bitcoin gave himself no bitcoins. He had to earn them by the same rules as everybody else.", trust: 1, go: "crypto_yes" },
        { t: "Who cares who had the first bitcoins? Buy bitcoin now, and you will be one of the early people.", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "The maker of bitcoin kept most of the coins for himself, I am sure. The makers of coins always do.", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["sunday", "Earn them how?", "wary"],
        ["you", "About every ten minutes, new bitcoins go to one of the computers that do bitcoin's work. His computer did that work, like anybody's. The first bitcoins were easy to earn, because very few people were trying."],
        ["sunday", "So he came early, and the early coins were cheap for him. And where is this maker now?", "thinking"],
        ["you", "Nobody knows who he was. He went away years ago, and bitcoin has worked without him ever since."],
        ["sunday", "He went away! Baba Tunde, do you hear? The Professor also went away.", "angry"],
        ["you", "The Professor took your money with him. Bitcoin's record is open, and anybody can read it. As far as anybody can see, nearly all of the maker's bitcoins have never moved."],
        ["sunday", "A man who made money, and did not spend it. I don't understand that man, Baba Tunde. But I can't find the lie.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["sunday", "A fair share! Baba Tunde, did the robot say \"fair share\"? The Professor said \"fair share\". He said it with his hand on my shoulder.", "angry"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["sunday", "\"One of the early people.\" Those are the Professor's words. In one afternoon I repeated those words to everybody in this market.", "angry"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [["sunday", "I asked the robot for a number, and it gives me a guess.", "angry"]],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["sunday.crypto"],
      say: [["sunday", "Hold still. You have a mark on your head.", "neutral"]],
      go: "chair"
    },

    // ---- What his proof was proof of ---------------------------------------------------------------------------------
    promise: {
      say: [
        ["sunday", "Listen well, everybody on this bench, because people tell this story as if we were fools. I asked the Professor fifty questions. He sat in my shop and drank my water, and he had fifty answers.", "angry"],
        ["sunday", "To the crowd he said, \"Trust me.\" To me he said, \"Don't trust me, Sunday. Try Golden Block with a little money.\" So I gave him a little money. Ten days later he brought my money back doubled, in cash, and I counted it on the shelf under this mirror.", "neutral"],
        ["sunday", "So I had proof. I had held the doubled money in my hand. Now tell me, robot. What did that doubled money prove?", "thinking"]
      ],
      ask: [
        { t: "The doubled money proved that Golden Block worked, until the Professor got greedy.", go: "pr_worked" },
        { t: "The doubled money proved that the Professor had somebody else's money to give you.", go: "pr_other", trust: 1 },
        { t: "The doubled money proved nothing that you could check for yourself, without asking the Professor.", need: "node", go: "pr_check", trust: 2 },
        { t: "The doubled money proved that you should have asked fifty-one questions.", go: "pr_blame", trust: -1 }
      ]
    },
    pr_other: {
      say: [["sunday", "It was somebody else's money. My wife is still wearing the shoes that I bought with it.", "sad"]],
      go: "pr_done"
    },
    pr_worked: {
      say: [["sunday", "Golden Block never worked! It had no farm and no shop to earn money. It had only a line of people, and a cash box. The Professor paid the first people in the line with the money of the people who came after them!", "angry"]],
      go: "pr_done"
    },
    pr_check: {
      say: [
        ["sunday", "Yes. I looked at the Professor's certificate, his cash and his good shoes. The Professor himself showed me every one of those things.", "thinking"],
        ["sunday", "You learnt that from Mulenga. That man will not believe that it is raining until he has put a bucket outside and measured the water.", "laugh"]
      ],
      go: "pr_done"
    },
    pr_blame: {
      say: [
        ["sunday", "Fifty-one questions. My mother-in-law told me the same. I did not thank her either.", "angry"],
        ["UBUNTU", "Every night for a year, Sunday has asked himself what he should have asked the Professor."]
      ],
      go: "pr_done"
    },
    pr_done: {
      learn: ["promise"],
      say: [
        ["you", "Bitcoin promises you nothing. Nobody promises that the price will double, or when. You can lose money on bitcoin with no thief anywhere near you."],
        ["sunday", "Then why has nobody ever stood on a stage with a microphone and said so?", "wary"],
        ["sunday", "You talk well. I have been robbed by a man who talked well. Now I want to see what you do.", "thinking"]
      ],
      go: "trap"
    },

    // ---- The bill with the wrong name --------------------------------------------------------------------------------
    trap: {
      cam: "two",
      say: [["sunday", "Nine hundred sats, for one polish. Here is the bill. Pay it.", "neutral"]],
      phone: { kind: "invoice", to: "Blessing Sunglasses", for: "Polish, 1 head", sats: 900, ok: false, odd: "The name at the top is Blessing Sunglasses. You are in Sunday's chair, paying Sunday.", paid: "fool", refused: "caught" }
    },
    fool: {
      set: ["sunday.trap"], learn: ["invoice"],
      say: [
        ["*", "Next door, a phone makes a sound, and a woman laughs. \"God bless you, robot!\" she calls. \"I told Sunday that you would not read it!\""],
        ["sunday", "The robot paid Blessing! It swept my floor, it sat in my chair, and then it paid the woman next door!", "laugh"],
        ["you", "Can Blessing send the sats back?"],
        ["sunday", "She can. Ask her if she will. You read the price on the bill, and you didn't read the name. My friend, I did the same with the Professor's paper, and I lost far more than nine hundred sats.", "neutral"]
      ],
      go: "face"
    },
    caught: {
      set: ["sunday.trap"], learn: ["invoice"], trust: 2, cam: "close",
      say: [
        ["you", "The name on this bill is Blessing Sunglasses. I am not paying it."],
        ["sunday", "HA! The robot read the bill! Baba Tunde, it READ the bill! Blessing sells sunglasses next door, and she bet me that the robot would not read it. Now she owes me a pair of her big sunglasses!", "laugh"],
        ["sunday", "A year ago the whole market was looking at me. The Professor put a paper in my hand, and I said yes, yes, fine. Today everybody on this bench was looking at you, and you read the bill.", "thinking"]
      ],
      go: "face"
    },
    face: {
      cam: "close",
      say: [
        ["*", "Sunday turns the mirror on its hinge, so that you can see your own face. As the mirror turns, you see writing on the back of it."],
        ["sunday", "I have watched faces in this mirror for twenty years. The robot on the stage had your face, and it had your smile. I waved at it once, like a fool.", "thinking"],
        ["sunday", "People ask me, \"Sunday, is it the same robot?\" They must not ask me. I looked at the Professor for three weeks, and I saw a friend. Nobody should believe my eyes.", "sad"]
      ],
      go: "chair"
    },

    // ---- The back of the mirror --------------------------------------------------------------------------------------
    list: {
      set: ["clue.sunday"], cam: "close",
      say: [
        ["*", "Sunday swings the mirror right round. On the back are eleven names. Beside each name is a long row of small boxes. One row has many ticks in it. Ten rows are empty."],
        ["sunday", "We had an esusu, a savings circle. There were twelve of us, for nine years. Every month each of us put money in, and one of us took all of that month's money home. In nine years nobody missed a month.", "proud"],
        ["sunday", "When my money came back doubled, I bought my wife new shoes, and I took her to the circle's meeting in them. Nobody needed to ask me if Golden Block paid.", "sad"],
        ["sunday", "And on the Professor's last Saturday I was the one holding the microphone. \"Ladies and gentlemen, my good friend the Professor.\" I had ironed my best shirt.", "sad"],
        ["sunday", "My eleven friends trusted me. They had only just met the Professor.", "sad"],
        ["sunday", "So I cut my friends' hair without pay, until I have paid back what they lost. One tick is one free haircut. Ten of the eleven friends have never come. Baba Tunde comes every ten days, and his hair does not grow so fast.", "neutral"]
      ],
      ask: [
        { t: "Baba Tunde does not come for the haircut.", go: "list_tunde" },
        { t: "The Professor used you. You were his proof that Golden Block paid.", go: "list_proof" },
        { t: "[Swing the mirror back for Sunday]", go: "list_shut" }
      ]
    },
    list_tunde: {
      say: [["sunday", "I know. Baba Tunde comes to sit with me. If I say more, I will cry in front of my customers.", "sad"]],
      go: "chair"
    },
    list_proof: {
      say: [["sunday", "Yes. The doubled money that the Professor paid me was his advertisement. It was the cheapest advertisement that he ever bought. And he still argued with me over the price of his haircut.", "angry"]],
      go: "chair"
    },
    list_shut: {
      say: [["sunday", "Leave the names where they are. Your head is shining nicely now.", "neutral"]],
      go: "chair"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["sunday", "Now read this bill, all of you. Read the name, the price, and what the money is for. Baba Tunde, find your glasses. Nobody in this shop pays a bill that he has not read.", "busy"]
      ],
      phone: { kind: "invoice", to: "Sunday Best Barbers", for: "Polish, 1 head", sats: 900, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["sunday", "The robot refused! There is nothing wrong with that bill! I am being doubted in my own shop, and I have never been so happy.", "laugh"],
        ["sunday", "Take your time. This time the name on the bill is mine.", "neutral"]
      ],
      go: "chair"
    },
    paid: {
      say: [
        ["sunday", "Nine hundred sats have come, and I gave you a polish for them. Is that all? The Professor paid me to bring my friends. Must I bring a friend to you?", "thinking"],
        ["you", "No. You need not bring anybody."],
        ["sunday", "Then hear me, all of you. I am not telling anybody to take sats. A year ago I told you what to do with your money, and I was wrong. Today I only show you what is on my phone.", "neutral"],
        ["sunday", "Where is Chisomo? I want a sticker on this mirror, where every customer in my chair must look at it.", "happy"]
      ],
      go: "stuck"
    },
    // The sticker goes up here, after he has asked for it. The second parcel comes with it.
    stuck: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Chisomo brings the sticker, and a parcel with your name on it. In the parcel are a tin of metal polish and a message: \"For a robot who has slept out in the rain. Rust begins behind the ears. From a friend.\""],
        ["sunday", "This is expensive polish. Who is this friend, Chisomo?", "wary"],
        ["chiso", "The parcel came on the night bus. That is all I know.", "sad"],
        ["FUD", "Who knows that you slept out in the rain?"],
        ["sunday", "I still don't like your face. But your head is some of my best work. Take this cloth, and polish your head in small circles."],
        ["+", "cloth"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      set: ["sunday.later"],
      say: [
        ["sunday", "My robot! Stand by the door. Customers come in to look at you. Don't stand too close to them. Your head shines in their eyes.", "happy"],
        ["sunday", "Three people have paid me in sats. I made each of them read the bill out loud first, like a child reading in front of the school.", "proud"]
      ],
      go: "after_hub"
    },
    // The last evening. He hopes to get his friends' money back, and he is ashamed of hoping.
    eve: {
      set: ["sunday.later"],
      say: [
        ["sunday", "I am shutting the shop at five o'clock! A doctor has come to give this market its money back. Baba Tunde, stop laughing. I only want to hear what the man says.", "wary"],
        ["*", "Sunday's best shirt hangs beside the mirror, newly ironed. His broom stands at the door."]
      ],
      go: "after_hub"
    },
    after_again: {
      set: ["sunday.later"],
      say: [["sunday", "My robot! Stand by the door.", "happy"]],
      go: "after_hub"
    },
    after_late: {
      set: ["sunday.later"],
      say: [
        ["*", "The mirror is turned with its back to the room. All eleven rows are full of ticks now. Ten of the rows are ticked in ten different kinds of handwriting."],
        ["sunday", "I came back from my lunch, and ten men were sitting here. They are the ten friends who never came for their free haircuts. For a year they have crossed the road to keep away from me. They had ticked their own rows, with my pen. I said, you can't tick those boxes, you have not had the haircuts.", "sad"],
        ["sunday", "Baba Tunde said, \"Sunday. Every box on your mirror is ticked. You have paid us.\""],
        ["sunday", "Now they want to start the savings circle again, and they want me to keep the account book. I said that I would think about it. I have already ironed my best shirt.", "laugh"]
      ],
      go: "after_hub"
    },
    chalk: {
      set: ["sunday.chalk", "sunday.later"], cam: "close",
      say: [
        ["*", "There is a new line at the bottom of Sunday's price board, in fresh chalk. ROBOT POLISH: 900 SATS."],
        ["LEDGER", "Sunday did not turn a price in notes into sats. He chose a number of sats."],
        ["sunday", "What are you looking at? That is what a robot polish costs. I said nine hundred sats, and you paid nine hundred sats.", "neutral"],
        ["you", "If the price of bitcoin moves, nine hundred sats will buy you more bread, or less."],
        ["sunday", "Then I will fetch the chalk and change the number. The price of a haircut stays in notes, because my landlord wants his rent in notes. I am not mad. But a robot polish is a new thing, and it can have a new kind of price.", "laugh"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "[Think about telling Sunday what you were]", if: "story.knows && clue.sunday && !told.sunday && !story.done", go: "tell" },
        { t: "Do you eat at Adjoa's now?", if: "sunday.bowl && !story.done", once: true, go: "web_adjoa" },
        { t: "Is that Mulenga's hair on the floor?", if: "onboard.mulenga", once: true, go: "web_mulenga" },
        { t: "Did Blessing keep the sats that I paid her by mistake?", if: "seen.sunday.fool", once: true, go: "web_blessing" },
        { t: "Has Blessing given you the sunglasses that she owes you?", if: "seen.sunday.caught", once: true, go: "web_bet" },
        { t: "[Put Adjoa's soup on Sunday's shelf]", if: "onboard.adjoa && !sunday.soup && !story.done", go: "soup" },
        { t: "[Look at the bowl on Sunday's shelf]", if: "sunday.soup && sunday.later && !sunday.bowl && !story.done", go: "bowl" },
        { t: "I told Vusi that a bitcoin payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa that bitcoin would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "[Leave Sunday's shop]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [
        ["sunday", "No. A year ago I held the Professor's microphone, and Adjoa carried her tin up to the stage. I have not sat on her bench since.", "sad"],
        ["sunday", "Her soup comes across the market now. Baba Tunde eats the soup. I only wash the bowl. Baba Tunde, stop laughing.", "wary"]
      ],
      go: "after_hub"
    },
    web_mulenga: {
      say: [
        ["sunday", "It is Mulenga's hair. He tried to tell me how sats work, with a drawing. I said, brother, I only cut hair.", "laugh"],
        ["sunday", "Then I asked him what he saw on the Professor's last Saturday. Mulenga has come to this chair every month for a year, and I had never asked him. I listened for an hour, with half his hair cut.", "sad"]
      ],
      go: "after_hub"
    },
    web_blessing: {
      say: [["sunday", "Blessing kept the sats. She says that you have bought a pair of her big sunglasses, and she is keeping the sunglasses for you. Next time, read the name on the bill.", "laugh"]],
      go: "after_hub"
    },
    web_bet: {
      say: [["sunday", "She has. They are her biggest sunglasses. I wear them when I count my money, so that nobody can see if I am pleased.", "laugh"]],
      go: "after_hub"
    },

    // ---- After the last evening -----------------------------------------------------------------------------------------
    after_end: {
      set: ["sunday.later"],
      say: [["sunday", "The savings circle met on Friday, with thirteen chairs. Adjoa took the first turn, and she counted the money twice in front of all of us. Nobody minded.", "happy"]],
      go: "after_hub"
    },
    after_secret: {
      say: [["sunday", "A year ago my eleven friends paid the Professor because of me. Last night they paid him again because of you. Now you know how I have slept this year.", "sad"]],
      end: true
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.sunday"], trust: -1, cam: "two",
      say: [
        ["sunday", "Baba Tunde. Did you hear the robot? It was the Professor's robot. It says so itself, in my shop, in front of my mirror.", "angry"],
        ["you", "Yes. I stood beside you, and a tape spoke out of my chest."],
        ["sunday", "Eleven names are written on the back of that mirror! Out! Take your shining head out of my shop!", "angry"],
        ["*", "A towel hits the door behind you."]
      ],
      end: true
    },
    tell: {
      say: [
        ["FUD", "Sunday has a broom, a towel and eleven names on his mirror."],
        ["LOCK", "A secret like yours does not stay on one bench. If Sunday must hear it, he should hear it from you."]
      ],
      ask: [
        { t: "Sunday, I was the robot beside you on the stage.", go: "told" },
        { t: "[Say nothing today]", if: "!onboard.sunday", go: "chair" },
        { t: "[Say nothing today]", if: "onboard.sunday", go: "after_hub" }
      ]
    },
    after_told: {
      trust: 2, set: ["sunday.later"],
      say: [
        ["sunday", "Baba Tunde, the robot has come back. Give me my towel.", "wary"],
        ["sunday", "I stood on that stage as well, robot. I held the microphone, and nobody had put a tape in my chest. I said every word myself. Sit in the chair. Your head is dull.", "sad"]
      ],
      end: true
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_zero: {
      fix: "bb.zero",
      say: [
        ["sunday", "Worth nothing by Christmas! And who told you that?", "angry"],
        ["sunday", "The Professor told me that Golden Block doubles in thirty days. You told Adjoa that bitcoin will be worth nothing by Christmas. It is the same trick. Both of you say that you know what will happen next month, and nobody knows.", "thinking"],
        ["sunday", "Go back to Adjoa and say this. \"The price of bitcoin can fall a long way, and I don't know when.\" No crowd ever came to hear a man say that.", "neutral"]
      ],
      end: true
    },
    fix_refund: {
      fix: "bb.refund",
      say: [
        ["sunday", "Reverse a payment! Do you know who I telephoned, the morning after the Professor ran away? The police, the bank, and the bus station. Nobody could bring my money back.", "angry"],
        ["sunday", "The Professor took cash, and nobody can take a cash payment back. If bitcoin is the same, say so. \"Once you pay, the money is gone, unless the other person chooses to send it back.\"", "neutral"],
        ["sunday", "Then read the bill before you pay! Go and tell Vusi that the barber says so. A payment is like a haircut. Once I have cut the hair, I can't put it back.", "thinking"]
      ],
      end: true
    },
    own_trustme: {
      say: [
        ["you", "I told this shop to trust me. I had no right to say it. I can't remember one day before Ziada's bench."],
        ["sunday", "Then what can I believe?", "wary"],
        ["you", "Only a thing that you can check for yourself, when I am not in the room."],
        ["sunday", "So I should not trust you.", "thinking"],
        ["you", "Please don't."],
        ["sunday", "That is the best thing anybody has said in this shop for a year. Baba Tunde, write it down.", "happy"]
      ],
      end: true
    },
    own_double: {
      say: [
        ["you", "I told Baba Tunde that bitcoin was guaranteed to double. Nobody can guarantee that, and the price can fall hard."],
        ["sunday", "Did old Kito laugh at you?", "neutral"],
        ["you", "Yes. Then he put one seed in a hole on his game board, and he told me to call him when the one seed had become two seeds."],
        ["sunday", "And did the one seed become two seeds?"],
        ["you", "No. One seed in a hole stays one seed."],
        ["sunday", "I know. I have been waiting a year for my money to come back.", "sad"]
      ],
      end: true
    },
  }
});
