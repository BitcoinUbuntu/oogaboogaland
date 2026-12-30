// Vusi, spaza shop and grill, South Africa. He sold card machines for eleven years and never answered a shopkeeper straight.
// Now PoWBoT must answer the same questions: what it costs, who can take it back, the price board, the dark.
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
        ["vusi", "Welcome, welcome! How is business? I like the wheels.", "happy"],
        ["vusi", "Did you hear that? Eleven years in sales. It doesn't wash off.", "laugh"],
        ["vusi", "I sold card machines to every shop from here to the coast. So go on. Sell me something, and I will tell you which page of the sales book you are on.", "neutral"],
        ["HAGGLE", "He was a salesman. He will ask what it costs before he asks what it does."]
      ],
      ask: [
        { t: "I haven't come to sell you anything.", go: "p_none", trust: 1 },
        { t: "How many lanterns shall I put you down for?", as: "HYPE", go: "p_close", trust: -1 },
        { t: "Why is a card machine holding your door open?", go: "p_door", trust: 1 }
      ]
    },
    p_none: {
      say: [
        ["vusi", "Page nine. \"Make the customer feel safe.\"", "laugh"],
        ["you", "I really haven't."],
        ["vusi", "And you say it so well. I would have hired you.", "thinking"]
      ],
      go: "card"
    },
    p_close: {
      say: [
        ["vusi", "Page two! \"Never ask if. Ask how many.\" I have not heard it done that badly since I trained a man called Gift.", "laugh"],
        ["vusi", "It worked on my own aunt. She still has the machine.", "sad"]
      ],
      go: "card"
    },
    p_door: {
      say: [
        ["vusi", "Because it is heavy, and it is mine. I paid for that machine for thirty-six months. I could have bought a door that stays open by itself.", "neutral"],
        ["vusi", "And I got the staff price.", "sad"]
      ],
      go: "card"
    },
    card: {
      say: [
        ["vusi", "This is the card they gave me. On the front, what shopkeepers ask. On the back, what I was paid to say so that they would stop asking.", "neutral"],
        ["vusi", "In eleven years I never answered one of them straight. You are going to do it for me. If you don't know, say you don't know. That answer is not in the book.", "thinking"]
      ],
      go: "hub"
    },
    again: {
      say: [["vusi", "My friend with the wheels! Come in. The card is still waiting.", "happy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "You have heard somebody sell crypto before.", if: "!vusi.crypto", go: "crypto" },
        { t: "Question one on your card: \"What does it cost me?\"", if: "vusi.crypto && !vusi.fees", go: "fees" },
        { t: "Question two: \"When is the money mine, and who can take it back?\"", if: "vusi.crypto && !vusi.final", go: "final" },
        { t: "Question three: \"What do I write on my price board?\"", if: "vusi.crypto && !vusi.price", go: "price" },
        { t: "The last question is in pen: \"And when the lights go off?\"", if: "vusi.crypto && !vusi.lights", go: "lights" },
        { t: "What do you write in the big book?", if: "vusi.fees && vusi.final && !clue.vusi", minTrust: 3, go: "book" },
        { t: "That is the whole card. One pie and one coffee, please. I will pay in sats.", if: "vusi.fees && vusi.final && vusi.price && clue.vusi", minTrust: 4, go: "pay" },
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
      say: [["vusi", "A quarter turn. Now leave it. Everybody wants to turn the meat, and the meat only wants to be left alone.", "neutral"]],
      go: "hub"
    },

    // ---- Crypto got here first: what do I get for bringing a friend? -------------------------------------------------
    crypto: {
      say: [
        ["vusi", "Heard him? I admired him. For every two friends you brought to the Professor, he paid you a bonus.", "neutral"],
        ["vusi", "A product that pays the customer to find the next customer. I have sold a lot of rubbish, and even I never had that one.", "laugh"],
        ["vusi", "So here is a salesman's question. I bring you two friends. What is my cut?", "thinking"]
      ],
      ask: [
        { t: "Nothing. Nobody pays you to bring people, and nobody pays me.", trust: 1, go: "crypto_yes" },
        { t: "Bring ten, and we will put your face on a banner!", as: "HYPE", trust: -1, go: "crypto_hype" },
        { t: "I could find you something small, for the first few.", trust: -1, go: "crypto_no" },
        { t: "There must be a cut somewhere. There is always a trick. Don't trust any of it.", as: "FUD", trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_yes: {
      say: [
        ["vusi", "Nothing. That is the worst offer I have had in eleven years.", "laugh"],
        ["vusi", "It is also the first one that doesn't need my friends' money.", "neutral"]
      ],
      go: "crypto_done"
    },
    crypto_hype: {
      say: [
        ["vusi", "I have had the banner. My mother still has the banner.", "sad"],
        ["LEDGER", "The answer was nothing. Nobody is paid for bringing people in."]
      ],
      go: "crypto_done"
    },
    crypto_no: {
      say: [
        ["vusi", "And there it is. The small something comes out of the next man's pocket.", "wary"],
        ["LEDGER", "There is nothing to find. Nobody is paid for bringing people in, and that was the answer."]
      ],
      go: "crypto_done"
    },
    crypto_fud: {
      say: [
        ["vusi", "You have come into my shop to talk me out of your own product.", "laugh"],
        ["vusi", "I asked what my cut is. \"Be afraid\" is not an answer. It is another way of selling."]
      ],
      go: "crypto_done"
    },
    crypto_done: {
      set: ["vusi.crypto"],
      say: [["vusi", "Right. The card. Four questions, and no page numbers.", "busy"]],
      go: "hub"
    },

    // ---- Question one: what does it cost? ------------------------------------------------------------------------------
    fees: {
      say: [
        ["vusi", "My machine first, so it is fair. Out of every hundred, it took three. Then a rent every month, busy or dead. Then the paper roll, which they sold me.", "busy"],
        ["vusi", "I was trained to say, \"Your customer never sees it.\" That was true. I never saw it either, until I owned a shop.", "laugh"],
        ["vusi", "Now yours. What does it cost me?", "neutral"]
      ],
      ask: [
        { t: "The customer pays for the journey, and it is small. Your wallet app may charge you. Changing sats into rand costs again.", need: "lightning", go: "fees_full", trust: 2 },
        { t: "Usually less than one in a hundred.", go: "fees_usually" },
        { t: "Nothing at all.", go: "fees_nothing" },
        { t: "I don't know all of it. Where would you look?", go: "fees_ask", trust: 1 }
      ]
    },
    fees_full: {
      say: [["vusi", "Three places. And one of them was bad news for you, and you said it anyway.", "happy"]],
      go: "fees_done"
    },
    fees_usually: {
      say: [["vusi", "\"Usually.\" Page six. I believe your number. I am asking for names. Who takes it, and from whom?", "thinking"]],
      go: "fees_done"
    },
    fees_nothing: {
      say: [["vusi", "Every man who told me \"nothing\" had a \"something\" he had not reached yet. I know. I was that man. I had the shoes.", "wary"]],
      go: "fees_done"
    },
    fees_ask: {
      say: [["vusi", "I would stand at every door the money goes through, and see whose hand is out. Come. We will walk it.", "happy"]],
      go: "fees_done"
    },
    fees_done: {
      set: ["vusi.fees"], learn: ["fees"],
      say: [
        ["vusi", "Door one, the journey. The customer pays that, and it is small. Door two, my wallet app. Some of them take a little when money comes in.", "thinking"],
        ["vusi", "Door three, whoever changes my sats into rand. So I must read what my app charges before I love it."],
        ["vusi", "Cheaper than the machine, if I choose well. \"If you choose well\" would have got me sacked.", "happy"]
      ],
      go: "hub"
    },

    // ---- Question two: when is it mine, and who can take it back? ------------------------------------------------------
    final: {
      say: [
        ["vusi", "With the card, I sell a chicken on Friday night and the money arrives on Tuesday. My butcher has never heard of Tuesday.", "neutral"],
        ["vusi", "Then, three months later, a man I have never met tells his bank that he never ate my chicken. The bank takes the money back out of my account.", "angry"],
        ["vusi", "So. A customer pays me with yours, and it is wrong. Too much, or a bad pie. What do I do?", "thinking"]
      ],
      ask: [
        { t: "Easy. If it goes wrong, you just reverse it.", if: "!bad.bb.refund && !cleared.bb.refund", bad: "bb.refund", trust: -1, go: "refund_bad" },
        { t: "You pay them back yourself. A new payment, from you to them.", go: "final_right", trust: 1 },
        { t: "The wallet company can cancel it, if you ring them quickly.", go: "final_ring" }
      ]
    },
    refund_bad: {
      say: [
        ["vusi", "Reverse it. Who presses the button? If there is a button, somebody's finger is on it, and I am back with the bank and the chicken.", "angry"],
        ["vusi", "Go and sit in Sunday's chair. Ask the barber how much of that Saturday he was able to reverse.", "wary"]
      ],
      go: "final_done"
    },
    final_right: {
      say: [["vusi", "So I refund because I decide to. Like cash. I open the till and I put it in her hand.", "thinking"]],
      go: "final_done"
    },
    final_ring: {
      say: [
        ["vusi", "I have rung those numbers. \"Press one to wait.\"", "laugh"],
        ["LEDGER", "Once it has arrived, nobody can pull it back. Not a bank, not a company, not the customer."]
      ],
      go: "final_done"
    },
    final_done: {
      say: [
        ["vusi", "It arrives in seconds, and nobody can take it back. That is lovely for the shop. Now stand on the customer's side of my counter.", "thinking"],
        ["vusi", "Mrs Dlamini on my road bought a fridge. The box had bricks in it. Her bank got the money back. With yours, what does Mrs Dlamini get?", "wary"]
      ],
      ask: [
        { t: "Nothing, unless the seller chooses to pay her back. It is like handing over cash.", go: "dlamini_right", trust: 1 },
        { t: "Sellers will be honest, because the system is honest.", go: "dlamini_tech" },
        { t: "She should pay this way for a pie from you. For a fridge from a stranger, she should use her card.", go: "dlamini_right", trust: 1 }
      ]
    },
    dlamini_right: {
      set: ["vusi.final"], learn: ["final"],
      say: [
        ["vusi", "You have just told me when to use the other product. In eleven years I never did that once.", "proud"],
        ["vusi", "Then I will do my refunds where everybody can see. BAD PIE, MONEY BACK, ASK VUSI. If no bank can make me do it, people must know that I will.", "happy"]
      ],
      go: "hub"
    },
    dlamini_tech: {
      set: ["vusi.final"], learn: ["final"],
      say: [
        ["vusi", "The bricks were very honest. They weighed exactly what a fridge weighs.", "neutral"],
        ["you", "I was wrong. She gets nothing back unless the seller chooses. For a fridge from a stranger, she should use her card."],
        ["vusi", "Better. For a pie, she knows where I live. I will write it on the wall: BAD PIE, MONEY BACK, ASK VUSI.", "happy"]
      ],
      go: "hub"
    },

    // ---- Question three: the price board -------------------------------------------------------------------------------
    price: {
      say: [["vusi", "The price of your bitcoin moves all day. Do I stand at my board with a wet cloth and a piece of chalk, like a man emptying a boat with a cup?", "busy"]],
      ask: [
        { t: "Leave your prices in rand. The phone works out the sats each time somebody pays.", go: "price_right", trust: 1 },
        { t: "Keep prices in rand, and change what you owe the butcher back into rand the same day. The price can fall a long way overnight.", need: "volatility", go: "price_night", trust: 2 },
        { t: "Choose a price in sats and never change it.", go: "price_fixed" }
      ]
    },
    price_right: {
      say: [
        ["vusi", "Good. My prices stay where I put them. But I shut at nine with sats in the phone, and at six the butcher wants rand. What happens in the night?", "thinking"],
        ["you", "I don't know. It could go up. It could go down a long way."],
        ["vusi", "Then the butcher's share goes into rand before I lock the door. I keep overnight only what I can afford to lose a little of.", "neutral"]
      ],
      go: "price_done"
    },
    price_night: {
      say: [["vusi", "You got that from Adjoa. She has fed people on Thursday with what was left of Tuesday's money.", "happy"]],
      go: "price_done"
    },
    price_fixed: {
      say: [
        ["vusi", "And my flour? My butcher? They want rand, and they do not wait for your sats to come back up.", "wary"],
        ["LEDGER", "Prices on the board stay in rand. The phone works out the sats at each sale. What he owes tomorrow, he changes into rand tonight."]
      ],
      go: "price_done"
    },
    price_done: {
      set: ["vusi.price"],
      say: [["vusi", "That goes on the card. Next.", "busy"]],
      go: "hub"
    },

    // ---- The last question: the dark -----------------------------------------------------------------------------------
    lights: {
      say: [["vusi", "I wrote that one myself. It is Tuesday night. It is raining, the power is off, and the phone tower has gone quiet. Four people want supper. Go.", "neutral"]],
      ask: [
        { t: "No power, no signal, no problem! It just WORKS!", as: "HYPE", if: "!bad.bb.offline && !cleared.bb.offline", bad: "bb.offline", trust: -1, go: "offline" },
        { t: "Then you take cash until the signal comes back.", go: "lights_cash", trust: 1 },
        { t: "People have sent bitcoin by radio, and by satellite.", go: "lights_radio" }
      ]
    },
    offline: {
      set: ["vusi.lights"],
      say: [
        ["*", "Vusi switches off his phone and lays it on the counter between you."],
        ["vusi", "Go on, then. Make it work.", "wary"],
        ["vusi", "Mulenga ran a power station before he mended radios. Ask him what your network needs. Then come back and tell me about the dark."]
      ],
      go: "hub"
    },
    lights_cash: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Cash. You came all this way to sell me cash.", "laugh"],
        ["vusi", "My card machine died in the dark as well. The sales book had a line for that. It began, \"In the unlikely event.\" It happened every Tuesday.", "sad"]
      ],
      go: "hub"
    },
    lights_radio: {
      set: ["vusi.lights"],
      say: [
        ["vusi", "Lovely. I will tell four people in the rain to come back with a satellite.", "laugh"],
        ["LEDGER", "It is true, and it is no use to a man selling pies. Both phones need a signal. Without one, he takes cash."]
      ],
      go: "hub"
    },

    // ---- The big book, and what falls out of it ------------------------------------------------------------------------
    book: {
      cam: "close",
      say: [
        ["vusi", "Every sale. The date, what it was, how many sats, and what that was in rand at that minute. The tax office here wants it in rand.", "proud"],
        ["vusi", "Other countries have other rules. Ask somebody who knows yours.", "neutral"],
        ["*", "A pink slip falls out of the book. HIRE: 1 amplifier, 2 speakers, 1 microphone, 3 weeks. HIRER: Prof. After PAID, nothing is written."]
      ],
      ask: [
        { t: "You hired him the speakers.", go: "docket" },
        { t: "He never paid you.", go: "docket_paid" },
        { t: "[Put the slip back in the book]", go: "docket", trust: 1 }
      ]
    },
    docket_paid: {
      say: [["vusi", "That is what I tell people. \"He robbed me too, you know.\" They nod, and they never ask what he hired. It is a good line.", "sad"]],
      go: "docket"
    },
    docket: {
      set: ["clue.vusi"],
      say: [
        ["vusi", "I set it up myself. I stood at the back with my thumb in the air, so that he knew they could hear him at the gate.", "sad"],
        ["vusi", "And I knew. I don't mean I knew what his coin was. I knew his pauses. He asked a question, he waited, and he let them nod. That is page four. That is my page four."],
        ["vusi", "I stood there thinking, this man is good.", "angry"],
        ["vusi", "His robot never said a word by itself. A cable ran from its back into my amplifier. I plugged it in every Saturday. Turn round.", "thinking"],
        ["*", "You turn round. He looks at your back for some time."],
        ["vusi", "No socket. Hm.", "neutral"]
      ],
      ask: [
        { t: "Why do you keep the slip?", go: "slip" },
        { t: "[Say nothing]", go: "hub" }
      ]
    },
    slip: {
      say: [["vusi", "It is a record.", "neutral"]],
      go: "hub"
    },

    // ---- The first payment, and the first refund -----------------------------------------------------------------------
    pay: {
      cam: "two",
      say: [["vusi", "One pie, one coffee. The coffee is from Spéciose's co-op, so drink it with respect.", "busy"]],
      phone: { kind: "invoice", to: "Vusi's Spaza", for: "1 pie, 1 coffee", sats: 1350, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["vusi", "A refused pie. And no reason given. At least a bank sends a number.", "laugh"],
        ["vusi", "No hard feelings. Page fourteen: \"A no is only a not yet.\" A horrible page.", "neutral"]
      ],
      go: "hub"
    },
    paid: {
      say: [
        ["vusi", "It is in? Already? For eleven years I told people \"three working days\".", "happy"],
        ["vusi", "Pie! Mind the gravy.", "busy"],
        ["+", "pie"],
        ["*", "He tips the coffee pot over a cup. One drop comes out."],
        ["vusi", "I have sold you a coffee that I haven't got. No, wait. This is good. This is question two. Refund!", "laugh"],
        ["vusi", "There is no button. So this time you make the bill, and I pay you.", "thinking"]
      ],
      ask: [
        { t: "[Make him a bill for the coffee]", go: "refund" },
        { t: "Keep it. Call it a tip.", go: "refund_tip" }
      ]
    },
    refund_tip: {
      say: [["vusi", "No. Then I have learned nothing, and you have bought a coffee that doesn't exist. Make the bill.", "neutral"]],
      go: "refund"
    },
    refund: {
      sats: 476, onboard: true, cam: "wide",
      say: [
        ["*", "Four hundred and seventy-six sats come back to your phone."],
        ["vusi", "Nobody made me do that. In eleven years I never saw anybody give a refund only because it was right.", "proud"],
        ["vusi", "Chisomo! Tie that lantern to the card machine. It has held my door open for three years. It can hold a lantern.", "happy"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [["vusi", "Two students paid in sats just now. Then they stood and waited for a paper slip. I said, \"Look at my face. That is your slip.\"", "happy"]],
      go: "after_hub"
    },
    after_again: {
      say: [["vusi", "My friend with the wheels! The pies are hot.", "happy"]],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["vusi", "Do you know what is strange? People ask me questions now, and I just answer them. It is so much quicker.", "laugh"],
        ["vusi", "And I found a charge in my wallet app that I had missed. A small one. It is on the card now, in red.", "proud"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["vusi", "I have taken the amplifier out and cleaned it. The speakers too.", "neutral"],
        ["vusi", "If anybody stands on that stage again, he will need sound. And this time I will be the one at the switch.", "thinking"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "Where do your onions come from?", if: "onboard.njeri", go: "web_njeri" },
        { t: "You have coffee again.", if: "onboard.speciose", go: "web_speciose" },
        { t: "What holds the door open now?", go: "web_brick" },
        { t: "Was it me, on that stage?", if: "!seen.vusi.me", go: "me" },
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
        ["vusi", "From Njeri. I pay her with the sats I took for the pies. Nobody changes anything, so nobody takes a cut for changing it.", "happy"],
        ["vusi", "She asked what I charge for a fried onion. I told her, that is page one. Never tell your supplier your price.", "laugh"]
      ],
      go: "after_hub"
    },
    web_speciose: {
      say: [["vusi", "I paid the co-op an hour ago. Two women had to unlock something before I got my receipt. I have met banks with less security and worse manners.", "happy"]],
      go: "after_hub"
    },
    me: {
      say: [
        ["vusi", "My friend, I was a salesman. I don't say yes or no until I have read the back of a thing.", "thinking"],
        ["vusi", "I have read your back. That one could not say good morning without my amplifier. You have talked in my shop for an hour, and nothing is plugged in."]
      ],
      go: "after_hub"
    },
    web_brick: {
      say: [["vusi", "A brick. No contract. The machine was thirty-six months, and I had to fight them down from forty-eight.", "laugh"]],
      go: "after_hub"
    },

    // ---- Putting other people's wrong claims right -------------------------------------------------------------------
    fix_free: {
      fix: "bb.free",
      say: [
        ["*", "Vusi stops turning the meat."],
        ["vusi", "\"Always free.\" Say it again, slowly. I want to enjoy it.", "laugh"],
        ["vusi", "Tell her this. The customer pays for the journey, and it is small. Her wallet app may take a little. And big payments can go by bitcoin's main road, where the price goes up when it is busy. Some days that costs more than an onion.", "neutral"],
        ["vusi", "And tell her that \"always\" was the lie. \"Cheap, and let us check\" would have been true.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_crime: {
      fix: "bb.crime",
      say: [
        ["vusi", "Only for criminals. Then crime is slow today. My last bitcoin sale was one pie.", "laugh"],
        ["vusi", "Criminals use it. They use cash too, and cars, and telephones. Most of it is ordinary people moving ordinary money.", "neutral"],
        ["vusi", "And bitcoin's main record is open to everybody, for ever. A thief who uses it leaves footprints that never wash away. Tell Graça it is a tool. She sells scissors.", "thinking"]
      ],
      go: "fix_back"
    },
    fix_legal: {
      fix: "bb.legal",
      say: [
        ["vusi", "Everywhere, and no questions? My friend, I keep a whole book of questions.", "wary"],
        ["vusi", "Here I may take it, and I owe tax on it. Some countries ban it. Some want a licence. Some have changed the law since last year.", "busy"],
        ["vusi", "Graça's cloth and her son's wages both cross a border. That is two sets of rules. Tell her to ask on both sides, and to write everything down.", "neutral"]
      ],
      go: "fix_back"
    },
    own_refund: {
      say: [
        ["you", "Sunday put me right. There is no button, and nobody to press one. The time to check a payment is before you make it."],
        ["vusi", "In eleven years I never once went back to a customer to say I had told him wrong. How does it feel?", "thinking"],
        ["you", "Bad on the way here. Better now."],
        ["vusi", "That goes on the card as well.", "happy"]
      ],
      go: "fix_back"
    },
    own_offline: {
      say: [
        ["you", "Mulenga put me right. The network keeps running when your street is dark, because it is spread across the world. But your phone can't reach it without power and a signal."],
        ["vusi", "So it is all still running. I just can't get to it.", "thinking"],
        ["vusi", "Then I keep a charged battery, a torch and a tin of small change under the counter. The Tuesday kit. I can sell a thing once I know what is wrong with it.", "proud"]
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
