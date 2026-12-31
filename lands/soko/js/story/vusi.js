// Vusi, spaza shop and grill, South Africa. He sold card machines for eleven years and never answered a shopkeeper straight.
// He still carries the salesman's card: the shopkeeper's questions on the front, the paid answers on the back. PoWBoT reads him both.
SK.story.add("vusi", {
  start: [
    { if: "told.vusi && !seen.vusi.back", go: "back" },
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
        ["you", "Good day. My name is PoWBoT."],
        ["vusi", "Good day, good day! Welcome, my friend. How is business? How are the wheels?", "happy"],
        ["vusi", "Did you hear me? That is a salesman's voice. For eleven years I sold card machines, the machines that take a customer's bank card. I can't stop talking like a salesman.", "laugh"],
        ["vusi", "Go on, then. Sell me something. My company gave every salesman a book of tricks. I will tell you which page of that book you are on.", "neutral"],
        ["HYPE", "A salesman! At last, somebody who talks as I do."],
        ["HAGGLE", "He will ask what a thing costs before he asks what it does."]
      ],
      ask: [
        { t: "How many stickers do you want, ten or twenty?", go: "p_close", trust: -1 },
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
        ["vusi", "Page two! \"Never ask if the customer wants one. Ask how many he wants.\" I have not heard that trick done so badly since I trained a man called Gift.", "laugh"]
      ],
      go: "crypto"
    },
    p_machine: {
      say: [["vusi", "Because the machine is heavy, and it is mine. I paid for that machine for thirty-six months. And the company gave me the cheap price, because I worked for it.", "sad"]],
      go: "crypto"
    },

    // ---- Crypto got here first: what do I get for bringing a friend? -------------------------------------------------
    crypto: {
      say: [
        ["vusi", "First, a salesman's question. The Professor paid a bonus. For every two friends you brought him, he gave you more Golden Block.", "neutral"],
        ["vusi", "A product that pays each customer to find the next customer! I sold rubbish for eleven years, and I never had a trick as clever as that.", "laugh"],
        ["vusi", "So. I bring you two friends who will take sats. What am I paid?", "thinking"]
      ],
      ask: [
        { t: "Bring ten friends, and your face will go up on a banner!", trust: -1, go: "crypto_hype" },
        { t: "I could find you a small payment, for the first few friends.", trust: -1, go: "crypto_no" },
        { t: "Somebody must be taking a share of the money somewhere. There is always a trick. Don't trust bitcoin at all.", trust: -1, go: "crypto_fud" },
        { t: "Nothing. Bitcoin has no company that could pay you a bonus, and nobody pays me.", trust: 1, go: "crypto_yes" }
      ]
    },
    crypto_yes: {
      say: [
        ["vusi", "No company. But there are companies that sell bitcoin, and a company always pays for new customers.", "wary"],
        ["you", "Some of those companies do pay a bonus. Ask them what you asked me: where does the bonus come from?"],
        ["vusi", "Ha! And nobody pays you. Then who paid for those wheels?", "thinking"],
        ["you", "Ziada. I owe her twenty-one thousand sats."],
        ["vusi", "And what does Ziada get?", "wary"],
        ["you", "The lorry drivers pay her in sats, and she can't spend the sats in this market. She wants to buy a pie from you with them."],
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
        ["vusi", "So there is a payment after all. And the money for it comes out of the pocket of the next customer.", "wary"],
        ["you", "No. I can't pay you. There is no money to pay you with."],
        ["vusi", "Then why did you offer me a payment? I made offers like that for eleven years, and I still can't say why.", "thinking"]
      ],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["vusi", "Ah, the frightened voice. We salesmen used that voice to sell insurance on the card machines.", "laugh"],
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
        ["*", "Vusi takes a worn card out of his shirt pocket and puts it in your hand."],
        ["vusi", "Every salesman carried this card. On the front are the questions that a shopkeeper always asks. On the back are the answers that we were paid to give.", "neutral"],
        ["vusi", "In eleven years I never gave a shopkeeper an honest answer to one of those questions. Read the questions to me, and answer each question about your sats. If you don't know, say so. \"I don't know\" is not on the back of the card.", "thinking"],
        ["vusi", "One of those shopkeepers was my own aunt. She still pays rent on the card machine that I sold her.", "sad"]
      ],
      go: "hub"
    },
    again: {
      say: [["vusi", "My friend with the wheels! Come to the counter. I have the card ready.", "happy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Read Vusi the first question on the card]", if: "!vusi.fees", go: "fees" },
        { t: "[Read Vusi the next question on the card]", if: "vusi.fees && !vusi.final", go: "final" },
        { t: "[Read Vusi the last question. It is written in pen]", if: "vusi.final && !vusi.lights", go: "lights" },
        { t: "[Give Vusi back his card]", if: "vusi.lights && !clue.vusi", minTrust: 3, go: "book" },
        { t: "One pie and one coffee, please. I will pay in sats.", if: "clue.vusi", minTrust: 4, go: "pay" },
        { t: "Vusi, the cable from your loudspeakers went into my back. I was the Professor's robot.", if: "story.knows && clue.vusi && !told.vusi", go: "told" },
        { t: "I told Njeri that bitcoin payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, and that no questions are asked.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a bitcoin payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you bitcoin works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Take the tongs and watch Vusi's grill]", if: "trust.vusi < 4", trust: 1, go: "tongs" },
        { t: "[Leave Vusi's stall]", go: "end" }
      ]
    },
    tongs: {
      say: [["vusi", "Turn the meat a little. Now leave it alone. Everybody turns the meat too often. Meat cooks best when nobody touches it.", "neutral"]],
      go: "hub"
    },

    // ---- The front of the card: what does it cost? -------------------------------------------------------------------
    fees: {
      say: [
        ["you", "\"What does the machine cost me?\" On the back of the card it says, \"Your customer never sees the charge.\""],
        ["vusi", "And the customer never did see the charge. The shopkeeper paid it. The machine took three rand out of every hundred rand that a customer paid. Then there was rent for the machine every month, in a busy month or a quiet month. We sold him the rolls of paper for the machine as well.", "busy"],
        ["vusi", "Now your sats. What do they cost me?", "neutral"]
      ],
      ask: [
        { t: "Sats cost you nothing at all.", go: "fees_nothing" },
        { t: "I don't know every cost. Where would you look for the costs?", go: "fees_ask", trust: 1 },
        { t: "The customer pays a small fee to send the sats. Your wallet app may charge you. Changing sats into notes costs money again.", need: "lightning", go: "fees_full", trust: 2 },
        { t: "The fee is usually less than one sat for every hundred sats that are sent.", go: "fees_usually" }
      ]
    },
    fees_nothing: {
      say: [["vusi", "Every salesman who ever told me \"it costs nothing\" was hiding a cost. I was that salesman for eleven years.", "wary"]],
      go: "fees_doors"
    },
    fees_usually: {
      say: [["vusi", "\"Usually.\" That word is on the back of the card as well. Who takes the fee, and who pays it?", "thinking"]],
      go: "fees_doors"
    },
    fees_ask: {
      say: [["vusi", "Now that is an answer I never gave.", "happy"]],
      go: "fees_doors"
    },
    fees_doors: {
      say: [
        ["vusi", "I will tell you how a salesman finds a hidden cost. He follows the money. Every time the money passes from one person to another, he asks who is paid there.", "thinking"],
        ["vusi", "The customer sends the sats. That is one place. My wallet app holds the sats. That is two places. Somebody changes the sats into notes. That is three places. I count three places where somebody may be paid, until you show me fewer."]
      ],
      go: "fees_done"
    },
    fees_full: {
      say: [
        ["*", "Vusi takes the card back and writes on it, with a pen from behind his ear."],
        ["vusi", "Three costs, and you named all three. No salesman ever told a shopkeeper that much. Which wallet app charges the least?", "thinking"],
        ["you", "I don't know."],
        ["vusi", "Then I will read every line of every wallet app's rules. I know where a company hides its charges.", "happy"]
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
        ["you", "\"When is the money mine?\" On the back of the card it says, \"Three working days.\""],
        ["vusi", "I sell a chicken on Friday night, and the customer pays by card. The money comes to me on Tuesday. My butcher wants to be paid on Saturday.", "neutral"],
        ["vusi", "Then, three months later, a man I have never met tells his bank that he never ate my chicken. The bank takes the money back out of my account.", "angry"],
        ["vusi", "So a customer pays me in sats, and something is wrong. She has paid too much, or the pie is bad. What happens?", "thinking"]
      ],
      ask: [
        { t: "The wallet company can cancel the payment, if you telephone the company quickly.", go: "final_ring" },
        { t: "You pay the customer back yourself, with a new payment from you to her.", go: "final_right", trust: 1 },
        { t: "Easy. If a payment goes wrong, you just reverse it.", if: "!bad.bb.refund && !cleared.bb.refund", bad: "bb.refund", trust: -1, go: "refund_bad" }
      ]
    },
    final_right: {
      say: [["vusi", "So I pay the customer back because I decide to. It is like cash. I open the till, and I put the money in her hand.", "thinking"]],
      go: "dlamini"
    },
    refund_bad: {
      say: [
        ["vusi", "Reverse the payment? Then somebody has a button to reverse it. Whoever has that button can also take my money back, as the bank took back the money for my chicken.", "angry"],
        ["vusi", "I know that you are wrong, my friend, but don't hear it from a salesman. Go and sit in Sunday's chair. He is the barber. Ask him if he could reverse what he paid to the Professor.", "wary"]
      ],
      go: "dlamini"
    },
    final_ring: {
      say: [
        ["vusi", "I have telephoned companies before. A recorded voice tells me to wait, and I wait.", "laugh"],
        ["you", "No. I was wrong. There is nobody to telephone. Once a payment has reached you, nobody can take it back."]
      ],
      go: "dlamini"
    },
    dlamini: {
      say: [
        ["vusi", "If nobody can take a payment back, that is lovely for the shopkeeper. Now think about the customer.", "thinking"],
        ["vusi", "Mrs Dlamini on my road bought a fridge from a man with a van. The box had bricks in it. Her bank got her money back. If she had paid the man in sats, what would she get back?", "wary"]
      ],
      ask: [
        { t: "Sellers will be honest, because bitcoin is honest.", go: "dlamini_tech" },
        { t: "Mrs Dlamini should pay in sats for a pie from you. For a fridge from a man with a van, she should use her card.", go: "dlamini_card", trust: 1 },
        { t: "Mrs Dlamini would get nothing, unless the man chose to pay her back. Paying in sats is like handing over cash.", go: "dlamini_cash", trust: 1 }
      ]
    },
    dlamini_tech: {
      set: ["vusi.final"], learn: ["final"],
      say: [
        ["vusi", "The man with the van was not honest, and bitcoin would not have changed him. Mrs Dlamini gets nothing, my friend, unless the man with the van feels sorry.", "neutral"]
      ],
      go: "hub"
    },
    dlamini_card: {
      set: ["vusi.final"], learn: ["final"],
      say: [["vusi", "You have just told a customer to use a card and not your sats. When I was a salesman, the company took a man's car away for saying such a thing.", "laugh"]],
      go: "hub"
    },
    dlamini_cash: {
      set: ["vusi.final"], learn: ["final"],
      say: [["vusi", "Like cash. Then Mrs Dlamini should pay in sats only where she knows the seller. She knows where I live.", "thinking"]],
      go: "hub"
    },

    // ---- The question in pen: the dark ---------------------------------------------------------------------------------
    lights: {
      say: [
        ["you", "The last question is written in pen. \"What happens when the lights go off?\""],
        ["vusi", "I wrote that question myself. On the back is what I used to say. \"That will hardly ever happen.\"", "neutral"],
        ["vusi", "It is Tuesday night. It is raining, the power is off, and there is no phone signal. Four people want supper. What do I do?"]
      ],
      ask: [
        { t: "People have sent bitcoin by radio, and by satellite.", go: "lights_radio" },
        { t: "Bitcoin works with no power and no signal. Nothing can switch it off.", if: "!bad.bb.offline && !cleared.bb.offline", bad: "bb.offline", trust: -1, go: "offline" },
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
        ["LEDGER", "It is true that people have sent bitcoin by radio and by satellite. That is no use to a man selling pies."]
      ],
      go: "hub"
    },

    // ---- What falls out of his book ------------------------------------------------------------------------------------
    book: {
      cam: "close",
      say: [
        ["*", "Vusi opens a big book to put the card away. A pink slip of paper falls out of the book, and you pick the slip up."],
        ["you", "\"Hire. Two loudspeakers, one microphone. Three weeks. Hired by: the Professor.\" After the word \"Paid\", nothing is written."]
      ],
      ask: [
        { t: "The Professor never paid you.", go: "docket_paid" },
        { t: "[Put the slip back in the book and say nothing]", as: "UBUNTU", go: "docket_quiet", trust: 1 },
        { t: "The Professor hired his loudspeakers from you.", go: "docket" }
      ]
    },
    docket_paid: {
      say: [["vusi", "That is what I tell people. \"The Professor robbed me too, you know.\" People nod, and nobody asks what he hired from me.", "sad"]],
      go: "docket"
    },
    docket_quiet: {
      say: [["vusi", "No. Leave the slip on the counter. It has been shut in that book for a year.", "neutral"]],
      go: "docket"
    },
    docket: {
      set: ["clue.vusi"],
      say: [
        ["vusi", "I set up the loudspeakers for the Professor myself. I stood at the back of the crowd with my thumb in the air, so that he knew people could hear him as far as the gate.", "sad"],
        ["vusi", "The Professor asked the crowd a question. He waited. He let them nod. That trick is on page four of the salesman's book, and page four was my best page."],
        ["vusi", "Every day the Professor ate a pie at this counter, and every day he remembered what I had told him the day before. No customer listens like that. Only a salesman does.", "angry"],
        ["vusi", "The Professor's robot never said one word by itself. A cable ran from its back into my loudspeakers. I plugged that cable in myself, every Saturday. Turn round.", "thinking"],
        ["*", "You turn round. Vusi looks at your back for some time."],
        ["vusi", "There is no socket in your back.", "neutral"]
      ],
      ask: [
        { t: "So you can't say that I was the Professor's robot.", if: "!story.knows", go: "docket_cant" },
        { t: "Ziada closed the hole. The cable from your loudspeakers went into my back.", if: "story.knows && !told.vusi", go: "told" },
        { t: "[Turn back round, and say nothing]", go: "docket_cant" }
      ]
    },
    docket_cant: {
      say: [
        ["vusi", "My friend, I once sold a mended card machine as a new one. A socket can be taken out, and the hole can be closed.", "neutral"],
        ["vusi", "And I know page nine of the salesman's book. \"Admit one small fault, and the customer will believe everything else.\" You have admitted three faults in your sats. So you are an honest robot, or you are the best salesman I ever met.", "thinking"],
        ["vusi", "I shall sell you a pie either way. And I shall watch you."]
      ],
      go: "hub"
    },

    // ---- The first payment, and the first refund -----------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["vusi", "Ziada put a bitcoin wallet on this phone a month ago. I have never opened the wallet. A salesman knows when somebody is trying to sell to him.", "neutral"],
        ["vusi", "One pie and one coffee. My prices stay as they are, in notes. I type the price, and the phone turns it into sats.", "busy"],
        ["LOCK", "A bill is coming to your phone, and a salesman wrote it. Read the bill twice."]
      ],
      phone: { kind: "invoice", to: "Vusi's Spaza", for: "1 pie, 1 coffee", sats: 1350, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [["vusi", "You refused my pie, and you gave no reason! Even a bank gives a reason.", "laugh"]],
      go: "hub"
    },
    paid: {
      say: [
        ["vusi", "The sats have come? Already? For eleven years I told people \"three working days\".", "happy"],
        ["vusi", "Here is your pie. Be careful with the gravy, it is hot.", "busy"],
        ["+", "pie"],
        ["*", "Vusi tips the coffee pot over a cup. One drop comes out."],
        ["vusi", "I have sold you a coffee that I haven't got. And nobody can take a payment back. You told me so yourself.", "laugh"],
        ["vusi", "So this time you make a bill for the coffee, four hundred and seventy-six sats, and I will pay it.", "thinking"]
      ],
      ask: [
        { t: "Keep the money for the coffee. Call it a tip.", go: "refund_tip" },
        { t: "[Make Vusi a bill for the coffee]", go: "refund" }
      ]
    },
    refund_tip: {
      say: [["vusi", "No. Then you have paid for a coffee that doesn't exist, and I am no better than the Professor. Make the bill.", "neutral"]],
      go: "refund"
    },
    refund: {
      sats: 476,
      say: [
        ["*", "Four hundred and seventy-six sats come back to your phone."],
        ["*", "On Vusi's wall are the words NO CREDIT TODAY, ASK TOMORROW. Under those words he chalks a new line. BAD PIE, MONEY BACK, ASK VUSI."],
        ["vusi", "Now, where is that boy with the stickers? I want my sticker up high, where everybody on the road can see it. If I sell a thing, I sell it loudly.", "happy"]
      ],
      go: "stuck"
    },
    // The sticker goes up here, after he has asked for it.
    stuck: {
      onboard: true, cam: "wide",
      say: [
        ["vusi", "PoWBoT. Is that your name? I call everybody \"my friend\", so that I need not remember names. PoWBoT.", "thinking"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [["vusi", "PoWBoT! Two students paid in sats just now. Then they stood and waited for a printed slip. I told them, \"Look at your phones. Your phones have the record.\"", "happy"]],
      go: "after_hub"
    },
    after_again: {
      say: [["vusi", "PoWBoT! The pies are hot.", "happy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["vusi", "On Tuesday night there was no phone signal for two hours. No signal means no sats, and four people had no cash.", "neutral"],
        ["vusi", "I let the four people eat first and pay later, PoWBoT, under my own sign that says NO CREDIT. Three of the four have paid me.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["vusi", "I have taken my loudspeakers out of the back room, and I have cleaned them.", "neutral"],
        ["vusi", "If anybody stands on that stage again, he will need my loudspeakers. This time my hand will be on the switch.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Vusi, the cable from your loudspeakers went into my back. I was the Professor's robot.", if: "story.knows && clue.vusi && !told.vusi", go: "told" },
        { t: "Where do your onions come from?", if: "onboard.njeri", once: true, go: "web_njeri" },
        { t: "Where has your card machine gone?", once: true, go: "web_brick" },
        { t: "I told Njeri that bitcoin payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, and that no questions are asked.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a bitcoin payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you bitcoin works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Leave Vusi's stall]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["vusi", "The onions come from Njeri, and I pay her with the sats that I took for pies.", "happy"],
        ["vusi", "Njeri asked what I charge for a fried onion. A salesman never tells his supplier his price.", "laugh"]
      ],
      go: "after_hub"
    },
    web_brick: {
      say: [
        ["vusi", "Back to the company. I fetched my aunt's card machine and sent it back, and I sent my own machine back with it. She will pay no more rent for it.", "neutral"],
        ["vusi", "A brick holds my paper plates down now. A brick costs me nothing every month.", "laugh"]
      ],
      go: "after_hub"
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.vusi"], trust: -1, cam: "two",
      say: [
        ["*", "Vusi puts down the tongs."],
        ["vusi", "So the cable that I plugged in every Saturday went into your back.", "thinking"],
        ["vusi", "Page one of the salesman's book says, \"Never tell a customer who owned the thing before him.\" You are a terrible salesman, my friend. Go away, and let me think.", "wary"]
      ],
      end: true
    },
    back: {
      trust: 2,
      say: [
        ["vusi", "PoWBoT. I have thought. In eleven years I never told a customer one hard thing about what I was selling.", "thinking"],
        ["vusi", "You told me a hard thing about yourself, and nobody was making you. Come round to this side of the grill.", "neutral"]
      ],
      end: true
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_free: {
      fix: "bb.free",
      say: [
        ["*", "Vusi stops turning the meat."],
        ["vusi", "\"Always free.\" Say those words again, slowly. I want to enjoy them.", "laugh"],
        ["vusi", "The customer pays a fee to send the sats. The fee is small, and it is not nothing. Njeri's wallet app may also keep a small fee.", "neutral"],
        ["vusi", "\"A payment is cheap, and I will check the fee\" would have been true. Go and tell Njeri that."]
      ],
      go: "fix_back"
    },
    fix_crime: {
      fix: "bb.crime",
      say: [
        ["vusi", "Only for criminals? Then the criminals are having a quiet day. My last sale in sats was one pie.", "laugh"],
        ["vusi", "Criminals do use bitcoin. They use cash as well, and cars, and telephones.", "neutral"],
        ["vusi", "And bitcoin's record of payments is open. Every payment that is written in the record stays there, for anybody to read. That is a bad place for a thief. Tell Graça that honest people use bitcoin too, as honest people use cash.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_legal: {
      fix: "bb.legal",
      say: [
        ["vusi", "Everywhere, and no questions? My friend, every country asks its own questions about money. I keep a book of the rules for this country.", "wary"],
        ["vusi", "In this country I may take bitcoin, and I owe tax on what I earn. Some countries forbid bitcoin, and some countries have changed their law since last year.", "busy"],
        ["vusi", "Graça's cloth crosses a border, and so do her son's wages. Tell her to ask what the law says on both sides of the border, and to write the answers down.", "neutral"]
      ],
      go: "fix_back"
    },
    own_refund: {
      say: [
        ["you", "Sunday corrected me. A bitcoin payment can't be reversed. Nobody has a button to reverse it."],
        ["vusi", "In eleven years I never went back to a customer to say that I had told him a wrong thing. How does it feel?", "thinking"],
        ["you", "It felt bad on the way here. It feels better now."],
        ["vusi", "Hm. I may go and say the same to my aunt.", "neutral"]
      ],
      go: "fix_back"
    },
    own_offline: {
      say: [
        ["you", "Mulenga corrected me. Bitcoin keeps running when your street is dark, because it runs on computers all over the world. But your phone can't reach bitcoin without power and a signal."],
        ["vusi", "So my sats are still safe. I just can't reach them until the power comes back.", "thinking"],
        ["vusi", "Then I keep a charged battery and a box of small change under the counter. Now that I know the fault, I can sell sats honestly.", "proud"]
      ],
      go: "fix_back"
    },
    fix_back: {
      ask: [
        { t: "[Stay at the grill]", if: "!onboard.vusi", go: "hub" },
        { t: "[Stay at the grill]", if: "onboard.vusi", go: "after_hub" },
        { t: "[Leave Vusi's stall]", go: "end" }
      ]
    }
  }
});
