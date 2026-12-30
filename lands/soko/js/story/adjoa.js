// Adjoa, chop bar, Ghana. One meal, told slowly: what inflation does to a pot, what a swinging price does to a promise,
// and the tin under the counter that nobody is to lift.
SK.story.add("adjoa", {
  start: [
    { if: "onboard.adjoa && count.onboard >= 6 && seen.adjoa.after_mid", go: "after_late" },
    { if: "onboard.adjoa && count.onboard >= 3 && seen.adjoa.after", go: "after_mid" },
    { if: "onboard.adjoa", go: "after" },
    { if: "clue.adjoa", go: "again_tin" },
    { if: "met.adjoa", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.adjoa"], cam: "two",
      say: [
        ["adjoa", "Sit.", "neutral"],
        ["you", "I don't eat."],
        ["adjoa", "Did I ask you what you do? Sit. You're blocking the light, and I'm counting.", "busy"],
        ["*", "Adjoa counts the bowls going out. When they come back, she counts them again. Between two numbers she sets one in front of you: light soup, one piece of fish, steam."],
        ["UBUNTU", "The benches are full, and she has given a chair to a machine with that face. Be very careful with this."],
        ["STATIC", "Under the counter there's a blue tin with a lid. Three people have reached past it. All three reached round."]
      ],
      ask: [
        { t: "Thank you. I'll keep it warm for somebody.", go: "sit_warm", trust: 1 },
        { t: "I could show you a better way to save.", go: "sit_save", trust: -1 },
        { t: "Why are you being kind to me?", go: "sit_kind" }
      ]
    },
    sit_warm: {
      say: [
        ["*", "You put both hands round the bowl. You run a little hot. It holds."],
        ["adjoa", "Hm. The last one only waved.", "thinking"],
        ["adjoa", "That's Sunday's. He comes in, he says my rice insults his whole country, he eats two plates. Keep it warm.", "happy"]
      ],
      go: "again"
    },
    sit_save: {
      say: [
        ["*", "Her ladle stops over the pot. One drop falls. She waits for it before she speaks."],
        ["adjoa", "I've been shown a better way. It had a microphone. Drink your soup.", "angry"],
        ["HAGGLE", "Nobody opens with savings to a woman who's holding something hot."]
      ],
      go: "again"
    },
    sit_kind: {
      say: [
        ["adjoa", "I'm not being kind. I'm looking at you. A person sitting down is easier to look at.", "neutral"],
        ["*", "She looks at you. It takes as long as it takes."],
        ["adjoa", "I was born on a Monday, that's what my name is. Monday people finish what they start. I haven't started with you yet.", "thinking"]
      ],
      go: "again"
    },
    // ---- Crypto got here first: what makes this any different from his coin? ----------------------------------------
    crypto: {
      say: [
        ["adjoa", "I feed everybody. The crypto men ate here too, three weeks, and they praised the fish.", "neutral"],
        ["adjoa", "A woman on that bench asked for some of hers back. He told her it was sleeping. Locked. Ninety days, for her own good. You don't wake a thing that's growing.", "sad"],
        ["UBUNTU", "'A woman on that bench.' She said it to the blue tin."]
      ],
      go: "crypto_q"
    },
    crypto_q: {
      say: [["adjoa", "Yours. If I put some in on Monday and my roof goes on Tuesday, how many days is it asleep?", "thinking"]],
      ask: [
        { t: "Only a short while, so that it can grow.", once: true, trust: -1, go: "crypto_no" },
        { t: "Forget the roof! By Friday you'll buy a HOUSE!", as: "HYPE", once: true, trust: -1, go: "crypto_hype" },
        { t: "None. If the wallet's yours, you can spend it on Tuesday. It might be worth less than on Monday, and I'd tell you that first.", trust: 1, go: "crypto_yes" },
        { t: "Don't touch it. It'll be worth nothing by Christmas.", as: "FUD", if: "!bad.bb.zero && !cleared.bb.zero", bad: "bb.zero", once: true, trust: -1, go: "crypto_fud" }
      ]
    },
    crypto_no: { say: [
        ["UBUNTU", "Her hand has gone to the lid of the tin. You've just used his sentence."],
        ["adjoa", "Growing. Yes. That was the word.", "wary"]
      ], go: "crypto_q" },
    crypto_hype: { say: [
        ["adjoa", "I have a house. It's the roof I asked about.", "angry"]
      ], go: "crypto_q" },
    crypto_fud: { say: [
        ["adjoa", "The man in white knew what it would be worth by Christmas as well.", "wary"],
        ["UBUNTU", "She's right. You've just made his promise, upside down."]
      ], go: "crypto_q" },
    crypto_yes: {
      set: ["adjoa.crypto"],
      say: [
        ["*", "She stirs the whole way round the pot before she answers."],
        ["adjoa", "He never once told me about the 'less'. Eat your soup. Look at it, then.", "neutral"]
      ],
      go: "again"
    },

    again: {
      say: [["*", "The pot mutters. Adjoa has fed the grandparents of half this bench, and she corrects their elbows in the same voice."]],
      ask: [
        { t: "You fed me. You still think I'm one of his.", if: "!adjoa.crypto", go: "crypto" },
        { t: "How long have you had that ladle?", if: "adjoa.crypto && !adjoa.ladle", go: "ladle" },
        { t: "You said the coin shrank. So where do people keep things that don't?", if: "adjoa.ladle && !adjoa.swing", go: "saving" },
        { t: "[She's looking at the tin. Look at it too.]", if: "adjoa.swing", minTrust: 4, go: "tin" },
        { t: "I told you it only goes up. It doesn't.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. I made that up.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you to move all your savings. That was bad advice.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Wash bowls. Count them out loud.]", if: "trust.adjoa < 4", trust: 1, go: "bowls" },
        { t: "[Leave, and thank her]", go: "end" }
      ]
    },
    bowls: {
      say: [
        ["you", "Twenty-six, twenty-seven, twenty-eight."],
        ["adjoa", "Twenty-nine. Kofi's sitting on one.", "neutral"],
        ["*", "Kofi, who is seventy, lifts himself an inch. Twenty-nine."]
      ],
      go: "again"
    },

    ladle: {
      cam: "close",
      say: [
        ["adjoa", "This? My grandmother's. The handle's been changed twice. The bowl of it, never.", "proud"],
        ["adjoa", "When I was a girl one coin filled it. Then five coins. Then a note. Then so many notes that people brought them in a carrier bag, and I weighed the bag with my hand and said, sit, it's about right."],
        ["adjoa", "Then one July the government took four zeros off the money. Ten thousand on Saturday, one on Monday. Everybody clapped. And we started climbing again from the one.", "laugh"],
        ["*", "She lifts the ladle, full, level, and tips it back without losing any."],
        ["adjoa", "Same ladle. So, clever coin. What changed?", "thinking"]
      ],
      ask: [
        { t: "The money did. Each note holds less soup than it used to.", go: "ladle_money", trust: 1 },
        { t: "The fish, the gas, the lorry. Things got dearer.", go: "ladle_things" },
        { t: "When notes are easier to make than fish, the notes lose.", need: "scarcity", go: "ladle_scarce", trust: 2 }
      ]
    },
    ladle_money: {
      say: [["adjoa", "And the one holding the notes feels rich right up to the counter.", "neutral"]],
      go: "ladle_done"
    },
    ladle_things: {
      say: [
        ["adjoa", "Some years, yes. When the rains fail, tomatoes go up. Then the rains come and tomatoes come down.", "thinking"],
        ["adjoa", "I've had fifty years of rain, good and bad. The soup never once went back to a coin."],
        ["LEDGER", "She has separated a price shock from a long inflation, using a tomato. Both are real. One of them goes home again."]
      ],
      go: "ladle_done"
    },
    ladle_scarce: {
      say: [
        ["adjoa", "Mzee Kito and his cowries. He told me that one when I was thirty. I gave him extra fish for it, and he's been telling it to me ever since.", "laugh"]
      ],
      go: "ladle_done"
    },
    ladle_done: {
      set: ["adjoa.ladle"], learn: ["inflation"],
      say: [
        ["LEDGER", "Inflation: prices rising across the board, year on year. More money chasing the same fish does it. So does a currency people are running away from."],
        ["adjoa", "I'll tell you what I did, since you're washing my bowls in your mind. I never made the ladle smaller. I'd have died.", "neutral"],
        ["*", "She turns her back to you to say the rest, and does something unnecessary to the salt."],
        ["adjoa", "I cut the fish smaller. One bad year I cut it so small that a child asked me what it was.", "sad"],
        ["UBUNTU", "She's never told the bench that. She checked who was sitting nearest first."]
      ],
      go: "again"
    },

    saving: {
      say: [
        ["adjoa", "Where? In anything that isn't notes. My brother keeps his in cement. Forty bags, for a house. My neighbour keeps hers in goats.", "neutral"],
        ["HAGGLE", "How are the goats?"],
        ["adjoa", "The goats had a cough. The cement got wet, so now he has forty stones.", "laugh"],
        ["adjoa", "This bitcoin of yours. If the government wants more of it, can they print it? Can you?", "thinking"]
      ],
      ask: [
        { t: "No. Twenty-one million and it stops. So it ONLY GOES UP!", as: "HYPE", if: "!bad.bb.up && !cleared.bb.up", bad: "bb.up", trust: -1, go: "up" },
        { t: "No. There's a limit of twenty-one million, and nobody can print past it.", go: "supply", trust: 1 },
        { t: "A government can't, but the bitcoin company could.", go: "supply_company" }
      ]
    },
    up: {
      say: [
        ["HYPE", "It's just maths, sweetheart! Fewer of them, more of us!"],
        ["adjoa", "There's only one of my brother's house. Nobody has ever wanted it.", "wary"],
        ["adjoa", "Go and sit with Mzee Kito. Ask him about a thing being rare and a thing being dear. And don't say 'only up' in a room with a floor.", "neutral"]
      ],
      go: "swing"
    },
    supply: {
      say: [
        ["adjoa", "So nobody can water it.", "thinking"],
        ["LEDGER", "Nobody can add to it. That tells her how many there are. It tells her nothing about what one will fetch on Friday."]
      ],
      go: "swing"
    },
    supply_company: {
      say: [
        ["LEDGER", "There's no company. The limit, twenty-one million, is enforced by everybody who runs the software. A person printing extra would find the others simply ignore it."],
        ["you", "I had that wrong. Nobody can print past the limit, because all the others check."],
        ["adjoa", "Like this bench when somebody says he's paid.", "laugh"]
      ],
      go: "swing"
    },
    swing: {
      say: [
        ["adjoa", "Then answer me with rice. On Monday I put the price of one bag of rice into it. On Friday I take it out. What have I got?", "neutral"],
        ["*", "The bench has gone quiet. Kofi has stopped chewing. Everybody here has a bag of rice in their life."]
      ],
      ask: [
        { t: "A bag. Or a bag and a chicken. Or two-thirds of a bag. I can't tell you which.", go: "swing_right", trust: 1 },
        { t: "Over many years it's done well.", go: "swing_years" },
        { t: "If your money's melting anyway, the safe thing is to move all your savings, today.", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "allin" }
      ]
    },
    swing_right: {
      say: [
        ["adjoa", "Two-thirds of a bag.", "thinking"],
        ["adjoa", "Thank you. The man in the white suit only ever had the chicken in his story.", "neutral"]
      ],
      go: "swing_done"
    },
    swing_years: {
      say: [
        ["adjoa", "I didn't say years, I said Friday. School doesn't ask me about many years. School has a date.", "angry"],
        ["STATIC", "She said rice. Then she said school."],
        ["you", "By Friday it could be less. Much less. I should've started there."]
      ],
      go: "swing_done"
    },
    allin: {
      say: [
        ["*", "Adjoa puts the lid on the pot. Without the steam you can see her face properly."],
        ["adjoa", "Melting, yes. Slowly. I can watch it, I can plan round it, I can cut the fish. And you'd have me run out of a leaking house into the sea.", "angry"],
        ["UBUNTU", "That landed somewhere. Her hand went down, under the counter, and came back with nothing."],
        ["adjoa", "Spéciose looks after other people's savings. Say that sentence to her. Stand near the door when you do.", "wary"]
      ],
      go: "swing_done"
    },
    swing_done: {
      set: ["adjoa.swing"], learn: ["volatility"],
      say: [
        ["LEDGER", "For the record. It has lost more than half its price several times, sometimes within months. Climbing back from the big falls took years, and nothing says it has to do it again."],
        ["adjoa", "So the cedi leaks and this one jumps. A leaking pot and a jumping goat.", "laugh"],
        ["adjoa", "Money I need by a date can't be on a goat."],
        ["*", "She counts the bowls. Twenty-nine. She counts them again. In between, she glances down at the blue tin, and that she doesn't count at all."]
      ],
      go: "again"
    },

    tin: {
      cam: "close",
      say: [
        ["*", "The benches empty. People go back to their stalls. Adjoa wipes a counter that's already clean, all the way along, until she's standing over it."],
        ["adjoa", "You've strong arms. Lift that up here for me.", "neutral"],
        ["*", "It's heavy. It shifts as you lift it, all at once, with a dry hiss, like rain a long way off."],
        ["HAGGLE", "Coins clink, notes slide about. That isn't either.", "keep"],
        ["UBUNTU", "Then don't say so. She knows what it sounds like."]
      ],
      ask: [
        { t: "[Set it down gently. Say nothing.]", go: "tin_open", trust: 1 },
        { t: "That's not money.", go: "tin_open" },
        { t: "Shall I put it back?", go: "tin_back" }
      ]
    },
    tin_back: {
      say: [["adjoa", "I've put it back every night for a year. Leave it where it is.", "sad"]],
      go: "tin_open"
    },
    tin_open: {
      set: ["clue.adjoa"], cam: "close",
      say: [
        ["*", "She takes off the lid. Maize. Dry kernels, nearly to the top."],
        ["adjoa", "My granddaughter Esi is going to be a nurse. One year done. Her second year's fees live in this tin. Her mother knows that. Esi knows that.", "neutral"],
        ["adjoa", "I'd kept one note back that Saturday, for salt. Going past Njeri's I had her break it, so I could give him half of that as well.", "sad"],
        ["adjoa", "My daughter dusts under here. So it must weigh right when she moves it. I tried beans. Beans are too light."],
        ["*", "She levels the maize with the side of her hand, exactly as she levels rice."],
        ["adjoa", "I count everything twice. I counted that once, and I've told nobody. And now I've told a thing with a coin for a face.", "sad"],
        ["HYPE", "We can fix this! We can win it BACK! Say it! Oh, say it, look at her!"]
      ],
      ask: [
        { t: "You could still win it back, if you put in everything you've got.", as: "HYPE", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "tin_win" },
        { t: "Bitcoin won't get it back. If anyone tells you it will, that's him again.", go: "tin_straight", trust: 1 },
        { t: "When are the fees due?", go: "tin_due", trust: 1 }
      ]
    },
    tin_win: {
      say: [
        ["*", "She doesn't shout. She puts the lid back on, and presses round the edge with her thumb, a little at a time, the whole way."],
        ["adjoa", "You heard him say that. Somewhere in there, you've kept it.", "angry"],
        ["LOCK", "The second scam is always sold to the people who lost to the first one. Listen to me next time. Listen to anyone but him.", "keep"],
        ["adjoa", "Take that to Spéciose, and come back without it.", "wary"]
      ],
      go: "tin_rule"
    },
    tin_straight: {
      say: [
        ["adjoa", "Good. If you'd said the other thing I would have put you in the river.", "neutral"],
        ["UBUNTU", "She means it. She's also moved the fish bone out of your bowl."]
      ],
      go: "tin_rule"
    },
    tin_due: {
      say: [
        ["adjoa", "Ten weeks. There. You ask like a person who owes money.", "thinking"],
        ["adjoa", "Sixty-one bowls a day, less what goes to Njeri, gas, the girl who helps. I can fill a third. I've done it four ways and it's a third.", "sad"]
      ],
      go: "tin_rule"
    },
    tin_rule: {
      say: [
        ["adjoa", "So here's what I've been turning over while you warmed that soup. I sell the soup, somebody pays me in this. I haven't put anything in. I've been paid.", "thinking"],
        ["LEDGER", "Correct, and it's the safest way to begin. What she earns that way she can spend or change to cedis the same day."],
        ["adjoa", "First the pot: tomatoes, fish, gas. Then the tin, in cedis, real ones, on top of this rubbish till it's all pushed out. After that, if it's Friday and there's a spoonful left, the spoonful can stay on the goat."],
        ["you", "And if the goat runs off?"],
        ["adjoa", "Then I've lost a spoon.", "neutral"],
        ["*", "She takes a pencil from her headscarf and writes it on the inside of the tin's lid: POT. TIN. SPOON. She reads it twice."]
      ],
      go: "again_tin"
    },
    again_tin: {
      say: [["*", "The tin is back under the counter. Its lid is on the wrong way up, so that she can read it."]],
      ask: [
        { t: "I'd like to buy a bowl of soup.", minTrust: 4, go: "pay" },
        { t: "Does Esi have to hear it from the tin?", if: "!seen.adjoa.esi", go: "esi", trust: 1 },
        { t: "I told you it only goes up. It doesn't.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. I made that up.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you to put everything in. That was bad advice.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Dry the bowls. Miss none.]", if: "trust.adjoa < 4", trust: 1, go: "dry" },
        { t: "[Leave, and thank her]", go: "end" }
      ]
    },
    dry: {
      say: [["*", "You dry twenty-nine bowls. She checks two, then only one, then she lets you stack them."]],
      go: "again_tin"
    },
    esi: {
      say: [
        ["adjoa", "She'd stop her studies. She'd come here, tie on a cloth, and say, Nana, I prefer it. And I would have to watch her prefer it.", "sad"],
        ["adjoa", "Don't you go repairing me. Ziada repairs things. You're holding a bowl.", "neutral"]
      ],
      go: "again_tin"
    },

    pay: {
      cam: "two",
      say: [
        ["adjoa", "It's the bowl you've been holding. Sunday's late, he can have the next one. Yes, you'll pay for it and he'll eat it. That's how a chop bar works.", "happy"],
        ["*", "She types the price in cedis with one finger, checks it, deletes it, and types the same price again."]
      ],
      phone: { kind: "invoice", to: "Adjoa Chop Bar", for: "Light soup, 1 bowl", sats: 760, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [
        ["adjoa", "You looked twice and said no. I can't be angry with somebody who looks twice.", "laugh"],
        ["adjoa", "But the soup costs what it costs."]
      ],
      go: "again_tin"
    },
    paid: {
      onboard: true, cam: "close",
      say: [
        ["*", "There's a bell by the pot, for telling the back kitchen that a bowl is ready. The phone makes its small noise, and she rings the bell at it."],
        ["adjoa", "Seven hundred and sixty.", "thinking"],
        ["*", "She puts the phone face down. She waits. She turns it over."],
        ["adjoa", "Seven hundred and sixty. It didn't move while I wasn't looking.", "neutral"],
        ["LEDGER", "The sats won't. What they buy will. She knows. She's just enjoying the first part."],
        ["adjoa", "I don't trust it. I don't trust the cedi, and I've been cooking for it all my life. Hang that lamp up. Higher. They have to see it from the lorry park.", "busy"],
        ["*", "Sunday comes in, stops, and looks from the lantern to you to the bowl. He picks up the spoon and says that Ghana has gone too far this time. He says it again, more slowly, until the bowl is empty."],
        ["adjoa", "You paid for it, you wash it.", "laugh"],
        ["+", "bowl"]
      ],
      end: true
    },

    after: {
      say: [
        ["adjoa", "I sent the soup money straight to Njeri for tomatoes. It was in my hand about as long as a hot potato.", "happy"],
        ["adjoa", "The first spoon is Friday. I haven't decided if I like Fridays.", "thinking"]
      ],
      go: "after_hub"
    },
    after_mid: {
      say: [
        ["*", "There's a young woman behind the counter, tying on a cloth. She ties it like someone who has read how."],
        ["adjoa", "That's Esi. She came on the lorry, so I opened the tin for her. She laughed! Then she cried, then she asked how many cups of maize it was. She'll be a good nurse, she wants the number.", "proud"],
        ["adjoa", "She wanted to give up the course and stay. I said, Saturdays. Only Saturdays. We shook hands on it like two lawyers.", "neutral"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["*", "Adjoa bangs the blue tin on the counter. It hisses, and in the hiss there's something flat and solid, knocking."],
        ["adjoa", "The first of it. Cedis. The goats got the maize that came out. And I put on my good cloth and rang the school to ask for time. They couldn't see the cloth. I'd never asked anybody for time.", "proud"],
        ["adjoa", "The rate by the gate has moved twice since you paid me. My bowl of soup got a bit bigger, then a bit smaller. I looked, I laughed, I went to buy fish.", "laugh"]
      ],
      go: "after_hub"
    },
    after_hub: {
      say: [["*", "She sets a bowl in front of you. It isn't for you. You hold it."]],
      ask: [
        { t: "And Sunday? Does he pay in sats?", if: "onboard.sunday", go: "web_sunday" },
        { t: "Are Njeri's tomatoes any better?", if: "onboard.njeri", go: "web_njeri" },
        { t: "Pot, tin, spoon. Has it held?", go: "web_rule" },
        { t: "I told you it only goes up. It doesn't.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. I made that up.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told you to put everything in. That was bad advice.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Leave, and thank her]", go: "end" }
      ]
    },
    web_sunday: {
      say: [
        ["adjoa", "He does. He reads my name off the screen to the whole bench, then the price, then he says 'for this?' Then he pays.", "laugh"],
        ["adjoa", "For a year he's looked to see who's on my bench before he'll sit. Today he just sat. Both plates.", "neutral"]
      ],
      go: "after_hub"
    },
    web_njeri: {
      say: [
        ["adjoa", "No soft one in the bag today. First time in all the years. I said nothing. I sent her a fish.", "happy"]
      ],
      go: "after_hub"
    },
    web_rule: {
      say: [
        ["adjoa", "Since when, this afternoon? Esi did a sum and said if we borrowed from the tin for the spoon, we'd catch up faster. I turned the lid round and let her read it. She went a bit red. That's my blood, that sum.", "neutral"]
      ],
      go: "after_hub"
    },
    own_zero: {
      say: [
        ["you", "Nobody knows the price at Christmas. It can fall hard. It can also not. I was frightened, and I said it as if it was a fact."],
        ["adjoa", "My husband was like that about rain.", "laugh"],
        ["adjoa", "Frightened I can cook for. Sure of itself, I can't. Sit.", "happy"]
      ],
      go: "own_back"
    },
    own_up: {
      say: [
        ["you", "I said it only goes up. Mzee Kito showed me the difference. Rare is how many there are. Dear is how many people want one today, and today they can change their minds."],
        ["adjoa", "I hope he enjoyed himself.", "laugh"],
        ["you", "Very much."],
        ["adjoa", "I've had nephews apologise to me and end up owed money. That was a clean one. Here, hold this bowl.", "happy"]
      ],
      go: "own_back"
    },
    own_allin: {
      say: [
        ["you", "I told you to put in all of it. I took that to Spéciose. She sent me back with two words: small part. The school money stays out, and the food, and anything you owe. I said it to you as if I was telling you the time, and I'm sorry."],
        ["adjoa", "Did she raise her voice?", "neutral"],
        ["you", "She lowered it."],
        ["*", "Adjoa refills the bowl in front of you, to the exact height it was before."],
        ["adjoa", "He took everything I offered him, and he never came back to say one word. You came back. Eat. Well. Hold it.", "happy"]
      ],
      go: "own_back"
    },
    own_back: {
      say: [["*", "She counts you, for some reason, along with the bowls."]],
      ask: [
        { t: "[Stay a while]", if: "!onboard.adjoa && !clue.adjoa", go: "again" },
        { t: "[Stay a while]", if: "!onboard.adjoa && clue.adjoa", go: "again_tin" },
        { t: "[Stay a while]", if: "onboard.adjoa", go: "after_hub" },
        { t: "[Leave, and thank her]", go: "end" }
      ]
    }
  }
});
