// Ziada, the Mender: PoWBoT wakes on her bench. Afterwards she gives hints, puts two wrong claims right and teaches signatures.
SK.story.add("ziada", {
  start: [
    { if: "story.done", go: "after" },
    { if: "!story.awake", go: "dark" },
    { if: "sats < 3000 && count.onboard < 7", go: "float" },
    { if: "count.onboard >= 3 && !knows.signature", go: "sig" },
    { if: "count.onboard == 7", go: "eve" },
    { if: "count.onboard >= 1 && !seen.ziada.one", go: "one" },
    { go: "again" }
  ],
  nodes: {
    // ---- Waking up. The four lines of `dark` play over the four dream films, in this order (js/mind.js) -------------
    dark: {
      cam: "close",
      say: [
        ["*", "It is dark. Rain falls on the lid of a box. You are inside the box."],
        ["*", "Light comes through the cracks in the box, and goes away again. Many days go by."],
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
        ["*", "The tune goes up, and stops. She starts it again. It stops at the same place."],
        ["ziada", "You are listening! I thought so. Your head moved. Good morning.", "happy"]
      ],
      go: "eyes"
    },
    arm: {
      say: [
        ["*", "Your arm jumps. It knocks a cup off the bench."],
        ["ziada", "That was my tea. No, don't be sorry. Move that arm again. Look at it! Good morning.", "laugh"]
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
        ["ziada", "You keep the screw. If a piece of you falls off, we will know which screw was missing."],
        ["ziada", "Now I must test you. Do you know your name?"]
      ],
      ask: [
        { t: "My name is PoWBoT.", go: "name_yes" },
        { t: "No. Is it written on me?", go: "name_no" },
        { t: "I think it begins with P.", go: "name_p" }
      ]
    },
    name_yes: {
      say: [["ziada", "It is! Your name is stamped under your left arm, with a long number after it. I wanted to hear you say it without looking.", "happy"]],
      go: "memory"
    },
    name_no: {
      say: [["ziada", "Lift your left arm and look underneath. Your name is stamped there. PoWBoT, and a long number after it.", "neutral"]],
      go: "memory"
    },
    name_p: {
      say: [["ziada", "It does! PoWBoT. The name is stamped under your left arm, with a long number after it.", "laugh"]],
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
      say: [
        ["ziada", "Answer first, and then I will tell you why. I don't want to put the answer into your head.", "neutral"],
        ["you", "I don't know. I remember rain on a box. After the rain, I remember you."]
      ],
      go: "mem_true"
    },
    mem_fine: {
      say: [
        ["ziada", "If you can't tell me where you were, you are not fine. Where were you?", "wary"],
        ["you", "I don't know. I remember rain on a box. After the rain, I remember you."]
      ],
      go: "mem_true"
    },
    mem_true: {
      say: [["ziada", "Rain. I was hoping for more than rain. I will write \"rain\" in my book anyway.", "sad"]],
      go: "bread"
    },
    bread: {
      say: [
        ["*", "A man on a bicycle stops at the bench with two loaves. Ziada holds out her phone to pay him. He shakes his head, and she counts out coins."],
        ["*", "Then the man sees that your eyes are open. He picks one of the loaves up again."],
        ["*", "\"You should have left that thing in its box,\" the man tells Ziada, and he rides away."]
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
        ["*", "The bread man doesn't look back. The loaf falls off his bicycle, and a brown goat with one bad ear walks away with the loaf."],
        ["ziada", "Let him go. He has brought me two loaves every morning for years, and he has never taken one back.", "sad"]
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
        ["ziada", "There is a poster near my bench. Read it to me.", "neutral"],
        ["you", "GOLDEN BLOCK. DOUBLES EVERY 30 DAYS. THE NEXT BIG CRYPTO."],
        ["HYPE", "Doubles! Every thirty days! I like that. Why do I like that?"],
        ["ziada", "The man on the poster called himself the Professor. A year ago he stood on the stage of this market, in a white suit, and he sold Golden Block. A robot with your face stood beside him. The robot waved, and it said, \"Trust the block.\"", "sad"],
        ["ziada", "On the Professor's third Saturday, half the people in this market carried their savings up to him. The next morning he was gone, and their savings were gone with him.", "angry"],
        ["ziada", "The B on your face is the sign for bitcoin. Bitcoin is money that people send from phone to phone. The Professor put the same B on his robot, so that Golden Block would look like bitcoin. Now people here call both by one name, crypto, and they refuse both."]
      ],
      ask: [
        { t: "What did the Professor take from you?", go: "lost" },
        { t: "Was I the robot on the stage?", go: "wasitme" }
      ]
    },
    lost: {
      say: [
        ["ziada", "Nothing, and only because I had nothing. I had spent all my money that month on a water pump. The pump doesn't pump. I am still working on it.", "laugh"],
        ["ziada", "I stood at the front of the crowd, and I listened to the Professor as hard as anybody."],
        ["you", "Was I the robot on the stage?"]
      ],
      go: "wasitme"
    },
    wasitme: {
      say: [
        ["ziada", "I don't know.", "thinking"],
        ["ziada", "Four months ago I found a box of scrap by the gate, and you were at the bottom of it, with one small light on under your arm. I can't tell how long you had lain there."],
        ["ziada", "I never mend a thing before I know what is wrong with it. With you I broke my own rule. If you were the Professor's robot, I have mended the thing that robbed my neighbours.", "sad"]
      ],
      go: "test"
    },
    test: {
      say: [
        ["ziada", "Seven traders saw the Professor's robot from close by. I have asked every one of the seven to come to this bench and look at you. Not one has come.", "thinking"],
        ["ziada", "So you will go to the traders. They don't want to look at your face, but a trader will always look at a customer. Buy one thing from each of the seven traders."]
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
        ["ziada", "Nor do I. I will write that in my book as well.", "thinking"]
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
        ["ziada", "This phone is yours now. It has a wallet on it, an app that holds sats, and there are twenty-one thousand sats in the wallet. Today those sats buy about five hundred tomatoes. Next month they may buy more tomatoes, or fewer, and nobody can tell you which.", "neutral"],
        ["+", "wallet"],
        ["ziada", "The sats are a loan, and the loan is written in my book."],
        ["you", "If I was the Professor's robot, you are lending money to a thief."],
        ["ziada", "Then you and my sats will be gone by tonight, and I shall know what you are. Take the phone.", "neutral"]
      ],
      go: "out"
    },
    out: {
      cam: "wide", set: ["story.awake"],
      say: [
        ["*", "Ziada holds up an orange sticker. It has the same B on it as your face."],
        ["ziada", "Lorry drivers pay me in sats, because the phone money of their own countries does not work on this side of the border. One driver left me a roll of these stickers. In his town, a shop that takes bitcoin puts this sticker on its door.", "neutral"],
        ["ziada", "In this market, nobody will have that B on a stall. So I am paid in money that I can't spend, even on a loaf. You saw the bread man shake his head at my phone.", "sad"],
        ["ziada", "A trader who takes your sats may take a sticker as well. Chisomo, the boy who sells airtime, has the roll of stickers. On the day there are seven stickers up, I will hold out my phone to the bread man again."],
        ["*", "Ziada undoes a clamp. Your wheels touch the ground. One wheel goes left, and the other wheel goes right."],
        ["ziada", "Your wheels will learn. Go to Njeri first. She sells vegetables, and her stall is the nearest. Greet her before anything else. \"Greet first, then business\" is painted on a wall of this market, and people here keep that rule.", "happy"],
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
        { t: "Graça made the Professor's suit. She still has his measurements.", if: "clue.graca", once: true, go: "c_graca" },
        { t: "Mulenga says the robot on the stage was a tape player.", if: "clue.mulenga", once: true, go: "c_mulenga" },
        { t: "The speakers on the stage were Vusi's.", if: "clue.vusi", once: true, go: "c_vusi" },
        { t: "Sunday brought eleven friends to the Professor.", if: "clue.sunday", once: true, go: "c_sunday" },
        { t: "The Professor wanted the coffee women to put their whole box into Golden Block.", if: "clue.speciose", once: true, go: "c_speciose" },
        { t: "Njeri knew that the Professor was a cheat before anybody else did. She told nobody.", if: "clue.njeri", once: true, go: "c_njeri" },
        { t: "Adjoa told me a secret. I must not tell anybody else.", if: "clue.adjoa", once: true, go: "c_adjoa" },
        { t: "Do you know where this screw goes yet?", if: "!story.done", once: true, go: "screw" },
        { t: "How do you know that bitcoin is not another Golden Block?", once: true, go: "catch" },
        { t: "[Leave Ziada's bench]", go: "end" }
      ]
    },
    screw: {
      say: [
        ["ziada", "No. I have looked all over you twice more. Does anything on you rattle?", "thinking"],
        ["you", "No. Your chair rattles."],
        ["ziada", "My chair has rattled for four months. We are talking about you.", "neutral"]
      ],
      go: "hub"
    },
    catch: {
      say: [
        ["ziada", "The Professor made Golden Block himself, at a desk, and he could make more of it whenever he liked. So I tried to make more bitcoin.", "thinking"],
        ["ziada", "I tried to spend the same sats twice. I looked for the person in charge, to ask for extra sats, and there is nobody in charge. I am good at breaking into things, and I couldn't break into bitcoin.", "laugh"]
      ],
      go: "hub"
    },
    who: {
      say: [["ziada", "Go in any order you like. Every trader will have heard about you before you reach the stall."]],
      ask: [
        { t: "Njeri, vegetables.", if: "!onboard.njeri", go: "h_njeri" },
        { t: "Vusi, the shop and grill.", if: "!onboard.vusi", go: "h_vusi" },
        { t: "Adjoa, the cook.", if: "!onboard.adjoa", go: "h_adjoa" },
        { t: "Sunday, the barber.", if: "!onboard.sunday", go: "h_sunday" },
        { t: "Graça, the tailor.", if: "!onboard.graca", go: "h_graca" },
        { t: "Mulenga, phones and radios.", if: "!onboard.mulenga", go: "h_mulenga" },
        { t: "Spéciose, the coffee cooperative.", if: "!onboard.speciose", go: "h_speciose" },
        { t: "[Ask about something else]", go: "hub" }
      ]
    },
    h_njeri: { say: [["ziada", "She is always busy. Greet her, and then don't talk. Hold a bag open for her, and wait."]], go: "who" },
    h_vusi: { say: [["ziada", "He sold card machines for years, the machines that take a customer's bank card. He knows every way that a shopkeeper can lose money on a payment. Let him ask the questions."]], go: "who" },
    h_adjoa: { say: [["ziada", "She will tell you to sit. Sit.", "laugh"]], go: "who" },
    h_sunday: { say: [["ziada", "He lost more money than anybody, and he will shout. Let him shout. For a year his friends have not spoken to him, and their silence hurts him more than the money.", "sad"]], go: "who" },
    h_graca: { say: [["ziada", "Her son works across the border. Ask her what it costs to get his wages home."]], go: "who" },
    h_mulenga: { say: [["ziada", "He will ask who is in charge of bitcoin. If you don't know a thing, say so. He respects that."]], go: "who" },
    h_speciose: { say: [["ziada", "She keeps the savings of forty-one families in a box with three padlocks. She will ask you what happens to sats when a phone is lost."]], go: "who" },

    fix_trustme: {
      fix: "bb.trustme",
      say: [
        ["ziada", "What did the robot on the stage say, all day, on all three Saturdays?", "sad"],
        ["you", "Trust the block."],
        ["ziada", "You used the same word, trust. Anybody can say \"trust me\", and anybody can paint a gold coin on a robot's face."],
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
    c_graca: { say: [["ziada", "Does she! A man can change his name. He can't change the length of his arms.", "laugh"]], go: "hub" },
    c_mulenga: {
      say: [
        ["ziada", "Has he still got the tape?", "thinking"],
        ["ziada", "I have been inside every part of you. There is no tape player in you, and no place where a tape player was ever fastened."],
        ["ziada", "That doesn't prove yet that you were never on the stage. But it is the best news I have had this year.", "happy"]
      ],
      go: "hub"
    },
    c_vusi: { say: [["ziada", "I mended one of those speakers for Vusi, the week before the Professor came. So I also helped to make the Professor loud.", "sad"]], go: "hub" },
    c_sunday: { say: [["ziada", "Nine of those friends have not walked past his door for a year. The other two come for haircuts that they don't need.", "sad"]], go: "hub" },
    c_speciose: { say: [["ziada", "I made the hinges for that box, and everybody praised the hinges. But the money stayed in the box because three women each hold a key.", "proud"]], go: "hub" },
    c_njeri: { say: [["ziada", "So that is why Njeri has been unfriendly to everybody. All year I thought that she was angry with me.", "thinking"]], go: "hub" },
    c_adjoa: {
      say: [
        ["ziada", "Then don't tell anybody Adjoa's secret. Don't even tell me.", "neutral"],
        ["ziada", "Sit down for a minute. Take the good stool, and I'll keep the chair.", "happy"]
      ],
      go: "hub"
    },

    // ---- The key: after three stickers -------------------------------------------------------------------------------
    sig: {
      cam: "two",
      say: [
        ["ziada", "Three stickers are up. Sit down. I want to show you something.", "proud"],
        ["ziada", "Lift your left arm. That long number after your name is called a public key. Anybody may read it. I copied it into my book on the day I found you."],
        ["ziada", "The public key has a partner. It is a secret number inside you, called a private key. You made the private key the first time you were ever switched on, and it has never come out of you."]
      ],
      ask: [
        { t: "So I show people my secret number, and they know it is me.", go: "sig_no" },
        { t: "What can I do with a secret number?", go: "sig_yes" }
      ]
    },
    sig_no: {
      say: [
        ["LOCK", "No! Never show the secret number! Not to Ziada, not to anybody!"],
        ["ziada", "Never show the secret number. Anybody who sees it can pretend to be you. You keep it, and you use it.", "wary"]
      ],
      go: "sig_yes"
    },
    sig_yes: {
      learn: ["signature"],
      say: [
        ["ziada", "Somebody gives you a sentence. You do a sum with the sentence and your secret number, and the answer to the sum is called a signature. Anybody can check the signature against the number under your arm.", "neutral"],
        ["ziada", "If the signature fits, you signed the sentence. Change one letter of the sentence, and the signature stops fitting. Sats are spent in the same way. Sats move for a signature, and never for a face."],
        ["STATIC", "You made the secret number before you ever lay in the box of scrap. The secret number is the oldest thing that you have."],
        ["ziada", "Be careful what a signature proves. It proves which robot you are. It doesn't prove where you were on the Professor's three Saturdays.", "thinking"]
      ],
      go: "hub"
    },

    // ---- All seven stickers ----------------------------------------------------------------------------------------
    eve: {
      say: [
        ["ziada", "Seven stickers. I walked round and counted them myself. Tomorrow morning I hold out my phone to the bread man.", "proud"],
        ["ziada", "Now listen. A van has stopped behind the stage. Two men lifted something out of the van, under a cloth. The thing under the cloth is about your height.", "wary"]
      ],
      ask: [
        { t: "I'm going up to the stage.", go: "eve_go" },
        { t: "Not yet. I wanted to talk first.", go: "hub" }
      ]
    },
    eve_go: {
      say: [["ziada", "I'll lock up my tools and follow you. If the Professor has come back, don't make a speech. He is better at speeches than you are. But you know the people of this market now, and he never did.", "thinking"]],
      end: true
    },
    after: {
      say: [
        ["*", "There is a sticker on Ziada's bench now, and a queue of things to mend: a fan, two radios, and a boy holding a shoe."],
        ["ziada", "I don't mend shoes. Give me the shoe, and let me look.", "busy"]
      ],
      end: true
    }
  }
});
