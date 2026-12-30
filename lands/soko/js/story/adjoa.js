// Adjoa, chop bar, Ghana. She makes PoWBoT hold the barber's soup while she decides what he is.
// Her questions are all about "a woman I know". The blue tin under her counter is the thing she has told nobody about.
SK.story.add("adjoa", {
  start: [
    { if: "onboard.adjoa && onboard.njeri && count.onboard >= 6 && seen.adjoa.after_mid && !seen.adjoa.after_late", go: "after_late" },
    { if: "onboard.adjoa && count.onboard >= 3 && seen.adjoa.after && !seen.adjoa.after_mid", go: "after_mid" },
    { if: "onboard.adjoa && seen.adjoa.after", go: "after_again" },
    { if: "onboard.adjoa", go: "after" },
    { if: "clue.adjoa", go: "again_tin" },
    { if: "seen.adjoa.tin_loud", go: "again_loud" },
    { if: "met.adjoa", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.adjoa"], cam: "two",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["adjoa", "Sit. You are frightening Mr Owusu.", "busy"],
        ["you", "I can't eat. I am a robot."],
        ["adjoa", "Nobody said eat. Hold this. It is the barber's soup. His name is Sunday, and he is late."],
        ["HAGGLE", "There are no prices on her board. She looks at the customer first. Then she decides."]
      ],
      ask: [
        { t: "While I hold it, may I tell you about a better way to save money?", go: "sit_save", trust: -1 },
        { t: "[Hold the bowl with both hands]", go: "sit_warm", trust: 1 },
        { t: "How late is he?", go: "sit_late" }
      ]
    },
    sit_warm: {
      say: [["adjoa", "Both hands. Good.", "neutral"]],
      go: "look"
    },
    sit_save: {
      say: [["adjoa", "No. A man with a microphone has already told me about a better way to save. Hold the bowl.", "angry"]],
      go: "look"
    },
    sit_late: {
      say: [["adjoa", "Late. Keep it warm.", "wary"]],
      go: "look"
    },
    look: {
      say: [
        ["adjoa", "The Professor's robot stood on that stage for three Saturdays. It never held one thing. It only waved.", "thinking"],
        ["you", "Then it was not me. I am holding this."],
        ["adjoa", "A year is a long time, and Ziada could teach a goat to carry soup. Keep it level.", "neutral"],
        ["adjoa", "Kofi! Sweep round the blue tin. Nobody moves that tin.", "busy"],
        ["you", "What is in the tin?"],
        ["adjoa", "My granddaughter's school fees. The whole market knows that, so now you know it too.", "wary"]
      ],
      go: "q1"
    },
    again: {
      say: [["adjoa", "You again. Sit. Hold this.", "busy"]],
      go: "hub"
    },
    again_loud: {
      say: [["adjoa", "You. Sit down, and this time keep your voice inside you.", "wary"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "[Go on holding the soup]", if: "!adjoa.swing", go: "fish" },
        { t: "[Offer to carry something for her]", if: "adjoa.swing", minTrust: 4, go: "tin" },
        { t: "I told you the price only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. I don't know that.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told the woman you know to put in everything. That was bad advice.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Count her clean bowls for her]", if: "trust.adjoa < 4 && !seen.adjoa.bowls", trust: 1, go: "bowls" },
        { t: "[Hold the soup and keep quiet]", if: "trust.adjoa < 4 && seen.adjoa.bowls", trust: 1, go: "quiet" },
        { t: "[Give the bowl back and leave]", go: "end" }
      ]
    },
    bowls: {
      say: [
        ["you", "Twenty-seven. Twenty-eight."],
        ["adjoa", "Twenty-nine. Kofi is sitting on one. Count again.", "neutral"]
      ],
      go: "hub"
    },
    quiet: {
      say: [["adjoa", "Your change, Mr Owusu. You, robot, are still here. Keep it level.", "busy"]],
      go: "hub"
    },

    // ---- Crypto got here first: who can make her wait? ---------------------------------------------------------------
    q1: {
      say: [
        ["adjoa", "Now tell me something. A woman I know gave some money to the Professor. In his second week her roof came down, and she asked for it back.", "thinking"],
        ["adjoa", "He told her it was locked for ninety days. He was very kind about it. If she had put it into your bitcoin, who tells her to wait?"]
      ],
      ask: [
        { t: "She should not need it back so soon. Bitcoin is for people who can wait.", trust: -1, go: "q1_wait" },
        { t: "Why would she take it out? The price only goes up!", as: "HYPE", if: "!bad.bb.up && !cleared.bb.up", bad: "bb.up", trust: -1, go: "q1_up" },
        { t: "Nobody. There is no ninety days. She can change it back the same day, if somebody will buy it.", trust: 1, go: "q1_yes" },
        { t: "Nobody, if she holds the key herself. If a company holds it for her, the company can make her wait.", need: "keys", trust: 2, go: "q1_key" },
        { t: "By Christmas it will be worth nothing, so it makes no difference.", as: "FUD", if: "!bad.bb.zero && !cleared.bb.zero", bad: "bb.zero", trust: -1, go: "q1_fud" }
      ]
    },
    q1_yes: {
      say: [
        ["adjoa", "And who buys it from her?", "thinking"],
        ["you", "Somebody who wants bitcoin. Ziada would. A money changer would, and he would take a little for doing it."],
        ["adjoa", "Everybody takes a little. Hold the bowl straight.", "neutral"]
      ],
      go: "q1_done"
    },
    q1_wait: {
      say: [
        ["adjoa", "That is what he told her. \"Madam, this is for people who can wait.\" Then he smiled at the people behind her in the queue.", "angry"],
        ["LEDGER", "Nobody can lock her bitcoin. You could have said so."]
      ],
      go: "q1_done"
    },
    q1_up: {
      say: [
        ["adjoa", "Kofi! Come and listen to this. Say it again for the boy.", "laugh"],
        ["you", "The price only goes up."],
        ["adjoa", "Mzee Kito plays bao under the baobab. He was a schoolteacher, and he taught Kofi's mother. Go and say it to him. Take a cushion.", "laugh"]
      ],
      go: "q1_done"
    },
    q1_key: {
      say: [
        ["adjoa", "You have been up to the coffee co-op on the terrace.", "thinking"],
        ["you", "If she loses the key, nobody can open it for her. Ziada can't either."],
        ["adjoa", "Then she had better not be a woman who loses things.", "neutral"]
      ],
      go: "q1_done"
    },
    q1_fud: {
      say: [["adjoa", "Who told you that? Can you see as far as Christmas? I can't see as far as tomorrow's fish.", "wary"]],
      go: "q1_done"
    },
    q1_done: {
      set: ["adjoa.crypto"],
      go: "hub"
    },

    // ---- Why the same notes buy less, and a price that jumps -----------------------------------------------------------
    fish: {
      cam: "close", learn: ["inflation"],
      say: [
        ["adjoa", "Mr Owusu, the fish is the same size as last year. It is your money that has got smaller.", "busy"],
        ["adjoa", "This ladle was my grandmother's. She sold one ladle of soup for one coin. My mother sold it for a note. I sell it for a handful of notes, and it is the same ladle.", "proud"],
        ["adjoa", "The woman I know saved for years, and every year the school asked for more. Then a man stood on that stage and said that his money doubled.", "sad"]
      ],
      go: "fees"
    },
    fees: {
      say: [["adjoa", "Now she has school fees to pay. The school wants them in ten weeks, and she has a third. Somebody has told her to put that third into bitcoin until the day. What do I tell her?", "thinking"]],
      ask: [
        { t: "Tell her to put in all of it! In ten weeks a third could be the whole fee!", as: "HYPE", if: "!bad.bb.allin && !cleared.bb.allin", bad: "bb.allin", trust: -1, go: "fees_all" },
        { t: "Tell her to put in a little, and see how it goes.", trust: -1, go: "fees_little" },
        { t: "Tell her no. Nobody knows what it will be worth in ten weeks. It could be half.", trust: 1, go: "fees_no" }
      ]
    },
    fees_no: {
      say: [
        ["adjoa", "Then she will not do it.", "sad"],
        ["adjoa", "Kofi! I said sweep round that tin. Not near it.", "angry"]
      ],
      go: "fees_done"
    },
    fees_little: {
      say: [["adjoa", "A little of a third. Which part of the fees does the school not want?", "angry"]],
      go: "fees_done"
    },
    fees_all: {
      say: [
        ["adjoa", "That is what the Professor told her, the first time. She did it.", "sad"],
        ["adjoa", "Go up to the coffee co-op on the terrace and say it to Spéciose. She keeps the savings of forty-one families in one box.", "wary"]
      ],
      go: "fees_done"
    },
    fees_done: {
      set: ["adjoa.swing"], learn: ["volatility"],
      go: "hub"
    },

    // ---- The tin -----------------------------------------------------------------------------------------------------
    tin: {
      cam: "close",
      say: [
        ["adjoa", "Yes. Put the soup on the counter, and lift that blue tin up here. I want to sweep under it.", "neutral"],
        ["*", "The tin is heavy. Something dry slides about inside it."],
        ["STATIC", "It sounds like the rain on the lid of my box.", "keep"]
      ],
      ask: [
        { t: "Somebody has taken your money! This is not coins!", as: "HYPE", once: true, trust: -1, go: "tin_loud" },
        { t: "[Put the tin on the counter and say nothing]", as: "UBUNTU", trust: 1, go: "tin_open" },
        { t: "Shall I put it back?", go: "tin_back" }
      ]
    },
    tin_loud: {
      say: [
        ["*", "Kofi stops sweeping. Mr Owusu turns round on the bench."],
        ["adjoa", "It is beans for tomorrow. Put it down. You may go.", "angry"]
      ],
      end: true
    },
    tin_back: {
      say: [["adjoa", "I have put it back every night for a year. Leave it there.", "sad"]],
      go: "tin_open"
    },
    tin_open: {
      set: ["clue.adjoa"], cam: "close",
      say: [
        ["*", "She takes the lid off. The tin is full of dry maize."],
        ["adjoa", "There was a year of school fees in this tin. My granddaughter Esi is training to be a nurse.", "neutral"],
        ["adjoa", "On his third Saturday I carried it to that stage in my arms. I count everything twice. That day I counted once.", "sad"],
        ["adjoa", "Kofi shakes every tin he is told to leave alone. So it has to be heavy, and it has to make a noise. I tried rice first. Rice was too quiet."],
        ["you", "The woman you know, with the school fees. Is she you?"],
        ["adjoa", "Hold the lid.", "neutral"]
      ],
      ask: [
        { t: "[Offer her every sat on your phone]", as: "HYPE", go: "tin_give" },
        { t: "Bitcoin will not bring that money back.", trust: 1, go: "tin_straight" },
        { t: "Why did you let me lift it?", go: "tin_why" }
      ]
    },
    tin_give: {
      say: [
        ["you", "Take these. There are thousands of sats on this phone."],
        ["adjoa", "Whose are they?", "wary"],
        ["you", "Ziada's. She lent them to me."],
        ["adjoa", "Then you are being kind with Ziada's money. I have met that before. Put the phone away.", "wary"]
      ],
      go: "tin_after"
    },
    tin_straight: {
      say: [["adjoa", "No. I didn't think it would.", "sad"]],
      go: "tin_after"
    },
    tin_why: {
      say: [["adjoa", "Because you can't tell anybody. Nobody listens to that face.", "laugh"]],
      go: "tin_after"
    },
    tin_after: {
      say: [["adjoa", "My daughter thinks that tin is full. Esi thinks it is full. Put the lid on, and put it back where it was.", "neutral"]],
      go: "tin_hub"
    },
    again_tin: {
      say: [["adjoa", "Sit. The tin is back under the counter.", "neutral"]],
      go: "tin_hub"
    },
    tin_hub: {
      ask: [
        { t: "I would like to buy the barber's soup. I can only pay in sats.", minTrust: 4, go: "offer" },
        { t: "How will you pay the school?", if: "!seen.adjoa.tin_due", go: "tin_due" },
        { t: "Will you tell Esi?", if: "!seen.adjoa.esi", go: "esi" },
        { t: "I told you the price only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. I don't know that.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told the woman you know to put in everything. That was bad advice.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Thank her and leave]", go: "end" }
      ]
    },
    tin_due: {
      say: [
        ["adjoa", "Last term I sold my mother's cloth to Graça. I told her I was tired of the colour.", "sad"],
        ["adjoa", "I have a third of the fees. Sixty bowls a day, for ten weeks, will make it a half. I have done the sum four ways."]
      ],
      go: "tin_hub"
    },
    esi: {
      say: [["adjoa", "If I tell her, she will leave the school and come here to cook. She will say, \"Nana, I like it better here.\" And I will have to pretend that I believe her.", "sad"]],
      go: "tin_hub"
    },

    // ---- The first payment -------------------------------------------------------------------------------------------
    offer: {
      say: [
        ["adjoa", "Ziada put a wallet on my phone when she mended it. I told her I would never open it.", "thinking"],
        ["adjoa", "Tomorrow morning I must pay Njeri for tomatoes, and the fish woman for fish, in notes. If I take your sats for this soup, what do I do with them tonight?"]
      ],
      ask: [
        { t: "Keep them. In a year they may buy two bowls.", go: "offer_keep" },
        { t: "Spend them. Ask Njeri to take them for the tomatoes.", go: "offer_spend" },
        { t: "Ziada will change them into notes for you. She takes a little for it.", go: "offer_change" }
      ]
    },
    offer_keep: {
      say: [["adjoa", "Or half a bowl. No. Nothing stays in that phone overnight.", "wary"]],
      go: "pay"
    },
    offer_spend: {
      say: [["adjoa", "She will put them on her scale first.", "laugh"]],
      go: "pay"
    },
    offer_change: {
      say: [["adjoa", "Then I will hear about it for a week.", "laugh"]],
      go: "pay"
    },
    pay: {
      cam: "two",
      say: [["adjoa", "One bowl, for the barber. I am promising you nothing after that. Read it before you pay. I would.", "neutral"]],
      phone: { kind: "invoice", to: "Adjoa's Chop Bar", for: "Fufu and light soup, 1 bowl", sats: 760, ok: true, paid: "paid", refused: "refused" }
    },
    refused: {
      say: [["adjoa", "You said no. The soup is seven hundred and sixty. It will be seven hundred and sixty when you come back.", "neutral"]],
      go: "tin_hub"
    },
    paid: {
      onboard: true, cam: "close",
      say: [
        ["adjoa", "Seven hundred and sixty. It has come.", "thinking"],
        ["adjoa", "Kofi! Take this phone to Njeri. Ask her if she will have these for tomorrow's tomatoes. If she laughs, take it to Ziada.", "busy"],
        ["adjoa", "And here is Chisomo with one of Ziada's lanterns. Hang it at the back, child. I am not shouting about it."],
        ["*", "She pours the cold soup back into the pot, and fills the bowl again."],
        ["adjoa", "The barber is a year late. Every noon I fill his bowl, and every noon I pour it back. Take it across to him.", "sad"],
        ["adjoa", "The bowl is mine. I count them."],
        ["+", "bowl"]
      ],
      end: true
    },

    // ---- Afterwards ----------------------------------------------------------------------------------------------------
    after: {
      say: [["adjoa", "Good morning, PoWBoT. Sit.", "happy"]],
      go: "after_hub"
    },
    after_again: {
      say: [["adjoa", "PoWBoT. Sit.", "happy"]],
      go: "after_hub"
    },
    after_mid: {
      cam: "close",
      say: [
        ["adjoa", "Take this ladle and stir. Don't let it catch. I have to telephone my granddaughter, and I will not do it with empty hands.", "busy"],
        ["*", "She holds the phone to her ear with both hands. You can only hear her side."],
        ["adjoa", "Esi. Are you sitting down? Then sit on the bed.", "neutral"],
        ["adjoa", "No, nobody has died. Listen to me. The blue tin. It is maize, Esi. For a year it has been maize.", "sad"],
        ["adjoa", "Because I gave the money to the man in the white suit. Yes. Me.", "sad"],
        ["adjoa", "Why are you laughing? Stop that. Now don't cry.", "wary"],
        ["adjoa", "No. You will not leave that school. I take money from a robot now, and from every lorry driver with a phone. You may come and cook on Saturdays.", "proud"],
        ["*", "She puts the phone in her apron and takes the ladle back."],
        ["adjoa", "She asked me how many cups of maize it was. She counts everything. I don't know where she gets it.", "laugh"]
      ],
      go: "after_hub"
    },
    after_late: {
      say: [
        ["adjoa", "Lift the tin again.", "happy"],
        ["*", "Something still slides about inside it. Now something knocks as well."],
        ["adjoa", "Coins, on top of the maize. When a driver pays me in sats, I pay Njeri with them. The notes I would have given her go in there.", "proud"],
        ["adjoa", "On Tuesday the price fell before Kofi reached her stall. Sixty bowls bought me fifty bowls of tomatoes. Now he runs."],
        ["adjoa", "On Monday I am going to the school to ask for more time. I have never asked that school for one day.", "neutral"]
      ],
      go: "after_hub"
    },
    after_hub: {
      ask: [
        { t: "What did Njeri say to my sats?", if: "onboard.njeri", go: "web_njeri" },
        { t: "What did Njeri say to my sats?", if: "!onboard.njeri", go: "web_none" },
        { t: "[Hold out the barber's empty bowl]", if: "sunday.bowl && !seen.adjoa.bowl_back", go: "bowl_back" },
        { t: "Has the barber come back to your bench?", if: "sunday.soup && onboard.sunday", go: "web_sunday" },
        { t: "I told you the price only goes up. That was wrong.", clear: "bb.up", trust: 2, go: "own_up" },
        { t: "I told you it would be worth nothing by Christmas. I don't know that.", clear: "bb.zero", trust: 2, go: "own_zero" },
        { t: "I told the woman you know to put in everything. That was bad advice.", clear: "bb.allin", trust: 2, go: "own_allin" },
        { t: "[Thank her and leave]", go: "end" }
      ]
    },
    web_njeri: {
      say: [
        ["adjoa", "She put the phone on her scale. Then she took them. Now I pay her from the phone every morning.", "laugh"],
        ["adjoa", "Drivers come off the lorries with notes from three countries, and my sign says correct change. With sats there is no change to find."]
      ],
      go: "after_hub"
    },
    web_none: {
      say: [["adjoa", "She laughed. So Ziada changed them into notes, and I have heard about it every day since. Go and talk to Njeri.", "neutral"]],
      go: "after_hub"
    },
    bowl_back: {
      say: [
        ["adjoa", "Washed. Sunday has never washed a bowl in his life. Who ate it?", "wary"],
        ["you", "He said that Baba Tunde was hungry."],
        ["adjoa", "Tunde is always hungry. Tunde did not wash that bowl.", "laugh"],
        ["adjoa", "Keep it. You are carrying his lunch tomorrow as well."]
      ],
      go: "after_hub"
    },
    web_sunday: {
      say: [
        ["adjoa", "At noon. He sat where you sat, and he ate, and he said nothing for the whole bowl. For Sunday that is a long speech.", "happy"],
        ["adjoa", "Then he paid in sats. First he read my name off his phone, out loud. Then he read me the price."]
      ],
      go: "after_hub"
    },

    // ---- Owning up -----------------------------------------------------------------------------------------------------
    own_up: {
      say: [
        ["you", "Mzee Kito showed me. A thing can be rare, and still be cheap, if nobody wants it."],
        ["adjoa", "How long did he keep you?", "laugh"],
        ["you", "Until I got it right."],
        ["adjoa", "He kept my daughter until dark, once. Over fractions.", "happy"]
      ],
      go: "own_back"
    },
    own_zero: {
      say: [
        ["you", "I don't know what it will be worth at Christmas. Nobody does."],
        ["adjoa", "My husband is like that about rain. He is always sure, and he is often wet.", "laugh"]
      ],
      go: "own_back"
    },
    own_allin: {
      say: [
        ["you", "Spéciose says only a little, and only money she could lose and still eat. I said the opposite."],
        ["adjoa", "You went all the way up to that terrace to be told off by Spéciose. Then you came back here to tell me about it.", "thinking"],
        ["adjoa", "Kofi, give the robot a bowl to hold.", "happy"]
      ],
      go: "own_back"
    },
    own_back: {
      ask: [
        { t: "[Stay a while]", if: "!onboard.adjoa && !clue.adjoa", go: "hub" },
        { t: "[Stay a while]", if: "!onboard.adjoa && clue.adjoa", go: "tin_hub" },
        { t: "[Stay a while]", if: "onboard.adjoa", go: "after_hub" },
        { t: "[Thank her and leave]", go: "end" }
      ]
    }
  }
});
