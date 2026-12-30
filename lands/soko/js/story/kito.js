// Mzee Kito, under the baobab: a board game with a fixed number of seeds, and what happened to the shells.
SK.story.add("kito", {
  start: [
    { if: "story.done", go: "after" },
    { if: "!met.kito", go: "first" },
    { if: "count.onboard == 7", go: "eve" },
    { if: "onboard.sunday && !seen.kito.on_sunday", go: "on_sunday" },
    { go: "again" }
  ],
  nodes: {
    first: {
      set: ["met.kito"],
      say: [
        ["*", "A long board with four rows of hollows, worn smooth as the inside of a cup. An old man in a pressed shirt is playing both sides and losing neither."],
        ["kito", "You are standing in my light. Sit down, or be shorter.", "neutral"],
        ["*", "You fold. He looks you over, starting and finishing with the coin."],
        ["kito", "Hm. In forty years of teaching I had three sets of identical twins. One learns not to punish the wrong boy.", "thinking"],
        ["kito", "Don't rush. The day here only moves on when somebody lights a lantern. I've known it to take weeks."]
      ],
      ask: [
        { t: "Do you think I'm the wrong boy?", go: "wrongboy" },
        { t: "What are you playing?", go: "game" }
      ]
    },
    wrongboy: {
      say: [
        ["kito", "I think I don't know. I have found it an excellent place to start. Terrible place to buy from.", "neutral"],
        ["kito", "You may call me Mzee Kito. Everybody does, including people older than me, of whom there are now two."]
      ],
      go: "again"
    },
    again: {
      say: [["*", "Seeds click into hollows. He has already seen the end of this game and is being polite to it."]],
      ask: [
        { t: "Will you teach me the game?", if: "!knows.scarcity", go: "game" },
        { t: "Another game?", if: "knows.scarcity", go: "rematch" },
        { t: "What did people use before there were coins?", if: "!knows.money", go: "shells" },
        { t: "Tell me about the shells again.", if: "knows.money", go: "shells_again" },
        { t: "I told Adjoa that bitcoin only goes up.", if: "bad.bb.up && !fixed.bb.up", go: "fix_up" },
        { t: "I told Njeri it was too late for her, and that she'd need a whole coin.", if: "bad.bb.late && !fixed.bb.late", go: "fix_late" },
        { t: "I told Sunday it was basically guaranteed.", if: "bad.bb.double && !fixed.bb.double", go: "fix_double" },
        { t: "Were you at the stage that Saturday?", if: "!seen.kito.stage", go: "stage" },
        { t: "What did you do with the sum?", if: "seen.kito.stage && count.onboard >= 4", once: true, go: "sum_later" },
        { t: "[Let him finish his game.]", go: "end" }
      ]
    },

    // ---- The board -------------------------------------------------------------------------------------------------
    game: {
      say: [
        ["kito", "Here they say bao. At home in Uganda we have omweso, which is the same board with better manners. Four rows of eight. Sixty-four seeds.", "happy"],
        ["kito", "You pick up a handful, you sow them one by one, and with luck and arithmetic they end on my side. There is no luck."],
        ["*", "You lose in four turns. You lose again in three. He sets up a new game, pats his shirt pocket, and begins to chat about rainfall."]
      ],
      ask: [
        { t: "[Count the seeds.]", go: "caught" },
        { t: "I am losing faster than before. Is that normal?", go: "caught_slow" },
        { t: "Look at all these seeds! We're RICH!", as: "HYPE", go: "caught_hype" }
      ]
    },
    caught: {
      say: [
        ["LEDGER", "Seventy-nine. There were sixty-four. I'd like to speak to whoever is responsible."],
        ["*", "Kito opens his hand. A small heap of seeds, warm from his pocket."],
        ["kito", "Fourteen boys out of fifteen never look down. Well done.", "proud"]
      ],
      go: "limit"
    },
    caught_slow: {
      say: [
        ["kito", "It is normal for you. But look at the board. Count.", "laugh"],
        ["LEDGER", "Seventy-nine seeds. There were sixty-four. He has been SOWING FROM HIS SHIRT."]
      ],
      go: "limit"
    },
    caught_hype: {
      say: [
        ["kito", "Aren't we! Every hollow is full. Tell me, are you winning?", "laugh"],
        ["LEDGER", "Seventy-nine seeds, and he owns every new one. We've never had so many, or been so poor."],
        ["HYPE", "But there were MORE of them. I don't understand. More is my whole thing."]
      ],
      go: "limit"
    },
    limit: {
      learn: ["scarcity"],
      say: [
        ["kito", "I took nothing out of your hollows. I only made more, and I put them where I liked. By the time you noticed, yours were worth less and mine had already been played."],
        ["kito", "Now, that coin on your face. How many can there be?", "thinking"],
        ["LEDGER", "Twenty-one million, and no more. New ones come out on a timetable, fewer every four years or so, until about 2140. Most are out already."],
        ["kito", "And who stops a man with a shirt pocket?"],
        ["you", "Everyone who runs the software counts the seeds. If a block makes too many, they throw it away."],
        ["kito", "So everybody looks down. Good. That's the only version of the rule I'd play under. A promise not to add seeds is a thing men say.", "proud"]
      ],
      ask: [
        { t: "So it must get more valuable!", as: "HYPE", go: "rare" },
        { t: "Could the rule be changed?", go: "change" },
        { t: "Thank you for beating me.", go: "again" }
      ]
    },
    rare: {
      say: [
        ["kito", "I have written a book of poems. There is one copy. Would you like to guess what I've been offered for it?", "laugh"],
        ["kito", "Few of a thing is half the matter. The other half is whether anyone wants it on Thursday."]
      ],
      go: "again"
    },
    change: {
      say: [
        ["LEDGER", "It's software. Somebody could write a version with more coins. Everybody else would have to choose to run it, and they'd be choosing to water down their own."],
        ["kito", "Then it rests on people being stubborn about what is theirs. I've known weaker foundations.", "thinking"]
      ],
      go: "again"
    },
    rematch: {
      say: [
        ["*", "You lose, but it takes him nine turns, and once he stops talking about the weather."],
        ["kito", "Improving. I had to use the good half of my head.", "happy"],
        ["LEDGER", "Sixty-four seeds. I counted throughout. He is simply better than us."]
      ],
      go: "again"
    },

    // ---- The shells ------------------------------------------------------------------------------------------------
    shells: {
      say: [
        ["*", "He takes something from his trouser pocket and sets it in an empty hollow. A cowrie. The back has been ground off so it can be strung."],
        ["kito", "In Luganda, the word for money is ensimbi. It also means these. My grandmother grew up in a house with a pot of them. The pot had been cattle once.", "neutral"],
        ["kito", "They were good money. They last. They don't rot like grain, or need cutting up like salt. You cannot fake one, and none of us could make one. They come from the sea, and we were a very long way from the sea."],
        ["HAGGLE", "Small, countable, hard to get. I'd have taken them. I'd have taken them all day."]
      ],
      ask: [
        { t: "What happened to them?", go: "ships" },
        { t: "Who did live near the sea?", go: "ships" }
      ]
    },
    ships: {
      cam: "close",
      say: [
        ["kito", "Somebody had ships.", "sad"],
        ["kito", "In the west of this continent it went on for centuries. European traders bought shells by the ton on islands where they were cheap, and landed them where they were money. Thousands of millions of them. And with that money they bought people."],
        ["*", "He says it in the voice he must have used in class, level, so that nobody at the back could pretend not to have heard."],
        ["kito", "A person who had a name, counted out in shells the buyer had used to steady his ship. I taught that lesson every year. I never found a good way to end it.", "sad"],
        ["UBUNTU", "Don't fill this one."]
      ],
      ask: [{ t: "[Stay quiet.]", go: "flood" }]
    },
    flood: {
      say: [
        ["*", "A seed drops from the baobab. He watches where it lands."],
        ["kito", "Later came bigger shells, from the east coast, by the shipload, and the price of everything went up and up. A basket of shells, then a sack. In the end you'd pay a porter more than his load was worth.", "neutral"],
        ["kito", "Here, new shells poured in as well, and then the government wanted its tax in rupees. So. One season my grandmother's family had a pot of savings. A few seasons later they had a pot of shells."],
        ["you", "Nobody stole them."],
        ["kito", "No. They were all still there. She counted them.", "sad"]
      ],
      ask: [
        { t: "And after that came paper.", go: "paper" },
        { t: "Was it the same with salt, and beads?", go: "beads" }
      ]
    },
    beads: {
      say: [
        ["kito", "Beads, yes. Glass ones, from people with furnaces. If you have the furnace, a bead is an afternoon's work. If you don't, it's a goat."],
        ["kito", "Salt was more honest. If the worst happened, you still had salt.", "laugh"]
      ],
      go: "paper"
    },
    paper: {
      say: [
        ["kito", "I like paper. It's light, and you can write on the back. But in 1987 they called in our old notes. A hundred old shillings became one new one, and they kept thirty in every hundred of what you brought.", "neutral"],
        ["kito", "I stood in that queue holding the money for a classroom roof. I came away with money for about two thirds of a classroom roof. You'd be surprised how much weather gets in.", "sad"]
      ],
      ask: [
        { t: "Then what should money be?", go: "money" },
        { t: "So paper is bad and bitcoin fixes everything!", as: "HYPE", go: "money_hype" }
      ]
    },
    money_hype: {
      say: [
        ["kito", "I was paid in paper for forty years. It bought chalk. Sit down, the loud one.", "wary"],
        ["HYPE", "He can HEAR me?"]
      ],
      go: "money"
    },
    money: {
      learn: ["money"],
      say: [
        ["kito", "It has three jobs. It must pass from hand to hand. It must keep until you need it. And people must be able to think in it, so that when I say a price you know whether to laugh."],
        ["kito", "Mark your coin for me. Honestly. I can tell.", "thinking"],
        ["LEDGER", "First job, good, with a phone and a signal. Second, poor over a month. Over many years it has done well so far, with some terrible falls and no guarantee. Third, hardly begun."],
        ["kito", "I have passed boys with worse. I would write, 'Shows promise. Must not boast.'", "laugh"],
        ["kito", "Keep that shell. Whenever someone offers you money, ask who can make more of it, and what it costs them."]
      ],
      go: "again"
    },
    shells_again: {
      say: [
        ["kito", "You have it by heart. You've been turning that shell over in your hand since you sat down.", "neutral"],
        ["STATIC", "It has a very small sea in it. Or that's us."]
      ],
      go: "again"
    },

    // ---- Corrections -----------------------------------------------------------------------------------------------
    fix_late: {
      fix: "bb.late",
      say: [
        ["kito", "Too late. For what, exactly?", "thinking"],
        ["you", "I don't know. A voice in me was very sure."],
        ["kito", "It is a common mistake in arithmetic, to be frightened of a number and stop reading it. One bitcoin has a hundred million parts. She may use forty of them for an onion.", "neutral"],
        ["kito", "She isn't in a race to be rich. She wants to be paid. There is no late for that. Tell her so, and take off the 'people like us'.", "happy"]
      ],
      go: "again"
    },
    fix_up: {
      fix: "bb.up",
      learn: ["scarcity"],
      say: [
        ["kito", "To Adjoa? Oh dear. She has seen onions fall by half in a morning.", "laugh"],
        ["LEDGER", "Bitcoin has lost more than half its price several times. Once it took years to climb back."],
        ["kito", "It's true they can't make more than twenty-one million. That keeps other people's hands out of your hollows. It doesn't make anyone want to sit down and play."],
        ["kito", "A price needs a buyer, and buyers get frightened, or hungry, or bored. Tell her the supply is fixed and the price is not. Then tell her who told you, so she knows you had to ask.", "thinking"]
      ],
      go: "again"
    },
    fix_double: {
      fix: "bb.double",
      say: [
        ["*", "He puts a seed in your palm and folds your fingers over it."],
        ["kito", "Now guarantee me the tree.", "neutral"],
        ["you", "I can't. There could be goats."],
        ["kito", "There are always goats. And who stands behind bitcoin's price, to guarantee that? Give me a name."],
        ["LEDGER", "Nobody does. It has fallen hard before, and one bitcoin left alone stays one bitcoin. It doesn't have young."],
        ["kito", "So if a man guarantees you two seeds for one, he already knows whose hollow the second is coming out of. Go and tell Sunday you used that word. He'll know the exact weight of it.", "thinking"]
      ],
      go: "again"
    },

    // ---- The stage -------------------------------------------------------------------------------------------------
    stage: {
      say: [
        ["kito", "Front row. They always give an old man a chair.", "neutral"],
        ["*", "He smooths a patch of dust with his palm and writes a 1. Then a 2 beside it. Then a 4."],
        ["kito", "Doubling every thirty days. While that man talked I did the sum with my stick. Twelve doublings, one year. What do you get?"]
      ],
      ask: [
        { t: "Four thousand and ninety-six, for every one.", go: "stage_sum" },
        { t: "Twenty-four?", go: "stage_24" },
        { t: "A yacht!", as: "HYPE", go: "stage_24" }
      ]
    },
    stage_24: {
      say: [
        ["LEDGER", "Eight, sixteen, thirty-two, sixty-four, one hundred and twenty-eight... I'll just wait at the end. It's four thousand and ninety-six."],
        ["kito", "Most people guess small. He was counting on that.", "neutral"]
      ],
      go: "stage_sum"
    },
    stage_sum: {
      say: [
        ["kito", "One shilling becomes four thousand and ninety-six. For everyone. There isn't that much money. I showed the man beside me. He said, 'Mzee, enjoy the music.'", "neutral"],
        ["kito", "So I enjoyed the music. On the Sunday I turned out to be right, and I must tell you, I was delighted. I was delighted until about noon.", "sad"],
        ["kito", "Then I started to notice who hadn't opened their shutters."],
        ["UBUNTU", "He's never rubbed that sum out. The dust there is a different colour. He writes it again when the wind takes it."]
      ],
      go: "again"
    },
    sum_later: {
      say: [
        ["kito", "I kept it to myself. I thought, they'll feel foolish enough. Now I think I was protecting my own good mood.", "thinking"],
        ["kito", "There's a blackboard behind the stage from the school days. I have asked Chisomo to find me some chalk. A sum should be done where people can check it."]
      ],
      go: "again"
    },
    on_sunday: {
      say: [
        ["kito", "Sunday walked past this morning and insulted my shirt. He hasn't insulted anything of mine for a year.", "happy"],
        ["kito", "I don't know what you said to him. I expect it was mostly what you let him say."]
      ],
      go: "again"
    },
    eve: {
      say: [
        ["*", "The board is packed away. You have never seen him without it. In his lap is a full box of chalk."],
        ["kito", "They're testing the speakers up at the stage. I've moved my chair. Second row this time, on the aisle.", "neutral"]
      ],
      ask: [
        { t: "Are you worried?", go: "eve_worry" },
        { t: "I had something to ask you first.", go: "again" },
        { t: "[Go.]", go: "end" }
      ]
    },
    eve_worry: { say: [["kito", "I taught the eleven-to-twelves on Friday afternoons. In the heat. I'm not worried about one man with a microphone.", "laugh"]], end: true },
    after: {
      say: [
        ["*", "Kito has an opponent. Adjoa, sleeves rolled, is counting the seeds before every turn. Twice."],
        ["kito", "She is impossible to cheat. I'm having a wonderful time.", "laugh"]
      ],
      end: true
    }
  }
});
