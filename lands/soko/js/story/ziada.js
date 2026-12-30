// Ziada, the Mender: the prologue on her bench, then hints, two corrections and the lesson about signatures.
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
    // ---- The safety net: nobody is ever too poor to finish ----------------------------------------------------------
    float: {
      sats: 6000,
      say: [
        ["*", "Ziada holds out her hand for your phone, looks at what's left on it, and breathes out through her nose."],
        ["ziada", "I lent you that to trade with, not to shower on people. Here. Six thousand. It goes in the book.", "wary"],
        ["HAGGLE", "There is a book. The book has a page with our name on. I'd stop turning pages."]
      ],
      go: "again"
    },

    // ---- The cold open -------------------------------------------------------------------------------------------
    dark: {
      cam: "close",
      say: [
        ["*", "Rain, on the lid of a box. Then no rain, for a long time."],
        ["*", "You're a robot, and you've been switched off. This is what you dream about."],
        ["*", "Now the lid comes off. Warm light. Somebody is mending you, with a very steady hand."],
        ["*", "She's humming."],
        ["UBUNTU", "It's all right. People don't hum over a thing they mean to break."]
      ],
      ask: [
        { t: "[Listen to the humming.]", go: "hum" },
        { t: "[Try to move an arm.]", go: "arm" },
        { t: "[Say hello, as loudly as you can.]", go: "hello", set: ["ziada.hello"] }
      ]
    },
    hum: {
      say: [
        ["*", "An old tune, taken slowly. It climbs, gets to a difficult part, and stops there."],
        ["ziada", "You went warm just now. So you're in there.", "thinking"]
      ],
      go: "eyes"
    },
    arm: {
      say: [
        ["*", "Something of yours swings out and hits something of hers. A tin goes over. It takes a long time to finish going over."],
        ["ziada", "I spent an hour sorting those. Good morning.", "neutral"]
      ],
      go: "eyes"
    },
    hello: {
      say: [
        ["*", "'HELLO, WINNERS!' It comes out like a spoon in a bucket, and you have no idea why you said it. The humming stops."],
        ["ziada", "Say that again and the battery comes out.", "angry"],
        ["UBUNTU", "The noise didn't bother her. That word did. She's heard it before, from someone she'd rather not think about."]
      ],
      go: "eyes"
    },
    eyes: {
      cam: "two",
      say: [
        ["*", "Light arrives, in far too many pieces. They settle into a woman with a magnifier strapped to her forehead. Behind her, roofs, poles, folded awnings, and a sky that hasn't picked a colour yet."],
        ["ziada", "Ziada. They call me the Mender. You've been on my bench four months and awake for one minute, so don't rush."],
        ["ziada", "This was left over.", "thinking"],
        ["*", "She is holding up a small brass screw."],
        ["you", "Left over from where?"],
        ["ziada", "There's always one. Now. What do you call yourself?"]
      ],
      ask: [
        { t: "PoWBoT.", go: "name_yes" },
        { t: "I don't know. Is it written on me somewhere?", go: "name_no" },
        { t: "They call me... The Future.", go: "name_future" }
      ]
    },
    name_yes: {
      say: [["ziada", "It's stamped under your arm. I wanted to see if you knew without looking.", "happy"]],
      go: "memory"
    },
    name_no: {
      say: [
        ["*", "She lifts your left arm and reads the underside."],
        ["ziada", "PoWBoT. Capitals all over the place, like a ransom note.", "laugh"]
      ],
      go: "memory"
    },
    name_future: {
      say: [["ziada", "The future was in last week. It needed a new fan belt. It says PoWBoT under your arm, so we'll go with that.", "neutral"]],
      go: "memory"
    },
    memory: {
      say: [
        ["ziada", "And what do you remember, PoWBoT?", "thinking"],
        ["*", "You look. Rain, and the inside of a box. Before that there's a hole in your memory, more than a year wide."]
      ],
      ask: [
        { t: "Rain on a box. That's all I have.", go: "mem_true" },
        { t: "I am working perfectly.", go: "mem_fine" },
        { t: "Why? Is there something I should remember?", go: "mem_why" }
      ]
    },
    mem_true: {
      say: [["ziada", "Good. I can mend a machine that says 'I don't know'. The other kind I end up hitting.", "happy"]],
      go: "bread"
    },
    mem_fine: {
      say: [["ziada", "There's a hole in your memory I could post a loaf through. Don't start by lying to your mechanic.", "wary"]],
      go: "bread"
    },
    mem_why: {
      say: [
        ["*", "She picks up a screwdriver and wipes it."],
        ["UBUNTU", "That screwdriver was already clean."]
      ],
      go: "bread"
    },
    bread: {
      say: [
        ["*", "A bicycle bell. A man with a tower of loaves strapped behind him leans over and puts two on the bench, still riding, as he must do every morning."],
        ["*", "Then he sees your face, and forgets to pedal."],
        ["*", "'You should have left that thing in its crate,' he tells Ziada. He looks at the two loaves. He takes one back."],
        ["UBUNTU", "That was fear. Your face cost him something once, and it was more than bread."]
      ],
      ask: [
        { t: "What is wrong with my face?", go: "mirror" },
        { t: "Sir! You have forgotten your payment!", go: "calling" },
        { t: "He recognised us! We're FAMOUS!", as: "HYPE", go: "famous" }
      ]
    },
    calling: {
      say: [
        ["*", "He pedals faster. A loaf leaves the tower and rolls under a cart, where a goat has clearly been waiting for this."],
        ["ziada", "You meant that kindly. He won't have heard it that way.", "sad"]
      ],
      go: "mirror"
    },
    famous: {
      say: [["ziada", "Yes. Hold on to that thought for as long as you can.", "sad"]],
      go: "mirror"
    },
    mirror: {
      cam: "close",
      say: [
        ["*", "She unhooks a motorbike mirror from the wall. White shell. A seam of fresh weld. And in the middle, where a face goes, a gold coin with you looking out of it."],
        ["HYPE", "Oh, we are GORGEOUS."],
        ["ziada", "That's bitcoin, that sign. The people who use it never got as far as this market. Crypto got here first, a bit more than a year ago, on the stage up at the top.", "neutral"],
        ["ziada", "White suit. Called himself the Professor. He had his own crypto coin, Golden Block. 'The next bitcoin, only faster.' Hand him your money, and it would double every thirty days."],
        ["ziada", "He had a robot next to him. White shell, gold coin for a face. It waved.", "sad"]
      ],
      go: "saturday"
    },
    saturday: {
      say: [
        ["HYPE", "Doubles every thirty days. I mean. As a LINE..."],
        ["ziada", "He paid the first people with the next people's money, so everyone had a cousin who'd seen it work. Three weeks. The third Saturday was the biggest. On Sunday the stage was empty."],
        ["ziada", "And there was no bitcoin in it anywhere, only the word. He took cash and mobile money. His coin was numbers he typed on a web page.", "angry"]
      ],
      ask: [
        { t: "Was it me?", go: "wasitme" },
        { t: "What did he take from you?", go: "lost" }
      ]
    },
    lost: {
      say: [
        ["ziada", "Nothing. I'd just bought a water pump that didn't work. People tell me I was wise. I was broke.", "laugh"],
        ["UBUNTU", "Ask her the other question. You're putting it off."]
      ],
      ask: [{ t: "Was it me?", go: "wasitme" }]
    },
    wasitme: {
      say: [
        ["ziada", "I don't think so.", "thinking"],
        ["ziada", "I found you four months ago, in a crate of scrap by the gate. Switched off, no papers. Where you were before that, I can't say. So I don't think so, I can't prove it yet, and I won't tell anyone I can."],
        ["*", "You search your memory for a stage. There isn't one. There's only the hole, and a stage would fit in it."]
      ],
      ask: [
        { t: "There's a hole in my memory where it could be.", go: "why", set: ["ziada.hole"] },
        { t: "Then why did you wake me up?", go: "why" }
      ]
    },
    why: {
      say: [
        ["ziada", "I'd rather you knew that than were sure of yourself. The last one was sure of himself.", "neutral"],
        ["ziada", "I woke you because he broke more than the money. Crypto got here first, so out there it's all one word now. Say 'bitcoin' and they hear him, and the shutters come down."],
        ["LEDGER", "They are not one word. Bitcoin has no owner. Golden Block had one, and he had a suitcase."],
        ["ziada", "Good. Now go and say that to seven people who watched him do it. Every one of them will ask you what makes yours different, and every one will ask it another way."],
        ["ziada", "A few of them could use it. A few might not. I want them to decide with the shutters up."],
        ["ziada", "First, what you'll be asked before breakfast. How much bitcoin does a woman need, to buy a tomato with it?", "thinking"]
      ],
      ask: [
        { t: "One! A whole shining one!", as: "HYPE", go: "whole" },
        { t: "A piece of one. How small do the pieces get?", go: "pieces" },
        { t: "I have the face for it, and I don't know.", go: "pieces" }
      ]
    },
    whole: {
      say: [
        ["LEDGER", "That would be the dearest tomato in the history of agriculture."],
        ["ziada", "And that's why half this market thinks it's for rich people. Listen.", "neutral"]
      ],
      go: "pieces"
    },
    pieces: {
      learn: ["sat", "crypto"],
      say: [
        ["ziada", "A bitcoin breaks into a hundred million pieces. One piece is a sat. You pay in sats, and nobody has to own a whole anything."],
        ["*", "She taps your chest plate."],
        ["ziada", "There are twenty-one thousand sats in the wallet in there. They came out of my tin. It's no fortune, and it's no gift either.", "neutral"],
        ["LEDGER", "A loan, then. I'll write it down."]
      ],
      go: "task"
    },
    task: {
      say: [
        ["ziada", "Seven stalls hold this place up. Njeri, Vusi, Adjoa, Sunday, Graça, Mulenga, Spéciose. When those seven do a thing, everyone else is doing it by Friday."],
        ["ziada", "If one of them decides to take sats, they'll hang a lantern by the stall. I'd like to see seven. I'd rather see four honest ones."],
        ["ziada", "So answer what they ask. And when you tell somebody wrong, and you will, find out what's right, walk back and say so. He never did that. Nobody could mistake you for him while you're doing it.", "thinking"],
        ["LEDGER", "I'll keep a page in the notebook for things we got wrong."],
        ["HYPE", "One page! He says ONE PAGE!"]
      ],
      ask: [
        { t: "And when they ask if it was me?", go: "ask_me" },
        { t: "What if they have no use for me?", go: "ask_use" },
        { t: "Seven lanterns by lunch. Easy.", as: "HYPE", go: "ask_lunch" }
      ]
    },
    ask_me: { say: [["ziada", "Tell them what you know, which is rain and a box. It's thin, but it's yours."]], go: "out" },
    ask_use: { say: [["ziada", "Then you'll have found out, and you'll carry something heavy for them, and they'll have had one visitor with that face who took no for an answer.", "happy"]], go: "out" },
    ask_lunch: { say: [["ziada", "He was quick too.", "wary"], ["HYPE", "...Seven by a reasonable hour."]], go: "out" },
    out: {
      cam: "wide",
      say: [
        ["*", "She kicks the clamp. Your wheels touch the ground, and find it has opinions. The first sun comes over the roofs and somebody's radio starts mid-song."],
        ["ziada", "Mzee Kito is under the baobab, if you want history. Chisomo will find you whether you want it or not. Njeri's to the left, and she's too busy to hate you for long."],
        ["*", "She puts the brass screw in her top pocket and starts humming again. It stops in the same place."]
      ],
      go: "awake"
    },
    awake: {
      set: ["story.awake"],
      say: [["UBUNTU", "Go on, then. Slowly. Let them see you coming."]],
      end: true
    },

    // ---- The bench, afterwards -------------------------------------------------------------------------------------
    one: {
      say: [
        ["ziada", "I can see a lantern from here. I had to put my long glasses on, in case it was a fire.", "happy"],
        ["ziada", "Don't grin. You can't, but I can tell when you're trying."]
      ],
      go: "again"
    },
    again: {
      say: [["ziada", "Talk. My hands don't need my ears.", "busy"]],
      ask: [
        { t: "Who should I go and see?", if: "count.onboard < 7", go: "who" },
        { t: "I told Sunday I'm the real one, and to trust me.", if: "bad.bb.trustme && !fixed.bb.trustme", go: "fix_trustme" },
        { t: "I told Mulenga that mining uses hardly any energy.", if: "bad.bb.waste && !fixed.bb.waste", go: "fix_waste" },
        { t: "Graça made his suit. She still has his measurements.", if: "clue.graca", once: true, go: "c_graca" },
        { t: "Mulenga says the robot was a tape deck.", if: "clue.mulenga", once: true, go: "c_mulenga" },
        { t: "The speakers were Vusi's. He thinks that makes him part of it.", if: "clue.vusi", once: true, go: "c_vusi" },
        { t: "Sunday brought eleven friends in with him.", if: "clue.sunday", once: true, go: "c_sunday" },
        { t: "He tried to borrow the co-op's box.", if: "clue.speciose", once: true, go: "c_speciose" },
        { t: "Njeri never went to the stage. It bothers her.", if: "clue.njeri", once: true, go: "c_njeri" },
        { t: "Adjoa told me something. It isn't mine to repeat.", if: "clue.adjoa", once: true, go: "c_adjoa" },
        { t: "Did you find where that screw goes?", if: "!story.done", once: true, go: "screw" },
        { t: "[Leave her to it.]", go: "end" }
      ]
    },
    screw: {
      say: [
        ["ziada", "No, and I've had your diagrams out twice. Does anything rattle?", "thinking"],
        ["LOCK", "Everything rattles. I assumed that was us."]
      ],
      go: "again"
    },
    who: {
      say: [["ziada", "Any order. They'll have heard about you before you arrive, so there's no use sneaking."]],
      ask: [
        { t: "Njeri, vegetables.", if: "!onboard.njeri", go: "h_njeri" },
        { t: "Vusi, the shop and grill.", if: "!onboard.vusi", go: "h_vusi" },
        { t: "Adjoa, the chop bar.", if: "!onboard.adjoa", go: "h_adjoa" },
        { t: "Sunday, the barber.", if: "!onboard.sunday", go: "h_sunday" },
        { t: "Graça, the tailor.", if: "!onboard.graca", go: "h_graca" },
        { t: "Mulenga, phones and radios.", if: "!onboard.mulenga", go: "h_mulenga" },
        { t: "Spéciose, up on the coffee terrace.", if: "!onboard.speciose", go: "h_speciose" },
        { t: "Something else.", go: "again" }
      ]
    },
    h_njeri: { say: [["ziada", "She already takes mobile money and it works. So don't tell her it doesn't. Find out what it costs her and whether she minds."]], go: "who" },
    h_vusi: { say: [["ziada", "He sold card machines for years, so he knows every trick a payment can play on a shop. Ask before you explain. He'll enjoy it more, and you'll learn something."]], go: "who" },
    h_adjoa: { say: [["ziada", "She has watched prices climb for forty years with a spoon in her hand. Don't bring her good news. She'll want to know what happens in a bad month.", "thinking"]], go: "who" },
    h_sunday: { say: [["ziada", "Your face is the last one he wants in his mirror. He'll shout. Stay in the chair. Everyone else around here went quiet on him, and that was worse.", "sad"]], go: "who" },
    h_graca: { say: [["ziada", "Her son works over the border and sends money home. Ask what reaches her, and how long it takes. Then stop talking."]], go: "who" },
    h_mulenga: { say: [["ziada", "He'll ask who is in charge of bitcoin and wait for you to make up a company. He's an engineer. 'I'll find out' is an answer he respects."]], go: "who" },
    h_speciose: { say: [["ziada", "Three padlocks, one box, forty-one families. Before she asks what bitcoin is, she'll ask who is holding it. You should know that before you climb the steps."]], go: "who" },

    fix_trustme: {
      fix: "bb.trustme",
      say: [
        ["ziada", "Oh, PoWBoT. What do you suppose the other one would have told him?", "sad"],
        ["you", "I'm the real one. Trust me."],
        ["ziada", "Word for word. A face can be copied with a tin of paint. If you want him to believe you, give him something he can test when you're out of the room."],
        ["ziada", "Go and tell him you had no right to ask for that. I may have the other half of the answer for you, but I want three lanterns up first. I don't hand it to anyone in a hurry.", "thinking"]
      ],
      go: "again"
    },
    fix_waste: {
      fix: "bb.waste",
      say: [
        ["ziada", "You said that to a man who has worked in a power station.", "laugh"],
        ["ziada", "It uses as much electricity in a year as some whole countries. People argue over the exact figure, and nobody honest puts it at 'hardly any'."],
        ["LEDGER", "Correct. I tried to say so. I was shouted over by a colleague."],
        ["ziada", "Some of that power had no other buyer. Some of it is coal. The spending is what makes the record so dear to forge, and whether it's worth it is a fair thing to argue about. He can only argue if you give him the real price."]
      ],
      go: "again"
    },
    c_graca: { say: [["ziada", "Has she! He can change his name on the bus. Changing his inside leg would take a surgeon.", "laugh"]], go: "again" },
    c_mulenga: {
      say: [
        ["ziada", "Does he have it? The tape itself?", "thinking"],
        ["*", "She has put her screwdriver down. You haven't seen her do that before."],
        ["ziada", "I've been in every corner of you. There isn't a tape deck, and there never was a bracket for one. That's not proof. It's the best thing I've heard since Tuesday, though."]
      ],
      go: "again"
    },
    c_vusi: { say: [["ziada", "I mended one of those speakers for him the week before. So that's two of us.", "sad"]], go: "again" },
    c_sunday: { say: [["ziada", "Nine of them went a year without walking past his door. The other two come in for haircuts they don't need, and never say what it's about.", "sad"]], go: "again" },
    c_speciose: { say: [["ziada", "I made the hinges for that box. People admired the hinges. It was the arguing about keys that saved it.", "proud"]], go: "again" },
    c_njeri: { say: [["ziada", "So that's what it is. I thought she was cross with me.", "thinking"]], go: "again" },
    c_adjoa: {
      say: [
        ["ziada", "Then don't."],
        ["*", "She goes on working. After a while she nudges the good stool towards you with her foot."]
      ],
      go: "again"
    },

    // ---- The key ---------------------------------------------------------------------------------------------------
    sig: {
      cam: "two",
      say: [
        ["ziada", "Sit. Three lanterns. I've been wanting to show you this, and I wanted you to have a reason to use it well.", "proud"],
        ["*", "She turns a cracked tablet round. On it, a date, and a line of letters and numbers that looks like a cat crossed the keyboard."],
        ["ziada", "The first time you were ever switched on, you made yourself a secret number. A private key. It's in you now. It has never left."],
        ["LOCK", "It has NEVER left. I sleep on it."],
        ["ziada", "This is its other half, the public key. Your builders published it, with a date, long before Golden Block. Anyone may have it."]
      ],
      ask: [
        { t: "So I show people the secret number, and they know it's me.", go: "sig_no" },
        { t: "What does one half do without the other?", go: "sig_yes" }
      ]
    },
    sig_no: {
      say: [
        ["LOCK", "NO. No! Absolutely not! I'm shutting the lid!"],
        ["ziada", "Show it once and anybody can be you. You use it, and you keep it to yourself.", "wary"]
      ],
      go: "sig_yes"
    },
    sig_yes: {
      learn: ["signature"],
      say: [
        ["ziada", "Give me any sentence. You sign it with the private half. I check it with the public half. If it fits, whoever signed had your key. Change one letter of the sentence and it won't fit any more."],
        ["ziada", "Bitcoin moves the same way. Nobody at a desk looks at your face. The key signs, and everyone can check."],
        ["STATIC", "So there is a part of us that was there before the hole."],
        ["ziada", "It proves which machine you are. It won't prove you're good, or where you were on a Saturday. Don't let anyone sell it to you as more than that.", "thinking"]
      ],
      go: "again"
    },
    eve: {
      say: [
        ["ziada", "Seven. I counted from the roof, and then I came down and went up again.", "proud"],
        ["ziada", "Now listen. There's a van behind the stage. Someone's hired the speakers. And there's something under a cloth, about your height.", "wary"],
        ["LOCK", "I have been waiting for this my entire life, which I'm told is mostly rain."]
      ],
      ask: [
        { t: "I'm going up there.", go: "eve_go" },
        { t: "Before that, I wanted to talk.", go: "again" }
      ]
    },
    eve_go: { say: [["ziada", "I'll shut the bench. Don't make a speech, he's better at those. You know people. He only knows customers.", "thinking"]], end: true },
    after: {
      say: [
        ["*", "The bench has a lantern of its own now. Under it, a queue: a fan, two radios, and a boy holding a shoe."],
        ["ziada", "I don't do shoes. Come here, let me see the shoe.", "busy"]
      ],
      end: true
    }
  }
});
