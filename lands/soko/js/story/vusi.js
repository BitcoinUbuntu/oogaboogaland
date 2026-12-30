// Vusi, spaza shop and grill, South Africa. He sold card machines for eleven years and never answered a shopkeeper straight.
// He still carries the salesman's card: the shopkeeper's questions on the front, the paid answers on the back. PoWBoT reads him both.
SK.story.add("vusi", {
  start: [
    { if: "onboard.vusi && count.onboard >= 6 && seen.vusi.after_mid && !seen.vusi.after_late", go: "after_late" },
    { if: "onboard.vusi && count.onboard >= 3 && seen.vusi.after && !seen.vusi.after_mid", go: "after_mid" },
    { if: "onboard.vusi && seen.vusi.after", go: "after_again" },
    { if: "onboard.vusi", go: "after" },
    { if: "met.vusi", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.vusi"], cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["vusi", "Good morning, good morning! Welcome, my friend. How is business? How are the wheels?", "happy"],
        ["vusi", "Did you hear that? Eleven years of selling card machines. It doesn't wash off.", "laugh"],
        ["vusi", "Go on, then. Sell me something. I will tell you which page of the sales book you are on.", "neutral"],
        ["HYPE", "A salesman! At last, somebody who talks like us."],
        ["HAGGLE", "He will ask what it costs before he asks what it does."]
      ],
      ask: [
        { t: "How many stickers shall I put you down for?", as: "HYPE", go: "p_close", trust: -1 },
        { t: "I would like to buy a pie. I can only pay in sats.", go: "p_pie", trust: 1 },
        { t: "Why is there a card machine on top of your paper plates?", go: "p_machine", trust: 1 }
      ]
    },
    p_pie: {
      say: [["vusi", "You want to buy a pie with money that I don't take. That is not buying, my friend. That is selling, with a pie on top.", "laugh"]],
      go: "crypto"
    },
    p_close: {
      say: [
        ["vusi", "Page two! \"Never ask if. Ask how many.\" I have not heard it done so badly since I trained a man called Gift.", "laugh"],
        ["vusi", "It worked on my own aunt. She still has the machine.", "sad"]
      ],
      go: "crypto"
    },
    p_machine: {
      say: [["vusi", "Because it is heavy, and it is mine. I paid for that machine for thirty-six months. And I had the staff price.", "sad"]],
      go: "crypto"
    },

    // ---- Crypto got here first: what do I get for bringing a friend? -------------------------------------------------
    crypto: {
      say: [
        ["vusi", "First, a salesman's question. The Professor paid a bonus. For every two friends you brought him, he gave you more Golden Block.", "neutral"],
        ["vusi", "A product that pays the customer to find the next customer. I sold rubbish for eleven years, and I never had anything as good as that.", "laugh"],
        ["vusi", "So. I bring you two friends who will take sats. What is my cut?", "thinking"],
        ["LEDGER", "There is no cut. There has never been a cut."]
      ],
      ask: [
        { t: "Bring ten, and we will put your face on a banner!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "I could find you something small, for the first few.", trust: -1, go: "crypto_no" },
        { t: "There must be a cut somewhere. There is always a trick. Don't trust any of it.", as: "FUD", trust: -1, go: "crypto_fud" },
        { t: "Nothing. Nobody pays you to bring people, and nobody pays me.", trust: 1, go: "crypto_yes" }
      ]
    },
    crypto_yes: {
      say: [
        ["vusi", "Nobody pays you. Then who paid for those wheels?", "thinking"],
        ["you", "Ziada. I owe her twenty-one thousand sats."],
        ["vusi", "And what does Ziada get?", "wary"],
        ["you", "The lorry drivers pay her in sats, and she can't spend them here. She wants to buy a pie from you with them."],
        ["vusi", "So Ziada wants to be my customer. I have had worse offers. Come round to this side of the grill.", "neutral"]
      ],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [
        ["vusi", "I have had the banner. My mother still has the banner.", "sad"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [
        ["vusi", "And there it is. The small something comes out of the next man's pocket.", "wary"],
        ["you", "No. I can't. There is nothing to find."],
        ["vusi", "Then why did you offer it? Eleven years, and I still can't answer that about myself.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["vusi", "Ah, the frightened face. We sold insurance on the card machines with that face.", "laugh"],
        ["vusi", "I asked what my cut is."]
      ],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["vusi.crypto"],
      go: "card"
    },
    card: {
      say: [
        ["*", "He takes a worn card out of his shirt pocket and puts it in your hand."],
        ["vusi", "Every salesman carried this card. On the front, what a shopkeeper always asks. On the back, what we were paid to say.", "neutral"],
        ["vusi", "In eleven years I never answered one of them straight. Read them to me, and answer for your sats. If you don't know, say so. That answer is not on the back.", "thinking"]
      ],
      go: "hub"
    },
    again: {
      say: [["vusi", "My friend with the wheels! Come round. The card is waiting.", "happy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Read him the first question on the card]", if: "!vusi.fees", go: "fees" },
        { t: "[Read him the next question on the card]", if: "vusi.fees && !vusi.final", go: "final" },
        { t: "[Read him the last question. It is written in pen]", if: "vusi.final && !vusi.lights", go: "lights" },
        { t: "[Give him back his card]", if: "vusi.lights && !clue.vusi", minTrust: 3, go: "book" },
        { t: "One pie and one coffee, please. I will pay in sats.", if: "clue.vusi", minTrust: 4, go: "pay" },
        { t: "I told Njeri that payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, no questions.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you it works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Take the tongs and mind the grill for him]", if: "trust.vusi < 4", trust: 1, go: "tongs" },
        { t: "[Leave him to his grill]", go: "end" }
      ]
    },
    tongs: {
      say: [["vusi", "A quarter turn. Now leave it. Everybody wants to turn the meat, and the meat wants to be left alone.", "neutral"]],
      go: "hub"
    },

    // ---- The front of the card: what does it cost? -------------------------------------------------------------------
    fees: {
      say: [
        ["you", "\"What does it cost me?\" On the back it says, \"Your customer never sees it.\""],
        ["vusi", "And he never did. The machine took three out of every hundred. Then rent every month, busy or dead. Then the paper roll, which we sold him as well.", "busy"],
        ["vusi", "Now yours. What does it cost me?", "neutral"]
      ],
      ask: [
        { t: "Nothing at all.", go: "fees_nothing" },
        { t: "I don't know all of it. Where would you look?", go: "fees_ask", trust: 1 },
        { t: "The customer pays to send it, and that is small. Your wallet app may charge you. Changing sats into rand costs again.", need: "lightning", go: "fees_full", trust: 2 },
        { t: "Usually less than one in a hundred.", go: "fees_usually" }
      ]
    },
    fees_nothing: {
      say: [["vusi", "Every man who told me \"nothing\" had a \"something\" that he had not come to yet. I was that man. I had the shoes.", "wary"]],
      go: "fees_doors"
    },
    fees_usually: {
      say: [["vusi", "\"Usually.\" That word is on the back of the card as well. Who takes it, and from whom?", "thinking"]],
      go: "fees_doors"
    },
    fees_ask: {
      say: [["vusi", "Now that is an answer I never gave.", "happy"]],
      go: "fees_doors"
    },
    fees_doors: {
      say: [
        ["vusi", "I will tell you how a salesman finds a charge. He stands at every door the money goes through, and he looks for a hand.", "thinking"],
        ["vusi", "The customer's door, when he sends it. My wallet's door. The door where sats turn into rand. Three hands, until somebody shows me fewer."]
      ],
      go: "fees_done"
    },
    fees_full: {
      say: [
        ["*", "He takes the card back and writes on it, with a pen from behind his ear."],
        ["vusi", "Three. Nobody on my side of the counter ever gave a shopkeeper three. Which wallet app takes the least?", "thinking"],
        ["you", "I don't know."],
        ["vusi", "Then I will read the small print of every one of them. I know where they hide it.", "happy"]
      ],
      go: "fees_done"
    },
    fees_done: {
      set: ["vusi.fees"], learn: ["fees"],
      go: "hub"
    },

    // ---- When is it mine, and who can take it back? --------------------------------------------------------------------
    final: {
      say: [
        ["you", "\"When is the money mine?\" On the back it says, \"Three working days.\""],
        ["vusi", "I sell a chicken on Friday night. The money comes on Tuesday. My butcher has never heard of Tuesday.", "neutral"],
        ["vusi", "Then, three months later, a man I have never met tells his bank that he never ate my chicken. The bank takes the money back out of my account.", "angry"],
        ["vusi", "So a customer pays me in sats, and it is wrong. Too much, or a bad pie. What happens?", "thinking"]
      ],
      ask: [
        { t: "The wallet company can cancel it, if you ring them quickly.", go: "final_ring" },
        { t: "You pay them back yourself. A new payment, from you to them.", go: "final_right", trust: 1 },
        { t: "Easy. If it goes wrong, you just reverse it.", if: "!bad.bb.refund && !cleared.bb.refund", bad: "bb.refund", trust: -1, go: "refund_bad" }
      ]
    },
    final_right: {
      say: [["vusi", "So I pay it back because I decide to. Like cash. I open the till, and I put it in her hand.", "thinking"]],
      go: "dlamini"
    },
    refund_bad: {
      say: [
        ["vusi", "Reverse it. Who presses the button? If there is a button, somebody's finger is on it, and I am back with the bank and the chicken.", "angry"],
        ["vusi", "Go and sit in Sunday's chair. Ask the barber how much of that Saturday he could reverse.", "wary"]
      ],
      go: "dlamini"
    },
    final_ring: {
      say: [
        ["vusi", "I have rung those numbers. \"Press one to wait.\"", "laugh"],
        ["you", "No. I was wrong. There is nobody to ring. Once it has come, nobody can pull it back."]
      ],
      go: "dlamini"
    },
    dlamini: {
      say: [
        ["vusi", "If nobody can take it back, that is lovely for the shop. Now come round to the customer's side of my counter.", "thinking"],
        ["vusi", "Mrs Dlamini on my road bought a fridge from a man with a van. The box had bricks in it. Her bank got her money back. If she had paid him in sats, what does she get?", "wary"]
      ],
      ask: [
        { t: "Sellers will be honest, because the system is honest.", go: "dlamini_tech" },
        { t: "She should pay in sats for a pie from you. For a fridge from a man with a van, she should use her card.", go: "dlamini_card", trust: 1 },
        { t: "Nothing, unless the man chooses to pay her back. It is like handing over cash.", go: "dlamini_cash", trust: 1 }
      ]
    },
    dlamini_tech: {
      set: ["vusi.final"], learn: ["final"],
      say: [
        ["vusi", "The bricks were very honest. They weighed exactly what a fridge weighs. She gets nothing, my friend, unless the man with the van feels sorry.", "neutral"]
      ],
      go: "hub"
    },
    dlamini_card: {
      set: ["vusi.final"], learn: ["final"],
      say: [["vusi", "You have just sent a customer to the other product. In my day they took a man's company car away for that.", "laugh"]],
      go: "hub"
    },
    dlamini_cash: {
      set: ["vusi.final"], learn: ["final"],
      say: [["vusi", "Like cash. Then she pays in sats where she knows the seller. She knows where I live.", "thinking"]],
      go: "hub"
    },

    // ---- The question in pen: the dark ---------------------------------------------------------------------------------
    lights: {
      say: [
        ["you", "The last one is written in pen. \"And when the lights go off?\""],
        ["vusi", "I wrote that one myself. On the back is what I used to say. \"In the unlikely event.\"", "neutral"],
        ["vusi", "It is Tuesday night. It is raining, the power is off, and the phone tower has gone quiet. Four people want supper. Go."]
      ],
      ask: [
        { t: "People have sent bitcoin by radio, and by satellite.", go: "lights_radio" },
        { t: "It works with no power and no signal. Nothing can switch bitcoin off.", as: "HYPE", if: "!bad.bb.offline && !cleared.bb.offline", bad: "bb.offline", trust: -1, go: "offline" },
        { t: "Then you take cash until the signal comes back.", go: "lights_cash", trust: 1 }
      ]
    },
    offline: {
      set: ["vusi.lights"],
      say: [
        ["*", "Vusi switches off his phone and puts it on the counter between you."],
        ["vusi", "Go on, then. Make it work.", "wary"],
        ["vusi", "Mulenga ran a power station before he mended radios. Ask him what your bitcoin needs. Then come back and tell me about the dark."]
      ],
      go: "hub"
    },
    lights_cash: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Cash. You came all this way to sell me cash.", "laugh"],
        ["vusi", "My card machine died in the dark as well. The unlikely event came every Tuesday.", "sad"]
      ],
      go: "hub"
    },
    lights_radio: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Lovely. I will tell four people in the rain to come back with a satellite.", "laugh"],
        ["LEDGER", "It is true. It is also no use to a man selling pies."]
      ],
      go: "hub"
    },

    // ---- What falls out of his book ------------------------------------------------------------------------------------
    book: {
      cam: "close",
      say: [
        ["*", "He opens a big book to put the card away. A pink slip falls out of it, and you pick it up."],
        ["you", "\"Hire. One amplifier, two speakers, one microphone. Three weeks. Hirer: Prof.\" After \"Paid\" there is nothing."]
      ],
      ask: [
        { t: "He never paid you.", go: "docket_paid" },
        { t: "[Put the slip back in the book and say nothing]", as: "UBUNTU", go: "docket_quiet", trust: 1 },
        { t: "You hired him those speakers.", go: "docket" }
      ]
    },
    docket_paid: {
      say: [["vusi", "That is what I tell people. \"He robbed me too, you know.\" They nod, and nobody asks what he hired.", "sad"]],
      go: "docket"
    },
    docket_quiet: {
      say: [["vusi", "No. Leave it on the counter. It has been shut in that book for a year.", "neutral"]],
      go: "docket"
    },
    docket: {
      set: ["clue.vusi"],
      say: [
        ["vusi", "I set it up myself. I stood at the back with my thumb in the air, so that he knew they could hear him at the gate.", "sad"],
        ["vusi", "He asked a question. He waited. He let them nod. That is page four of the sales book, and it was my best page."],
        ["vusi", "I stood there thinking, this man is good.", "angry"],
        ["vusi", "His robot never said one word by itself. A cable ran from its back into my amplifier. I plugged it in every Saturday. Turn round.", "thinking"],
        ["*", "You turn round. He looks at your back for some time."],
        ["vusi", "No socket.", "neutral"],
        ["you", "Then it was not me."],
        ["vusi", "My friend, I once sold a machine as new that had been back to the workshop twice. A hole can be closed."]
      ],
      go: "hub"
    },

    // ---- The first payment, and the first refund -----------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["vusi", "Ziada put a wallet on this phone when she mended it. I have never opened it. A salesman knows when he is being sold to.", "neutral"],
        ["vusi", "One pie, one coffee. My board stays in rand. I type the rand, and the phone turns it into sats.", "busy"],
        ["LOCK", "A salesman wrote this bill. Read it twice."]
      ],
      phone: { kind: "invoice", to: "Vusi's Spaza", for: "1 pie, 1 coffee", sats: 1350, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [["vusi", "A refused pie! And no reason given. Even a bank sends a number.", "laugh"]],
      go: "hub"
    },
    paid: {
      say: [
        ["vusi", "It is in? Already? For eleven years I told people \"three working days\".", "happy"],
        ["vusi", "Pie! Mind the gravy.", "busy"],
        ["+", "pie"],
        ["*", "He tips the coffee pot over a cup. One drop comes out."],
        ["vusi", "I have sold you a coffee that I haven't got. Wait. This is the second question on my own card.", "laugh"],
        ["vusi", "There is no button to press. So you make the bill this time, and I pay it.", "thinking"]
      ],
      ask: [
        { t: "Keep it. Call it a tip.", go: "refund_tip" },
        { t: "[Make him a bill for the coffee]", go: "refund" }
      ]
    },
    refund_tip: {
      say: [["vusi", "No. Then you have paid for a coffee that doesn't exist, and I am the Professor with a grill. Make the bill.", "neutral"]],
      go: "refund"
    },
    refund: {
      sats: 476, onboard: true, cam: "wide",
      say: [
        ["*", "Four hundred and seventy-six sats come back to your phone."],
        ["*", "His wall says NO CREDIT TODAY, ASK TOMORROW. Under it he chalks a new line. BAD PIE, MONEY BACK, ASK VUSI."],
        ["vusi", "Chisomo! A sticker, and put it high. If I am selling a thing, I am selling it.", "happy"],
        ["vusi", "PoWBoT. Is that the name? I call everybody \"my friend\". It saves remembering. PoWBoT.", "thinking"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [["vusi", "PoWBoT! Two students paid in sats just now. Then they stood and waited for a paper slip. I said, \"Look at my face. That is your slip.\"", "happy"]],
      go: "after_hub"
    },
    after_again: {
      say: [["vusi", "PoWBoT! The pies are hot.", "happy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["vusi", "On Tuesday night the tower went quiet for two hours. No signal, no sats, and four people with no cash.", "neutral"],
        ["vusi", "I gave credit, PoWBoT. Under my own sign. Three of them have paid me.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["vusi", "I have taken the amplifier out and cleaned it. The speakers too.", "neutral"],
        ["vusi", "If anybody stands on that stage again, he will want sound. This time I will be the one at the switch.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Where do your onions come from?", if: "onboard.njeri", go: "web_njeri" },
        { t: "You have coffee again.", if: "onboard.speciose", go: "web_speciose" },
        { t: "What holds your paper plates down now?", go: "web_brick" },
        { t: "I told Njeri that payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, no questions.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you it works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Leave him to his grill]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["vusi", "From Njeri. I pay her with the sats I took for the pies. Nobody changes anything, so nobody takes a little for changing it.", "happy"],
        ["vusi", "She asked what I charge for a fried onion. A salesman never tells his supplier his price.", "laugh"]
      ],
      go: "after_hub"
    },
    web_speciose: {
      say: [["vusi", "I sent two sacks back to the cooperative, and they owed me for them. Two women had to agree before one sat came out of that box. I have met banks with worse manners.", "happy"]],
      go: "after_hub"
    },
    web_brick: {
      say: [
        ["vusi", "A brick. I sold my own aunt one of those machines. On Monday I fetched it and sent it back, and mine went with it.", "neutral"],
        ["vusi", "A brick has no contract.", "laugh"]
      ],
      go: "after_hub"
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_free: {
      fix: "bb.free",
      say: [
        ["*", "Vusi stops turning the meat."],
        ["vusi", "\"Always free.\" Say it again, slowly. I want to enjoy it.", "laugh"],
        ["vusi", "The customer pays to send it. It is small, and it is not nothing. Her wallet app may take a little as well.", "neutral"],
        ["vusi", "\"Cheap, and we will check\" would have been true. Go and tell her that."]
      ],
      go: "fix_back"
    },
    fix_crime: {
      fix: "bb.crime",
      say: [
        ["vusi", "Only for criminals. Then crime is slow today. My last sale in sats was one pie.", "laugh"],
        ["vusi", "Criminals use it. They use cash as well, and cars, and telephones.", "neutral"],
        ["vusi", "And bitcoin's main record is open. Every payment written there stays there, for anybody to read. That is a bad place for a thief. Tell Graça she sells scissors, and nobody asks her who they are for.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_legal: {
      fix: "bb.legal",
      say: [
        ["vusi", "Everywhere, and no questions? My friend, I keep a whole book of questions.", "wary"],
        ["vusi", "Here I may take it, and I owe tax on it. Some countries ban it, and some have changed the law since last year.", "busy"],
        ["vusi", "Graça's cloth crosses a border, and so do her son's wages. Tell her to ask on both sides, and to write everything down.", "neutral"]
      ],
      go: "fix_back"
    },
    own_refund: {
      say: [
        ["you", "Sunday put me right. There is no button, and nobody to press one."],
        ["vusi", "In eleven years I never went back to a customer to say that I had told him wrong. How does it feel?", "thinking"],
        ["you", "Bad on the way here. Better now."],
        ["vusi", "Hm. I may try it on my aunt.", "neutral"]
      ],
      go: "fix_back"
    },
    own_offline: {
      say: [
        ["you", "Mulenga put me right. Bitcoin keeps running when your street is dark, because it runs on computers all over the world. But your phone can't reach it without power and a signal."],
        ["vusi", "So it is all still there. I just can't get to it.", "thinking"],
        ["vusi", "Then I keep a charged battery and a box of small change under the counter. I can sell a thing once I know what is wrong with it.", "proud"]
      ],
      go: "fix_back"
    },
    fix_back: {
      ask: [
        { t: "[Stay at the grill]", if: "!onboard.vusi", go: "hub" },
        { t: "[Stay at the grill]", if: "onboard.vusi", go: "after_hub" },
        { t: "[Leave him to his grill]", go: "end" }
      ]
    }
  }
});
