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
        ["sunday", "There is a robot in my mirror, standing behind me in my own shop. If I turn round, I will say things to it that I have only said to my ceiling at night. And there are children on my bench.", "angry"],
        ["HAGGLE", "Nine styles on his board, and none of them is for a head with no hair. What can we buy here?"]
      ],
      ask: [
        { t: "You can trust me. I am the real robot.", as: "HYPE", if: "!bad.bb.trustme && !cleared.bb.trustme", bad: "bb.trustme", trust: -1, go: "trustme" },
        { t: "I don't know if I was the Professor's robot. I can't remember.", go: "unknown", trust: 1 },
        { t: "Shall I go?", go: "leave_offer" }
      ]
    },
    trustme: {
      say: [
        ["sunday", "Tunde, did you hear the robot? \"Trust.\" That is the word. The robot on the stage said \"trust\" all day long, for three Saturdays, and it never got tired.", "angry"],
        ["sunday", "Somebody take this robot back to Ziada. She mended it. Let her tell it what the word \"trust\" costs in this shop.", "wary"]
      ],
      go: "mirror"
    },
    unknown: {
      say: [
        ["sunday", "The robot doesn't know! Tunde, the thief of the year has come back as a lost child.", "angry"],
        ["sunday", "What? Tunde says that the robot on the stage never once said \"I don't know\". Tunde should keep his head still.", "wary"]
      ],
      go: "mirror"
    },
    leave_offer: {
      say: [
        ["sunday", "Now the robot asks if it should go! It should have asked that before the first Saturday.", "angry"],
        ["sunday", "No. The robot stays where I can see it, beside the broom.", "wary"]
      ],
      go: "mirror"
    },
    back: {
      set: ["sunday.later"],
      say: [["sunday", "Tunde. The robot is in my mirror again.", "wary"]],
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
        { t: "I told Baba Tunde that bitcoin was as good as guaranteed to double. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave quietly]", go: "end" }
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
        ["*", "Under the bench you find a comb, a button and many sweet papers."],
        ["sunday", "Tell the robot that the comb has been missing since my daughter's wedding.", "wary"]
      ],
      go: "mirror"
    },
    tunde: {
      say: [["*", "The man in the chair leans towards you as far as the cape allows. \"Your bitcoin,\" he whispers, very loudly. \"Does it also double?\""]],
      ask: [
        { t: "Doubling is as good as guaranteed.", as: "HYPE", if: "!bad.bb.double && !cleared.bb.double", bad: "bb.double", trust: -1, go: "double" },
        { t: "No. The price of bitcoin can go down, and nobody is in charge of making it go up.", go: "tunde_no", trust: 1 },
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
      say: [["sunday", "\"Long enough.\" How long is that, Tunde? I will tell you. It is one day longer than you waited.", "wary"]],
      go: "mirror"
    },
    tunde_no: {
      say: [["sunday", "Tunde! Why do you look disappointed? You wanted it to double! That is how the Professor caught us!", "angry"]],
      go: "mirror"
    },

    // ---- Adjoa's bowl. It is eaten between one visit and the next ------------------------------------------------------
    soup: {
      set: ["sunday.soup"], unset: ["sunday.later"],
      say: [
        ["sunday", "What is that on my shelf? Light soup. Still warm. Tunde, nobody asked you to smell it.", "wary"],
        ["you", "The soup is from Adjoa. I paid her for it in sats."],
        ["sunday", "Adjoa took sats? From you? Adjoa counts her change twice when the priest pays.", "thinking"],
        ["you", "She says that she has filled your bowl every noon for a year."],
        ["sunday", "Every noon.", "sad"],
        ["sunday", "Leave the bowl there. I am not hungry."]
      ],
      go: "own_back"
    },
    bowl: {
      set: ["sunday.bowl"],
      say: [
        ["*", "The bowl is empty. It has been washed."],
        ["sunday", "Tunde was hungry. Take the bowl back to Adjoa.", "neutral"]
      ],
      go: "own_back"
    },

    // ---- The chair -------------------------------------------------------------------------------------------------------
    turned: {
      set: ["sunday.turned"], cam: "close",
      say: [
        ["*", "He turns round at last. He is smaller than he looked in the mirror."],
        ["sunday", "Good morning. My mother taught me to answer a greeting, whoever gives it. Tunde, get up, your hair is finished. You, robot. Sit in the chair.", "wary"],
        ["sunday", "No hair, no beard, and no opinion about football. This is the most restful head I have ever had in this chair.", "neutral"],
        ["sunday", "I can't cut your hair, so I will polish your head. If you are the Professor's robot, I am polishing evidence. If you are not, your head is dirty.", "thinking"]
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
        { t: "How did the Professor catch you? You see everything in that mirror.", if: "sunday.crypto && !sunday.trap", go: "promise" },
        { t: "What is written on the back of your mirror?", if: "sunday.trap && !clue.sunday", minTrust: 3, go: "list" },
        { t: "I owe you for the polish. I will pay in sats.", if: "clue.sunday", minTrust: 4, go: "pay" },
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", trust: 1, go: "soup" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "I told Vusi that a bitcoin payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa that bitcoin would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I told Baba Tunde that bitcoin was as good as guaranteed to double. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Sit still and be polished]", if: "sunday.crypto && trust.sunday < 4", trust: 1, go: "polish" },
        { t: "[Leave]", go: "end" }
      ]
    },
    polish: {
      say: [["sunday", "Do you know what I like about you? You can't tell me about your marriage. Everybody else who sits in this chair talks about his marriage for forty minutes.", "neutral"]],
      go: "chair"
    },

    // ---- Crypto got here first: how many did the maker keep? ---------------------------------------------------------
    crypto: {
      say: [
        ["sunday", "After the Professor ran, my nephew found out how Golden Block was made. The Professor made every coin of it himself, in one afternoon. He gave himself nine coins out of every ten. Then he came here and sold us the tenth.", "angry"],
        ["sunday", "So don't tell me about the future. Tell me how many bitcoins the maker of bitcoin gave to himself, before anybody else could have one.", "wary"],
        ["LEDGER", "None. The first page of bitcoin's record has a newspaper headline in it, from the third of January 2009. That headline shows that nobody could have started making bitcoin in secret before that day."]
      ],
      ask: [
        { t: "He kept only a fair share, for all his work.", trust: -1, go: "crypto_no" },
        { t: "None. The first bitcoins were easier to earn, but anybody could join in, and it was all done in the open.", trust: 1, go: "crypto_yes" },
        { t: "Who cares who was first? Buy bitcoin now, and you will be one of the early people.", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "He kept most of the bitcoin, I am sure. The makers always do.", as: "FUD", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["sunday", "\"The first bitcoins were easier to earn.\" The Professor would never have told me that part. And the maker of bitcoin? Where is he now?", "thinking"],
        ["you", "Nobody knows who he was. He went away years ago, and bitcoin has run without him ever since."],
        ["sunday", "He went away! Tunde, do you hear? I know a man who went away.", "angry"],
        ["you", "The Professor took your money with him. Nobody had given the maker of bitcoin any money to take."],
        ["sunday", "Hm.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [["sunday", "A fair share! Tunde, did the robot say \"fair share\"? The Professor said \"fair share\". He said it with his hand on my shoulder.", "angry"]],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [["sunday", "\"One of the early people.\" Those are the Professor's words. They went round this market in one afternoon, and I was the man who carried them round.", "angry"]],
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
        ["sunday", "Listen well, all of you, because everybody tells this story as if we were fools. I asked the Professor forty questions. He had forty answers, and he drank my water.", "angry"],
        ["sunday", "To the crowd he said, \"Trust me.\" To me he said, \"Don't trust me, Sunday. Try with a little money.\" So I gave him a little money. Ten days later he brought it back doubled, in cash, and I counted it on that shelf.", "neutral"],
        ["sunday", "So I had proof. I had held the doubled money in my hand. Now tell me, you with the coin on your face. What did that money prove?", "thinking"]
      ],
      ask: [
        { t: "It proved that Golden Block worked, until the Professor got greedy.", go: "pr_worked" },
        { t: "It proved that he had somebody else's money to give you.", go: "pr_other", trust: 1 },
        { t: "It proved nothing that you could check for yourself, without asking him.", need: "signature", go: "pr_check", trust: 2 },
        { t: "It proved that you should have asked forty-one questions.", go: "pr_blame", trust: -1 }
      ]
    },
    pr_other: {
      say: [["sunday", "It was somebody's money. I bought my wife shoes with it.", "sad"]],
      go: "pr_done"
    },
    pr_worked: {
      say: [["sunday", "Golden Block never worked! It had no farm and no shop to earn money. There was only a queue of people, and a cash box. He paid the people at the front of the queue with the money of the people at the back!", "angry"]],
      go: "pr_done"
    },
    pr_check: {
      say: [
        ["sunday", "Yes. I looked at his paper, his cash and his good shoes. He was the one who showed me every one of those things.", "thinking"],
        ["sunday", "That is Ziada talking. That woman will not believe that it is raining until she has caught the rain in a bucket and measured it.", "laugh"]
      ],
      go: "pr_done"
    },
    pr_blame: {
      say: [
        ["sunday", "Yes. Thank you. My mother-in-law told me the same.", "angry"],
        ["UBUNTU", "Every night for a year, he has asked himself what he should have asked the Professor."]
      ],
      go: "pr_done"
    },
    pr_done: {
      learn: ["promise"],
      say: [
        ["you", "Bitcoin promises you nothing. It does not promise to double, and it gives no date. You can lose money on it with no thief anywhere near you."],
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
        ["sunday", "The robot paid Blessing! It swept my floor, it sat here like a bishop, and then it paid the woman next door!", "laugh"],
        ["you", "Can she send the sats back?"],
        ["sunday", "She can. Ask her if she will. You read the price on the bill, and you didn't read the name. My friend, I did the same with the Professor's paper, and his paper had more zeros.", "neutral"],
        ["LOCK", "The name on the bill. I never looked at the name."]
      ],
      go: "face"
    },
    caught: {
      set: ["sunday.trap"], learn: ["invoice"], trust: 2, cam: "close",
      say: [
        ["you", "This bill is made out to Blessing Sunglasses. I am not paying it."],
        ["sunday", "HA! The robot read the bill! Tunde, it READ the bill! Blessing said that it wouldn't. She owes me a pair of her big sunglasses!", "laugh"],
        ["sunday", "I had the whole market looking at me. The Professor put a paper in my hand, and I said yes, yes, fine. You had this whole bench looking at you, and you read the bill.", "thinking"]
      ],
      go: "face"
    },
    face: {
      cam: "close",
      say: [
        ["*", "He pulls the mirror round on its hinge, so that you can see yourself. There is writing on the back of the mirror."],
        ["sunday", "I have watched faces in this mirror for twenty years. The robot on the stage had only one face. It smiled when the Professor lied, and it smiled when my friends paid. I waved at it once, like a fool, and it smiled.", "thinking"],
        ["sunday", "You have had six faces since you sat down. I don't like any of them. But there are six."],
        ["you", "Then I am not that robot?"],
        ["sunday", "Don't ask me. I looked at the Professor for three weeks, and I saw a friend. My eyes are not evidence.", "sad"]
      ],
      go: "chair"
    },

    // ---- The back of the mirror --------------------------------------------------------------------------------------
    list: {
      set: ["clue.sunday"], cam: "close",
      say: [
        ["*", "He swings the mirror right round. On the back are eleven names. Beside each name is a row of small boxes. Two rows are full of ticks. Nine rows are empty."],
        ["sunday", "We had an esusu, a savings circle. There were twelve of us, for nine years. Every month each of us put money in, and one of us took all of that month's money home. In nine years nobody missed a month.", "proud"],
        ["sunday", "When my money came back doubled, I carried it to the circle and put it on the table. And on the Professor's last Saturday I was the one holding the microphone. \"Ladies and gentlemen, my good friend the Professor.\" I had ironed my shirt.", "sad"],
        ["sunday", "My eleven friends trusted me. They had only just met the Professor.", "sad"],
        ["sunday", "So I cut their hair for nothing, until I have paid back what they lost, or until I am bald. One tick is one haircut. Nine of the eleven have never come. Tunde comes every ten days, and his hair does not grow that fast.", "neutral"]
      ],
      ask: [
        { t: "Tunde is not coming for the haircut.", go: "list_tunde" },
        { t: "The Professor used you. You were his proof.", go: "list_proof" },
        { t: "[Swing the mirror back for him]", go: "list_shut" }
      ]
    },
    list_tunde: {
      say: [["sunday", "I know why Tunde comes. If I say it out loud, I will cry in front of my customers.", "sad"]],
      go: "chair"
    },
    list_proof: {
      say: [["sunday", "Yes. The doubled money that he paid me was his advertisement. It was the cheapest advertisement he ever bought. And he still argued with me over the price of his haircut.", "angry"]],
      go: "chair"
    },
    list_shut: {
      say: [["sunday", "Hm. Your head is shining nicely now.", "neutral"]],
      go: "chair"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["sunday", "Now read this bill, all of you. Read the name, the price, and what the money is for. Tunde, find your glasses. Nobody in this shop pays a bill that he has not read.", "busy"],
        ["LOCK", "He is right. Read his bill as if he were a stranger."]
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
      onboard: true, cam: "wide",
      say: [
        ["sunday", "Nine hundred sats, and I gave you a polish for them. Is that all? Must I bring a friend?", "thinking"],
        ["you", "No. You need not bring anybody."],
        ["sunday", "Then hear me, all of you. I am not telling anybody to take sats. I told you what to do with your money once before. Today I am only showing you my phone.", "neutral"],
        ["sunday", "Chisomo! Bring a sticker, and put it where every head that comes in must look at it.", "happy"],
        ["sunday", "I still don't like your face. But your head is some of my best work. Take this cloth, and polish in small circles."],
        ["+", "cloth"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      set: ["sunday.later"],
      say: [
        ["sunday", "My robot! Stand by the door, you are good for business. Don't stand too close to the customers. Your head shines in their eyes.", "happy"],
        ["sunday", "Three people have paid me in sats. I made each of them read the bill out loud first, like a child reading in front of the school.", "proud"]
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
        ["sunday", "Look at these stickers. And nobody got a bonus for one of them. I went round and asked. \"Who brought you to bitcoin?\" They said, \"Nobody. I sell onions.\"", "laugh"],
        ["sunday", "That is how I will know a thief, the next time. I will ask what I am paid for bringing a friend. If he names a payment, I will chase him out with the broom.", "neutral"]
      ],
      go: "after_hub"
    },
    after_late: {
      set: ["sunday.later"],
      say: [
        ["*", "The mirror is turned with its back to the room. All eleven rows are full of ticks now. Nine of the rows are ticked in nine different kinds of handwriting."],
        ["sunday", "I came back from my lunch, and my nine friends were sitting here. For a year those nine have crossed the road to keep away from me. They had ticked their own rows, with my pen. I said, you can't tick those boxes, you have not had the haircuts.", "sad"],
        ["sunday", "Tunde said, \"Sunday. Read the mirror. It says paid.\""],
        ["sunday", "Now they want to start the savings circle again, and they want me to keep the book. I said I would think about it. I have already ironed my shirt.", "laugh"]
      ],
      go: "after_hub"
    },
    chalk: {
      set: ["sunday.chalk", "sunday.later"], cam: "close",
      say: [
        ["*", "There is a new line at the bottom of Sunday's style board, in fresh chalk. ROBOT POLISH: 900 SATS."],
        ["you", "I didn't ask you to write that."],
        ["sunday", "What are you looking at? That is what a robot polish costs. I said nine hundred sats, and you paid nine hundred sats. What else would I write?", "neutral"],
        ["LEDGER", "People have spent sats in this market all day. Sunday is the first trader to write a price in sats."],
        ["you", "If the price of bitcoin moves, nine hundred sats will buy you more, or less."],
        ["sunday", "Then I will fetch the chalk and change the number. The price of a haircut stays in the money that my landlord takes. I am not mad. But a robot polish is a new thing, and it can have a new kind of price.", "laugh"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Do you eat at Adjoa's now?", if: "sunday.bowl", go: "web_adjoa" },
        { t: "Is that Mulenga's hair on the floor?", if: "onboard.mulenga", go: "web_mulenga" },
        { t: "Has Blessing forgiven me?", if: "seen.sunday.fool", go: "web_blessing" },
        { t: "Has Blessing given you the sunglasses that she owes you?", if: "seen.sunday.caught", go: "web_bet" },
        { t: "[Put Adjoa's soup on his shelf]", if: "onboard.adjoa && !sunday.soup", go: "soup" },
        { t: "[Look at the bowl on his shelf]", if: "sunday.soup && sunday.later && !sunday.bowl", go: "bowl" },
        { t: "I told Vusi that a bitcoin payment can be reversed.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa that bitcoin would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I said \"trust me\" in here. I would like to try again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I told Baba Tunde that bitcoin was as good as guaranteed to double. That was wrong.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave]", go: "end" }
      ]
    },
    web_adjoa: {
      say: [["sunday", "Every day at noon. I sit on her bench again. I pay her in sats, and I read her name out loud first, and she pretends that she is not pleased.", "laugh"]],
      go: "after_hub"
    },
    web_mulenga: {
      say: [
        ["sunday", "It is Mulenga's hair. He tried to tell me how sats work, with a drawing. I said, brother, I only cut the hair.", "laugh"],
        ["sunday", "Then I asked him what he saw on the Professor's last Saturday. He has sat in this chair for a year, and I had never asked him. I listened for an hour, with half his hair cut.", "sad"]
      ],
      go: "after_hub"
    },
    web_blessing: {
      say: [["sunday", "Blessing says there is nothing to forgive. She has put a pair of her big sunglasses aside for you. Read the price first.", "laugh"]],
      go: "after_hub"
    },
    web_bet: {
      say: [["sunday", "She has. They are her big sunglasses. I wear them when I do my accounts, so that nobody can see my face.", "laugh"]],
      go: "after_hub"
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_zero: {
      fix: "bb.zero",
      say: [
        ["sunday", "Worth nothing by Christmas! And who told you that?", "angry"],
        ["sunday", "The Professor told me that Golden Block doubles in thirty days. You told Adjoa that bitcoin dies in December. It is the same trick. Both of you say that you know what happens next month, and nobody knows.", "thinking"],
        ["sunday", "Go back to Adjoa and say this. \"The price can fall a long way, and I don't know when.\" No crowd ever came to hear a man say that.", "neutral"]
      ],
      go: "own_back"
    },
    fix_refund: {
      fix: "bb.refund",
      say: [
        ["sunday", "Reverse a payment! Do you know who I telephoned, the morning after the Professor ran? Everybody. I had a bucket of coins for the calls.", "angry"],
        ["sunday", "He took cash, and nobody can call cash back. If bitcoin is the same, say so. \"Once you pay, the money is gone, unless the other person chooses to send it back.\"", "neutral"],
        ["sunday", "So you read the bill before you pay. Go and tell Vusi that the barber says so. I can't put hair back on a head either.", "thinking"]
      ],
      go: "own_back"
    },
    own_trustme: {
      say: [
        ["you", "I said \"trust me\" in here. I had no right to say it. Anybody with a tin of paint can have this face."],
        ["sunday", "Then what can I believe?", "wary"],
        ["you", "Only something that you can test when I am not in the room. I have nothing like that yet."],
        ["sunday", "So I should not trust you.", "thinking"],
        ["you", "Please don't."],
        ["sunday", "That is the best thing anybody has said in this shop for a year. Tunde, write it down.", "happy"]
      ],
      go: "own_back"
    },
    own_double: {
      say: [
        ["you", "I told Baba Tunde that bitcoin was as good as guaranteed to double. Nobody can guarantee that, and the price can fall hard."],
        ["sunday", "Did old Kito laugh at you?", "neutral"],
        ["you", "No. He put one seed in a hole on his board, and told me to call him when the one seed became two."],
        ["sunday", "And did it become two?"],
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
