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
        ["*", "It is dark. Rain is falling on the lid of a box. You are inside the box."],
        ["*", "Light comes through the cracks, and goes away again. That is one day. Many days go by."],
        ["*", "Something scrapes on the wood. The lid comes off. After that you remember nothing, for a long time."],
        ["*", "Now it is light again. A woman is looking down at you. She is humming a tune."]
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
        ["ziada", "You are listening. Good morning.", "happy"]
      ],
      go: "eyes"
    },
    arm: {
      say: [
        ["*", "Your arm jumps. It knocks a cup off the bench."],
        ["ziada", "That was my tea. The arm works, then. Good morning.", "laugh"]
      ],
      go: "eyes"
    },
    hello: {
      say: [
        ["you", "HELLO."],
        ["ziada", "Not so loud. The market is still asleep.", "wary"],
        ["you", "Hello."],
        ["ziada", "Better. Good morning.", "happy"]
      ],
      go: "eyes"
    },
    eyes: {
      cam: "two",
      say: [
        ["ziada", "I am Ziada. I mend things, and this is my bench. You have been lying on it for four months.", "neutral"],
        ["ziada", "This morning I finished you, except for one screw. I have tried it in every hole you have. It fits none of them.", "thinking"],
        ["+", "screw"],
        ["ziada", "You keep it. If a piece of you falls off one day, we will know which screw it was."],
        ["ziada", "Do you know your name?"]
      ],
      ask: [
        { t: "My name is PoWBoT.", go: "name_yes" },
        { t: "No. Is it written on me?", go: "name_no" },
        { t: "I think it begins with P.", go: "name_p" }
      ]
    },
    name_yes: {
      say: [["ziada", "It is. It is stamped under your left arm, with a long number after it. I wanted to hear you say it without looking.", "happy"]],
      go: "memory"
    },
    name_no: {
      say: [["ziada", "Lift your left arm and look underneath. PoWBoT, and a long number after it.", "neutral"]],
      go: "memory"
    },
    name_p: {
      say: [["ziada", "It does. PoWBoT. It is stamped under your left arm, with a long number after it.", "laugh"]],
      go: "memory"
    },
    memory: {
      say: [
        ["ziada", "Here is a harder question, PoWBoT. Take your time. Where were you a year ago?", "thinking"],
        ["UBUNTU", "Her hands have stopped moving."]
      ],
      ask: [
        { t: "Why a year ago?", go: "mem_why" },
        { t: "I don't know. I remember rain on a box. Then you.", go: "mem_true" },
        { t: "Everything is working. I feel fine.", go: "mem_fine" }
      ]
    },
    mem_why: {
      say: [
        ["ziada", "Answer first. Then I will tell you why.", "neutral"],
        ["you", "I don't know. I remember rain on a box. Then you."]
      ],
      go: "mem_true"
    },
    mem_fine: {
      say: [
        ["ziada", "A radio that has lost a year of its stations is not fine. Where were you?", "wary"],
        ["you", "I don't know. I remember rain on a box. Then you."]
      ],
      go: "mem_true"
    },
    mem_true: {
      say: [
        ["ziada", "Rain. All those evenings, and you give me rain.", "sad"],
        ["ziada", "I will write it in my book."]
      ],
      go: "bread"
    },
    bread: {
      say: [
        ["*", "A man on a bicycle stops at the bench with two loaves. Ziada holds out her phone to pay him. He shakes his head, as he does every morning, and she counts out coins."],
        ["*", "Then he sees that your eyes are open. He picks one of the loaves up again."],
        ["*", "\"You should have left that thing in its box,\" he tells her. He rides away fast."]
      ],
      ask: [
        { t: "Why is he afraid of me?", go: "mirror" },
        { t: "[Call after him]", go: "calling" },
        { t: "He knows me! I must be famous!", as: "HYPE", go: "famous" }
      ]
    },
    calling: {
      say: [
        ["you", "Good morning! My name is PoWBoT!"],
        ["*", "He doesn't look back. The loaf falls off his bicycle. A brown goat with one bad ear walks away with it."],
        ["ziada", "Let him go. He has brought me two loaves every morning for years. He has never taken one back before.", "sad"]
      ],
      go: "mirror"
    },
    famous: {
      say: [["ziada", "You are. Everybody in this market knows your face.", "sad"]],
      go: "mirror"
    },
    mirror: {
      cam: "close",
      say: [
        ["*", "She holds up a mirror from a motorbike. Your face is a gold coin with a B on it."],
        ["ziada", "Now read that poster.", "neutral"],
        ["you", "GOLDEN BLOCK. DOUBLES EVERY 30 DAYS. THE NEXT BIG CRYPTO."],
        ["ziada", "A year ago the man on that poster stood on the stage, at the far end of this market, for three Saturdays. He called himself the Professor. Beside him stood a robot with your face. It waved, and it said, \"Trust the block.\"", "sad"],
        ["ziada", "On the third Saturday half the market gave him their savings. On the Sunday morning he was gone, and the robot with him.", "angry"]
      ],
      ask: [
        { t: "Was it me?", go: "wasitme" },
        { t: "What did he take from you?", go: "lost" }
      ]
    },
    lost: {
      say: [
        ["ziada", "Nothing. I had no money that month. I had just bought a water pump that doesn't pump.", "laugh"],
        ["ziada", "That is the only reason. I listened to him as hard as anybody."],
        ["you", "Was it me?"]
      ],
      go: "wasitme"
    },
    wasitme: {
      say: [
        ["ziada", "I don't know.", "thinking"],
        ["ziada", "Four months ago I found a box of scrap by the gate. I took the lid off, and you were at the bottom, switched off. I can't tell how long you had been in there."]
      ],
      ask: [
        { t: "I hope it was not me.", go: "hope" },
        { t: "And if it was me?", go: "whatif" },
        { t: "If it was me, I must pay them back.", go: "payback" }
      ]
    },
    hope: {
      say: [["ziada", "So do I. I have put a great many evenings into you.", "neutral"]],
      go: "test"
    },
    whatif: {
      say: [["ziada", "Then I have mended the thing that robbed my neighbours, and nobody will bring me a radio again.", "sad"]],
      go: "test"
    },
    payback: {
      say: [["ziada", "With what? You own one screw.", "laugh"]],
      go: "test"
    },
    test: {
      say: [
        ["ziada", "Seven traders in this market stood close to that robot, for three Saturdays. I have asked every one of them to come and look at you on this bench. Not one has come.", "thinking"],
        ["ziada", "So you will go to them. They won't talk to that face, but they might serve a customer. Buy one thing from each of the seven, and let them look at you."]
      ],
      go: "money"
    },
    money: {
      learn: ["sat"],
      say: [
        ["ziada", "This phone is yours now. There is a wallet on it, with twenty-one thousand sats inside.", "neutral"],
        ["+", "wallet"],
        ["you", "What is a sat?"],
        ["ziada", "Money that goes from one phone to another. A sat is the smallest piece of a bitcoin. A tomato costs about forty sats today. Ask me next month, and it will be a different number."],
        ["ziada", "It is a loan. I have written it in my book."],
        ["LEDGER", "Owed to Ziada: twenty-one thousand sats. I have written it down as well."]
      ],
      ask: [
        { t: "Twenty-one THOUSAND! We are rich!", as: "HYPE", go: "rich" },
        { t: "Bitcoin. Is that the B on my face?", go: "sign" },
        { t: "I don't want it. If I was his robot, you are lending money to a thief.", go: "thief" }
      ]
    },
    rich: {
      say: [["ziada", "It is about five hundred tomatoes. Please don't come back with five hundred tomatoes.", "laugh"]],
      go: "sign"
    },
    thief: {
      say: [["ziada", "If you were his robot, I will know by tonight. You will be gone, and my sats with you. Take the phone.", "neutral"]],
      go: "sign"
    },
    sign: {
      learn: ["crypto"],
      say: [
        ["ziada", "Look in the mirror again. That B on your face is the sign for bitcoin. The Professor put the same B on his robot, to make his Golden Block look like it.", "sad"],
        ["ziada", "It worked. People here call both of them crypto, and they will have neither."],
        ["you", "Are they the same?"],
        ["ziada", "No. But don't take my word for it. Taking a man's word is how this market was robbed. Spend them, and see what they do.", "thinking"]
      ],
      go: "out"
    },
    out: {
      cam: "wide", set: ["story.awake"],
      say: [
        ["ziada", "I have made seven lanterns. When a trader takes your sats, Chisomo will hang one on that stall. He is the boy who sells airtime.", "neutral"],
        ["ziada", "On the day I can see seven lanterns from this bench, I am going to pay the bread man for two loaves with my phone."],
        ["you", "What do I say to them?"],
        ["ziada", "There is a wall in this market that says GREET FIRST. THEN BUSINESS. Start with that. And start with Njeri. Hers is the nearest stall, and she is too busy to stay angry.", "happy"],
        ["*", "She undoes a clamp. Your wheels touch the ground. One goes left and one goes right."],
        ["ziada", "You will get used to them.", "laugh"],
        ["*", "She goes back to her work, humming. The tune goes up and stops, and she starts it again."]
      ],
      end: true
    },

    // ---- The bench, afterwards -------------------------------------------------------------------------------------
    // The safety net: nobody is ever too poor to finish.
    float: {
      sats: 6000,
      say: [
        ["ziada", "Show me your phone. You have almost nothing left.", "wary"],
        ["ziada", "Here is six thousand more, and it goes in the book with the rest. Read every bill before you pay it."]
      ],
      go: "hub"
    },
    one: {
      say: [["ziada", "I can see a lantern from here. I looked twice, in case it was a fire.", "happy"]],
      go: "hub"
    },
    again: {
      say: [["ziada", "Talk while I work. I only need my hands for this.", "busy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "Who should I go and see?", if: "count.onboard < 7", go: "who" },
        { t: "I told Sunday that I'm the real one, and that he should trust me.", if: "bad.bb.trustme && !fixed.bb.trustme", go: "fix_trustme" },
        { t: "I told Mulenga that mining uses hardly any energy.", if: "bad.bb.waste && !fixed.bb.waste", go: "fix_waste" },
        { t: "Graça made the Professor's suit. She still has his measurements.", if: "clue.graca", once: true, go: "c_graca" },
        { t: "Mulenga says the robot on the stage was a tape player.", if: "clue.mulenga", once: true, go: "c_mulenga" },
        { t: "The speakers on the stage were Vusi's.", if: "clue.vusi", once: true, go: "c_vusi" },
        { t: "Sunday brought eleven friends to the Professor.", if: "clue.sunday", once: true, go: "c_sunday" },
        { t: "The Professor tried to borrow the coffee co-op's box.", if: "clue.speciose", once: true, go: "c_speciose" },
        { t: "Njeri knew he was a cheat before anybody. She told nobody.", if: "clue.njeri", once: true, go: "c_njeri" },
        { t: "Adjoa told me something. It isn't mine to repeat.", if: "clue.adjoa", once: true, go: "c_adjoa" },
        { t: "Do you know where this screw goes yet?", if: "!story.done", once: true, go: "screw" },
        { t: "How do you know that bitcoin is not another Golden Block?", once: true, go: "catch" },
        { t: "[Leave her to her work]", go: "end" }
      ]
    },
    screw: {
      say: [
        ["ziada", "No, and I have looked twice more. Does anything on you rattle?", "thinking"],
        ["you", "No. Your chair rattles."],
        ["ziada", "My chair has rattled for four months. We are talking about you.", "neutral"]
      ],
      go: "hub"
    },
    catch: {
      say: [
        ["ziada", "He made Golden Block himself, at a desk, and he could make more whenever he liked. So I tried to make more bitcoin.", "thinking"],
        ["ziada", "I tried to spend the same sats twice. I looked for the person in charge, to ask for some extra. I am good at getting into things, and I couldn't get into that.", "laugh"]
      ],
      go: "hub"
    },
    who: {
      say: [["ziada", "Any order you like. They will all have heard about you before you get there."]],
      ask: [
        { t: "Njeri, vegetables.", if: "!onboard.njeri", go: "h_njeri" },
        { t: "Vusi, the shop and grill.", if: "!onboard.vusi", go: "h_vusi" },
        { t: "Adjoa, the chop bar.", if: "!onboard.adjoa", go: "h_adjoa" },
        { t: "Sunday, the barber.", if: "!onboard.sunday", go: "h_sunday" },
        { t: "Graça, the tailor.", if: "!onboard.graca", go: "h_graca" },
        { t: "Mulenga, phones and radios.", if: "!onboard.mulenga", go: "h_mulenga" },
        { t: "Spéciose, the coffee co-op.", if: "!onboard.speciose", go: "h_speciose" },
        { t: "Something else.", go: "hub" }
      ]
    },
    h_njeri: { say: [["ziada", "She is always busy. Don't talk first. Hold a bag open for her, and wait."]], go: "who" },
    h_vusi: { say: [["ziada", "He sold card machines for years, so he knows every trick a payment can play. Let him ask the questions."]], go: "who" },
    h_adjoa: { say: [["ziada", "She will tell you to sit. Sit.", "laugh"]], go: "who" },
    h_sunday: { say: [["ziada", "He lost the most, and he will shout. Let him. Everybody else went quiet on him, and that was worse.", "sad"]], go: "who" },
    h_graca: { say: [["ziada", "Her son works across the border. Ask her what it costs to get his wages home."]], go: "who" },
    h_mulenga: { say: [["ziada", "He will ask who is in charge of bitcoin. If you don't know a thing, say so. He respects that."]], go: "who" },
    h_speciose: { say: [["ziada", "She keeps the savings of forty-one families in one box. She will ask you who holds the key."]], go: "who" },

    fix_trustme: {
      fix: "bb.trustme",
      say: [
        ["ziada", "What did the robot on the stage say, all day, for three weeks?", "sad"],
        ["you", "Trust the block."],
        ["ziada", "The same word. Anybody can say it, and anybody can paint a face."],
        ["ziada", "Go back and tell him you had no right to ask for it. Then give him something he can check when you are not in the room.", "thinking"]
      ],
      go: "hub"
    },
    fix_waste: {
      fix: "bb.waste",
      say: [
        ["ziada", "You said that to a man who worked at a power station?", "laugh"],
        ["ziada", "Mining uses a great deal of electricity. As much as some whole countries. Nobody honest calls that hardly any."],
        ["ziada", "The power is what makes the record so hard to fake. Whether that is worth it is a fair argument, and he can't have it until you tell him the true cost."]
      ],
      go: "hub"
    },
    c_graca: { say: [["ziada", "Does she! A man can change his name on the bus. He can't change the length of his arms.", "laugh"]], go: "hub" },
    c_mulenga: {
      say: [
        ["ziada", "Has he still got the tape?", "thinking"],
        ["ziada", "I have been inside every part of you. There is no tape player in you, and no place where one was ever fixed."],
        ["ziada", "It isn't proof yet. It is the best news I have had this year.", "happy"]
      ],
      go: "hub"
    },
    c_vusi: { say: [["ziada", "I mended one of those speakers for him the week before. So I helped to make that man loud as well.", "sad"]], go: "hub" },
    c_sunday: { say: [["ziada", "Nine of them have not walked past his door for a year. The other two come for haircuts they don't need.", "sad"]], go: "hub" },
    c_speciose: { say: [["ziada", "I made the hinges for that box, and everybody praised the hinges. It was three people arguing about keys that saved it.", "proud"]], go: "hub" },
    c_njeri: { say: [["ziada", "So that is what it is. All year I thought she was cross with me.", "thinking"]], go: "hub" },
    c_adjoa: {
      say: [
        ["ziada", "Then don't repeat it. Not even to me.", "neutral"],
        ["ziada", "Sit down for a minute. Take the good stool, and I'll keep the chair.", "happy"]
      ],
      go: "hub"
    },

    // ---- The key: after three lanterns -------------------------------------------------------------------------------
    sig: {
      cam: "two",
      say: [
        ["ziada", "Three lanterns. Sit down, I want to show you something.", "proud"],
        ["ziada", "Lift your left arm. That long number after your name is called a public key. Anybody may read it. I copied it into my book on the day I found you."],
        ["ziada", "It has a partner, a secret number inside you, called a private key. You made it the first time you were ever switched on, and it has never come out."]
      ],
      ask: [
        { t: "So I show people my secret number, and they know it is me.", go: "sig_no" },
        { t: "What can I do with a secret number?", go: "sig_yes" }
      ]
    },
    sig_no: {
      say: [
        ["LOCK", "No! Never! Not to her, not to anybody!"],
        ["ziada", "Never show it. Anybody who sees it can be you. You keep it, and you use it.", "wary"]
      ],
      go: "sig_yes"
    },
    sig_yes: {
      learn: ["signature"],
      say: [
        ["ziada", "Somebody gives you a sentence, and you sign it with the secret number. Then anybody can check the signature against the number under your arm.", "neutral"],
        ["ziada", "If it fits, you signed it. Change one letter of the sentence, and it stops fitting. Bitcoin moves the same way. It moves for a signature, and never for a face."],
        ["STATIC", "We made that number before the box. It is the oldest thing we have."],
        ["ziada", "Be careful what it proves. It proves which robot you are. It doesn't prove where you were on a Saturday.", "thinking"]
      ],
      go: "hub"
    },

    // ---- All seven lanterns ----------------------------------------------------------------------------------------
    eve: {
      say: [
        ["ziada", "Seven lanterns. I went up on the roof and counted them.", "proud"],
        ["ziada", "Now listen. A van has stopped behind the stage. Two men lifted something out of it, under a cloth. It is about your height.", "wary"]
      ],
      ask: [
        { t: "I'm going up to the stage.", go: "eve_go" },
        { t: "Not yet. I wanted to talk first.", go: "hub" }
      ]
    },
    eve_go: {
      say: [["ziada", "I'll shut the bench and follow you. Don't make a speech up there, he is better at speeches. But you know these people now, and he never did.", "thinking"]],
      end: true
    },
    after: {
      say: [
        ["*", "There is a lantern over Ziada's bench now, and a queue: a fan, two radios, and a boy holding a shoe."],
        ["ziada", "I don't mend shoes. Give it here, let me look.", "busy"]
      ],
      end: true
    }
  }
});
