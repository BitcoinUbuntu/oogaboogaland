// Chisomo, a boy of twelve. He sells airtime, carries messages, and looks after Ziada's roll of stickers. A year ago,
// at eleven, he carried a heavy bag to the Professor's van, and was paid with a banknote that he has never spent. He also pulled
// the robot's box out of the ditch, in one night. He has watched PoWBoT sleep on Ziada's bench for four months, and he has told nobody.
// After the seventh sticker he is the one who says where to go: "eve".
SK.story.add("chiso", {
  start: [
    { if: "story.done && end.secret", go: "after_secret" },
    { if: "story.done", go: "after" },
    { if: "!met.chiso", go: "first" },
    { if: "count.onboard == 7 && !seen.chiso.eve", go: "eve" },
    { if: "count.onboard == 1 && !seen.chiso.on_first", go: "on_first" },
    { if: "seen.chiso.again", go: "again_more" },
    { go: "again" }
  ],
  nodes: {
    first: {
      cam: "wide",
      say: [
        ["you", "Good day. My name is PoWBoT."],
        ["chiso", "I know your name. I have read it under your arm. You lay on Ziada's bench for four months, and I talked to you nearly every day. You never said one word.", "thinking"]
      ],
      ask: [
        { t: "I was asleep. I am sorry.", go: "meet" },
        { t: "What did you say to me?", go: "first_said" }
      ]
    },
    first_said: {
      say: [["chiso", "Private things. You were asleep, so they don't count.", "wary"]],
      go: "meet"
    },
    meet: {
      set: ["met.chiso"],
      say: [
        ["chiso", "I sell airtime. Do you need minutes for your phone? No? Everybody says no at first.", "proud"],
        ["chiso", "I carry messages as well. Today I have a message for the owner of the brown goat, and I can't find the owner. I know everything else that happens in this market until nine o'clock. After nine I have to be in bed."],
        ["chiso", "Ziada gave me her roll of stickers to look after. I bet Mzee Kito one mango that you would never get seven stickers onto seven stalls. Don't be offended. It is a very big mango."]
      ],
      go: "hub"
    },
    again: {
      say: [["chiso", "Be quick, PoWBoT. I have three messages and one pair of legs.", "busy"]],
      go: "hub"
    },
    again_more: {
      say: [["chiso", "PoWBoT! Walk with me. I can't stop.", "busy"]],
      go: "hub"
    },
    on_first: {
      say: [["chiso", "The first sticker is up! I carried the roll myself. Mzee Kito says that one sticker is not seven stickers.", "happy"]],
      go: "hub"
    },
    eve: {
      say: [
        ["*", "Chisomo is carrying a blackboard on his head. The blackboard is as wide as a door."],
        ["chiso", "Seven stickers! And a man called Dr Goodwill has hired the stage for tonight. The whole market is going. Go to the stage, PoWBoT. I am taking Mzee Kito's blackboard to the front row, and he will not tell me why.", "busy"]
      ],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "What are people saying about me?", if: "bad.bb.free || bad.bb.anon || bad.bb.late || bad.bb.refund || bad.bb.offline || bad.bb.up || bad.bb.allin || bad.bb.zero || bad.bb.trustme || bad.bb.double || bad.bb.bank || bad.bb.legal || bad.bb.crime || bad.bb.company || bad.bb.waste || bad.bb.screenshot || bad.bb.lost || bad.bb.ban", go: "heard_in" },
        { t: "What are people saying about me?", if: "!bad.bb.free && !bad.bb.anon && !bad.bb.late && !bad.bb.refund && !bad.bb.offline && !bad.bb.up && !bad.bb.allin && !bad.bb.zero && !bad.bb.trustme && !bad.bb.double && !bad.bb.bank && !bad.bb.legal && !bad.bb.crime && !bad.bb.company && !bad.bb.waste && !bad.bb.screenshot && !bad.bb.lost && !bad.bb.ban", go: "heard_none" },
        { t: "How is your mango?", if: "count.onboard < 4", go: "mango" },
        { t: "How is your mango?", if: "count.onboard >= 4 && count.onboard < 7", go: "mango_worry" },
        { t: "There are seven stickers up. What about your mango?", if: "count.onboard == 7", once: true, go: "mango_lost" },
        { t: "What is your message for the owner of the goat?", once: true, go: "message" },
        { t: "Were you in the market on the Professor's last Saturday?", if: "count.onboard < 2 && !chiso.bag", go: "saturday" },
        { t: "You went quiet when I asked about the Professor's last Saturday.", if: "count.onboard >= 2 && !chiso.bag && seen.chiso.saturday", go: "bag" },
        { t: "Were you in the market on the Professor's last Saturday?", if: "count.onboard >= 2 && !chiso.bag && !seen.chiso.saturday", go: "bag" },
        { t: "Who is sending me parcels on the night bus?", if: "seen.njeri.stuck && chiso.bag", once: true, go: "parcel" },
        { t: "Who is sending me parcels on the night bus?", if: "(seen.njeri.stuck || seen.sunday.stuck) && !(seen.njeri.stuck && chiso.bag)", once: true, go: "parcel_shy" },
        { t: "Chisomo, I was the Professor's robot.", if: "story.knows && chiso.bag && !told.chiso", go: "told" },
        { t: "Did you hear the Professor's robot speak, on his first Saturday?", if: "kito.sentence && !chiso.heard", go: "heard_sum" },
        { t: "[Let Chisomo run]", go: "end" }
      ]
    },
    message: {
      say: [["chiso", "The message is from the bread man. It says, \"Your goat owes me for one loaf.\" The owner's telephone number was on the notice about the goat, and the goat has eaten the last figure.", "laugh"]],
      go: "hub"
    },
    mango: {
      say: [["chiso", "My mango is safe. I go and look at it every day. I am not worried at all.", "proud"]],
      go: "hub"
    },
    mango_worry: {
      say: [
        ["chiso", "I am a little worried about my mango.", "wary"],
        ["chiso", "I asked Mzee Kito if I could change my bet. He said, \"A payment is final, and so is a bet.\" Did you teach him that?"]
      ],
      go: "hub"
    },
    mango_lost: {
      say: [["chiso", "I lost the bet, so I took the mango to Mzee Kito. He cut the mango in two, and he gave me the bigger piece.", "laugh"]],
      go: "hub"
    },

    // ---- What the market says about a wrong claim ------------------------------------------------------------------------
    heard_in: {
      say: [
        ["chiso", "Do you want to hear it kindly, or in the traders' own words?", "thinking"],
        ["you", "In the traders' own words."],
        ["chiso", "Good. Kindly takes longer."]
      ],
      go: "heard"
    },
    heard: {
      ask: [
        { t: "What did Njeri say about me?", if: "bad.bb.free || bad.bb.anon || bad.bb.late", go: "b_njeri" },
        { t: "What did Vusi say about me?", if: "bad.bb.refund || bad.bb.offline", go: "b_vusi" },
        { t: "What did Adjoa say about me?", if: "bad.bb.up || bad.bb.allin || bad.bb.zero", go: "b_adjoa" },
        { t: "What did Sunday say about me?", if: "bad.bb.trustme || bad.bb.double", go: "b_sunday" },
        { t: "What did Graça say about me?", if: "bad.bb.bank || bad.bb.legal || bad.bb.crime", go: "b_graca" },
        { t: "What did Mulenga say about me?", if: "bad.bb.company || bad.bb.waste", go: "b_mulenga" },
        { t: "What did Spéciose say about me?", if: "bad.bb.screenshot || bad.bb.lost || bad.bb.ban", go: "b_speciose" },
        { t: "I have heard enough.", go: "heard_enough" }
      ]
    },
    b_njeri: {
      say: [["chiso", "Njeri said your words again to a customer, in your voice. They both laughed until Njeri dropped a cabbage.", "laugh"]],
      go: "heard"
    },
    b_vusi: {
      say: [["chiso", "Vusi wrote your words on the back of his list of questions. He says that he will read them to you one day, when you are selling him something.", "neutral"]],
      go: "heard"
    },
    b_adjoa: {
      say: [["chiso", "Adjoa asked Mr Owusu, \"Did you hear what the robot said?\" Mr Owusu had heard. Everybody on her bench had heard.", "wary"]],
      go: "heard"
    },
    b_sunday: {
      say: [["chiso", "Sunday tells the story of you to every customer in his chair. The story gets longer each time. In the newest story you also break his mirror.", "laugh"]],
      go: "heard"
    },
    b_graca: {
      say: [["chiso", "Graça copied your voice. She was very good. She copied the sound of your wheels as well.", "laugh"]],
      go: "heard"
    },
    b_mulenga: {
      say: [["chiso", "Mulenga wrote down what you said. He keeps a list called \"Things that customers have told me\". You are number nine on the list.", "neutral"]],
      go: "heard"
    },
    b_speciose: {
      say: [["chiso", "Spéciose went and checked her three padlocks. Then she checked them again, louder.", "wary"]],
      go: "heard"
    },
    heard_enough: {
      say: [["chiso", "Somebody in this market knows the right answer. Find that person. Then go back and say that you were wrong. Grown-ups never do that. They would be so surprised that you might get a discount.", "neutral"]],
      go: "hub"
    },
    heard_none: {
      say: [["chiso", "People say that you greet first, and that you listen. Nobody has caught you saying a wrong thing yet. Vusi is trying.", "neutral"]],
      go: "hub"
    },

    // ---- The bag ---------------------------------------------------------------------------------------------------------
    saturday: {
      say: [
        ["chiso", "Everybody was in the market that Saturday.", "neutral"],
        ["*", "Chisomo looks down at one of his phones, and he does not look up again."],
        ["UBUNTU", "Don't ask Chisomo that question again today."]
      ],
      go: "hub"
    },
    bag: {
      cam: "close",
      say: [["chiso", "If you did a bad thing, and you did not know that it was bad, does it still count as a bad thing?", "thinking"]],
      ask: [
        { t: "It still counts. But the person who tricked you did the bigger wrong. What happened?", go: "bag_tell" },
        { t: "I may have done a bad thing myself. I can't remember.", go: "bag_same" },
        { t: "No. If you did not know, it does not count.", go: "bag_kind" }
      ]
    },
    bag_same: {
      say: [["chiso", "Then you and I are a little bit the same.", "neutral"]],
      go: "bag_tell"
    },
    bag_kind: {
      say: [
        ["chiso", "Then why have I felt sick about it for a year?", "sad"],
        ["you", "I was wrong. It counts. Tell me what happened."]
      ],
      go: "bag_tell"
    },
    bag_tell: {
      set: ["chiso.bag"],
      say: [
        ["chiso", "It was the night of the Professor's last Saturday, after nine o'clock. I had climbed out of bed. The Professor said that I looked strong, and he asked me to carry a bag to his van.", "sad"],
        ["chiso", "The bag was very heavy, and I was proud that I could lift it. The Professor put a big banknote in my hand, folded up as small as a stamp. He said, \"This is our secret.\""],
        ["*", "Chisomo opens the smallest of his phone cases. Inside is the banknote. He has never unfolded it."],
        ["chiso", "This banknote would buy two hundred mangoes. Nobody pays two hundred mangoes for carrying one bag."]
      ],
      ask: [
        { t: "You were eleven years old. The Professor chose you because you were eleven.", go: "bag_end" },
        { t: "You have kept the banknote for a whole year. Why?", go: "bag_kept" }
      ]
    },
    bag_kept: {
      say: [["chiso", "I could not spend the banknote. And if I threw it away, I would be hiding it. So I had to keep it.", "thinking"]],
      go: "bag_end"
    },
    bag_end: {
      say: [
        ["chiso", "I want to give the banknote back to the Professor, in front of everybody.", "thinking"],
        ["you", "When you do, I will stand beside you. I am quite wide."],
        ["chiso", "You are quite wide.", "laugh"]
      ],
      go: "hub"
    },
    parcel_shy: {
      say: [
        ["chiso", "The driver of the night bus gives me anything with your name on it. He does not know who sends it.", "wary"],
        ["*", "Chisomo puts his hand over the smallest of his phone cases."]
      ],
      go: "hub"
    },
    parcel: {
      say: [
        ["chiso", "The driver of the night bus gives me anything with your name on it. He does not know who sends it.", "wary"],
        ["*", "Chisomo opens the smallest of his phone cases. Beside the Professor's banknote lies the banknote that was pinned to your bow tie. The two banknotes are folded in the same way."],
        ["chiso", "Now you have seen the folds too.", "thinking"]
      ],
      go: "hub"
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.chiso", "chiso.box"], cam: "close",
      say: [
        ["chiso", "I know.", "neutral"],
        ["you", "You know?"],
        ["chiso", "On the night of the bag, the Professor's two men lifted the robot's box into the van. Then the Professor counted his cash boxes, and the van had no room for all of them.", "sad"],
        ["chiso", "So the two men took the robot's box out again, and they threw it into the ditch behind the stage, where the market throws its rubbish."],
        ["chiso", "I knew where the box was, all year. This year, in the rains, the ditch filled with water. I thought of the robot under the water, and I could not sleep."],
        ["chiso", "The box was too heavy to lift. I pulled it along the ground, all one night, and I left it at Ziada's gate, because Ziada mends things."],
        ["you", "You pulled my box."],
        ["chiso", "Don't tell Ziada. I was out after nine o'clock.", "wary"]
      ],
      go: "hub"
    },
    heard_sum: {
      set: ["chiso.heard"],
      say: [
        ["chiso", "\"The teacher's sum is correct.\" I was sitting on the ground beside Mzee Kito's chair.", "neutral"],
        ["you", "Mzee Kito has waited a year for a second witness."],
        ["chiso", "I have been here the whole year. Nobody asks children.", "wary"]
      ],
      go: "hub"
    },
    after_secret: {
      say: [["chiso", "I still have the Professor's banknote. I wanted to give it back in front of everybody, with a friend beside me. Be quick. I have messages to carry.", "sad"]],
      end: true
    },
    after: {
      say: [
        ["chiso", "The bread man has a sticker on his bicycle now. I put it there myself. He asked me if the sticker makes the bicycle go faster.", "busy"],
        ["chiso", "I told him yes.", "proud"]
      ],
      end: true
    }
  }
});
