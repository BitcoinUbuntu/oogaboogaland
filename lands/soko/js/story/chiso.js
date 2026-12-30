// Chisomo, a boy of twelve. He sells airtime, carries messages, and looks after Ziada's roll of stickers. A year ago, at eleven,
// he carried a heavy bag to the Professor's van, and was paid with a banknote that he has never spent.
SK.story.add("chiso", {
  start: [
    { if: "story.done", go: "after" },
    { if: "!met.chiso", go: "first" },
    { if: "count.onboard >= 1 && !seen.chiso.on_first", go: "on_first" },
    { go: "again" }
  ],
  nodes: {
    first: {
      cam: "wide",
      say: [
        ["you", "Good morning. My name is PoWBoT."],
        ["chiso", "Don't move. I am deciding whether to scream.", "thinking"]
      ],
      ask: [
        { t: "Take your time.", go: "scream" },
        { t: "Don't scream! I am not the Professor's robot!", as: "HYPE", if: "!story.knows", go: "scream_real" }
      ]
    },
    scream_real: {
      say: [["chiso", "The Professor's robot would say that as well.", "wary"]],
      go: "scream"
    },
    scream: {
      set: ["met.chiso"],
      say: [
        ["chiso", "I have decided not to scream. The Professor's robot never stopped to talk to anybody. It only waved, as if it were cleaning a window.", "neutral"],
        ["chiso", "I am Chisomo. I sell airtime, the minutes for people's phones, and I carry messages. I know everything that happens in this market until nine o'clock. After nine I have to be in bed.", "proud"],
        ["chiso", "Ziada gave me her roll of stickers to look after. I have bet Mzee Kito one mango that you will never get seven stickers onto seven stalls. Don't be offended. It is a very big mango."]
      ],
      go: "hub"
    },
    again: {
      say: [["chiso", "Be quick. I have a message for a man who does not want it.", "busy"]],
      go: "hub"
    },
    on_first: {
      say: [["chiso", "The first sticker is up! I carried the roll myself. Mzee Kito says that one sticker is not seven stickers.", "happy"]],
      go: "hub"
    },
    hub: {
      ask: [
        { t: "What are people saying about me?", if: "bad.bb.free || bad.bb.anon || bad.bb.late || bad.bb.refund || bad.bb.offline || bad.bb.up || bad.bb.allin || bad.bb.zero || bad.bb.trustme || bad.bb.double || bad.bb.bank || bad.bb.legal || bad.bb.crime || bad.bb.company || bad.bb.waste || bad.bb.screenshot || bad.bb.lost || bad.bb.ban", go: "heard" },
        { t: "What are people saying about me?", if: "!bad.bb.free && !bad.bb.anon && !bad.bb.late && !bad.bb.refund && !bad.bb.offline && !bad.bb.up && !bad.bb.allin && !bad.bb.zero && !bad.bb.trustme && !bad.bb.double && !bad.bb.bank && !bad.bb.legal && !bad.bb.crime && !bad.bb.company && !bad.bb.waste && !bad.bb.screenshot && !bad.bb.lost && !bad.bb.ban", go: "heard_none" },
        { t: "How is your mango?", if: "count.onboard < 4", go: "mango" },
        { t: "How is your mango?", if: "count.onboard >= 4 && count.onboard < 7", go: "mango_worry" },
        { t: "There are seven stickers up. What about your mango?", if: "count.onboard == 7", once: true, go: "mango_lost" },
        { t: "Who is your message for?", once: true, go: "message" },
        { t: "Were you in the market on the Professor's last Saturday?", if: "count.onboard < 2 && !chiso.bag", go: "saturday" },
        { t: "You went quiet when I asked about the Professor's last Saturday.", if: "count.onboard >= 2 && !chiso.bag && seen.chiso.saturday", go: "bag" },
        { t: "Were you in the market on the Professor's last Saturday?", if: "count.onboard >= 2 && !chiso.bag && !seen.chiso.saturday", go: "bag" },
        { t: "Do you still have the Professor's banknote?", if: "chiso.bag && !told.chiso", go: "note" },
        { t: "Who sends me parcels on the morning bus?", if: "(seen.njeri.lantern || seen.sunday.paid) && chiso.bag", once: true, go: "parcel" },
        { t: "Who sends me parcels on the morning bus?", if: "(seen.njeri.lantern || seen.sunday.paid) && !chiso.bag", once: true, go: "parcel_shy" },
        { t: "Chisomo, I was the Professor's robot. Ziada found his tape player in my chest.", if: "story.knows && chiso.bag && !told.chiso", go: "told" },
        { t: "Did you hear the Professor's robot speak, on his first Saturday?", if: "kito.sentence && !chiso.heard", go: "heard_sum" },
        { t: "[Let Chisomo run]", go: "end" }
      ]
    },
    message: {
      say: [["chiso", "My message is for the owner of the lost goat, from the bread man. It says, \"Your goat owes me for one loaf.\"", "laugh"]],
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
      say: [["chiso", "I lost the bet, so I took the mango to Mzee Kito. He cut the mango in two, and he gave me the bigger piece. He says that he would make a terrible banker.", "laugh"]],
      go: "hub"
    },

    // ---- What the market says about a wrong claim ------------------------------------------------------------------------
    heard: {
      say: [["chiso", "Do you want to hear it kindly, or in the words that the traders used?", "thinking"]],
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
      say: [["chiso", "Njeri told a customer, \"The robot says so.\" They both laughed until Njeri dropped a cabbage. I would go and ask Vusi, or Mulenga, or Mzee Kito, and then go back to her.", "laugh"]],
      go: "heard"
    },
    b_vusi: {
      say: [["chiso", "Vusi says that you talk like a salesman. Vusi was a salesman himself, so he half means it kindly.", "neutral"]],
      go: "heard"
    },
    b_adjoa: {
      say: [["chiso", "Adjoa said nothing. She only looked into her pot. When Adjoa says nothing, she is angry. Go and correct it before supper.", "wary"]],
      go: "heard"
    },
    b_sunday: {
      say: [["chiso", "I am not allowed to repeat most of it. Sunday used one word that I had to look up, and the word was not in the dictionary.", "thinking"]],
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
      say: [["chiso", "You could go back and say that you were wrong. Grown-ups never do that. They would be so surprised that you might get a discount.", "neutral"]],
      go: "hub"
    },
    heard_none: {
      say: [["chiso", "People say that you greet first, and that you listen. Nobody has caught you saying a wrong thing yet. Two people are trying.", "neutral"]],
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
        { t: "A bad thing still counts, but in a different way. What happened?", go: "bag_tell" },
        { t: "I may have done a bad thing myself. I can't remember.", go: "bag_same" },
        { t: "Nothing counts if you tell nobody!", as: "HYPE", go: "bag_hype" }
      ]
    },
    bag_same: {
      say: [["chiso", "Then you and I are a little bit the same.", "neutral"]],
      go: "bag_tell"
    },
    bag_hype: {
      say: [
        ["chiso", "The Professor said the same thing to me.", "sad"],
        ["you", "I am sorry. That was wrong. Please tell me what happened."]
      ],
      go: "bag_tell"
    },
    bag_tell: {
      set: ["chiso.bag"],
      say: [
        ["chiso", "It was the night of the Professor's last Saturday, after nine o'clock. I had climbed out of bed. The Professor said that I looked strong, and he asked me to carry a bag to his van.", "sad"],
        ["chiso", "The bag was very heavy, and I was proud that I could lift it. The Professor put a big banknote in my hand, folded up as small as a stamp. He said, \"This is our secret.\""],
        ["*", "Chisomo opens the smallest of his phone cases. Inside is a banknote, folded eight times. Chisomo has never unfolded it."],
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
        ["chiso", "I want to give the banknote back to the Professor, in front of everybody. But he would have to be here.", "thinking"],
        ["you", "If the Professor comes back, I will stand beside you. I am quite wide."],
        ["chiso", "You are quite wide.", "laugh"]
      ],
      go: "hub"
    },
    note: {
      say: [["chiso", "The banknote is in the same place. It has gone soft, like cloth.", "neutral"]],
      go: "hub"
    },
    parcel_shy: {
      say: [
        ["chiso", "The driver of the morning bus gives me the parcel, and a banknote for carrying it. The driver does not know who sent the parcel.", "wary"],
        ["*", "Chisomo puts his hand over the smallest of his phone cases."]
      ],
      go: "hub"
    },
    parcel: {
      say: [
        ["chiso", "The driver of the morning bus gives me the parcel, and a banknote for carrying it. The driver does not know who sent the parcel.", "wary"],
        ["*", "Chisomo opens the smallest of his phone cases. Beside the Professor's banknote lies the money from the parcels. All of it is folded eight times."],
        ["chiso", "I fold a banknote in four. Everybody folds a banknote in four.", "thinking"]
      ],
      go: "hub"
    },

    // ---- The truth, if PoWBoT chooses to tell it ----------------------------------------------------------------------
    told: {
      set: ["told.chiso", "chiso.box"], cam: "close",
      say: [
        ["chiso", "I know.", "neutral"],
        ["you", "You know?"],
        ["chiso", "On the night of the bag, the Professor's two men lifted his robot into the van, in its box. Then the Professor counted his cash boxes, and there was no room for them. So the two men threw the robot's box into the ditch behind the stage.", "sad"],
        ["chiso", "This year, in the rains, I went past that ditch at night. A small light was on, between the boards of the box."],
        ["chiso", "The box was too heavy for me. I pulled it for two nights, a little way each night, and I left it at Ziada's gate, because Ziada mends things. The light was on. I could not leave the box out in the rain."],
        ["you", "You pulled my box."],
        ["chiso", "Don't tell Ziada. I was out after nine o'clock, both nights.", "wary"]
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
    after: {
      say: [
        ["chiso", "The bread man has a sticker on his bicycle now. I put it there myself. He asked me if the sticker makes the bicycle go faster.", "busy"],
        ["chiso", "I told him yes.", "proud"]
      ],
      end: true
    }
  }
});
