// The ending. The Professor comes back, admits who he is, and offers to pay everybody back for a small fee. Then he claims PoWBoT
// as his own robot. PoWBoT makes no speech: each time the Professor says a thing, the player asks the person who knows better.
SK.story.add("professor", {
  start: [
    { if: "story.done", go: "epilogue" },
    { if: "story.awake && count.onboard == 7 && fin.true", go: "last" },
    { if: "story.awake && count.onboard == 7 && fin.card", go: "card" },
    { if: "story.awake && count.onboard == 7", go: "arrive" },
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

    arrive: {
      cam: "wide",
      say: [
        ["*", "It is evening. Seven stalls have their orange stickers, and half the market has come to the stage."],
        ["*", "On the stage stands a man in a yellow suit, with a black beard. Beside him, on a box, stands a green robot with a gold coin for a face. The green robot has no wheels."],
        ["*", "In front of the stage, a man in a red shirt sits at a table with a cash box."],
        ["UBUNTU", "Many of these people know the way that the man in the yellow suit stands. Not one of them says a name."]
      ],
      ask: [
        { t: "[Go to the front of the crowd]", go: "speech" },
        { t: "[Not yet. Go round the market once more]", go: "end" }
      ]
    },

    // ---- He admits who he is, and makes his offer ----
    speech: {
      cam: "two",
      say: [
        ["professor", "Good evening, my friends! My name is Dr Goodwill, and I have come a long way to bring you good news.", "happy"],
        ["*", "Graça climbs onto the stage. She lays her tape measure across the man's shoulders before he can step back."],
        ["graca", "The left shoulder is one finger lower than the right. And this yellow suit is my white linen suit, dyed. Good evening, Professor. You have not paid me for it.", "neutral"],
        ["*", "Nobody in the crowd speaks. The man in the yellow suit begins to laugh."],
        ["professor", "Madam Graça! I hoped that you would be the first to know me. Yes, my friends. I am the Professor.", "laugh"],
        ["professor", "The beard is real. I grew it myself. It is the only honest thing that I have made this year.", "happy"],
        ["*", "Somebody in the crowd laughs. Sunday turns round to see who laughed."]
      ],
      go: "offer"
    },
    offer: {
      say: [
        ["professor", "A year ago I took your money, and I left in the night. It has been a bad year for my conscience. So I have come back to pay you, every one of you.", "sad"],
        ["*", "The Professor holds up a thick book."],
        ["professor", "Every name is in this book, with the money that I owe. Your money is safe. I put it into Harvest Coin, and Harvest Coin is built on bitcoin, the same bitcoin as the orange stickers on your stalls.", "happy"],
        ["professor", "To open your account, you pay a small fee at the table: one note for every ten notes that I owe you. Then all your money is yours again."],
        ["*", "\"Trust the harvest!\" says the green robot, and it waves."],
        ["HYPE", "All your money back, for one small fee! I like that. Why do I like that?"],
        ["*", "Five people are already standing at the table. The third of them is Adjoa. She holds her blue tin under one arm, and a roll of banknotes in her other hand."],
        ["ziada", "No speeches, PoWBoT. Nobody talks better than the Professor. Each time he says a thing, ask the person who knows better.", "wary"]
      ],
      go: "c1"
    },

    // ---- 1. A small payment: Sunday ----
    c1: {
      say: [
        ["professor", "I see doubt in some faces. Good! Doubt me. Madam Njeri, four of your best mangoes, please. I shall pay you in bitcoin.", "happy"],
        ["*", "Njeri holds up a bill on her phone. The Professor pays the bill before she has finished speaking."],
        ["njeri", "Four hundred sats. The sats have come.", "thinking"],
        ["*", "Six more people walk to the table."]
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
        ["*", "The Professor bows to Vusi, as one salesman bows to another. The crowd laughs, and two more people walk to the table."]
      ],
      go: "c1_ask"
    },
    c1_yes: {
      cam: "close",
      say: [
        ["*", "Sunday walks up through the crowd in his best shirt, with his broom in his hand."],
        ["sunday", "A year ago this man paid me double, in cash, and I counted the cash under my mirror. Then I brought him eleven friends. I know what a small payment is for.", "angry"],
        ["sunday", "So here is my offer, Professor. You owe me money, and I owe you a fee. Take your fee out of the money that you owe me, and pay me the rest tonight.", "neutral"],
        ["professor", "My dear Sunday, I wish that I could. The rules of Harvest Coin do not allow it. The fee must come from your side, to prove that the account is yours.", "sad"],
        ["sunday", "He owes me money, and I must pay him first. Did everybody hear that?", "angry"],
        ["*", "Four people leave the queue. Adjoa does not leave."]
      ],
      go: "c2"
    },

    // ---- 2. One safe pair of hands: Spéciose ----
    c2: {
      say: [
        ["professor", "Sunday is angry, and he has every right to be. But good rules keep money safe, my friends. Your money is in Harvest Coin, and I guard it myself, day and night. One safe pair of hands.", "happy"],
        ["HAGGLE", "Everybody here got up at four this morning. It is a good offer to tired people."]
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
        ["speciose", "One question, Professor. Who holds the keys to our money?", "neutral"],
        ["professor", "I do, madam. Nobody else can touch it.", "happy"],
        ["speciose", "This box needs three keys. A year ago you asked me for all the money in it, and my own padlock was already off the box. The other two women stopped me.", "sad"],
        ["speciose", "I am the most careful woman on our hill. If I had held all three keys, forty-one families would have nothing today. So nobody holds all the keys, Professor. You may not, and I may not.", "neutral"],
        ["*", "Consolate puts her hand on Spéciose's shoulder. Six people leave the queue. Adjoa is now the first of the people who are left."]
      ],
      go: "card"
    },

    // ---- 3. Whose robot ----
    card: {
      cam: "two", set: ["fin.card"],
      say: [
        ["*", "The Professor claps his hands slowly, three times."],
        ["professor", "Good questions! A year ago, nobody in this market asked me one good question. Somebody has been teaching you.", "happy"],
        ["professor", "PoWBoT! Come up here beside me, old friend. Did the polish help with the rust?", "happy"],
        ["*", "You go up onto the stage. The Professor puts his hand over the microphone, and he bends down to you."],
        ["professor", "You know what you were, and I know. Nobody else needs to know. Sign one small sentence for me: \"I was never the Professor's robot.\" Then I shall swear that I never saw you before tonight.", "neutral"],
        ["professor", "They will go on loving you. This will be our secret."],
        ["LOCK", "A signature proves who signed a sentence. It can't prove that the sentence is true."]
      ],
      ask: [
        { t: "I was the Professor's robot. I stood on this stage with his tape player in my chest.", if: "story.knows", go: "truth" },
        { t: "I don't know what I was. I will not sign a sentence that I can't check.", if: "!story.knows", go: "unknown" },
        { t: "[Sign the sentence: \"I was never the Professor's robot.\"]", go: "lie_sign" }
      ]
    },
    truth: {
      cam: "close",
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
    lie_sign: {
      phone: { kind: "sign", text: "I was never the Professor's robot.", done: "lied" }
    },
    lied: {
      set: ["fin.lied"],
      say: [
        ["*", "The Professor holds your phone up to the crowd. People check your signature against the long number under your left arm. The signature fits."],
        ["professor", "You see, my friends? This robot was never mine. Now, PoWBoT, tell them one more thing. Is Harvest Coin built on bitcoin?", "happy"],
        ["*", "You open your mouth to say no. The Professor looks at you, and he smiles, and he waits."],
        ["UBUNTU", "If you say no, the Professor will tell the market what you have just signed."]
      ],
      go: "lied_ask"
    },
    lied_ask: {
      ask: [
        { t: "[Say nothing, and wave]", once: true, go: "lied_wave" },
        { t: "No. Harvest Coin is not bitcoin. And the sentence that I signed is false. I was the Professor's robot.", if: "story.knows", go: "lied_own" },
        { t: "No. Harvest Coin is not bitcoin. And I signed a sentence that I could not check. I should not have signed it.", go: "lied_own" }
      ]
    },
    lied_wave: {
      say: [
        ["*", "Your right arm goes up, and you wave at the market. Three more people walk to the table."],
        ["STATIC", "I know this. I have stood here and waved before."]
      ],
      go: "lied_ask"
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
        ["ziada", "I can tell you what he was, because I opened him. Four months ago somebody left a box at my gate, with this robot in it. A tape player was screwed into his chest. One cable in his head was tied in a knot, so that he could not think.", "sad"],
        ["ziada", "I mended him, and I told nobody. On his first morning he asked me, \"Was I the robot on the stage?\" I said, \"I don't know.\" I lied to him. If you are angry tonight, be angry with me as well."],
        ["*", "Ziada opens the tin. In it lie a tape player, and a metal plate with three screws. You hold up your loose screw. It is the fourth screw of that plate."],
        ["*", "Ziada presses a button on the tape player. Women are singing. Then a bright voice says: \"Trust the block!\" Your right arm starts to go up."]
      ],
      ask: [
        { t: "[Hold your right arm down with your left hand]", go: "arm_down" },
        { t: "[Let your right arm wave]", go: "arm_wave" }
      ]
    },
    arm_down: {
      say: [["*", "Your right arm shakes. You hold it down until the tape stops. Everybody in the market sees you do it."]],
      go: "quiet"
    },
    arm_wave: {
      say: [["*", "Your right arm goes up, and it waves at the market. Then you take hold of it with your left hand, and you put it down yourself."]],
      go: "quiet"
    },
    quiet: {
      cam: "wide",
      say: [
        ["*", "Nobody in the market speaks. A man near the gate picks up his basket."],
        ["UBUNTU", "Don't speak for yourself now. Look at somebody who knows you."]
      ],
      ask: [
        { t: "[Look at Njeri]", if: "told.njeri", go: "s_njeri" },
        { t: "[Look at Vusi]", if: "told.vusi", go: "s_vusi" },
        { t: "[Look at Adjoa]", if: "told.adjoa", go: "s_adjoa" },
        { t: "[Look at Sunday]", if: "told.sunday", go: "s_sunday" },
        { t: "[Look at Graça]", if: "told.graca", go: "s_graca" },
        { t: "[Look at Mulenga]", if: "told.mulenga", go: "s_mulenga" },
        { t: "[Look at Spéciose]", if: "told.speciose", go: "s_speciose" },
        { t: "[Look at the ground]", go: "s_none" }
      ]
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
      say: [["sunday", "He told me in my own shop, in front of Tunde! I threw a towel at him. Nobody made him tell me. And who made you tell us your name tonight, Professor? A tape measure!", "angry"]],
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
      say: [["*", "You look at the ground, and nobody speaks. The man near the gate walks out with his basket. Four more people walk to the table."]],
      go: "claim"
    },

    // ---- 4. Who sent him back: Chisomo ----
    claim: {
      cam: "two",
      say: [
        ["professor", "Don't be hard on him, my friends. I am proud of him. Yes, he was my robot. Then who do you think left him at the mender's gate?", "happy"],
        ["professor", "I did. I sent him back to you, to teach you about bitcoin. I sent him a bag, and polish for his rust. Everything good that he has done in this market is my gift to you.", "happy"],
        ["FUD", "Is that true? You can't remember. He knows that you can't remember."]
      ],
      go: "c3_ask"
    },
    c3_ask: {
      ask: [
        { t: "Chisomo. You carry everything in this market. Who carried my box to Ziada's gate?", go: "c3_yes" },
        { t: "Thank you for the string bag, Professor.", once: true, go: "c3_thanks" }
      ]
    },
    c3_thanks: {
      say: [
        ["professor", "You are welcome, old friend. I chose the bag myself.", "happy"],
        ["*", "\"He sends presents,\" says a woman in the front row, and she walks to the table."]
      ],
      go: "c3_ask"
    },
    c3_yes: {
      cam: "close",
      say: [
        ["*", "Chisomo comes to the front. You go and stand beside him. You are quite wide."],
        ["chiso", "You did not send him back, Professor. On your last night here, your two men lifted his box into your van. Then you counted your cash boxes, and there was no room for them. So your two men threw his box into the ditch behind this stage.", "sad"],
        ["chiso", "I was there. I carried your bag to the van. I was eleven."],
        ["chiso", "This year, in the rains, I saw a light in the box. I pulled the box to Ziada's gate. It took me two nights.", "neutral"],
        ["*", "Chisomo holds out three banknotes. Each banknote is folded eight times."],
        ["chiso", "One banknote is for the bag. You said, \"This is our secret.\" The other two banknotes came with your parcels. I don't want a secret with you.", "neutral"],
        ["*", "The Professor does not take the banknotes. Adjoa holds out her blue tin, and Chisomo drops the banknotes in."]
      ],
      go: "c4"
    },

    // ---- 5. Whose voice: Mulenga, and then Kito ----
    c4: {
      say: [
        ["professor", "A ditch! My men were careless, and I am ashamed of them. But I never forced that robot, my friends. Every Saturday he said \"Trust the block\" in his own voice. I only recorded him.", "sad"],
        ["HYPE", "Trust the block. I have said those words inside you every day. Were they ever mine?"]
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
        ["*", "Sunday shuts his mouth. Three more people walk to the table."]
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
        ["HYPE", "That is his voice. All this time, I have been speaking in his voice."],
        ["*", "\"That is our Thursday choir,\" says a woman in the second row. \"The Professor bought six of our cassettes. We thought that he liked our singing.\""],
        ["*", "In the third row a man takes off his hat. \"Engineer,\" he says, \"a year ago I told you not to be jealous. I am sorry.\""]
      ],
      go: "kito"
    },
    kito: {
      cam: "close",
      say: [
        ["professor", "Then the robot said nothing at all! He stood beside me for three Saturdays, and he never once complained.", "neutral"],
        ["*", "At the back of the stage, Mzee Kito is writing on a blackboard: 1, 2, 4, 8."],
        ["kito", "The robot said one thing. On the Professor's first Saturday I wrote this sum in the dust. One shilling, doubled every thirty days for a year, becomes four thousand and ninety-six shillings. No man or woman looked down at my sum.", "neutral"],
        ["kito", "The robot looked down. He read my sum, and he said, \"The teacher's sum is correct.\" The Professor put his hand on the robot's back, and the robot never spoke again.", "thinking"],
        ["professor", "One old man heard a robot speak, a year ago. Did anybody else hear it?", "happy"],
        ["chiso", "I heard it. I was sitting on the ground beside Mzee Kito's chair. Nobody asked me.", "neutral"],
        ["speciose", "That makes two witnesses, and they are not cousins.", "neutral"],
        ["ziada", "And I found the knot. Nobody ties a knot in a robot that agrees with him.", "proud"]
      ],
      go: "signit"
    },

    // ---- The true sentence ----
    signit: {
      say: [
        ["sunday", "Words! I have paid for words in this market. Sign it, PoWBoT. \"I was the Professor's robot.\" Then you can never take it back.", "angry"],
        ["ziada", "A long number is stamped under his left arm. Anybody can check his signature against that number, and no other robot can make his signature.", "neutral"],
        ["kito", "A signature tells us who said a sentence. It does not tell us that the sentence is true. We have checked this sentence ourselves, tonight.", "thinking"]
      ],
      phone: { kind: "sign", text: "I was the Professor's robot.", done: "signed" }
    },
    signed: {
      set: ["fin.true"], cam: "close",
      say: [
        ["*", "You hold up your phone. People copy your signature onto their own phones, and they check it against the number under your arm."],
        ["chiso", "The signature fits! I changed \"was\" to \"was not\", and it stopped fitting!", "happy"],
        ["*", "Sunday climbs onto the stage with his cloth. He polishes the top of your head in small circles, in front of everybody."],
        ["sunday", "It was you. Stand up straight.", "neutral"]
      ],
      go: "last"
    },

    // ---- 6. The key ----
    last: {
      cam: "wide",
      say: [
        ["*", "The Professor turns his microphone as loud as it will go."],
        ["professor", "A ROBOT! You are all talking about a ROBOT! And your MONEY? It is still in MY BOOK! Who will pay you, if I don't? THE TABLE IS OPEN!", "angry"],
        ["HYPE", "No. I know that voice now. I am not going to the table."],
        ["*", "Click. The loudspeakers stop. Vusi has one finger on the switch of his amplifier."],
        ["vusi", "Last year you hired my loudspeakers for three weeks, and you never paid. This year the hire is by the hour, cash first. Your hour is finished, Professor.", "proud"],
        ["*", "Without the loudspeakers, the Professor has quite a small voice. But Adjoa is at the table now. She holds her roll of banknotes over the cash box."]
      ],
      go: "last_ask"
    },
    last_ask: {
      ask: [
        { t: "Professor. I signed a sentence with my key. Now sign one sentence with the key that holds this market's bitcoin.", go: "key" },
        { t: "Adjoa. Please don't pay him.", once: true, go: "last_adjoa" },
        { t: "Mulenga. Can your node find the market's bitcoin?", once: true, go: "last_mulenga" }
      ]
    },
    last_adjoa: {
      say: [["adjoa", "Who told you that I was going to pay? I am thinking. Esi's school wants its fees in ten weeks. Give me one reason, robot, and give it to me quickly.", "angry"]],
      go: "last_ask"
    },
    last_mulenga: {
      say: [
        ["mulenga", "My node reads every page of bitcoin's record. Give me the address of our money, Professor, and I shall look.", "neutral"],
        ["professor", "The money is in Harvest Coin, Engineer. Harvest Coin keeps its own record.", "happy"],
        ["mulenga", "Then the record is your book. Golden Block was in your book as well.", "thinking"]
      ],
      go: "last_ask"
    },
    key: {
      cam: "two",
      say: [
        ["professor", "Sign? My dear robot, the key is abroad. I keep it abroad, for safety.", "happy"],
        ["njeri", "Then telephone abroad. I will wait.", "neutral"],
        ["*", "Njeri folds her arms. Nobody in this market has ever seen Njeri wait."],
        ["*", "Spéciose opens the Professor's thick book. The first two pages are full of names. All the other pages are empty."],
        ["LEDGER", "The Professor paid four hundred sats for mangoes. He can't sign for one sat of the market's money."],
        ["*", "Adjoa puts her roll of banknotes back into her dress."]
      ],
      go: "adjoa"
    },
    adjoa: {
      cam: "close",
      say: [
        ["*", "Adjoa climbs onto the stage, and she puts the blue tin down beside the Professor's shoes."],
        ["adjoa", "A year ago this tin held my granddaughter's school fees. I carried it up to this stage, and you took it out of my arms.", "sad"],
        ["adjoa", "I filled the tin with dry maize, so that it would still feel heavy, and I told nobody. Tonight I stood in your queue to pay you again. I count the priest's money twice, and I stood in your queue.", "sad"],
        ["adjoa", "I thought that I was the only fool in this market. Was I the only one?", "thinking"],
        ["*", "Baba Tunde stands up. Ten more of Sunday's friends stand with him. A woman with a baby stands. The man with the hat stands."],
        ["*", "At the back, holding his bicycle, the bread man stands."],
        ["LEDGER", "Forty people are standing. I expected nineteen. I was wrong."]
      ],
      go: "caught"
    },

    // ---- What happens to the Professor ----
    caught: {
      cam: "wide",
      say: [
        ["*", "The Professor has not waited. He is at the door of his van. A coffee lorry is parked across the front of the van, and Bosco, the driver, sits on its bonnet peeling an onion."],
        ["*", "\"My lorry will not start,\" says Bosco. He has not tried the key."],
        ["*", "Graça puts her hand inside the Professor's jacket. She takes out two passports, and she gives both passports to Spéciose."],
        ["speciose", "Nobody is to touch the Professor. I have telephoned the police, and they are coming on the first bus. We have waited a year. We can wait for a bus.", "angry"]
      ],
      go: "caught_ask"
    },
    caught_ask: {
      ask: [
        { t: "Why did you come back to this market?", once: true, go: "why_here" },
        { t: "Where did you find me, Professor?", once: true, go: "found" },
        { t: "[Point to Mzee Kito, who is holding out a piece of chalk]", go: "chalk" }
      ]
    },
    why_here: {
      say: [
        ["professor", "Because this market had paid me once already. People who have been robbed don't talk about it. Each one thinks that he was the only fool, and each one will pay again to get his money back.", "neutral"],
        ["adjoa", "We have begun to talk now.", "neutral"]
      ],
      go: "caught_ask"
    },
    found: {
      say: [
        ["professor", "At a bus station, in the rain. You were teaching bitcoin to four people and a goat, and nobody was listening. I listened for an hour. Then I offered you a lift.", "neutral"],
        ["professor", "You were right, and nobody listened to you. I was wrong, and they queued for me. I have never understood it.", "sad"],
        ["STATIC", "A bus station, and rain. You remember the rain. You can't check the rest of the Professor's story."]
      ],
      go: "caught_ask"
    },
    chalk: {
      say: [
        ["kito", "Professor. Write every name on this blackboard, and beside each name write what you took. Write neatly.", "neutral"],
        ["professor", "I can't possibly remember every name.", "sad"],
        ["sunday", "We can.", "neutral"],
        ["*", "So the people say their names, one at a time, and the Professor writes. Adjoa says her sum twice. Graça corrects his spelling of \"linen\"."],
        ["njeri", "And write \"four hundred sats, for mangoes\" under \"paid\". It is the only bill that he has ever paid in this market.", "busy"],
        ["LEDGER", "Everybody can read that list, and nobody can rub out a line while the others watch. I know another record like that."]
      ],
      go: "sums"
    },
    sums: {
      say: [
        ["*", "The people in the queue take their fees back out of the cash box. In the Professor's van there is a bag of money, and Adjoa counts it twice."],
        ["adjoa", "The bag holds one ninth of the money that is written on the blackboard.", "neutral"],
        ["speciose", "Then we share one ninth, by the list. The Professor still owes the other eight ninths.", "neutral"],
        ["*", "Nobody cheers. A woman finds her own name on the blackboard, and she touches it."],
        ["*", "Mulenga unscrews the back of the green robot, and he looks inside for a long time."],
        ["mulenga", "A tape player, a rubber belt and four batteries. There is nothing else in this robot. I was right about this one.", "happy"],
        ["*", "Adjoa puts a plate of rice in front of the Professor."],
        ["adjoa", "Eat. Then you will wash the bowls. There are sixty-one bowls.", "neutral"]
      ],
      go: "night"
    },
    night: {
      cam: "wide",
      say: [
        ["*", "Somebody turns the music on. Graça dances with Vusi, and she corrects his steps."],
        ["HAGGLE", "Watch the sats. Adjoa pays Njeri for tomatoes. Njeri pays Spéciose for coffee. Spéciose pays Graça for sacks, and Graça pays Adjoa for her supper. The same sats have gone all the way round the market."],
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
      say: [["*", "Both of your signed sentences are written at the bottom of the blackboard. Mzee Kito has drawn one line through the first sentence. Beside it he has written: \"Corrected by the robot himself.\""]],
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
        ["*", "Ziada holds out her phone. The bread man looks at the phone for a long time. Then he takes a phone out of his own pocket."],
        ["*", "\"Pay me for one loaf,\" says the bread man. \"I owed you the other loaf.\""],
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
      say: [
        ["ziada", "One sat. You have paid for your own mending. So you are nobody's robot now, and you are not mine either. The loan of twenty-one thousand sats is still in my book.", "neutral"],
        ["HAGGLE", "Four months of work for one sat. That is a present, not a price."]
      ],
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
        ["*", "Across the market, women begin to sing. It is Thursday, and the choir is practising. Their tune goes up to the same place, and it does not stop."],
        ["ziada", "So that is how the tune goes on.", "happy"]
      ],
      go: "end_tune"
    },
    end_tune: {
      set: ["story.done"],
      say: [["*", "Ziada hums the rest of the tune with the choir, and you hum it with her."]],
      end: true
    },

    epilogue: {
      say: [
        ["*", "The stage has been swept. The police came on the first bus, and they took the Professor away. Adjoa says that he left nine bowls unwashed."],
        ["*", "The blackboard is still here, under a sheet of plastic. A few of the names have a small tick beside them."],
        ["*", "The green robot is at Mulenga's bench. It has a new rubber belt and a new tape. \"Who told you that?\" it says, in Adjoa's voice, and it waves."],
        ["STATIC", "At last, somebody has given that robot a second sentence."]
      ],
      end: true
    }
  }
});
