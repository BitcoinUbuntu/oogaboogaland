// The ending. The Professor comes back and offers to pay everybody back for a small fee. He wants PoWBoT beside him again,
// and he holds PoWBoT's secret over him. PoWBoT makes no speech: each time the Professor says a thing, the player asks the
// person who knows better. Nobody signs anything. The last test is one that the whole market has learned at its own stalls:
// show us the money, and then move it. There are three endings.
//   The true ending (end.true): PoWBoT has told all seven traders himself and made his peace with them, has found both
//     witnesses, and has left no wrong claim standing. The Professor's secret is worth nothing, and he gives up his last one.
//   The good ending: the market checks the Professor, and he is caught. He keeps his last secret.
//   The bad ending (end.secret): PoWBoT says the Professor's sentence and goes on waving. The market pays twice.
{
  const TOLD = ["njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose"].map(t => "told." + t).join(" && ");
  const PEACE = "seen.njeri.back && seen.vusi.back && seen.adjoa.back && seen.sunday.after_told";
  const CLEAN = ["free", "anon", "late", "refund", "offline", "up", "allin", "zero", "trustme", "double", "bank", "legal", "crime", "company", "waste", "screenshot", "lost", "ban"].map(b => "!bad.bb." + b).join(" && ");
  const TRUE = `story.knows && ${TOLD} && ${PEACE} && kito.sentence && chiso.heard && ${CLEAN}`;
SK.story.add("professor", {
  start: [
    { if: "story.done && end.secret", go: "epilogue_secret" },
    { if: "story.done && end.true", go: "epilogue_true" },
    { if: "story.done", go: "epilogue" },
    { if: "story.awake && count.onboard == 7 && fin.dawn", go: "dawn" },
    { if: "story.awake && count.onboard == 7 && fin.stood", go: "last" },
    { if: "story.awake && count.onboard == 7 && fin.card", go: "card" },
    { if: "story.awake && count.onboard == 7", go: "arrive" },
    { if: "story.awake && story.knows && !seen.professor.stand", go: "stand" },
    { if: "story.awake && count.onboard >= 5", go: "poster_new" },
    { go: "poster" }
  ],
  nodes: {
    poster: {
      say: [
        ["*", "The stage is empty. A poster of the Professor still hangs here. He wears a white suit, and he holds up a gold block."],
        ["you", "A year ago the Professor stood on this stage, and his robot stood beside him."],
        ["STATIC", "You look for this stage in your memory. You find only rain on the lid of a box."]
      ],
      end: true
    },
    // After the tin. Nobody sends PoWBoT here. He can come by himself.
    stand: {
      cam: "wide",
      say: [
        ["*", "The stage is empty. You go up the steps, and you stand where the Professor's robot stood."],
        ["*", "From the stage you can see all seven stalls."]
      ],
      ask: [
        { t: "[Lift your right arm, and wave at the market]", go: "stand_wave" },
        { t: "[Keep both arms down]", go: "stand_still" }
      ]
    },
    stand_wave: {
      say: [
        ["*", "You lift your right arm, and you wave. Your arm knows how to do it. At her stall, Njeri stops with an onion in her hand."],
        ["UBUNTU", "Now you know what the market saw."],
        ["*", "You put your arm down."]
      ],
      end: true
    },
    stand_still: {
      say: [["*", "You keep both arms at your sides. A year ago a robot stood here, and half the market carried its savings to this stage. You go down the steps."]],
      end: true
    },
    poster_new: {
      say: [
        ["*", "A new poster is pasted over the old poster of the Professor. It says: \"DR GOODWILL IS COMING. GOOD NEWS FOR EVERY FAMILY THAT LOST MONEY TO GOLDEN BLOCK.\""],
        ["HAGGLE", "A poster costs money, and so does a stage. Dr Goodwill expects to earn that money back."]
      ],
      end: true
    },

    arrive: {
      cam: "wide",
      say: [
        ["*", "It is evening. All seven stalls have their orange stickers, and half the market has come to the stage."],
        ["*", "On the stage stands a man in a yellow suit, with a black beard. Beside him, on a box, stands a green robot. The green robot has your face. It has no wheels, and somebody has carried it up the steps."],
        ["*", "In front of the stage, a man in a red shirt sits at a table with a cash box. Mzee Kito sits in the front row. Chisomo has carried a blackboard for him."],
        ["UBUNTU", "Many people in this crowd have seen a man stand like that before. Nobody says his name."]
      ],
      ask: [
        { t: "[Go to the front of the crowd]", go: "speech" },
        { t: "[Not yet. Go round the market once more]", go: "end" }
      ]
    },
    speech: {
      cam: "wide",
      say: [
        ["professor", "Good evening, my friends! My name is Dr Goodwill, and I have come a long way to bring you good news.", "happy"],
        ["*", "Graça climbs onto the stage. She lays her tape measure across the man's shoulders before he can step back."],
        ["graca", "The left shoulder is one finger lower than the right. And this yellow suit is my white linen suit, dyed. Good evening, Professor. You have not paid me for the suit.", "neutral"],
        ["*", "Nobody in the crowd speaks. Sunday starts towards the stage with his broom, and Baba Tunde holds his arm."],
        ["*", "The man in the yellow suit begins to laugh."],
        ["professor", "Madam Graça! I hoped that you would be the first to know me. Yes, my friends. I am the Professor.", "laugh"],
        ["professor", "Would you have come to hear the Professor? You would have shut the gate. So Dr Goodwill hired the stage. Now give the Professor five minutes, and then do what you like with him."]
      ],
      go: "offer"
    },
    offer: {
      cam: "wide",
      say: [
        ["professor", "A year ago Golden Block failed, and I ran away in the night like a coward. I was ashamed. But I did not spend your money, my friends. I have worked for a whole year to get your money back, every note.", "sad"],
        ["*", "Sunday stands still. Baba Tunde lets go of his arm."],
        ["*", "The Professor holds up a thick book."],
        ["professor", "Every name is in this book, with the money that I owe. I have forgotten nobody. Madam Adjoa, I have not forgotten your blue tin.", "happy"],
        ["professor", "Your money is safe. I have put it into Harvest Coin, and Harvest Coin is built on bitcoin, the same bitcoin as the orange stickers on your stalls."],
        ["professor", "To open your account, you pay a small fee at the table: one note for every ten notes that I owe you. Then all your money is yours again."],
        ["*", "\"Trust the harvest!\" says the green robot, and it waves."],
        ["HYPE", "All your money back, for one small fee! I like that. Why do I like that?"],
        ["*", "Five people are already standing in a queue at the table. The third person in the queue is Adjoa. She has brought her blue tin, and she holds a roll of banknotes in her other hand."],
        ["*", "Ziada comes to stand beside you."],
        ["ziada", "No speeches, PoWBoT. Nobody talks better than the Professor. Each time he says a thing, ask the person who knows better.", "wary"]
      ],
      go: "c1"
    },

    // ---- 1. The small payment: Sunday ----
    c1: {
      say: [
        ["professor", "I see doubt in some faces. Good! Doubt me. Madam Njeri, four of your best mangoes, please. I shall pay you in bitcoin.", "happy"],
        ["*", "Njeri holds up her phone with a bill on it. The Professor pays the bill at once, and he does not argue about the price."],
        ["njeri", "Four hundred sats. My own phone has buzzed.", "thinking"],
        ["*", "Six more people join the queue behind Adjoa."]
      ],
      go: "c1_ask"
    },
    c1_ask: {
      ask: [
        { t: "Sunday. The Professor paid you once before. Tell them about that payment.", go: "c1_yes" },
        { t: "Vusi. Is this trick in the salesman's book?", once: true, go: "c1_vusi" }
      ]
    },
    c1_vusi: {
      say: [
        ["vusi", "Page three, my friend. \"Give the customer something small before you ask him for something big.\" I used page three every day.", "neutral"],
        ["*", "The Professor bows to Vusi, as one salesman bows to another. The crowd laughs, and two more people join the queue."]
      ],
      go: "c1_ask"
    },
    c1_yes: {
      cam: "close",
      say: [
        ["*", "Sunday walks up through the crowd in his best shirt, with his broom in his hand."],
        ["sunday", "A year ago this man paid me double, in cash, and I counted the cash under my mirror. Then I brought him eleven friends. A small payment in front of a crowd is bait. I know, because I took the bait.", "angry"],
        ["sunday", "So here is my offer, Professor. You owe me money, and I owe you a fee. Take your fee out of the money that you owe me, and pay me the rest of my money tonight.", "neutral"],
        ["professor", "My dear Sunday, I wish that I could. The rules of Harvest Coin do not allow it. The fee must come from your side, to prove that the account is yours.", "sad"],
        ["sunday", "He owes me money, and I must pay him first. Did everybody hear that?", "angry"],
        ["*", "Four people leave the queue. Adjoa does not leave."]
      ],
      go: "c2"
    },

    // ---- 2. Who guards the money: Spéciose ----
    c2: {
      say: [
        ["professor", "Sunday is angry, and he has every right to be. But good rules keep money safe, my friends. Your money is in Harvest Coin, and I guard it myself, day and night.", "happy"],
        ["HAGGLE", "Everybody here got up at four this morning. The Professor's offer sounds good to tired people."]
      ],
      go: "c2_ask"
    },
    c2_ask: {
      ask: [
        { t: "Spéciose. The Professor guards all the money himself. Is the money safe?", go: "c2_yes" },
        { t: "Mulenga. Explain why Harvest Coin is not bitcoin.", once: true, go: "c2_mulenga" }
      ]
    },
    c2_mulenga: {
      say: [
        ["mulenga", "Gladly. We begin with a node. A node is a computer that checks every page of bitcoin's record. Now, on the first page...", "happy"],
        ["*", "Every word that Mulenga says is true. During his second drawing, a man in the front row yawns, and he goes to join the queue."]
      ],
      go: "c2_ask"
    },
    c2_yes: {
      cam: "two",
      say: [
        ["*", "Spéciose and Consolate carry the box with three padlocks onto the stage. Spéciose sits down on the box to get her breath back."],
        ["speciose", "One question, Professor. Who holds the key to our money?", "neutral"],
        ["professor", "I do, madam. Nobody else can touch it.", "happy"],
        ["speciose", "This box needs three keys. A year ago you asked me for all the money in it, and my own padlock was already off the box. The other two women stopped me.", "sad"],
        ["speciose", "I am the most careful woman on our hill. If I had held all three keys, forty-one families would have nothing today. So nobody should hold every key to other people's money, Professor. You may not, and I may not.", "neutral"],
        ["*", "Consolate puts her hand on Spéciose's shoulder. Four more people leave the queue. Adjoa does not leave, and neither do the two men in front of her."]
      ],
      go: "card"
    },

    // ---- 3. The Professor's offer to PoWBoT ----
    card: {
      cam: "two", set: ["fin.card"],
      say: [
        ["*", "The Professor claps his hands slowly, three times."],
        ["professor", "Good questions! A year ago, this market asked me only easy questions. Somebody has been teaching you.", "happy"],
        ["professor", "And here is the teacher. PoWBoT, the robot of the orange stickers! Come up here beside me.", "happy"],
        ["*", "You go up onto the stage. The Professor puts his hand over the microphone, and he bends down to you."],
        ["professor", "Did the polish help with the rust, old friend?", "neutral"],
        ["professor", "This market trusts you now. If you stand beside me tonight, as you stood beside me before, the queue will reach the gate. You know what you were, and I know. This market does not know, and I shall never tell them."],
        ["professor", "So say one small sentence into this microphone: \"I was never the Professor's robot.\" I shall say the same. They will go on loving you, and this will be our secret."],
        ["FUD", "Sunday still has his broom in his hand, and two hundred people are standing behind Sunday."],
        ["LOCK", "A man who keeps your secret can tell it on any day he likes."]
      ],
      ask: [
        { t: "There is no secret, Professor. I told all seven traders myself.", if: TRUE, go: "nosecret" },
        { t: "I was the Professor's robot. I stood on this stage with his tape player in my chest.", if: `story.knows && !(${TRUE})`, go: "truth" },
        { t: "I don't know what I was. I will not say a sentence that I can't check.", if: "!story.knows", go: "unknown" },
        { t: "I was never the Professor's robot.", go: "lied" }
      ]
    },
    nosecret: {
      set: ["end.true"],
      say: [
        ["*", "You say it into the microphone, and Vusi's loudspeakers carry it to the back of the crowd."],
        ["*", "The Professor stops smiling. It is the first time tonight."],
        ["professor", "All seven? You told them yourself?", "thinking"],
        ["*", "People in the crowd look at one another. \"What did the robot tell them?\" says a woman with a child."]
      ],
      go: "tin"
    },
    truth: {
      say: [
        ["*", "You say it into the microphone, and Vusi's loudspeakers carry it to the back of the crowd."],
        ["*", "The Professor stops smiling. It is the first time tonight."],
        ["*", "Nobody in the crowd moves. A woman picks up her child."]
      ],
      go: "tin"
    },
    unknown: {
      say: [
        ["professor", "You don't know? Then the mender has not told you. Oh, my poor friend.", "sad"],
        ["*", "The Professor takes his hand off the microphone."],
        ["professor", "My friends, you know this robot. He stood beside me on this stage, Saturday after Saturday, and he waved at you. Ask the mender what she found inside his chest.", "happy"],
        ["*", "Nobody in the crowd moves. A woman picks up her child."]
      ],
      go: "tin"
    },
    lied: {
      set: ["fin.lied"],
      say: [
        ["*", "You say it into the microphone, and Vusi's loudspeakers carry it to the back of the crowd."],
        ["professor", "You heard him, my friends! I never saw this robot before tonight.", "happy"],
        ["*", "In the front row, Mzee Kito puts down his chalk. Chisomo looks at you, and then he looks at the ground."],
        ["professor", "Now, PoWBoT, tell them one more thing. Is Harvest Coin built on bitcoin?", "happy"],
        ["*", "You open your mouth to say no. The Professor smiles at you, and he waits."]
      ],
      go: "lied_ask"
    },
    lied_ask: {
      ask: [
        { t: "No. Harvest Coin is not bitcoin. And what I said a minute ago was false. I was the Professor's robot.", if: "story.knows", go: "lied_own" },
        { t: "No. Harvest Coin is not bitcoin. And I said a sentence that I could not check. I should not have said it.", if: "!story.knows", go: "lied_own" },
        { t: "[Say nothing, and wave]", go: "lied_wave" }
      ]
    },
    lied_wave: {
      say: [
        ["*", "Your right arm goes up, and you wave at the market. Three more people join the queue."],
        ["STATIC", "You know this. You have stood here and waved before."],
        ["*", "Ziada is standing at the back of the crowd, with a tin under her arm. She is looking at you."]
      ],
      ask: [
        { t: "No. I can't go on. What I said was false. I was the Professor's robot.", if: "story.knows", go: "lied_own" },
        { t: "No. I can't go on. I said a sentence that I could not check.", if: "!story.knows", go: "lied_own" },
        { t: "[Go on waving]", go: "secret" }
      ]
    },
    lied_own: {
      say: [
        ["*", "You say it into the microphone. The Professor stops smiling. It is the first time tonight."],
        ["sunday", "One robot, and two stories in one evening!", "angry"]
      ],
      go: "tin"
    },

    // ---- Ziada's tin ----
    tin: {
      cam: "close",
      say: [
        ["*", "Ziada climbs onto the stage. She carries a tin that is tied shut with wire."],
        ["ziada", "I can tell you what he was, because I opened him. Four months ago somebody left a box at my gate, with this robot in it. A tape player was screwed into his chest. One cable in his head was tied in a knot, so that he could not speak, and could not move one finger by himself.", "sad"],
        ["*", "When Ziada says \"box\", Chisomo looks down at his feet."],
        ["ziada", "I mended him, and I told nobody what I had found. On his first morning he asked me, \"Was I the robot on the stage?\" I said, \"I don't know.\" I lied to him. If you are angry tonight, be angry with me as well."],
        ["njeri", "We can be angry with you tomorrow, Ziada. Open the tin.", "busy"],
        ["*", "Ziada opens the tin. In it lie a tape player, and a metal plate with three screws. You hold up your loose screw. It is the fourth screw of that plate."],
        ["*", "\"A tape talked to us out of that robot for three Saturdays,\" says a man at the back, with a basket on his arm. \"How do we know that a tape is not talking tonight?\""],
        ["*", "Ziada presses a button on the tape player. Women are singing. Then a bright voice says: \"Trust the block!\" Your right arm starts to go up."]
      ],
      ask: [
        { t: "[Hold your right arm down with your left hand]", go: "arm_down" },
        { t: "[Let your right arm wave]", go: "arm_wave" }
      ]
    },
    arm_down: {
      say: [["*", "Your right arm shakes. You hold it down with your left hand until the tape stops. Everybody in the market sees you do it."]],
      go: "quiet"
    },
    arm_wave: {
      say: [["*", "Your right arm goes up, and it waves at the market. Then you take hold of it with your left hand, and you pull it down. Everybody in the market sees you do it."]],
      go: "quiet"
    },
    quiet: {
      cam: "wide",
      say: [
        ["ziada", "You heard the tape. The hand that stopped the arm was his own.", "neutral"],
        ["*", "Nobody in the market speaks. The man at the back picks up his basket to go home."],
        ["UBUNTU", "Don't speak for yourself now. Look at somebody who already knows what you were."]
      ],
      ask: [
        { t: "[Look at the seven traders]", if: "end.true", go: "s_all" },
        { t: "[Look at Njeri]", if: "told.njeri && !end.true", go: "s_njeri" },
        { t: "[Look at Vusi]", if: "told.vusi && !end.true", go: "s_vusi" },
        { t: "[Look at Adjoa]", if: "told.adjoa && !end.true", go: "s_adjoa" },
        { t: "[Look at Sunday]", if: "told.sunday && !end.true", go: "s_sunday" },
        { t: "[Look at Graça]", if: "told.graca && !end.true", go: "s_graca" },
        { t: "[Look at Mulenga]", if: "told.mulenga && !end.true", go: "s_mulenga" },
        { t: "[Look at Spéciose]", if: "told.speciose && !end.true", go: "s_speciose" },
        { t: "[Look at the ground]", go: "s_none" }
      ]
    },
    s_all: {
      cam: "wide",
      say: [
        ["njeri", "He told me over my own counter, with a queue behind him. Next!", "busy"],
        ["vusi", "He told me at my grill, my friend. He has never opened the salesman's book.", "proud"],
        ["adjoa", "He told me at my bench. I sent him away, and he came back.", "neutral"],
        ["sunday", "He told me in my own shop, in front of Baba Tunde! I threw a towel at him!", "angry"],
        ["graca", "He told me at my stall. I knew already, and he did not know that I knew.", "neutral"],
        ["mulenga", "He came to my bench, and he reported his own fault.", "thinking"],
        ["speciose", "It is in my minutes.", "neutral"],
        ["*", "The man at the back puts his basket down."],
        ["professor", "And they still sell you onions.", "thinking"],
        ["njeri", "The telling cost him something. Ask Sunday about the towel.", "busy"]
      ],
      go: "claim"
    },
    s_njeri: {
      say: [["njeri", "I knew. He told me himself, over my own counter, with a queue behind him. I was rude to him. Professor, have you ever told us one thing that cost you a customer? Next!", "busy"]],
      go: "claim"
    },
    s_vusi: {
      say: [["vusi", "He told me at my own grill, my friend. Page one of the salesman's book says, \"Never tell a customer who owned the thing before him.\" This robot has never opened the book.", "proud"]],
      go: "claim"
    },
    s_adjoa: {
      say: [
        ["*", "Adjoa turns round in the queue."],
        ["adjoa", "He told me at my own bench. I sent him away, and he came back. He has kept my secret, and I have kept his.", "neutral"]
      ],
      go: "claim"
    },
    s_sunday: {
      say: [["sunday", "He told me in my own shop, in front of Baba Tunde! I threw a towel at him. Nobody made him tell me. And who made you tell us your name tonight, Professor? A tape measure!", "angry"]],
      go: "claim"
    },
    s_graca: {
      say: [["graca", "He told me at my stall. I knew already, because a tailor does not forget a chest. But he did not know that I knew, and he told me.", "neutral"]],
      go: "claim"
    },
    s_mulenga: {
      say: [["mulenga", "He came to my bench and reported his own fault. In twenty years at the power station, I met two machines that did so. Both machines were worth keeping.", "thinking"]],
      go: "claim"
    },
    s_speciose: {
      say: [["speciose", "It is in my minutes. The Professor's robot climbed my steps, which are steep, and he said so himself. I count the robot as the first witness against the robot.", "neutral"]],
      go: "claim"
    },
    s_none: {
      say: [["*", "You have told nobody, so there is nobody to look at. You look at the ground. The man at the back walks out with his basket, and four more people join the queue."]],
      go: "claim"
    },

    // ---- 4. Who sent him back: Chisomo ----
    claim: {
      cam: "two",
      say: [
        ["professor", "Don't be hard on him, my friends. I am proud of him. Yes, he was my robot. And who do you think left him at the mender's gate?", "happy"],
        ["professor", "I did. I sent him back to you, to teach you about bitcoin. I sent him a bag, and polish for his rust. Everything good that he has done in this market is my gift to you. And tonight I shall take him home."],
        ["FUD", "Is that true? You can't remember. The Professor knows that you can't remember."]
      ],
      go: "c3_ask"
    },
    c3_ask: {
      ask: [
        { t: "Chisomo. Who carried my box to Ziada's gate?", go: "c3_yes" },
        { t: "Ziada. Who left my box at your gate?", once: true, go: "c3_ziada" }
      ]
    },
    c3_ziada: {
      say: [
        ["ziada", "I never saw who brought the box. It was at my gate in the morning.", "sad"],
        ["professor", "You see, my friends? Nobody saw, because I asked for no thanks.", "happy"],
        ["*", "\"He sends presents,\" says a woman in the front row, and she goes to join the queue."]
      ],
      go: "c3_ask"
    },
    c3_yes: {
      cam: "close",
      say: [
        ["*", "Chisomo comes to the front. You go and stand beside him."],
        ["chiso", "You did not send him back, Professor. On your last night here, your two men carried the robot's box to your van. Then you counted your cash boxes, and the van had no room for everything. So your two men threw the robot's box into the ditch behind this stage.", "sad"],
        ["chiso", "I was there. I carried your bag to the van. I was eleven."],
        ["chiso", "This year, in the rains, I saw a light in the robot's box. I pulled the box to Ziada's gate. It took me two nights.", "neutral"],
        ["*", "Chisomo holds out three banknotes. Each banknote is folded up as small as a stamp."],
        ["chiso", "You gave me one banknote for carrying your bag, and you said, \"This is our secret.\" Then two parcels came on the bus for PoWBoT, and a banknote for me was pinned to each parcel, folded the same way. I don't want a secret with you.", "neutral"],
        ["*", "The Professor does not take the banknotes. Adjoa holds out her blue tin, and Chisomo drops the banknotes in. Then Adjoa turns back to the queue."],
        ["njeri", "What a man throws into a ditch is not his any more. That is the rule for cabbages, Professor, and it is the rule for robots.", "busy"]
      ],
      go: "c4"
    },

    // ---- 5. Whose words: Mulenga, and then Kito ----
    c4: {
      say: [
        ["professor", "A ditch! My men were careless, and I am ashamed of them. But I never forced that robot, my friends. Every Saturday he said \"Trust the block\" in his own voice. I only recorded him.", "sad"],
        ["HYPE", "Trust the block! I know those words. They feel like my own words."]
      ],
      go: "c4_ask"
    },
    c4_ask: {
      ask: [
        { t: "Mulenga. You have last year's cassette. Whose voice is on it?", go: "c4_yes" },
        { t: "Sunday. What did the robot on the stage say?", once: true, go: "c4_sunday" }
      ]
    },
    c4_sunday: {
      say: [
        ["sunday", "It said \"Trust the block\"! All day! I heard it with my own ears, and I said the same words to my eleven friends!", "angry"],
        ["professor", "Thank you, Sunday.", "happy"],
        ["*", "Sunday shuts his mouth. Three more people join the queue."]
      ],
      go: "c4_ask"
    },
    c4_yes: {
      say: [
        ["*", "Mulenga stands beside a tape player and a big loudspeaker. He says something quietly, looking at his shoes."],
        ["you", "Say it louder, Mulenga."],
        ["mulenga", "I SAID, LISTEN TO THE CASSETTE AT HALF SPEED.", "proud"],
        ["*", "Mulenga plays the cassette that he found under this stage a year ago. \"Trust... the... block,\" says the big loudspeaker, slowly. It is a man's voice now, deep and friendly. Under the man's voice, women are singing."],
        ["mulenga", "That is the Professor's own voice. He played it fast, so that it sounded like a machine. And he recorded it over a choir.", "neutral"],
        ["HYPE", "Oh."],
        ["*", "\"That is our choir,\" says a woman in the second row. \"The Professor bought six of our cassettes, and we thought that he liked our singing. We have not sung since he left.\""],
        ["*", "In the third row a man takes off his hat. \"Engineer Mulenga,\" he says, \"a year ago you tried to warn me about that voice, and I told you not to be jealous. I am sorry.\""]
      ],
      go: "kito"
    },
    kito: {
      cam: "close",
      say: [["professor", "Then the robot said nothing at all! He stood beside me for three Saturdays, and he never once complained.", "happy"]],
      go: "kito_ask"
    },
    kito_ask: {
      ask: [
        { t: "Mzee Kito. Did the robot say nothing at all, in three Saturdays?", go: "kito_yes" },
        { t: "Ziada. Could I have spoken, with a knot in my cable?", once: true, go: "kito_ziada" }
      ]
    },
    kito_ziada: {
      say: [
        ["ziada", "Not one word, with that knot. But I was not at the stage before the knot was tied. Ask somebody who was.", "thinking"],
        ["professor", "You hear? Not one word. The mender says so herself.", "happy"]
      ],
      go: "kito_ask"
    },
    kito_yes: {
      cam: "close",
      say: [
        ["*", "Mzee Kito stands up from his chair in the front row. He writes on his blackboard: 1, 2, 4, 8."],
        ["kito", "The robot said one thing. On his first Saturday here, the Professor promised to double our money every thirty days. I wrote the sum in the dust. One shilling, doubled every thirty days for a year, becomes four thousand and ninety-six shillings.", "thinking"],
        ["kito", "Nobody on earth can pay that. And no man or woman looked down at my sum."],
        ["kito", "The robot looked down. He read my sum, and he said, \"The teacher's sum is correct.\" The Professor put his hand on the robot's back, and the robot never spoke again."],
        ["professor", "One old man heard a robot speak, a year ago. Did anybody else hear it?", "neutral"],
        ["chiso", "I heard it. I was sitting on the ground beside Mzee Kito's chair. Nobody asked me.", "neutral"],
        ["speciose", "That makes two witnesses, and they are not cousins.", "neutral"],
        ["ziada", "And I found the knot in his cable. He said one true thing, and the Professor stopped his voice for it.", "neutral"],
        ["*", "Ziada knocks on the head of the green robot. The head sounds like an empty tin."],
        ["ziada", "This year the Professor has brought a robot with nothing in its head. A robot with nothing in its head can't read a sum.", "wary"]
      ],
      go: "stood"
    },
    stood: {
      cam: "close", set: ["fin.stood"],
      say: [
        ["*", "Sunday climbs onto the stage with his broom. He stops in front of you, and he looks at you for a long time."],
        ["sunday", "A year ago this robot said one true thing on this stage. I was in the crowd that day, shouting questions at the Professor, and I was too loud to hear the robot. After that, a tape talked out of his chest, and I believed every word of the tape.", "sad"],
        ["*", "Sunday puts down the broom. He takes the cloth from his shoulder, and he polishes the top of your head in small circles, in front of everybody."],
        ["sunday", "So it was you up here. Stand up straight.", "proud"]
      ],
      ask: [{ t: "[Stand up straight]", go: "last" }]
    },

    // ---- 6. Show us the money, and then move it ----
    last: {
      cam: "wide",
      say: [
        ["*", "The Professor does not shout. He speaks quietly into the microphone, and the whole market hears him."],
        ["professor", "A fine story. And now it is late, my friends, and not one of you is richer. Your money is still in my book. Who will pay you, if I don't? The table is open.", "neutral"],
        ["HYPE", "The Professor sounds like me. I am not going to his table."],
        ["*", "Click. The loudspeakers stop. Vusi has one finger on the switch of his loudspeakers."],
        ["vusi", "Last year you hired my loudspeakers for three weeks, and you never paid. This year the hire is by the hour, cash first. Your hour is finished, Professor.", "proud"],
        ["*", "Without the loudspeakers, the Professor has quite a small voice. But the two men in front of Adjoa have paid their fees. Adjoa is at the table now, and she holds her roll of banknotes over the cash box."]
      ],
      go: "last_ask"
    },
    last_ask: {
      ask: [
        { t: "Professor. If our money is in bitcoin, anybody can look at it. Tell Mulenga where it is.", go: "where" },
        { t: "Adjoa. Please don't pay him.", once: true, go: "last_adjoa" }
      ]
    },
    last_adjoa: {
      say: [["adjoa", "Who told you that I was going to pay? I am thinking. Esi's school wants its fees in ten weeks. Give me one reason, robot, and give it to me quickly.", "angry"]],
      go: "last_ask"
    },
    where: {
      cam: "two",
      say: [
        ["professor", "Our money is in Harvest Coin, old friend, and Harvest Coin keeps its own record.", "happy"],
        ["mulenga", "Then the only record of Harvest Coin is your own book, Professor, and Golden Block was in your book as well. You can call a coin \"built on bitcoin\", and the coin is still not bitcoin. So I ask you as well. Where is the bitcoin?", "thinking"],
        ["*", "The Professor smiles. He opens his book at the last page, and he reads out a long number."],
        ["professor", "That number is an address, Engineer Mulenga. Bitcoin sits at an address as money sits in an account, and bitcoin's record is open to everybody. Look for yourself.", "happy"],
        ["*", "Mulenga opens his old laptop. It holds a copy of bitcoin's whole record. He types in the long number, and the laptop works for a minute."],
        ["mulenga", "There is bitcoin at this address. A great deal of bitcoin. I can see it.", "sad"],
        ["HYPE", "The money is there! Mulenga saw it! Why are we still standing here?"],
        ["*", "People begin to walk back to the table. Adjoa counts her banknotes again."]
      ],
      go: "where_ask"
    },
    where_ask: {
      ask: [
        { t: "I have paid at seven stalls, and each time the sats moved. If that bitcoin is yours, Professor, send a little of it to Mulenga while we all watch.", go: "move" },
        { t: "Mulenga. Is it enough bitcoin for the whole market?", once: true, go: "where_enough" }
      ]
    },
    where_enough: {
      say: [
        ["mulenga", "It is more than enough.", "sad"],
        ["*", "The Professor opens his hands to the crowd. Four more people join the queue."]
      ],
      go: "where_ask"
    },
    move: {
      cam: "two",
      say: [
        ["mulenga", "If the bitcoin comes to me, we shall know that the Professor holds the key to it. We shall still not know that he will pay us.", "thinking"],
        ["professor", "Gladly! But the key to that bitcoin is kept abroad, with my lawyers. Madam Spéciose taught us tonight that no man should carry such a key in his own pocket.", "happy"],
        ["speciose", "I said that no one person should hold every key to other people's money. And one hour ago you guarded our money yourself, day and night, and nobody else could touch it.", "neutral"],
        ["njeri", "You paid for my mangoes in two seconds, out of your own pocket. Your lawyers can send the bitcoin from where they sit, and Mulenga will see it arrive here. Telephone them.", "neutral"],
        ["mulenga", "A payment from that address takes about ten minutes to be written in the record, and sometimes longer.", "thinking"],
        ["njeri", "Then I will wait.", "neutral"],
        ["*", "Njeri folds her arms. Nobody in this market has ever seen Njeri wait."],
        ["*", "The Professor takes out his telephone. He looks at it, and he puts it back in his pocket."],
        ["mulenga", "I have read the dates in the record now. Nothing has gone into that address for two years, and nothing has come out. You took our money one year ago, Professor. So our money was never there. You have read us a stranger's bitcoin.", "thinking"],
        ["*", "Spéciose opens the Professor's thick book. The first two pages are full of names, and no sum is written beside any name. The other pages are empty, except the last page, which holds the one long number."],
        ["*", "Adjoa puts her roll of banknotes back into her dress."]
      ],
      go: "adjoa"
    },
    adjoa: {
      cam: "close",
      say: [
        ["*", "Adjoa climbs onto the stage, and she puts the blue tin down beside the Professor's shoes."],
        ["adjoa", "A year ago this tin held my granddaughter's school fees. I carried it up to this stage. You emptied it into your cash box, and you gave the tin back to me with both hands.", "sad"],
        ["adjoa", "I filled the tin with dry maize, so that it would still feel heavy. For a year I have let this market think that I lost a little. And tonight I stood in your queue to pay you again. I am a woman who counts even the priest's money twice, and still I stood in your queue."],
        ["adjoa", "I thought that everybody else had lost a little, and that only I had lost everything. Was I the only one?", "neutral"],
        ["*", "Baba Tunde puts up his hand. Ten more of Sunday's friends put up their hands. A woman with a baby puts up her hand. So does the man with the hat."],
        ["*", "At the back, the bread man holds his bicycle with one hand, and he puts up his other hand."],
        ["LEDGER", "Forty hands. I counted them twice."]
      ],
      go: "caught"
    },
    caught: {
      cam: "wide",
      say: [
        ["*", "The Professor has not waited. He is at the door of his van. A coffee lorry is parked across the front of the van, and Bosco, the driver, sits on its bonnet peeling an onion."],
        ["*", "\"My lorry will not start,\" says Bosco. He has not tried the key."],
        ["njeri", "Bosco has come down from the coffee hills a day early. I sent for him when the new poster went up. A year ago I saw a cheat, and I went on weighing onions. This year I sent for a lorry.", "busy"],
        ["*", "The man in the red shirt has run away. He wanted to take the cash box with him, but Baba Tunde was sitting on it."],
        ["*", "Some of the young men walk towards the Professor, rolling up their sleeves. Spéciose stands up from her box."],
        ["speciose", "Nobody is to touch the Professor. A man who goes to hospital does not go to court. I have telephoned the police, and they are coming on the first bus. We have waited a year. We can wait for a bus.", "neutral"],
        ["*", "Graça puts her hand inside the Professor's jacket."],
        ["graca", "I am not touching the Professor. I am touching my jacket. It has two inside pockets, and I sewed them both.", "neutral"],
        ["*", "Graça takes a passport out of each pocket, and she gives the two passports to Spéciose."]
      ],
      go: "caught_ask"
    },
    caught_ask: {
      ask: [
        { t: "Where did you find me, Professor?", if: "end.true", once: true, go: "found" },
        { t: "Where did you find me, Professor?", if: "!end.true", once: true, go: "found_no" },
        { t: "Why did you come back to this market?", once: true, go: "why_here" },
        { t: "[Point to Mzee Kito, who is holding out a piece of chalk]", go: "chalk" }
      ]
    },
    why_here: {
      say: [
        ["professor", "The bus drivers told me that my robot was awake, and that this market trusted him. I came back for my robot.", "neutral"],
        ["vusi", "He came back for us as well, my friend. People who have paid once will pay again to get their money back. Salesmen are taught that. It is the one page of the salesman's book that I never used.", "sad"]
      ],
      go: "caught_ask"
    },
    found_no: {
      say: [
        ["professor", "Ah. Where I found you is the last thing that I own, old friend. I don't give away a thing that I can sell.", "happy"],
        ["STATIC", "The Professor knows where you came from, and he has not told you."]
      ],
      go: "caught_ask"
    },
    // Only in the true ending: the Professor tells one true thing, and Bosco proves it.
    found: {
      cam: "two",
      say: [
        ["professor", "You told seven people a thing that could have cost you this market. I have never told anybody a thing that could cost me. I shall try it once.", "thinking"],
        ["professor", "I found you at a bus station, in the rain. You were teaching bitcoin to four people and a goat, and nobody was listening. I listened for an hour. Then I offered you a lift.", "neutral"],
        ["professor", "You had the true thing, and nobody listened to you. I had the voice. So I put my voice inside you."],
        ["STATIC", "A bus station, and rain. It is not the rain on the lid of the box. It is older rain."],
        ["*", "On the bonnet of the coffee lorry, Bosco stops peeling his onion."],
        ["*", "\"Four people and a goat,\" says Bosco. \"I was the man with the goat. My lorry had a broken wheel, and I had nothing to do but listen.\""],
        ["*", "\"The robot said that a sat was a small piece of a bitcoin. I thought that the robot was mad. Then I tried it. Now the shops in my town take sats.\""],
        ["njeri", "So that is why you held out your phone at my stall and said \"Sats?\" You learned it from him.", "thinking"],
        ["*", "\"Somebody was listening, Professor,\" says Bosco. \"I left a roll of orange stickers with the mender. I did not know that my teacher was lying on her bench.\""]
      ],
      go: "goat"
    },
    goat: {
      say: [
        ["*", "A brown goat with one bad ear walks out from under the coffee lorry. It looks at you, and it lies down against your left wheel."],
        ["*", "\"That is my goat,\" says Bosco. \"It got off my lorry in this market a year ago, and it would not get back on. I never knew why.\""],
        ["STATIC", "The goat has one bad ear. You remember that ear. You remember something!"],
        ["chiso", "Bosco, your notice says, \"Reward: half a goat.\" Which half does PoWBoT get?", "laugh"],
        ["*", "\"The half with the bad ear,\" says Bosco."]
      ],
      go: "caught_ask"
    },
    chalk: {
      cam: "wide",
      say: [
        ["kito", "Professor. Your book has names in it, and no sums. Write every name on this blackboard, and beside each name write what you took. Write neatly.", "neutral"],
        ["professor", "I can't possibly remember every sum.", "sad"],
        ["sunday", "We can.", "neutral"],
        ["*", "So the people say their names and their sums, one at a time, and the Professor writes. Adjoa checks her own line twice. Graça corrects his spelling of \"linen\"."],
        ["njeri", "And write \"four hundred sats, for mangoes\" under \"paid\". It is the only bill that he has ever paid in this market.", "busy"]
      ],
      go: "sums"
    },
    sums: {
      say: [
        ["*", "The people who paid a fee tonight take their banknotes back out of the cash box. In the Professor's van there is a bag of money, and Adjoa counts it twice."],
        ["adjoa", "The bag holds one ninth of the money that is written on the blackboard.", "neutral"],
        ["speciose", "Then we share the money in the bag, by the list. The Professor still owes us the other eight ninths of our money.", "neutral"],
        ["*", "Nobody cheers. A woman finds her own name on the blackboard, and she touches it."],
        ["adjoa", "With my share and my own savings, I have a little under half of Esi's school fees. The school wants the fees in ten weeks.", "neutral"],
        ["sunday", "My savings circle has not met for a year. It will meet on Friday, and it will have a thirteenth chair. Adjoa, you take the first turn.", "proud"],
        ["*", "Baba Tunde nods. Adjoa looks at Sunday for a long time."],
        ["adjoa", "For a year I have filled a bowl for you every noon, Sunday, and every noon I have poured your soup back into the pot. Come tomorrow.", "neutral"],
        ["*", "Then Adjoa puts a plate of rice in front of the Professor."],
        ["adjoa", "Eat. Then you will wash the bowls. There are sixty-one bowls.", "neutral"]
      ],
      go: "night"
    },
    night: {
      cam: "wide",
      say: [
        ["*", "Somebody turns the music on. Graça dances with Vusi, and she corrects his steps."],
        ["HAGGLE", "Watch the sats. Adjoa pays Njeri for tomatoes. Njeri pays Spéciose for coffee. Spéciose pays Graça for sacks, and Graça pays Adjoa for her supper. The same sats have gone all the way round the market, and the man at the gate has changed none of them."],
        ["HYPE", "May I say one thing? It is a nice evening."]
      ],
      go: "night_ask"
    },
    night_ask: {
      ask: [
        { t: "[Read the bottom of Mzee Kito's blackboard]", if: "fin.lied", once: true, go: "board_lie" },
        { t: "[Go home past Sunday's price board]", if: "sunday.chalk", go: "board" },
        { t: "[Go home to Ziada's bench]", go: "bench" }
      ]
    },
    board_lie: {
      say: [["*", "Two of your sentences are written at the bottom of the blackboard. Mzee Kito has drawn one line through the first sentence: \"I was never the Professor's robot.\" Beside it he has written: \"Corrected by the robot himself.\""]],
      go: "night_ask"
    },
    board: {
      say: [["*", "ROBOT POLISH: 900 SATS. The line is still on Sunday's price board. Somebody has drawn a small round face beside it."]],
      go: "bench"
    },

    // ---- The next morning ----
    bench: {
      cam: "two",
      say: [
        ["*", "It is the next morning, at Ziada's bench. The bread man puts two loaves on the bench."],
        ["*", "Ziada holds out her phone, to pay him in sats. The bread man looks at her phone for a long time. Then he takes a phone out of his own pocket, and he lets her pay."],
        ["*", "\"That is for one loaf,\" says the bread man. \"I took the other loaf back from you on the morning this robot woke. I have owed you a loaf ever since.\""],
        ["ziada", "PoWBoT, give me your loose screw. That screw once kept a plate shut over your chest. Now it can hold my chair together.", "neutral"],
        ["-", "screw"],
        ["*", "Ziada turns the screw into the leg of her chair, and she sits down. The chair does not rattle."],
        ["ziada", "And I never charged you for the mending. Here is my bill.", "neutral"]
      ],
      phone: { kind: "invoice", to: "Ziada, the Mender", for: "1 robot, mended", sats: 1, ok: true, paid: "bench_paid", refused: "bench_refused" }
    },
    bench_refused: {
      say: [["ziada", "You refuse a bill for one sat? Then you owe me one sat, and I shall write it in my book.", "laugh"]],
      go: "sticker"
    },
    bench_paid: {
      say: [["ziada", "One sat. You have paid for your own mending. So you are nobody's robot now, and you are not mine either. Your loan is still in my book.", "neutral"]],
      go: "sticker"
    },
    sticker: {
      say: [
        ["*", "Ziada presses an orange sticker onto the front of her own bench."],
        ["ziada", "What will you do today? There is another market, one day down the road. And I have a kettle that leaks, and nobody to hold it.", "thinking"]
      ],
      ask: [
        { t: "I would like to hold the kettle.", go: "kettle" },
        { t: "I will go to the other market, after breakfast.", go: "road" },
        { t: "I don't know yet.", go: "unsure" }
      ]
    },
    kettle: {
      say: [["ziada", "Good. I shall talk to you while I work. This time you can answer.", "happy"]],
      go: "tune"
    },
    road: {
      say: [["ziada", "Then take some stickers with you. And greet first.", "happy"]],
      go: "tune"
    },
    unsure: {
      say: [["ziada", "That is an honest answer. Hold this kettle while you think.", "happy"]],
      go: "tune"
    },
    tune: {
      say: [
        ["*", "Ziada begins to hum. The tune goes up, and it stops at the same place."],
        ["*", "Across the market, women begin to sing. It is Thursday. For the first time in a year, the choir is practising. Their tune goes up to the same place, and it does not stop."],
        ["ziada", "So that is how the tune goes on.", "happy"]
      ],
      go: "end_tune"
    },
    end_tune: {
      set: ["story.done"],
      say: [["*", "Ziada hums the rest of the tune with the choir, and you hum it with her."]],
      end: true
    },

    // ---- The bad ending: our secret ----
    secret: {
      cam: "wide", set: ["end.secret"],
      say: [
        ["*", "You go on waving. The queue grows until it reaches Njeri's stall."],
        ["*", "Adjoa pays the fee out of Esi's school money. Baba Tunde pays. The bread man pays, with one hand on his bicycle."],
        ["*", "Ziada stands at the back of the crowd with the tin under her arm. She does not open the tin. Before the table closes, she goes home."],
        ["HYPE", "Everybody is happy! Listen to them! Why do I feel so bad?"]
      ],
      go: "dawn"
    },
    dawn: {
      cam: "wide", set: ["fin.dawn"],
      say: [
        ["*", "It is the next morning. The Professor's van has gone, and the cash box has gone with it. A paper is pinned to the empty table: \"BACK ON SATURDAY WITH YOUR MONEY.\""],
        ["*", "The green robot is still on its box. \"Trust the harvest!\" it says, and it waves at the empty market."],
        ["njeri", "Saturday. The last time, he said thirty days.", "busy"],
        ["*", "Nobody blames you. You told the market that you were never the Professor's robot, and the market believed you."],
        ["*", "At her bench, Ziada is not humming. A tin stands open on the bench. In the tin lie a tape player, and a metal plate with three screws."],
        ["ziada", "This tape player was in your chest. You were his robot a year ago, PoWBoT. Last night you were his robot again.", "sad"],
        ["ziada", "And I stood at the back with this tin under my arm. I waited for you to speak first, and you waited for me. So the Professor did all the talking."]
      ],
      ask: [
        { t: "I will tell them today. All seven traders, and everybody who paid.", go: "late" },
        { t: "Nobody blames me. Can we not leave it so?", once: true, go: "late_no" }
      ]
    },
    late_no: {
      say: [["ziada", "I left it so for four months, and you see where we are standing. No, PoWBoT.", "sad"]],
      go: "dawn_ask"
    },
    dawn_ask: {
      ask: [{ t: "I will tell them today. All seven traders, and everybody who paid.", go: "late" }]
    },
    late: {
      cam: "wide",
      say: [
        ["*", "You go from stall to stall. You tell seven traders what you were, and what you said into the microphone. It takes all day."],
        ["*", "Sunday does not shout. He goes on sweeping, and he does not look up. Adjoa does not tell you to sit. Njeri serves the customer behind you."],
        ["*", "By evening the orange stickers are still on the seven stalls. Nobody has taken a sticker down. Nobody has paid in sats today."],
        ["ziada", "Give me your loose screw.", "neutral"],
        ["-", "screw"],
        ["*", "Ziada puts the screw back into the tin, beside the plate, and she ties the tin shut with wire."],
        ["ziada", "The screw can wait in the tin. Tomorrow you begin again with Njeri. Greet her, hold a bag open, and don't talk.", "neutral"],
        ["*", "Ziada begins to hum. The tune goes up, and it stops at the same place."]
      ],
      go: "end_secret"
    },
    end_secret: {
      set: ["story.done"],
      say: [["LEDGER", "The Professor has robbed this market twice. The second time, you were awake."]],
      end: true
    },

    // ---- After the ending ----
    epilogue: {
      say: [
        ["*", "The stage has been swept. The police came on the first bus, and they took the Professor away. Adjoa says that he left nine bowls unwashed."],
        ["*", "The blackboard is still here, under a sheet of plastic. A few of the names have a small tick beside them."],
        ["STATIC", "The Professor knows where you came from. One day you will ask him again, with nothing left to hide and nothing left to put right."]
      ],
      end: true
    },
    epilogue_true: {
      say: [
        ["*", "The stage has been swept. The police came on the first bus, and they took the Professor away. Adjoa says that he left nine bowls unwashed."],
        ["*", "The blackboard is still here, under a sheet of plastic. A few of the names have a small tick beside them."],
        ["*", "Somebody has crossed out the word LOST on the goat notice, and has written FOUND. The goat has eaten one corner of the notice."],
        ["STATIC", "A bus station. Rain. Four people, a goat, and a lorry with a broken wheel. Every day you remember one more thing."]
      ],
      end: true
    },
    epilogue_secret: {
      say: [
        ["*", "The stage is empty. The green robot is still on its box. Its batteries have run down, and its arm has stopped half way up."],
        ["*", "The paper on the table says: \"BACK ON SATURDAY WITH YOUR MONEY.\" Three Saturdays have gone by."],
        ["STATIC", "You know how to begin again. Greet first. Hold a bag open. Don't talk."]
      ],
      end: true
    }
  }
});
}
