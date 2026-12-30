// Sunday, barber, Nigeria. He lost the most, and he brought eleven friends in with him. He talks to his whole shop at once,
// and to PoWBoT only through the mirror, until he turns the chair. His test is a bill with the wrong name on it.
SK.story.add("sunday", {
  start: [
    { if: "onboard.sunday && count.onboard >= 5 && !sunday.chalk", go: "chalk" },
    { if: "onboard.sunday && count.onboard >= 6 && seen.sunday.after_mid && !seen.sunday.after_late", go: "after_late" },
    { if: "onboard.sunday && count.onboard >= 3 && seen.sunday.after && !seen.sunday.after_mid", go: "after_mid" },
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
        ["you", "Good morning. My name is PoWBoT."],
        ["sunday", "Baba Tunde, don't move your head.", "angry"],
        ["sunday", "There is a thing in my mirror, standing behind me in my own shop. If I turn round, I will say to it what I have been saying to my ceiling every night for a year. And there are children on my bench.", "angry"],
        ["HAGGLE", "Nine styles on his board, and none of them is for a head with no hair. What can we buy here?"]
      ],
      ask: [
        { t: "You can trust me. I am the real one.", as: "HYPE", if: "!bad.bb.trustme && !cleared.bb.trustme", bad: "bb.trustme", trust: -1, go: "trustme" },
        { t: "I don't know if that was me. I can't remember.", go: "unknown", trust: 1 },
        { t: "Shall I go?", go: "leave_offer" }
      ]
    },
    trustme: {
      say: [
        ["sunday", "Tunde, did you hear it? \"Trust.\" That is the word. The one on the stage said it all day long, for three Saturdays, and it never got tired.", "angry"],
        ["sunday", "Somebody take it back to Ziada. She mended it. Let her tell it what that word costs in this shop.", "wary"]
      ],
      go: "mirror"
    },
    unknown: {
      say: [
        ["sunday", "It doesn't know! Tunde, the thief of the year has come back as a lost child.", "angry"],
        ["sunday", "What? Tunde says that the other one never once said \"I don't know\". Tunde should keep his head still.", "wary"]
      ],
      go: "mirror"
    },
    leave_offer: {
      say: [
        ["sunday", "Now it asks! It should have asked before the first Saturday.", "angry"],
        ["sunday", "No. It stays where I can see it. Beside the broom.", "wary"]
      ],
      go: "mirror"
    },
    back: {
      set: ["sunday.later"],
      say: [["sunday", "Tunde. It is in my mirror again.", "wary"]],
      go: "mirror"
    },
    // He works with his back to PoWBoT. What he has to say, he says to the man in the chair.
    mirror: {
      ask: [
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "[Take the broom and sweep the floor]", if: "trust.sunday < 2 && !seen.sunday.sweep", trust: 1, go: "sweep" },
        { t: "[Sweep under the bench as well]", if: "trust.sunday < 2 && seen.sunday.sweep", trust: 1, go: "sweep_more" },
        { t: "[The man in the chair is whispering to you. Listen]", if: "!seen.sunday.tunde", go: "tunde" },
        { t: "[The clippers have stopped. Wait]", if: "trust.sunday >= 2", go: "turned" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave quietly]", go: "end" }
      ]
    },
    sweep: {
      say: [
        ["sunday", "Baba Tunde, tell it that it missed the corner.", "neutral"],
        ["you", "I did miss the corner."]
      ],
      go: "mirror"
    },
    sweep_more: {
      say: [
        ["*", "Under the bench you find a comb, a button and many sweet papers."],
        ["sunday", "Tell it that comb has been missing since my daughter's wedding.", "wary"]
      ],
      go: "mirror"
    },
    tunde: {
      say: [["*", "The man in the chair leans towards you as far as the cape allows. \"This one,\" he whispers, very loudly. \"Does this one also double?\""]],
      ask: [
        { t: "It is as good as guaranteed.", as: "HYPE", if: "!bad.bb.double && !cleared.bb.double", bad: "bb.double", trust: -1, go: "double" },
        { t: "No. It can go down, and nobody is in charge of making it go up.", go: "tunde_no", trust: 1 },
        { t: "Only if you wait long enough.", go: "tunde_wait" }
      ]
    },
    double: {
      say: [
        ["sunday", "Baba Tunde, ask it who gives the guarantee. His name, his address, and his mother's village.", "angry"],
        ["sunday", "Mzee Kito taught half this market to count. Let it go and say \"guaranteed\" to him. I want to hear the old man laugh from here.", "wary"]
      ],
      go: "mirror"
    },
    tunde_wait: {
      say: [["sunday", "\"Long enough.\" How long is that, Tunde? I will tell you. It is one day longer than you waited.", "wary"]],
      go: "mirror"
    },
    tunde_no: {
      say: [["sunday", "Tunde! Why is your face disappointed? You see? This is how he got in!", "angry"]],
      go: "mirror"
    },

    // ---- Adjoa's bowl. It is eaten between one visit and the next ------------------------------------------------------
    soup: {
      set: ["sunday.soup"], unset: ["sunday.later"],
      say: [
        ["sunday", "What is that on my shelf? Light soup. Still warm. Tunde, nobody asked you to smell it.", "wary"],
        ["you", "It is from Adjoa. I paid her for it in sats."],
        ["sunday", "Adjoa took sats? From you? Adjoa counts her change twice when the priest pays.", "thinking"],
        ["you", "She says that she has filled your bowl every noon for a year."],
        ["sunday", "Every noon.", "sad"],
        ["sunday", "Leave it there. I am not hungry."]
      ],
      go: "own_back"
    },
    bowl: {
      set: ["sunday.bowl"],
      say: [
        ["*", "The bowl is empty. It has been washed."],
        ["sunday", "Tunde was hungry. Take it back to her.", "neutral"]
      ],
      go: "own_back"
    },

    // ---- The chair -------------------------------------------------------------------------------------------------------
    turned: {
      set: ["sunday.turned"], cam: "close",
      say: [
        ["*", "He turns round at last. He is smaller than he looked in the mirror."],
        ["sunday", "Good morning. My mother taught me to answer, whatever is asking. Tunde, get up, you are finished. You. Sit.", "wary"],
        ["sunday", "No hair, no beard, and no opinion about football. This is the most restful head I have ever had in this chair.", "neutral"],
        ["sunday", "I can't cut you, so I will polish you. If you are that robot, I am polishing evidence. If you are not, you are dirty.", "thinking"]
      ],
      go: "chair"
    },
    again: {
      set: ["sunday.later"],
      say: [["sunday", "Sit. The cape is where you left it.", "neutral"]],
      go: "chair"
    },
    chair: {
      ask: [
        { t: "[Sit still while he polishes]", if: "!sunday.crypto", go: "crypto" },
        { t: "How did he catch you? You see everything in that mirror.", if: "sunday.crypto && !sunday.trap", go: "promise" },
        { t: "What is written on the back of your mirror?", if: "sunday.trap && !clue.sunday", minTrust: 3, go: "list" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday", minTrust: 4, go: "pay" },
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "I told Vusi that a payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa it would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Sit still and be polished]", if: "sunday.crypto && trust.sunday < 4", trust: 1, go: "polish" },
        { t: "[Leave]", go: "end" }
      ]
    },
    polish: {
      say: [["sunday", "Do you know what I like about you? You can't tell me about your marriage. Everybody who sits in this chair, forty minutes, the marriage.", "neutral"]],
      go: "chair"
    },

    // ---- Crypto got here first: how many did the maker keep? ---------------------------------------------------------
    crypto: {
      say: [
        ["sunday", "After he ran, my nephew found out how his Golden Block was made. He made every one of them himself, in one afternoon. He gave nine out of every ten to himself, and then he came here and sold us the last one.", "angry"],
        ["sunday", "So don't tell me about the future. Tell me how many of yours the maker gave to himself, before anybody else could have one.", "wary"],
        ["LEDGER", "None. The first page of bitcoin's record has a newspaper headline on it, from the third of January 2009. Nobody could have started in secret before that day."]
      ],
      ask: [
        { t: "Only a fair share, for all his work.", trust: -1, go: "crypto_no" },
        { t: "None. The first ones were easier to earn, but anybody could join in, and it was all done in the open.", trust: 1, go: "crypto_yes" },
        { t: "Who cares who was first? Get in now, and you are the early one.", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "Most of it, I am sure. They always do.", as: "FUD", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["sunday", "\"The first ones were easier.\" He would never have told me that part. And the maker? Where is he now?", "thinking"],
        ["you", "Nobody knows who he was. He went away years ago, and it has run without him ever since."],
        ["sunday", "He went away! Tunde, do you hear? I know a man who went away.", "angry"],
        ["you", "The Professor took your money with him. Nobody had given the maker any."],
        ["sunday", "Hm.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["sunday", "A fair share! Tunde, did it say \"fair share\"? The Professor said \"fair share\". He said it with his hand on my shoulder.", "angry"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["sunday", "That is the sentence. That one. It went round this market in one afternoon, and I was the one who carried it.", "angry"]],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [["sunday", "I asked for a number, and it has brought me the weather.", "angry"]],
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
        ["sunday", "Listen well, all of you, because everybody tells it as if we were fools. I asked that man forty questions. He had forty answers, and he drank my water.", "angry"],
        ["sunday", "To the crowd he said, \"Trust me.\" To me he said, \"Don't trust me, Sunday. Try a little.\" So I tried a little. Ten days later he brought it back doubled, in cash, and I counted it on that shelf.", "neutral"],
        ["sunday", "So I had proof. I had held it in my hand. Now tell me, you with the coin on your face. What was it proof of?", "thinking"]
      ],
      ask: [
        { t: "That it worked, until he got greedy.", go: "pr_worked" },
        { t: "That he had somebody else's money to give you.", go: "pr_other", trust: 1 },
        { t: "Of nothing that you could check without asking him.", need: "signature", go: "pr_check", trust: 2 },
        { t: "That you should have asked forty-one questions.", go: "pr_blame", trust: -1 }
      ]
    },
    pr_other: {
      say: [["sunday", "It was somebody's money. I bought my wife shoes with it.", "sad"]],
      go: "pr_done"
    },
    pr_worked: {
      say: [["sunday", "It never worked! Where was the farm? Where was the shop? There was a queue of people, and a cash box at the front of it. He paid the front of the queue out of the back!", "angry"]],
      go: "pr_done"
    },
    pr_check: {
      say: [
        ["sunday", "Yes. His paper, his cash, his good shoes. Everything I looked at, he was the one holding it up.", "thinking"],
        ["sunday", "That is Ziada talking. That woman will not believe it is raining until she has measured the bucket.", "laugh"]
      ],
      go: "pr_done"
    },
    pr_blame: {
      say: [
        ["sunday", "Yes. Thank you. My mother-in-law found that one too.", "angry"],
        ["UBUNTU", "He has asked himself that every night for a year."]
      ],
      go: "pr_done"
    },
    pr_done: {
      learn: ["promise"],
      say: [
        ["you", "Bitcoin promises you nothing. No doubling, and no date. It can lose you money with no thief anywhere near it."],
        ["sunday", "Then why has nobody ever said that part to me with a microphone?", "wary"],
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
        ["*", "Next door, a phone rings. \"God bless you!\" a woman calls. \"Do you want sunglasses?\""],
        ["sunday", "It paid Blessing! It swept my floor, it sat here like a bishop, and it paid the woman next door!", "laugh"],
        ["you", "Can she send it back?"],
        ["sunday", "She can. Ask her if she will. You read the price, and you didn't read the name. My friend, I did the same, and mine had more zeros.", "neutral"],
        ["LOCK", "The name. I never looked at the name."]
      ],
      go: "face"
    },
    caught: {
      set: ["sunday.trap"], learn: ["invoice"], trust: 2, cam: "close",
      say: [
        ["you", "This bill is made out to Blessing Sunglasses. I am not paying it."],
        ["sunday", "HA! It read it! Tunde, it READ it! Blessing said that it wouldn't. She owes me a pair of the big ones!", "laugh"],
        ["sunday", "I had the whole market looking at me. He put a paper in my hand, and I said yes, yes, fine. You had this whole bench looking at you, and you read it.", "thinking"]
      ],
      go: "face"
    },
    face: {
      cam: "close",
      say: [
        ["*", "He pulls the mirror round on its hinge, so that you can see yourself. There is writing on the back of it."],
        ["sunday", "I have watched faces in this mirror for twenty years. The one on the stage had one face. It smiled when he lied, and it smiled when my friends paid. I waved at it once, like a fool, and it smiled.", "thinking"],
        ["sunday", "You have had six faces since you sat down. I don't like any of them. But there are six."],
        ["you", "Then it was not me?"],
        ["sunday", "Don't ask me. I looked at the Professor for three weeks, and I saw a friend. My eyes are not evidence.", "sad"]
      ],
      go: "chair"
    },

    // ---- The back of the mirror --------------------------------------------------------------------------------------
    list: {
      set: ["clue.sunday"], cam: "close",
      say: [
        ["*", "He swings the mirror right round. On the back are eleven names. Beside each name is a row of small boxes. Two rows are full of ticks. Nine rows are empty."],
        ["sunday", "We had an esusu, a savings circle. Twelve of us, for nine years. Every month everybody put in, and one of us took the whole pot home. In nine years nobody missed a month.", "proud"],
        ["sunday", "When my money came back doubled, I carried it to the circle and put it on the table. And on his last Saturday I was the one holding the microphone. \"Ladies and gentlemen, my good friend the Professor.\" I had ironed my shirt.", "sad"],
        ["sunday", "They trusted me. Him, they had only met.", "sad"],
        ["sunday", "So I cut their hair free until it is paid back, or until I am bald. One tick is one haircut. Nine of them have never come. Tunde comes every ten days, and his hair does not grow that fast.", "neutral"]
      ],
      ask: [
        { t: "Tunde is not coming for the haircut.", go: "list_tunde" },
        { t: "The Professor used you. You were his proof.", go: "list_proof" },
        { t: "[Swing the mirror back for him]", go: "list_shut" }
      ]
    },
    list_tunde: {
      say: [["sunday", "I know why he comes. If I say that I know, I will have to do something with my face.", "sad"]],
      go: "chair"
    },
    list_proof: {
      say: [["sunday", "Yes. He paid me that first money the way you pay for a signboard. It was the cheapest signboard he ever bought. And he still argued with me over the price of his haircut.", "angry"]],
      go: "chair"
    },
    list_shut: {
      say: [["sunday", "Hm. You have come up nicely.", "neutral"]],
      go: "chair"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["sunday", "Now read it, all of you. The name. The price. What it is for. Tunde, find your glasses. Nobody in this shop pays for what he has not read.", "busy"],
        ["LOCK", "He is right. Read it as if he were a stranger."]
      ],
      phone: { kind: "invoice", to: "Sunday Best Barbers", for: "Polish, 1 head", sats: 900, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["sunday", "It refused! There is nothing wrong with that bill! I am being doubted in my own shop, and I have never been so happy.", "laugh"],
        ["sunday", "Take your time. It is only me.", "neutral"]
      ],
      go: "chair"
    },
    paid: {
      onboard: true, cam: "wide",
      say: [
        ["sunday", "Nine hundred, and I gave something for it. Is that all? No friend to bring?", "thinking"],
        ["you", "No friend to bring."],
        ["sunday", "Then hear me, all of you. I am not telling anybody to do this. I told you to do something once. I am only showing you my phone.", "neutral"],
        ["sunday", "Chisomo! Bring a sticker, and put it where every head that comes in must look at it.", "happy"],
        ["sunday", "I still don't like that face. But the head is some of my best work. Take the cloth. Small circles."],
        ["+", "cloth"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      set: ["sunday.later"],
      say: [
        ["sunday", "My robot! Stand by the door, you are good for business. Not too close. You shine.", "happy"],
        ["sunday", "Three people have paid me in sats. I made each one read the bill out loud first, like a child at a prize-giving.", "proud"]
      ],
      go: "after_hub"
    },
    after_again: {
      set: ["sunday.later"],
      say: [["sunday", "My robot! Stand by the door.", "happy"]],
      go: "after_hub"
    },
    after_mid: {
      set: ["sunday.later"],
      say: [
        ["sunday", "Look at these stickers. And nobody got a bonus for one of them. I went round and asked. \"Who brought you in?\" They said, \"Nobody. I sell onions.\"", "laugh"],
        ["sunday", "That is how I will know, the next time. I will ask what I get for bringing a friend. If there is an answer, I will pick up the broom.", "neutral"]
      ],
      go: "after_hub"
    },
    after_late: {
      set: ["sunday.later"],
      say: [
        ["*", "The mirror is turned the wrong way round. All eleven rows are full of ticks now, in nine different hands."],
        ["sunday", "I came back from Adjoa's bench, and the nine of them were sitting here. For a year they have crossed the road to keep away from me. They had used my pen. I said, you can't tick those, you have not had the haircuts.", "sad"],
        ["sunday", "Tunde said, \"Sunday. Read it. It says paid.\""],
        ["sunday", "Now they want to start the circle again, and they want me to keep the book. I said I would think about it. I have already ironed the shirt.", "laugh"]
      ],
      go: "after_hub"
    },
    chalk: {
      set: ["sunday.chalk", "sunday.later"], cam: "close",
      say: [
        ["*", "There is a new line at the bottom of Sunday's style board, in fresh chalk. ROBOT POLISH: 900 SATS."],
        ["you", "I didn't ask you to write that."],
        ["sunday", "What are you looking at? That is what it costs. I said nine hundred, and you paid nine hundred. What else would I write?", "neutral"],
        ["LEDGER", "People have spent sats here all day. He is the first one who has put a price in them."],
        ["you", "If the price of bitcoin moves, nine hundred sats will buy you more, or less."],
        ["sunday", "Then I will fetch the chalk. A haircut stays in the money my landlord takes. I am not mad. But a robot polish is a new thing, and it can have a new price.", "laugh"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Do you eat at Adjoa's now?", if: "sunday.bowl", go: "web_adjoa" },
        { t: "Is that Mulenga's hair on the floor?", if: "onboard.mulenga", go: "web_mulenga" },
        { t: "Has Blessing forgiven me?", if: "seen.sunday.fool", go: "web_blessing" },
        { t: "Has Blessing paid you the sunglasses?", if: "seen.sunday.caught", go: "web_bet" },
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", go: "soup" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "I told Vusi that a payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa it would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [["sunday", "At noon. I go for the bench. I pay her in sats, and I read her name out loud first, and she pretends that she is not pleased.", "laugh"]],
      go: "after_hub"
    },
    web_mulenga: {
      say: [
        ["sunday", "It is. He tried to tell me how sats work, with a drawing. I said, brother, I only cut the hair.", "laugh"],
        ["sunday", "Then I asked him what he saw that Saturday. He has sat in this chair for a year, and I had never asked. I stood there for an hour with half his head done.", "sad"]
      ],
      go: "after_hub"
    },
    web_blessing: {
      say: [["sunday", "She says there is nothing to forgive. She has put a pair of the big sunglasses aside for you. Read the price first.", "laugh"]],
      go: "after_hub"
    },
    web_bet: {
      say: [["sunday", "She has. The big ones. I wear them when I do my accounts, so that nobody can see my face.", "laugh"]],
      go: "after_hub"
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_zero: {
      fix: "bb.zero",
      say: [
        ["sunday", "Worth nothing by Christmas! And who told you? Christmas?", "angry"],
        ["sunday", "He told me it doubles in thirty days. You told her it dies in December. It is the same trick. You both say you know what happens next month, and nobody knows.", "thinking"],
        ["sunday", "Go back and say this to her. \"It can fall a long way, and I don't know when.\" Nobody ever filled a stage with that sentence.", "neutral"]
      ],
      go: "own_back"
    },
    fix_refund: {
      fix: "bb.refund",
      say: [
        ["sunday", "Reverse it! Do you know who I telephoned, the morning after? Everybody. I had a bucket of coins for the calls.", "angry"],
        ["sunday", "He took cash, and cash does not come home when you whistle. If yours is the same, say so. \"Once you pay, it is gone, unless the other person chooses to send it back.\"", "neutral"],
        ["sunday", "So you read first. Go and tell Vusi that the barber says so. I can't put hair back either.", "thinking"]
      ],
      go: "own_back"
    },
    own_trustme: {
      say: [
        ["you", "I said \"trust me\" in here. I had no right. Anybody with a tin of paint can have this face."],
        ["sunday", "Then what will tell me something?", "wary"],
        ["you", "Only a thing that you can test when I am not in the room. I have not got one yet."],
        ["sunday", "So I should not trust you.", "thinking"],
        ["you", "Please don't."],
        ["sunday", "That is the best thing anybody has said in this shop for a year. Tunde, write it down.", "happy"]
      ],
      go: "own_back"
    },
    own_double: {
      say: [
        ["you", "I told Baba Tunde it was as good as guaranteed. Nobody can guarantee it, and it can fall hard."],
        ["sunday", "Did the old man laugh?", "neutral"],
        ["you", "No. He put one seed in a hole on his board, and told me to call him when it became two."],
        ["sunday", "And did it?"],
        ["you", "We waited a long time."],
        ["sunday", "I have been waiting for a year.", "sad"]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay in the shop]", if: "!sunday.turned && !onboard.sunday", go: "mirror" },
        { t: "[Stay in the shop]", if: "sunday.turned && !onboard.sunday", go: "chair" },
        { t: "[Stay in the shop]", if: "onboard.sunday", go: "after_hub" },
        { t: "[Leave]", go: "end" }
      ]
    }
  }
});
