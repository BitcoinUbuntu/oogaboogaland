// Vusi, spaza shop and grill, South Africa. He sold card machines for eleven years and never answered a shopkeeper straight.
// He still carries the salesman's list: the shopkeeper's questions on the front, the paid answers on the back. PoWBoT reads him both.
// While a wrong claim told to Vusi stands, he will not sell: the pay answer goes to a wait_ scene, which names the claim and who can put it right.
SK.story.add("vusi", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after_end" },
    { if: "told.vusi && !seen.vusi.back", go: "back" },
    { if: "count.onboard == 7 && !seen.vusi.eve", go: "eve" },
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
        ["vusi", "Did you hear me? That is a salesman's voice. For eleven years I sold card machines, the machines that take a customer's bank card. That is my own machine, on top of the paper plates.", "laugh"],
        ["vusi", "Go on, then. Sell me something. My company gave every salesman a book of tricks. I will tell you which page of that book you are on.", "neutral"],
        ["HYPE", "A salesman! At last, somebody who talks as I do."]
      ],
      ask: [
        { t: "How many stickers do you want, ten or twenty?", as: "HYPE", go: "p_close", trust: -1 },
        { t: "I would like to buy a pie. I can only pay in sats.", go: "p_pie", trust: 1 },
        { t: "Why do you keep a card machine on top of your paper plates?", go: "p_machine", trust: 1 }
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
        { t: "Bring ten friends, and your face goes up on a banner.", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "I could find you a small payment, for the first few friends.", trust: -1, go: "crypto_no" },
        { t: "Somebody must be taking a share of the money somewhere. There is always a trick. Don't trust bitcoin at all.", trust: -1, go: "crypto_fud" },
        { t: "Nothing. Bitcoin has no company that could pay you a bonus, and nobody pays me.", trust: 1, go: "crypto_yes" }
      ]
    },
    crypto_yes: {
      say: [
        ["vusi", "No company. But there are companies that sell bitcoin, and a company always pays for new customers.", "wary"],
        ["you", "Some of those companies do pay a bonus. Ask each company where the money for its bonus comes from."],
        ["vusi", "Ha! And nobody pays you. But somebody paid for those wheels. What does that person get?", "thinking"],
        ["you", "Ziada mended me. Lorry drivers pay her in sats, and she wants to spend those sats on your pies."],
        ["vusi", "So Ziada wants to be my customer. I can believe that. Come round to this side of the grill.", "neutral"]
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
        ["*", "Vusi takes a folded list out of his shirt pocket and puts it in your hand."],
        ["vusi", "Every salesman carried this list. On the front are the questions that a shopkeeper always asks. On the back are the answers that we were paid to give.", "neutral"],
        ["vusi", "In eleven years I never gave a shopkeeper an honest answer to one of those questions. One of those shopkeepers was my own aunt. She still pays rent on the card machine that I sold her.", "sad"],
        ["vusi", "Read the questions to me, and answer each question about your sats. If you don't know, say so. \"I don't know\" is not on the back of the list.", "thinking"]
      ],
      go: "hub"
    },
    again: {
      say: [["vusi", "My friend with the wheels! Come to the counter. I have the list ready.", "happy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Read Vusi the first question on the list]", if: "!vusi.fees", go: "fees" },
        { t: "[Read Vusi the next question on the list]", if: "vusi.fees && !vusi.final", go: "final" },
        { t: "[Read Vusi the last question. It is written in pen]", if: "vusi.final && !vusi.lights", go: "lights" },
        { t: "[Give Vusi back his list]", if: "vusi.lights && !clue.vusi", minTrust: 3, go: "book" },
        { t: "One pie and one coffee, please. I will pay in sats.", if: "clue.vusi && !bad.bb.refund && !bad.bb.offline", minTrust: 4, go: "pay" },
        { t: "One pie and one coffee, please. I will pay in sats.", if: "clue.vusi && (fixed.bb.refund || fixed.bb.offline)", go: "wait_own" },
        { t: "One pie and one coffee, please. I will pay in sats.", if: "clue.vusi && !(fixed.bb.refund || fixed.bb.offline) && bad.bb.refund", go: "wait_refund" },
        { t: "One pie and one coffee, please. I will pay in sats.", if: "clue.vusi && !(fixed.bb.refund || fixed.bb.offline) && !bad.bb.refund && bad.bb.offline", go: "wait_offline" },
        { t: "Vusi, the cable from your loudspeakers went into my back. I was the Professor's robot.", if: "story.knows && clue.vusi && !told.vusi && !story.done", go: "told" },
        { t: "I told Njeri that bitcoin payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, and that no questions are asked.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
        { t: "I told you a bitcoin payment can be reversed. That was wrong.", clear: "bb.refund", trust: 2, go: "own_refund" },
        { t: "I told you bitcoin works with no power and no signal. That was wrong.", clear: "bb.offline", trust: 2, go: "own_offline" },
        { t: "[Take the tongs and watch Vusi's grill]", if: "trust.vusi < 4", trust: 1, go: "tongs" },
        { t: "[Leave Vusi's stall]", go: "end" }
      ]
    },
    wait_own: {
      say: [["vusi", "Not yet, my friend. You have been to ask, and you have not told me who was right. Tell me first. Then I will sell you a pie.", "wary"]],
      go: "hub"
    },
    wait_refund: {
      say: [["vusi", "Not yet, my friend. For eleven years I told shopkeepers things that were not true, and I know the sound. You told me that a payment can be reversed. Go and ask Sunday, the barber. Then come back and tell me who was right.", "wary"]],
      go: "hub"
    },
    wait_offline: {
      say: [["vusi", "Not yet, my friend. For eleven years I told shopkeepers things that were not true, and I know the sound. You told me that bitcoin works with no power. Go and ask Mulenga, at the radio stall. Then come back and tell me who was right.", "wary"]],
      go: "hub"
    },
    tongs: {
      say: [["vusi", "Turn the meat a little. Now leave it alone. Everybody turns the meat too often. Meat cooks best when nobody touches it.", "neutral"]],
      go: "hub"
    },

    // ---- The front of the card: what does it cost? -------------------------------------------------------------------
    fees: {
      say: [
        ["you", "\"What does the machine cost me?\" On the back of the list it says, \"Your customer never sees the charge.\""],
        ["vusi", "And the customer never did see the charge, because the shopkeeper paid it. The machine took three rand out of every hundred rand. The shopkeeper also paid rent for the machine every month, busy or quiet.", "busy"],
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
        ["vusi", "A salesman finds a hidden cost by following the money. Somebody carries the sats to me. My wallet app receives the sats. Somebody changes the sats into notes. That makes three who may want to be paid, unless you show me fewer.", "thinking"]
      ],
      go: "fees_done"
    },
    fees_full: {
      say: [
        ["*", "Vusi takes the list from you, and he writes your three costs on the front of it."],
        ["vusi", "Three costs, and you named all three before I asked. Which wallet app charges the least?", "thinking"],
        ["you", "I don't know."],
        ["vusi", "Then I will read every line of the rules. I know where a company hides its charges.", "happy"]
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
        ["you", "\"When is the money mine?\" On the back of the list it says, \"Three working days.\""],
        ["vusi", "I sell a chicken on Friday night, and the customer pays by card. The money comes to me on Tuesday. My butcher wants to be paid on Saturday.", "neutral"],
        ["vusi", "And now and then, months later, a man I have never met tells his bank that he never ate my chicken. The bank takes the money back out of my account.", "angry"],
        ["vusi", "So a customer pays me in sats, and something is wrong. She has paid too much, or the pie is bad. What happens?", "thinking"]
      ],
      ask: [
        { t: "The wallet company can cancel the payment, if you telephone the company quickly.", go: "final_ring" },
        { t: "You pay the customer back yourself, with a new payment from you to her.", go: "final_right", trust: 1 },
        { t: "If a payment goes wrong, you just reverse it.", if: "!bad.bb.refund && !cleared.bb.refund", bad: "bb.refund", trust: -1, go: "refund_bad" }
      ]
    },
    final_right: {
      say: [["vusi", "That is how cash works. I open my money drawer and I put the money back in her hand, because I choose to. And no bank can reach into the drawer three months later.", "thinking"]],
      go: "dlamini"
    },
    refund_bad: {
      say: [
        ["vusi", "Reverse the payment? Then somebody has a button to reverse it. Whoever has that button can also take my money back, as the bank took back the money for my chicken.", "angry"],
        ["vusi", "Is there such a button, or is there not? Sunday the barber paid the Professor in front of this whole market. Go and sit in Sunday's chair, and ask him whether a payment comes back.", "wary"]
      ],
      go: "dlamini"
    },
    final_ring: {
      say: [
        ["vusi", "I have telephoned companies before. A recorded voice tells me to wait, and I wait.", "laugh"],
        ["you", "I was wrong. There is nobody to telephone. Once a payment has reached your own wallet, nobody can take it back."]
      ],
      go: "dlamini"
    },
    dlamini: {
      say: [
        ["vusi", "Mrs Dlamini on my road bought a fridge from a man with a van. The box had bricks in it. Her bank got her money back. If she had paid the man in sats, what would she get back?", "wary"]
      ],
      ask: [
        { t: "Sellers will be honest, because bitcoin is honest.", go: "dlamini_tech" },
        { t: "Nothing. So Mrs Dlamini should pay in sats for a pie from you. For a fridge from a man with a van, she should use her card.", go: "dlamini_card", trust: 1 },
        { t: "Nothing, unless the man chose to pay her back. Paying in sats is like handing over cash.", go: "dlamini_cash", trust: 1 }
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
        ["vusi", "It is Tuesday night. It is raining, the power is off, and there is no phone signal. Four people want supper. What do I do?"],
        ["FUD", "No power, no signal, no sats and no supper. We should never have left Ziada's bench."]
      ],
      ask: [
        { t: "People have sent bitcoin by radio, with no phone signal at all.", go: "lights_radio" },
        { t: "Bitcoin works with no power and no signal. Nothing can switch bitcoin off.", if: "!bad.bb.offline && !cleared.bb.offline", bad: "bb.offline", trust: -1, go: "offline" },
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
        ["vusi", "Lovely. I will tell four people in the rain to come back with a radio mast.", "laugh"],
        ["LEDGER", "It is true. People have sent bitcoin by radio. That is no use to a man who sells pies."]
      ],
      go: "hub"
    },

    // ---- What falls out of his book ------------------------------------------------------------------------------------
    book: {
      cam: "close",
      say: [
        ["*", "Vusi opens a big book to put the list away. A pink slip of paper falls out of the book, and you pick the slip up."],
        ["you", "\"Hire. Two loudspeakers, one microphone. Three weeks. Hired by: the Professor.\" After the word \"Paid\", nothing is written."]
      ],
      ask: [
        { t: "The Professor never paid you.", go: "docket_paid" },
        { t: "[Put the slip back in the book and say nothing]", go: "docket_quiet", trust: 1 },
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
        ["vusi", "Before the Professor came, the market's choir hired those loudspeakers every Saturday. The women have not sung since he left."],
        ["vusi", "Every day the Professor ate a pie at this counter, and every day he remembered what I had told him the day before. No customer listens like that. Only a salesman does.", "angry"],
        ["vusi", "On the first Saturday the Professor's robot only waved. On the second Saturday it had a voice, and a cable ran from its back into my loudspeakers. I plugged that cable in myself. Turn round.", "thinking"],
        ["*", "You turn round. Vusi looks at your back for some time."],
        ["vusi", "There is no socket in your back.", "neutral"]
      ],
      ask: [
        { t: "So you can't say that I was the Professor's robot.", if: "!story.knows", go: "docket_cant" },
        { t: "Ziada closed the hole. The cable from your loudspeakers went into my back.", if: "story.knows && !told.vusi && !story.done", go: "told" },
        { t: "[Turn back round, and say nothing]", go: "docket_cant" }
      ]
    },
    docket_cant: {
      say: [
        ["vusi", "My friend, I once sold a mended card machine as a new one. A socket can be taken out, and the hole can be closed.", "neutral"],
        ["vusi", "And I know page nine of the salesman's book. \"Admit one small fault, and the customer will believe everything else.\" An honest robot would tell me the faults of his sats. A clever salesman would do the same. I can't tell which you are yet.", "thinking"],
        ["vusi", "I will sell you a pie either way. And I will watch you."]
      ],
      go: "hub"
    },

    // ---- The first payment, and the first refund -----------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [
        ["vusi", "Ziada put a bitcoin wallet on this phone a month ago. She made me write twelve words on a paper, and she looked at the wall while I wrote. I have not opened the wallet since. A salesman knows when somebody is selling to him.", "neutral"],
        ["vusi", "One pie and one coffee. My prices stay as they are, in notes. I type the price, and the phone turns it into sats.", "busy"]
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
        ["vusi", "I have sold you a coffee that I haven't got, and nobody but me can send your sats back. So you make a bill for the coffee, four hundred and seventy-six sats, and I will pay it.", "thinking"]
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
        ["*", "On Vusi's wall are the words NO CREDIT TODAY, ASK TOMORROW. Under those words he chalks a new line. BAD PIE, MONEY BACK, ASK VUSI."]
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
    // The last evening. He has hired out his loudspeakers again, and this time he was paid first.
    eve: {
      say: [
        ["vusi", "PoWBoT! Dr Goodwill has hired my loudspeakers for tonight. This time I took the money first, and he paid for one hour.", "happy"],
        ["vusi", "I shall sit beside the switch, with my watch on my knee."]
      ],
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
    after_hub: {
      ask: [
        { t: "Vusi, the cable from your loudspeakers went into my back. I was the Professor's robot.", if: "story.knows && clue.vusi && !told.vusi && !story.done", go: "told" },
        { t: "Where do your onions come from?", if: "onboard.njeri", once: true, go: "web_njeri" },
        { t: "Where has your card machine gone?", once: true, go: "web_brick" },
        { t: "I told Njeri that bitcoin payments are always free.", if: "bad.bb.free && !fixed.bb.free", go: "fix_free" },
        { t: "I told Graça that bitcoin is only for criminals.", if: "bad.bb.crime && !fixed.bb.crime", go: "fix_crime" },
        { t: "I told Graça that bitcoin is legal everywhere, and that no questions are asked.", if: "bad.bb.legal && !fixed.bb.legal", go: "fix_legal" },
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

    // ---- After the last evening -----------------------------------------------------------------------------------------
    after_end: {
      say: [["vusi", "On Saturday the choir sings on the stage, with my loudspeakers. I gave the women the family price. The salesman's book has no family price, my friend.", "happy"]],
      go: "after_hub"
    },
    after_secret: {
      say: [["vusi", "The Professor paid for my loudspeakers this time, cash first. I have never earned worse money. Good day, robot.", "sad"]],
      end: true
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.vusi"], trust: -1, cam: "two",
      say: [
        ["*", "Vusi puts down the tongs."],
        ["vusi", "So the cable that I plugged in went into your back.", "thinking"],
        ["vusi", "Page one of the salesman's book says, \"Never tell a customer who owned the thing before him.\" You are a terrible salesman, PoWBoT. Leave me alone with my grill for a while.", "wary"]
      ],
      end: true
    },
    back: {
      trust: 2,
      say: [
        ["vusi", "PoWBoT. I have read the salesman's book again. Page nine says, \"Admit one small fault.\" No page says, \"Admit your worst fault.\"", "thinking"],
        ["vusi", "Whatever you are, you are not a salesman, my friend.", "neutral"]
      ],
      end: true
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_free: {
      fix: "bb.free",
      say: [
        ["*", "Vusi stops turning the meat."],
        ["vusi", "\"Always free.\" Say those words again, slowly. I want to enjoy them.", "laugh"],
        ["vusi", "The customer pays a fee to send the sats. The fee is small, and it is seldom nothing. Njeri's wallet app may also keep a small fee.", "neutral"],
        ["vusi", "\"A payment is cheap, and I will check the fee\" would have been true. Go and tell Njeri that."]
      ],
      end: true
    },
    fix_crime: {
      fix: "bb.crime",
      say: [
        ["vusi", "Only for criminals? My friend, criminals use cash, and cars, and telephones. Nobody says that a telephone is only for criminals.", "laugh"],
        ["vusi", "Mulenga tells me that every bitcoin payment written in the record stays there, for anybody to read. A thief does not like a record that never forgets. Tell Graça that honest people use bitcoin too, as honest people use cash.", "thinking"]
      ],
      end: true
    },
    fix_legal: {
      fix: "bb.legal",
      say: [
        ["vusi", "Everywhere, and no questions? My friend, every country asks its own questions about money. I keep a book of the rules for this country.", "wary"],
        ["vusi", "In this country I may take bitcoin, and I owe tax on what I earn. Some countries forbid bitcoin, and some countries have changed their law since last year.", "busy"],
        ["vusi", "Graça's cloth crosses a border, and so do her son's wages. Tell her to ask what the law says on both sides of the border, and to write the answers down.", "neutral"]
      ],
      end: true
    },
    own_refund: {
      say: [
        ["you", "Sunday corrected me. A bitcoin payment can't be reversed. Nobody has a button to reverse it."],
        ["vusi", "In eleven years I never went back to a customer to say that I had told him a wrong thing. How does it feel?", "thinking"],
        ["you", "It felt bad on the way here. It feels better now."],
        ["vusi", "Hm. I owe my aunt a sentence like yours.", "neutral"]
      ],
      go: "hub"
    },
    own_offline: {
      say: [
        ["you", "Mulenga corrected me. Bitcoin keeps running when your street is dark, because it runs on computers all over the world. But your phone can't reach bitcoin without power and a signal."],
        ["vusi", "My sats stay safe in the dark. I just can't reach them until the power comes back.", "thinking"],
        ["vusi", "Then I keep a charged battery and a box of small change under the counter. Now that I know the fault, I can sell sats honestly.", "proud"]
      ],
      go: "hub"
    },
  }
});
