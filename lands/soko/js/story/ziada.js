// Ziada, the Mender. PoWBoT wakes on her bench. She has known since the day she opened his box that he was the
// Professor's robot, and she tells him "I don't know". When three stickers are up she has him sign for his mending,
// and then he finds the tin. On the last evening, her bench is where the player hears what is still undone.
{
  const TRADERS = ["njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose"];
  const TOLD = TRADERS.map(t => "told." + t).join(" && ");
  // Keep in step with PEACE in professor.js: the four traders who send PoWBoT away, and have taken him back.
  const PEACE = "seen.njeri.back && seen.vusi.back && seen.adjoa.back && seen.sunday.after_told";
  const WRONG = ["free", "anon", "late", "refund", "offline", "up", "allin", "zero", "trustme", "double", "bank", "legal", "crime", "company", "waste", "screenshot", "lost", "ban"].map(b => "bad.bb." + b).join(" || ");
SK.story.add("ziada", {
  start: [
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
    // ---- Waking up. The four lines of `dark` play over the four dream films, in this order (js/mind.js) -------------
    dark: {
      cam: "close",
      say: [
        ["*", "It is dark. Rain falls on the lid of a box. You are inside the box."],
        ["*", "Light comes through the cracks in the box, and goes away again. Many days go by. One night the box moves. The next night it moves again."],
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
        ["ziada", "The B on your face is the sign for bitcoin. Bitcoin is money that people send from phone to phone. The Professor stood a robot with that B beside him, so that Golden Block would look like bitcoin. Now people here call both by one name, crypto, and they refuse both."]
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
        ["ziada", "Four months ago somebody left a box at my gate in the night. You were in the box, under a heap of scrap, with one small light on under your arm."]
      ],
      go: "test"
    },
    test: {
      say: [
        ["ziada", "Seven traders saw the Professor's robot from close by. I have asked every one of the seven to come to this bench and look at you. Not one has come.", "thinking"],
        ["ziada", "So you will go to the traders. They don't want to look at your face, but a trader will always look at a customer. Buy one thing from each of the seven traders, and let them look."]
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
        ["ziada", "This phone is yours now. It has a wallet on it. A wallet is an app for paying people in sats, and for being paid. There are twenty-one thousand sats in the wallet.", "neutral"],
        ["ziada", "Today those sats buy about five hundred tomatoes. Next month they may buy more tomatoes, or fewer, and nobody can tell you which."],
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
        ["ziada", "Lorry drivers pay me in sats, because the phone money of their own countries does not work on this side of the border. But nobody in this market takes sats. I can't spend my sats here, even on a loaf.", "sad"],
        ["ziada", "One driver left me a roll of these stickers. In his town, a shop that takes bitcoin puts this sticker on its door. Chisomo keeps the roll. He is the boy who sells airtime for people's phones. On the day seven stalls have a sticker, I will hold out my phone to the bread man again."],
        ["*", "Ziada undoes a clamp. Your wheels touch the ground. One wheel goes left, and the other wheel goes right."],
        ["ziada", "Your wheels are new. They will learn. Go to Njeri first. She sells vegetables, and her stall is the nearest. Greet her before anything else. \"Greet first, then business\" is painted on a wall of this market, and people here keep that rule.", "happy"],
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
        { t: "Graça made the Professor's suit. She still has his measurements.", if: "clue.graca", once: true, go: "c_graca" },
        { t: "Mulenga says the robot on the stage was a tape player.", if: "clue.mulenga && !story.knows", once: true, go: "c_mulenga" },
        { t: "The loudspeakers on the stage were Vusi's.", if: "clue.vusi", once: true, go: "c_vusi" },
        { t: "Sunday brought eleven friends to the Professor.", if: "clue.sunday", once: true, go: "c_sunday" },
        { t: "The Professor wanted the coffee women to put their whole box into Golden Block.", if: "clue.speciose", once: true, go: "c_speciose" },
        { t: "Njeri knew that the Professor was a cheat before anybody else did. She told nobody.", if: "clue.njeri", once: true, go: "c_njeri" },
        { t: "Adjoa told me a secret. I must not tell anybody else.", if: "clue.adjoa", once: true, go: "c_adjoa" },
        { t: "Do you know where this screw goes yet?", if: "!story.knows && !story.done", once: true, go: "screw" },
        { t: "How do you know that bitcoin is not another Golden Block?", once: true, go: "catch" },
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
        ["*", "Ziada puts down her screwdriver."],
        ["ziada", "You can't remember where you were a year ago. So you told Sunday a thing that you can't check. And what did the robot on the stage say, all day long?", "sad"],
        ["you", "Trust the block."],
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
    c_graca: { say: [["ziada", "Does she! A man can change his name. He can't change the length of his arms.", "laugh"]], go: "hub" },
    c_mulenga: {
      say: [
        ["ziada", "Has Mulenga still got that tape?", "thinking"],
        ["ziada", "There is no tape player in you. I can promise you that."]
      ],
      go: "hub"
    },
    c_vusi: { say: [["ziada", "I mended one of those loudspeakers for Vusi, the week before the Professor came. So I also helped to make the Professor loud.", "sad"]], go: "hub" },
    c_sunday: { say: [["ziada", "Nine of those friends have not walked past his door for a year. The other two come for haircuts that they don't need.", "sad"]], go: "hub" },
    c_speciose: { say: [["ziada", "I made the hinges for that box, and everybody praised the hinges. But the money stayed in the box because three women each hold a key.", "proud"]], go: "hub" },
    c_njeri: { say: [["ziada", "So that is why Njeri has been unfriendly to everybody. All year I thought that she was angry with me.", "thinking"]], go: "hub" },
    c_adjoa: { say: [["ziada", "Then don't tell anybody Adjoa's secret. Don't even tell me. Keeping a secret is hard work, and I know it.", "neutral"]], go: "hub" },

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
        ["ziada", "Your phone holds a key. The key is a very long secret number. Each time you paid a trader, the key signed the payment, and that is why nobody else can spend your sats.", "neutral"],
        ["ziada", "The same key can sign a sentence."],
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
        ["*", "A line of letters and numbers appears under the sentence. That line is your signature. Ziada's phone shows a green tick."],
        ["ziada", "My phone has checked your signature, and it fits. My phone never saw your key.", "happy"],
        ["*", "Ziada changes one word on her phone. Now the sentence says: \"PoWBoT owes Ziada for ten mendings.\" Her phone shows a red cross."],
        ["ziada", "You see? I changed one word, and your signature stopped fitting. So I can't cheat you. And nobody can show a sentence and say that you signed it, unless you did.", "laugh"],
        ["ziada", "A voice can be copied. I have heard it done. A signature can't be moved onto other words.", "thinking"],
        ["ziada", "But be careful what a signature shows. It shows whose key signed the sentence. It can't show that the sentence is true."]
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
        ["*", "Then a bright voice says: \"Trust the block!\""],
        ["*", "Your right arm goes up and waves."],
        ["STATIC", "I have heard that voice before. I heard it from inside."],
        ["*", "Under the pump, the hammering has stopped."],
        ["ziada", "That is not the spanner tin.", "sad"]
      ],
      go: "truth"
    },
    truth: {
      cam: "two", set: ["story.knows"],
      say: [
        ["*", "Ziada comes out from under the pump. She sits down on her chair, and the chair rattles."],
        ["ziada", "Four months ago I took the lid off your box. You had no wheels. There was a socket in your back for a cable. That tape player was screwed into your chest, behind that plate.", "sad"],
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
        { t: "You sent me to seven people that I had robbed, and you did not tell me.", once: true, go: "t_angry" },
        { t: "Why did you mend the Professor's robot?", once: true, go: "t_why" },
        { t: "Did I say \"Trust the block\"?", once: true, go: "t_said" },
        { t: "Why did you give me the fourth screw?", once: true, go: "t_screw" },
        { t: "Who left my box at your gate?", once: true, go: "t_gate" },
        { t: "[Put the tape player back in the tin]", go: "away" }
      ]
    },
    t_lie: {
      say: [
        ["ziada", "I lied to you. On your first morning you asked me, \"Was I the robot on the stage?\" and I said, \"I don't know.\"", "sad"],
        ["ziada", "I wanted you to be able to say \"I don't know\" to seven traders, and to be telling the truth. So I told the lie, and you did not have to."]
      ],
      go: "truth_ask"
    },
    t_angry: {
      say: [
        ["ziada", "I did. Be angry with me. You have the right, and I have waited four months for it.", "sad"],
        ["ziada", "But you did not rob those seven people. The Professor robbed them, and he used you to do it. Ask me why I mended you."]
      ],
      go: "truth_ask"
    },
    t_why: {
      say: [
        ["ziada", "I looked inside your head. One cable had been pulled out and tied in a knot. With that knot in your cable, you could not speak, and you could not move one finger by yourself.", "thinking"],
        ["ziada", "Nobody ties a knot in a robot that agrees with him."],
        ["ziada", "So I untied the cable and put it back. I did nothing else inside your head. Everything in your head is yours."],
        ["ziada", "Then I took out the tape player, and I closed the hole in your back. I gave you the wheels from the water pump. The pump was not going anywhere.", "neutral"]
      ],
      go: "truth_ask"
    },
    t_said: {
      say: [
        ["ziada", "The tape said it. You could not say anything. Your cable was in a knot.", "neutral"],
        ["HYPE", "Trust the block. Doubles every thirty days. Oh. I thought that those words were mine."]
      ],
      go: "truth_ask"
    },
    t_screw: {
      say: [
        ["ziada", "Because I could not tell you. So I put one screw of that plate into your hand, where you would see it every day.", "sad"],
        ["ziada", "I hoped that you would ask me about the screw. I was also afraid that you would ask."]
      ],
      go: "truth_ask"
    },
    t_gate: {
      say: [
        ["ziada", "I never found out. That morning there were two lines in the dust, from my gate back towards the stage. Somebody had pulled the box a long way.", "thinking"],
        ["ziada", "The two lines stopped every few steps. The box was heavy for the person who pulled it."]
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
        ["ziada", "One more thing, PoWBoT. The traders remember three things about the Professor's robot. Two men carried it, it had a cable in its back, and it spoke from a tape. I changed all three on this bench.", "sad"],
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
        ["*", "Ziada presses a button on the tape player. Women sing the tune that Ziada hums. The tune stops, and a bright voice says: \"Trust the block!\""],
        ["ziada", "This tape player was screwed into your chest when I found you. You were the robot on the stage. I have known for four months, and I told you that I did not know."]
      ],
      go: "truth_ask"
    },
    eve: {
      cam: "two",
      say: [
        ["ziada", "Seven stickers, and now listen. A man has hired the stage for tonight, and Vusi's loudspeakers. He gave his name as Dr Goodwill. Vusi heard the man's voice on the telephone, and Vusi says that it is the Professor's voice.", "wary"],
        ["ziada", "Two parcels have come for you on the bus, from a friend who gives no name. I think that your friend is coming tonight, and that he is coming for you."],
        ["ziada", "The Professor knows what you were. Whatever this market has not heard from you by tonight, it will hear from him."]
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
        { t: "I have said wrong things about bitcoin, and I have not put all of them right.", if: WRONG, go: "eve_wrong" },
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
    eve_wrong: {
      say: [["ziada", "Then put them right before tonight. Your notebook says who can correct you. Tonight the Professor will say false things about money from the stage. You can't answer him while a false thing of your own is still uncorrected at a stall.", "wary"]],
      go: "eve_ask"
    },
    eve_go: {
      say: [["ziada", "I'll lock up my tools and follow you. I shall stand where you can see me.", "thinking"]],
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
