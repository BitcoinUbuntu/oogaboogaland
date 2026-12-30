// The ending. The Professor comes back under a new name. PoWBoT makes no speech: each time the Professor says a thing,
// the player asks the trader who knows better. A wrong choice makes the queue at the Professor's table longer.
SK.story.add("professor", {
  start: [
    { if: "story.done", go: "epilogue" },
    { if: "story.awake && count.onboard == 7 && fin.quiet", go: "accuse" },
    { if: "story.awake && count.onboard == 7", go: "arrive" },
    { go: "poster" }
  ],
  nodes: {
    poster: {
      say: [
        ["*", "The stage is empty. A poster of the Professor still hangs here. He wears a white suit, and he holds up a gold block."],
        ["you", "A year ago the Professor stood on this stage, and a robot with my face stood beside him."],
        ["STATIC", "You look for this stage in your memory. You find only rain on the lid of a box."]
      ],
      end: true
    },

    arrive: {
      cam: "wide",
      say: [
        ["*", "It is evening. Seven stalls have an orange sticker, and half the market has come to the stage."],
        ["*", "On the stage stands a green robot with a gold coin for a face. It is as tall as you are. It stands on a box, and it has no wheels."],
        ["STATIC", "So that is the robot with your face."],
        ["*", "Beside the green robot, a man in a yellow suit and a black beard waits for everybody to look at him."],
        ["UBUNTU", "Many of these people know that smile. Not one of them says a name."]
      ],
      ask: [
        { t: "[Go to the front of the crowd]", go: "speech" },
        { t: "[Not yet. Go round the market once more]", go: "end" }
      ]
    },

    speech: {
      cam: "two",
      say: [
        ["professor", "Good evening! I am Dr Goodwill. I have never been to this market before, and already I am sorry that I must leave it.", "happy"],
        ["professor", "I have heard what a wicked man did to you with Golden Block. I wept.", "sad"],
        ["professor", "Tonight I bring you Harvest Coin. It is built on bitcoin, the same bitcoin as your orange stickers. Plant one coin tonight. In thirty days, harvest two.", "happy"],
        ["*", "The green robot waves. \"Trust the harvest!\" it says, in a jolly voice."],
        ["HYPE", "Two coins for one! I like that. Why do I still like that?"],
        ["*", "A man in a yellow shirt sits at a table with a cash box. Three people are already queuing at the table. Everybody else turns round, and looks at you."],
        ["ziada", "No speeches. Each time he says a thing, ask the trader who knows better.", "wary"]
      ],
      go: "r1"
    },

    // ---- 1. Who he is: Graça ----
    r1: {
      say: [["professor", "Why do some of you stare at me? I am a stranger here. On my mother's life, we have never met.", "sad"]],
      go: "r1_ask"
    },
    r1_ask: {
      ask: [
        { t: "Graça. Have you ever measured this man?", go: "r1_yes" },
        { t: "Sunday. Is this your old friend, the Professor?", once: true, go: "r1_sunday" },
        { t: "Njeri. Did you ever sell mangoes to this man?", once: true, go: "r1_njeri" }
      ]
    },
    r1_sunday: {
      say: [
        ["sunday", "That is him! That is the same... he stood here... I held his microphone...", "angry"],
        ["professor", "This poor man is upset. Somebody bring the barber some water.", "sad"],
        ["LEDGER", "Nobody has told Dr Goodwill tonight that Sunday is a barber."],
        ["*", "The crowd does not notice. Four more people join the queue."]
      ],
      go: "r1_ask"
    },
    r1_njeri: {
      say: [
        ["njeri", "I never looked at the Professor's face. I looked at his hands, on my mangoes. Let this man buy a mango, and I will tell you.", "thinking"],
        ["*", "Two more people join the queue."]
      ],
      go: "r1_ask"
    },
    r1_yes: {
      say: [
        ["*", "Graça climbs onto the stage with her notebook. She looks at the yellow suit."],
        ["graca", "Good cloth, Doctor. Who made your suit?", "neutral"],
        ["*", "Before he answers, the Professor turns back the end of his sleeve and looks at the stitching."],
        ["graca", "Only one other customer has ever done that. He ordered a white linen suit from me, and his cheque was no good.", "proud"],
        ["*", "Graça lays her tape across the Professor's shoulders, and she opens her notebook at a page with white cloth sewn to it."],
        ["graca", "Your left shoulder is one finger lower than your right. I wrote that on this page a year ago. Now open your jacket, Doctor, and show us two inside pockets, each the size of a passport.", "neutral"],
        ["*", "The Professor holds his jacket shut."],
        ["graca", "Then pay me for the white suit. I have never made a better one.", "angry"]
      ],
      go: "r2"
    },

    // ---- 2. The money he pays out: Sunday, and Kito ----
    r2: {
      say: [
        ["professor", "Two men may have the same shoulders, madam. I forgive you. But you are right to doubt a stranger. So don't trust me! Try Harvest Coin with a little money. You, sir, in the yellow shirt. Show them what I paid you.", "happy"],
        ["*", "The man in the yellow shirt holds up a handful of banknotes. His smile is real."]
      ],
      go: "r2_ask"
    },
    r2_ask: {
      ask: [
        { t: "Sunday. The Professor paid you double once. Tell them what happened next.", go: "r2_yes" },
        { t: "Spéciose. Will you check Dr Goodwill's papers?", once: true, go: "r2_speciose" },
        { t: "Mulenga. Can you take this offer apart?", once: true, go: "r2_mulenga" }
      ]
    },
    r2_speciose: {
      say: [
        ["*", "The Professor hands Spéciose a certificate with a red ribbon. She reads every word, on both sides. That takes four minutes."],
        ["speciose", "The spelling is correct. I can say nothing more about a paper that he printed himself.", "neutral"],
        ["*", "Six more people have joined the queue."]
      ],
      go: "r2_ask"
    },
    r2_mulenga: {
      say: [
        ["mulenga", "A promise has no screws, so I can't open it. Bring me a machine.", "wary"],
        ["*", "Mulenga goes on looking at the green robot. Three more people join the queue."]
      ],
      go: "r2_ask"
    },
    r2_yes: {
      cam: "close",
      say: [
        ["*", "Sunday walks up through the crowd in his best shirt, carrying his broom."],
        ["sunday", "One question, Doctor. What do you pay me if I bring a friend?", "neutral"],
        ["professor", "Ten notes out of every hundred that he plants, my friend!", "happy"],
        ["sunday", "Did you all hear? He pays me to bring my friends, because my friends' money is the money that he pays out.", "sad"],
        ["sunday", "A year ago he paid me double. I put that money on the table in front of my eleven friends. It was real money. It was your money.", "angry"],
        ["sunday", "You, in the yellow shirt. Whose banknotes are you holding?", "neutral"],
        ["*", "The man in the yellow shirt looks at his banknotes. Then he looks at the queue in front of his table."],
        ["*", "At the back of the stage, Mzee Kito is writing on a blackboard."],
        ["kito", "One shilling, doubled every thirty days for a year, becomes four thousand and ninety-six shillings. Who will bring the other four thousand and ninety-five?", "neutral"],
        ["*", "Sunday begins to sweep the stage. He begins where the Professor is standing."]
      ],
      go: "r3"
    },

    // ---- 3. The robot that can't lie: Mulenga ----
    r3: {
      say: [
        ["professor", "Men! Men are jealous, and men make mistakes. So I have brought you something better than a man. My friend here wants no money, and it can't tell a lie.", "happy"],
        ["*", "\"Trust the harvest!\" says the green robot, and it waves."],
        ["UBUNTU", "Half of this crowd gave their savings to that wave. They need the robot to be clever."]
      ],
      go: "r3_ask"
    },
    r3_ask: {
      ask: [
        { t: "Mulenga. Tell them what is inside that robot.", go: "r3_yes" },
        { t: "[Go up and talk to the green robot yourself]", once: true, go: "r3_self" },
        { t: "Adjoa. What do you think of that robot?", once: true, go: "r3_adjoa" }
      ]
    },
    r3_self: {
      say: [
        ["you", "Good evening. My name is PoWBoT. What is your name?"],
        ["*", "\"Trust the harvest!\" says the green robot."],
        ["you", "What do you remember?"],
        ["*", "\"Trust the harvest!\" Somebody laughs. From the back of the crowd, it looks like two robots having a chat."],
        ["STATIC", "Nobody ever gave that robot a second sentence."]
      ],
      go: "r3_ask"
    },
    r3_adjoa: {
      say: [
        ["adjoa", "I watched that robot's hands for three Saturdays, and they held nothing. I can't tell you what is inside it. Ask the man who opens machines.", "wary"],
        ["*", "One more person joins the queue."]
      ],
      go: "r3_ask"
    },
    r3_yes: {
      say: [
        ["*", "Mulenga stands beside his own tape player and a big loudspeaker. He says something quietly, looking at his shoes."],
        ["you", "Say it louder, Mulenga."],
        ["mulenga", "I SAID, THAT ROBOT IS A TAPE PLAYER.", "proud"],
        ["mulenga", "Here is last year's cassette. I found it under this stage. Listen to what is under the words.", "neutral"],
        ["*", "\"Trust the block!\" says the big loudspeaker. The voice wobbles. Under the voice, faintly, women are singing."],
        ["*", "\"That is our Thursday choir,\" says a woman in the second row. \"The Professor bought six of our cassettes. We thought that he liked our singing.\""],
        ["*", "\"Trust the harvest!\" says the green robot. Its voice wobbles, and under its voice the same women are singing."],
        ["mulenga", "The same wobble, and the same choir. That is last year's robot, with green paint and one new word.", "happy"],
        ["*", "In the third row a man takes off his hat. \"Engineer,\" he says, \"a year ago I told you not to be jealous. I am sorry.\""]
      ],
      go: "r4"
    },

    // ---- 4. Built on bitcoin: Njeri ----
    r4: {
      say: [
        ["professor", "The robot is a toy, for the children! The coin is what matters, and Harvest Coin is built on bitcoin. You have bitcoin stickers on your own stalls. Will you call your own stickers a lie?", "happy"],
        ["LEDGER", "A man who truly holds bitcoin can pay a small bill with it in a few seconds."]
      ],
      go: "r4_ask"
    },
    r4_ask: {
      ask: [
        { t: "Njeri. Dr Goodwill says that he has bitcoin. Sell him four mangoes.", go: "r4_yes" },
        { t: "Mulenga. Explain why Harvest Coin is not bitcoin.", once: true, go: "r4_mulenga" },
        { t: "Vusi. Those are your loudspeakers. Switch them off.", once: true, go: "r4_vusi" }
      ]
    },
    r4_mulenga: {
      say: [
        ["mulenga", "Gladly. We begin with a node. A node is a computer that checks every page of bitcoin's record. Now, on the first page...", "happy"],
        ["*", "Every word that Mulenga says is true. During his second drawing, a man in the front row yawns, and he goes to join the queue."]
      ],
      go: "r4_ask"
    },
    r4_vusi: {
      say: [
        ["*", "Vusi is sitting beside his amplifier, in a clean shirt. He looks at his watch, and he shakes his head."],
        ["vusi", "Not yet, my friend. He has paid for one hour. He is on page seven of the salesman's book, by the way. \"Borrow a name that people already trust.\"", "neutral"]
      ],
      go: "r4_ask"
    },
    r4_yes: {
      say: [
        ["*", "Njeri puts four mangoes on the edge of the stage, and she holds up a bill on her phone."],
        ["njeri", "Four mangoes, four hundred sats. Your coin is built on bitcoin, Doctor, so you have bitcoin. Pay me.", "busy"],
        ["professor", "Madam, my bitcoin is kept abroad, for safety. There will be a small delay.", "neutral"],
        ["njeri", "I will wait.", "neutral"],
        ["*", "Njeri folds her arms. Nobody in this market has ever seen Njeri wait. The Professor presses a mango with his thumb."],
        ["professor", "This mango is a little soft. Shall we say three hundred?", "thinking"],
        ["njeri", "Look at his thumb on my mango! A year ago the Professor bought four mangoes from me, and he argued over the price of one. He could double your money, and he fought me over one mango!", "angry"],
        ["njeri", "I knew that day that he was a cheat. I told nobody, and I watched you carry your savings past my stall. I am telling you now.", "sad"]
      ],
      go: "r5"
    },

    // ---- 5. One safe pair of hands: Spéciose ----
    r5: {
      say: [
        ["*", "Half of the queue goes back into the crowd."],
        ["professor", "The lady is careful, and she is right! Bitcoin needs so much care. Secret words, keys, telephones. Lose one, and your money is gone. Leave your savings with me, and sleep at night. One safe pair of hands.", "happy"],
        ["HAGGLE", "It is a good offer to tired people. Everybody here got up at four this morning."]
      ],
      go: "r5_ask"
    },
    r5_ask: {
      ask: [
        { t: "Spéciose. Is one pair of hands safe?", go: "r5_yes" },
        { t: "Graça. Where do you keep what you must not lose?", once: true, go: "r5_graca" },
        { t: "I have safe hands! Leave your savings with ME!", as: "HYPE", once: true, go: "r5_hype" }
      ]
    },
    r5_graca: {
      say: [
        ["graca", "I keep a copy of every pattern at my sister's house. But those are patterns. For money, ask the woman with three padlocks.", "neutral"],
        ["*", "Graça points up the steps to the coffee stall. Spéciose and Consolate are coming down the steps, very slowly, with a box between them."]
      ],
      go: "r5_ask"
    },
    r5_hype: {
      say: [
        ["*", "Now two salesmen are asking for the people's savings. The Professor bows to you, as one salesman bows to another."],
        ["HYPE", "I heard it as I said it. I am sorry."]
      ],
      go: "r5_ask"
    },
    r5_yes: {
      cam: "two",
      say: [
        ["*", "Spéciose and Consolate carry the box with three padlocks onto the stage. Spéciose sits down on the box to get her breath back."],
        ["speciose", "You all know my story. The Professor asked for all the money in this box, and two of the three key-holders voted no.", "proud"],
        ["speciose", "I never told you about the third key-holder. I was the third. When Consolate came in, my padlock was already off the box.", "sad"],
        ["speciose", "I am the most careful woman on our hill. If mine had been the one safe pair of hands, forty-one families would have nothing today.", "sad"],
        ["*", "Consolate puts her hand on Spéciose's shoulder."],
        ["speciose", "So no, Doctor. Nobody holds all the keys. You will not, and I will not.", "neutral"]
      ],
      go: "r6"
    },

    // ---- 6. Who was hurt: Adjoa ----
    r6: {
      cam: "close",
      say: [
        ["*", "The Professor stops smiling. He sits down on the edge of the stage and lets his feet hang, like somebody's uncle."],
        ["professor", "Let us speak as grown people. A tailor has an unpaid bill, and a barber has hurt pride. That is business. People say that this market was robbed. Who was robbed? If anybody here lost money that mattered, let that person stand up.", "thinking"],
        ["*", "Nobody stands up. In the second row, Adjoa holds a blue tin in both arms."],
        ["LEDGER", "I count nineteen people who are looking at the ground."]
      ],
      ask: [
        { t: "[Say nothing, and wait]", as: "UBUNTU", go: "r6_wait" },
        { t: "Adjoa. Tell them what the Professor took from you.", go: "r6_told" },
        { t: "EVERYBODY here was robbed! You are too ashamed to say so!", as: "HYPE", go: "r6_hype" }
      ]
    },
    r6_hype: {
      say: [
        ["*", "Nineteen people look harder at the ground."],
        ["UBUNTU", "What you said is true. But it was theirs to say."]
      ],
      go: "r6_wait"
    },
    r6_told: {
      say: [
        ["*", "Every head turns towards Adjoa. She looks at you as if you had dropped one of her bowls."],
        ["adjoa", "I showed you this tin with my back to the benches.", "sad"],
        ["you", "Yes. I am sorry."],
        ["*", "Adjoa thinks about that, in front of everybody. Then she stands up anyway."]
      ],
      go: "r6_adjoa"
    },
    r6_wait: {
      say: [["*", "The silence goes on. The Professor smiles, and he takes a breath to speak. Then Adjoa stands up."]],
      go: "r6_adjoa"
    },
    r6_adjoa: {
      say: [
        ["*", "Adjoa puts the blue tin down on the stage, beside the Professor's shoes."],
        ["adjoa", "A year ago this tin held my granddaughter's school fees. I carried it up to this stage, and you took it out of my arms.", "sad"],
        ["adjoa", "I filled the tin with dry maize, so that it would still feel heavy. For a year I cooked for all of you, and I told nobody.", "sad"],
        ["adjoa", "I thought that I was the only fool in this market. Was I the only one?", "thinking"],
        ["*", "Baba Tunde stands up. Ten more of Sunday's friends stand with him. A woman with a baby stands. The man with the hat stands."],
        ["*", "At the back, holding his bicycle, the bread man stands. He looks at you across all those heads."],
        ["LEDGER", "Forty people are standing. I counted nineteen. I was wrong."]
      ],
      go: "r7"
    },

    // ---- 7. The loudest voice: Vusi ----
    r7: {
      say: [
        ["*", "The Professor jumps up, and he turns his microphone as loud as it will go."],
        ["professor", "ENVY! This is ENVY! These people lost, so now YOU must not win! Come to the table, my friends!", "angry"],
        ["*", "Adjoa is still speaking. Nobody can hear her."]
      ],
      go: "r7_ask"
    },
    r7_ask: {
      ask: [
        { t: "Vusi! Whose loudspeakers are those?", go: "r7_yes" },
        { t: "Sunday! Shout louder than the Professor!", once: true, go: "r7_sunday" },
        { t: "Mulenga! Can you find the fuse?", once: true, go: "r7_mulenga" }
      ]
    },
    r7_sunday: {
      say: [
        ["*", "Sunday has the loudest voice in the market. He shouts against two loudspeakers for nine seconds. Then he has no breath left."],
        ["sunday", "Somebody... find the man... with the switch.", "angry"]
      ],
      go: "r7_ask"
    },
    r7_mulenga: {
      say: [["mulenga", "I could find that fuse in the dark. But the amplifier is not mine. Ask the man who owns it.", "thinking"]],
      go: "r7_ask"
    },
    r7_yes: {
      set: ["fin.quiet"],
      say: [
        ["vusi", "They are mine.", "neutral"],
        ["*", "Vusi puts one finger on the switch of his amplifier. Click. The Professor shouts a few more words. Without the loudspeakers, he has quite a small voice."],
        ["vusi", "Last year the Professor hired my speakers for three weeks, and he never paid. This year the hire is by the hour, cash first. Your hour is finished, Professor.", "proud"],
        ["vusi", "I knew his voice when he telephoned. A year ago I would have counted the cash and kept quiet. This time I told somebody.", "neutral"],
        ["chiso", "He told me! I told every stall with a sticker.", "happy"]
      ],
      go: "accuse"
    },

    // ---- The same face ----
    accuse: {
      cam: "two",
      say: [
        ["*", "The Professor comes down the steps of the stage, so that people can still hear him."],
        ["professor", "Very well. I am the Professor. Then you remember my robot. It had a gold coin for a face, and it was white. Which of these two robots is white?", "neutral"],
        ["*", "Every head turns towards you."],
        ["FUD", "The gate is open. Go now."],
        ["professor", "For weeks this white robot has gone from stall to stall, talking about money. How many wrong things has it told you?", "thinking"]
      ],
      ask: [
        { t: "I have said wrong things. Each time, I went back to the stall and corrected myself.", if: "cleared.bb.free || cleared.bb.anon || cleared.bb.late || cleared.bb.refund || cleared.bb.offline || cleared.bb.up || cleared.bb.allin || cleared.bb.zero || cleared.bb.trustme || cleared.bb.double || cleared.bb.bank || cleared.bb.legal || cleared.bb.crime || cleared.bb.company || cleared.bb.waste || cleared.bb.screenshot || cleared.bb.lost || cleared.bb.ban", go: "acc_cleared" },
        { t: "I have said wrong things, and I have not yet corrected all of them.", if: "bad.bb.free || bad.bb.anon || bad.bb.late || bad.bb.refund || bad.bb.offline || bad.bb.up || bad.bb.allin || bad.bb.zero || bad.bb.trustme || bad.bb.double || bad.bb.bank || bad.bb.legal || bad.bb.crime || bad.bb.company || bad.bb.waste || bad.bb.screenshot || bad.bb.lost || bad.bb.ban", go: "acc_open" },
        { t: "Ask the traders how many wrong things I have told them.", go: "acc_ask" }
      ]
    },
    acc_cleared: {
      say: [
        ["njeri", "He did! He comes all the way across the market to say, \"I was wrong.\" I can hear his wheels coming.", "laugh"],
        ["mulenga", "I do not trust a machine that never reports a fault. PoWBoT reports his faults.", "neutral"],
        ["graca", "Did you ever come back to this market to correct one word, Doctor?", "wary"]
      ],
      go: "which"
    },
    acc_open: {
      say: [
        ["*", "Nobody speaks. You do not fill the silence."],
        ["adjoa", "Then you will correct them tomorrow morning, before I open.", "neutral"],
        ["you", "Yes."],
        ["adjoa", "Good. Nobody ever corrected the Professor's robot. That was half of our trouble.", "neutral"]
      ],
      go: "which"
    },
    acc_ask: {
      say: [
        ["sunday", "PoWBoT says \"I don't know\"! Ask him what bitcoin will be worth next week. He will tell you that he doesn't know!", "happy"],
        ["speciose", "Ask your own robot what it does not know, Doctor.", "neutral"],
        ["*", "\"Trust the harvest!\" says the green robot."]
      ],
      go: "which"
    },

    which: {
      say: [
        ["professor", "Fine words. But you all saw a white robot with that face beside me. Can one of you swear that it was not this robot?", "neutral"],
        ["*", "It is a fair question. The bread man looks from the coin on your face to the coin on the green robot's face."]
      ],
      go: "which_ask"
    },
    which_ask: {
      ask: [
        { t: "Nobody can swear to a face, and paint is cheap. Ask both robots to sign a sentence.", need: "signature", go: "which_sign" },
        { t: "The Professor is right about my face. Ziada, how can they check?", go: "which_sign" },
        { t: "I am the real robot! Trust me!", as: "HYPE", once: true, go: "which_hype" }
      ]
    },
    which_hype: {
      say: [
        ["*", "\"Trust the harvest!\" says the green robot at the same moment, in the same jolly voice."],
        ["HYPE", "Oh. I did not like that at all."]
      ],
      go: "which_ask"
    },
    which_sign: {
      say: [
        ["ziada", "A long number is stamped under PoWBoT's left arm. His builders printed that number in their list of robots, with a date, long before any of us heard of Golden Block. Look it up on your own phones.", "proud"],
        ["ziada", "Inside him is a second number, a secret one. Give him a sentence, and he does a sum with the sentence and the secret number. The answer is his signature. Anybody can check it against the number under his arm, and no other robot can make it.", "neutral"],
        ["kito", "Then give both robots a new sentence. Even a tape can repeat an old one.", "thinking"],
        ["*", "The bread man wheels his bicycle to the front. \"Write this,\" he says. \"The bread man owes Ziada one loaf.\""]
      ],
      go: "sign"
    },
    sign: {
      say: [
        ["*", "Mzee Kito writes the sentence on the blackboard. You look inside yourself for the secret number. It is there. It has always been there."],
        ["LOCK", "The secret number stays inside you. Only the signature goes out."]
      ],
      phone: { kind: "sign", text: "The bread man owes Ziada one loaf.", done: "signed" }
    },
    signed: {
      say: [
        ["*", "You hold up your phone. People copy your signature onto their own phones, and they check it against the number under your arm."],
        ["vusi", "The signature fits.", "neutral"],
        ["chiso", "I changed \"one loaf\" to \"two loaves\", and it stopped fitting!", "happy"],
        ["*", "Everybody turns to the green robot. \"Trust the har...\" Its voice slows down and stops, with its arm half-way through a wave."],
        ["*", "Mulenga unscrews the back of the green robot. Graça puts her tape round its chest."]
      ],
      go: "signed_after"
    },
    signed_after: {
      cam: "close",
      say: [
        ["ziada", "Be careful. The signature proves which robot he is. It does not prove where he stood a year ago.", "thinking"],
        ["you", "Then I ask the people who were there. Was I the robot on this stage?"],
        ["njeri", "Two men carried the green robot up here tonight, like a wardrobe. The same two men carried the Professor's robot past my stall every Saturday.", "neutral"],
        ["vusi", "The green robot's cable is last year's cable. I know the bent pin.", "neutral"],
        ["graca", "The green robot's chest is one hundred and two centimetres, as the Professor's card said. Yours is one hundred and four.", "neutral"],
        ["mulenga", "I say nothing for certain about a machine that I have not opened. I have now opened the green robot. It has last year's dust in it.", "proud"],
        ["*", "Sunday rubs the green robot's forehead with his cloth. The green paint comes off. Under the paint, the robot is white."],
        ["sunday", "Cheap paint, and only one face. Your face has changed six times tonight, PoWBoT, and I still don't like any of your faces.", "laugh"],
        ["adjoa", "A year ago the Professor's robot waved while he took my tin. Tonight I put my tin on this stage, and the green robot gave it the same wave.", "neutral"],
        ["speciose", "I saw the Professor's robot leave in his van, on its back, with its arm still waving. That makes seven witnesses, and no two of us are cousins.", "proud"]
      ],
      ask: [
        { t: "Then it was not me.", go: "wasnt" },
        { t: "[Go and stand beside the green robot]", go: "stood" }
      ]
    },
    wasnt: {
      say: [
        ["*", "Sunday turns his cloth to the clean side, and he polishes the top of your head in small circles, in front of everybody."],
        ["sunday", "It was not you. Stand up straight.", "neutral"],
        ["STATIC", "You still remember nothing before the rain. But now you know one thing that you did not do."]
      ],
      go: "caught"
    },
    stood: {
      say: [
        ["*", "You roll across the stage and stand beside the green robot. People look from your face to its face, and back. Then you take the green robot's arm, and you put it down gently."],
        ["mulenga", "I shall take that robot to my bench. There is a good tape player in it, and nobody has ever asked it for a song.", "neutral"],
        ["STATIC", "You still remember nothing before the rain. But now you know one thing that you did not do."]
      ],
      go: "caught"
    },

    // ---- What happens to the Professor ----
    caught: {
      cam: "wide",
      say: [
        ["*", "The Professor has not waited for the answer. He is at the door of his van. A coffee lorry is parked across the front of the van, and Bosco, the driver, sits on its bonnet peeling an onion."],
        ["*", "\"My lorry will not start,\" says Bosco. He has not tried the key."],
        ["speciose", "Nobody is to touch the Professor. I have telephoned the police, and they are coming on the first bus. We have waited a year. We can wait for a bus.", "angry"]
      ],
      ask: [
        { t: "Why did you come back to this market?", go: "why_here" },
        { t: "[Point to Mzee Kito, who is holding out a piece of chalk]", go: "chalk" }
      ]
    },
    why_here: {
      say: [
        ["professor", "Because this market had paid me once already. People who have been robbed don't talk about it. Each one thinks that he was the only fool, and each one wants to win his money back.", "neutral"],
        ["adjoa", "We have begun to talk now.", "neutral"]
      ],
      go: "chalk"
    },
    chalk: {
      say: [
        ["kito", "Professor. Write every name on this blackboard, and beside each name write what you took. Write neatly.", "neutral"],
        ["professor", "I can't possibly remember every name.", "sad"],
        ["sunday", "We can.", "neutral"],
        ["*", "So the people tell him their names, one at a time, and the Professor writes. Adjoa says her sum twice. Graça corrects his spelling of \"linen\"."],
        ["LEDGER", "Everybody can read that list, and nobody can rub out a line while the others watch. I know another record like that."]
      ],
      go: "note"
    },
    note: {
      cam: "close",
      say: [
        ["*", "Chisomo comes to the front, holding a banknote folded eight times. You go and stand beside him. You are quite wide."],
        ["chiso", "This banknote is yours, Professor. You gave it to me for carrying your bag to the van. I was eleven. You said, \"This is our secret.\"", "sad"],
        ["chiso", "I don't want a secret with you.", "neutral"],
        ["*", "The Professor has nothing to say. Adjoa takes the lid off the blue tin, and Chisomo drops the banknote in, on top of the maize."]
      ],
      go: "sums"
    },
    sums: {
      say: [
        ["*", "The people in the queue take their money back out of the cash box. In the Professor's van there is a bag of money, and Adjoa counts it twice."],
        ["adjoa", "The bag holds one ninth of the money that is written on the blackboard.", "neutral"],
        ["speciose", "Then we share one ninth, by the list. The Professor still owes the other eight ninths.", "neutral"],
        ["*", "Nobody cheers. A woman finds her own name on the blackboard, and she touches it."],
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
      ask: [
        { t: "[Go home past Sunday's price board]", if: "sunday.chalk", go: "board" },
        { t: "[Go home to Ziada's bench]", go: "bench" }
      ]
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
        ["ziada", "PoWBoT, I have found where your loose screw goes. It goes in my chair. My chair has rattled for four months. Give me the screw.", "laugh"],
        ["-", "screw"],
        ["LOCK", "A chair! I have worried about that screw every day."],
        ["ziada", "And I never charged you for the mending. Here is my bill.", "neutral"]
      ],
      phone: { kind: "invoice", to: "Ziada, the Mender", for: "1 robot, mended", sats: 1, ok: true, paid: "bench_paid", refused: "bench_refused" }
    },
    bench_refused: {
      say: [["ziada", "You refuse a bill for one sat? Then you owe me one sat, and I shall write it in my book.", "laugh"]],
      go: "lantern"
    },
    bench_paid: {
      say: [
        ["ziada", "One sat. You have paid for your own mending, so nobody can call you my robot. The loan of twenty-one thousand sats is still in my book.", "neutral"],
        ["HAGGLE", "Four months of work for one sat. That is a present, not a price."]
      ],
      go: "lantern"
    },
    lantern: {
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
        ["*", "Ziada sits down in her chair. The chair does not rattle. She begins to hum."],
        ["*", "The tune goes up, and it stops at the same place."],
        ["*", "You hum the next part. You have never heard the next part, so you make it up."],
        ["ziada", "No. It does not go like that.", "laugh"],
        ["*", "Ziada hums the tune again, slowly. This time she does not stop."]
      ],
      go: "last"
    },
    last: {
      set: ["story.done"],
      say: [["*", "You hum the tune with her."]],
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
