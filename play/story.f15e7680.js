// Story mode, "The stolen voices": the road, its scenes, the rewards, packs and what is saved. No drawing in here. Runs in Node too.
// Names are the original ones; names.js shows the fan names. The rules of a match are in engine.js.
const StoryRules = (() => {
  const ENG =
      typeof module !== 'undefined' && typeof require === 'function'
        ? require('./engine.js')
        : {CARDS, DECKS, RARITY, FULLART, CREW, TAG, openCrews, deckReady, cardWaits, listOf, run, apply},
    {CARDS: C, DECKS: D, RARITY: RAR, FULLART: FULL, cardWaits: waits} = ENG,
    CREWS = ENG.openCrews(); // a crew without all its pictures has no packs yet

  /* ---- every number of the story in one place. After a change: npm run balance:story ---- */
  const NUM = {
    first: [12, 16, 20], // tickets for the first win against a rival, by part of the road
    win: [5, 7, 10], // for every win after that, a rematch
    bonus: 2, // one small extra on a story win: no shield broken, or back after a loss
    lesson: 5, // tickets for a lesson, only the first time
    loss: 3, // tickets for a lost story match
    free: {normal: 8, easy: 5, loss: 3, own: 3}, // free play. own: a win against a deck you built yourself, or an empty one would be a ticket machine
    encore: {first: 25, win: 12}, // the first win against a rival's Encore pays for a pack, every win after that
    pack: 25, // what a pack costs
    card: [0, 6, 10, 20, 50, 150, 400], // what one exact card costs, by rarity (5 and 6 are the special pictures)
    extra: [0, 1, 1, 2, 4, 10, 50], // what the night store pays for a card you have enough of. Five of them must stay far below a pack
    tonight: 0.7, // the three cards of the night cost this much of their usual price
    dryDeck: 2, // after this many packs in a row with nothing for your deck, the next one has something
    nopick: 4, // tickets when the rival has no card left that you need
    big: 0.35, // chance that the last card of a pack is a Rift card
    five: 0.1, // chance that it is a special picture (Midnight Encore)
    six: 0.03, // or a Lost Master
    dry5: 8, // a Midnight Encore or better at least once in this many packs
    dry6: 25, // a Lost Master at least once in this many
    copies: 3,
    deck: 40,
    rifts: 6,
    slips: 600, // how badly the computer slips up on Easy. 0 is Normal
    help: 2, // after this many losses in a row a rival plays on Easy until you win. If that isn't enough, it gets easier again and again:
    easier: [600, 1500, 4000],
    worn: [330, 240, 140], // a tired rival also starts with this much HP and no shields. Slips alone don't help against a deck that plays itself, like Roan's
    quit: 8 // giving up before this turn earns nothing and doesn't count as a loss
  };

  const un = l => l.split(' ').flatMap(w => Array(+w.slice(-1)).fill(w.slice(0, -1)));

  /* ---- the deck of stories that began before you could choose a hero ---- */
  const START = {
    n: 'Three Voices',
    list: un(
      'PIKE_k2 COUR_k2 SCOUT_k1 SORI_k3 READ_k3 BROOD_k1 CIND_k2 COUR_g2 SENT_g2 COUR_f2 NEED_f2 HOLL_g1 CONC2 PASS2 CHECK2 CROSS2 SMASH2 VEST2 PIN2 ASH1 TOWEL2'
    ),
    rifts: ['CHIM_k']
  };

  /* ---- the three heroes. You choose one when the story begins, and her deck stays with you to the end ----
     The letter is her crew in engine.js, d the deck hers can grow into. All three teach the same basics: attack again after a win,
     give ATK, take a hit for a teammate, hidden cards, all kinds of Rites, the discard pile and one Rift card. */
  const SAME = 'CROSS1 SMASH1 CHECK1 AGAIN1';
  const HEROES = {
    r: {
      w: 'Sori',
      d: 'dawn',
      say: 'Make one Sori strong, and hit hard.',
      how: 'If she falls, she gets back up.',
      top: ['RISE_r', 'SCARF_r', 'BLADE', 'HUM_r', 'ROOST_r'],
      list: un('JOG_r3 LAMP_r3 WARM_r3 HUM_r3 ROOST_r3 SCARF_r3 PARRY_r3 BLADE2 RAMP2 FEET2 HOLL_g3 CIND_k2 COUR_f1 PASS3 ' + SAME),
      rifts: ['RISE_r']
    },
    i: {
      w: 'Hana',
      d: 'spin',
      say: 'Move your rival’s units around.',
      how: 'Send them home, or walk right past.',
      top: ['FLOOR_i', 'PRESS_i', 'POLE', 'LOST_i', 'GRAN_i'],
      list: un('CART_i3 COIN_i3 SLIDE_i3 LOST_i3 GRAN_i3 PRESS_i3 WRONG_i3 POLE2 SUDS2 SHAKE2 HOLL_g2 CIND_k3 COUR_f1 PASS3 ' + SAME),
      rifts: ['FLOOR_i']
    },
    z: {
      w: 'Bom',
      d: 'pier',
      say: 'Play Rites and collect counters.',
      how: 'Keep them for power, or spend them on big throws.',
      top: ['AIM_z', 'BULL_z', 'BELT', 'PAGE_z', 'TURT_z'],
      list: un('HOP_z3 NOTE_z3 TOSS_z3 PAGE_z2 TURT_z3 BULL_z3 PRIZE_z2 BELT2 BOOTH3 RAIN3 HOLL_g3 CIND_k2 COUR_f2 PASS2 ' + SAME),
      rifts: ['AIM_z']
    }
  };
  for (const h in HEROES) if (!ENG.deckReady(HEROES[h].d)) delete HEROES[h]; // her pictures aren't finished
  // Whose packs open after which stop. Your hero's own are open from the start, the other two heroes' after the last stop.
  const OPENS = {f: 'live', g: 'bath', h: 'nine', k: 'air', n: 'storm', b: 'bed', m: 'word', p: 'copy', r: 'king', i: 'king', z: 'king'};

  /* ---- the road: 16 stops. The golden line on the map is the Honmoon, and every rival holds one of its threads ----
     id: never change it, it is saved. old: which chapter of the first, seven-chapter story this was.
     d: the deck (one of the six crews, or the list below it). foe, face: who sits across from you. bg: whose stage the scene is on, place: its name.
     slips: how often the rival slips up. win: the rival's cards you get for the first win. part: how far along the road, for the tickets.
     In a scene, a line with no name is the narrator. */
  const STOPS = [
    {
      id: 'three',
      old: 1,
      lesson: true,
      t: 'Only three voices',
      place: 'The stadium',
      foe: 'Dojin’s Front Row',
      d: 'swarm',
      face: 'CAPT_f',
      bg: 'f',
      free: 'The whole front row',
      pre: [
        ['', 'One night in Seoul, a whole stadium sings along. Then every voice goes out at once. Only three are left.'],
        ['COUR_k', 'Sori? Their mouths are moving. I can’t hear a thing.'],
        ['CHIM_k', 'The Honmoon is torn. That golden shield was all that kept the demon king out of Seoul.'],
        ['PIKE_k', 'So Muyeol is back, and he wants every voice in the city. He’s pulling our front row’s strings.'],
        ['CHIM_k', 'Then we sing them back. Stay in time with me.']
      ],
      post: [
        ['CAPT_f', '…Is this thing on? Ha! I’m back! Somebody start a clap!'],
        ['', 'High above the city, one torn thread of the Honmoon glows gold again.'],
        ['CHIM_k', 'The other voices left in a hurry. Muyeol’s demons packed them up and took them.'],
        ['READ_k', 'I can smell them. This way. Mostly this way.']
      ]
    },
    {
      id: 'pass',
      old: 2,
      lesson: true,
      t: 'The password',
      place: 'The pillow fort',
      foe: 'Pillow Fort',
      d: 'baby',
      face: 'DREAM_b',
      bg: 'b',
      free: 'Your first sleepover',
      pre: [
        ['READ_k', 'This one smells like you three. But very small, and covered in cake.'],
        ['PIKE_k', 'It’s our first sleepover. Muyeol even stole that?'],
        ['DREAM_b', 'Halt! Pillow fort rules. Nobody gets past without the password.'],
        ['CHIM_k', 'I never told anyone that password. I also forgot it.']
      ],
      post: [
        ['DREAM_b', 'Okay, you can pass. You sing like us, but taller.'],
        ['COUR_k', 'I’m not crying. It’s dusty in here.']
      ]
    },
    {
      id: 'rift',
      old: 3,
      lesson: true,
      t: 'One more lesson',
      place: 'Backstage',
      foe: 'Yeon’s Tour Crew',
      d: 'guard',
      face: 'TITAN_g',
      bg: 'g',
      free: 'Yeon’s blessing',
      pre: [
        ['TITAN_g', 'You’re going after the king tonight. With that footwork?'],
        ['CHIM_k', 'There’s no time for a lesson, teacher.'],
        ['TITAN_g', 'There is always time for a lesson. Lock the door, please.'],
        ['GATE_g', 'Sorry, kids. The puppy is sorry too.']
      ],
      post: [
        ['TITAN_g', 'Better. You’ve stopped hiding behind your fan.'],
        ['ARCH_g', 'My fork just rang twice. One of the Nightglass is carrying a voice that isn’t his.']
      ]
    },
    {
      id: 'ask',
      lesson: true,
      t: 'The hard question',
      place: 'The talk show',
      foe: 'Late Night Live',
      d: 'swarm',
      face: 'LANCE_f',
      bg: 'f',
      free: 'A whole talk show',
      pre: [
        ['', 'A late-night talk show, live all over Seoul. The audience claps, and nobody hears it.'],
        ['LANCE_f', 'Three voices left in the whole city. My first question: how does that make you feel?'],
        ['PIKE_k', 'Busy.'],
        ['COUR_k', 'Sori, look at her microphone. A demon is feeding her the questions.'],
        ['CHIM_k', 'Then we give it an answer. The Honmoon is humming. Stay close to me.']
      ],
      post: [
        ['LANCE_f', 'No further questions. I just heard my own voice. Can we go live?'],
        ['COUR_k', 'We are live.'],
        ['KEEP_g', 'Girls! I found this pack of cards backstage. It was under the snacks, so I nearly missed it.'],
        ['CHIM_k', 'It’s perfect, Daeho. Which way did the voices go?']
      ]
    },
    {
      id: 'live',
      t: 'Row Z, live',
      place: 'The cheap seats',
      foe: 'Kiho',
      face: 'SCOUT_f',
      bg: 'f',
      crew: 'f',
      slips: 600,
      list: 'SCOUT_f3 COUR_f3 BROOD_f3 PIKE_f3 NEED_f3 TOWEL3 SHOW2 CHANT2 TORCH1 CHECK3 CROSS2 SMASH2 COUR_g3 VEST2 READ_k2 PIN2 CONC1',
      rifts: ['RIDE_f'],
      win: ['LANCE_k', 'LANCE_k'],
      free: 'Forty thousand live comments',
      pre: [
        ['SCOUT_f', 'Hi, everyone! Nobody can hear me, but the comments are going wild.'],
        ['COUR_k', 'Your phone is off.'],
        ['SCOUT_f', 'Then who keeps typing “more souls, please”?'],
        ['PIKE_k', 'Demons. They never use a profile picture.']
      ],
      post: [
        ['SCOUT_f', 'Forty thousand people just heard me cry. Best stream ever.'],
        ['CHIM_k', 'Look up. That’s another thread of the Honmoon.'],
        ['READ_k', 'The bird says the next voices went down a drain. The bird thinks this is funny.']
      ]
    },
    {
      id: 'bath',
      t: 'The singing bucket',
      place: 'The bathhouse',
      foe: 'Mansu',
      face: 'COUR_g',
      bg: 'k',
      crew: 'g',
      slips: 600,
      list: 'COUR_g3 SENT_g3 KEEP_g3 ARCH_g2 CIND_k3 HOLL_n2 READ_k3 VEST3 CASES2 DOOR1 CHECK3 PASS2 CROSS2 SMASH2 ARCH_n2 BROOD_k2 CONC2',
      rifts: ['BATH', 'AIR'],
      win: ['BATH', 'PASS'],
      free: 'A choir in a bucket',
      pre: [
        ['COUR_g', 'My bucket has been singing since Tuesday. It’s better than me.'],
        ['READ_k', 'That is a whole choir. In a bucket.'],
        ['COUR_g', 'The water demons rinse them here. The king likes his voices clean.'],
        ['COUR_k', 'Everybody out of the water! This bath is now a concert.']
      ],
      post: [
        ['COUR_g', 'Take them home. Leave the bucket.'],
        ['PIKE_k', 'Eleven voices, and all of them smell like soap.'],
        ['COUR_k', 'Can the next one be near food? I can’t save souls on an empty stomach.']
      ]
    },
    {
      id: 'nine',
      t: 'Order number nine',
      place: 'The all-night diner',
      foe: 'Cashier Roan',
      face: 'NEED_h',
      bg: 'h',
      crew: 'h',
      slips: 300,
      list: 'NEED_h3 COUR_h3 PIKE_h3 BROOD_h3 LANCE_h1 CIND_h2 HOLL_h2 MEAL3 HAT3 SAUCE2 DINER1 CHECK3 SMASH2 VEST2 NEED_f3 PASS2 CROSS2',
      rifts: ['SKATE_h', 'STACK_h'],
      win: ['ASH', 'ASH'],
      free: 'Nine voices, to go',
      pre: [
        ['NEED_h', 'Welcome. Would you like your voice with fries?'],
        ['CHIM_k', 'You’re putting them in the burgers?'],
        ['NEED_h', 'One bite, and you hum our song until the king comes to collect.'],
        ['COUR_k', 'So that’s a no on the ramyeon?']
      ],
      post: [
        ['NEED_h', 'I only took the order. The order came from the palace.'],
        ['PIKE_k', 'Nine meals, nine voices. All of them going home.'],
        ['COUR_k', 'I’m keeping the fries.']
      ]
    },
    {
      id: 'air',
      old: 4,
      t: 'Live on air',
      place: 'The awards show',
      foe: 'Siwan’s Studio',
      face: 'SUN_f',
      bg: 'f',
      crew: 'f',
      slips: 150,
      list: 'LANCE_f3 CIND_f3 NEED_f3 COUR_f3 BROOD_f3 PIKE_f3 SCOUT_f3 TORCH3 CHANT2 SHOW2 CIND_g2 TOWEL2 CHECK1 BREAK2 SMASH2 CROSS1 CONC2',
      rifts: ['SUN_f', 'AIR'],
      win: ['AIR', 'CIND_f'],
      free: 'The whole studio',
      pre: [
        ['SUN_f', 'And the award for best voice goes to… How odd. The envelope is whispering.'],
        ['CIND_f', 'My buzzer won’t stop! There’s a demon in the studio!'],
        ['NEED_f', 'I love this bit. Ten years, and he has never once broken character.'],
        ['PIKE_k', 'It’s not a bit. Let go of that envelope! It’s holding on to you.']
      ],
      post: [
        ['SUN_f', 'Thank you. I’ve been reading his words all night.'],
        ['CIND_g', 'I checked our tapes. The same stranger is in the crowd, thirty years apart. He wears a red mask.']
      ]
    },
    {
      id: 'storm',
      t: 'Seat 4A',
      place: 'High above Seoul',
      foe: 'Biseul',
      face: 'CIND_n',
      bg: 'k',
      crew: 'n',
      slips: 150,
      list: 'CIND_n3 NEED_n3 HOLL_n2 COUR_n3 SCOUT_n3 PIKE_n3 LANCE_n2 LANCE_k2 CIND_k2 ASH2 STORM2 WALLS2 HALL2 CHECK1 SMASH2 CROSS2 PASS2 ARCH_n2',
      rifts: ['THUN_n', 'AIR'],
      win: ['CIND_n', 'CIND_n'],
      free: 'Every voice in the overhead lockers',
      pre: [
        ['', 'The taxi has wings. And a flight attendant. And far too many teeth.'],
        ['CIND_n', 'Please fasten your seat belts. I’m about to be upset.'],
        ['PIKE_k', 'We didn’t book a flight.'],
        ['CIND_n', 'Today we are serving tea, thunder and souls. The souls are yours.'],
        ['COUR_k', 'I’ll just have the peanuts.']
      ],
      post: [
        ['CIND_n', 'Thank you for flying with me. Mind the thunder on your way out.'],
        ['CHIM_k', 'Open the overhead lockers. Careful. Voices may have shifted during the flight.']
      ]
    },
    {
      id: 'heel',
      t: 'One heel drop',
      place: 'The fan signing',
      foe: 'Stampede Stopper Geon',
      face: 'ARCH_n',
      bg: 'f',
      crew: 'n',
      slips: 150,
      list: 'ARCH_n3 PIKE_n3 SCOUT_n3 COUR_n3 LANCE_n2 NEED_n3 CIND_n3 SHARD3 CONC3 PASS3 AGENT1 STARE2 SMASH1 AGAIN1 CROSS1 WALLS1 HALL2 SENT_g2',
      rifts: ['RAPS', 'AIR', 'GLASS_n'],
      win: ['AGAIN', 'CONC'],
      free: 'A whole street of fans',
      pre: [
        ['', 'Nightglass are signing posters tonight. Every autograph costs a little bit of soul.'],
        ['ARCH_n', 'Stand behind the line, please.'],
        ['COUR_k', 'Or what?'],
        ['ARCH_n', 'I do this.'],
        ['PIKE_k', 'He moved the floor. With one shoe.']
      ],
      post: [
        ['ARCH_n', 'Nobody ever gets back up that fast. Go. I didn’t see you.'],
        ['BROOD_f', 'We’re loud again! Light sticks up, everybody!'],
        ['CHIM_k', 'Hear that? Every shout ties another knot in the Honmoon.']
      ]
    },
    {
      id: 'word',
      old: 5,
      t: 'The last word',
      place: 'The mirror stage',
      foe: 'Word Thief Niko',
      face: 'PIKE_n',
      bg: 'n',
      crew: 'n',
      slips: 0,
      list: 'PIKE_n3 COUR_n3 SCOUT_n3 LANCE_n3 ARCH_n2 CIND_n3 NEED_n3 HOLL_n2 HALL2 WALLS2 SHARD3 STEAL1 AGENT2 SMASH2 CROSS2 CONC2 PASS2',
      rifts: ['RAPS', 'HARV_n', 'AIR'],
      win: ['RAPS'],
      free: 'Every word Niko stole',
      pre: [
        ['PIKE_n', 'Nice beat, Bom. Mind if I steal the last…'],
        ['COUR_k', 'Word?'],
        ['PIKE_n', 'See? You’re good at this.'],
        ['COUR_k', 'Then battle me. If I win, everybody gets their words back.']
      ],
      post: [
        ['PIKE_n', 'Fine. All returned. I kept one, but it’s a really good one.'],
        ['PIKE_n', 'Go and ask Taeon why his coat sings at night.']
      ]
    },
    {
      id: 'bed',
      t: 'Past bedtime',
      place: 'The blanket fort, 3 a.m.',
      foe: 'Little Hana',
      d: 'baby',
      face: 'ZOOM_b',
      bg: 'b',
      crew: 'b',
      slips: 0,
      rifts: ['ZOOM_b', 'WAIL_b', 'DREAM_b'],
      win: ['MOON_k', 'CROSS'],
      free: 'Little Hana’s bedtime',
      pre: [
        ['', 'The next thread runs into a blanket fort. It’s three in the morning in there. It always is.'],
        ['ZOOM_b', 'Five more minutes!'],
        ['PIKE_k', 'I remember her. She never once went to bed.'],
        ['ZOOM_b', 'The big voice said if I stay up forever, nobody ever has to go home.'],
        ['PIKE_k', 'He lied, kid. Going home is how you get to the next sleepover.']
      ],
      post: [
        ['ZOOM_b', 'Okay. But tomorrow I win.'],
        ['PIKE_k', 'I really hope you do.'],
        ['COUR_k', 'It’s dusty in here again.']
      ]
    },
    {
      id: 'teach',
      t: 'No more lessons',
      place: 'The empty stage',
      foe: 'Yeon',
      d: 'guard',
      face: 'TITAN_g',
      bg: 'g',
      crew: 'g',
      slips: 0,
      rifts: ['TITAN_g', 'PUPP_g', 'ARIA_g'],
      win: ['HOLL_g', 'HOLL_g'],
      free: 'The song Yeon never sang',
      pre: [
        ['TITAN_g', 'Last time I held back.'],
        ['CHIM_k', 'I know.'],
        ['TITAN_g', 'Good. Then so did you.'],
        ['TITAN_g', 'I told you to hide every crack, or the Honmoon would break. It broke anyway. So today, hide nothing.'],
        ['CHIM_k', 'Nothing at all? This is going to be loud.']
      ],
      post: [
        ['TITAN_g', 'I have nothing left to teach you. Go, before I cry in front of the crew.'],
        ['GATE_g', 'Too late. We’re all crying. Even the puppy.']
      ]
    },
    {
      id: 'copy',
      t: 'Second voice',
      place: 'The hall of mirrors',
      foe: 'Yul',
      d: 'combo',
      face: 'SCOUT_n',
      bg: 'n',
      crew: 'k',
      slips: 0,
      rifts: ['CHIM_k', 'MOON_k', 'GREAT_k', 'RAPS'],
      win: ['TRIO_k'],
      free: 'Yul’s own voice',
      pre: [
        ['SCOUT_n', 'I learned your song.'],
        ['CHIM_k', 'Which part?'],
        ['SCOUT_n', 'All three.'],
        ['', 'Three demons step out of the mirrors. They wear your faces, and they are almost in tune.'],
        ['PIKE_k', 'My hair does not look like that.']
      ],
      post: [
        ['SCOUT_n', 'You breathe before the last note. I never copied that. I should have.'],
        ['CHIM_k', 'That’s where we get scared. Then we sing it anyway.'],
        ['SCOUT_n', 'Taeon breathes there too. He’s on the roof, talking to his coat.']
      ]
    },
    {
      id: 'bird',
      old: 6,
      t: 'The paper bird',
      place: 'The rainy rooftop',
      foe: 'Nightglass Leader Taeon',
      d: 'umbral',
      face: 'LANCE_n',
      bg: 'n',
      crew: 'n',
      slips: 0,
      rifts: ['GLASS_n', 'THUN_n', 'FIVE_n', 'RAPS'],
      win: ['GLASS_n'],
      free: 'Dami',
      pre: [
        ['LANCE_n', 'Every shard on this coat is somebody’s voice. The king says I keep them safe.'],
        ['COUR_n', 'That’s my song.'],
        ['LANCE_n', 'That shard was empty. I checked it. I checked it every night.'],
        ['CHIM_k', 'Look in your pocket, Taeon.']
      ],
      post: [
        ['LANCE_n', 'A paper bird. She was with me the whole time.'],
        ['COUR_n', 'You took ages.'],
        ['LANCE_n', 'The king is in the glass palace. Go. Break everything.']
      ]
    },
    {
      id: 'king',
      old: 7,
      t: 'The demon king’s choir',
      place: 'The glass palace',
      foe: 'Demon King Muyeol',
      d: 'umbral',
      face: 'HARV_n',
      bg: 'n',
      crew: 'n',
      slips: 0,
      // the Nightglass deck with a third Nabi: the last boss is a bit stronger than the crew's own deck
      list: 'PIKE_n3 COUR_n3 SCOUT_n3 LANCE_n3 ARCH_n2 CIND_n3 NEED_n3 HOLL_n3 HALL3 WALLS3 SHARD2 STEAL2 STORM1 SMASH2 CONC2 AGAIN1 AGENT1',
      proud: 1, // the first step down costs him no HP and only one shield. With the slips on top you win about 7 of 10 then
      win: ['HARV_n6'],
      packs: 3,
      free: 'A thousand voices',
      pre: [
        ['HARV_n', 'Welcome, little trio. A thousand voices, and every one of them follows my baton.'],
        ['CHIM_k', 'They aren’t following you. They’re waiting for their cue.'],
        ['COUR_k', 'Can I say it? I really want to say it.'],
        ['COUR_k', 'One. Two. Three!']
      ],
      post: [
        ['', 'The baton cracks. A thousand voices fly home across the river.'],
        ['READ_k', 'I know that one. And that one. And that one!'],
        ['HOLL_g', 'Sori. You sound just like your father.'],
        ['', 'The last thread catches. The Honmoon closes over Seoul, gold from edge to edge.'],
        ['CHIM_k', 'One more song, everybody. This time, all of us.']
      ]
    }
  ];
  const AT = {}; // where each stop is
  STOPS.forEach((s, i) => {
    AT[s.id] = i;
    s.part = i < 8 ? 0 : i < 12 ? 1 : 2;
    s.slips = s.lesson ? NUM.slips : s.slips;
    if (s.lesson) return;
    // The rivals' own decks sit beside the six crews, under names that start with s:
    s.list = s.list ? un(s.list) : ENG.listOf(s.d);
    s.rifts = s.rifts || D[s.d].rifts.slice();
    s.d = 's:' + s.id;
    D[s.d] = {
      n: s.foe,
      list: s.list,
      rifts: s.rifts,
      face: s.face,
      crew: s.crew,
      foe: true
    };
  });

  /* ---- the Encore: after the ending all twelve rivals come back once more, free this time, with a deck of their best cards ----
     They stand on the same road. The number of an Encore is that of its stop plus ENC, so every function below takes either of them.
     opens: cards the rival plays before the curtain goes up, by the ordinary rules. act: how the page says so. A tired rival leaves it out.
     more: cards the rival draws on top. steal: a random card of yours goes under your deck. mirror: plays the deck you bring (list is what you can win from it).
     win: the special picture for the first win. king: everybody else has to be beaten first, and the picture is your hero's own (DIVINE_ONE). */
  const ENC = 100,
    DIVINE_ONE = {r: 'DIVS_ka', i: 'DIVH_ka', z: 'DIVB_ka'};
  const ENCORES = {
    live: {
      t: 'Row A, live',
      list: 'PIKE_f3 COUR_f3 SCOUT_f3 BROOD_f3 CAPT_f2 LANCE_f2 CIND_f2 NEED_f3 TORCH3 CRY3 SHOW3 CHANT2 ASH1 SMASH2 AGAIN1 CHECK2 TOWEL2',
      rifts: ['RIDE_f', 'ROAR_f', 'FULL_f', 'SUN_f', 'RAPS', 'AIR'],
      opens: ['TORCH'],
      act: 'Three fan flags are already waving.',
      win: ['ROAR_f5'],
      pre: [
        ['SCOUT_f', 'Hi again! Forty thousand of you, and this time everybody can hear me.'],
        ['COUR_k', 'You moved up. From row Z to row A.'],
        ['SCOUT_f', 'I brought flags. I also brought a plan. The flags are the plan.']
      ],
      post: [
        ['SCOUT_f', 'Clip that! No, wait. Don’t clip that.'],
        ['COUR_k', 'Too late. It has its own dance already.']
      ]
    },
    bath: {
      t: 'A bucket solo',
      list: 'PIKE_g3 COUR_g3 SENT_g3 ARCH_g3 KEEP_g3 GATE_g2 CIND_g3 HOLL_g3 DOOR3 CASES1 VEST1 SMASH3 PASS2 AGAIN1 DRIL_g2 STORM2 AGENT2',
      rifts: ['CREW_g', 'TITAN_g', 'PUPP_g', 'ARIA_g', 'AIR', 'RAPS'],
      opens: ['DOOR'],
      act: 'The backstage door already stands open.',
      win: ['jun5'],
      pre: [
        ['COUR_g', 'The bucket and I have been rehearsing.'],
        ['READ_k', 'The bucket has a solo now. I’m told it is very moving.'],
        ['COUR_g', 'The door’s open, the water’s hot, and no demon is pulling on my towel. Shall we?']
      ],
      post: [
        ['COUR_g', 'Good wash. I feel ten years younger. Twelve, in the knees.'],
        ['READ_k', 'The bucket wants a rematch.']
      ]
    },
    nine: {
      t: 'Extra spicy',
      list: 'PIKE_h3 COUR_h3 BROOD_h3 NEED_h3 LANCE_h2 CIND_h3 HOLL_h2 MEAL3 PEPPER1 DINER3 SAUCE2 HAT2 HOLL_g2 CIND_g1 PASS2 ASH1 AGAIN1 STORM2 AGENT1',
      rifts: ['SKATE_h', 'CHEF_h', 'STACK_h', 'RUSH_h', 'BATH', 'CREW_g'],
      opens: ['MEAL'],
      act: 'The first order is on your table. It costs you 40 HP.',
      win: ['SKATE_h5'],
      pre: [
        ['NEED_h', 'Welcome back. No demons in the kitchen tonight. Only me.'],
        ['COUR_k', 'Good, because I came hungry this time.'],
        ['NEED_h', 'Then I finally get to cook the way I like it. Far too hot.']
      ],
      post: [
        ['COUR_k', 'I can’t feel my face. Ten out of ten.'],
        ['NEED_h', 'I’ll hang your picture on the wall. The crying one.']
      ]
    },
    air: {
      t: 'Best comeback',
      list: 'PIKE_f3 COUR_f3 SCOUT_f3 BROOD_f3 CAPT_f3 LANCE_f2 CIND_f3 NEED_f2 TORCH3 CRY3 SHOW3 CHANT1 ASH1 SMASH2 AGAIN1 HUSH2 BREAK1 AGENT1',
      rifts: ['SUN_f', 'ROAR_f', 'RIDE_f', 'FULL_f', 'RAPS', 'AIR'],
      opens: ['SHOW'],
      act: 'The sold-out show is already running.',
      win: ['SUN_f6'],
      pre: [
        ['SUN_f', 'And the award for best comeback goes to… me! What a surprise. I wrote the card myself.'],
        ['PIKE_k', 'Shouldn’t you play first?'],
        ['SUN_f', 'The house is full and the lights are on. Do try to keep up.']
      ],
      post: [
        ['SUN_f', 'I have the real envelope here. It has your names in it. It always did.'],
        ['NEED_f', 'Ten years, and he is still the best bit on television.']
      ]
    },
    storm: {
      t: 'First class',
      list: 'CIND_n3 NEED_n3 HOLL_n2 COUR_n3 SCOUT_n3 PIKE_n3 LANCE_n3 LANCE_k2 CIND_k2 ASH2 STORM2 WALLS2 HALL2 PASS3 SMASH2 ARCH_n2 AGAIN1',
      rifts: ['THUN_n', 'HARV_n', 'GLASS_n', 'FIVE_n', 'AIR', 'RAPS'],
      opens: ['CIND_n'],
      act: 'A storm is already waiting, face-down.',
      win: ['ryeon5'],
      pre: [
        ['CIND_n', 'Welcome aboard. Tonight you have been upgraded.'],
        ['COUR_k', 'To more peanuts?'],
        ['CIND_n', 'To more thunder. In first class, the storm comes with a hot towel.']
      ],
      post: [
        ['CIND_n', 'We have landed. Please take your bags and my respect with you.'],
        ['PIKE_k', 'I’m taking the bus home.']
      ]
    },
    heel: {
      t: 'Both shoes',
      list: 'PIKE_n3 COUR_n3 SCOUT_n2 LANCE_n3 ARCH_n3 CIND_n3 NEED_n3 HOLL_n2 HALL2 WALLS2 SHARD3 STEAL2 PASS3 SMASH1 CONC1 AGAIN1 STORM1 AGENT1 CIND_f1',
      rifts: ['GLASS_n', 'HARV_n', 'THUN_n', 'FIVE_n', 'AIR', 'RAPS'],
      opens: ['ARCH_n'],
      act: 'He already stands in your way.',
      win: ['nabi5'],
      pre: [
        ['ARCH_n', 'Last time I used one shoe.'],
        ['COUR_k', 'How many did you bring today?'],
        ['ARCH_n', 'Both.'],
        ['PIKE_k', 'Everybody hold on to something.']
      ],
      post: [
        ['ARCH_n', 'The floor is fine. The shoes are not.'],
        ['COUR_k', 'Sign them! I know a very good auction.']
      ]
    },
    word: {
      t: 'The first word',
      list: 'PIKE_n3 COUR_n3 SCOUT_n2 LANCE_n3 ARCH_n2 CIND_n3 NEED_n3 HOLL_n2 BACK_n3 MIC_n3 WALLS2 SHARD3 STEAL3 PASS2 SMASH1 CONC1 AGAIN1',
      rifts: ['RAPS', 'HARV_n', 'GLASS_n', 'FIVE_n', 'THUN_n', 'AIR'],
      steal: 1,
      act: 'He steals one of your cards before you start.',
      win: ['voice5'],
      pre: [
        ['PIKE_n', 'I gave every word back. Then I got bored and wrote some of my own.'],
        ['COUR_k', 'Are they any good?'],
        ['PIKE_n', 'You tell me. Oh, and count your cards.']
      ],
      post: [
        ['PIKE_n', 'I rhymed “night” with “night”. I deserved that.'],
        ['COUR_k', 'We have all done it once, Niko. Now give me my card back.']
      ]
    },
    bed: {
      t: 'Six more minutes',
      list: 'PIKE_b2 COUR_b3 BROOD_b3 GATE_b2 CIND_b3 HOLL_b2 NAP3 PLAY3 CRIB3 HANDS3 BOOST3 CROSS1 SMASH2 ASH1 CONC2 AGAIN1 HUSH1 CIND_f1 AGENT1',
      rifts: ['ZOOM_b', 'WAIL_b', 'DREAM_b', 'PILE_b', 'BATH', 'RAPS'],
      opens: ['CRIB'],
      act: 'She is already up in the treehouse.',
      win: ['ZOOM_b6'],
      pre: [
        ['ZOOM_b', 'I went to bed! For real! And when I woke up I wasn’t tired any more!'],
        ['PIKE_k', 'Yes. That’s how sleep works.'],
        ['ZOOM_b', 'Now I’m in the treehouse, and grown-ups have to knock.']
      ],
      post: [
        ['ZOOM_b', 'Will you come back tomorrow?'],
        ['PIKE_k', 'Kid, I am tomorrow.']
      ]
    },
    teach: {
      t: 'The teacher’s homework',
      list: 'PIKE_g3 COUR_g3 SENT_g3 ARCH_g2 KEEP_g3 GATE_g3 CIND_g3 HOLL_g3 DOOR3 CIND_f3 DRIL_g3 SLAM2 CONC2 PASS3 AGAIN1',
      rifts: ['TITAN_g', 'PUPP_g', 'ARIA_g', 'CREW_g', 'AIR', 'RAPS'],
      opens: ['DOOR', 'PIKE_g'],
      act: 'The backstage door is open, and Jia is already playing.',
      win: ['TITAN_g6'],
      pre: [
        ['TITAN_g', 'You have beaten me twice. I would like to know how.'],
        ['CHIM_k', 'You want me to teach you?'],
        ['TITAN_g', 'I want you to try. I have been practicing since four in the morning.']
      ],
      post: [
        ['TITAN_g', 'I see it now. You enjoy this.'],
        ['CHIM_k', 'So do you. You’re smiling, teacher.'],
        ['TITAN_g', 'Tell no one.']
      ]
    },
    copy: {
      t: 'Your own song',
      mirror: true,
      more: 1,
      list: 'PIKE_k3 COUR_k3 SCOUT_k3 BROOD_k3 LANCE_k2 READ_k3 SORI_k2 CIND_k3 PASS3 STITCH2 ROOF2 RESO3 SMASH1 CIND_f2 AGAIN1 CHECK1 HUSH2 AGENT1',
      rifts: ['CHIM_k', 'MOON_k', 'GREAT_k', 'TRIO_k', 'BATH', 'RAPS'],
      act: 'He plays the same deck as you, and holds one more card.',
      win: ['CHIM_k6'],
      pre: [
        ['SCOUT_n', 'I don’t copy people any more. Except today.'],
        ['CHIM_k', 'What did you copy?'],
        ['SCOUT_n', 'Your deck. Every card. I even copied the scratches.']
      ],
      post: [
        ['SCOUT_n', 'The same cards, the same song, and it still sounds like you. How?'],
        ['CHIM_k', 'Breathe before the last note. Your breath this time, not mine.']
      ]
    },
    bird: {
      t: 'Two paper birds',
      list: 'PIKE_n3 COUR_n3 SCOUT_n2 LANCE_n3 ARCH_n2 CIND_n3 NEED_n3 HOLL_n2 HALL3 WALLS2 SHARD2 STEAL2 PASS3 SMASH1 CONC1 AGAIN1 STORM1 AGENT1 CIND_f1 HOLL_g1',
      rifts: ['GLASS_n', 'HARV_n', 'THUN_n', 'FIVE_n', 'RAPS', 'AIR'],
      opens: ['HOLL_n'],
      act: 'One of his cards is already hidden.',
      win: ['GLASS_n5'],
      pre: [
        ['LANCE_n', 'Dami folded a second bird. It says “good luck”. She told me to give it to you.'],
        ['COUR_n', 'I’m cheering for both sides. It’s louder that way.'],
        ['LANCE_n', 'There are no voices on my coat now. I didn’t know how heavy it was.']
      ],
      post: [
        ['LANCE_n', 'I lost, and nothing broke. That’s new.'],
        ['COUR_n', 'You still took ages.']
      ]
    },
    king: {
      t: 'The very last song',
      king: true,
      list: 'PIKE_n3 COUR_n3 SCOUT_n3 LANCE_n3 ARCH_n2 CIND_n3 NEED_n3 HOLL_n3 HALL3 WALLS3 SHARD2 STEAL2 STORM1 SMASH2 CONC2 AGAIN1 AGENT1',
      rifts: ['HARV_n', 'GLASS_n', 'THUN_n', 'FIVE_n', 'RAPS', 'AIR'],
      opens: ['HALL', 'NEED_n'],
      act: 'His mirrors are up, and one card is already hidden.',
      packs: 3,
      pre: [
        ['HARV_n', 'I have stood behind every choir there is. I have never once had to sing.'],
        ['CHIM_k', 'Then sing. No strings, no baton.'],
        ['HARV_n', 'A thousand years old, little trio, and I am nervous. How do you stand it?'],
        ['COUR_k', 'Badly. Every night. One. Two. Three!']
      ],
      post: [
        ['', 'The demon king takes a bow. It is small and crooked, and it is his own.'],
        ['READ_k', 'He was flat the whole way through. I cried anyway.'],
        ['CHIM_k', 'Look up, everybody. The Honmoon isn’t only gold any more.']
      ]
    }
  };
  const ENCORE = []; // by the number of the stop, empty at the lessons
  STOPS.forEach((s, i) => {
    const e = ENCORES[s.id];
    if (!e) return;
    const {place, foe, face, bg, crew, part} = s;
    ENCORE[i] = Object.assign(e, {id: s.id, encore: true, place, foe, face, bg, crew, part, slips: 0, proud: 1, list: un(e.list), d: 's:e-' + s.id});
    D[e.d] = {n: foe, list: e.list, rifts: e.rifts, face, crew, foe: true};
  });
  const stop = i => (i >= ENC ? ENCORE[i - ENC] : STOPS[i]), // either of them by its number
    lostAt = s => (s.encore ? 'e:' + s.id : s.id), // where its losses in a row are kept
    starAt = (bag, s) => (bag.hero || 'old') + '-' + s.id; // and its Encore star: every hero earns her own
  const OLD = []; // chapter of the old story -> stop
  for (const s of STOPS) if (s.old) OLD[s.old] = s.id;
  const CHAPTERS = OLD.length - 1;

  /* ---- cards: how many you have, how many you can use ---- */
  const isR = i => C[i].c === 'CE',
    DIVINE_ = ['DIVS_k', 'DIVH_k', 'DIVB_k'],
    KEY = Object.fromEntries(Object.keys(CREWS).map(k => [k, Object.keys(ENG.TAG).find(d => ENG.TAG[d] === k)])), // crew -> its deck
    crewed = (i, k) => C[i].t.includes(CREWS[k]),
    ALL = Object.keys(C).filter(i => C[i].c !== 'TK' && !waits(i)), // a card without a picture isn't in any pack yet
    POOL = ALL.filter(i => !DIVINE_.includes(i)), // what ordinary pack slots give
    WILD = POOL.filter(i => !Object.keys(CREWS).some(k => crewed(i, k))), // fits every deck
    PICS = {}; // special picture -> its card
  for (const [id, R, key] of FULL) PICS[key] = {id, R};
  for (const t of [CREWS, HEROES, AT, PICS]) Object.setPrototypeOf(t, null); // a save is looked up in these, and "constructor" is nobody's hero
  // Looks like a card or a special picture, but this game doesn't know it: it came out later, and an older page is still open. It is kept, never thrown away
  const fromNewer = i => typeof i === 'string' && !C[i] && !PICS[i] && /^([A-Z]{1,12}(_[a-z][a-z\d]?)?|[a-z]{2,12}\d)$/.test(i);
  const real = key => !!PICS[key] || (!!C[key] && C[key].c !== 'TK'),
    cardOf = key => PICS[key]?.id || key,
    rarity = key => PICS[key]?.R || RAR[key] || 1,
    need = i => (isR(i) ? 1 : NUM.copies),
    // a special picture is a copy of its card too
    copies = (bag, i) => FULL.reduce((n, [id, , key]) => n + (id === i ? bag.own[key] || 0 : 0), bag.own[i] || 0),
    // With a hero, the story only counts what you started with, won, picked or pulled since. Everything else stays in your collection
    stock = (bag, i) => (bag.hero ? bag.mine[i] || 0 : copies(bag, i)),
    usable = (bag, i) => Math.min(need(i), stock(bag, i)),
    lacksCopy = (bag, i) => stock(bag, i) < need(i);
  // The specials of a crew: pictures with a frame of their own, and the divine cards
  const SPECIAL = {};
  for (const k in CREWS)
    SPECIAL[k] = [...DIVINE_.filter(i => crewed(i, k)), ...FULL.filter(([id]) => crewed(id, k)).map(f => f[2])].map(key => ({key, R: rarity(key)}));

  /* ---- what is saved ---- */
  // n counts changes, pk unopened packs, echo the tickets (the name is from the time they were called echoes, so older saves just work),
  // tale the chapters of the old story (still written, an older copy of the game reads it), road wins at each stop, lost losses in a row,
  // far the furthest stop that was open when an old save came over, start 1 once the starter deck is in, deck and fav the story deck and
  // the crew it is built toward, hero whose story it is (empty in a story from before the heroes), mine the cards of this story,
  // paid the lessons that have paid already (they pay once, also after starting over),
  // spare the extra cards nobody has sold yet, stall the three cards of the night ({day, cards, sold}), dry packs in a row that brought nothing for your deck,
  // house the rivals for whom the night store has already given a pack away, met the rivals you ever beat and done the heroes who finished
  // the story (both stay after starting over), run how often the story was started over: the higher one wins when two saves meet, or starting
  // over would undo itself. due three cards that wait for a choice, ask the card you chose while "Put it in your deck?" is open.
  // enc the wins against each Encore, for every hero (r-live): they stay after starting over, too.
  // For sets, at, got, news, fave and wish see fresh()
  const noSets = () => [0, 1, 2].map(() => ({n: '', deck: null, hand: 0}));
  const fresh = () => ({
    n: 0,
    pk: 0,
    half: 0,
    opened: 0,
    s5: 0,
    s6: 0,
    echo: 0,
    tale: 0,
    crew: 'combo',
    own: {},
    foil: {},
    use: {},
    road: {},
    lost: {},
    far: '',
    start: 0,
    deck: null,
    fav: '',
    hero: '',
    mine: {},
    run: 0,
    paid: {},
    due: null,
    ask: '',
    spare: {},
    stall: null,
    dry: 0,
    house: {},
    met: {},
    done: {},
    enc: {},
    // the deck screen and the collection. sets: the three set lists, at: the one on the road. Its cards are in deck, the others keep theirs in here.
    // hand 1: changed by hand. got: when each card last came (higher is newer), news: not looked at yet, fave and wish: marked by the player
    sets: noSets(),
    at: 0,
    got: {},
    news: {},
    fave: {},
    wish: {}
  });
  const whole = x => (Number.isFinite(+x) && !Array.isArray(x) ? Math.max(0, Math.floor(+x)) : 0),
    box = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}),
    counts = x => {
      const o = {};
      for (const k in box(x)) if (whole(x[k])) o[k] = whole(x[k]);
      return o;
    },
    ids = x => (Array.isArray(x) ? x.filter(i => typeof i === 'string' && C[i] && C[i].c !== 'TK') : []);
  // Any save, however old or broken, becomes one the story can use. Doing it twice changes nothing.
  function mend(b) {
    const o = {...fresh(), ...box(b)};
    for (const k of ['n', 'pk', 'half', 'opened', 's5', 's6', 'echo', 'tale', 'start', 'run', 'dry']) o[k] = whole(o[k]);
    for (const k of ['own', 'foil', 'road', 'lost', 'mine', 'paid', 'spare', 'house', 'met', 'done', 'enc']) o[k] = counts(o[k]);
    o.use = {...box(o.use)};
    if (typeof o.crew !== 'string') o.crew = 'combo';
    if (!CREWS[o.fav]) o.fav = '';
    if (!HEROES[o.hero]) o.hero = '';
    if (!(o.far in AT)) o.far = '';
    // chapters finished in the old story, here or on a device that still runs it. The chapter after them was open too, and stays open
    const done = Math.min(o.tale, CHAPTERS);
    let came = false;
    for (let k = 1; k <= done; k++)
      if (!o.road[OLD[k]]) {
        o.road[OLD[k]] = 1;
        came = true;
      }
    // whoever played the old story goes on with the crew they had
    if (came && !o.fav) o.fav = Object.keys(KEY).find(k => KEY[k] === o.crew) || 'k';
    if (came) o.far = further(o.far, OLD[Math.min(done + 1, CHAPTERS)]);
    if (o.hero) {
      deal(o);
      o.fav = o.hero;
    }
    // the old starter deck, once, for a story from before the heroes: at least these copies
    else if (!o.start && !choosing(o)) {
      for (const i of [...new Set([...START.list, ...START.rifts])]) o.own[i] = Math.max(o.own[i] || 0, count([...START.list, ...START.rifts], i));
      o.start = 1;
    }
    for (const s of STOPS) if (s.lesson && o.road[s.id]) o.paid[s.id] = 1;
    const d = box(o.deck);
    // a list the player emptied by hand stays empty, or cards nobody picked would come back into it
    const byHand = Array.isArray(o.sets) && box(o.sets[o.at]).hand;
    o.deck = Array.isArray(d.list) && (d.list.length || byHand) ? legal(o, {list: d.list, rifts: d.rifts, wait: d.wait}) : null;
    const u = box(o.due),
      l = [...new Set(ids([u.cards, u.wait].flat()))].slice(0, 3);
    o.due = l.length && u.stop in AT ? {stop: u.stop, cards: l} : null;
    // of the three cards, those only a newer game knows wait behind them
    const w = [...new Set([u.cards, u.wait].flat().filter(fromNewer))].slice(0, 3 - l.length);
    if (o.due && w.length) o.due.wait = w;
    if (!ids([o.ask]).length || !usable(o, o.ask)) o.ask = '';
    for (const k in o.spare) {
      // only extras that are still there can be sold, never the last one
      o.spare[k] = real(k) ? Math.min(o.spare[k], (o.own[k] || 0) - 1) : 0;
      if (o.spare[k] < 1) delete o.spare[k];
    }
    const st = box(o.stall);
    o.stall = typeof st.day === 'string' ? {day: st.day, cards: [...new Set(ids(st.cards))].slice(0, 3), sold: [...new Set(ids(st.sold))]} : null;
    // saves from before this was remembered: what this road shows has happened
    for (const s of STOPS) if (!s.lesson && o.road[s.id]) o.met[s.id] = Math.max(1, o.met[s.id] || 0);
    if (ended(o)) o.done[o.hero || 'old'] = Math.max(1, o.done[o.hero || 'old'] || 0);
    mendSets(o, b);
    return o;
  }
  // The set lists and the marks. A save from before them has one deck, and it counts as changed by hand if it isn't one the game would build
  function mendSets(o, b) {
    const old = !Array.isArray(box(b).sets);
    o.at = o.at === 1 || o.at === 2 ? o.at : 0;
    o.sets = noSets().map((s, i) => {
      const x = old ? {} : box(o.sets[i]),
        d = box(x.deck);
      return {
        n: typeof x.n === 'string' ? x.n.slice(0, 22) : '',
        deck: i !== o.at && Array.isArray(d.list) ? legal(o, d) : null,
        hand: x.hand ? 1 : 0
      };
    });
    if (old && o.deck) {
      const same = d => [...o.deck.list, ...o.deck.rifts].sort().join() === [...d.list, ...d.rifts].sort().join();
      o.sets[0].hand = [HEROES[o.hero] || START, ...(o.fav ? [better(o, o.fav)] : [])].some(same) ? 0 : 1;
    }
    for (const k of ['got', 'news', 'fave', 'wish']) o[k] = counts(o[k]);
  }
  // Nobody has chosen a hero yet, and there is no older story to carry on with
  const choosing = bag => !bag.hero && !bag.fav && !bag.deck && !STOPS.some(s => !s.lesson && bag.road[s.id]) && Object.keys(HEROES).length > 0,
    // at least the copies of the hero's deck
    deal = bag => {
      const h = HEROES[bag.hero],
        l = [...h.list, ...h.rifts];
      for (const i of new Set(l)) bag.mine[i] = Math.max(bag.mine[i] || 0, count(l, i));
      for (const i in bag.mine) if (C[i]) bag.own[i] = Math.max(bag.own[i] || 0, Math.min(bag.mine[i], count(l, i)));
    };
  // A new story with this hero. Your collection, tickets and packs stay. Whoever only played lessons so far keeps those.
  function begin(bag, h) {
    if (!HEROES[h]) return false;
    if (!choosing(bag)) {
      bag.road = {};
      bag.run++;
    }
    Object.assign(bag, {hero: h, fav: h, mine: {}, lost: {}, far: '', tale: 0, due: null, ask: '', stall: null, dry: 0, sets: noSets(), at: 0});
    deal(bag);
    bag.deck = {list: HEROES[h].list.slice(), rifts: HEROES[h].rifts.slice()};
    return true;
  }
  const count = (l, i) => l.filter(x => x === i).length,
    further = (a, b) => ((AT[b] ?? -1) > (AT[a] ?? -1) ? b : a);
  // Two devices with the same account: the newer copy wins, but no card and no finished stop is ever lost.
  function join(a, b) {
    a = mend(a);
    b = mend(b);
    const hi = a.n >= b.n ? a : b,
      lo = hi === a ? b : a,
      most = (x, y) => {
        const o = {...x};
        for (const k in y) o[k] = Math.max(o[k] || 0, y[k]);
        return o;
      };
    const both = {own: most(hi.own, lo.own), foil: most(hi.foil, lo.foil), paid: most(hi.paid, lo.paid)};
    for (const k of ['house', 'met', 'done', 'enc', 'got']) both[k] = most(hi[k], lo[k]);
    if (a.run !== b.run) {
      // two different stories: the one begun later goes on, as it is
      const s = a.run > b.run ? a : b,
        o = {...hi, ...both};
      for (const k of ['road', 'lost', 'far', 'tale', 'deck', 'fav', 'hero', 'mine', 'run', 'due', 'ask', 'stall', 'dry', 'sets', 'at']) o[k] = s[k];
      return mend(o);
    }
    // whose deck goes on. A hero chosen on a new device doesn't push aside an older story that is further along
    const hers = hi.hero ? hi : lo.hero && choosing(hi) ? lo : null,
      old = lo.hero ? {} : lo,
      decks = hers || (hi.deck || !old.deck ? hi : lo); // the set lists come from the same device as the deck
    return mend({
      ...hi,
      ...both,
      sets: decks.sets,
      at: decks.at,
      hero: hers?.hero || '',
      mine: hi.hero === lo.hero ? most(hi.mine, lo.mine) : hers?.mine || {},
      road: most(hi.road, lo.road),
      tale: Math.max(hi.tale, lo.tale),
      far: further(hi.far, lo.far),
      deck: hers ? hers.deck : hi.deck || old.deck || null,
      fav: hers ? hers.fav : hi.fav || old.fav || '',
      // three cards still waiting on the older one, but only from a win the newer one never saw. Otherwise they have been picked already
      due: hi.due || (lo.due && (lo.road[lo.due.stop] || 0) > (hi.road[lo.due.stop] || 0) ? lo.due : null)
    });
  }
  // A match saved halfway (version 9): its chapter number becomes the number of a stop. Version 10 is this story.
  function carryTale(s) {
    if (s?.v !== 9) return s;
    const i = s.tale == null ? null : AT[OLD[s.tale + 1]];
    return {...s, v: 10, tale: i ?? null};
  }

  /* ---- the road ---- */
  const beaten = (bag, i) => (i >= ENC ? !!stop(i) && (bag.enc[starAt(bag, stop(i))] || 0) > 0 : (bag.road[STOPS[i]?.id] || 0) > 0),
    furthest = bag => STOPS.reduce((m, s, i) => (bag.road[s.id] ? i : m), -1), // the last stop you have beaten, -1 for none
    next = bag => Math.min(furthest(bag) + 1, STOPS.length - 1), // where the golden line goes on
    // an Encore opens with the ending, the king's once the other eleven have their star
    open = (bag, i) =>
      i >= ENC
        ? !!stop(i) && ended(bag) && (!stop(i).king || beaten(bag, i) || stars(bag) >= ENCORE.filter(Boolean).length - 1)
        : i >= 0 && i < STOPS.length && i <= Math.max(furthest(bag) + 1, AT[bag.far] ?? -1),
    stars = bag => ENCORE.filter(s => s && bag.enc[starAt(bag, s)]).length, // Encore stars of this hero
    nextEncore = bag =>
      ENC +
      Math.max(
        4,
        ENCORE.findIndex(s => s && !bag.enc[starAt(bag, s)])
      ), // the first one without a star
    isNew = (bag, i) => !beaten(bag, i) && open(bag, i) && i !== next(bag), // came into the story after you had passed it
    ended = bag => beaten(bag, STOPS.length - 1),
    tired = (bag, i) => (bag.lost[lostAt(stop(i))] || 0) >= NUM.help, // two losses in a row: "They're getting tired"
    slips = (bag, i) => {
      // every two losses in a row are one step down, starting from the first step that helps
      const l = NUM.easier.filter(n => n > stop(i).slips),
        k = Math.floor((bag.lost[lostAt(stop(i))] || 0) / NUM.help);
      return k ? l[Math.min(k, l.length) - 1] : stop(i).slips;
    },
    // A tired rival starts with less HP and without shields: {hp, nb}. null if it isn't tired. wear() does it to that side of a new match
    worn = (bag, i) => {
      const s = stop(i),
        k = Math.floor((bag.lost[lostAt(s)] || 0) / NUM.help) - (s.proud || 0);
      if (s.lesson || k < 0 || (!k && !s.proud)) return null;
      return k ? {hp: NUM.worn[Math.min(k, NUM.worn.length) - 1], nb: 0} : {nb: 1};
    },
    wear = (bag, i, q) => {
      Object.assign(q, worn(bag, i));
    },
    pays = i => (stop(i).encore ? NUM.encore.win : stop(i).lesson ? 0 : NUM.win[stop(i).part]); // tickets for every win here after the first
  // The opening act of an Encore, on a match that is about to begin. g is the match, the rival sits at p[1]. Gives back the match to go on with
  function opening(bag, i, g, rnd = Math.random) {
    const s = stop(i);
    if (!s?.encore) return g;
    const q = g.p[1];
    if (s.mirror) {
      const d = deckOf(bag),
        l = d.list.slice();
      for (let k = l.length - 1; k > 0; k--) {
        const j = Math.floor(rnd() * (k + 1));
        [l[k], l[j]] = [l[j], l[k]];
      }
      Object.assign(q, {hand: l.splice(0, q.hand.length), deck: l, rifts: d.rifts.slice()});
    }
    if (worn(bag, i)) return g; // too tired for it
    for (let n = s.more || 0; n > 0; n--) q.hand.push(q.deck.pop());
    for (let n = s.steal || 0; n > 0; n--) g.p[0].deck.unshift(g.p[0].hand.splice(Math.floor(rnd() * g.p[0].hand.length), 1)[0]);
    const first = g.cur;
    for (const id of s.opens || []) {
      const z = g.p[1],
        at = z.deck.indexOf(id);
      if (at < 0)
        z.hand.splice(z.hand.indexOf(id), 1, z.deck.pop()); // it was in the first hand: another card takes its place
      else z.deck.splice(at, 1);
      z.hand.push(id);
      g.cur = 1;
      g = ENG.run(g, m => ENG.apply(m, {k: C[id].c === 'RI' ? 'rite' : C[id].c === 'UM' ? 'set' : 'summon', id}));
      g.cur = first;
    }
    Object.assign(g.p[1], {ns: 0, set: 0, used: {}});
    return g;
  }

  // One more card. extra: this story has enough of it already. worth: your collection has enough too, so the night store buys this
  // copy for that many tickets. (In a second story a card can be new for the deck and still be a fourth copy in the collection.)
  function give(bag, key, foil) {
    const id = cardOf(key),
      had = bag.own[key] || 0,
      extra = PICS[key] ? had > 0 : !lacksCopy(bag, id),
      R = rarity(key),
      over = PICS[key] ? had > 0 : copies(bag, id) >= need(id),
      worth = over && had ? NUM.extra[R] : 0,
      newFoil = !!foil && !bag.foil[key];
    bag.own[key] = had + 1;
    if (bag.hero) bag.mine[id] = (bag.mine[id] || 0) + 1;
    if (foil) bag.foil[key] = 1;
    if (worth) bag.spare[key] = (bag.spare[key] || 0) + 1;
    bag.got[key] = 1 + Math.max(0, ...Object.values(bag.got));
    if (!had) bag.news[key] = 1;
    if (!wanted(bag, key)) delete bag.wish[key];
    return {key, id, R, foil: !!foil, isNew: !had, newFoil, extra, worth};
  }
  // What the first win at a stop brings, to show it before the match
  // A lesson pays only once, also after starting over.
  const prize = (i, bag) => {
    const s = stop(i);
    if (s.encore) {
      // a special picture you have already would only be an extra: the tickets are enough then
      const l = s.king ? [DIVINE_ONE[bag?.hero] || DIVINE_ONE.r] : s.win;
      return {tickets: NUM.encore.first, packs: s.packs || 0, cards: l.filter(k => !bag?.own[k])};
    }
    if (s.lesson && bag?.paid[s.id]) return {tickets: 0, packs: 0, cards: []};
    return {tickets: s.lesson ? NUM.lesson : NUM.first[s.part], packs: s.packs || (s.id === 'ask' ? 1 : 0), cards: s.win || []};
  };
  // You beat stop i. The tickets, packs and cards go into the bag; pick holds the cards to choose one from.
  // how: what the match looked like, {nb: your shields at the end}. why: what the tickets are for, line by line.
  function win(bag, i, rnd = Math.random, how = {}) {
    const s = stop(i),
      first = !beaten(bag, i),
      p = prize(i, bag),
      o = {
        first,
        end: first && i === STOPS.length - 1,
        last: first && !!s.king,
        tickets: first ? p.tickets : pays(i),
        packs: 0,
        cards: [],
        pick: [],
        why: []
      },
      extra = s.lesson ? '' : bag.lost[lostAt(s)] ? 'You came back' : how.nb > 1 ? 'No shield broken' : '';
    if (o.tickets)
      o.why.push([s.lesson ? 'Lesson' : first ? (s.encore ? 'First Encore win' : 'First win') : s.encore ? 'Encore' : 'Rematch', o.tickets]);
    if (extra) {
      o.why.push([extra, NUM.bonus]);
      o.tickets += NUM.bonus;
    }
    bag.road[s.id] = (bag.road[s.id] || 0) + 1; // an Encore is one more win against the same rival
    if (s.encore) bag.enc[starAt(bag, s)] = (bag.enc[starAt(bag, s)] || 0) + 1;
    delete bag.lost[lostAt(s)];
    if (s.old) bag.tale = Math.max(bag.tale, s.old);
    if (s.lesson) bag.paid[s.id] = 1;
    else bag.met[s.id] = (bag.met[s.id] || 0) + 1;
    if (o.end) {
      bag.done[bag.hero || 'old'] = (bag.done[bag.hero || 'old'] || 0) + 1;
      if (bag.hero) bag.foil[(o.foil = HEROES[bag.hero].top[0])] = 1;
    }
    if (first) {
      bag.pk += o.packs = p.packs;
      for (const k of p.cards) o.cards.push(give(bag, k));
    }
    if (!s.lesson) {
      const l = [...new Set([...s.list, ...s.rifts])].filter(c => lacksCopy(bag, c));
      while (o.pick.length < 3 && l.length) o.pick.push(l.splice(Math.floor(rnd() * l.length), 1)[0]);
      if (o.pick.length) bag.due = {stop: s.id, cards: o.pick.slice()};
      else {
        o.tickets += NUM.nopick;
        o.why.push(['No card left to pick', NUM.nopick]);
      }
    }
    bag.echo += o.tickets;
    return o;
  }
  // The card you chose from the three. They wait in the bag until you do.
  function choose(bag, id) {
    if (!bag.due?.cards.includes(id)) return null;
    bag.due = null;
    return give(bag, id);
  }
  const counted = (turn, gave) => !gave || turn >= NUM.quit; // giving up right away is no match at all
  function lose(bag, i, turn = 99, gave = false) {
    if (!counted(turn, gave) || stop(i).lesson) return {tickets: 0};
    const id = lostAt(stop(i));
    bag.lost[id] = (bag.lost[id] || 0) + 1;
    bag.echo += NUM.loss;
    return {tickets: NUM.loss, tired: tired(bag, i) && bag.lost[id] === NUM.help};
  }
  // "I know how to play": all four lessons count as done and pay what they would have paid.
  function skipLessons(bag) {
    const o = {tickets: 0, packs: 0};
    STOPS.forEach((s, i) => {
      if (!s.lesson || beaten(bag, i)) return;
      const w = win(bag, i);
      o.tickets += w.tickets;
      o.packs += w.packs;
    });
    return o;
  }
  // A match outside the story.
  function freePlay(bag, won, level, turn = 99, gave = false, own = false) {
    const t = won ? (own ? NUM.free.own : NUM.free[level] || NUM.free.easy) : counted(turn, gave) ? NUM.free.loss : 0;
    bag.echo += t;
    return {tickets: t};
  }

  /* ---- packs: five cards of one crew ---- */
  const left = (bag, k) => POOL.filter(i => crewed(i, k) && lacksCopy(bag, i)),
    any = (l, rnd) => l[Math.floor(rnd() * l.length)],
    rather = (l, rnd) => {
      // common cards come more often
      const w = l.map(i => 4 - Math.min(3, rarity(i)));
      let x = rnd() * w.reduce((a, b) => a + b, 0),
        j = 0;
      while (j < l.length - 1 && (x -= w[j]) >= 0) j++;
      return l[j];
    };
  // Whose packs you can open, and whose just opened because you beat stop i
  const packs = (bag, k) => !!CREWS[k] && (!bag.hero || k === bag.hero || !!bag.road[OPENS[k]]),
    unlocks = (bag, i) => (bag.hero && i < ENC ? Object.keys(CREWS).filter(k => k !== bag.hero && OPENS[k] === STOPS[i].id) : []);
  function buyPack(bag) {
    if (bag.echo < NUM.pack) return false;
    bag.echo -= NUM.pack;
    bag.pk++;
    return true;
  }
  // What a pack of crew k can bring you right now. openPack() takes every card from here, and the store shows exactly this.
  // crew and wild (fits every deck): the cards you can still use a copy of, with how many copies that is. special: the pictures you
  // don't have. extra: once fewer than five copies are left, a pack fills up with cards of the crew you have enough of.
  // good: the ones that would make your deck better.
  function inPack(bag, k, use = choosing(bag) ? [] : useful(bag)) {
    const l = POOL.filter(i => lacksCopy(bag, i)),
      crew = l.filter(i => crewed(i, k)),
      wild = l.filter(i => WILD.includes(i)),
      n = l => l.reduce((a, i) => a + need(i) - stock(bag, i), 0),
      o = {crew, wild, crewLeft: n(crew), wildLeft: n(wild), good: use.filter(i => crew.includes(i) || wild.includes(i))};
    o.special = SPECIAL[k].map(v => v.key).filter(key => wanted(bag, key));
    o.extra = o.crewLeft + o.wildLeft < 5 ? POOL.filter(i => crewed(i, k)) : [];
    return o;
  }
  // Two cards of the crew, a third as a foil, one that fits every deck, and a big one.
  // Never a card you have enough of while the crew, or the cards for every deck, still have one for you.
  function openPack(bag, k, rnd = Math.random) {
    if (bag.pk < 1 || !packs(bag, k)) return null;
    const {good} = inPack(bag, k); // what this pack could do for your deck
    bag.pk--;
    bag.opened++;
    if (!choosing(bag)) bag.fav ||= k; // an older story that never picked a crew
    const out = [],
      mine = i => crewed(i, k),
      sure = bag.dry >= NUM.dryDeck && good.length ? any(good, rnd) : '',
      miss = f => {
        // a card this pack doesn't have yet, if there is one
        const l = POOL.filter(i => lacksCopy(bag, i) && f(i)),
          m = l.filter(i => !out.some(x => x.id === i));
        return m.length ? m : l;
      };
    for (let s = 0; s < 5; s++) {
      if (s === 4) {
        const x = special(bag, k, rnd);
        if (x) {
          out.push(give(bag, x));
          continue;
        }
      }
      if (s === 3 && sure && !out.some(x => good.includes(x.id))) {
        out.push(give(bag, sure));
        continue;
      }
      let l =
        s < 3
          ? miss(i => mine(i) && !isR(i))
          : s === 3
            ? miss(i => WILD.includes(i) && !isR(i))
            : rnd() < NUM.big
              ? miss(i => isR(i) && (mine(i) || WILD.includes(i)))
              : miss(i => mine(i) && !isR(i) && rarity(i) > 1);
      if (!l.length) l = miss(mine);
      if (!l.length) l = miss(i => WILD.includes(i));
      if (!l.length) {
        // nothing left to find: an extra, as a foil you don't have if there is one
        l = POOL.filter(i => mine(i) && (s < 4 ? !isR(i) : rarity(i) > 1));
        const f = l.filter(i => !bag.foil[i]);
        if (s === 2 && f.length) l = f;
      }
      out.push(give(bag, rather(l, rnd), s === 2));
    }
    const top = out[4].R;
    bag.s5 = top >= 5 ? 0 : bag.s5 + 1;
    bag.s6 = top === 6 ? 0 : bag.s6 + 1;
    bag.dry = out.some(x => good.includes(x.id)) ? 0 : bag.dry + 1; // a pack that couldn't have one counts too, so the promise never moves away
    return out;
  }
  function special(bag, k, rnd) {
    const l = SPECIAL[k].filter(v => wanted(bag, v.key)),
      six = l.filter(v => v.R === 6),
      five = l.filter(v => v.R === 5),
      x = rnd();
    if (six.length && (x < NUM.six || bag.s6 >= NUM.dry6 - 1)) return any(six, rnd).key;
    if (x < NUM.six + NUM.five || bag.s5 >= NUM.dry5 - 1) return (any(five, rnd) || any(six, rnd))?.key;
    return null;
  }
  // One exact card. Only while you can still use it.
  const cost = key => NUM.card[rarity(key)],
    // a picture once for the whole collection, a card as long as this story can use one more. A divine card also if only its picture is there
    wanted = (bag, key) => real(key) && (PICS[key] ? !bag.own[key] : lacksCopy(bag, key) || (DIVINE_.includes(key) && !bag.own[key]));
  // A single card only comes from a crew whose packs are open
  const onSale = (bag, key) => {
    const l = Object.keys(CREWS).filter(k => crewed(cardOf(key), k));
    return !l.length || l.some(k => packs(bag, k));
  };
  function buyCard(bag, key) {
    if (!wanted(bag, key) || !onSale(bag, key) || bag.echo < cost(key)) return null;
    bag.echo -= cost(key);
    return give(bag, key);
  }

  /* ---- the night store: packs, three cards of the night, and somebody who buys your extras. The screen is nightstore.js ---- */
  // Would this card make your deck better if you had one more of it? The same answer as "Put it in your deck?"
  // Measured against the deck the next match is played with: a list with fewer than 40 cards is filled up first, or every card would seem to help.
  // And no card of which you still have a copy lying around
  const helps = (bag, i, deck = deckOf(bag)) =>
    lacksCopy(bag, i) &&
    count(isR(i) ? deck.rifts : deck.list, i) >= usable(bag, i) &&
    !!swapIn({...bag, deck, own: {...bag.own, [i]: (bag.own[i] || 0) + 1}, mine: {...bag.mine, [i]: (bag.mine[i] || 0) + 1}}, i);
  // Every card that would, and in how many packs at the latest the next one comes (1: the very next pack has one).
  // Only for a pack that holds one: inPack().good
  const useful = bag => {
      const deck = deckOf(bag);
      return POOL.filter(i => helps(bag, i, deck));
    },
    promised = bag => Math.max(1, NUM.dryDeck - bag.dry + 1),
    // What a rival still has for you: every card of that deck you could use one more copy of
    theirs = (bag, i) => [...new Set([...stop(i).rifts, ...stop(i).list])].filter(c => lacksCopy(bag, c));
  // A night ends with every story win
  const night = bag => STOPS.reduce((n, s) => n + (s.lesson ? 0 : bag.road[s.id] || 0), 0) + 1,
    today = bag => bag.run + '-' + bag.hero + '-' + night(bag);
  // The three cards of the night: one for your deck, one from a crew whose packs are open, one that fits every deck.
  // They come from the number of the night, so looking again or closing the page never brings other ones.
  function tonight(bag) {
    if (bag.stall?.day === today(bag)) return bag.stall;
    let x = 7;
    for (const c of today(bag)) x = (x * 31 + c.charCodeAt(0)) % 2147483647;
    const rnd = () => ((x = (x * 48271) % 2147483647), x / 2147483647),
      cards = [],
      deck = deckOf(bag),
      l = POOL.filter(i => lacksCopy(bag, i) && onSale(bag, i));
    for (let k = 0; k < 9; k++) rnd();
    for (const f of [i => helps(bag, i, deck), i => !WILD.includes(i), i => WILD.includes(i)]) {
      const free = l.filter(i => !cards.includes(i)),
        m = free.filter(f);
      if (free.length) cards.push(rather(m.length ? m : free, rnd));
    }
    return (bag.stall = {day: today(bag), cards, sold: []});
  }
  const priceTonight = i => Math.max(1, Math.round(cost(i) * NUM.tonight));
  function buyTonight(bag, i) {
    const s = tonight(bag);
    if (!s.cards.includes(i) || s.sold.includes(i) || !lacksCopy(bag, i) || bag.echo < priceTonight(i)) return null;
    s.sold.push(i);
    bag.echo -= priceTonight(i);
    return give(bag, i);
  }
  // The extras: new copies past the third in your collection (or past the first of a Rift card). {n, tickets, cards: [[key, how many, tickets for one]]}
  const extras = bag => {
    const cards = Object.keys(bag.spare)
      .filter(real)
      .map(k => [k, bag.spare[k], NUM.extra[rarity(k)]]);
    return {cards, n: cards.reduce((a, c) => a + c[1], 0), tickets: cards.reduce((a, c) => a + c[1] * c[2], 0)};
  };
  function sellExtras(bag) {
    const o = extras(bag);
    for (const [k, n] of o.cards) {
      const id = cardOf(k);
      bag.own[k] = Math.max(1, bag.own[k] - n);
      if (bag.hero && bag.mine[id]) bag.mine[id] = Math.max(Math.min(need(id), bag.mine[id]), bag.mine[id] - n);
    }
    bag.spare = {};
    bag.echo += o.tickets;
    return o;
  }
  // Nobody gets stuck: lost twice to the next rival, no pack and no money for one. Then there is a pack on the house, once for every rival
  const houseKey = bag => (bag.hero || 'old') + '-' + STOPS[next(bag)].id,
    onHouse = bag => !choosing(bag) && !bag.pk && bag.echo < NUM.pack && !bag.house[houseKey(bag)] && !ended(bag) && tired(bag, next(bag));
  function takeHouse(bag) {
    if (!onHouse(bag)) return false;
    bag.house[houseKey(bag)] = 1;
    bag.pk++;
    return true;
  }
  // Which stop opens the next packs, and whose. null once everything is open
  const nextPacks = bag => {
    const l = Object.keys(CREWS).filter(k => !packs(bag, k)),
      at = Math.min(...l.map(k => AT[OPENS[k]]));
    return l.length ? {stop: at, crews: l.filter(k => AT[OPENS[k]] === at)} : null;
  };
  // Who is next once the story is finished: the first hero without a golden star, or '' when all of them have one
  const nextHero = bag => {
      const l = Object.keys(HEROES),
        at = l.indexOf(bag.hero) + 1;
      return [...l.slice(at), ...l.slice(0, at)].find(h => !bag.done[h]) || '';
    },
    learned = bag => STOPS.every(s => !s.lesson || bag.paid[s.id]); // has seen all the lessons once, in this story or an earlier one

  /* ---- the story deck: only copies you own ---- */
  // Takes out what you don't own, a fourth copy, and anything past six Rift cards. Cards only a newer game knows wait in the deck until it is opened there.
  function legal(bag, d) {
    const n = {},
      ok = i => (n[i] = (n[i] || 0) + 1) <= usable(bag, i),
      put = [d?.wait || []].flat(),
      o = {
        list: ids([d?.list || [], put].flat()).filter(i => !isR(i) && ok(i)),
        rifts: ids([d?.rifts || [], put].flat())
          .filter(i => isR(i) && ok(i))
          .slice(0, NUM.rifts)
      },
      wait = [d?.list || [], d?.rifts || [], put].flat().filter(fromNewer).slice(0, 400);
    if (wait.length) o.wait = wait;
    return o;
  }
  // How many more copies of a card can go into this deck
  const room = (bag, d, i) => Math.max(0, isR(i) && d.rifts.length >= NUM.rifts ? 0 : usable(bag, i) - count(isR(i) ? d.rifts : d.list, i));
  // How much a card does on its own, for filling gaps. From 0 to 9, 2 if it isn't here.
  const WORTH = {};
  for (const [n, l] of Object.entries({
    9: 'HOLL_g CIND_f',
    7: 'PIKE_k PIKE_f PIKE_n COUR_f TORCH CONC AGAIN LANCE_n LANCE_f CAPT_f GATE_g LANCE_k',
    6: 'HOLL_n PIKE_g SCOUT_f BROOD_f PASS ASH CROSS COUR_n SCOUT_n COUR_g CIND_k COUR_k SCOUT_k BROOD_k',
    5: 'SMASH CHECK SENT_g NEED_f CIND_b CIND_g ARCH_n MEAL LANCE_h NEED_n CIND_n HOLL_h',
    4: 'SORI_k READ_k KEEP_g ARCH_g TOWEL PIN SHARD BROOD_h PIKE_h',
    3: 'VEST BOOST'
  }))
    for (const i of l.split(' ')) WORTH[i] = +n;
  const worth = (i, k) => (WORTH[i] ?? 2) + (k && crewed(i, k) ? 3 : 0) + (HEROES[k] && C[i].t.includes(HEROES[k].w) ? 1 : 0);
  // Could this deck ever pay for that Rift card? The signs are the ones in engine.js: ~ a character, ^ a Rift card of one, @ a crew.
  const TOKENS = /^(COUR|BROOD|NEED)_f$|^BROOD_h$|^MEAL$|^TORCH$|^SHOW$|^TOWEL$/;
  function payable(id, list, rifts) {
    const body = list.filter(i => C[i].c !== 'RI');
    return [...new Set(C[id].cost)].every(k => {
      const n = count(C[id].cost, k),
        w = k.slice(1);
      if (k[0] === '^') return rifts.some(i => i !== id && !DIVINE_.includes(i) && C[i].t.includes(w));
      if (k[0] === '~') return body.filter(i => C[i].t.includes(w)).length >= n;
      if (k[0] === '@') return body.filter(i => crewed(i, w)).length >= n;
      if (k === 'TK') return list.some(i => TOKENS.test(i));
      return !['ST', 'EN', 'GU', 'UM'].includes(k) || body.filter(i => C[i].c === k).length >= n;
    });
  }
  // A crew's own deck, as far as its cards always get a place in yours. These three of Hana's only shine when the whole deck is there. Until you have
  // the rest of it, they have to be worth their place like any other card (computer players on the road: "Make it better" won 42% with them in front, 53% without)
  const LATE = new Set(['POLE', 'SHAKE', 'GRAN_i']),
    planOf = (bag, k) => {
      const all = k ? ENG.listOf(KEY[k]) : [],
        most = all.filter(i => !LATE.has(i));
      return most.length < all.length && most.some(i => usable(bag, i) < count(all, i)) ? most : all;
    };
  // Fills a deck up to 40: first the cards you own from the crew's own deck, then your best other cards. And up to six Rift cards it can pay for.
  function fill(bag, d, k) {
    const list = d.list.slice(),
      rifts = d.rifts.slice(),
      plan = planOf(bag, k);
    for (const i of new Set(plan))
      for (let n = Math.min(count(plan, i), usable(bag, i)) - count(list, i); n > 0 && list.length < NUM.deck; n--) list.push(i);
    const l = POOL.filter(i => !isR(i) && usable(bag, i)).sort((a, b) => worth(b, k) - worth(a, k));
    for (const i of l) for (let n = usable(bag, i) - count(list, i); n > 0 && list.length < NUM.deck; n--) list.push(i);
    const r = ALL.filter(i => isR(i) && usable(bag, i) && !rifts.includes(i)).sort((a, b) => (k ? crewed(b, k) - crewed(a, k) : 0));
    for (const i of r) if (rifts.length < NUM.rifts && payable(i, list, rifts)) rifts.push(i);
    return {list, rifts};
  }
  // "Make it better": every card you own from the crew's own 40-card deck, then your best other cards.
  function better(bag, k) {
    const all = {list: planOf(bag, k), rifts: D[KEY[k]].rifts};
    return fill(bag, legal(bag, all), k);
  }
  // How far along a crew's own deck you are: cards of its 40, and Rift cards of its 6
  function progress(bag, k) {
    const d = legal(bag, {list: ENG.listOf(KEY[k]), rifts: D[KEY[k]].rifts});
    return {cards: d.list.length, of: ENG.listOf(KEY[k]).length, rifts: d.rifts.length};
  }
  // The deck you take on the road. Always at least 40 cards you own.
  function deckOf(bag) {
    if (choosing(bag)) return {list: START.list.slice(), rifts: START.rifts.slice()}; // nobody plays with it
    if (!bag.deck && bag.fav && !bag.hero) return better(bag, bag.fav);
    const d = legal(bag, bag.deck || HEROES[bag.hero] || START);
    return d.list.length < NUM.deck ? fill(bag, d, bag.fav) : d;
  }
  /* ---- the three set lists. The one on the road is what every story match is played with ---- */
  const setName = (bag, i) => bag.sets[i].n || `Set list ${i + 1}`,
    // The cards in a set list exactly as they were left, also when there are fewer than 40, or null while nothing was ever on it.
    // Only deckOf fills up a short one, for the match that is about to start
    deckIn = (bag, i) => (i !== bag.at ? bag.sets[i].deck && legal(bag, bag.sets[i].deck) : bag.deck ? legal(bag, bag.deck) : deckOf(bag)),
    // how many cards the next match has to add to the list on the road
    short = bag => Math.max(0, NUM.deck - deckIn(bag, bag.at).list.length);
  function putDeck(bag, i, d, hand) {
    const deck = d && {list: d.list.slice(), rifts: d.rifts.slice()},
      wait = d && (d.wait || (i === bag.at ? bag.deck : bag.sets[i].deck)?.wait); // cards of a newer game
    if (wait?.length) deck.wait = wait.slice();
    if (i === bag.at) bag.deck = deck;
    else bag.sets[i].deck = deck;
    bag.sets[i].hand = hand ? 1 : 0;
  }
  function toRoad(bag, i) {
    if (i === bag.at || !(deckIn(bag, i)?.list.length >= NUM.deck)) return false; // an unfinished list has to be filled first
    const was = deckIn(bag, bag.at);
    bag.sets[bag.at].deck = was.list.length + was.rifts.length ? was : null; // without cards it is an empty place again
    bag.deck = bag.sets[i].deck;
    bag.sets[i].deck = null;
    bag.at = i;
    return true;
  }
  // "Put it in your deck?": the deck with this card in it and the weakest card out, or null if that wouldn't help.
  function swapIn(bag, id) {
    const d = deckIn(bag, bag.at),
      k = bag.fav;
    if (!room(bag, d, id)) {
      if (!isR(id) || d.rifts.includes(id) || !usable(bag, id)) return null;
    }
    const plan = planOf(bag, k),
      planR = k ? D[KEY[k]].rifts : [];
    if (isR(id)) {
      if (!payable(id, d.list, d.rifts)) return null;
      if (d.rifts.length < NUM.rifts) return {list: d.list, rifts: [...d.rifts, id], out: null};
      const out = planR.includes(id) && d.rifts.find(i => !planR.includes(i));
      return out ? {list: d.list, rifts: d.rifts.map(i => (i === out ? id : i)), out} : null;
    }
    if (d.list.length < NUM.deck) return {list: [...d.list, id], rifts: d.rifts, out: null}; // an unfinished list has a place free
    // The same order as in "Make it better", or that button would throw the card out again: first the crew's own deck, then what is worth most
    const val = i => worth(i, k) + (count(d.list, i) <= count(plan, i) ? 20 : 0),
      mine = worth(id, k) + (count(d.list, id) < count(plan, id) ? 20 : 0),
      [out, low] = [...new Set(d.list)].reduce((m, i) => (i !== id && val(i) < m[1] ? [i, val(i)] : m), ['', Infinity]); // the weakest one
    if (!out || low >= mine) return null;
    const list = d.list.slice();
    list[list.lastIndexOf(out)] = id;
    return {list, rifts: d.rifts, out};
  }
  // The same for several cards at once: the deck with every one of them that helps, and what takes the place of what: [[in, out], ...]
  function fit(bag, l) {
    const was = deckIn(bag, bag.at),
      b = {...bag, deck: was},
      less = (x, y) => {
        // the cards of deck x that deck y does not have
        const o = [...x.list, ...x.rifts];
        for (const i of [...y.list, ...y.rifts]) if (o.includes(i)) o.splice(o.indexOf(i), 1);
        return o;
      };
    for (const i of l) {
      const d = swapIn(b, i);
      if (d) b.deck = {list: d.list, rifts: d.rifts};
    }
    const out = less(was, b.deck),
      pairs = less(b.deck, was).map(i => {
        const at = out.findIndex(x => isR(x) === isR(i));
        return [i, at < 0 ? null : out.splice(at, 1)[0]]; // a free space in the Rift deck: nothing has to go
      });
    return {deck: b.deck, pairs};
  }

  return {
    NUM,
    START,
    HEROES,
    OPENS,
    STOPS,
    ENC,
    ENCORE,
    stop,
    stars,
    nextEncore,
    opening,
    AT,
    OLD,
    KEY,
    PICS,
    fromNewer,
    POOL,
    WILD,
    SPECIAL,
    fresh,
    mend,
    join,
    choosing,
    begin,
    packs,
    unlocks,
    onSale,
    lacksCopy,
    helps,
    useful,
    promised,
    theirs,
    nextHero,
    learned,
    night,
    tonight,
    priceTonight,
    buyTonight,
    extras,
    sellExtras,
    onHouse,
    takeHouse,
    nextPacks,
    stock,
    carryTale,
    beaten,
    furthest,
    next,
    open,
    isNew,
    ended,
    tired,
    slips,
    worn,
    wear,
    pays,
    prize,
    win,
    choose,
    lose,
    skipLessons,
    freePlay,
    left,
    inPack,
    buyPack,
    openPack,
    cost,
    wanted,
    buyCard,
    rarity,
    cardOf,
    need,
    copies,
    usable,
    legal,
    room,
    payable,
    better,
    progress,
    deckOf,
    fill,
    setName,
    deckIn,
    short,
    putDeck,
    toRoad,
    swapIn,
    fit
  };
})();
if (typeof module !== 'undefined') module.exports = StoryRules;
