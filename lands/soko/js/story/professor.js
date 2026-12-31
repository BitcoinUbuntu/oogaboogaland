// The last evening. The Professor comes back and offers to pay everybody back for a small fee. He wants PoWBoT beside him
// again, and he holds PoWBoT's secret over him. PoWBoT makes no speech: each time the Professor says a thing, the player
// asks the person in the market who can check it. The last test is one that the market has learned at its own stalls:
// show us the money, and then move it. There are three endings.
//   The true ending (end.true): PoWBoT has told all seven traders himself and made his peace with them, and has found
//     both witnesses. The Professor's secret is worth nothing, and he gives up his last one.
//   The good ending: the market checks the Professor, and he is caught. He keeps his last secret.
//   The bad ending (end.secret): PoWBoT says the Professor's sentence and goes on waving. The market pays twice.
{
  const TRADERS = ["njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose"];
  const TOLD = TRADERS.map(t => "told." + t).join(" && ");
  const PEACE = "seen.njeri.back && seen.vusi.back && seen.adjoa.back && seen.sunday.after_told";
  const CLEAN = ["free", "anon", "late", "refund", "offline", "up", "allin", "zero", "trustme", "double", "bank", "legal", "crime", "company", "waste", "screenshot", "lost", "ban"].map(b => "!bad.bb." + b).join(" && ");
  const TRUE = `story.knows && ${TOLD} && ${PEACE} && kito.sentence && chiso.heard && ${CLEAN}`;
  // A trader speaks up for PoWBoT only if PoWBoT told that trader before tonight, and has said nothing false tonight.
  const VOUCH = t => `told.${t} && !end.true && !fin.lied`;
  // A trader who has heard the truth from PoWBoT will not let him wave for the Professor. The first such trader, in this
  // order, stops him. The bad ending is open only to a robot who has told nobody.
  const ORDER = ["sunday", "njeri", "adjoa", "vusi", "graca", "mulenga", "speciose"];
  const ANY = ORDER.map(t => "told." + t).join(" || ");
  const FIRST = t => ORDER.slice(0, ORDER.indexOf(t)).map(o => "!told." + o).concat("told." + t).join(" && ");
  const WAVE = "[Say nothing. Lift your right arm, and wave]";
SK.story.add("professor", {
  start: [
    { if: "story.done && end.secret", go: "epilogue_secret" },
    { if: "story.done && end.true", go: "epilogue_true" },
    { if: "story.done && fin.lied", go: "epilogue_lied" },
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
        ["*", "The stage is empty. A poster of the Professor still hangs here. He wears a black suit and a black hat, and he has a black beard. He holds up a gold coin with a P on it."],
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
        ["*", "A new poster is pasted over the old poster of the Professor. It says: \"DR GOODWILL IS COMING. GOOD NEWS FOR EVERY FAMILY THAT LOST MONEY TO PROFCOIN.\" Under the words, an orange robot waves."],
        ["HAGGLE", "A poster costs money, and so does a stage. Dr Goodwill expects to earn that money back."]
      ],
      end: true
    },

    // ---- The pitch ----
    arrive: {
      cam: "wide",
      say: [
        ["*", "It is evening, and half the market has come to the stage. On the stage stands a bald man in a yellow suit. Beside him, on a box, stands a second robot. It has your face, with the same B. But your shell is white, and this robot is painted orange. It has no wheels."],
        ["*", "In front of the stage, a man in a red shirt sits at a table with a cash box. Mzee Kito sits in the front row beside his blackboard, and Chisomo sits on the ground beside Mzee Kito's chair."],
        ["UBUNTU", "Many people in this crowd have seen a man stand like this before. Nobody has said his name."],
        ["sunday", "Look at that man's chin, Baba Tunde. It is paler than his cheeks. That chin had a beard on it for years.", "wary"],
        ["*", "Behind the crowd, Bosco's coffee lorry is parked across the front of a white van."],
        ["LEDGER", "Bosco's lorry comes on Thursdays. Today is Wednesday."]
      ],
      ask: [
        { t: "[Go to the front of the crowd]", go: "speech" },
        { t: "[Not yet. Go round the market once more]", go: "end" }
      ]
    },
    speech: {
      cam: "wide",
      say: [
        ["*", "\"Good evening, my friends!\" says the man in the yellow suit. \"My name is Dr Goodwill, and I have come a long way to bring you good news.\""],
        ["*", "Graça climbs onto the stage. She lays her tape measure across the man's shoulders before he can step back."],
        ["graca", "The left shoulder is one finger lower than the right. A year ago I hid that shoulder inside a black linen suit. Your new tailor has not hidden it. Good evening, Professor. You have not paid me for the black suit.", "neutral"],
        ["*", "Sunday starts towards the stage with his broom, and Baba Tunde holds his arm. The man in the yellow suit begins to laugh."],
        ["*", "He takes a black hat out of the bag at his feet, and he puts the hat on. The people at the front of the crowd step back."],
        ["professor", "Madam Graça! You needed only your tape measure. I hoped that you would be the first to know me.", "laugh"],
        ["professor", "My friends, would you have come to hear the Professor? You would have shut the gate, and you would have been right. So Dr Goodwill hired the stage. Give me five minutes. After that, Sunday may use his broom on me."]
      ],
      go: "offer"
    },
    offer: {
      cam: "wide",
      say: [
        ["professor", "A year ago Profcoin failed, and I ran away in the night like a coward. But I did not spend your money, my friends. For a whole year I have worked to get your money back, every note.", "sad"],
        ["*", "The Professor holds up a thick book."],
        ["professor", "Every name is in this book, with the money that I owe. Madam Adjoa, I have not forgotten your blue tin.", "happy"],
        ["professor", "Your money is safe, and I guard it myself, day and night. I have put it into a new coin, called Good Rain. Good Rain is built on bitcoin, the same bitcoin as the orange stickers on your stalls. My new robot wears the same B and the same orange, as you can see."],
        ["professor", "To open your account, you pay a small fee at the table: one note for every ten notes that I owe you. Then all your money is yours again."],
        ["*", "\"Trust the rain!\" says the orange robot, and it waves."],
        ["FUD", "The orange robot has your face. Everybody in this crowd is looking from the orange robot to you."],
        ["HYPE", "All your money back, for one small fee! I like that. Why do I like that?"],
        ["kito", "The orange robot smells of fresh paint. A year ago the robot with the P smelled of fresh paint too.", "neutral"],
        ["*", "A queue forms at the table. The third person in the queue is Adjoa, with her blue tin under one arm and a roll of banknotes in her hand."],
        ["*", "Ziada comes through the crowd, and she stands beside you. She carries a tin that is tied shut with wire."],
        ["ziada", "Don't make a speech, PoWBoT. Nobody talks better than the Professor. Each time he says a thing, ask a trader who can check it. Sunday knows how the Professor pays. Vusi knows a salesman's tricks.", "wary"]
      ],
      go: "c1"
    },

    // ---- The small payment: Sunday ----
    c1: {
      say: [
        ["professor", "I see doubt in some faces. Good! Doubt me. Mama Njeri, how is your mother's knee?", "happy"],
        ["njeri", "Better, in the dry weather.", "neutral"],
        ["*", "Njeri shuts her mouth hard. She had not meant to answer him."],
        ["professor", "I am glad. Four of your best mangoes, please, and I shall pay you in bitcoin."],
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
        ["vusi", "Page three, PoWBoT. \"Give the customer something small before you ask him for something big.\" I used page three every day.", "neutral"],
        ["*", "The Professor bows to Vusi, as one salesman bows to another. The crowd laughs, and two more people join the queue."]
      ],
      go: "c1_ask"
    },
    c1_yes: {
      cam: "close",
      say: [
        ["*", "Sunday comes to the front in his best shirt, with his broom in his hand."],
        ["sunday", "A year ago he paid me too. He doubled a little money for me, and I counted it under my own mirror. Then I brought him eleven friends.", "angry"],
        ["sunday", "So here is my offer, Professor. You owe me money, and I owe you a fee. Take your fee out of the money that you owe me, and pay me the rest of my money tonight.", "neutral"],
        ["professor", "My dear Sunday, I wish that I could. The rules of Good Rain do not allow it. The fee must come from your side, to prove that the account is yours.", "sad"],
        ["sunday", "He owes me money, and I must pay him first. Did everybody hear that?", "angry"],
        ["*", "Four people leave the queue. Adjoa does not leave."]
      ],
      go: "card"
    },

    // ---- The Professor's offer to PoWBoT ----
    card: {
      cam: "two", set: ["fin.card"],
      say: [
        ["professor", "Sunday is angry, and he has every right to be. A year ago nobody in this market asked me a question that I could not answer. Somebody has been teaching you.", "happy"],
        ["professor", "And here is the teacher. PoWBoT, the robot of the orange stickers! Come up here beside me, and meet my new robot.", "happy"],
        ["*", "You go up onto the stage. The Professor puts his hand over the microphone, and he bends down to you."],
        ["professor", "Did the polish help with the rust, old friend?", "neutral"],
        ["professor", "You look well. The mender has given you wheels. I gave you only a box, and I am sorry for it."],
        ["professor", "These people love you, and I shall not take that away from you. You know what you were, and I know. Nobody else needs to know."],
        ["professor", "Say one small sentence into this microphone: \"I was never the Professor's robot.\" I shall tell the crowd that your sentence is true. What you were will stay our secret."],
        ["professor", "Afterwards I shall tell you where I found you. I think that you have wondered."],
        ["FUD", "Two hundred people are standing in front of this stage. Every one of them is looking at you."],
        ["LOCK", "A man who keeps your secret can tell your secret on any day he likes."]
      ],
      ask: [
        { t: "There is no secret, Professor. I told all seven traders myself.", if: TRUE, go: "nosecret" },
        { t: "You are too late, Professor. I have already told the truth about myself in this market.", if: `story.knows && (${ANY}) && !(${TRUE})`, go: "truth_told" },
        { t: "I was the Professor's robot. I stood on this stage with his tape player in my chest.", if: `story.knows && !(${ANY})`, go: "truth" },
        { t: "I don't know what I was. I will not say a sentence that I can't check.", if: "!story.knows", go: "unknown" },
        { t: "I was never the Professor's robot.", go: "lied" }
      ]
    },
    nosecret: {
      set: ["end.true"],
      say: [
        ["*", "You speak into the microphone, and Vusi's loudspeakers carry your words to the back of the crowd."],
        ["*", "The Professor stops smiling, for the first time tonight."],
        ["professor", "All seven? You told them yourself?", "thinking"],
        ["*", "\"What did the robot tell them?\" says a woman with a child."],
        ["you", "I was the Professor's robot. A year ago I stood on this stage, with his tape player in my chest."]
      ],
      go: "tin"
    },
    truth: {
      say: [
        ["*", "You speak into the microphone, and Vusi's loudspeakers carry your words to the back of the crowd."],
        ["*", "The Professor stops smiling, for the first time tonight."],
        ["*", "Nobody in the crowd moves. A woman picks up her child."]
      ],
      go: "tin"
    },
    // The robot has told some traders, but not all seven, or has not made his peace with them.
    truth_told: {
      say: [
        ["*", "You speak into the microphone, and Vusi's loudspeakers carry your words to the back of the crowd."],
        ["*", "The Professor stops smiling, for the first time tonight."],
        ["*", "\"What truth?\" says a woman with a child."],
        ["you", "I was the Professor's robot. A year ago I stood on this stage, with his tape player in my chest."],
        ["*", "Nobody in the crowd moves. The woman picks up her child."]
      ],
      go: "tin"
    },
    // The robot never opened Ziada's tin, and he did not go to her bench this evening. He learns what he was here.
    unknown: {
      set: ["fin.blind"],
      say: [
        ["professor", "You don't know? Then the mender has not told you. Oh, my poor friend.", "sad"],
        ["*", "The Professor takes his hand off the microphone."],
        ["professor", "My friends, you know this robot. He stood beside me on this stage, Saturday after Saturday, and he waved at you. Ask the mender what she found inside his chest.", "happy"],
        ["*", "Nobody in the crowd moves. A woman picks up her child."],
        ["STATIC", "You look for this stage in your memory. You find the rain on the lid of the box, and nothing before the rain."],
        ["UBUNTU", "Look at Ziada. She is not surprised."]
      ],
      ask: [
        { t: "Ziada. Is the Professor telling the truth about me?", go: "unknown_ask" },
        { t: "[Look at the loose screw in your hand]", go: "unknown_screw" }
      ]
    },
    unknown_ask: {
      say: [["ziada", "He is telling the truth about you, PoWBoT. I should have told you myself, four months ago. Now I will tell the whole market.", "sad"]],
      go: "tin"
    },
    unknown_screw: {
      say: [["*", "The loose screw lies in your hand. You have carried the screw since the morning you woke, and nobody has told you where it belongs."]],
      go: "tin"
    },
    lied: {
      set: ["fin.lied"],
      say: [
        ["*", "You speak into the microphone, and Vusi's loudspeakers carry your words to the back of the crowd."],
        ["professor", "You heard him, my friends! I never saw PoWBoT before tonight. And you know him. Has he ever told you one false thing?", "happy"],
        ["*", "In the front row, Mzee Kito puts down his chalk. Chisomo looks at you, and then he looks at the ground."],
        ["professor", "Now, PoWBoT, tell them one more thing. Is Good Rain built on bitcoin?", "happy"],
        ["LOCK", "Now you see what you must pay to keep your secret. If you say no, he can tell this market what you were."]
      ],
      go: "lied_ask"
    },
    lied_ask: {
      ask: [
        { t: "No. Good Rain is not bitcoin. And what I said a minute ago was false. I was the Professor's robot.", if: "story.knows", go: "lied_own" },
        { t: "No. Good Rain is not bitcoin. And I said a sentence that I could not check. I should not have said it.", if: "!story.knows", go: "lied_own" },
        { t: WAVE, if: `!(${ANY})`, go: "lied_wave" },
        { t: WAVE, if: FIRST("sunday"), go: "w_sunday" },
        { t: WAVE, if: FIRST("njeri"), go: "w_njeri" },
        { t: WAVE, if: FIRST("adjoa"), go: "w_adjoa" },
        { t: WAVE, if: FIRST("vusi"), go: "w_vusi" },
        { t: WAVE, if: FIRST("graca"), go: "w_graca" },
        { t: WAVE, if: FIRST("mulenga"), go: "w_mulenga" },
        { t: WAVE, if: FIRST("speciose"), go: "w_speciose" },
        { t: "[Look at Ziada]", go: "lied_look" }
      ]
    },
    lied_look: {
      say: [["*", "Ziada is standing where you left her, in front of the stage, with the tin under her arm. She does not look away from you."]],
      go: "lied_ask"
    },
    // The robot has told this trader the truth before tonight. The trader stops the wave.
    w_sunday: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["sunday", "Put that arm down! This robot told me in my own shop that he was the Professor's robot, and I threw a towel at him. Robot! Which of your two sentences is false?", "angry"]],
      go: "called"
    },
    w_njeri: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["njeri", "Put your arm down, PoWBoT. You stood at my counter, with a queue behind you, and you told me that you were the Professor's robot. Which of your two sentences is false?", "busy"]],
      go: "called"
    },
    w_adjoa: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["adjoa", "Robot. At my bench you told me that you were the Professor's robot, and I sent you away for it. Put your arm down, and tell me which sentence is true.", "angry"]],
      go: "called"
    },
    w_vusi: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["vusi", "PoWBoT, put your arm down. At my grill you told me that you were the Professor's robot. Tonight you tell us the opposite. I sold many things in my time, and I never sold both.", "sad"]],
      go: "called"
    },
    w_graca: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["graca", "Put your arm down. At my stall you told me that you were the Professor's robot. I don't sew for a customer who changes his measurements between two fittings. Which sentence is true?", "neutral"]],
      go: "called"
    },
    w_mulenga: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["mulenga", "Excuse me. At my bench this robot reported that he was the Professor's robot. Tonight he reports that he never was. One of his two reports is false. Which one, PoWBoT?", "thinking"]],
      go: "called"
    },
    w_speciose: {
      say: [["*", "You lift your right arm, and you begin to wave."], ["speciose", "One moment. It is written in the cooperative's book, with the date: \"The robot states that he was the Professor's robot.\" Tonight he states the opposite. Which sentence shall I cross out?", "neutral"]],
      go: "called"
    },
    called: {
      ask: [{ t: "The sentence that I said on this stage is the false one. I was the Professor's robot. And Good Rain is not bitcoin.", go: "lied_own" }]
    },
    lied_wave: {
      say: [
        ["*", "You lift your right arm, and you wave at the market. Mulenga stands in the crowd with his laptop open in his hands. He shuts the laptop."],
        ["sunday", "I don't like this man's fee. But that robot has told me things that I did not want to hear. If the man was lying, the robot would say so.", "thinking"],
        ["*", "Sunday puts down his broom. Three more people join the queue."],
        ["STATIC", "You know this. You have stood here and waved before."]
      ],
      ask: [
        { t: "I should not have waved. Good Rain is not bitcoin. And what I said was false. I was the Professor's robot.", if: "story.knows", go: "lied_own" },
        { t: "I should not have waved. Good Rain is not bitcoin. And I said a sentence that I could not check.", if: "!story.knows", go: "lied_own" },
        { t: "[Go on waving]", go: "secret" }
      ]
    },
    lied_own: {
      say: [
        ["*", "You speak into the microphone. The Professor stops smiling, for the first time tonight."],
        ["sunday", "One robot, and two stories in one evening!", "angry"],
        ["kito", "The robot has corrected his own sentence, Sunday. Professor, a minute ago you told us that you had never seen him before tonight. Will you correct yours?", "neutral"],
        ["*", "The Professor does not answer. Mzee Kito picks up his chalk again."]
      ],
      go: "tin"
    },

    // ---- Ziada's tin, the tape, and whose voice was on it ----
    tin: {
      cam: "close", set: ["story.knows"],
      say: [
        ["*", "Ziada climbs onto the stage with her tin."],
        ["ziada", "I can tell you what he was, because I opened him. A cable in his head was tied in a knot. With that knot in his cable, he could not say one word, and he could not lift one finger by himself.", "sad"],
        ["ziada", "You all remember the P on his face. The P was a B, with gold paint over the bottom half."],
        ["ziada", "When he woke, he asked me, \"Was I the robot on the stage?\" I said, \"I don't know.\" I lied to him. If you are angry tonight, be angry with me as well."],
        ["UBUNTU", "Ziada is telling two hundred people that she lied. She is looking only at you."],
        ["njeri", "We can be angry with you tomorrow, Ziada. Open the tin.", "busy"],
        ["*", "Ziada unties the wire. In the tin lie a tape player, and the metal plate that covered the tape player in your chest. The plate has three screws and one empty hole. You hold up your loose screw. The loose screw fits the empty hole."],
        ["*", "Ziada presses a button on the tape player. Women are singing. Then a bright voice says: \"Trust the Prof!\" Your right arm starts to go up."],
        ["STATIC", "You have stood on this spot before. First came the singing, and then your arm went up."]
      ],
      ask: [
        { t: "[Hold your right arm down with your left hand]", go: "arm_down" },
        { t: "[Let your right arm wave]", go: "arm_wave" }
      ]
    },
    arm_down: {
      say: [["*", "Your right arm shakes. You hold it down with your left hand until the tape stops. Everybody in the market sees you do it."]],
      go: "slow"
    },
    arm_wave: {
      say: [["*", "Your right arm goes up, and it waves at the market. Then you take hold of it with your left hand, and you pull it down. Everybody in the market sees you do it."]],
      go: "slow"
    },
    slow: {
      say: [
        ["*", "Mulenga has carried his own tape player and a big loudspeaker onto the stage. He says something quietly, looking at his shoes."],
        ["you", "Say it louder, Mulenga."],
        ["mulenga", "I SAID, LISTEN TO THE TAPE AT HALF SPEED.", "proud"],
        ["*", "Mulenga plays the tape that he found under this stage a year ago. \"Trust... the... Prof,\" says the big loudspeaker, slowly. It is a man's voice now, deep and friendly. Everybody in the market knows that voice."],
        ["mulenga", "PoWBoT. For a year I believed that your voice was on this tape. I was wrong. The Professor said those words himself, and he played his own voice fast, so that it would sound like a machine.", "neutral"],
        ["*", "\"Trust the rain!\" says the Professor's orange robot, in the same bright voice. Nobody looks at it. Everybody looks at the Professor."],
        ["*", "\"And that is our choir, singing under his voice,\" says a woman in the second row. \"He bought six tapes from us. Our song played while he took the money. We have not sung since.\""]
      ],
      go: "quiet"
    },
    quiet: {
      cam: "wide",
      say: [
        ["*", "\"The robot on wheels was the Professor's once. It can be the Professor's again,\" says a man at the back, and he picks up his basket to go home."],
        ["UBUNTU", "Don't speak for yourself now. Is there a trader in this crowd who can speak for you?"]
      ],
      ask: [
        { t: "[Look at the seven traders]", if: "end.true", go: "s_all" },
        { t: "[Look at Njeri]", if: VOUCH("njeri"), go: "s_njeri" },
        { t: "[Look at Vusi]", if: VOUCH("vusi"), go: "s_vusi" },
        { t: "[Look at Adjoa]", if: VOUCH("adjoa"), go: "s_adjoa" },
        { t: "[Look at Sunday]", if: VOUCH("sunday"), go: "s_sunday" },
        { t: "[Look at Graça]", if: VOUCH("graca"), go: "s_graca" },
        { t: "[Look at Mulenga]", if: VOUCH("mulenga"), go: "s_mulenga" },
        { t: "[Look at Spéciose]", if: VOUCH("speciose"), go: "s_speciose" },
        { t: "[Look at the traders]", if: "fin.lied", go: "s_lied" },
        { t: "[Look at the traders]", if: "fin.blind && !fin.lied", go: "s_unknown" },
        { t: "[Look at the ground]", go: "s_none" }
      ]
    },
    s_all: {
      cam: "wide",
      say: [
        ["njeri", "He told me over my own counter, with a queue behind him. Next!", "busy"],
        ["vusi", "He told me at my grill, my friend. No salesman would have told me.", "proud"],
        ["adjoa", "He told me at my bench. I sent him away, and he came back.", "neutral"],
        ["sunday", "He told me in my own shop, in front of Baba Tunde! I threw a towel at him!", "angry"],
        ["graca", "He told me at my stall. A tailor does not forget a chest, so I knew already. He did not know that I knew.", "neutral"],
        ["mulenga", "He came to my bench, and he reported his own fault.", "thinking"],
        ["speciose", "It is written in the cooperative's book, with the date.", "neutral"],
        ["*", "The man at the back puts his basket down."],
        ["professor", "And they still sell you onions.", "thinking"],
        ["njeri", "The telling cost him something. Ask Sunday about the towel.", "busy"]
      ],
      go: "claim"
    },
    s_njeri: {
      say: [
        ["njeri", "I knew. He told me himself, over my own counter, with a queue behind him. I was rude to him. Professor, have you ever told us one thing that cost you a customer? Next!", "busy"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_vusi: {
      say: [
        ["vusi", "He told me at my own grill, my friend. Page one of the salesman's book says, \"Never tell a customer who owned the thing before him.\" This robot has never opened the book.", "proud"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_adjoa: {
      say: [
        ["*", "Adjoa turns round in the queue."],
        ["adjoa", "He told me at my own bench, and I sent him away. But he has kept my secret, and I have kept his.", "neutral"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_sunday: {
      say: [
        ["sunday", "He told me in my own shop, in front of Baba Tunde! I threw a towel at him. Nobody made him tell me. And who made you tell us your name tonight, Professor? A tape measure!", "angry"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_graca: {
      say: [
        ["graca", "He told me at my stall. I knew already, because a tailor does not forget a chest. But he did not know that I knew, and he told me.", "neutral"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_mulenga: {
      say: [
        ["mulenga", "He came to my bench and reported his own fault. In twenty years at the power station, I met two machines that did so. Both machines were worth keeping.", "thinking"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_speciose: {
      say: [
        ["speciose", "It is written in the cooperative's book. The Professor's robot climbed my steps, which are steep, and he told me what he was. I count the robot as the first witness against the robot.", "neutral"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_lied: {
      say: [["*", "You look at the seven traders. Every one of them heard you say a false sentence on this stage tonight, and no trader speaks for you. The man at the back walks out with his basket, and four more people join the queue."]],
      go: "claim"
    },
    // The robot who did not know. He would not say a sentence that he could not check, and Njeri saw him refuse.
    s_unknown: {
      say: [
        ["njeri", "A few minutes ago the Professor asked this robot for one small sentence. The robot answered, \"I will not say a sentence that I can't check.\" Professor, have you ever refused to say a sentence?", "busy"],
        ["*", "The man at the back puts his basket down."]
      ],
      go: "claim"
    },
    s_none: {
      say: [["*", "You look at the ground, and no trader speaks for you. The man at the back walks out with his basket, and four more people join the queue."]],
      go: "claim"
    },

    // ---- Who sent him back: Chisomo ----
    claim: {
      cam: "two",
      say: [
        ["professor", "I am proud of him, my friends. Yes, he was my robot. And who do you think left him at the mender's gate?", "happy"],
        ["professor", "I did. I sent him back to you, to teach you about bitcoin. I sent him a bow tie, and polish for his rust. Everything good that he has done in this market is my gift to you. Tonight I shall take him home."],
        ["FUD", "Is that true? You can't remember. The Professor knows that you can't remember."]
      ],
      go: "c3_ask"
    },
    c3_ask: {
      ask: [
        { t: "Did anybody in this market see my box come to Ziada's gate?", go: "c3_yes" },
        { t: "Ziada. Who left my box at your gate?", once: true, go: "c3_ziada" },
        { t: "Professor. Earlier tonight you told this market that you had never seen me.", if: "fin.lied", once: true, go: "c3_lied" }
      ]
    },
    c3_lied: {
      say: [
        ["professor", "And you told the market the same thing, old friend. We have both changed our stories tonight. Were we not always a pair?", "happy"],
        ["*", "In the front row, Mzee Kito writes two sentences on his blackboard, one under the other. Both sentences are the Professor's."]
      ],
      go: "c3_ask"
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
        ["*", "For a long time nobody answers. Then Chisomo climbs onto the stage. You go and stand beside him."],
        ["chiso", "You did not send him back, Professor. On your last night here, your van was full of cash boxes. So your two men threw the robot's box into the ditch behind this stage. I saw them. I carried your bag to the van, and I was eleven.", "sad"],
        ["chiso", "This year, in the rains, I pulled the box out of the ditch, and all the way to Ziada's gate. I am sorry, Ziada. I was out after nine o'clock.", "neutral"],
        ["ziada", "I saw small footprints at my gate that morning. I never asked whose feet they were.", "thinking"],
        ["*", "Chisomo holds out a yellow bow tie and two banknotes. Each banknote is folded up as small as a stamp."],
        ["chiso", "You gave me the first banknote for carrying your bag, and you said, \"This is our secret.\" The second banknote came on the night bus, pinned to this bow tie. I don't want a secret with you.", "neutral"],
        ["*", "The Professor does not take the banknotes. Chisomo lays them on the stage, at the Professor's feet."]
      ],
      go: "kito"
    },

    // ---- Whether the robot ever spoke: Kito ----
    kito: {
      cam: "close",
      say: [
        ["professor", "A ditch! My men were careless, and I am ashamed of them. But he is still my robot, my friends. He stood beside me for three Saturdays, and he never said one word against me.", "sad"],
        ["njeri", "What a man throws into a ditch is not his any more. That is the rule for cabbages, Professor, and it is the rule for robots.", "busy"],
        ["*", "In the front row, Mzee Kito knocks on his blackboard with a piece of chalk."]
      ],
      go: "kito_ask"
    },
    kito_ask: {
      ask: [
        { t: "Mzee Kito. Did the robot never say one word?", go: "kito_yes" },
        { t: "Ziada. Could I have spoken, with a knot in my cable?", once: true, go: "kito_ziada" }
      ]
    },
    kito_ziada: {
      say: [
        ["ziada", "Not one word, with that knot. But I never saw you before the knot was tied. Ask somebody who did.", "thinking"],
        ["professor", "You hear? Not one word. The mender says so herself.", "happy"]
      ],
      go: "kito_ask"
    },
    kito_yes: {
      cam: "close",
      say: [
        ["*", "Mzee Kito stands up from his chair in the front row. He writes on his blackboard: 1, 2, 4, 8. He goes on doubling until he has written 4,096."],
        ["kito", "The robot said one sentence. On his first Saturday, the Professor promised to double our money every thirty days, and I wrote this sum in the dust. In one year, one shilling becomes four thousand and ninety-six shillings. Nobody on earth can pay that.", "thinking"],
        ["kito", "Only the robot looked down at my sum. He read it, and he said, \"The teacher's sum is correct.\" The Professor put his hand on the robot's back, and the robot never spoke again."],
        ["professor", "One old man heard a robot speak, a year ago. Did anybody else hear it?", "neutral"],
        ["chiso", "I heard it. I was sitting on the ground beside Mzee Kito's chair. Nobody asked me.", "neutral"],
        ["speciose", "That makes two witnesses, and they are not cousins.", "neutral"]
      ],
      go: "stood"
    },
    stood: {
      cam: "close", set: ["fin.stood"],
      say: [
        ["*", "Sunday climbs onto the stage with his broom. The Professor steps back. Sunday walks past the Professor, and he stops in front of you."],
        ["sunday", "On that first Saturday I was in this crowd, shouting questions at the Professor. I was too loud to hear a robot. Tonight I listened.", "sad"],
        ["*", "Sunday puts down the broom. He takes the cloth from his shoulder, and he polishes the top of your head in small circles, in front of everybody."],
        ["sunday", "The robot that read the teacher's sum was you. Stand up straight.", "proud"]
      ],
      ask: [{ t: "[Stand up straight]", go: "last" }]
    },

    // ---- Show us the money, and then move it ----
    last: {
      cam: "wide",
      say: [
        ["professor", "Keep him, then. A robot that checks the sums was never any use to me. But it is late, my friends, and not one of you is richer. Your money is in my book. Who will pay you, if I don't? The table is open.", "neutral"],
        ["*", "Click. The loudspeakers stop. Vusi has one finger on the switch."],
        ["vusi", "Last year you hired my loudspeakers for three weeks, and you never paid. This year the hire is by the hour, cash first. Your hour is finished, Professor.", "proud"],
        ["*", "Without the loudspeakers, the Professor has quite a small voice. The queue has gone on moving all the same. Adjoa has reached the table, and she holds her roll of banknotes over the cash box."]
      ],
      go: "last_ask"
    },
    last_ask: {
      ask: [
        { t: "Professor. You say that Good Rain is built on bitcoin. Bitcoin's record is open. Tell Mulenga where the market's money is, and he will look.", go: "where" },
        { t: "Adjoa. Please don't pay him.", once: true, go: "last_adjoa" }
      ]
    },
    last_adjoa: {
      say: [["adjoa", "Who told you that I was going to pay? I am thinking. Esi's school fees are in this man's book. Give me one reason, robot, and give it to me quickly.", "angry"]],
      go: "last_ask"
    },
    where: {
      cam: "two",
      say: [
        ["professor", "The market's money is in Good Rain, old friend, and Good Rain keeps its own record.", "happy"],
        ["mulenga", "Profcoin kept its own record too, on your web page, and one Sunday morning the page was empty. Good Rain is your coin, Professor, and you keep its record. If Good Rain is built on bitcoin, show us the bitcoin.", "thinking"],
        ["*", "The Professor smiles. He opens his thick book at the last page, and he reads out a long row of letters and numbers. Then he lays the open book on the orange robot's box."],
        ["professor", "That is an address, Engineer. Bitcoin sits at an address as money sits in an account. Bitcoin's record is open to everybody, so look for yourself.", "happy"],
        ["*", "Mulenga opens his old laptop. He has mended it, and for many days it has checked its own copy of bitcoin's whole record. He types in the address, and the laptop thinks for a minute."],
        ["mulenga", "There is bitcoin at this address. A great deal of bitcoin.", "sad"],
        ["*", "People begin to walk back to the table. Adjoa counts her banknotes again."],
        ["LOCK", "The record shows the bitcoin at that address. The record does not show who holds the key."]
      ],
      go: "where_ask"
    },
    where_ask: {
      ask: [
        { t: "At seven stalls I paid, and each time the sats moved. If that bitcoin is yours, Professor, send a little of it to Mulenga while we all watch.", go: "move" },
        { t: "If you hold the key to that bitcoin, Professor, sign one sentence with the key. Ziada's phone can check the signature.", need: "signature", go: "sign" },
        { t: "The bitcoin is there! Mulenga has seen it!", once: true, go: "where_hype" }
      ]
    },
    where_hype: {
      say: [
        ["professor", "Thank you, old friend.", "happy"],
        ["njeri", "PoWBoT. You taught me to look at my own phone, and never at the customer's phone. Whose phone has this bitcoin arrived on?", "busy"]
      ],
      go: "where_ask"
    },
    sign: {
      cam: "two",
      say: [
        ["ziada", "Any sentence will do, Professor. \"Good evening, market.\" A signature takes one second, and it costs you nothing.", "neutral"],
        ["professor", "Gladly! But the key to that bitcoin is kept abroad, with my lawyers. No man should carry such a key in his own pocket.", "happy"],
        ["speciose", "That is good sense, Professor. My cooperative keeps its three keys in three houses. But at the start of this evening you told us, \"I guard it myself, day and night.\" I wrote it down.", "neutral"],
        ["njeri", "Then let your lawyers sign the sentence, or let your lawyers send us a little of that bitcoin. Your lawyers have a telephone. Call them.", "neutral"]
      ],
      go: "wait"
    },
    move: {
      cam: "two",
      say: [
        ["professor", "Gladly! But the key to that bitcoin is kept abroad, with my lawyers. No man should carry such a key in his own pocket.", "happy"],
        ["speciose", "That is good sense, Professor. My cooperative keeps its three keys in three houses. But at the start of this evening you told us, \"I guard it myself, day and night.\" I wrote it down.", "neutral"],
        ["njeri", "You paid for my mangoes in two seconds, out of your own pocket. Let your lawyers send a little of that bitcoin from where they sit. Your lawyers have a telephone. Call them.", "neutral"]
      ],
      go: "wait"
    },
    wait: {
      cam: "two",
      say: [
        ["mulenga", "A payment out of that address must be written on a new page of bitcoin's record, and a new page comes about every ten minutes. My laptop will show the page.", "thinking"],
        ["njeri", "Then I will wait.", "neutral"],
        ["*", "Njeri folds her arms. Nobody in this market has ever seen Njeri wait. Behind her, Spéciose is speaking quietly into her own telephone."],
        ["*", "The Professor takes out his telephone. He looks at it, and he puts it back in his pocket."],
        ["mulenga", "I have read the dates in the record. Nothing has gone into that address for two years. You took our money one year ago, Professor. So our money was never there.", "thinking"],
        ["mulenga", "An address has no name on it, Professor. You have read us a stranger's address."],
        ["*", "Spéciose puts her telephone back into her bag, and she climbs onto the stage. She picks up the Professor's thick book from the orange robot's box."],
        ["speciose", "I shall read this book to the market, as I read the cooperative's accounts. Two pages of names, with no sum beside any name. Then empty pages. On the last page, one address.", "neutral"],
        ["*", "Adjoa puts her roll of banknotes back into her dress."]
      ],
      go: "adjoa"
    },
    adjoa: {
      cam: "close",
      say: [
        ["*", "Adjoa climbs onto the stage, and she puts the blue tin down beside the Professor's shoes."],
        ["adjoa", "A year ago this tin held my granddaughter's school fees. I carried it up to this stage. You took it from me with both hands, you emptied it into your cash box, and you gave me back the empty tin.", "sad"],
        ["adjoa", "I filled the tin with dry maize, so that it would still feel heavy. For a year I have let this market think that I lost a little money. And tonight I stood in your queue to pay you again. I am a woman who counts even the priest's money twice, and still I stood in your queue."],
        ["adjoa", "I thought that everybody else had lost a little money, and that only I had lost everything. Was I the only one?", "neutral"],
        ["*", "Baba Tunde puts up his hand. Ten more of Sunday's friends put up their hands. A woman with a baby puts up her hand."],
        ["*", "At the back, the bread man holds his bicycle with one hand, and he puts up his other hand."],
        ["LEDGER", "Forty-three hands. I counted them twice."]
      ],
      go: "caught"
    },
    caught: {
      cam: "wide",
      say: [
        ["*", "While the hands were going up, the Professor has walked away from the stage. He is at the door of his white van. Bosco's coffee lorry is still parked across the front of the van, and Bosco sits on the front of the lorry, peeling an onion."],
        ["*", "\"My lorry will not start,\" says Bosco. He has not tried to start it."],
        ["njeri", "Bosco has come down from the coffee hills a day early. I sent for him on the day that Dr Goodwill's poster went up. A year ago I saw a cheat, and I went on weighing onions. This year I sent for a lorry.", "busy"],
        ["*", "The man in the red shirt has run away, and Baba Tunde is sitting on the cash box. Some of the young men walk towards the Professor, rolling up their sleeves."],
        ["speciose", "Nobody is to touch the Professor. I have telephoned the police, and they are coming on the first bus. We have waited a year. We can wait for a bus.", "neutral"]
      ],
      go: "caught_ask"
    },
    caught_ask: {
      ask: [
        { t: "Where did you find me, Professor?", if: "end.true", once: true, go: "found" },
        { t: "Where did you find me, Professor?", if: "!end.true && !fin.lied", once: true, go: "found_no" },
        { t: "Where did you find me, Professor?", if: "!end.true && fin.lied", once: true, go: "found_lied" },
        { t: "Why did you come back to this market?", once: true, go: "why_here" },
        { t: "[Point to Mzee Kito, who is holding out a piece of chalk]", go: "chalk" }
      ]
    },
    why_here: {
      say: [
        ["professor", "The bus drivers told me that my robot was awake, and that this market trusted him. I came back for my robot.", "neutral"],
        ["vusi", "He came back for us as well, PoWBoT. People who have paid once will pay again to get their money back. Salesmen are taught that. It is the one page of the salesman's book that I never used.", "sad"]
      ],
      go: "caught_ask"
    },
    found_no: {
      say: [["professor", "Ah. Where I found you is the last thing that I own, old friend. My price was one small sentence, and you did not pay my price. So I shall keep what I know.", "happy"]],
      go: "caught_ask"
    },
    found_lied: {
      say: [["professor", "Ah. Where I found you is the last thing that I own, old friend. My price was one small sentence. You said the sentence, and then you took the sentence back. So I shall keep what I know.", "happy"]],
      go: "caught_ask"
    },
    // Only in the true ending: the Professor tells one true thing, and Bosco proves it.
    found: {
      cam: "two",
      say: [
        ["professor", "You told seven traders the truth about yourself, and the truth could have cost you this market. I have never told anybody a truth that could cost me. I shall try, once.", "thinking"],
        ["professor", "I found you at a bus station, in the rain. You were teaching bitcoin to four people and a goat, and nobody was listening. I listened for an hour. Then I offered you a lift. Your name was already written under your arm, and I never asked you what it meant.", "neutral"],
        ["professor", "You were telling the truth about bitcoin, and nobody listened to you. I had the voice that people listen to. So I painted out the bottom half of your B, and I put my voice inside you."],
        ["STATIC", "A bus station, and rain. It is not the rain on the lid of the box. It is older rain."],
        ["*", "On the front of the coffee lorry, Bosco stops peeling his onion."],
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
        ["*", "\"That is my goat!\" says Bosco. \"It jumped off my lorry in this market a year ago, and I have looked for it every Thursday since.\""],
        ["chiso", "On Thursdays your goat hides under the stage. And it ate the last figure of your telephone number, on your notice. I have fourteen messages for you. Most of them are about bread.", "laugh"],
        ["STATIC", "The goat has one bad ear. You remember that ear. You remember something!"]
      ],
      go: "caught_ask"
    },
    chalk: {
      cam: "wide",
      say: [
        ["kito", "Professor. Your book has names in it, and no sums. Write every name on this blackboard, and beside each name write what you took. Write neatly.", "neutral"],
        ["*", "Bosco climbs down from his lorry, and he walks behind the Professor as far as the blackboard. Mzee Kito puts the chalk into the Professor's hand."],
        ["professor", "I can't possibly remember every sum.", "sad"],
        ["sunday", "We can.", "neutral"],
        ["*", "So the people say their names and their sums, one at a time, and the Professor writes. Graça corrects his spelling of \"linen\"."],
        ["njeri", "And write \"four hundred sats, for mangoes\" under \"paid\". That will be a short list.", "busy"]
      ],
      go: "sums"
    },
    sums: {
      say: [
        ["*", "The people who paid a fee tonight take their banknotes back out of the cash box. A bag of money is found in the Professor's van. The bag holds much less money than the Professor took, and Spéciose shares it out by the names on the blackboard."],
        ["*", "Chisomo picks up his two banknotes from the stage. He unfolds them, and he lays them with the money that Spéciose is sharing out. Nobody cheers. A woman finds her own name on the blackboard, and she touches it."],
        ["sunday", "My savings circle meets again on Friday, and it will have a thirteenth chair. Adjoa, the first month's money goes home with you, for Esi's school fees.", "proud"],
        ["*", "Baba Tunde nods. Adjoa looks at Sunday for a long time."],
        ["adjoa", "You have not sat on my bench for a year, Sunday. Come tomorrow.", "neutral"],
        ["*", "Adjoa has carried a plate of rice across from her chop bar. She puts the plate down in front of the Professor."],
        ["adjoa", "Eat. Then you will wash my bowls, all twenty-nine.", "neutral"]
      ],
      go: "night"
    },
    night: {
      cam: "wide",
      say: [
        ["*", "Somebody turns the music on. At Adjoa's chop bar, the Professor is washing bowls with his yellow sleeves rolled up, and Chisomo is counting the bowls."],
        ["*", "Njeri puts a bag of onions into your hands. \"Hold this,\" she says. Adjoa points at her bench. \"PoWBoT. Sit.\""],
        ["HYPE", "May I say one thing? It is a nice evening. I checked."]
      ],
      go: "night_ask"
    },
    night_ask: {
      ask: [
        { t: "[Read the bottom of Mzee Kito's blackboard]", if: "fin.lied", once: true, go: "board_lie" },
        { t: "[Go home to Ziada's bench]", go: "bench" }
      ]
    },
    board_lie: {
      say: [
        ["*", "At the bottom of the blackboard, Mzee Kito has written your sentence: \"I was never the Professor's robot.\" He has drawn a line through your sentence, and beside it he has written: \"Corrected by the robot himself.\""],
        ["*", "Under your sentence are two sentences of the Professor's: \"I never saw PoWBoT before tonight.\" and \"Yes, he was my robot.\" Mzee Kito has drawn no line through either sentence. Beside the two sentences he has written a large question mark."]
      ],
      go: "night_ask"
    },

    // ---- The next morning ----
    bench: {
      cam: "two",
      say: [
        ["*", "It is the next morning, at Ziada's bench. The bread man puts three loaves on the bench."],
        ["*", "Ziada holds out her phone, to pay him in sats. The bread man looks at her phone for a long time. Then he takes a phone out of his own pocket, and he lets her pay."],
        ["*", "\"Pay me for two loaves,\" says the bread man. \"I dropped one of your loaves on the morning this robot woke.\" He looks at you. \"Good morning,\" he says."],
        ["ziada", "PoWBoT, give me your loose screw. My chair needs it more than you do.", "neutral"],
        ["-", "screw"],
        ["*", "Ziada turns the screw into the leg of her chair, and she sits down. The chair does not rattle."],
        ["ziada", "And you have never paid me for the mending. Here is my bill.", "neutral"]
      ],
      phone: { kind: "invoice", to: "Ziada, the Mender", for: "1 robot, mended", sats: 1, ok: true, paid: "bench_paid", refused: "bench_refused" }
    },
    bench_refused: {
      say: [["ziada", "You refuse a bill for one sat? Then you owe me one sat, and I will write it in my book.", "laugh"]],
      go: "sticker"
    },
    bench_paid: {
      say: [["ziada", "One sat. You have paid for your own mending, so you are nobody's robot now. Your loan is still in my book.", "neutral"]],
      go: "sticker"
    },
    sticker: {
      say: [
        ["*", "Ziada presses an orange sticker onto the front of her own bench."],
        ["ziada", "What will you do today? There is another market, one day down the road. And I have a kettle that leaks, and nobody to hold it.", "thinking"]
      ],
      go: "sticker_ask"
    },
    sticker_ask: {
      ask: [
        { t: "Ziada. Why did you tell me that you did not know what I was?", if: "fin.blind", once: true, go: "why_lied" },
        { t: "I would like to hold the kettle.", go: "kettle" },
        { t: "I will go to the other market, after breakfast.", go: "road" },
        { t: "I don't know yet.", go: "unsure" }
      ]
    },
    // Only for the robot who learned what he was on the stage.
    why_lied: {
      say: [
        ["ziada", "I wanted you to be able to say \"I don't know\" to seven traders, and to be telling the truth. So I told the lie, and you did not have to.", "sad"],
        ["ziada", "I meant to show you the tin when the seventh stall had its sticker. But you did not come back to my bench before the evening, and the Professor spoke first. I am sorry, PoWBoT."]
      ],
      go: "sticker_ask"
    },
    kettle: {
      say: [["ziada", "Good. I will talk to you while I work. This time you can answer.", "happy"]],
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
        ["*", "The Professor writes every payment in his thick book. \"On Saturday,\" he tells each person, \"when the accounts are open.\""],
        ["*", "\"Move your lorry, Bosco,\" says Njeri, behind the crowd. \"I sent for you to keep that white van in this market. But PoWBoT is waving, and PoWBoT does not lie.\""],
        ["*", "Bosco drives his coffee lorry out of the white van's way."],
        ["*", "Chisomo has a folded banknote in his hand. He looks at you for a long time. Then he puts the banknote back into his pocket."],
        ["*", "Ziada stands in front of the stage with the tin under her arm. She does not open the tin. Before the table closes, she goes home."],
        ["HYPE", "Everybody is happy! Listen to them! Why do I feel so bad?"]
      ],
      go: "dawn"
    },
    dawn: {
      cam: "wide", set: ["fin.dawn", "story.knows"],
      say: [
        ["*", "It is the next morning. The Professor's white van has gone, and the cash box has gone with it. He did not tell you where he found you. A paper is pinned to the empty table: \"BACK ON SATURDAY WITH YOUR MONEY.\""],
        ["*", "The Professor's orange robot is still on its box. \"Trust the rain!\" it says, and it waves at the empty market."],
        ["njeri", "He will not come back on Saturday. A year ago he said \"thirty days\", and he was gone in three weeks.", "busy"],
        ["*", "Njeri says it to her customer, and she does not look at you. Nobody in the market has spoken to you this morning."],
        ["*", "At her bench, Ziada is not humming. A tin stands open on the bench. In the tin lie a tape player, and a metal plate with three screws."],
        ["ziada", "This tape player was screwed into your chest a year ago, PoWBoT, and it lifted your arm for the Professor. Last night no tape player lifted your arm. You lifted your arm yourself.", "sad"],
        ["ziada", "And I stood in front of the stage with this tin under my arm. I did not want to speak for you, as the tape player spoke for you. So I waited, and Adjoa paid. I was wrong to wait."]
      ],
      ask: [
        { t: "I will tell them today. All seven traders, and everybody who paid.", go: "late" },
        { t: "Nobody has said that last night was my fault. Can we not leave things as they are?", once: true, go: "late_no" }
      ]
    },
    late_no: {
      say: [["ziada", "I left things as they were for four months, and you see where we are standing. No, PoWBoT.", "sad"]],
      go: "dawn_ask"
    },
    dawn_ask: {
      ask: [{ t: "I will tell them today. All seven traders, and everybody who paid.", go: "late" }]
    },
    late: {
      cam: "wide",
      say: [
        ["*", "You go from stall to stall. You tell seven traders what you were, and what you did on the stage. It takes all day."],
        ["*", "Sunday does not shout. He goes on sweeping, and he does not look up. Adjoa does not tell you to sit. Njeri serves the customer behind you."],
        ["*", "By evening the orange stickers are still on the seven stalls. Nobody has taken a sticker down. Nobody has paid in sats today."],
        ["ziada", "Give me your loose screw.", "neutral"],
        ["-", "screw"],
        ["*", "Ziada puts the screw back into the tin, beside the plate, and she ties the tin shut with wire."],
        ["ziada", "The screw stays in this tin until the market trusts you again. Tomorrow you begin with Njeri. Greet her, hold a bag open, and don't talk.", "neutral"],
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
        ["*", "The blackboard is still here, under a sheet of plastic. Every name is on it, with the money that the Professor still owes."],
        ["*", "The Professor's orange robot stands at Mulenga's stall now. Mulenga says that it will make a good radio."]
      ],
      end: true
    },
    // The robot who said the Professor's sentence and took it back. His sentence stays on the blackboard.
    epilogue_lied: {
      say: [
        ["*", "The stage has been swept. The police came on the first bus, and they took the Professor away. Adjoa says that he left nine bowls unwashed."],
        ["*", "The blackboard is still here, under a sheet of plastic. Every name is on it, with the money that the Professor still owes. At the bottom is your own sentence, with a line through it: \"I was never the Professor's robot.\""],
        ["*", "The Professor's orange robot stands at Mulenga's stall now. Mulenga says that it will make a good radio."]
      ],
      end: true
    },
    epilogue_true: {
      say: [
        ["*", "The stage has been swept. The police came on the first bus, and they took the Professor away. Adjoa says that he left nine bowls unwashed."],
        ["*", "The blackboard is still here, under a sheet of plastic. Every name is on it, with the money that the Professor still owes."],
        ["*", "Somebody has crossed out the word LOST on the goat notice, and has written FOUND. The goat has eaten one more corner of the notice."],
        ["STATIC", "Four people and a goat, at a bus station, in the rain. This morning you remembered a thing that nobody has told you. The bus was blue."]
      ],
      end: true
    },
    epilogue_secret: {
      say: [
        ["*", "The stage is empty. The Professor's orange robot is still on its box. Its batteries have run down, and its arm has stopped half way up."],
        ["*", "The paper on the table says: \"BACK ON SATURDAY WITH YOUR MONEY.\" Three Saturdays have gone by."],
        ["STATIC", "You remember that evening. You remember all of it."]
      ],
      end: true
    }
  }
});
}
