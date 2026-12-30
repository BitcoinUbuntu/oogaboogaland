// Sunday, barber, Nigeria. He lost the most, and he brought eleven friends. He speaks to PoWBoT only through the mirror
// until he turns the chair. Then: what a promise is, what proof is, and a bill with the wrong name on it.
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
      set: ["met.sunday"], cam: "wide",
      say: [
        ["sunday", "Baba Tunde. Don't move your head.", "angry"],
        ["sunday", "There is a thing standing behind me in my own mirror. If I turn round, I will say to it what I have been saying to my ceiling for a year. And there are children outside.", "angry"],
        ["HAGGLE", "His board says: Cut. Cut and shave. Cut and advice. Advice only. Nothing on it is for a robot."]
      ],
      ask: [
        { t: "Relax! I am the REAL one! Trust me!", as: "HYPE", if: "!bad.bb.trustme && !cleared.bb.trustme", bad: "bb.trustme", trust: -1, go: "trustme" },
        { t: "I don't know if that was me. I can't remember.", go: "unknown", trust: 1 },
        { t: "Shall I go?", go: "leave_offer" }
      ]
    },
    trustme: {
      say: [
        ["sunday", "Tunde, did you hear it? \"Trust.\" The same word. That robot said it all day, for three Saturdays.", "angry"],
        ["sunday", "Somebody take it back to Ziada. She mended it. Let her tell it what a face is worth.", "wary"]
      ],
      go: "mirror"
    },
    unknown: {
      say: [
        ["sunday", "It doesn't know! The thief of the year, and it has come back as a lost child.", "angry"],
        ["sunday", "Tunde says the other one never once said \"I don't know\". Tunde should keep his head still.", "wary"]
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
      say: [["sunday", "Tunde. It is in my mirror again.", "wary"]],
      go: "mirror"
    },
    // He works with his back to PoWBoT. What he has to say, he says to the man in the chair.
    mirror: {
      ask: [
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup" },
        { t: "[Take the broom and sweep the floor]", if: "trust.sunday < 2 && !seen.sunday.sweep", trust: 1, go: "sweep" },
        { t: "[Sweep under the bench as well]", if: "trust.sunday < 2 && seen.sunday.sweep", trust: 1, go: "sweep_more" },
        { t: "[The man in the chair is whispering to you. Listen]", if: "!seen.sunday.tunde", go: "tunde" },
        { t: "[The clippers have stopped. Wait]", if: "trust.sunday >= 2", go: "turned" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave quietly]", go: "end" }
      ]
    },
    soup: {
      set: ["sunday.soup"],
      say: [
        ["sunday", "Tunde. What has it put on my shelf?", "wary"],
        ["sunday", "Light soup. Still warm. Tunde, nobody asked you to smell it."],
        ["you", "Adjoa sent it. I paid her for it in sats, and she took them."],
        ["sunday", "Adjoa took money from that face? Adjoa counts her change twice when the priest pays.", "thinking"],
        ["sunday", "Leave it there. I am not hungry.", "wary"]
      ],
      go: "mirror"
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
        ["*", "Under the bench you find a comb, a button and a great many sweet papers."],
        ["sunday", "Tell it that comb has been missing since my daughter's wedding.", "wary"]
      ],
      go: "mirror"
    },
    tunde: {
      say: [["*", "The man in the chair leans towards you as far as the cape allows. \"This one,\" he whispers, very loudly. \"Does this one also double?\""]],
      ask: [
        { t: "It is as good as guaranteed.", as: "HYPE", if: "!bad.bb.double && !cleared.bb.double", bad: "bb.double", trust: -1, go: "double" },
        { t: "Only if you wait long enough.", go: "tunde_wait" },
        { t: "No. It can go down, and nobody is in charge of making it go up.", go: "tunde_no", trust: 1 }
      ]
    },
    double: {
      say: [
        ["sunday", "Baba Tunde, ask it who gives the guarantee. His name, his address, his mother's village.", "angry"],
        ["sunday", "Mzee Kito taught half this market to count. Let it go and say \"guaranteed\" to him. I want to hear the old man laugh from here.", "wary"]
      ],
      go: "mirror"
    },
    tunde_wait: {
      say: [
        ["sunday", "\"Long enough.\" How long is that, Tunde? It is one day longer than you waited.", "wary"],
        ["LEDGER", "Nobody knows what it will be worth, in a week or in ten years. You gave him a hope and called it a date."]
      ],
      go: "mirror"
    },
    tunde_no: {
      say: [["sunday", "Tunde! Why is your face disappointed? You see? This is how they got in!", "angry"]],
      go: "mirror"
    },
    turned: {
      set: ["sunday.turned"], cam: "close",
      say: [
        ["*", "He turns round at last. He is smaller than he looked in the mirror."],
        ["sunday", "Sit. Tunde, get up. You are finished.", "wary"],
        ["sunday", "No hair, no ears, no neck. This is the most restful head I have ever had in this chair.", "neutral"],
        ["sunday", "I can't cut you, so I will polish you. If you are that robot, I am polishing evidence. If you are not, you are dirty.", "thinking"]
      ],
      go: "chair"
    },
    again: {
      say: [["sunday", "Sit. The cape is where you left it.", "neutral"]],
      go: "chair"
    },
    chair: {
      ask: [
        { t: "You think I am the Professor's robot with better polish.", if: "!sunday.crypto", go: "crypto" },
        { t: "How did he catch you? You notice everything.", if: "sunday.crypto && !seen.sunday.pr_done", go: "promise" },
        { t: "You said you wanted to see what I do.", if: "seen.sunday.pr_done && !sunday.trap", go: "trap" },
        { t: "What is written on the back of your mirror?", if: "sunday.trap && !clue.sunday", go: "list" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday", minTrust: 4, go: "pay" },
        { t: "Was it me, on that stage?", if: "clue.sunday && !seen.sunday.me", go: "me" },
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup_chair" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && !seen.sunday.bowl && !seen.sunday.bowl_after", go: "bowl" },
        { t: "I told Vusi that a payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa it would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Sit still and be polished]", if: "trust.sunday < 4", trust: 1, go: "polish" },
        { t: "[Leave]", go: "end" }
      ]
    },
    polish: {
      say: [["sunday", "Do you know what I like about you? You can't tell me about your marriage. Everybody who sits in this chair, forty minutes, the marriage.", "neutral"]],
      go: "chair"
    },
    soup_chair: {
      set: ["sunday.soup"],
      say: [
        ["you", "Adjoa sent this. I paid her for it in sats, and she took them."],
        ["sunday", "Adjoa took money from that face? Adjoa counts her change twice when the priest pays.", "thinking"],
        ["sunday", "Put it on the shelf. I am not hungry.", "wary"]
      ],
      go: "chair"
    },
    bowl: {
      set: ["sunday.bowl"],
      say: [
        ["*", "The bowl is empty. It has been washed."],
        ["sunday", "Tunde was hungry. Take it back to her.", "neutral"]
      ],
      go: "chair"
    },

    // ---- Crypto got here first: how many did the maker keep? ---------------------------------------------------------
    crypto: {
      say: [
        ["sunday", "After he ran, I found out how his coin was made. He made it on a Tuesday. By Wednesday he had given nine out of every ten to himself. Then he came here and sold us the last one.", "angry"],
        ["sunday", "So don't tell me about the future. Tell me how many of yours the maker kept for himself, before anybody else could have one.", "wary"]
      ],
      ask: [
        { t: "None were kept back. The first ones were easier to earn, but anybody could join in, and it was done in the open.", trust: 1, go: "crypto_yes" },
        { t: "Only a fair share, for all the work.", trust: -1, go: "crypto_no" },
        { t: "Who cares? Get in now, and YOU are the early one!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "They kept all of it, I am sure. Everybody is in on it.", as: "FUD", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["LEDGER", "The first page of bitcoin's record carries a newspaper headline from January 2009. Nobody could have started in secret before that day."],
        ["sunday", "\"The first ones were easier.\" You didn't have to tell me that part. He would never have told me that part.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [
        ["sunday", "A fair share! Tunde, did it say \"fair share\"? The Professor said \"fair share\".", "angry"],
        ["LEDGER", "None were kept back. That was the answer."]
      ],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["sunday", "That is the sentence. That one. It went round this market in one afternoon, and I have had a year to look at it.", "angry"]],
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
        ["sunday", "Listen well, because everybody tells it as if we were fools. I asked that man forty questions. He had forty answers, and he drank my water.", "angry"],
        ["sunday", "To the crowd he said, \"Trust me.\" To me he said, \"Don't trust me, Sunday. Try a little.\" So I tried a little. Ten days later he brought it back doubled, in cash. I counted it on that shelf.", "neutral"],
        ["sunday", "So I had proof. I had held it in my hand. Now tell me, you with the coin on your face. What was it proof of?", "thinking"]
      ],
      ask: [
        { t: "That he had somebody else's money to give you.", go: "pr_other", trust: 1 },
        { t: "That it worked, until he got greedy.", go: "pr_worked" },
        { t: "Of nothing that you could check without asking him.", need: "signature", go: "pr_check", trust: 2 },
        { t: "That you should have asked forty-one questions.", go: "pr_blame", trust: -1 }
      ]
    },
    pr_other: {
      say: [["sunday", "It was somebody's money. I bought my wife shoes with it.", "sad"]],
      go: "pr_done"
    },
    pr_worked: {
      say: [
        ["sunday", "It never worked! Where was the farm? Where was the shop? It was a queue of people, with a cash box at the front!", "angry"],
        ["LEDGER", "Each person was paid with the next person's money. That always runs out."]
      ],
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
        ["UBUNTU", "He has asked himself that every night for a year. Leave it alone."]
      ],
      go: "pr_done"
    },
    pr_done: {
      learn: ["promise"],
      say: [
        ["sunday", "This is what it cost me to learn, and you get it free with the polish. If a man promises you how much and by when, he will pay you with another man's money. If he asks you to bring a friend, it is your friend's money.", "neutral"],
        ["you", "Bitcoin promises you nothing. It can lose you money with no thief anywhere near it."],
        ["sunday", "Then why has nobody ever said that part to me with a microphone?", "wary"],
        ["sunday", "You talk well. Now I want to see what you do.", "thinking"]
      ],
      go: "chair"
    },

    // ---- The bill with the wrong name --------------------------------------------------------------------------------
    trap: {
      cam: "two",
      say: [["sunday", "Nine hundred sats for one polish. The young ones put a wallet on a phone for me. Let us see if it is good for anything.", "neutral"]],
      phone: { kind: "invoice", to: "Blessing Sunglasses", for: "Polish, 1 head", sats: 900, ok: false, odd: "The name at the top is Blessing Sunglasses. You are in Sunday's chair, paying Sunday.", paid: "fool", refused: "caught" }
    },
    fool: {
      set: ["sunday.trap"], learn: ["invoice"],
      say: [
        ["*", "Next door, a phone rings. \"God bless you!\" a woman calls. \"Do you want sunglasses?\""],
        ["sunday", "It paid Blessing! It swept my floor, it sat here like a bishop, and it paid the woman next door!", "laugh"],
        ["you", "Can she send it back?"],
        ["sunday", "She can. Ask her if she will. You read the price, and you didn't read the name. My friend, I did the same, and mine had more zeros.", "neutral"],
        ["LOCK", "The name, the amount, and what it is for. Read all three before you pay. Afterwards is too late.", "keep"]
      ],
      go: "chair"
    },
    caught: {
      set: ["sunday.trap"], learn: ["invoice"], trust: 2, cam: "close",
      say: [
        ["you", "This bill is made out to Blessing Sunglasses. I am not paying it."],
        ["sunday", "HA! It read it! Tunde, it READ it! Blessing said it wouldn't. She owes me a pair of the big ones!", "laugh"],
        ["sunday", "I had the whole market looking at me. He put a paper in my hand, and I said yes, yes, fine. You had this whole bench looking at you, and you read it.", "thinking"]
      ],
      go: "chair"
    },

    // ---- The back of the mirror --------------------------------------------------------------------------------------
    list: {
      set: ["clue.sunday"], cam: "close",
      say: [
        ["*", "He swings the mirror out on its hinge. On the back are eleven names. Beside each name is a row of small boxes. Two rows are full of ticks. Nine rows are empty."],
        ["sunday", "We had a savings circle. Twelve of us, for nine years. Every month everybody put in, and one of us took the whole pot. In nine years nobody missed a month.", "proud"],
        ["sunday", "When my money came back doubled, I took it to the circle and put it on the table. And on that Saturday I was the one holding the microphone. \"Ladies and gentlemen, my good friend the Professor.\" I had ironed my shirt.", "sad"],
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
      say: [["sunday", "Yes. He paid me that first money the way you pay for a signboard. It was the best price he ever got.", "angry"]],
      go: "chair"
    },
    list_shut: {
      say: [["sunday", "Hm. You have come up nicely.", "neutral"]],
      go: "chair"
    },
    me: {
      say: [
        ["sunday", "I have looked at faces in that mirror for twenty years. That robot had one face. It smiled when he lied, and it smiled when my friends paid. I waved at it once, like a fool. It smiled.", "thinking"],
        ["sunday", "You have had six faces since you sat down. I don't like any of them. But there are six.", "neutral"]
      ],
      go: "chair"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [["sunday", "Read it, all of you. The name. The price. What it is for. Tunde, find your glasses. Nobody in this shop pays for what he has not read.", "busy"]],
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
        ["sunday", "Nine hundred, and I gave something for it. That is all? No friend to bring?", "thinking"],
        ["you", "No friend to bring."],
        ["sunday", "Then hear me, all of you. I am not telling anybody to do this. I told you to do something once. I am only showing you my phone.", "neutral"],
        ["sunday", "Chisomo, hang it by the door. I still don't like that face. But the head is some of my best work. Take the cloth. Small circles.", "happy"],
        ["+", "cloth"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [
        ["sunday", "My robot! Stand by the door, you are good for business. Not too close. You shine.", "happy"],
        ["sunday", "Three people have paid me in sats. I made each one read the bill to me out loud, like a child at a prize-giving.", "proud"]
      ],
      go: "after_hub"
    },
    after_again: {
      say: [["sunday", "My robot! Stand by the door.", "happy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["sunday", "Look at these lanterns. And nobody got a bonus for one of them. I went round and asked. \"Who brought you in?\" They said, \"Nobody. I sell onions.\"", "laugh"],
        ["sunday", "That is how I will know, the next time. I will ask what I get for bringing a friend. If there is an answer, I will pick up the broom.", "neutral"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["*", "The mirror is turned the wrong way round. All eleven rows are full of ticks now, in nine different hands."],
        ["sunday", "I came back from Adjoa's bench, and the nine of them were sitting here. For a year they have crossed the road to keep away from me. They had used my pen. I said, you can't tick those, you have not had the haircuts.", "sad"],
        ["sunday", "Tunde said, \"Sunday. Read it. It says paid.\""],
        ["sunday", "Now they want to start the circle again, and they want me to keep the book. I said I would think about it. I have already ironed the shirt.", "laugh"]
      ],
      go: "after_hub"
    },
    chalk: {
      set: ["sunday.chalk"], cam: "close",
      say: [
        ["*", "There is a new line at the bottom of Sunday's price board, in fresh chalk. ROBOT POLISH: 900 SATS."],
        ["you", "I didn't ask you to write that."],
        ["sunday", "What are you looking at? That is what it costs. I said nine hundred, and it paid nine hundred. What else would I write?", "neutral"],
        ["LEDGER", "People have spent sats here all day. He is the first one who has put a price in them."],
        ["you", "If the price of bitcoin moves, nine hundred sats will buy you more, or less."],
        ["sunday", "Then I will fetch the chalk. A haircut stays in the money my landlord takes. I am not mad. But how many robots does my landlord polish?", "laugh"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Do you eat at Adjoa's?", if: "onboard.adjoa", go: "web_adjoa" },
        { t: "Is that Mulenga's hair on the floor?", if: "onboard.mulenga", go: "web_mulenga" },
        { t: "Has Blessing forgiven me?", go: "web_blessing" },
        { t: "Was it me, on that stage?", if: "!seen.sunday.me && !seen.sunday.me_after", go: "me_after" },
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", go: "soup_after" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && !seen.sunday.bowl && !seen.sunday.bowl_after", go: "bowl_after" },
        { t: "I told Vusi that a payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa it would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [["sunday", "Every day at noon. I go for the bench. I pay her in sats, and I read her name out loud first, and she pretends that she is not pleased.", "laugh"]],
      go: "after_hub"
    },
    web_mulenga: {
      say: [
        ["sunday", "It is. He paid me in sats that he got for mending a sewing machine. He tried to tell me how sats work. I said, brother, most people tell me about the marriage.", "laugh"],
        ["sunday", "Then I asked him what he saw that Saturday. He has sat in this chair for a year, and I had never asked. I stood there for an hour with half his head done.", "sad"]
      ],
      go: "after_hub"
    },
    web_blessing: {
      say: [["sunday", "She says there is nothing to forgive. She has put a pair of the big sunglasses aside for you. Read the price first.", "laugh"]],
      go: "after_hub"
    },
    me_after: {
      say: [
        ["sunday", "I have looked at faces in that mirror for twenty years. That robot had one face. It smiled when he lied, and it smiled when my friends paid. I waved at it once, like a fool. It smiled.", "thinking"],
        ["sunday", "You have had six faces since you first sat down. I have got used to some of them.", "neutral"]
      ],
      go: "after_hub"
    },
    soup_after: {
      set: ["sunday.soup"],
      say: [
        ["sunday", "From Adjoa? And my own robot paid for it. Tunde, bring a spoon.", "happy"],
        ["sunday", "Tell her I am coming at noon tomorrow. Tell her to keep my place on the bench.", "thinking"]
      ],
      go: "after_hub"
    },
    bowl_after: {
      set: ["sunday.bowl"],
      say: [
        ["*", "The bowl is empty. It has been washed."],
        ["sunday", "Tunde was hungry. Take it back to her.", "neutral"]
      ],
      go: "after_hub"
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_zero: {
      fix: "bb.zero",
      say: [
        ["sunday", "Worth nothing by Christmas! And who told you? Christmas?", "angry"],
        ["sunday", "He told me it doubles in thirty days. You told her it dies in December. It is the same trick. You both say you know what happens next month, and nobody knows.", "thinking"],
        ["sunday", "So say this. \"It can fall a long way, and I don't know when.\" It is a bad sentence for a stage. That is how you know it is honest.", "neutral"]
      ],
      go: "own_back"
    },
    fix_refund: {
      fix: "bb.refund",
      say: [
        ["sunday", "Reverse it! Do you know who I telephoned, that Sunday morning? Everybody. I had a bucket of coins for the calls.", "angry"],
        ["sunday", "He took cash, and cash does not come home when you whistle. If yours is the same, say so. \"Once you pay, it is gone, unless the other person chooses to send it back.\"", "neutral"],
        ["sunday", "So do your checking first. Read the name, read the price, look at the person. Go and tell Vusi the barber says there is no reverse. There are only brakes.", "thinking"]
      ],
      go: "own_back"
    },
    own_trustme: {
      say: [
        ["you", "I came in here and said, \"I am the real one, trust me.\" I had no right to ask that. Anybody with a tin of paint can have this face."],
        ["sunday", "Then what will tell me something?", "wary"],
        ["you", "Only a thing you can test when I am not in the room. Until I can give you one, go on doubting me."],
        ["sunday", "So I should not trust you.", "thinking"],
        ["you", "Please don't."],
        ["sunday", "That is the best thing anybody has said in this shop for a year. Tunde, write it down.", "happy"]
      ],
      go: "own_back"
    },
    own_double: {
      say: [
        ["you", "I said it was as good as guaranteed. Nobody can guarantee it. Nobody is holding the price up, and it can fall hard."],
        ["sunday", "Did the old man laugh?", "neutral"],
        ["you", "He put one seed on the board, and we both waited for it to become two."],
        ["sunday", "How long did he make you wait? He did that to my son for a whole break time, over long division.", "laugh"]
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
