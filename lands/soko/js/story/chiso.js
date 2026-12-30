// Chisomo, twelve, messages and airtime: gossip about the player, a bet over a mango, and something carried for a year.
SK.story.add("chiso", {
  start: [
    { if: "story.done", go: "after" },
    { if: "!met.chiso", go: "first" },
    { if: "onboard.njeri && !seen.chiso.on_njeri", go: "on_njeri" },
    { if: "onboard.vusi && !seen.chiso.on_vusi", go: "on_vusi" },
    { if: "onboard.adjoa && !seen.chiso.on_adjoa", go: "on_adjoa" },
    { if: "onboard.sunday && !seen.chiso.on_sunday", go: "on_sunday" },
    { if: "onboard.graca && !seen.chiso.on_graca", go: "on_graca" },
    { if: "onboard.mulenga && !seen.chiso.on_mulenga", go: "on_mulenga" },
    { if: "onboard.speciose && !seen.chiso.on_speciose", go: "on_speciose" },
    { go: "again" }
  ],
  nodes: {
    first: {
      set: ["met.chiso"],
      say: [
        ["*", "Someone about as high as your shoulder steps out from behind a wheelbarrow. Four phones on a strap. Two of them light up."],
        ["chiso", "Don't move. I'm deciding whether to scream.", "thinking"]
      ],
      ask: [
        { t: "Take your time.", go: "scream" },
        { t: "What would help you decide?", go: "scream" },
        { t: "Scream my NAME!", as: "HYPE", go: "scream_name" }
      ]
    },
    scream_name: {
      say: [
        ["chiso", "I don't know your name.", "wary"],
        ["HYPE", "Brutal. I love this child."]
      ],
      go: "scream"
    },
    scream: {
      say: [
        ["chiso", "I've decided no. The Other One never stopped to talk to anybody. It just waved, like it was cleaning a window.", "neutral"],
        ["chiso", "Chisomo. Messages and airtime. I know everything that happens in this market until nine o'clock. After nine I have to be in bed, and I get it second-hand.", "proud"],
        ["chiso", "I've bet Mzee Kito a mango you don't get all seven stalls. No offence. It's a big mango."]
      ],
      go: "again"
    },
    again: {
      say: [["chiso", "Quick, I've got a message for a man who doesn't want it.", "busy"]],
      ask: [
        { t: "What are people saying about me?", if: "bad.bb.free || bad.bb.anon || bad.bb.refund || bad.bb.offline || bad.bb.up || bad.bb.allin || bad.bb.trustme || bad.bb.double || bad.bb.bank || bad.bb.legal || bad.bb.company || bad.bb.waste || bad.bb.screenshot || bad.bb.lost", go: "heard" },
        { t: "What are people saying about me?", if: "!bad.bb.free && !bad.bb.anon && !bad.bb.refund && !bad.bb.offline && !bad.bb.up && !bad.bb.allin && !bad.bb.trustme && !bad.bb.double && !bad.bb.bank && !bad.bb.legal && !bad.bb.company && !bad.bb.waste && !bad.bb.screenshot && !bad.bb.lost", go: "heard_none" },
        { t: "How is the mango?", if: "count.onboard < 4", go: "mango" },
        { t: "How is the mango?", if: "count.onboard >= 4 && count.onboard < 7", go: "mango_worry" },
        { t: "About that mango.", if: "count.onboard == 7", once: true, go: "mango_lost" },
        { t: "Who is the message for?", once: true, go: "message" },
        { t: "Were you here that Saturday?", if: "count.onboard < 2 && !chiso.bag", go: "saturday" },
        { t: "You went quiet when I asked about that Saturday.", if: "count.onboard >= 2 && !chiso.bag && seen.chiso.saturday", go: "bag" },
        { t: "Were you here that Saturday?", if: "count.onboard >= 2 && !chiso.bag && !seen.chiso.saturday", go: "bag" },
        { t: "Do you still have the note?", if: "chiso.bag", go: "note" },
        { t: "[Let them run.]", go: "end" }
      ]
    },
    message: {
      say: [
        ["chiso", "The bread man. From the goat's owner. It says, 'The goat is unwell and we know what it ate.'", "laugh"],
        ["HAGGLE", "He's been paid on delivery. There's a whole economy in that strap."]
      ],
      go: "again"
    },
    mango: { say: [["chiso", "Safe. I visit it. I'm not worried at all.", "proud"]], go: "again" },
    mango_worry: {
      say: [
        ["chiso", "I'm a bit worried.", "wary"],
        ["chiso", "I tried to change my bet and Mzee Kito said, 'A thing is final when it is paid.' Did YOU teach him that?"]
      ],
      go: "again"
    },
    mango_lost: {
      say: [
        ["*", "Chisomo reaches into their shirt and brings out a mango the size of a boot. It is warm. It has been carried all day."],
        ["chiso", "I took it to him. He cut it in half and gave me the bigger one and said I'd make a terrible banker. So then I had to go and get another mango, because I'd eaten your half.", "laugh"],
        ["LEDGER", "That is a loss of two mangoes on a bet of one. I'm trying to be sorry."]
      ],
      go: "again"
    },
    heard: {
      say: [["chiso", "Do you want it soft or do you want it how they said it?", "thinking"]],
      ask: [
        { t: "What did Njeri say?", if: "bad.bb.free || bad.bb.anon", go: "b_njeri" },
        { t: "What did Vusi say?", if: "bad.bb.refund || bad.bb.offline", go: "b_vusi" },
        { t: "What did Adjoa say?", if: "bad.bb.up || bad.bb.allin", go: "b_adjoa" },
        { t: "What did Sunday say?", if: "bad.bb.trustme || bad.bb.double", go: "b_sunday" },
        { t: "What did Graça say?", if: "bad.bb.bank || bad.bb.legal", go: "b_graca" },
        { t: "What did Mulenga say?", if: "bad.bb.company || bad.bb.waste", go: "b_mulenga" },
        { t: "What did Spéciose say?", if: "bad.bb.screenshot || bad.bb.lost", go: "b_speciose" },
        { t: "I've heard enough.", go: "heard_enough" }
      ]
    },
    b_njeri: { say: [["chiso", "She told a customer, 'The robot says so,' and they both laughed until she dropped a cabbage. If I were you I'd go and see Vusi or Mulenga, and then go back.", "laugh"]], go: "heard" },
    b_vusi: { say: [["chiso", "He says you talk like the brochure. He used to write the brochure, so it's a bit of a compliment. It's mostly not.", "neutral"]], go: "heard" },
    b_adjoa: { say: [["chiso", "Nothing. She just looked at the pot. When Adjoa says nothing you've got till about supper.", "wary"]], go: "heard" },
    b_sunday: { say: [["chiso", "I'm not allowed to say most of it. There was a word I had to look up, and it wasn't in there.", "thinking"]], go: "heard" },
    b_graca: { say: [["chiso", "She did your voice. It was really good. She did the wheels.", "laugh"]], go: "heard" },
    b_mulenga: { say: [["chiso", "He wrote it down. He's got a list called 'Things people have told me about electricity'. You're number nine.", "neutral"]], go: "heard" },
    b_speciose: { say: [["chiso", "She went and checked the padlocks. All three. Then she did it again, louder.", "wary"]], go: "heard" },
    heard_enough: {
      say: [
        ["chiso", "You could just go back and say it was wrong. Grown-ups never do. They'd be so surprised you'd probably get a discount.", "neutral"],
        ["UBUNTU", "Twelve years old. Give them the whole market."]
      ],
      go: "again"
    },
    heard_none: {
      say: [
        ["chiso", "That you're polite, and you squeak. Nobody's caught you in a lie. Two people are trying.", "neutral"]
      ],
      go: "again"
    },
    saturday: {
      say: [
        ["chiso", "Everyone was here.", "neutral"],
        ["*", "One of the working phones suddenly needs a lot of attention."],
        ["UBUNTU", "Leave it. That door opens from the inside. Come back when you've shown them you can be trusted with something."]
      ],
      go: "again"
    },
    bag: {
      cam: "close",
      say: [
        ["chiso", "If you did something bad but you didn't know it was bad. Does it count?", "thinking"]
      ],
      ask: [
        { t: "It counts differently. What happened?", go: "bag_tell" },
        { t: "I might have done something like that myself. I can't remember.", go: "bag_tell" },
        { t: "Nothing counts if you don't tell anyone!", as: "HYPE", go: "bag_hype" }
      ]
    },
    bag_hype: {
      say: [
        ["chiso", "That's what he said.", "sad"],
        ["HYPE", "...Oh. Take that one back. I'd like that one back."],
        ["you", "I'm sorry. That was wrong. I would like to hear it."]
      ],
      go: "bag_tell"
    },
    bag_tell: {
      set: ["chiso.bag"],
      say: [
        ["chiso", "That Saturday night, after nine. I'd got out of bed. The Professor said I looked strong, and could I carry a bag to his van.", "sad"],
        ["chiso", "It was really heavy. I was proud I could lift it. He gave me a big note and he said, 'Our secret.'", "sad"],
        ["*", "From inside the smallest phone case, folded eight times, they take out a banknote. It has never been spent."],
        ["LEDGER", "I can add up what was in that bag. I'm not going to."]
      ],
      ask: [
        { t: "You were eleven. He was a grown man who picked you because you were eleven.", go: "bag_end" },
        { t: "You kept it a whole year. Why?", go: "bag_kept" }
      ]
    },
    bag_kept: {
      say: [["chiso", "I couldn't spend it, and if I threw it away then I'd be hiding it. So I just had to have it.", "thinking"]],
      go: "bag_end"
    },
    bag_end: {
      say: [
        ["chiso", "I think I want to give it back. In front of people. But he'd have to be here.", "thinking"],
        ["you", "If he comes, I will stand next to you. I am quite wide."],
        ["chiso", "You ARE quite wide.", "laugh"]
      ],
      go: "again"
    },
    note: { say: [["chiso", "Same place. It's gone soft, like cloth.", "neutral"]], go: "again" },

    on_njeri: { say: [["chiso", "You got NJERI? She once served a queue through a hailstorm. She put a bucket on her head and carried on.", "happy"]], go: "again" },
    on_vusi: { say: [["chiso", "Vusi's hung his lantern dead level. He used a spirit level. He made me hold it.", "laugh"]], go: "again" },
    on_adjoa: { say: [["chiso", "Adjoa gave me extra and said it was a mistake. She doesn't make mistakes with rice. What did you say to her?", "happy"], ["UBUNTU", "Tell them you mostly listened."]], go: "again" },
    on_sunday: { say: [["chiso", "Sunday was singing. Nobody's heard that since before. A man in the chair asked him to stop and he sang at him.", "happy"]], go: "again" },
    on_graca: { say: [["chiso", "Graça's lantern has a little cloth skirt on. She says a bare lantern looks unfinished.", "laugh"]], go: "again" },
    on_mulenga: { say: [["chiso", "Mulenga already had a hook for his lantern. It says LANTERN on it. The label had dust on, so he must've put it up ages ago and not told anyone.", "neutral"], ["STATIC", "He labelled the place, and then he waited."]], go: "again" },
    on_speciose: { say: [["chiso", "Spéciose had a meeting about the lantern. Everyone voted. One person voted against so that it would look proper.", "laugh"]], go: "again" },
    after: {
      say: [
        ["chiso", "I'm carrying one from the bread man to the goat now. It says sorry.", "busy"],
        ["chiso", "It's prepaid.", "proud"]
      ],
      end: true
    }
  }
});
