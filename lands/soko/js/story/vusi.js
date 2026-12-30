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
        ["vusi", "Did you hear me? That is a salesman's voice. I sold card machines for eleven years, and I can't stop talking like one.", "laugh"],
        ["vusi", "Go on, then. Sell me something. I will tell you which page of the sales book you are on.", "neutral"],
        ["HYPE", "A salesman! At last, somebody who talks like us."],
        ["HAGGLE", "He will ask what a thing costs before he asks what it does."]
      ],
      ask: [
        { t: "How many stickers shall I put you down for?", as: "HYPE", go: "p_close", trust: -1 },
        { t: "I would like to buy a pie. I can only pay in sats.", go: "p_pie", trust: 1 },
        { t: "Why is there a card machine on top of your paper plates?", go: "p_machine", trust: 1 }
      ]
    },
    p_pie: {
      say: [["vusi", "You want to buy a pie with money that I don't take. You are not buying a pie, my friend. You are selling me sats, and the pie is your excuse.", "laugh"]],
      go: "crypto"
    },
    p_close: {
      say: [
        ["vusi", "Page two! \"Never ask if. Ask how many.\" I have not heard it done so badly since I trained a man called Gift.", "laugh"],
        ["vusi", "That trick worked on my own aunt. She still has the card machine that I sold her.", "sad"]
      ],
      go: "crypto"
    },
    p_machine: {
      say: [["vusi", "Because it is heavy, and it is mine. I paid for that machine for thirty-six months. And that was the price for staff.", "sad"]],
      go: "crypto"
    },

    // ---- Crypto got here first: what do I get for bringing a friend? -------------------------------------------------
    crypto: {
      say: [
        ["vusi", "First, a salesman's question. The Professor paid a bonus. For every two friends you brought him, he gave you more Golden Block.", "neutral"],
        ["vusi", "A product that pays the customer to find the next customer. I sold rubbish for eleven years, and I never had anything as good as that.", "laugh"],
        ["vusi", "So. I bring you two friends who will take sats. What am I paid?", "thinking"],
        ["LEDGER", "Nothing. Nobody is paid for bringing people to bitcoin, and nobody ever has been."]
      ],
      ask: [
        { t: "Bring ten friends, and we will put your face on a banner!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "I could find you a small payment, for the first few friends.", trust: -1, go: "crypto_no" },
        { t: "Somebody must be taking a share somewhere. There is always a trick. Don't trust bitcoin at all.", as: "FUD", trust: -1, go: "crypto_fud" },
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
        ["vusi", "The card machine company put my face on a banner once. My mother still has that banner.", "sad"]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [
        ["vusi", "So there is a payment after all. And it comes out of the next man's pocket.", "wary"],
        ["you", "No. I can't pay you. There is no money to pay you with."],
        ["vusi", "Then why did you offer it? I made offers like that for eleven years, and I still can't say why.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["vusi", "Ah, the frightened face. We sold insurance on the card machines with that face.", "laugh"],
        ["vusi", "I asked what I am paid. You have not answered."]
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
        ["vusi", "Every salesman carried this card. On the front are the questions that a shopkeeper always asks. On the back are the answers that we were paid to give.", "neutral"],
        ["vusi", "In eleven years I never gave a shopkeeper a straight answer to one of those questions. Read the questions to me, and answer for your sats. If you don't know, say so. \"I don't know\" is not on the back of the card.", "thinking"]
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
        { t: "I told Njeri that bitcoin payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, and that no questions are asked.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a bitcoin payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you bitcoin works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Take the tongs and mind the grill for him]", if: "trust.vusi < 4", trust: 1, go: "tongs" },
        { t: "[Leave him to his grill]", go: "end" }
      ]
    },
    tongs: {
      say: [["vusi", "Give the meat a quarter turn. Now leave it alone. Everybody turns the meat too often. It cooks best when nobody touches it.", "neutral"]],
      go: "hub"
    },

    // ---- The front of the card: what does it cost? -------------------------------------------------------------------
    fees: {
      say: [
        ["you", "\"What does the machine cost me?\" On the back it says, \"Your customer never sees the charge.\""],
        ["vusi", "And the customer never did. The shopkeeper paid. The machine took three rand out of every hundred. Then there was rent for the machine every month, in a busy month or a dead one. Then the paper roll, which we sold him as well.", "busy"],
        ["vusi", "Now your sats. What do they cost me?", "neutral"]
      ],
      ask: [
        { t: "Sats cost you nothing at all.", go: "fees_nothing" },
        { t: "I don't know every cost. Where would you look for the costs?", go: "fees_ask", trust: 1 },
        { t: "The customer pays a small fee to send the sats. Your wallet app may charge you. Changing sats into rand costs money again.", need: "lightning", go: "fees_full", trust: 2 },
        { t: "Usually less than one sat in every hundred.", go: "fees_usually" }
      ]
    },
    fees_nothing: {
      say: [["vusi", "Every man who ever told me \"nothing\" had a cost that he had not come to yet. I was that man for eleven years.", "wary"]],
      go: "fees_doors"
    },
    fees_usually: {
      say: [["vusi", "\"Usually.\" That word is on the back of the card as well. Who takes that one sat, and from whom?", "thinking"]],
      go: "fees_doors"
    },
    fees_ask: {
      say: [["vusi", "Now that is an answer I never gave.", "happy"]],
      go: "fees_doors"
    },
    fees_doors: {
      say: [
        ["vusi", "I will tell you how a salesman finds a hidden cost. He follows the money. Every time the money passes from one person to another, he asks who is paid there.", "thinking"],
        ["vusi", "The customer sends the sats. That is one place. My wallet app holds them. That is two. Somebody changes the sats into rand. That is three. I count three places where somebody may be paid, until you show me fewer."]
      ],
      go: "fees_done"
    },
    fees_full: {
      say: [
        ["*", "He takes the card back and writes on it, with a pen from behind his ear."],
        ["vusi", "Three costs, and you named all three. No salesman ever told a shopkeeper that much. Which wallet app charges the least?", "thinking"],
        ["you", "I don't know."],
        ["vusi", "Then I will read the small print of every wallet app. I know where a company hides its charges.", "happy"]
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
        ["vusi", "I sell a chicken on Friday night. The card money comes on Tuesday. My butcher wants to be paid on Saturday.", "neutral"],
        ["vusi", "Then, three months later, a man I have never met tells his bank that he never ate my chicken. The bank takes the money back out of my account.", "angry"],
        ["vusi", "So a customer pays me in sats, and something is wrong. She has paid too much, or the pie is bad. What happens?", "thinking"]
      ],
      ask: [
        { t: "The wallet company can cancel the payment, if you ring them quickly.", go: "final_ring" },
        { t: "You pay the customer back yourself, with a new payment from you to her.", go: "final_right", trust: 1 },
        { t: "Easy. If a payment goes wrong, you just reverse it.", if: "!bad.bb.refund && !cleared.bb.refund", bad: "bb.refund", trust: -1, go: "refund_bad" }
      ]
    },
    final_right: {
      say: [["vusi", "So I pay her back because I decide to. It is like cash. I open the till, and I put the money in her hand.", "thinking"]],
      go: "dlamini"
    },
    refund_bad: {
      say: [
        ["vusi", "Reverse it. Who presses the button? If there is a button, somebody's finger is on it. Then that somebody can take my money back, as the bank did with my chicken.", "angry"],
        ["vusi", "Go and sit in Sunday's chair. Ask the barber how much of the Professor's last Saturday he could reverse.", "wary"]
      ],
      go: "dlamini"
    },
    final_ring: {
      say: [
        ["vusi", "I have rung companies before. \"Press one to wait.\"", "laugh"],
        ["you", "No. I was wrong. There is nobody to ring. Once a payment has reached you, nobody can pull it back."]
      ],
      go: "dlamini"
    },
    dlamini: {
      say: [
        ["vusi", "If nobody can take a payment back, that is lovely for the shop. Now think about the customer.", "thinking"],
        ["vusi", "Mrs Dlamini on my road bought a fridge from a man with a van. The box had bricks in it. Her bank got her money back. If she had paid him in sats, what would she get back?", "wary"]
      ],
      ask: [
        { t: "Sellers will be honest, because bitcoin is honest.", go: "dlamini_tech" },
        { t: "She should pay in sats for a pie from you. For a fridge from a man with a van, she should use her card.", go: "dlamini_card", trust: 1 },
        { t: "Nothing, unless the man chooses to pay her back. Paying in sats is like handing over cash.", go: "dlamini_cash", trust: 1 }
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
      say: [["vusi", "You have just told a customer to use a card and not your sats. When I was a salesman, the company took a man's car away for that.", "laugh"]],
      go: "hub"
    },
    dlamini_cash: {
      set: ["vusi.final"], learn: ["final"],
      say: [["vusi", "Like cash. Then she should pay in sats only where she knows the seller. She knows where I live.", "thinking"]],
      go: "hub"
    },

    // ---- The question in pen: the dark ---------------------------------------------------------------------------------
    lights: {
      say: [
        ["you", "The last question is written in pen. \"And when the lights go off?\""],
        ["vusi", "I wrote that question myself. On the back is what I used to say. \"That will hardly ever happen.\"", "neutral"],
        ["vusi", "It is Tuesday night. It is raining, the power is off, and there is no phone signal. Four people want supper. What do I do?"]
      ],
      ask: [
        { t: "People have sent bitcoin by radio, and by satellite.", go: "lights_radio" },
        { t: "Bitcoin works with no power and no signal. Nothing can switch it off.", as: "HYPE", if: "!bad.bb.offline && !cleared.bb.offline", bad: "bb.offline", trust: -1, go: "offline" },
        { t: "Then you take cash until the signal comes back.", go: "lights_cash", trust: 1 }
      ]
    },
    offline: {
      set: ["vusi.lights"],
      say: [
        ["*", "Vusi switches off his phone and puts it on the counter between you."],
        ["vusi", "Go on, then. My phone has no power. Pay me.", "wary"],
        ["vusi", "Mulenga worked at a power station before he mended radios. Ask him what your bitcoin needs. Then come back and tell me what happens when the power is off."]
      ],
      go: "hub"
    },
    lights_cash: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Cash. You came all this way to sell me cash.", "laugh"],
        ["vusi", "My card machine stopped in the dark as well. And the power went off every Tuesday.", "sad"]
      ],
      go: "hub"
    },
    lights_radio: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Lovely. I will tell four people in the rain to come back with a satellite.", "laugh"],
        ["LEDGER", "It is true that people have done it. It is no use to a man selling pies."]
      ],
      go: "hub"
    },

    // ---- What falls out of his book ------------------------------------------------------------------------------------
    book: {
      cam: "close",
      say: [
        ["*", "He opens a big book to put the card away. A pink slip of paper falls out of the book, and you pick the slip up."],
        ["you", "\"Hire. One amplifier, two speakers, one microphone. Three weeks. Hired by: the Professor.\" After the word \"Paid\", nothing is written."]
      ],
      ask: [
        { t: "The Professor never paid you.", go: "docket_paid" },
        { t: "[Put the slip back in the book and say nothing]", as: "UBUNTU", go: "docket_quiet", trust: 1 },
        { t: "You hired those speakers to the Professor.", go: "docket" }
      ]
    },
    docket_paid: {
      say: [["vusi", "That is what I tell people. \"He robbed me too, you know.\" They nod, and nobody asks what he hired.", "sad"]],
      go: "docket"
    },
    docket_quiet: {
      say: [["vusi", "No. Leave the slip on the counter. It has been shut in that book for a year.", "neutral"]],
      go: "docket"
    },
    docket: {
      set: ["clue.vusi"],
      say: [
        ["vusi", "I set up the speakers for him myself. I stood at the back of the crowd with my thumb in the air, so that he knew people could hear him as far as the gate.", "sad"],
        ["vusi", "He asked the crowd a question. He waited. He let them nod. That is page four of the sales book, and page four was my best page."],
        ["vusi", "I stood there thinking, this man is good.", "angry"],
        ["vusi", "His robot never said one word by itself. A cable ran from its back into my amplifier. I plugged that cable in myself, every Saturday. Turn round.", "thinking"],
        ["*", "You turn round. He looks at your back for some time."],
        ["vusi", "There is no socket in your back.", "neutral"],
        ["you", "Then I was not his robot."],
        ["vusi", "My friend, I once sold a card machine as new, and it had been back to the workshop twice. A socket can be taken out, and the hole can be closed."]
      ],
      go: "hub"
    },

    // ---- The first payment, and the first refund -----------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["vusi", "Ziada put a wallet on this phone when she mended the phone. I have never opened that wallet. A salesman knows when somebody is selling to him.", "neutral"],
        ["vusi", "One pie and one coffee. My prices stay in rand. I type the price in rand, and the phone turns it into sats.", "busy"],
        ["LOCK", "A salesman wrote this bill. Read it twice."]
      ],
      phone: { kind: "invoice", to: "Vusi's Spaza", for: "1 pie, 1 coffee", sats: 1350, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [["vusi", "You refused my pie, and you gave no reason! Even a bank gives a reason.", "laugh"]],
      go: "hub"
    },
    paid: {
      say: [
        ["vusi", "The money is in? Already? For eleven years I told people \"three working days\".", "happy"],
        ["vusi", "Here is your pie. Mind the gravy, it is hot.", "busy"],
        ["+", "pie"],
        ["*", "He tips the coffee pot over a cup. One drop comes out."],
        ["vusi", "I have sold you a coffee that I haven't got. Wait. This is the second question on my own card.", "laugh"],
        ["vusi", "There is no button to give your money back. So you make a bill this time, for the price of the coffee, and I will pay it.", "thinking"]
      ],
      ask: [
        { t: "Keep the money. Call it a tip.", go: "refund_tip" },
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
        ["*", "His wall says NO CREDIT TODAY, ASK TOMORROW. Under those words he chalks a new line. BAD PIE, MONEY BACK, ASK VUSI."],
        ["vusi", "Chisomo! Bring me a sticker, and put it up high, where the whole road can see it. If I sell a thing, I sell it loudly.", "happy"],
        ["vusi", "PoWBoT. Is that your name? I call everybody \"my friend\", so that I need not remember names. PoWBoT.", "thinking"]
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
        ["vusi", "On Tuesday night there was no phone signal for two hours. No signal means no sats, and four people had no cash.", "neutral"],
        ["vusi", "I gave them credit, PoWBoT, under my own sign that says NO CREDIT. Three of the four have paid me.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["vusi", "I have taken the amplifier out and cleaned it. The speakers too.", "neutral"],
        ["vusi", "If anybody stands on that stage again, he will need my speakers. This time my hand will be on the switch.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Where do your onions come from?", if: "onboard.njeri", go: "web_njeri" },
        { t: "You have coffee again.", if: "onboard.speciose", go: "web_speciose" },
        { t: "What holds your paper plates down now?", go: "web_brick" },
        { t: "I told Njeri that bitcoin payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, and that no questions are asked.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a bitcoin payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you bitcoin works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Leave him to his grill]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["vusi", "From Njeri. I pay her with the sats that I took for pies. Nobody changes the sats into rand, so nobody is paid for changing them.", "happy"],
        ["vusi", "She asked what I charge for a fried onion. A salesman never tells his supplier his price.", "laugh"]
      ],
      go: "after_hub"
    },
    web_speciose: {
      say: [["vusi", "I sent two sacks of coffee back to the cooperative, and the women owed me money for them. Two of the women had to agree before one sat was paid out. I was not angry. I wish my bank were as careful.", "happy"]],
      go: "after_hub"
    },
    web_brick: {
      say: [
        ["vusi", "A brick. I once sold my own aunt a card machine. On Monday I fetched her machine and sent it back to the company, and I sent my own machine back with it.", "neutral"],
        ["vusi", "A brick costs me nothing every month.", "laugh"]
      ],
      go: "after_hub"
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_free: {
      fix: "bb.free",
      say: [
        ["*", "Vusi stops turning the meat."],
        ["vusi", "\"Always free.\" Say it again, slowly. I want to enjoy it.", "laugh"],
        ["vusi", "The customer pays a fee to send the sats. The fee is small, and it is not nothing. Njeri's wallet app may take a little as well.", "neutral"],
        ["vusi", "\"It is cheap, and I will check the fee\" would have been true. Go and tell Njeri that."]
      ],
      go: "fix_back"
    },
    fix_crime: {
      fix: "bb.crime",
      say: [
        ["vusi", "Only for criminals? Then the criminals are having a quiet day. My last sale in sats was one pie.", "laugh"],
        ["vusi", "Criminals do use bitcoin. They use cash as well, and cars, and telephones.", "neutral"],
        ["vusi", "And bitcoin's main record is open. Every payment written there stays there, for anybody to read. That is a bad place for a thief. Tell Graça she sells scissors, and nobody asks her who they are for.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_legal: {
      fix: "bb.legal",
      say: [
        ["vusi", "Everywhere, and no questions? My friend, I keep a whole book of questions.", "wary"],
        ["vusi", "Here I may take bitcoin, and I owe tax on it. Some countries ban it, and some have changed the law since last year.", "busy"],
        ["vusi", "Graça's cloth crosses a border, and so do her son's wages. Tell her to ask on both sides of the border, and to write everything down.", "neutral"]
      ],
      go: "fix_back"
    },
    own_refund: {
      say: [
        ["you", "Sunday put me right. A bitcoin payment can't be reversed. There is no button, and nobody to press one."],
        ["vusi", "In eleven years I never went back to a customer to say that I had told him wrong. How does it feel?", "thinking"],
        ["you", "It felt bad on the way here. It feels better now."],
        ["vusi", "Hm. I may go back to my aunt, and try it.", "neutral"]
      ],
      go: "fix_back"
    },
    own_offline: {
      say: [
        ["you", "Mulenga put me right. Bitcoin keeps running when your street is dark, because it runs on computers all over the world. But your phone can't reach it without power and a signal."],
        ["vusi", "So my sats are all still there. I just can't get to them.", "thinking"],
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
