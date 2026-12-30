// Mzee Kito, eighty-one, a retired teacher who plays bao under the baobab. He cheats once, with seeds from his shirt pocket, to see
// who counts. On the Professor's first Saturday he did the doubling sum in the dust at his feet, and nobody asked him what it was.
SK.story.add("kito", {
  start: [
    { if: "story.done", go: "after" },
    { if: "!met.kito", go: "first" },
    { if: "count.onboard == 7 && !seen.kito.eve", go: "eve" },
    { if: "onboard.sunday && !seen.kito.on_sunday", go: "on_sunday" },
    { go: "again" }
  ],
  nodes: {
    first: {
      set: ["met.kito"], cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["kito", "Good morning. You are standing in my light. Sit down, or be shorter.", "neutral"],
        ["kito", "I taught school for forty years, and I had three pairs of twins in my classes. A teacher of twins learns not to punish the wrong boy.", "thinking"]
      ],
      ask: [
        { t: "Do you think that I am the wrong robot?", go: "wrongboy" },
        { t: "What game are you playing?", go: "game" }
      ]
    },
    wrongboy: {
      say: [
        ["kito", "I don't know yet. So I shall go on watching you, and I shall buy nothing from you.", "neutral"],
        ["kito", "You may call me Mzee Kito. Mzee means \"old man\". Everybody calls me that, even the two people here who are older than I am."]
      ],
      go: "hub"
    },
    again: {
      say: [["kito", "Good morning, PoWBoT. Sit down. You are in my light again.", "neutral"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "Will you teach me this game?", if: "!knows.scarcity", go: "game" },
        { t: "Will you play another game with me?", if: "knows.scarcity", go: "rematch" },
        { t: "What happened to your grandmother's money?", if: "knows.scarcity && !knows.money", go: "shells" },
        { t: "Did you see the Professor on the stage?", if: "!seen.kito.stage", go: "stage" },
        { t: "Mzee Kito, I was the Professor's robot. Ziada found his tape player in my chest.", if: "story.knows && seen.kito.stage && !told.kito", go: "told" },
        { t: "I told Njeri that it is too late for people like us to get any bitcoin.", if: "bad.bb.late && !fixed.bb.late", go: "fix_late" },
        { t: "I told Adjoa that the price of bitcoin only goes up.", if: "bad.bb.up && !fixed.bb.up", go: "fix_up" },
        { t: "I told Baba Tunde, in Sunday's shop, that bitcoin is guaranteed to double.", if: "bad.bb.double && !fixed.bb.double", go: "fix_double" },
        { t: "[Leave Mzee Kito to his game]", go: "end" }
      ]
    },

    // ---- The board: who can make more seeds? ---------------------------------------------------------------------------
    game: {
      say: [
        ["kito", "In this market people call my game bao. At home in Uganda we have our own game, omweso, and we play it on the same kind of board. The board has four rows of holes, and sixty-four seeds. You pick up seeds, and you sow them one by one.", "happy"],
        ["*", "You lose in four turns. Then you lose in three turns. Kito sets out a new game, pats his shirt pocket, and begins to talk about the rain."]
      ],
      ask: [
        { t: "[Count the seeds on the board]", go: "caught" },
        { t: "I am losing faster than before. Is that usual?", go: "caught_slow" },
        { t: "Look at all these seeds! We are rich!", as: "HYPE", go: "caught_hype" }
      ]
    },
    caught: {
      say: [
        ["you", "There are seventy-nine seeds on the board. We began with sixty-four."],
        ["*", "Kito opens his hand. In it is a small heap of seeds, warm from his shirt pocket."],
        ["kito", "Fourteen boys out of fifteen never count the seeds. Well done.", "proud"]
      ],
      go: "limit"
    },
    caught_slow: {
      say: [
        ["kito", "It is usual for you. But look at the board, and count the seeds.", "laugh"],
        ["you", "Seventy-nine seeds. We began with sixty-four. You have been sowing seeds from your shirt pocket."]
      ],
      go: "limit"
    },
    caught_hype: {
      say: [
        ["kito", "We are! Every hole is full of seeds. Now tell me, are you winning?", "laugh"],
        ["you", "No. There are seventy-nine seeds, and we began with sixty-four. Every new seed is yours."]
      ],
      go: "limit"
    },
    limit: {
      learn: ["scarcity"],
      say: [
        ["kito", "I took no seed from your side of the board. I only made more seeds, and I put the new seeds where I liked. Your seeds were worth less, and you had not noticed.", "neutral"],
        ["kito", "Now, the coin on your face. How many bitcoin can there ever be?", "thinking"],
        ["you", "Twenty-one million, and never one more. The number of new bitcoin is cut in half about every four years."],
        ["kito", "And who stops a man who has extra coins in his shirt pocket?"],
        ["you", "Everybody who keeps a copy of bitcoin's record counts the coins. If a new page makes too many coins, everybody throws that page away."],
        ["kito", "So everybody counts. Good. Any man can promise not to add seeds. I play only where everybody counts. My grandmother's family was not so lucky with its money.", "proud"]
      ],
      go: "hub"
    },
    rematch: {
      say: [
        ["*", "You lose again. But this time Kito needs nine turns to beat you, and he stops talking about the rain."],
        ["kito", "You are improving. I had to use the good half of my head.", "happy"],
        ["LEDGER", "Sixty-four seeds. I counted them all through the game. Kito did not cheat. He is simply a better player than you are."]
      ],
      go: "hub"
    },

    // ---- The shells: what should money be? ---------------------------------------------------------------------------
    shells: {
      cam: "close",
      say: [
        ["*", "Kito takes a small white shell from his pocket, and sets the shell in an empty hole on the board."],
        ["kito", "This is a cowrie shell. In my language the word for money, ensimbi, is also the word for these shells. My grandmother's family sold cattle to fill a pot with shells.", "neutral"],
        ["kito", "Shells were good money. Nobody in our country could make a shell. Shells came from the sea, and we lived a very long way from the sea."]
      ],
      ask: [{ t: "What happened to the shells?", go: "ships" }]
    },
    ships: {
      say: [
        ["kito", "Somebody had ships.", "sad"],
        ["kito", "On islands far away, a shell cost almost nothing. Traders filled their ships with shells, and carried the shells to Africa, where a shell was money. On the west coast, for three hundred years, the traders bought people with those shells."],
        ["UBUNTU", "Don't say anything yet."]
      ],
      ask: [{ t: "[Stay quiet]", go: "flood" }]
    },
    flood: {
      say: [
        ["kito", "More ships came, and more shells. One year my grandmother's family had a pot of savings. A few years later they had a pot of shells.", "neutral"],
        ["you", "Nobody stole the shells."],
        ["kito", "No. Every shell was still in the pot. My grandmother counted them.", "sad"],
        ["kito", "I have seen paper money lose its worth in the same way. In 1987 the government changed our old banknotes for new banknotes, and it kept thirty of every hundred. I went into the queue with the money for a hundred iron sheets, to roof a classroom. I came out with the money for seventy."]
      ],
      go: "money"
    },
    money: {
      learn: ["money"],
      say: [
        ["kito", "Money has three jobs. It must pass easily from hand to hand. It must keep its worth until you need it. And people must be able to count in it, so that when I say a price, you know if the price is fair.", "thinking"],
        ["kito", "Now give your bitcoin a mark for each job, as I would mark a boy's school report. Be honest. I shall know if you are not."],
        ["you", "For the first job, passing from hand to hand: good, for anybody with a phone and a signal. For the second job, keeping its worth: poor from one month to the next, and good so far over many years. For the third job, counting prices: hardly begun."],
        ["kito", "I have passed boys with worse marks. On the report I would write, \"Shows promise. Must not boast.\"", "laugh"],
        ["kito", "Remember the shell. When anybody offers you money, ask who can make more of that money, and what making it costs them."]
      ],
      go: "hub"
    },

    // ---- The sum in the dust -------------------------------------------------------------------------------------------
    stage: {
      say: [
        ["kito", "I sat in the front row on the Professor's first Saturday. People always give an old man a chair.", "neutral"],
        ["*", "Kito smooths the dust with his hand, and writes in the dust with his stick: 1, 2, 4."],
        ["kito", "The Professor promised to double our money every thirty days. While he talked, I did the sum in the dust at my feet. Money that doubles every thirty days doubles twelve times in a year. What does one shilling become in a year?", "thinking"]
      ],
      ask: [
        { t: "Four thousand and ninety-six shillings.", go: "stage_sum" },
        { t: "Twenty-four shillings.", go: "stage_24" },
        { t: "A fortune! Everybody will be rich!", as: "HYPE", go: "stage_24" }
      ]
    },
    stage_24: {
      say: [
        ["kito", "Count with me. Two, four, eight, sixteen. Go on until you have doubled twelve times.", "neutral"],
        ["you", "Four thousand and ninety-six shillings."],
        ["kito", "Most people guess a small number, so the Professor's promise sounds possible to them."]
      ],
      go: "stage_sum"
    },
    stage_sum: {
      say: [
        ["kito", "One shilling becomes four thousand and ninety-six shillings, for every person in the market. There is not so much money in the whole country. No man or woman in that crowd looked down at my sum.", "neutral"],
        ["kito", "So I kept the sum to myself. Three weeks later I was proved right, and I was very pleased with myself until about noon. Then I began to notice which stalls had not opened.", "sad"],
        ["kito", "One answer did come to my sum, on that first Saturday. I shall not tell you who gave it. A teacher of twins waits until he is sure which boy he is talking to.", "thinking"]
      ],
      go: "hub"
    },
    told: {
      set: ["told.kito", "kito.sentence"], cam: "close",
      say: [
        ["*", "Kito puts the seeds in his hand back on the board, one by one."],
        ["kito", "I have waited a year for somebody to say that to me. Now I can tell you who answered my sum.", "thinking"],
        ["kito", "No man or woman looked down. The Professor's robot looked down. It read the sum in the dust, and it said to me, quietly, \"The teacher's sum is correct.\""],
        ["kito", "The Professor heard the robot. He walked across the stage, still smiling, and he put his hand on the robot's back. The robot's head went down.", "sad"],
        ["kito", "By the next Saturday the robot had a bright new voice, and the new voice said only \"Trust the block.\""],
        ["you", "I told you that your sum was correct."],
        ["kito", "You did, and you were switched off for it. But nobody believes one old man, PoWBoT. I have waited a year for a second witness.", "neutral"]
      ],
      go: "hub"
    },

    // ---- Putting other wrong claims right ------------------------------------------------------------------------------
    fix_late: {
      fix: "bb.late",
      say: [
        ["kito", "Too late for what?", "thinking"],
        ["you", "I don't know. A voice inside me was very sure."],
        ["kito", "People see the high price of one bitcoin, and they are frightened. But one bitcoin has a hundred million parts, called sats. Njeri can take forty sats for an onion.", "neutral"],
        ["kito", "Njeri is not in a race to be rich. She wants to be paid, and nobody is ever too late to be paid. Tell her so. And never say \"people like us\" again.", "happy"]
      ],
      go: "hub"
    },
    fix_up: {
      fix: "bb.up",
      say: [
        ["kito", "You said that to Adjoa? She has seen the price of onions fall by half in one morning.", "laugh"],
        ["kito", "I have written a book of poems. There is only one copy, so my book is very rare. Nobody has ever offered me one shilling for it.", "neutral"],
        ["kito", "Nobody can make more than twenty-one million bitcoin. That is true. But a price also needs buyers, and buyers become frightened, or hungry, or bored. Tell Adjoa that the price of bitcoin goes down as well as up.", "thinking"]
      ],
      go: "hub"
    },
    fix_double: {
      fix: "bb.double",
      say: [
        ["kito", "Guaranteed! Sunday will have heard me laugh from his chair.", "laugh"],
        ["*", "Kito puts one seed into an empty hole on the board."],
        ["kito", "Call me when that seed has become two seeds.", "neutral"],
        ["you", "A seed in a hole stays one seed."],
        ["kito", "And one bitcoin in a wallet stays one bitcoin. Its price may rise, and its price may fall, and nobody guarantees either. A man who guarantees you two seeds for one seed already knows whose seed he will take.", "thinking"],
        ["kito", "Last week I planted a mango stone by the pump. I can't even guarantee you that tree, because of the goat. Go back to Sunday's shop, and tell Baba Tunde that you were wrong."]
      ],
      go: "hub"
    },

    // ---- Around the market ---------------------------------------------------------------------------------------------
    on_sunday: {
      say: [
        ["kito", "Sunday the barber walked past me this morning, and he insulted my shirt. For a whole year he had insulted nobody. I had missed it.", "happy"],
        ["kito", "I don't know what you said to Sunday. I expect that you mostly listened."]
      ],
      go: "hub"
    },
    eve: {
      say: [
        ["*", "Kito's game board is packed away. A full box of chalk lies in his lap."],
        ["kito", "Somebody is testing the loudspeakers at the stage. I have moved my chair to the front row again. This time I have brought chalk.", "neutral"]
      ],
      ask: [
        { t: "Are you worried?", go: "eve_worry" },
        { t: "I have something to ask you first.", go: "hub" },
        { t: "[Go to the stage]", go: "end" }
      ]
    },
    eve_worry: {
      say: [["kito", "I taught children of eleven and twelve on Friday afternoons, in the heat. I am not worried about one man with a microphone.", "laugh"]],
      end: true
    },
    after: {
      say: [
        ["*", "Kito has somebody to play against. Adjoa sits across the board with her sleeves rolled up. She counts the seeds before every turn, twice."],
        ["kito", "Adjoa is impossible to cheat. I am having a wonderful time.", "laugh"]
      ],
      end: true
    }
  }
});
