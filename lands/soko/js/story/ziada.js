// Ziada, the Mender. PoWBoT wakes on her bench. She has known since the day she opened his box that he was the
// Professor's robot, and she tells him "I don't know". When three stickers are up she has him sign for his mending,
// and then he finds the tin. On the last evening, her bench is where the player hears what is still undone.
{
  const TRADERS = ["njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose"];
  const TOLD = TRADERS.map(t => "told." + t).join(" && ");
  // Keep in step with PEACE in professor.js: the four traders who send PoWBoT away, and have taken him back.
  const PEACE = "seen.njeri.back && seen.vusi.back && seen.adjoa.back && seen.sunday.after_told";
SK.story.add("ziada", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after" },
    { if: "!story.awake", go: "dark" },
    { if: "sats < 3000 && count.onboard < 7", go: "float" },
    { if: "count.onboard >= 3 && !knows.signature", go: "sig" },
    { if: "count.onboard == 7 && !story.knows", go: "eve_tell" },
    { if: "count.onboard == 7 && seen.ziada.eve", go: "eve_again" },
    { if: "count.onboard == 7", go: "eve" },
    { if: "story.knows && !seen.ziada.now", go: "now" },
    { if: "count.onboard == 1 && !seen.ziada.one", go: "one" },
    { go: "again" }
  ],
  nodes: {
    // ---- Waking up. The four lines of `dark` play over the four dream scenes, in this order (js/mind.js, js/dream.js) -------------
    dark: {
      cam: "close",
      say: [
        ["*", "It is dark. Rain falls on the lid of a box. You are inside the box."],
        ["*", "Light comes through the cracks in the box, and goes away again. Many days go by. Then water comes into the box. One night the box moves, and it goes on moving until morning."],
        ["*", "Something scrapes on the wood. The lid comes off. After that you see nothing and hear nothing, for a long time."],
        ["*", "Now it is light. A woman is looking down at you. She is humming a tune."]
      ],
      ask: [
        { t: "[Listen to the tune]", go: "hum" },
        { t: "[Try to move]", go: "arm" },
        { t: "[Say hello]", go: "hello" }
      ]
    },
    hum: {
      say: [
        ["*", "The tune goes up, and stops. She starts the tune again. It stops at the same place."],
        ["ziada", "You are listening! I thought so. Your head moved. Good morning.", "happy"]
      ],
      go: "eyes"
    },
    arm: {
      say: [
        ["*", "Your right arm goes up and waves. It knocks a cup off the bench."],
        ["ziada", "That was my tea. No, don't be sorry. But no more waving, please. Good morning.", "laugh"]
      ],
      go: "eyes"
    },
    hello: {
      say: [
        ["you", "HELLO."],
        ["ziada", "Too loud! That is my fault. I turned your voice up to test it. Wait.", "wary"],
        ["you", "Hello."],
        ["ziada", "That is better. Good morning.", "happy"]
      ],
      go: "eyes"
    },
    eyes: {
      cam: "two",
      say: [
        ["ziada", "I am Ziada. I mend things. You have been on this bench for four months, and I have talked to you the whole time. It is strange to get an answer.", "happy"],
        ["ziada", "I finished you this morning, except for one screw. I have tried it in every hole you have, and it fits none of them.", "thinking"],
        ["+", "screw"],
        ["ziada", "You keep the screw. A mender never throws a screw away before she knows where it goes."],
        ["ziada", "Now I must test you. Do you know your name?"]
      ],
      ask: [
        { t: "My name is PoWBoT.", go: "name_yes" },
        { t: "No. Is it written on me?", go: "name_no" },
        { t: "I think it begins with P.", go: "name_p" }
      ]
    },
    name_yes: {
      say: [["ziada", "It is! Your name is stamped under your left arm. I wanted to hear you say it without looking.", "happy"]],
      go: "memory"
    },
    name_no: {
      say: [["ziada", "Lift your left arm and look underneath. Your name is stamped there. PoWBoT.", "neutral"]],
      go: "memory"
    },
    name_p: {
      say: [["ziada", "It does! PoWBoT. The name is stamped under your left arm.", "laugh"]],
      go: "memory"
    },
    memory: {
      say: [
        ["ziada", "Here is a harder question, PoWBoT. Where were you a year ago?", "thinking"],
        ["UBUNTU", "Her hands have stopped moving."]
      ],
      ask: [
        { t: "Why a year ago?", go: "mem_why" },
        { t: "I don't know. I remember rain on a box. After the rain, I remember you.", go: "mem_true" },
        { t: "Everything is working. I feel fine.", go: "mem_fine" }
      ]
    },
    mem_why: {
      say: [["ziada", "Answer first, and then I will tell you why. I don't want to put the answer into your head.", "neutral"]],
      ask: [
        { t: "I don't know. I remember rain on a box. After the rain, I remember you.", go: "mem_true" },
        { t: "Everything is working. I feel fine.", go: "mem_fine" }
      ]
    },
    mem_fine: {
      say: [["ziada", "If you can't tell me where you were, you are not fine. Where were you?", "wary"]],
      ask: [{ t: "I don't know. I remember rain on a box. After the rain, I remember you.", go: "mem_true" }]
    },
    mem_true: {
      say: [
        ["ziada", "Only rain? Nothing before the rain?", "thinking"],
        ["you", "Nothing."],
        ["ziada", "Good. I mean, it is good that you remember anything. I will write \"rain\" in my book."]
      ],
      go: "bread"
    },
    bread: {
      say: [
        ["*", "A man on a bicycle stops at the bench with two loaves. Ziada holds out her phone to pay him. He shakes his head, and she counts out coins."],
        ["*", "Then the man sees that your eyes are open. He drops one loaf, and he does not stop to pick it up."],
        ["*", "\"You should have left that thing in its box,\" he tells Ziada, and he rides away. A brown goat with one bad ear walks off with the loaf."]
      ],
      ask: [
        { t: "Why is the bread man afraid of me?", go: "mirror" },
        { t: "[Call after the bread man]", go: "calling", set: ["ziada.called"] },
        { t: "The bread man knows me! I must be famous!", as: "HYPE", go: "famous" }
      ]
    },
    calling: {
      say: [
        ["you", "Good morning! My name is PoWBoT!"],
        ["*", "The bread man rides faster."],
        ["ziada", "Let him go. He has brought me two loaves every morning for years, and he has never dropped one.", "sad"]
      ],
      go: "mirror"
    },
    famous: {
      say: [["ziada", "You are famous. Everybody in this market knows your face. Come here, and I will show you why.", "sad"]],
      go: "mirror"
    },
    mirror: {
      cam: "close", learn: ["crypto"],
      say: [
        ["*", "Ziada holds up a mirror from a motorbike. Your face is a gold coin with a B on it."],
        ["ziada", "There is a poster near my bench. I have scraped at it with a knife, and it will not come off. Read it to me.", "neutral"],
        ["you", "PROFCOIN. DOUBLES EVERY 30 DAYS. THE NEXT BIG CRYPTO."],
        ["HYPE", "Doubles! Every thirty days! I like that. Why do I like that?"],
        ["ziada", "A man put that poster up a year ago. He called himself the Professor. He had a black suit, a black hat and a black beard. He stood on the stage of this market, and he sold Profcoin.", "sad"],
        ["ziada", "A robot stood beside him. The robot had your face. It waved, and it said, \"Trust the Prof.\""],
        ["you", "What happened to the people who bought Profcoin?"],
        ["ziada", "On the Professor's third Saturday, half the people in this market carried their savings up to him. On the Sunday morning he was gone, and their savings were gone with him.", "angry"],
        ["ziada", "The B on your face is the sign for bitcoin. Bitcoin is money that no company and no country owns. It goes from one phone to another, across any border."],
        ["ziada", "The Professor said that Profcoin was the new bitcoin, only better. Now people here call Profcoin and bitcoin by one name, crypto, and they refuse both."]
      ],
      go: "mirror_ask"
    },
    mirror_ask: {
      ask: [
        { t: "What did the Professor take from you?", once: true, go: "lost" },
        { t: "Was I the robot on the stage?", go: "wasitme" }
      ]
    },
    lost: {
      say: [
        ["ziada", "Nothing, and only because I had nothing. I had spent all my money that month on a water pump. The pump doesn't pump. I am still working on it.", "laugh"],
        ["ziada", "On the Professor's last Saturday I stood in the crowd, and I listened to him as hard as anybody."]
      ],
      go: "mirror_ask"
    },
    wasitme: {
      say: [
        ["ziada", "I don't know.", "thinking"],
        ["*", "Ziada picks up a screwdriver, and she puts it down again."],
        ["ziada", "Four months ago somebody left a box at my gate in the night. The box was wet, and half full of mud. You were in the box."]
      ],
      go: "test"
    },
    test: {
      say: [
        ["ziada", "Seven traders saw the Professor's robot from close by. I have asked every one of the seven to come to this bench and look at you. Not one has come.", "thinking"],
        ["ziada", "Then you must go to the traders. They don't want to look at your face, but a trader will always look at a customer. Buy one thing from each of the seven traders, and let them look."]
      ],
      go: "money"
    },
    money: {
      say: [["ziada", "You will need money. And I want to know what you still remember. What is a sat?", "thinking"]],
      ask: [
        { t: "A sat is the money of the future!", as: "HYPE", go: "sat_hype" },
        { t: "A sat is the smallest piece of a bitcoin. A hundred million sats make one bitcoin.", as: "LEDGER", go: "sat_yes" },
        { t: "I don't know.", go: "sat_no" }
      ]
    },
    sat_yes: {
      say: [["ziada", "Good! So the facts are still in your head. You have lost only the memory of where you have been.", "happy"]],
      go: "loan"
    },
    sat_hype: {
      say: [
        ["ziada", "That is no answer. Those are words from a poster. Try again. What is a sat?", "wary"],
        ["you", "A sat is the smallest piece of a bitcoin. A hundred million sats make one bitcoin."],
        ["ziada", "So you do know the facts. But the poster words came out first."],
        ["you", "I don't know why I said the poster words."],
        ["ziada", "I will write that in my book as well.", "thinking"]
      ],
      go: "loan"
    },
    sat_no: {
      say: [
        ["ziada", "A sat is the smallest piece of a bitcoin. A hundred million sats make one bitcoin.", "neutral"],
        ["LEDGER", "I knew that. Nobody asked me."]
      ],
      go: "loan"
    },
    loan: {
      learn: ["sat"],
      say: [
        ["LEDGER", "A hundred million sats in one bitcoin. I have the fact. I have no record of who taught it to me."],
        ["ziada", "This phone is yours now. The wallet is on it. With the wallet you pay people in sats, and people pay you. I have put twenty-one thousand sats into it.", "neutral"],
        ["ziada", "Today those sats would fill a barrow with tomatoes. Next month they may fill a bigger barrow, or a smaller one, and nobody can tell you which."],
        ["+", "wallet"],
        ["ziada", "The sats are a loan, and the loan is written in my book."],
        ["you", "If I was the Professor's robot, you are lending money to a thief."],
        ["ziada", "Then you will be gone by tonight, and I will know what you are. Take the phone.", "neutral"]
      ],
      go: "out"
    },
    out: {
      cam: "wide", set: ["story.awake"],
      say: [
        ["*", "Ziada holds up an orange sticker. It has the same B on it as your face."],
        ["ziada", "I mend lorries, and the drivers pay me in sats. Their phone money belongs to a phone company, and it stops at the border. But nobody in this market takes sats. I can't spend my sats here, even on a loaf.", "sad"],
        ["ziada", "One driver left me a roll of these stickers. In his town, a shop that takes bitcoin puts this sticker on its door. Chisomo, the boy who sells airtime, keeps the roll. On the day seven stalls have a sticker, I will hold out my phone to the bread man again."],
        ["*", "Ziada undoes a clamp. Your wheels touch the ground. One wheel goes left, and the other wheel goes right."],
        ["ziada", "Your wheels are new. They will learn. Go to Njeri first. She sells vegetables, and her stall is the nearest. Greet her before anything else. In this market, people greet first, and then they do business.", "happy"],
        ["*", "Ziada goes back to her work, humming."]
      ],
      end: true
    },

    // ---- The bench, afterwards -------------------------------------------------------------------------------------
    // The safety net: nobody is ever too poor to finish.
    float: {
      sats: 6000,
      say: [
        ["ziada", "Show me your phone. You have almost no sats left.", "wary"],
        ["ziada", "Here are six thousand more sats, and they go in my book with the rest of the loan. Read every bill before you pay it."]
      ],
      go: "hub"
    },
    one: {
      say: [["ziada", "One sticker is up! Chisomo ran all the way here to tell me, and I made him say it twice.", "happy"]],
      go: "hub"
    },
    again: {
      say: [["ziada", "Talk while I work. I only need my hands for mending.", "busy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "Who should I go and see?", if: "count.onboard < 7", go: "who" },
        { t: "I told Sunday that I am not the Professor's robot, and that he should trust me.", if: "bad.bb.trustme && !fixed.bb.trustme", go: "fix_trustme" },
        { t: "I told Mulenga that mining bitcoin uses hardly any electricity.", if: "bad.bb.waste && !fixed.bb.waste", go: "fix_waste" },
        { t: "[Look at the tin that is tied shut with wire]", if: "seen.ziada.spanner && !story.knows", go: "wire" },
        { t: "[Ask Ziada about the tape player again]", if: "story.knows", go: "truth_ask" },
        { t: "Mulenga says the robot on the stage was a tape player.", if: "clue.mulenga && !story.knows", once: true, go: "c_mulenga" },
        { t: "Do you know where this screw goes yet?", if: "!story.knows && !story.done", once: true, go: "screw" },
        { t: "[Leave Ziada's bench]", go: "end" }
      ]
    },
    screw: {
      say: [
        ["ziada", "It goes nowhere on you. I have looked all over you twice more. Does anything on you rattle?", "thinking"],
        ["you", "No. Your chair rattles."],
        ["ziada", "My chair has rattled for four months. We are talking about you.", "neutral"]
      ],
      go: "hub"
    },
    who: {
      say: [["ziada", "Go to any stall that has no sticker, in any order you like. Every trader has heard about you already. If a trader will not talk to you, make yourself useful at the stall, and wait."]],
      go: "hub"
    },

    fix_trustme: {
      fix: "bb.trustme",
      say: [
        ["*", "Ziada puts down her screwdriver."],
        ["ziada", "You can't remember where you were a year ago. So you told Sunday a thing that you can't check. And what did the robot on the stage say, all day long?", "sad"],
        ["you", "Trust the Prof."],
        ["ziada", "You used the same word, trust. Anybody can say \"trust me\"."],
        ["ziada", "Go back and tell Sunday that you had no right to ask for his trust. Then give him something that he can check when you are not in the room.", "thinking"]
      ],
      go: "hub"
    },
    fix_waste: {
      fix: "bb.waste",
      say: [
        ["ziada", "You said that to a man who worked at a power station?", "laugh"],
        ["ziada", "Mining bitcoin uses a great deal of electricity. In a year it uses as much electricity as some whole countries use. No honest person calls that \"hardly any\"."],
        ["ziada", "All that electricity is what makes bitcoin's record of payments so hard to fake. People argue about whether bitcoin is worth so much electricity, and that is a fair argument. Mulenga can't have that argument until you tell him the true cost."]
      ],
      go: "hub"
    },
    c_mulenga: {
      say: [
        ["ziada", "Has Mulenga still got that tape?", "thinking"],
        ["ziada", "There is no tape player in you. I can promise you that."]
      ],
      go: "hub"
    },

    // ---- When three stickers are up: PoWBoT signs for his mending, and then he finds the tin -------------------------
    // If the signing screen on the phone is ever reworded for this story, it belongs at the choice "[Press the button...]".
    sig: {
      cam: "two",
      say: [
        ["ziada", "The stickers are going up. Sit down. Your page in my book has waited long enough.", "proud"],
        ["*", "Ziada opens her book. One page has your name at the top. Under your name is written: \"1 robot, mended. Not yet paid.\""],
        ["ziada", "When people owe me money, they sign their page. Sunday's signature takes up half the page. Njeri signs with one letter, because she has a queue. You will sign with your phone."]
      ],
      ask: [
        { t: "How can a phone sign a page?", go: "sig_key" },
        { t: "I can't pay for my mending. All my sats are a loan from you.", go: "sig_poor" }
      ]
    },
    sig_poor: {
      say: [["ziada", "I know what you have. I am not asking you to pay today. I am asking you to sign.", "laugh"]],
      go: "sig_key"
    },
    sig_key: {
      say: [
        ["ziada", "Your phone holds a key. The key is a very long secret number. Each time you paid a trader, the key signed the payment. Nobody without the key can spend your sats.", "neutral"],
        ["*", "Ziada types on her own phone: \"PoWBoT owes Ziada for one mending.\" The sentence appears on your phone, with a button under it."]
      ],
      ask: [
        { t: "[Press the button, and sign the sentence]", go: "sig_yes" },
        { t: "Shall I show you my key, so that you know the signature is mine?", go: "sig_no" }
      ]
    },
    sig_no: {
      say: [
        ["LOCK", "No! Never show the key! Not to Ziada, not to anybody!"],
        ["ziada", "Never show the key. Anybody who sees your key can sign in your name, and can spend your sats. The key stays in the phone. Only the signature comes out.", "wary"]
      ],
      ask: [{ t: "[Press the button, and sign the sentence]", go: "sig_yes" }]
    },
    sig_yes: {
      learn: ["signature"],
      say: [
        ["*", "A line of letters and numbers appears under the sentence. Ziada's phone shows a green tick."],
        ["ziada", "That line is your signature. My phone has checked it, and my phone never saw your key.", "happy"],
        ["*", "Ziada changes one word on her phone. Now the sentence says: \"PoWBoT owes Ziada for ten mendings.\" Her phone shows a red cross."],
        ["ziada", "I changed one word, and your signature stopped fitting. A voice can be copied. I have heard it done. A signature can't be moved onto other words.", "thinking"],
        ["ziada", "One warning. I wrote down the twelve words of that phone before I lent it to you, so I can make your key as well. When your loan is paid, make a new wallet, with twelve words that only you have seen."]
      ],
      go: "spanner"
    },
    spanner: {
      cam: "wide",
      say: [
        ["*", "Ziada shuts her book, and she lies down under the water pump. Only her feet show."],
        ["ziada", "Pass me the spanner. It is in the tin under the bench.", "busy"],
        ["*", "There are two tins under the bench. One tin is red. The other tin is tied shut with wire."]
      ],
      ask: [
        { t: "[Open the red tin]", go: "red" },
        { t: "[Untie the wire on the other tin]", go: "wire" }
      ]
    },
    red: {
      say: [
        ["*", "The red tin holds a spanner and a bag of sweets. Ants have found the sweets."],
        ["*", "You put the spanner into Ziada's hand."],
        ["ziada", "Thank you. Leave the other tin alone. The lid is sharp.", "busy"]
      ],
      ask: [
        { t: "[Untie the wire on the other tin]", go: "wire" },
        { t: "[Leave Ziada's bench]", go: "end" }
      ]
    },
    wire: {
      cam: "close",
      say: [
        ["*", "Under the pump, Ziada is hammering. You untie the wire and lift the lid of the tin."],
        ["*", "In the tin lie a small tape player, a round socket on a cable, and a metal plate. Three screws sit in the plate, and each screw has a head with three sides. The plate has a fourth hole. The fourth hole is empty."]
      ],
      ask: [
        { t: "[Try your loose screw in the empty hole]", go: "fits" },
        { t: "[Close the tin, and tie the wire again]", go: "shut" }
      ]
    },
    shut: {
      say: [["*", "You tie the wire round the tin again. Your knot is not as good as Ziada's knot."]],
      end: true
    },
    fits: {
      say: [["*", "The screw turns three times and sits flat. Now the plate has four screws."]],
      ask: [
        { t: "[Press the button on the tape player]", go: "tape" },
        { t: "[Take your screw out, and close the tin]", go: "shut" }
      ]
    },
    tape: {
      say: [
        ["*", "Women are singing. It is the tune that Ziada hums. The tune goes up, and stops at the same place."],
        ["*", "Then a bright voice says: \"Trust the Prof!\""],
        ["*", "Your right arm goes up and waves."],
        ["STATIC", "You have heard that voice before. You heard it from inside."],
        ["*", "Under the pump, the hammering has stopped."],
        ["ziada", "That is not the spanner tin.", "sad"]
      ],
      go: "truth"
    },
    truth: {
      cam: "two", set: ["story.knows"],
      say: [
        ["*", "Ziada comes out from under the pump. She sits down on her chair, and the chair rattles."],
        ["ziada", "I sent you under my bench for a spanner, with that tin beside it. I think that I was tired of waiting.", "sad"],
        ["ziada", "Four months ago I took the lid off your box. You had no wheels. There was a socket in your back for a cable. That tape player was screwed into your chest, behind that plate. And the letter on your face was a P."],
        ["ziada", "I knew what you were before I had lifted you out of the box."]
      ],
      ask: [
        { t: "I was the robot on the stage.", go: "truth_yes" },
        { t: "[Say nothing. Your right arm is still up]", go: "truth_arm" },
        { t: "Then take your phone back. You lent your sats to the Professor's robot.", go: "truth_phone" }
      ]
    },
    truth_yes: {
      say: [["ziada", "Yes.", "sad"]],
      go: "truth_ask"
    },
    truth_arm: {
      say: [
        ["*", "Your right arm is still waving. You take hold of it with your left hand, and you pull it down."],
        ["ziada", "Yes. You were the robot on the stage.", "sad"]
      ],
      go: "truth_ask"
    },
    truth_phone: {
      say: [["ziada", "I knew whose robot you were when I lent you the sats. Keep the phone. Yes, you were the robot on the stage.", "sad"]],
      go: "truth_ask"
    },
    truth_ask: {
      ask: [
        { t: "You told me that you did not know.", once: true, go: "t_lie" },
        { t: "Why did you mend the Professor's robot?", once: true, go: "t_why" },
        { t: "Who left my box at your gate?", once: true, go: "t_gate" },
        { t: "The Professor's robot had a P on its face. My face has a B.", once: true, go: "t_face" },
        { t: "[Put the tape player back in the tin]", go: "away" }
      ]
    },
    t_lie: {
      say: [
        ["ziada", "I lied to you. When you woke, you asked me, \"Was I the robot on the stage?\" and I said, \"I don't know.\" Be angry with me. You have the right.", "sad"],
        ["ziada", "I wanted you to be able to say \"I don't know\" to seven traders, and to be telling the truth. So I told the lie, and you did not have to."],
        ["ziada", "But I put one screw of that plate into your hand, where you would see it every day. I hoped that you would ask me about the screw. I was also afraid that you would ask."]
      ],
      go: "truth_ask"
    },
    t_why: {
      say: [
        ["ziada", "I looked inside your head. One cable had been pulled out and tied in a knot. With that knot in your cable, you could not speak, and you could not move one finger by yourself.", "thinking"],
        ["ziada", "Nobody ties a knot in a robot that agrees with him."],
        ["ziada", "So I untied the cable, and I did nothing else inside your head. Everything in your head is yours. You robbed nobody, PoWBoT. The Professor robbed this market, and he used your face to do it."],
        ["you", "Did I say \"Trust the Prof\"?"],
        ["ziada", "The tape said it. I took the tape player out, and I closed the hole in your back. Then I gave you the wheels from my water pump. The pump was not going anywhere.", "neutral"],
        ["HYPE", "Trust the Prof. Doubles every thirty days. Oh. I thought that those words were mine."]
      ],
      go: "truth_ask"
    },
    t_face: {
      say: [
        ["ziada", "The P was the top half of your B. Somebody had covered the bottom half of the B with gold paint.", "thinking"],
        ["ziada", "I scraped the gold paint off with my knife. It came off in one evening. The Professor's poster has still not come off."],
        ["STATIC", "You remember a small brush, and the smell of paint. A voice says, \"Hold still, old friend.\""],
        ["you", "Then the B was on my face before the gold paint. Who put the B there?"],
        ["ziada", "I don't know. This time I am telling you the truth.", "sad"]
      ],
      go: "truth_ask"
    },
    t_gate: {
      say: [
        ["ziada", "That morning there were two lines in the mud, from my gate back towards the stage. Somebody had pulled the box a long way, and had stopped to rest every few steps.", "thinking"],
        ["ziada", "Between the two lines there were footprints, and they were small. I have never asked anybody whose feet they were."]
      ],
      go: "truth_ask"
    },
    away: {
      say: [["*", "You put the tape player back in the tin. You keep the loose screw in your hand."]],
      ask: [
        { t: "What do I do now?", if: "count.onboard < 7 && !seen.ziada.now", go: "now" },
        { t: "What do I do now?", if: "count.onboard == 7", go: "eve" },
        { t: "[Leave Ziada's bench]", go: "end" }
      ]
    },
    now: {
      say: [
        ["ziada", "One more thing, PoWBoT. The traders remember four things about the Professor's robot. Two men carried it, a cable ran from its back, it had a plate on its chest, and it had a P on its face. I changed all four on this bench.", "sad"],
        ["ziada", "So no trader will know you by looking. You can tell the traders what you were, or you can wait. Four months ago I chose to wait, and I have not slept well since."],
        ["ziada", "If you tell a trader, choose one who has already told you something hard. That trader has stood where you are standing now."],
        ["HAGGLE", "Telling will cost you trust today. If a trader finds out from somebody else, it will cost you more."],
        ["FUD", "Or you could say nothing. Nobody can tell by looking at you."]
      ],
      end: true
    },

    // ---- All seven stickers: the last evening. Ziada says what is still undone ----------------------------------------
    eve_tell: {
      cam: "two", set: ["story.knows"],
      say: [
        ["ziada", "Seven stickers. I walked round and counted them myself.", "proud"],
        ["*", "Ziada takes a tin from under the bench. The tin is tied shut with wire. She unties the wire."],
        ["ziada", "I promised myself that I would show you this tin after the seventh sticker. Take out your loose screw.", "sad"],
        ["*", "In the tin lie a tape player and a metal plate. The plate has three screws in it and one empty hole. Your loose screw fits the empty hole."],
        ["*", "Ziada presses a button on the tape player. Women sing the tune that Ziada hums. The tune stops, and a bright voice says: \"Trust the Prof!\""],
        ["ziada", "This tape player was screwed into your chest when I found you. You were the robot on the stage. I have known for four months, and I told you that I did not know."]
      ],
      go: "truth_ask"
    },
    eve: {
      cam: "two",
      say: [
        ["ziada", "Seven stickers, and now listen. A man has hired the stage for tonight, and Vusi's loudspeakers. He calls himself Dr Goodwill, and he says that he can get back the money that people lost to Profcoin.", "wary"],
        ["ziada", "Nobody here has seen his face. But I have read his poster, and I know one man who writes posters like that one."],
        ["ziada", "If I am right, he knows what you were. Whatever this market has not heard from you by tonight, it may hear from him."]
      ],
      go: "eve_ask"
    },
    eve_again: {
      say: [["ziada", "The chairs are out in front of the stage, and people are sitting down already. Is there anything you still want to do first?", "wary"]],
      go: "eve_ask"
    },
    eve_ask: {
      ask: [
        { t: "All seven traders have heard from me what I was.", if: `${TOLD} && ${PEACE}`, once: true, go: "eve_all" },
        { t: "All seven traders have heard from me what I was.", if: `${TOLD} && !(${PEACE})`, go: "eve_peace" },
        { t: "Some of the traders have not heard from me what I was.", if: `!(${TOLD})`, go: "eve_some" },
        { t: "Did anybody else see the Professor's robot from close by?", if: "!kito.sentence || !chiso.heard", go: "eve_witness" },
        { t: "I am going up to the stage.", go: "eve_go" },
        { t: "[Go round the market first]", go: "end" }
      ]
    },
    eve_all: {
      say: [["ziada", "All seven, and they still sell to you? Then the Professor's secret is worth nothing in this market. I should like to see his face when he finds out.", "proud"]],
      go: "eve_ask"
    },
    eve_peace: {
      say: [["ziada", "And some of them sent you away. Go back to those stalls before tonight. A trader who sends you away in the morning has often thought again by the afternoon.", "thinking"]],
      go: "eve_ask"
    },
    eve_some: {
      say: [["ziada", "Then you still have this evening. I am not telling you to do it. I waited four months myself, and you know how that ended.", "sad"]],
      go: "eve_ask"
    },
    eve_witness: {
      say: [["ziada", "Seven traders, and two more. Mzee Kito sat in the front row on all three Saturdays, and Chisomo sat on the ground beside his chair. Nobody asks an old man and a boy what they saw.", "thinking"]],
      go: "eve_ask"
    },
    eve_go: {
      say: [["ziada", "I will lock up my tools and follow you. I will stand where you can see me.", "thinking"]],
      end: true
    },
    after_secret: {
      say: [
        ["*", "The tin stands on Ziada's bench, tied shut with wire."],
        ["ziada", "The screw is still in the tin. I don't throw away a thing that can be mended.", "neutral"]
      ],
      end: true
    },
    after: {
      say: [
        ["*", "A queue of things to mend stands at Ziada's bench: a fan, two radios, and a boy holding a shoe."],
        ["ziada", "I don't mend shoes. Give me the shoe, and let me look.", "busy"]
      ],
      end: true
    }
  }
});
}
