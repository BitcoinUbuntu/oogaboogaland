// Sunday, barber, Nigeria. He will only speak to your reflection until you earn the chair. Then: what a promise is, what
// proof is, and an invoice with the wrong name on it.
SK.story.add("sunday", {
  start: [
    { if: "onboard.sunday && count.onboard >= 5 && !sunday.chalk", go: "chalk" },
    { if: "onboard.sunday && count.onboard >= 6", go: "after_late" },
    { if: "onboard.sunday && count.onboard >= 3", go: "after_mid" },
    { if: "onboard.sunday", go: "after" },
    { if: "sunday.turned", go: "again" },
    { if: "met.sunday", go: "mirror" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.sunday"], cam: "wide",
      say: [
        ["*", "One chair, one mirror, five men waiting, one of them half shaved. The barber sees you in the glass. The clippers stop."],
        ["sunday", "Baba Tunde. Don't move your head.", "angry"],
        ["sunday", "There's a thing standing behind me in my own mirror. If I turn round I'll say to it what I've been saying to my ceiling for a year, and there are children outside.", "angry"],
        ["*", "Baba Tunde, who has one sideburn, does not move his head."],
        ["UBUNTU", "He put the clippers down before he spoke. He didn't want them in his hand."]
      ],
      ask: [
        { t: "Relax! I'm the REAL one! Trust me!", as: "HYPE", if: "!bad.bb.trustme && !cleared.bb.trustme", bad: "bb.trustme", trust: -1, go: "trustme" },
        { t: "I don't know if that was me. I can't remember.", go: "unknown", trust: 1 },
        { t: "Would you like me to go?", go: "leave_offer" }
      ]
    },
    trustme: {
      say: [
        ["*", "All five waiting men breathe in through their teeth, at different pitches."],
        ["sunday", "Baba Tunde, did you hear it? Same two words. He used to lean on the 'trust', like this, like a man leaning on your car.", "angry"],
        ["sunday", "Let somebody take it to Ziada. She put it together, she can tell it what a face is worth.", "wary"],
        ["HYPE", "I thought that was warm."]
      ],
      go: "mirror"
    },
    unknown: {
      say: [
        ["sunday", "It doesn't know! Thief of the year, and it's come as a lost child.", "angry"],
        ["*", "Baba Tunde says, without moving his head, that the other one never said 'I don't know' in three weeks."],
        ["sunday", "Who's paying for this haircut, Tunde?", "wary"],
        ["*", "Oddly, nobody answers that."]
      ],
      go: "mirror"
    },
    leave_offer: {
      say: [
        ["sunday", "Would I like! Now it asks. It should have asked before the first Saturday.", "angry"],
        ["sunday", "No. Stay where I can see it. Next to the broom.", "wary"]
      ],
      go: "mirror"
    },
    mirror: {
      say: [["*", "Sunday works with his back to you. When he has something to say, he tells the customer, and the customer relays it with his eyebrows."]],
      ask: [
        { t: "[Take the hint. Sweep.]", if: "trust.sunday < 2 && !seen.sunday.sweep", trust: 1, go: "sweep" },
        { t: "[Sweep under the bench this time.]", if: "trust.sunday < 2 && seen.sunday.sweep", trust: 1, go: "sweep_more" },
        { t: "[Baba Tunde is trying to catch your eye.]", if: "!seen.sunday.tunde", go: "tunde" },
        { t: "[The clippers have stopped. He's looking at the floor you swept.]", if: "trust.sunday >= 2", go: "turned" },
        { t: "I came here and said 'trust me'. I'd like to try that again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. It isn't.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave, quietly]", go: "end" }
      ]
    },
    sweep: {
      say: [
        ["*", "You sweep. Grey hair, black hair, one astonishing curl of orange. You make a tidy pile and wait beside it."],
        ["sunday", "Baba Tunde, tell it that it missed the corner.", "neutral"],
        ["*", "You did miss the corner."]
      ],
      go: "mirror"
    },
    sweep_more: {
      say: [
        ["*", "Under the bench you find a comb, a button and eleven years of somebody's toffee papers. You line them up on the shelf in order of size."],
        ["sunday", "Tell it that comb's been missing since my daughter's wedding.", "wary"]
      ],
      go: "mirror"
    },
    tunde: {
      say: [
        ["*", "Baba Tunde leans out of the chair as far as the cape allows."],
        ["*", "\"So, this one,\" he whispers, at a volume suited to a football ground. \"Does this one also double?\""],
        ["LOCK", "Six people are listening, and one of them is holding a razor."]
      ],
      ask: [
        { t: "It's basically guaranteed.", as: "HYPE", if: "!bad.bb.double && !cleared.bb.double", bad: "bb.double", trust: -1, go: "double" },
        { t: "Only if you wait long enough.", go: "tunde_wait" },
        { t: "No. It can go down, and nobody's in charge of making it go up.", go: "tunde_no", trust: 1 }
      ]
    },
    double: {
      say: [
        ["*", "Sunday unplugs the clippers. He winds the cord round his hand, slowly, for something to do with the hand."],
        ["sunday", "Baba Tunde, ask it who's the guarantor. Name, address, mother's village.", "angry"],
        ["sunday", "Mzee Kito taught half this market to count. Let it go and tell him 'guaranteed'. I want to hear the old man laugh from here.", "wary"]
      ],
      go: "mirror"
    },
    tunde_wait: {
      say: [
        ["sunday", "Ah, 'long enough'. How long is that, Tunde? It's one day longer than you waited.", "wary"],
        ["LEDGER", "He's right to be rude. Nobody knows what it will be worth, over any length of time. You dressed a hope up as a timetable."],
        ["you", "I take that back. I don't know if it'll go up."]
      ],
      go: "mirror"
    },
    tunde_no: {
      say: [
        ["*", "Baba Tunde sits back, visibly let down."],
        ["sunday", "Tunde! Why are you disappointed? WHY is your face disappointed? You see? This is how they got in!", "angry"]
      ],
      go: "mirror"
    },
    turned: {
      set: ["sunday.turned"], cam: "close",
      say: [
        ["*", "He turns round. Without the mirror, he's shorter than his voice."],
        ["sunday", "Sit down. Tunde, get up, you're finished.", "wary"],
        ["*", "Baba Tunde is not finished. He goes and sits on the bench with his one sideburn, to watch."],
        ["sunday", "No hair, no ears, no neck. This is the most restful head I've ever had in this chair.", "neutral"],
        ["*", "He shakes out the cape, ties it on, and stands there with the clippers. Then he puts them down and gets the brass polish."],
        ["sunday", "If you're him, I'm polishing evidence. If you're not, you're dirty. Either way.", "thinking"]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["sunday", "I think 'crypto' is a word for taking a man's money while he's looking at a chart.", "angry"],
        ["sunday", "You know what I found out after? He made his coin on a Tuesday. By Wednesday he'd given nine in every ten to himself. Then he came and sold us the last one.", "angry"]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["sunday", "So don't tell me about the future. Tell me how many of yours the maker kept for himself, before anybody else could buy.", "wary"]],
      ask: [
        { t: "Who cares? Get in NOW and you're the early one!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "Only a fair share, for all their work.", once: true, trust: -1, go: "crypto_no" },
        { t: "None were set aside first. The early ones came easier, but they were earned in the open, and anyone could join in.", trust: 1, go: "crypto_yes" },
        { t: "They kept ALL of it, I bet. Everybody's in on it. Everybody.", as: "FUD", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["sunday", "A fair share! He said fair share! Baba Tunde, what did he say?", "angry"],
        ["*", "'Fair share,' says Baba Tunde, without moving his head."]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["*", "Every man on the bench breathes in at the same moment."],
        ["sunday", "That's the sentence. That one, there. It went round this market in an afternoon, and I've had a year to look at it.", "angry"]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["sunday", "You bet? I asked for a number, and it's brought me weather!", "angry"],
        ["*", "'Partly cloudy,' says Baba Tunde."]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["sunday.crypto"],
      say: [
        ["LEDGER", "The first block carries a newspaper headline from January 2009. So nobody could have started in secret before that."],
        ["sunday", "'The early ones came easier.' You didn't have to tell me that part.", "thinking"],
        ["sunday", "He'd never have told me that part. Hold still, you've a smudge.", "neutral"]
      ],
      go: "again"
    },

    again: {
      say: [["*", "You're in the chair with a cape on. The bench has a good view of you both and no intention of leaving."]],
      ask: [
        { t: "You think I'm him with better polish.", if: "!sunday.crypto", go: "crypto" },
        { t: "How did he get you? You notice everything.", if: "sunday.crypto && !seen.sunday.pr_done", go: "promise" },
        { t: "You said something about a practical.", if: "seen.sunday.pr_done && !sunday.trap && !seen.sunday.fool", go: "trap" },
        { t: "Test me again. I'll read it this time.", if: "!sunday.trap && seen.sunday.fool", go: "trap2" },
        { t: "What's written on the back of the mirror?", if: "sunday.trap && !clue.sunday", go: "list" },
        { t: "I still owe you for the polish.", if: "clue.sunday", minTrust: 4, go: "pay" },
        { t: "I told Vusi you can just reverse a bad payment.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa it would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I came here and said 'trust me'. I'd like to try that again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. It isn't.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Sit still and be polished.]", if: "trust.sunday < 4", trust: 1, go: "polish" },
        { t: "[Leave]", go: "end" }
      ]
    },
    polish: {
      say: [
        ["sunday", "You know what I like? You can't tell me about your marriage. Everybody who sits here, forty minutes, the marriage.", "neutral"],
        ["*", "The bench agrees that this is true, and starts telling you about its marriages."]
      ],
      go: "again"
    },

    promise: {
      say: [
        ["sunday", "Listen well, because everybody tells it as if we were fools. I questioned that man. I asked forty questions. He had forty answers and a glass of my water.", "angry"],
        ["sunday", "He didn't say 'trust me' to me, that was for the crowd. To me he said, 'Don't trust me, Sunday. Try small.' So I tried small. Ten days, and he brought it back doubled. Early, he said, as a favour. Cash. I counted it on that shelf.", "neutral"],
        ["sunday", "So I had proof, abi? I'd held it in my hand. Now tell me, you with the coin. What was it proof of?", "thinking"]
      ],
      ask: [
        { t: "That he had some other person's money to give you.", go: "pr_other", trust: 1 },
        { t: "That the scheme worked, until he got greedy.", go: "pr_worked" },
        { t: "Of nothing you could check without asking him.", need: "signature", go: "pr_check", trust: 2 },
        { t: "That you should have asked a forty-first question.", go: "pr_blame", trust: -1 }
      ]
    },
    pr_other: {
      say: [
        ["sunday", "Say it louder. Tunde can't hear with that sideburn.", "neutral"],
        ["sunday", "It was somebody's money. I bought my wife shoes with it.", "sad"]
      ],
      go: "pr_done"
    },
    pr_worked: {
      say: [
        ["sunday", "It never worked! What was it doing? Where was the farm? Where was the shop? It was a queue with a cashbox at the front!", "angry"],
        ["LEDGER", "Each payout came out of a later arrival's pocket. That kind of thing must run out. Greed only chooses the date."]
      ],
      go: "pr_done"
    },
    pr_check: {
      say: [
        ["sunday", "Yes. His paper, his web page, his cash, his good shoes. Everything I looked at, he was the one holding it up.", "thinking"],
        ["sunday", "Ziada's been at you. That woman won't believe it's raining till she's measured the bucket.", "laugh"]
      ],
      go: "pr_done"
    },
    pr_blame: {
      say: [
        ["*", "The cloth stops on your forehead."],
        ["sunday", "Yes. Thank you. My mother-in-law found that one too.", "angry"],
        ["UBUNTU", "He's asked himself the forty-first every night since. Leave that alone, and look at what he's showing you. The first payout was the bait."]
      ],
      go: "pr_done"
    },
    pr_done: {
      learn: ["promise"],
      say: [
        ["sunday", "Here's what it cost me to learn, and I'm giving it to you with the polish. If a man promises you how much and by when, he's going to pay you with somebody else's money. If he wants you to bring a friend, it's your friend's money.", "neutral"],
        ["you", "Bitcoin doesn't promise you a profit. It can lose you money with no thief in it at all."],
        ["sunday", "Then why's nobody ever said that part to me with a microphone?", "wary"],
        ["*", "He folds the cloth in four, and over your head he and Blessing, who sells sunglasses through the gap in the partition, exchange a look."],
        ["sunday", "Fine theory. I'd like to see a practical.", "thinking"],
        ["LOCK", "What look? What was that look? Did anyone else get the look?"]
      ],
      go: "again"
    },

    trap: {
      cam: "two",
      say: [
        ["sunday", "Nine hundred sats, one head, polished. The young ones put this wallet on my phone, let's see if it's good for anything.", "neutral"],
        ["*", "He holds out a phone in a sparkly case. The bench has stopped discussing its marriages."],
        ["HYPE", "He's PAYING ATTENTION TO US! I mean we're paying him! Go go go, before he changes his mind!"],
        ["STATIC", "Sunday's phone was on the shelf. It's still on the shelf."]
      ],
      phone: { kind: "invoice", to: "Blessing Sunglasses", for: "Polish, 1 head", sats: 900, ok: false, odd: "The name at the top is Blessing Sunglasses. You're in Sunday's chair, paying Sunday.", paid: "fool", refused: "caught" }
    },
    fool: {
      say: [
        ["*", "From behind the partition comes a cheerful ping."],
        ["*", "\"God bless you!\" calls Blessing. \"Would you like sunglasses?\""],
        ["sunday", "It paid her! It said 'I don't know', it swept my floor, it sat here like a bishop, and it PAID HER!", "laugh"],
        ["you", "Can she send it back?"],
        ["*", "Everyone turns to the partition. There's a pause while Blessing considers whether she can. She finds she'd rather not."],
        ["sunday", "You read the price. You didn't read the name. My friend, I've done it myself, and mine had more zeros.", "neutral"]
      ],
      ask: [
        { t: "I saw the number I expected and stopped reading.", go: "fool_own", trust: 1 },
        { t: "You handed me the wrong phone.", go: "fool_blame", trust: -1 }
      ]
    },
    fool_own: {
      learn: ["invoice"],
      say: [
        ["sunday", "That's it. That's the whole trick, all the way up to the white suit. You see one thing you expected, and you stop looking at the rest.", "thinking"],
        ["LOCK", "Name, amount, what it's for. All of it, before you press. You can't fix it afterwards.", "keep"],
        ["sunday", "Come. Again. I won't tell you what I've changed.", "neutral"]
      ],
      go: "again"
    },
    fool_blame: {
      learn: ["invoice"],
      say: [
        ["sunday", "I did! I did it on purpose, with a smile! Who do you think's going to do it to you, somebody with a sign round his neck?", "angry"],
        ["LOCK", "Name, amount, what it's for. Every time, before you press. I tried to tell you about the look."]
      ],
      go: "again"
    },
    trap2: {
      cam: "two",
      say: [
        ["*", "It's his own phone this time. He holds it up, looking at the ceiling with enormous innocence."],
        ["sunday", "Nine hundred. As agreed. Take your time. Or hurry! There's a queue!", "busy"]
      ],
      phone: { kind: "invoice", to: "Sunday's Chair", for: "Polish, 1 head", sats: 9000, ok: false, odd: "You agreed nine hundred. This says nine thousand.", paid: "fool2", refused: "caught" }
    },
    fool2: {
      sats: 8100,
      say: [
        ["sunday", "Nine THOUSAND! What are you, a politician?", "laugh"],
        ["*", "He makes you produce an invoice of your own, reads it aloud to the bench line by line, and sends eight thousand one hundred back."],
        ["sunday", "You're getting that because I'm me. If I was somebody else you'd be waving at my back. Now you've bought one polish, and you still can't read. We go again.", "neutral"]
      ],
      go: "again"
    },
    caught: {
      set: ["sunday.trap"], learn: ["invoice"], trust: 2, cam: "close",
      say: [
        ["you", "This isn't what we agreed. I'm not paying it."],
        ["*", "Nobody moves. Then, behind the partition, Blessing says a word she'll have to apologise for on her own time."],
        ["sunday", "HA! It read it! Tunde, it READ it! She said it wouldn't! She owes me a pair of the big ones!", "laugh"],
        ["*", "He walks once round the chair, for want of a longer shop. When he gets back to the front he's stopped laughing."],
        ["sunday", "I had the whole market looking at me, and he put the paper in my hand, and I said yes, yes, fine. You had that whole bench on your neck, and you read it.", "thinking"],
        ["LOCK", "And tell him this. Whoever makes the invoice can type any name they like. If the name's wrong, stop. If it's right, still look at who's holding it up.", "keep"],
        ["sunday", "Your chest is talking. I can hear it buzzing. Is it one of the sensible ones?", "neutral"],
        ["*", "His elbow catches the mirror, which swings out an inch on its hinge. There's writing on the back. He shuts it."]
      ],
      go: "again"
    },

    list: {
      set: ["clue.sunday"], cam: "close",
      say: [
        ["*", "He takes a while to decide. Then he swings the mirror out on its hinge. On the back, in marker, are eleven names, each with a row of small boxes. Two of the rows are full of ticks. Nine are empty."],
        ["LEDGER", "Third name down: B. Tunde. Thirty-four ticks. He never paid for that haircut. I did wonder."],
        ["sunday", "We had a savings circle. Twelve of us, nine years. Every month everybody puts in, one person takes the pot. Nine years, and nobody ever missed.", "proud"],
        ["sunday", "When I got my double back I brought it to the circle. I put it on the table. And that Saturday it was me who had the microphone. 'Ladies and gentlemen, my good friend the Professor.' I'd ironed my shirt.", "sad"],
        ["sunday", "They trusted me. Him, they only met.", "sad"],
        ["*", "On the bench, Baba Tunde turns a page of an old newspaper and pretends to read it."],
        ["sunday", "So they cut free, till it's paid or till I'm bald. Nine of them have never come in for it. Tunde comes every ten days, and his hair doesn't grow that fast.", "neutral"],
        ["STATIC", "Thirty-four times he has sat down there and not said why."]
      ],
      ask: [
        { t: "He isn't coming for the haircut.", go: "list_tunde" },
        { t: "He used you. You were the proof.", go: "list_proof" },
        { t: "[Swing the mirror back for him.]", go: "list_shut" }
      ]
    },
    list_tunde: {
      say: [
        ["sunday", "I know why he's coming! You think I don't know? If I say I know, I'll have to do something with my face.", "sad"]
      ],
      go: "again"
    },
    list_proof: {
      say: [
        ["sunday", "Yes. He paid me that first money the way you'd pay for a signboard. Best price he ever got.", "angry"]
      ],
      go: "again"
    },
    list_shut: {
      say: [
        ["*", "The mirror clicks. You're both in it again: a barber, and a very shiny head."],
        ["sunday", "Hm. You've come up nicely.", "neutral"]
      ],
      go: "again"
    },

    pay: {
      cam: "two",
      say: [
        ["*", "His own phone. He types, and shows it to you, and then, with his arm straight out, he walks it along the entire bench."],
        ["sunday", "Read! All of you. Name. Price. What for. Tunde, find your glasses. Nobody in this shop's paying what they haven't read.", "busy"]
      ],
      phone: { kind: "invoice", to: "Sunday's Chair", for: "Polish, 1 head", sats: 900, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["sunday", "It refused! There's nothing wrong with it! Look at me, I'm being doubted in my own shop, and I've never been so happy.", "laugh"],
        ["sunday", "Take a breath. It's only me. Whenever you're ready.", "neutral"]
      ],
      go: "again"
    },
    paid: {
      onboard: true, cam: "wide",
      say: [
        ["*", "Ping. Sunday reads the screen, and passes it down the bench, and it comes back up with a thumbprint on it."],
        ["sunday", "Nine hundred, and I gave somebody something for it. That's all it is? No friend to bring?", "thinking"],
        ["you", "No friend to bring."],
        ["sunday", "Hear me, then. I'm not telling any of you to do this. I told you something once. I'm only showing you my phone.", "neutral"],
        ["*", "The bench thinks about it. Baba Tunde gets up, unhooks the lantern from the doorway where the coats go, and holds it out to him."],
        ["sunday", "And for the avoidance of doubt I still don't like that face. I'd keep the head, though. The head is some of my best work. Take the cloth. Small circles.", "happy"],
        ["+", "cloth"],
        ["*", "He hangs the lantern. Then he sits Baba Tunde down and starts, at last, on the other sideburn."]
      ],
      end: true
    },

    after: {
      say: [
        ["sunday", "My robot! Come, come, stand by the door, you're good for business. Not too close. You reflect.", "happy"],
        ["sunday", "Three people paid sats already. I made each one read it to me like a school prize-giving.", "proud"]
      ],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["sunday", "Look at these lanterns! And nobody's got a commission! I asked. I went round and asked each of them, 'who brought you?' They said, 'nobody, I sell onions.'", "laugh"],
        ["sunday", "That's how I'll know, you see. Next time. I'll ask what I get for bringing a friend, and if there's an answer, I'll reach for the broom.", "neutral"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["*", "The mirror's been swung round the wrong way, so that its back faces the shop. All eleven rows are ticked now, right to the end, in nine kinds of handwriting."],
        ["sunday", "I came back from Adjoa's and they were on that bench. The nine. A whole year they've crossed the road from me. They'd used MY marker! I said, you can't tick it, you haven't had the haircuts. Tunde said, 'Sunday. Read it. It says paid.'", "sad"],
        ["sunday", "So now they're starting the circle again. They want me to hold the book. I said I'd think about it. I've already ironed the shirt.", "laugh"]
      ],
      go: "after_hub"
    },
    after_hub: {
      say: [["*", "Baba Tunde has both sideburns and no reason to be here. He's here."]],
      ask: [
        { t: "Adjoa says you eat two plates and complain about both.", if: "onboard.adjoa", go: "web_adjoa" },
        { t: "Is that Mulenga's hair on the floor?", if: "onboard.mulenga", go: "web_mulenga" },
        { t: "Has Blessing forgiven me?", go: "web_blessing" },
        { t: "I told Vusi you can just reverse a bad payment.", if: "bad.bb.refund && !fixed.bb.refund", go: "fix_refund" },
        { t: "I told Adjoa it would be worth nothing by Christmas.", if: "bad.bb.zero && !fixed.bb.zero", go: "fix_zero" },
        { t: "I came here and said 'trust me'. I'd like to try that again.", clear: "bb.trustme", trust: 2, go: "own_trustme" },
        { t: "I said it was as good as guaranteed. It isn't.", clear: "bb.double", trust: 2, go: "own_double" },
        { t: "[Leave]", go: "end" }
      ]
    },
    chalk: {
      set: ["sunday.chalk"], cam: "close",
      say: [
        ["*", "There's a new line at the bottom of Sunday's price board, under CUT and SHAVE and CHILD (STILL) and CHILD (NOT STILL). The chalk is fresh. It says ROBOT, POLISH: 900 SATS."],
        ["LEDGER", "He hasn't written it in anything else. No money beside it, no 'about'. Did you ask him to do that?"],
        ["you", "I didn't ask him to do that."],
        ["sunday", "What are you all staring at? That's what it costs. I said nine hundred, it paid nine hundred. What else would I write?", "neutral"],
        ["LEDGER", "People have spent it here all day. That's the first time anybody has set a price in it."],
        ["you", "If the rate moves, nine hundred will buy you more, or less."],
        ["sunday", "Then I'll fetch the chalk. A cut stays in the money my landlord takes, I'm not mad. But how many robots does my landlord polish?", "laugh"]
      ],
      go: "after_hub"
    },
    web_adjoa: {
      say: [
        ["sunday", "I go there for the bench. The rice is a diplomatic incident. I pay in sats so there's a permanent record of what I've suffered.", "laugh"],
        ["LEDGER", "It's Lightning. It isn't written in the public ledger."],
        ["sunday", "Then I'll tell people myself.", "proud"]
      ],
      go: "after_hub"
    },
    web_mulenga: {
      say: [
        ["sunday", "It is, and he paid for that cut in sats he got for fixing a sewing machine. He tried to explain to me how the sats work. I said, brother, most people do the marriage.", "laugh"],
        ["sunday", "Then I asked him what he saw that Saturday. A year he's been sitting in that chair, and I'd never asked. I switched off the clippers and stood there an hour, with half his head done.", "sad"]
      ],
      go: "after_hub"
    },
    web_blessing: {
      say: [
        ["*", "\"There is nothing to forgive!\" calls Blessing. A pair of very large sunglasses comes round the edge of the partition on the end of a broom handle. They fit a round face surprisingly well."],
        ["sunday", "Read the price tag first!", "laugh"]
      ],
      go: "after_hub"
    },
    fix_zero: {
      fix: "bb.zero",
      say: [
        ["sunday", "Nothing by Christmas! And who told you? Christmas?", "angry"],
        ["sunday", "He told me it doubles in thirty days. You told her it's dead by December. It's the same trick! You both say you know what happens next month, and nobody does.", "thinking"],
        ["LEDGER", "The price has fallen by more than half, several times. It could again. Nobody can put a date on it, in either direction."],
        ["sunday", "So say that. 'It can fall hard, and I don't know when.' It's not a good sentence for a stage. That's how you know it's honest.", "neutral"]
      ],
      go: "own_back"
    },
    fix_refund: {
      fix: "bb.refund",
      say: [
        ["sunday", "Reverse it. Reverse it! You know who I rang, that Sunday morning? Everybody. I had a bucket of coins for the calls.", "angry"],
        ["sunday", "He took cash, and cash doesn't come home when you whistle. If your thing's the same, then say so. 'Once you press, it's gone, unless the other person decides to send it back.'", "neutral"],
        ["LEDGER", "That's accurate. A refund's a new payment, and the only person who can make it is the one who was paid."],
        ["sunday", "So do all your checking first. Read the name, read the price, look at the person. Go and tell Vusi. Tell him the barber says there's no reverse, only brakes.", "thinking"]
      ],
      go: "own_back"
    },
    own_trustme: {
      say: [
        ["you", "I came in here and said 'I'm the real one, trust me.' I had no right to ask for that. Anybody with a tin of paint can have this face, so it tells you nothing."],
        ["sunday", "And what will tell me something?", "wary"],
        ["you", "Only a thing you can test when I'm not in the room. If I can't give you one, you should go on wondering."],
        ["sunday", "So don't trust you.", "thinking"],
        ["you", "Please don't."],
        ["sunday", "Best thing anybody's said in this shop in a year. Tunde, write that down.", "happy"]
      ],
      go: "own_back"
    },
    own_double: {
      say: [
        ["you", "I said guaranteed. Nobody can guarantee it. There's nobody holding the price up. It can fall, and it has, hard."],
        ["sunday", "Did the old man laugh?", "neutral"],
        ["you", "He put one seed on the board and we both waited for it to become two."],
        ["sunday", "How long did he leave you there? He did my son the whole of break, over long division.", "laugh"]
      ],
      go: "own_back"
    },
    own_back: {
      say: [["*", "The bench gives its opinion of what you just said. It's mixed, long, and largely about marriage."]],
      ask: [
        { t: "[Stay in the shop]", if: "!sunday.turned && !onboard.sunday", go: "mirror" },
        { t: "[Stay in the shop]", if: "sunday.turned && !onboard.sunday", go: "again" },
        { t: "[Stay in the shop]", if: "onboard.sunday", go: "after_hub" },
        { t: "[Leave]", go: "end" }
      ]
    }
  }
});
