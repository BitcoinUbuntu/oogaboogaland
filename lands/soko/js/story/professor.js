// The finale. The Professor comes back under another name, and each thing he claims is answered by the trader who knows
// better. The player chooses whom to turn to; a wrong turn costs a beat and lets his queue grow, and nothing is ever lost.
SK.story.add("professor", {
  start: [
    { if: "story.done", go: "epilogue" },
    { if: "count.onboard == 7 && fin.quiet", go: "accuse" },
    { if: "count.onboard == 7", go: "arrive" },
    { go: "poster" }
  ],
  nodes: {
    poster: {
      say: [
        ["*", "An empty stage. A poster has been scraped off the back wall by someone who ran out of patience at the smile. THE PROFESSOR, it says. ONE NIGHT O"],
        ["STATIC", "Beside the smile there's a round gold shape, mostly gone. It could be a sun."]
      ],
      end: true
    },

    arrive: {
      cam: "wide",
      say: [
        ["*", "Seven lanterns, and the sky going orange behind them. It has been a long day. Some of it took weeks. At the top of the market a loudspeaker clears its throat."],
        ["*", "There's a van behind the stage. Two hired men lift something out, your height, under a green cloth. They carry it. It has no wheels."],
        ["*", "Then a man walks out in a corn-coloured suit, with a new beard, and waits, and lets everybody look."],
        ["LOCK", "That's him. That is HIM. I've never seen him before in my life."]
      ],
      ask: [
        { t: "[Go to the front.]", go: "speech" },
        { t: "[Not yet. One more walk round the market.]", go: "end" }
      ]
    },
    speech: {
      cam: "two",
      say: [
        ["professor", "Good evening. Good evening! Dr. Goodwill. I have never set foot in this market, and already I'm sorry to leave it.", "happy"],
        ["professor", "I've heard what was done here. A wicked man, and a toy. I heard it, and I wept, and then I sat down and I did some mathematics.", "sad"],
        ["professor", "Forget Golden Block. That was the old crypto. Tonight I bring you Harvest Coin, the next bitcoin, only kinder. And I've brought a friend, who cannot lie."],
        ["*", "The cloth comes off. White shell, hastily green. Gold coin for a face. It waves. 'Trust the harvest!' it says, in a very jolly voice."],
        ["STATIC", "Oh. There you are."],
        ["HYPE", "He's GOOD. Listen to him! I'd buy it. I'd buy it and I'd tell my friends."],
        ["FUD", "It's over. He's back, they'll all go to him, they always do. Take the lanterns down. Hide."],
        ["UBUNTU", "You two have never agreed on anything, and you've never been right. Look at the people."],
        ["*", "There's a table, a bowl for cash and a clipboard. A man in a yellow shirt is already standing at it. Behind him, someone starts a queue. The rest of the market turns round and looks at you."]
      ],
      go: "ziada_says"
    },
    ziada_says: {
      say: [
        ["ziada", "Don't get up there and make a speech. He's better at it, and he's got the microphone.", "wary"],
        ["ziada", "But he only knows how to talk to a crowd. You know these people one at a time. When he says a thing, look for whoever knows better.", "thinking"]
      ],
      go: "r1"
    },

    // ---- One: "I have never been here" -----------------------------------------------------------------------------
    r1: {
      say: [["professor", "A stranger comes to you with clean hands and an honest face. On my mother's life, we have never met.", "sad"]],
      ask: [
        { t: "Graça. Have you met?", go: "r1_yes" },
        { t: "Sunday. Is that him?", once: true, go: "r1_sunday" },
        { t: "Njeri. You saw him, didn't you?", once: true, go: "r1_njeri" }
      ]
    },
    r1_sunday: {
      say: [
        ["*", "Sunday opens his mouth and a year comes out all at once. Nobody catches a word of it, least of all Sunday."],
        ["professor", "Grief! I hear it. Let it out, barber.", "sad"],
        ["LEDGER", "Nobody told him Sunday was a barber."],
        ["*", "You heard that. The queue didn't. It is four people longer."]
      ],
      go: "r1"
    },
    r1_njeri: {
      say: [
        ["njeri", "His face? I was looking at his hands. Give me his hands and something to sell him.", "thinking"],
        ["*", "She'd need him nearer than that. Two more people join the queue."]
      ],
      go: "r1"
    },
    r1_yes: {
      say: [
        ["*", "Graça comes up the side steps with a notebook under her arm. She's looking at his jacket the way you would look at a dent in a new car."],
        ["graca", "Good evening, Doctor. Nice cloth. Who stitched it?", "neutral"],
        ["*", "And he turns back his cuff to see."],
        ["graca", "Two customers in thirty years have done that. One of them owes me for a suit.", "proud"],
        ["*", "She lays her tape across his shoulders before he can step away, and reads it out to the back row. The left sits a finger lower than the right. She holds up last year's page, with the same figures on it and a scrap of white linen."],
        ["graca", "I built that shoulder up for you with canvas. This tailor hasn't bothered. Open the jacket. Show them the two pockets for the two passports."],
        ["*", "He does not open the jacket."],
        ["graca", "No. Well, I'd like the white one back. It's the best thing I ever made and I have never been paid for it.", "angry"]
      ],
      go: "r2"
    },

    // ---- Two: "guaranteed" -----------------------------------------------------------------------------------------
    r2: {
      say: [
        ["professor", "Very well! I may have passed through. A man can be ashamed of an old name.", "sad"],
        ["professor", "So don't trust me. Try small! Thirty days, and it comes back doubled. Guaranteed. Yellow shirt, sir, you came with me from the last town. Hold up what I paid you."],
        ["*", "The man in the yellow shirt fans out a fistful of real banknotes. He's beaming. He isn't acting."],
        ["HYPE", "That's MONEY. You can SEE it. What have we got? A notebook!"]
      ],
      go: "r2_ask"
    },
    r2_ask: {
      say: [["*", "The notes go round the front row from hand to hand. They are perfectly good notes."]],
      ask: [
        { t: "Sunday. You know what that money is.", go: "r2_yes" },
        { t: "Spéciose. Would you check his papers?", once: true, go: "r2_speciose" },
        { t: "Mulenga. Take that promise apart.", once: true, go: "r2_mulenga" }
      ]
    },
    r2_speciose: {
      say: [
        ["*", "The Professor hands her a certificate with a ribbon. She reads all of it, both sides, moving her lips. It takes four minutes."],
        ["speciose", "The spelling is very good.", "neutral"],
        ["*", "Six people joined the queue while she was on the second side. A ribbon does that."]
      ],
      go: "r2_ask"
    },
    r2_mulenga: {
      say: [
        ["mulenga", "It's a promise. There's nothing in it to unscrew. Give me something with a lid.", "wary"],
        ["*", "He hasn't taken his eyes off the green robot. Three more in the queue."]
      ],
      go: "r2_ask"
    },
    r2_yes: {
      cam: "close",
      say: [
        ["*", "Sunday walks up the middle. He has ironed his shirt, and he's brought his broom."],
        ["sunday", "One question, Doctor. What do I get for bringing a friend?", "neutral"],
        ["professor", "Ah! For every friend, my friend, ten in the hundred!", "happy"],
        ["sunday", "Thank you.", "sad"],
        ["*", "He turns round. He has never needed the microphone."],
        ["sunday", "You know me. I stood there last year in this shirt and told you he was my good friend. He'd paid me double, cash. I'd counted it on my own shelf. It was real money! It was somebody else's real money.", "angry"],
        ["sunday", "Yellow shirt. How long have you been in?"],
        ["*", "'Thirty-one days,' says the man in the yellow shirt."],
        ["sunday", "Then you're me. I'm sorry. Whose notes are those?", "sad"],
        ["*", "The yellow shirt looks at the notes. Then he looks behind him, at the queue. There's a blackboard at the back of the stage, and Kito has got to it with his chalk."],
        ["kito", "One, doubled every thirty days for a year, is four thousand and ninety-six. For each of you. Who here is bringing the other four thousand and ninety-five?", "neutral"],
        ["*", "Sunday begins to sweep the stage. He starts with the bit the Professor is standing on."]
      ],
      go: "r3"
    },

    // ---- Three: "a machine cannot lie" -----------------------------------------------------------------------------
    r3: {
      say: [
        ["professor", "Men! Men make mistakes. That's why I brought you something better than a man. No greed, no cousin in the business.", "happy"],
        ["*", "He lays a hand on the green shoulder. 'Trust the harvest!' It waves. It has very kind eyes. Someone painted them carefully."]
      ],
      go: "r3_ask"
    },
    r3_ask: {
      say: [["UBUNTU", "They want it to be clever. If you've been beaten, you'd like it to have been by something clever."]],
      ask: [
        { t: "[Go up and talk to it yourself.]", once: true, go: "r3_self" },
        { t: "Mulenga. You had a finding.", go: "r3_mulenga" },
        { t: "Adjoa. What do you make of it?", once: true, go: "r3_adjoa" }
      ]
    },
    r3_self: {
      say: [
        ["you", "Hello. What is your name?"],
        ["*", "'Trust the harvest!'"],
        ["you", "What do you remember?"],
        ["*", "'Trust the harvest!' Somebody laughs, and then a lot of people do. From where they're standing it's two tins having a chat."],
        ["STATIC", "Nobody ever gave it a second sentence."]
      ],
      go: "r3_ask"
    },
    r3_adjoa: {
      say: [
        ["adjoa", "It's never once looked at the food.", "wary"],
        ["*", "Which is damning, if you know Adjoa. The queue doesn't, tonight. It shuffles forward."]
      ],
      go: "r3_ask"
    },
    r3_mulenga: {
      say: [
        ["*", "Mulenga says something from beside the big speaker. He says it to his own shoes."],
        ["UBUNTU", "He tried this once before, at that volume. Give him what he was waiting for."]
      ],
      ask: [
        { t: "Pardon?", go: "r3_yes" },
        { t: "PARDON?", go: "r3_yes" }
      ]
    },
    r3_yes: {
      say: [
        ["mulenga", "I SAID, IT'S A TAPE RECORDER.", "proud"],
        ["*", "A radio on the far side of the market switches itself off out of respect."],
        ["mulenga", "I have last year's cassette. It was under this stage, in the mud. Listen to the words. Then listen behind them."],
        ["*", "He presses play. 'Trust the block!' A wobble, a slipping belt. And in the gap, faint, a church choir."],
        ["*", "'Trust the harvest!' says the green robot. The wobble. The gap. The choir, in the same verse."],
        ["mulenga", "He has made a copy and recorded over one word. Four batteries, one belt. The arm is a windscreen wiper. The altos, I still say, are excellent.", "happy"],
        ["*", "In the third row a man takes his hat off. 'Engineer,' he says. 'I told you not to be jealous.'"],
        ["mulenga", "You did.", "neutral"]
      ],
      go: "r4"
    },

    // ---- Four: "it runs on bitcoin" --------------------------------------------------------------------------------
    r4: {
      say: [
        ["professor", "A mascot! For the children! Did I say it was alive? The coin is what matters, and Harvest Coin is built on bitcoin. The same bitcoin you've all hung your pretty lamps for.", "happy"],
        ["LEDGER", "He has said our word. I feel as if someone's worn my coat."],
        ["LOCK", "If it's true he can show it. It'd take him five seconds."]
      ],
      go: "r4_ask"
    },
    r4_ask: {
      say: [["*", "He has moved to the very front of the stage, near enough to shake hands. He's shaking them."]],
      ask: [
        { t: "Mulenga. Explain why it isn't.", once: true, go: "r4_mulenga" },
        { t: "Vusi. Is it time?", once: true, go: "r4_vusi" },
        { t: "Njeri. Here are his hands. Sell him something.", go: "r4_yes" }
      ]
    },
    r4_mulenga: {
      say: [
        ["mulenga", "Gladly. A node has checked every block since January 2009. The first thing to understand about a block..."],
        ["*", "All of it is true. Around the second diagram, a man at the front yawns, apologises, and joins the queue for the exercise."]
      ],
      go: "r4_ask"
    },
    r4_vusi: {
      say: [
        ["*", "Vusi is at the sound desk, in a clean shirt. He looks at his watch, shakes his head, and holds up some fingers."],
        ["vusi", "Page seven, by the way. 'Borrow a name they trust.' Carry on.", "neutral"]
      ],
      go: "r4_ask"
    },
    r4_yes: {
      say: [
        ["*", "She's left the stall. There are people queueing at it anyway, in case. She puts a mango on the edge of the stage, and holds up her phone with a square on it."],
        ["njeri", "One mango. For you, Doctor, tonight only: one sat. You've got bitcoin, so pay me one sat.", "busy"],
        ["*", "Her phone rings like a spoon on a glass. 'Sorry,' says Chisomo. 'I wanted to see if it worked.' She makes another. That's Bosco. Another. That is a man who only came for a lemon."],
        ["professor", "Madam, my funds are held offshore. There is a small delay, for your security."],
        ["njeri", "I'll wait.", "neutral"],
        ["*", "She folds her arms. No one here has ever seen Njeri wait. It is terrible to watch. The Professor picks up the mango. He gives it a squeeze."],
        ["professor", "It's a little soft. Would you take half?", "thinking"],
        ["LEDGER", "Half of ONE SAT?"],
        ["njeri", "THERE! You see his thumb? That's what he did last year! A man who doubles money, squeezing my mangoes to get a coin off! I knew there was nothing in the box. I knew, and I laughed, and I let you all walk past me.", "angry"],
        ["njeri", "I've been telling you one by one, with your change. Now I'm shouting it.", "sad"]
      ],
      go: "r5"
    },

    // ---- Five: "one safe pair of hands" ----------------------------------------------------------------------------
    r5: {
      say: [
        ["*", "The queue has lost its back half. The front half has already paid, which makes it harder to leave."],
        ["professor", "But she's right to be careful! Look how careful you must be now. Codes, telephones, twelve little words. Lose them and you're ruined.", "sad"],
        ["professor", "Who has time? Leave it all with me. One safe pair of hands."]
      ],
      go: "r5_ask"
    },
    r5_ask: {
      say: [["HAGGLE", "It's a good offer to a tired person. Everybody here has been up since four."]],
      ask: [
        { t: "Spéciose. How many hands is safe?", go: "r5_yes" },
        { t: "Graça. You keep things in two houses.", once: true, go: "r5_graca" },
        { t: "I have safe hands! Leave it with ME!", as: "HYPE", once: true, go: "r5_hype" }
      ]
    },
    r5_graca: {
      say: [
        ["graca", "Two, yes. My son has the other. But I'm only a drawer, dear. Ask the lady with the furniture.", "neutral"],
        ["*", "She points with her umbrella. Three people are coming down from the terrace, very slowly, carrying something green."]
      ],
      go: "r5_ask"
    },
    r5_hype: {
      say: [
        ["*", "There are now two shiny salesmen asking for the savings. The Professor bows to you, as one would to a colleague."],
        ["UBUNTU", "Look at their faces. For a second there, we were him."],
        ["HYPE", "I heard it as it came out."]
      ],
      go: "r5_ask"
    },
    r5_yes: {
      cam: "two",
      say: [
        ["*", "The iron box goes down on the stage, and the boards complain. Three padlocks. Spéciose sits on it. She has a lot of breath to get back."],
        ["speciose", "You all know this story. He asked for our box, for one night, and two of the three keyholders said no. I tell it at weddings.", "proud"],
        ["speciose", "I was the third.", "sad"],
        ["speciose", "I had my padlock off. I'm the most careful woman on that hill. He was so polite, and we needed a roof. If I'd been the one safe pair of hands, there would be no co-op."],
        ["*", "Consolate is beside her, holding a kettle, for reasons of her own. She puts her free hand on Spéciose's shoulder and leaves it there."],
        ["speciose", "So, no, Doctor. Whoever holds all the keys has the money. We'll go on being slow, and there will go on being three of us.", "neutral"],
        ["LOCK", "I would like to be buried in that box."]
      ],
      go: "r6"
    },

    // ---- Six: "who was hurt?" --------------------------------------------------------------------------------------
    r6: {
      cam: "close",
      say: [
        ["*", "He puts the smile away. He comes and sits on the edge of the stage with his feet hanging, like someone's uncle."],
        ["professor", "Let's be adults. A tailor with a bill. A barber with his pride. Some fruit. That's business.", "neutral"],
        ["professor", "They tell you people were ruined. Were they? Who? I'm asking kindly. If anyone here lost something that mattered, let them say it."],
        ["*", "Nobody says it."],
        ["LEDGER", "I count nineteen people looking at the ground."],
        ["STATIC", "Second bench. A blue tin, held in both arms."]
      ],
      ask: [
        { t: "Adjoa. Tell them what he took.", if: "clue.adjoa", go: "r6_told" },
        { t: "EVERYBODY did! They're all too ashamed to say so!", as: "HYPE", once: true, go: "r6_hype" },
        { t: "[Say nothing. Leave the quiet open.]", go: "r6_wait" }
      ]
    },
    r6_hype: {
      say: [
        ["*", "Nineteen people look harder at the ground."],
        ["UBUNTU", "It's true, and it was theirs to say. You've made it heavier to pick up."]
      ],
      go: "r6_wait"
    },
    r6_told: {
      say: [
        ["*", "Every head turns. Adjoa looks at you as if you'd dropped a plate."],
        ["adjoa", "I told that to you.", "sad"],
        ["you", "Yes. I'm sorry."],
        ["*", "She gives it some thought, in front of everybody. Then she gets up anyway."]
      ],
      go: "r6_adjoa"
    },
    r6_wait: {
      say: [
        ["*", "It goes on. A baby complains and is hushed. The Professor smiles and draws breath to fill the gap, because he always has."],
        ["*", "A bench scrapes."]
      ],
      go: "r6_adjoa"
    },
    r6_adjoa: {
      say: [
        ["adjoa", "I keep a chop bar. I count everything twice. You can ask anyone.", "neutral"],
        ["*", "She puts the blue tin on the stage beside his good shoes."],
        ["adjoa", "This was Esi's school fees. You had it on the Saturday. Then I filled the tin with maize, so it would weigh right when my daughter moved it to dust. A year. I cooked for all of you every day of it, and I never said.", "sad"],
        ["adjoa", "I thought I was the only fool. Was I the only one?"],
        ["*", "Baba Tunde stands up. Then ten men near him. A woman with a baby. The man from the third row, hat in hand."],
        ["*", "And at the back, holding on to his bicycle, the bread man. He looks at you for a while across all those heads."],
        ["LEDGER", "Thirty-one. I was wrong about nineteen."]
      ],
      go: "r7"
    },

    // ---- Seven: the volume -----------------------------------------------------------------------------------------
    r7: {
      say: [
        ["*", "The Professor stands up and turns the microphone all the way round to loud."],
        ["professor", "ENVY! This is ENVY! You had your chance and you were WEAK, and now you'd rob your NEIGHBOURS of theirs!", "angry"],
        ["*", "Adjoa's mouth is still moving. You can't hear her at all."]
      ],
      go: "r7_ask"
    },
    r7_ask: {
      say: [["STATIC", "Two speakers. They reach as far as the vegetables."]],
      ask: [
        { t: "Sunday! Shout him down!", once: true, go: "r7_sunday" },
        { t: "Mulenga! Can you find the fuse?", once: true, go: "r7_mulenga" },
        { t: "Vusi! NOW is it time?", go: "r7_yes" }
      ]
    },
    r7_sunday: {
      say: [
        ["*", "It's the greatest voice in seven countries against two speakers and an amplifier. It's magnificent. It lasts nine seconds."],
        ["sunday", "Somebody... get the man... with the switch.", "angry"]
      ],
      go: "r7_ask"
    },
    r7_mulenga: {
      say: [["mulenga", "I could find it in the dark. But that isn't my desk. Look at the man whose desk it is.", "thinking"]],
      go: "r7_ask"
    },
    r7_yes: {
      set: ["fin.quiet"],
      say: [
        ["*", "Vusi looks at his watch one last time. He puts one finger on the switch, like a man ringing a doorbell."],
        ["*", "Click."],
        ["*", "The Professor goes on for a few more words. It turns out he has quite a small voice."],
        ["vusi", "Hire's by the hour this time. Cash, up front, and I counted it. Your hour's up, Prof.", "proud"],
        ["*", "'You KNEW it was him?' says half the market."],
        ["vusi", "I knew him on the phone. He did the pause. So I did what I should've done last year. I told somebody."],
        ["chiso", "He told me. So then everybody knew.", "happy"],
        ["LEDGER", "That explains the tape, the notebook and the ironed shirt."],
        ["vusi", "Page four, everybody! He asks, he waits, you nod. I used to teach it. Next time a man leaves you a nice big gap like that, put a question in it.", "neutral"]
      ],
      go: "accuse"
    },

    // ---- Which robot ------------------------------------------------------------------------------------------------
    accuse: {
      cam: "two",
      say: [
        ["*", "No microphone. He has to come down the steps to be heard, and people have to lean in. It suits him better than you'd like."],
        ["professor", "Then ask yourselves one thing. Who stood beside me that Saturday? White shell. Gold face. You all remember it.", "neutral"],
        ["professor", "And where is it tonight? I see a green one. And I see a WHITE one, that's been in every shop on this street, talking about money. How many wrong things has it told you?"],
        ["LOCK", "Here it is."]
      ],
      ask: [
        { t: "Some. I went back and said so.", if: "cleared.bb.free || cleared.bb.anon || cleared.bb.refund || cleared.bb.offline || cleared.bb.up || cleared.bb.allin || cleared.bb.trustme || cleared.bb.double || cleared.bb.bank || cleared.bb.legal || cleared.bb.company || cleared.bb.waste || cleared.bb.screenshot || cleared.bb.lost", go: "acc_cleared" },
        { t: "Some. And I haven't put all of it right yet.", if: "bad.bb.free || bad.bb.anon || bad.bb.refund || bad.bb.offline || bad.bb.up || bad.bb.allin || bad.bb.trustme || bad.bb.double || bad.bb.bank || bad.bb.legal || bad.bb.company || bad.bb.waste || bad.bb.screenshot || bad.bb.lost", go: "acc_open" },
        { t: "Ask them. They were listening harder than I was.", go: "acc_ask" }
      ]
    },
    acc_cleared: {
      say: [
        ["njeri", "It did! It goes all the way across the market to tell people it was wrong. I've seen it from the stall. It squeaks.", "laugh"],
        ["mulenga", "I'd worry about a log with no faults in it."],
        ["graca", "Did you come back, Doctor? Before tonight?", "wary"]
      ],
      go: "which"
    },
    acc_open: {
      say: [
        ["*", "There's a pause. It is a bad one, and you don't fill it."],
        ["adjoa", "Then you'll do it tomorrow, before I open.", "neutral"],
        ["you", "Yes."],
        ["adjoa", "Good. The last one was never told off, that was half the trouble.", "neutral"]
      ],
      go: "which"
    },
    acc_ask: {
      say: [
        ["sunday", "It doesn't know things! It says so! Ask it next week's price, go on, it's got nothing!", "happy"],
        ["speciose", "Ask yours what it doesn't know, Doctor."],
        ["*", "'Trust the harvest!' says the green robot. The choir comes in under it."]
      ],
      go: "which"
    },
    which: {
      say: [
        ["professor", "Fine words. Paint one white, paint one green. They have the same face. How would you ever know?", "neutral"],
        ["*", "It's a real question. You see it land. The bread man is looking from the coin on you to the coin on it."]
      ],
      ask: [
        { t: "I'm the real one! Trust me!", as: "HYPE", once: true, go: "which_hype" },
        { t: "You can't know, from a face. So ask us both to sign.", need: "signature", go: "which_sign" },
        { t: "He's right about the face. Ziada, how could they check?", go: "which_sign" }
      ]
    },
    which_hype: {
      say: [
        ["*", "'Trust the harvest!' says the other one, at exactly the same moment, in exactly the same tone."],
        ["HYPE", "...Oh, I don't like that. I don't like that at all."]
      ],
      go: "which"
    },
    which_sign: {
      say: [
        ["ziada", "The first time that robot was switched on, it made a secret key. Its builders published the public half, with a date, long before anyone here had heard of Golden Block. Look it up on your own phones. Don't take it from me.", "proud"],
        ["ziada", "Give them both a sentence. The one with the key can sign it. The other can't, whatever colour you paint it."],
        ["kito", "A new sentence. If they could've prepared it, it's no examination. Who has one?", "thinking"],
        ["*", "Nobody does. Then somebody wheels a bicycle forward."],
        ["*", "'The bread man owes Ziada one loaf,' says the bread man."]
      ],
      go: "sign"
    },
    sign: {
      say: [
        ["*", "Kito writes it on the blackboard, in the handwriting of a man who has marked ten thousand exercise books. Graça straightens the strap of your satchel. You read the sentence twice, and then you find the oldest thing you own."],
        ["LOCK", "The key stays inside. Only the signature goes out. Good. Go."]
      ],
      phone: { kind: "sign", text: "The bread man owes Ziada one loaf.", done: "signed" }
    },
    signed: {
      say: [
        ["*", "A long line of letters goes up. People bend over their phones: the sentence, the signature, the builders' public key."],
        ["vusi", "Valid."],
        ["*", "'Valid,' says Blessing, over very large sunglasses. 'Valid,' says the bread man, slowly, as if it were somebody's name."],
        ["chiso", "I changed it to TWO loaves and it went red!", "happy"],
        ["kito", "Of course it did. Now the other candidate, please.", "neutral"],
        ["*", "Everybody turns to the green robot. They give it plenty of time. It waves."],
        ["*", "'Trust the har...' The belt slips. The choir slows, and sinks, and stops."]
      ],
      go: "signed_after"
    },
    signed_after: {
      cam: "close",
      say: [
        ["ziada", "Now be careful what you've learnt. That tells you which one this is. It doesn't tell you where it was on a Saturday.", "thinking"],
        ["mulenga", "No. My cassette does that. The voice on this stage last year came out of a chest like that one, on that tape. This one hasn't got the bracket."],
        ["LEDGER", "Two proofs. One says who we are, the other says what stood there. They don't meet anywhere."],
        ["STATIC", "I've been round the hole again. It's a hole. It isn't hiding anything."],
        ["HYPE", "It wasn't us. It really wasn't. I'd got quite a good speech ready in case it was."]
      ],
      ask: [
        { t: "It wasn't me.", go: "wasnt" },
        { t: "[Go and stand next to the green robot.]", go: "stood" }
      ]
    },
    wasnt: {
      say: [
        ["sunday", "We KNOW it wasn't you. We can all read!", "laugh"],
        ["*", "Then he polishes a smear off your forehead with his cuff, rather hard, and doesn't look at you while he does it."]
      ],
      go: "caught"
    },
    stood: {
      say: [
        ["*", "Close to, somebody's thumbprint is in the paint by its left eye. You put its arm down for it. It had stopped halfway through the wave."],
        ["mulenga", "I'll take it home. There's a good radio in there that nobody's ever asked for.", "neutral"]
      ],
      go: "caught"
    },

    // ---- What becomes of him ----------------------------------------------------------------------------------------
    caught: {
      cam: "wide",
      say: [
        ["*", "The Professor has reached his van. Parked across the front of it, very close, is a coffee lorry. Bosco is sitting on the bonnet, peeling an onion."],
        ["*", "'Thursday,' says Bosco. 'I move it on Thursday.'"],
        ["*", "Some men start forward. You hear the queue become a different kind of crowd. Spéciose doesn't get up from her box."],
        ["speciose", "Sit down. I've telephoned the police, they're on the first bus. We've waited a year, we can wait for a bus.", "angry"],
        ["*", "They sit down. In the space that leaves, there's one man in a corn-coloured suit, and you."]
      ],
      ask: [
        { t: "Why did you come back HERE?", go: "why_here" },
        { t: "[Point him to Kito, who is holding out the chalk.]", go: "chalk" }
      ]
    },
    why_here: {
      say: [
        ["professor", "Because you'd paid once.", "neutral"],
        ["professor", "People who've been robbed don't talk about it. Each one thinks he's the only one, and he'd give anything to win it back. You could look all your life for a better market.", "thinking"],
        ["LOCK", "Everyone write that down. The second one comes for the people who fell for the first."],
        ["adjoa", "Well. We've started talking now.", "neutral"]
      ],
      go: "chalk"
    },
    chalk: {
      say: [
        ["*", "Kito wipes his sum off the blackboard. It takes him a moment to let it go."],
        ["kito", "Names, down the left. Beside each name, what you took. Neatly.", "neutral"],
        ["professor", "I couldn't possibly remember them all."],
        ["sunday", "We can.", "neutral"],
        ["*", "So they tell him, one at a time, and he has to write each one. Baba Tunde spells his. Adjoa gives her figure twice. Graça corrects his spelling of 'linen'."],
        ["LEDGER", "A list that everyone can see and he can't rub out. I'm not crying. I haven't the equipment."]
      ],
      go: "note"
    },
    note: {
      cam: "close",
      say: [
        ["*", "Near the end someone small gets to the front, holding a banknote folded eight times. You go and stand beside them. You are quite wide."],
        ["chiso", "This is yours. You gave it to me for carrying the bag. I was eleven.", "sad"],
        ["chiso", "I don't want to be in the secret any more."],
        ["*", "The Professor looks at the note. It's the first time all night that he hasn't had something to say."],
        ["*", "Adjoa takes it and puts it in the blue tin. Then she moves along the bench to make a space, and Chisomo sits in it."]
      ],
      go: "sums"
    },
    sums: {
      say: [
        ["*", "Tonight's bowl goes back to tonight's queue. The yellow shirt hands in his notes without being asked, and somebody finds him a coffee. In the van there's a bag of cash. Spéciose, Consolate and Déo count it on the lid of the box, aloud."],
        ["adjoa", "It's one part in nine of what's on that board. I've done it twice.", "neutral"],
        ["speciose", "Then the police write down one part in nine, and when it comes back it's shared by that list. And he goes on owing the rest."],
        ["*", "Nobody cheers. It isn't that kind of number. But a woman you've never met finds her own name on the board, and touches it, and gets chalk on her finger."],
        ["*", "Adjoa puts a plate of rice in front of the Professor."],
        ["adjoa", "Eat. Then you'll wash up. There are sixty-one bowls.", "neutral"]
      ],
      go: "night"
    },

    // ---- The night market -------------------------------------------------------------------------------------------
    night: {
      cam: "wide",
      say: [
        ["*", "Somebody turns the music on. By the time it's dark the stage is only where the good light is. Graça is dancing with Vusi, and correcting him."],
        ["HAGGLE", "Watch this. Adjoa pays Njeri for tomatoes. Njeri pays Spéciose for coffee. Spéciose pays Graça for sacks."],
        ["HAGGLE", "Graça pays Mulenga for that motor. Mulenga pays Sunday for the other half of his haircut. And Sunday goes and pays Adjoa for rice he says he can't stand."],
        ["HAGGLE", "The same sats! Home in time for supper. Everybody got something for them and nobody had to bring a friend."],
        ["HYPE", "Can I say something? I'll be quiet."],
        ["HYPE", "Nice night."]
      ],
      ask: [
        { t: "[Go home past Sunday's price board.]", if: "sunday.chalk", go: "board" },
        { t: "[Go home the long way, under the lanterns.]", go: "bench" }
      ]
    },
    board: {
      say: [
        ["*", "ROBOT, POLISH: 900 SATS. It's still there. Somebody has drawn a small round face beside it, with a shine on."],
        ["LEDGER", "People spend a money first. Some of them keep a little. Last of all, somebody thinks in it, and you find out because they've written a price."],
        ["LEDGER", "It's one line on one board, and he may rub it out when the rate moves. I'm going to remember it regardless."]
      ],
      go: "bench"
    },
    bench: {
      cam: "two",
      say: [
        ["*", "Late. The bench by the gate. Two loaves have been left on it. There's no note."],
        ["ziada", "I found where that screw goes.", "happy"],
        ["you", "In me?"],
        ["ziada", "My chair. Four months I had you in pieces, and it was my chair.", "laugh"],
        ["*", "She holds out her hand."],
        ["-", "screw"],
        ["LOCK", "I have been worried THE ENTIRE TIME."],
        ["*", "She turns her phone round. She has made you a square."],
        ["ziada", "I never charged you for the repair."]
      ],
      phone: { kind: "invoice", to: "Ziada, the Mender", for: "1 robot, mended", sats: 1, ok: true, paid: "bench_paid", refused: "bench_refused" }
    },
    bench_refused: {
      say: [["ziada", "You want to argue? Good. Graça says that's how you know they mean to pay. I'll leave it open.", "laugh"]],
      go: "lantern"
    },
    bench_paid: {
      say: [
        ["ziada", "There. That's the repair settled, and you're nobody's machine. The twenty-one thousand we can talk about.", "neutral"],
        ["HAGGLE", "I love her."]
      ],
      go: "lantern"
    },
    lantern: {
      say: [
        ["*", "She reaches under the bench, brings out an eighth lantern, and hangs it over the place where you woke up."],
        ["ziada", "What will you do tomorrow? There's another market a day down the road. And there's a kettle here that wants holding while I find its leak.", "thinking"]
      ],
      ask: [
        { t: "I would like to hold the kettle.", go: "tune" },
        { t: "The other market. After breakfast.", go: "tune" },
        { t: "I don't know yet.", go: "tune" }
      ]
    },
    tune: {
      say: [
        ["ziada", "All right.", "happy"],
        ["*", "She sits down, in a chair that is finally level, and picks up her screwdriver. After a bit she starts to hum. It climbs. It gets to the difficult part, and stops."],
        ["*", "You hum the next bit. You've no idea how it goes."],
        ["ziada", "No.", "laugh"],
        ["*", "She hums it again for you, slowly, the right way."]
      ],
      go: "last"
    },
    last: {
      set: ["story.done"],
      say: [["*", "You try it again."]],
      end: true
    },

    epilogue: {
      say: [
        ["*", "The stage has been swept. The blackboard is still up, with a tarpaulin against the rain, and a few of the names have a first small tick beside them."],
        ["*", "By the steps stands a white robot with no wheels and a new belt. Children press its button all day. It has Adjoa's voice now."],
        ["*", "'Who told you that?' it says, and waves."],
        ["STATIC", "It finally got a second sentence. It's a good one."]
      ],
      end: true
    }
  }
});
