// Rules engine for Rift Summoners (v0.6 rules). No drawing code in here.
// Stances: 0 Strike, 1 Balance, 2 Guard. Classes: ST GU EN UM RI CE TK. A card's crew is the letter after "_" (k n g f b h m p, and r i z for the three starters).
const CREW = {
    k: 'Skylark',
    n: 'Nightglass',
    g: 'Tour Crew',
    f: 'Front Row',
    b: 'Sleepover',
    h: 'Night Shift',
    m: 'Masked Ball',
    p: 'Living Paintings',
    r: 'Dawn Patrol',
    i: 'Spin Cycle',
    z: 'Sunny Pier'
  },
  TAG = {swarm: 'f', guard: 'g', umbral: 'n', combo: 'k', baby: 'b', burn: 'h', mask: 'm', paint: 'p', dawn: 'r', spin: 'i', pier: 'z'};
// Archetypes. Every card's list is printed on the card, and effects that name an archetype look here.
const LINEUP = {
  'Skylark':
    'PIKE_k COUR_k SCOUT_k BROOD_k LANCE_k READ_k CIND_k SORI_k DIVS_k DIVH_k DIVB_k CHIM_k MOON_k GREAT_k TRIO_k RAPS STITCH PASS PIN RESO ROOF PATT_k SWAP_k KNIV_k',
  'Nightglass':
    'PIKE_n COUR_n SCOUT_n LANCE_n ARCH_n CIND_n NEED_n HOLL_n HARV_n GLASS_n THUN_n FIVE_n RAPS STEAL HALL WALLS SHARD BACK_n MIC_n DEAL',
  'Tour Crew': 'PIKE_g COUR_g SENT_g ARCH_g KEEP_g GATE_g CIND_g HOLL_g TITAN_g PUPP_g ARIA_g CREW_g DOOR CASES VEST DRIL_g SLAM SUNL_g',
  'Front Row':
    'PIKE_f COUR_f SCOUT_f BROOD_f CAPT_f LANCE_f CIND_f NEED_f SUN_f ROAR_f RIDE_f FULL_f TORCH CRY SHOW CHANT TOWEL SPARK_f WISP_f FLARE_f COPY_f SURF_f VOICE',
  'Sleepover': 'PIKE_b COUR_b BROOD_b GATE_b CIND_b HOLL_b ZOOM_b WAIL_b DREAM_b PILE_b NAP CRIB HANDS BOOST PLAY DRES_b BOO_b DARE',
  'Night Shift':
    'PIKE_h COUR_h BROOD_h NEED_h LANCE_h CIND_h HOLL_h CHEF_h SKATE_h STACK_h RUSH_h BURG_h MEAL SAUCE DINER HAT PEPPER FOOD_h BILL EYES_h',
  'Masked Ball':
    'PIKE_m COUR_m SCOUT_m BROOD_m LANCE_m ARCH_m SENT_m NEED_m GATE_m CIND_m HOLL_m HOST_m FACE_m DUET_m LION_m BALL CIRCLE STRAW MIDNT GUESS DUMMY_m',
  'Living Paintings':
    'PIKE_p SCOUT_p READ_p BROOD_p COUR_p SENT_p GATE_p LANCE_p CIND_p HOLL_p FIVE_p RIDE_p MOON_p DRAG_p FRAM_p FRAME COAT GALL SPLAT OUT',
  'Dawn Patrol': 'JOG_r LAMP_r WARM_r HUM_r ROOST_r SCARF_r PARRY_r BLADE RAMP FEET RISE_r GLOW_r',
  'Spin Cycle': 'CART_i COIN_i SLIDE_i LOST_i GRAN_i PRESS_i WRONG_i POLE SUDS SHAKE FLOOR_i HURL_i',
  'Sunny Pier': 'HOP_z NOTE_z TOSS_z PAGE_z TURT_z BULL_z PRIZE_z BELT BOOTH RAIN AIM_z BOOM_z',
  'Girl Group':
    'PIKE_k COUR_k SORI_k DIVS_k DIVH_k DIVB_k CHIM_k MOON_k TRIO_k RAPS PIKE_b COUR_b BROOD_b GATE_b CIND_b HOLL_b ZOOM_b WAIL_b DREAM_b PILE_b PATT_k SWAP_k KNIV_k DRES_b BOO_b BROOD_m ARCH_m SENT_m FACE_m DUET_m JOG_r LAMP_r WARM_r HUM_r SCARF_r PARRY_r CART_i COIN_i SLIDE_i LOST_i PRESS_i WRONG_i HOP_z NOTE_z TOSS_z PAGE_z BULL_z PRIZE_z RISE_r GLOW_r FLOOR_i HURL_i AIM_z BOOM_z',
  'Boy Group':
    'PIKE_n SCOUT_n LANCE_n ARCH_n NEED_n GLASS_n FIVE_n RAPS PIKE_h COUR_h BROOD_h NEED_h LANCE_h CIND_h HOLL_h CHEF_h SKATE_h STACK_h RUSH_h BACK_n MIC_n FOOD_h EYES_h PIKE_m COUR_m SCOUT_m LANCE_m NEED_m HOST_m DUET_m LION_m',
  'Spirit Court': 'READ_k SCOUT_k GREAT_k HARV_n RIDE_f CROSS SUSS POT FOLK HONM GATE_m CIND_m STARE HUSH',
  'Family Ties': 'BROOD_k COUR_n PIKE_g SENT_g HOLL_g ARIA_g SUNL_g',
  'Strange Encounters': 'LANCE_k CIND_k CIND_n HOLL_n THUN_n COUR_g BATH ASH AGENT STORM TONIC',
  'On the Air': 'LANCE_f CIND_f NEED_f SUN_f CIND_g AIR CONC MIX VOTE MUTE TRADE UNDER PHONES LINE PLUG BREAK'
};
// The character on each card, printed last in the archetype line
const WHO = {
  Sori: 'SORI_k DIVS_k CHIM_k TRIO_k BROOD_b GATE_b DREAM_b PILE_b PATT_k BOO_b BROOD_m FACE_m DUET_m JOG_r LAMP_r WARM_r HUM_r SCARF_r PARRY_r RISE_r GLOW_r',
  Hana: 'PIKE_k DIVH_k MOON_k TRIO_k PIKE_b CIND_b ZOOM_b PILE_b SWAP_k DRES_b ARCH_m CART_i COIN_i SLIDE_i LOST_i PRESS_i WRONG_i FLOOR_i HURL_i',
  Bom: 'COUR_k DIVB_k TRIO_k RAPS COUR_b HOLL_b WAIL_b PILE_b KNIV_k SENT_m HOP_z NOTE_z TOSS_z PAGE_z BULL_z PRIZE_z AIM_z BOOM_z',
  Piri: 'SCOUT_k SUSS FOLK CIND_m SCOUT_p MOON_p',
  Ryeon: 'BROOD_k',
  Garam: 'LANCE_k BATH',
  Dubu: 'READ_k GREAT_k RIDE_f POT FOLK GATE_m PIKE_p CIND_p RIDE_p FRAME STARE',
  Mul: 'CIND_k BATH',
  Taeon: 'LANCE_n GLASS_n FIVE_n LANCE_h CHEF_h RUSH_h LANCE_m HOST_m DUET_m',
  Roan: 'NEED_n FIVE_n NEED_h SKATE_h RUSH_h NEED_m',
  Geon: 'ARCH_n FIVE_n BROOD_h STACK_h RUSH_h BACK_n PIKE_m LION_m',
  Yul: 'SCOUT_n FIVE_n COUR_h CIND_h RUSH_h EYES_h SCOUT_m',
  Niko: 'PIKE_n FIVE_n RAPS PIKE_h HOLL_h RUSH_h MIC_n FOOD_h COUR_m LION_m',
  Dami: 'COUR_n',
  Biseul: 'CIND_n THUN_n BATH',
  Nabi: 'HOLL_n BATH',
  Muyeol: 'HARV_n',
  Yeon: 'TITAN_g CREW_g DRIL_g SUNL_g',
  Daeho: 'KEEP_g CREW_g HOLL_m PLUG',
  Mok: 'ARCH_g CREW_g TONIC',
  Jun: 'GATE_g PUPP_g CREW_g',
  Jia: 'PIKE_g SUNL_g',
  Mansu: 'COUR_g BATH',
  Okhui: 'SENT_g',
  Eunbi: 'CIND_g AIR',
  Ara: 'HOLL_g ARIA_g SUNL_g',
  Dojin: 'CAPT_f ROAR_f FULL_f',
  Miso: 'BROOD_f FULL_f',
  Bora: 'COUR_f RIDE_f FULL_f',
  Seul: 'PIKE_f FULL_f COPY_f',
  Kiho: 'SCOUT_f FULL_f SURF_f',
  Nari: 'LANCE_f AIR BREAK',
  Pyo: 'CIND_f AIR',
  Taesu: 'NEED_f AIR',
  Siwan: 'SUN_f AIR'
};
const inA = (id, k) => CARDS[id].t.includes(CREW[k] || k);
const tagOf = id => (id[id.length - 2] === '_' ? id[id.length - 1] : '');
// id: name, role, class, rank, ATK, HP, text, line from the cast book
const RAW = {
  PIKE_k: [
    'Hana',
    'Lead dancer',
    'ST',
    1,
    60,
    40,
    'If you control another Skylark unit, you can summon this from your hand as an extra summon.',
    'Her silver hoop traces a circle that no spirit can cross.'
  ],
  COUR_k: [
    'Bom',
    'Rapper and percussionist',
    'ST',
    1,
    40,
    20,
    'When Normal Summoned: add a Rank 1 Skylark unit other than Bom from your deck to your hand.',
    'She taps a beat on the stage and listens for hollow spots between worlds.'
  ],
  SCOUT_k: [
    'Piri',
    'Kingfisher courier',
    'ST',
    1,
    50,
    20,
    'When Normal Summoned: add a Rite from your deck to your hand.',
    'He delivers royal orders with little corrections of his own.'
  ],
  BROOD_k: [
    'Ryeon',
    'River spirit',
    'EN',
    1,
    30,
    30,
    'When Normal Summoned: summon a Rank 1 Skylark unit from your discard pile.',
    'His flute can make the river play back any sound it has heard.'
  ],
  LANCE_k: [
    'Garam',
    'Demon pilot',
    'ST',
    2,
    100,
    60,
    'If you control a Skylark card and your rival controls more units than you, you can summon this from your hand as an extra summon.',
    'He steers by the sound of thunder and always takes the scenic route.'
  ],
  READ_k: [
    'Dubu',
    'Raccoon dog spirit',
    'EN',
    1,
    30,
    20,
    'When given up for a Rift Summon: draw a card.',
    'He remembers a person’s scent even after the king steals their voice.'
  ],
  CIND_k: [
    'Mul',
    'Water spirit',
    'UM',
    0,
    0,
    10,
    'When your rival attacks directly: the attack hits this instead. When destroyed: draw a card. Can’t be used for a Rift Summon.',
    'They swim through the pipes, trying out voices on unsuspecting bathers.'
  ],
  SORI_k: [
    'Sori',
    'Lead singer',
    'EN',
    1,
    40,
    30,
    'If you control a Skylark Rift card, you can summon this from your hand as an extra summon.',
    'The last note is hers. It always has been.'
  ],
  PIKE_n: [
    'Niko',
    'Rapper',
    'ST',
    1,
    50,
    40,
    'When this destroys a unit in battle: your rival discards a random card.',
    'He steals the last word of a sentence and slips it into his next verse.'
  ],
  COUR_n: [
    'Dami',
    'Taeon’s little sister',
    'ST',
    1,
    50,
    30,
    'When destroyed: add an Umbral from your deck to your hand.',
    'She slipped a paper bird into one of those pockets before he left.'
  ],
  SCOUT_n: [
    'Yul',
    'Harmony vocalist',
    'ST',
    1,
    60,
    30,
    'When summoned: send a Nightglass card from your deck to your discard pile.',
    'He sends a second voice ahead to sing around corners.'
  ],
  LANCE_n: [
    'Taeon',
    'Leader and lead vocalist',
    'ST',
    2,
    110,
    50,
    'Gains 10 ATK for each Umbral in your discard pile.',
    'He hears his sister singing in a shard he thought was empty.'
  ],
  ARCH_n: [
    'Geon',
    'Lead dancer',
    'GU',
    1,
    20,
    50,
    'Once per turn: switch an opposing unit to Strike this turn.',
    'He can stop a stampede of spirits with a single heel drop.'
  ],
  CIND_n: [
    'Biseul',
    'Storm spirit',
    'UM',
    0,
    0,
    10,
    'While you control a Nightglass unit, when your rival attacks: deal 50 damage to every opposing unit in Strike.',
    'She serves thunderstorms in teacups. Ask for two sugars.'
  ],
  NEED_n: [
    'Roan',
    'Tenor',
    'UM',
    0,
    0,
    10,
    'While you control a Nightglass unit, when your rival summons a unit: deal 60 damage to it. Remove this from your discard pile: deal 20 damage to an opposing unit.',
    'His gold roses unfold when the person holding one tells the truth.'
  ],
  HOLL_n: [
    'Nabi',
    'Moth spirit',
    'UM',
    0,
    0,
    20,
    'When your rival Rift Summons: Silence that unit. It switches to Guard and can’t attack this turn.',
    'Her handkerchief catches the last sounds people make before they cry.'
  ],
  PIKE_g: [
    'Jia',
    'Guitarist',
    'ST',
    1,
    60,
    40,
    'Gains 30 ATK while another unit you control is in Guard.',
    'She kept the only tape of the trio’s last rehearsal.'
  ],
  COUR_g: [
    'Mansu',
    'Bathhouse regular',
    'ST',
    1,
    50,
    20,
    'When destroyed in battle: summon a Rank 1 Guardian from your deck.',
    'He came in for a quiet soak. Now his wash bucket is singing.'
  ],
  SENT_g: [
    'Okhui',
    'Indigo dyer',
    'GU',
    1,
    20,
    60,
    'The first time each turn this would be destroyed in battle, it isn’t. Remove this from your discard pile: switch one of your units to Strike this turn.',
    'She sewed a secret pocket into every coat she made for her son.'
  ],
  ARCH_g: [
    'Mok',
    'Voice doctor',
    'GU',
    1,
    20,
    50,
    'When Normal Summoned: return a Tour Crew unit from your discard pile to your hand.',
    'His tuning fork rings twice when a singer is carrying someone else’s voice.'
  ],
  KEEP_g: [
    'Daeho',
    'Tour manager',
    'GU',
    1,
    10,
    50,
    'When Normal Summoned: add a Tour Crew unit from your deck to your hand.',
    'He can get a grand piano through customs before the coffee gets cold.'
  ],
  GATE_g: [
    'Jun',
    'Head of security',
    'GU',
    2,
    40,
    110,
    'Gains 60 ATK in Strike. Once per turn: switch this to Strike this turn. While this is in Guard, your rival can only attack it.',
    'He makes one exception to the backstage pass rule. It fits in his arms.'
  ],
  CIND_g: [
    'Eunbi',
    'News anchor',
    'UM',
    0,
    0,
    10,
    'When your rival plays a Rite or triggers an Umbral: Silence it, so it does nothing. Can’t be used for a Rift Summon.',
    'She spots the same stranger in concert footage taken thirty years apart.'
  ],
  HOLL_g: [
    'Ara',
    'Sori’s mother',
    'UM',
    0,
    0,
    20,
    'When your rival attacks: stop that attack. Can’t be used for a Rift Summon.',
    'She wore the jade ring that now swings from Sori’s belt.'
  ],
  PIKE_f: [
    'Seul',
    'Dance cover artist',
    'ST',
    1,
    60,
    40,
    'Gains 10 ATK for each other unit you control.',
    'She teaches a whole section of the stadium to sign the chorus.'
  ],
  COUR_f: [
    'Bora',
    'First-time concertgoer',
    'ST',
    1,
    50,
    20,
    'When summoned: summon a 20/10 Plush Dubu token.',
    'She is the first to notice that her plush Dubu has a heartbeat.'
  ],
  SCOUT_f: [
    'Kiho',
    'Concert vlogger',
    'ST',
    1,
    60,
    20,
    'When this damages your rival with a direct attack: draw a card.',
    'His phone catches the instant every mirror on stage cracks.'
  ],
  BROOD_f: [
    'Miso',
    'Fan chant leader',
    'EN',
    1,
    20,
    30,
    'When Normal Summoned: summon two 10/10 Light Stick tokens. Remove this from your discard pile: summon one.',
    'She cues the next beat with a flash of her jade light stick.'
  ],
  CAPT_f: [
    'Dojin',
    'First fan club member',
    'ST',
    2,
    120,
    60,
    'Your other units gain 20 ATK.',
    'He starts a slow clap that travels all the way up to the cheap seats.'
  ],
  LANCE_f: [
    'Nari',
    'Talk show host',
    'ST',
    2,
    120,
    60,
    'Once per turn, give up a token: deal 50 damage to an opposing unit.',
    'She gets the best answers in the moment before the cameras cut away.'
  ],
  CIND_f: [
    'Pyo',
    'Game show host',
    'UM',
    0,
    40,
    40,
    'When your rival attacks: stop that attack. Your rival can’t attack again this turn, but draws a card. This is destroyed instead of summoned.',
    'His buzzer goes off by itself whenever a demon enters the studio.'
  ],
  NEED_f: [
    'Taesu',
    'Game show cohost',
    'UM',
    0,
    30,
    40,
    'When your rival attacks directly: summon two 10/10 Light Stick tokens. The attack hits one of them. This is destroyed instead of summoned.',
    'He thinks Pyo is doing a bit and has been playing along for years.'
  ],
  PIKE_b: [
    'Hana',
    'Hula hoop champion',
    'ST',
    1,
    20,
    30,
    'If you control another Sleepover unit, you can summon this from your hand as an extra summon. Can attack past blockers. When it damages your rival: draw a card.',
    'Eleven minutes and counting.'
  ],
  COUR_b: [
    'Bom',
    'Kitchen drummer',
    'ST',
    1,
    20,
    40,
    'When summoned: add a Sleepover unit other than this from your deck to your hand. Can attack past blockers.',
    'The neighbors have asked about the pots. Twice.'
  ],
  BROOD_b: [
    'Sori',
    'Living room star',
    'EN',
    1,
    40,
    30,
    'When Normal Summoned: summon a Rank 1 Sleepover unit from your deck.',
    'She sang for a crowd of twelve. All of them were stuffed animals.'
  ],
  GATE_b: [
    'Sori',
    'Fort keeper',
    'GU',
    1,
    0,
    50,
    'While this is in Guard, your rival can only attack it and can’t Burn you.',
    'There is a password. She won’t say what it is.'
  ],
  CIND_b: [
    'Hana',
    'Hide and seek champion',
    'UM',
    0,
    0,
    10,
    'When your rival attacks: put the attacker to Sleep until the end of the turn. If it has 100 or more ATK, draw a card. Destroy this at the end of the turn.',
    'You will never find her. Her feet are sticking out.'
  ],
  HOLL_b: [
    'Bom',
    'Having a day',
    'UM',
    0,
    0,
    10,
    'When your rival attacks: deal 20 damage to the attacker for each Sleepover unit you control.',
    'Somebody took the last seaweed snack.'
  ],
  PIKE_h: ['Niko', 'Fry cook', 'EN', 1, 30, 60, 'When summoned: Burn 20 for each Night Shift unit you control.', 'He salts everything. Everything.'],
  COUR_h: [
    'Yul',
    'New hire',
    'EN',
    1,
    20,
    50,
    'When Normal Summoned: add a Night Shift card from your deck to your hand.',
    'His name tag still says “Trainee”. It has been two years.'
  ],
  BROOD_h: [
    'Geon',
    'Burger flipper',
    'GU',
    1,
    10,
    80,
    'When summoned: summon two 0/20 Burger tokens.',
    'He can flip twelve at once. Nobody asked him to.'
  ],
  NEED_h: ['Roan', 'Cashier', 'EN', 1, 40, 70, 'Whenever your rival plays a Rite: Burn 30.', 'He says your total like it’s a love song.'],
  LANCE_h: ['Taeon', 'Grill master', 'GU', 2, 30, 110, 'Once per turn: Burn 10 for each unit on the field.', 'The flames only behave for him.'],
  CIND_h: [
    'Yul',
    'Drive-thru voice',
    'UM',
    0,
    0,
    10,
    'While you control a Night Shift unit, when your rival summons a unit: Burn as much as its ATK.',
    'The speaker is broken. He sings the orders instead.'
  ],
  HOLL_h: [
    'Niko',
    'Fire hazard',
    'UM',
    0,
    0,
    10,
    'While you control a Night Shift unit, when your rival attacks: deal damage to the attacker equal to its ATK. Remove this from your discard pile: Burn 40.',
    'He was told not to touch the fryer. Twice.'
  ],
  PATT_k: [
    'Sori',
    'Half-demon singer',
    'ST',
    2,
    90,
    40,
    'If your first shield is broken and a Skylark unit is in your discard pile, you can summon this from your hand as an extra summon.',
    'She spent years keeping her sleeves down. Tonight she tore them off.'
  ],
  SWAP_k: [
    'Hana',
    'Lead dancer',
    'UM',
    0,
    40,
    20,
    'When your rival attacks a Skylark unit: return that unit to your hand. The attack hits this instead.',
    'She counted the beat, took the spot and brought the blade.'
  ],
  BACK_n: [
    'Geon',
    'Lead dancer',
    'ST',
    1,
    50,
    20,
    'At the start of your turn, if you control no units: summon this from your discard pile.',
    'He lost three buttons on the way down. He kept the smile.'
  ],
  MIC_n: [
    'Niko',
    'Rapper',
    'UM',
    0,
    0,
    10,
    'When your rival plays a Normal Rite: after its effect, add it to your hand.',
    'Nice hook. It sounds better when he does it.'
  ],
  DRIL_g: [
    'Yeon',
    'Mentor and former singer',
    'GU',
    1,
    30,
    50,
    'If you control a Guardian, you can summon this from your hand as an extra summon. Your Guardians hit back first.',
    'Lesson one: be finished before they start.'
  ],
  COPY_f: [
    'Seul',
    'Dance cover artist',
    'ST',
    1,
    30,
    40,
    'Gains the ATK of the opposing unit with the most ATK.',
    'She learned your whole routine while you were showing off.'
  ],
  SURF_f: [
    'Kiho',
    'Concert vlogger',
    'UM',
    0,
    0,
    10,
    'When your rival attacks: if you control 3 or more units, return the attacker to its owner’s hand.',
    'Forty thousand views before he touched the exit.'
  ],
  DRES_b: [
    'Hana',
    'Borrowed the boss’s boots',
    'ST',
    1,
    20,
    30,
    'Can attack past blockers. Once per turn: gain the ATK of an opposing unit in Guard this turn.',
    'The sleeves drag on the floor. The attitude fits perfectly.'
  ],
  BOO_b: [
    'Sori',
    'Very scary ghost',
    'UM',
    0,
    0,
    10,
    'When a unit with 100 or more ATK attacks one of your Sleepover units: return the attacker to its owner’s hand.',
    'Everyone agreed not to mention the braid.'
  ],
  FOOD_h: [
    'Niko',
    'Started it',
    'ST',
    1,
    40,
    50,
    'Once per turn: deal 40 damage to an opposing unit for each Burger token you control.',
    'He says the burgers volunteered.'
  ],
  POT: [
    'Dubu',
    'Raccoon dog spirit',
    'UM',
    0,
    0,
    10,
    'When your rival triggers an Umbral: Silence it, then destroy another card in their Rite zone. Can’t be used for a Rift Summon.',
    'He put it back. Mostly.'
  ],
  SUSS: [
    'Piri',
    'Kingfisher courier',
    'ST',
    1,
    50,
    20,
    'When Normal Summoned: put a card from your rival’s Rite zone on top of their deck.',
    'If it shines, it was his all along.'
  ],
  MIX: [
    'Choreography Mix-Up',
    'Choreographer',
    'UM',
    0,
    0,
    10,
    'When your rival attacks directly: choose another unit they control. The attack hits it instead. This is summoned to your rival’s field.',
    'Left, right, turn, and… the other left.'
  ],
  MUTE: [
    'Sound Engineer Hits Mute',
    'Sound engineer',
    'ST',
    1,
    60,
    40,
    'Once per turn, when your rival triggers an Umbral, you can Silence it.',
    'She has one job, one button and no patience.'
  ],
  UNDER: [
    'Last-Minute Understudy',
    'Backup performer',
    'ST',
    2,
    100,
    50,
    'If your rival controls a unit and you control none, you can summon this from your hand as an extra summon.',
    'She learned every part by watching from the wings.'
  ],
  // five tools against hidden cards, for every deck
  STARE: [
    'Dubu',
    'Raccoon dog spirit',
    'ST',
    1,
    50,
    30,
    'Umbrals can’t trigger when your units attack.',
    'Nobody has ever won a staring contest against him.'
  ],
  PLUG: ['Daeho', 'Tour manager', 'ST', 2, 110, 50, 'Umbrals can’t trigger.', 'No lights, no tricks. Now talk to me.'],
  BREAK: [
    'Nari',
    'Talk show host',
    'ST',
    1,
    30,
    40,
    'Once per turn: destroy a card in your rival’s Rite zone.',
    'We’ll be right back after this. They won’t.'
  ],
  TONIC: [
    'Mok',
    'Voice doctor',
    'ST',
    1,
    40,
    40,
    'Each Rite you play puts a Rite Counter on this (up to 3). Once per turn: remove 2 to destroy a card in your rival’s Rite zone.',
    'Shake well. Stand back.'
  ],
  AGENT: [
    'Pushy Talent Scout',
    'Agent with too many contracts',
    'UM',
    0,
    0,
    10,
    'When your rival triggers an Umbral: Silence it and take control of it. Can’t be used for a Rift Summon.',
    'Sign here, here and here. Welcome to the family.'
  ],
  // Masked Ball
  PIKE_m: [
    'Geon',
    'Guest in the butcher mask',
    'ST',
    1,
    60,
    40,
    'When you reveal this: it can attack twice this turn.',
    'The strap lasted two songs. The shirt lasted one.'
  ],
  COUR_m: [
    'Niko',
    'Guest in the fool’s mask',
    'ST',
    1,
    60,
    20,
    'When revealed: add a Masked Ball card other than this from your deck to your hand.',
    'The mask has no chin. The lollipop gives him away.'
  ],
  SCOUT_m: [
    'Yul',
    'Guest in a great many masks',
    'EN',
    1,
    50,
    30,
    'When you reveal this: draw 2 cards.',
    'Under the mask is a mask. Under that mask is his hair.'
  ],
  BROOD_m: [
    'Sori',
    'Guest in the bride mask',
    'EN',
    1,
    40,
    30,
    'When revealed: summon a Rank 1 Masked Ball unit other than this from your deck.',
    'The bride keeps her lips closed. She knows about secrets.'
  ],
  LANCE_m: [
    'Taeon',
    'Guest in the nobleman mask',
    'ST',
    2,
    110,
    60,
    'When revealed, if you control another Masked Ball unit or Stage: destroy an opposing unit.',
    'Tilt the mask up and it smiles. Tilt it down and run.'
  ],
  ARCH_m: [
    'Hana',
    'Guest with a mask on a stick',
    'ST',
    1,
    60,
    20,
    'When revealed: destroy an opposing Stage, Equip, or card in the Rite zone.',
    'She was asked to help with the decorations. She did.'
  ],
  SENT_m: [
    'Bom',
    'Guest in the servant mask',
    'ST',
    1,
    60,
    20,
    'When revealed, if you control another Masked Ball unit or Stage: deal 30 damage to every opposing unit.',
    'The servant’s job is to insult the nobles. In rhyme.'
  ],
  NEED_m: [
    'Roan',
    'Guest in the flirt’s mask',
    'EN',
    1,
    50,
    50,
    'When an attack reveals this: the attacker switches sides until the end of the turn.',
    'Red cheeks, small smile. You already dropped your sword.'
  ],
  GATE_m: [
    'Dubu',
    'Guest who is clearly a tiger',
    'GU',
    1,
    20,
    80,
    'The first time each turn an attack reveals this: stop that attack and put the mask back on.',
    'You saw nothing. That was a man in a tiger suit.'
  ],
  CIND_m: [
    'Piri',
    'Mask courier',
    'UM',
    0,
    0,
    10,
    'While you control a Masked Ball unit or Stage, when your rival summons a unit: put a mask on it before its effect goes off.',
    'Dress code is dress code.'
  ],
  HOLL_m: [
    'Daeho',
    'Master of ceremonies',
    'UM',
    0,
    0,
    10,
    'When your rival attacks: mask this and shuffle your masked units. The attack hits one of them at random.',
    'Round and round they go. Even he lost track.'
  ],
  // Living Paintings
  PIKE_p: [
    'Dubu',
    'Folk painting tiger',
    'ST',
    1,
    60,
    30,
    'Gains 20 ATK for each of your paintings. When destroyed: Hang this.',
    'One eye on you. One eye on the bird. No eyes on the road.'
  ],
  SCOUT_p: [
    'Piri',
    'Folk painting magpie',
    'ST',
    1,
    50,
    20,
    'When Normal Summoned: add a Living Paintings Rite from your deck to your hand. When destroyed: Hang this.',
    'A magpie at dawn means news. This one makes it up.'
  ],
  READ_p: [
    'Moon Rabbit',
    'Paint mixer',
    'EN',
    1,
    40,
    30,
    'When Normal Summoned: Hang a Living Paintings unit (no Umbral) from your deck. When destroyed: Hang this.',
    'Everyone thinks it is rice cake. Please do not eat the blue one.'
  ],
  BROOD_p: [
    'Crane',
    'Moving service',
    'EN',
    1,
    30,
    30,
    'When Normal Summoned: summon one of your paintings. When destroyed: Hang this.',
    'A thousand years old, and still the one who has to carry everybody.'
  ],
  COUR_p: [
    'Carp',
    'Future dragon',
    'EN',
    1,
    40,
    30,
    'If you have a painting: you can summon this as an extra summon. When destroyed or given up: Hang this.',
    'Attempt four hundred and twelve. Today feels different.'
  ],
  SENT_p: [
    'Haetae',
    'Fire eater',
    'GU',
    1,
    20,
    60,
    'When summoned from your Rite zone: deal 30 damage to every opposing unit. When destroyed: Hang this.',
    'He guards the palace from fire by having it for dinner.'
  ],
  GATE_p: [
    'Turtle',
    'Moving museum',
    'GU',
    2,
    40,
    100,
    'When summoned from your Rite zone: Hang a Living Paintings unit (no Umbral) from your discard pile. When destroyed: Hang this.',
    'The gallery opens when he gets there.'
  ],
  LANCE_p: [
    'Deer',
    'Frame jumper',
    'ST',
    2,
    90,
    60,
    'The turn this is summoned from your Rite zone, it can attack past blockers. When destroyed: Hang this.',
    'In through the landscape, out through the still life.'
  ],
  CIND_p: [
    'Dubu',
    'Not a painting',
    'UM',
    0,
    0,
    10,
    'When your rival attacks: summon one of your paintings. The attack hits it instead.',
    'The screen has six panels, four paws and a tail.'
  ],
  HOLL_p: [
    'The Eyes',
    'Every portrait in the hall',
    'UM',
    0,
    0,
    10,
    'When your rival attacks: deal 30 damage to the attacker for each of your paintings.',
    'Walk to the left. Now walk to the right. See?'
  ],
  // The three starters: Dawn Patrol, Spin Cycle, Sunny Pier
  JOG_r: [
    'Sori',
    'Sori Takes the Stairs',
    'ST',
    1,
    60,
    40,
    'If you control another Dawn Patrol unit, you can summon this from your hand as an extra summon.',
    'Four hundred steps before breakfast. She says it’s for her voice.'
  ],
  LAMP_r: [
    'Sori',
    'Sori Lights the Lantern',
    'ST',
    1,
    50,
    30,
    'When Normal Summoned: add a Dawn Patrol unit other than this from your deck to your hand.',
    'One small light, and the whole patrol knows where to go.'
  ],
  WARM_r: [
    'Sori',
    'Sori Warms Up',
    'ST',
    1,
    60,
    30,
    'Remove this from your discard pile: one of your Sori units gains 30 ATK this turn.',
    'Scales first. Then swords.'
  ],
  HUM_r: [
    'Sori',
    'Sori Hums Along',
    'EN',
    1,
    40,
    40,
    'When this gives its ATK to a Sori unit: that unit gains 20 more.',
    'She only sings the low part. It holds everything up.'
  ],
  ROOST_r: [
    'Rooster on Guard',
    'Rooster on Guard',
    'GU',
    1,
    20,
    60,
    'While you control another Dawn Patrol unit, this gains 20 ATK.',
    'He believes he makes the sun come up. Nobody has the heart to tell him.'
  ],
  SCARF_r: ['Sori', 'Sori Loosens Her Scarf', 'ST', 2, 110, 60, 'Gains 30 ATK while your first shield is broken.', 'It was getting warm anyway.'],
  PARRY_r: [
    'Sori',
    'Sori Was Already Awake',
    'UM',
    0,
    0,
    10,
    'When your rival attacks a Sori unit: deal damage to the attacker equal to that unit’s ATK.',
    'You came at five. She has been here since four.'
  ],
  CART_i: [
    'Hana',
    'Hana Rides the Laundry Cart',
    'ST',
    1,
    60,
    40,
    'If you control another Spin Cycle unit, you can summon this from your hand as an extra summon.',
    'The sign says no riding. She can’t see it from up here.'
  ],
  COIN_i: [
    'Hana',
    'Hana Finds a Coin',
    'ST',
    1,
    50,
    20,
    'When Normal Summoned: add a Spin Cycle unit other than this from your deck to your hand.',
    'One more wash. One more dance.'
  ],
  SLIDE_i: [
    'Hana',
    'Hana Slides In on Socks',
    'ST',
    1,
    60,
    30,
    'Remove this from your discard pile: switch an opposing unit to Strike this turn.',
    'Wet floor. Perfect.'
  ],
  LOST_i: [
    'Hana',
    'Hana Checks the Lost and Found',
    'EN',
    1,
    30,
    40,
    'When Normal Summoned: return a Spin Cycle Striker from your discard pile to your hand.',
    'Somebody lost a sock. She lost patience.'
  ],
  GRAN_i: [
    'Granny Runs This Place',
    'Granny Runs This Place',
    'GU',
    1,
    20,
    60,
    'When an attack destroys this: return the attacker to its owner’s hand.',
    'No shoes on the machines. No demons in the dryers.'
  ],
  PRESS_i: [
    'Hana',
    'Hana Irons Out a Problem',
    'ST',
    2,
    110,
    60,
    'When Normal Summoned: return an opposing Rank 1 or 2 unit to its owner’s hand.',
    'Hot, flat and done.'
  ],
  WRONG_i: [
    'Hana',
    'Hana Spins It Around',
    'UM',
    0,
    0,
    10,
    'When your rival attacks a Hana unit: choose another of their units. The attack hits it instead.',
    'Wrong door. Wrong girl.'
  ],
  HOP_z: [
    'Bom',
    'Bom Hops the Fence',
    'ST',
    1,
    60,
    40,
    'If you control another Sunny Pier unit, you can summon this from your hand as an extra summon.',
    'The gate was open. This was faster.'
  ],
  NOTE_z: [
    'Bom',
    'Bom Finds a Clean Page',
    'ST',
    1,
    50,
    20,
    'When Normal Summoned: add a Sunny Pier card other than this from your deck to your hand.',
    'There’s always room for one more verse.'
  ],
  TOSS_z: [
    'Bom',
    'Bom Never Misses',
    'ST',
    1,
    60,
    30,
    'Remove this from your discard pile: put a Rite Counter on each of your cards that collect them.',
    'The balloon never had a chance.'
  ],
  PAGE_z: [
    'Bom',
    'Bom Reads It Back',
    'EN',
    1,
    40,
    40,
    'When Normal Summoned: return a Sunny Pier Rite from your discard pile to your hand.',
    'It rhymes better the second time.'
  ],
  TURT_z: [
    'Lifeguard Turtle',
    'Lifeguard Turtle',
    'GU',
    1,
    20,
    60,
    'Each Rite you play puts a Rite Counter on this (up to 3). This gains 20 HP for each.',
    'He is on his way. Give him a minute.'
  ],
  BULL_z: [
    'Bom',
    'Bom Hits the Bullseye',
    'ST',
    2,
    110,
    60,
    'Each Rite you play puts a Rite Counter on this (up to 3). Once per turn: remove 2 to destroy an opposing unit.',
    'She called it. Then she winked.'
  ],
  PRIZE_z: [
    'Bom',
    'Bom in the Prize Box',
    'UM',
    0,
    0,
    10,
    'When your rival attacks a Bom unit: deal 60 damage to the attacker.',
    'Congratulations! You win one very fast girl.'
  ]
};
// Every white card is a Rite, in four kinds: Normal Rites are used once; Stage, Continuous and Equip Rites stay on the field.
const RITES = {
  TORCH: ['Flag Wavers', 'Summon three 20/10 Fan Flag tokens.'],
  CRY: ['Sing It Back', 'Your units gain 30 ATK and switch to Strike this turn.'],
  CROSS: ['Royal Letter', 'Return an opposing Rank 1 or 2 unit to its owner’s hand.'],
  ASH: ['Teacup Storm', 'If your rival controls more units than you: deal 40 damage to every opposing unit.'],
  CONC: ['The Winner Is', 'One of your units gains 80 ATK this turn.'],
  PASS: ['Open the Fan', 'Summon a Rank 1 unit from your hand, then draw a card.'],
  STITCH: ['Silver Hoop', 'Give up one of your units (not a token): summon a Rank 1 unit of a different type from your deck.'],
  AGAIN: ['One More Time', 'Once per match: summon a unit from your discard pile.'],
  SMASH: ['Crack the Mirror', 'Destroy an opposing Stage, Equip, or card in the Rite zone.'],
  CHECK: ['Soundcheck', 'Look at the top 3 cards of your deck. Add one to your hand and send the rest to your discard pile.'],
  STEAL: ['Stolen Voice', 'Take control of an opposing Rank 1 or 2 unit until the end of the turn. You can’t give it up for a summon.'],
  ROOF: ['Rainy Rooftop', 'The first time each turn a card effect or a Rift Summon brings out a Skylark unit for you: draw a card.', 1],
  HALL: [
    'Hall of Mirrors',
    'At the start of your turn, send the top card of your deck to your discard pile. If it’s an Umbral, add it to your hand instead.',
    1
  ],
  DOOR: ['Backstage Door', 'Your Guardians can attack from Guard, using half their ATK.', 1],
  SHOW: ['Sold-Out Show', 'At the start of your turn, summon a 10/10 Light Stick token.', 1],
  RESO: ['Resonance', 'When you Rift Summon a Skylark unit: deal 30 damage to every opposing unit.', 'cont'],
  WALLS: ['Whispering Walls', 'The first time each turn one of your Nightglass Umbrals triggers: deal 30 damage to an opposing unit.', 'cont'],
  CASES: ['Road Cases', 'When one of your Guardians takes a hit for a teammate: deal 30 damage to the attacker.', 'cont'],
  CHANT: ['Fan Chant', 'Your tokens gain 10 ATK and 10 HP.', 'cont'],
  PIN: ['Wing Pin', 'The unit gains 30 ATK. When you give it up for a Rift Summon: draw a card.', 'equip'],
  SHARD: ['Mirror Shard', 'The unit gains 20 ATK. When it destroys a unit in battle, the extra damage hits its owner.', 'equip'],
  NAP: ['Nap Time', 'Put opposing units with 100 or more ATK to Sleep until the end of your rival’s next turn. Draw a card.'],
  PLAY: ['Playdate', 'Summon two Rank 1 Sleepover units with different names from your discard pile.'],
  CRIB: [
    'Treehouse',
    'Units with 100 or more ATK can’t attack Sleepover units in Strike or Balance. Your Sleepover units can attack past blockers.',
    1
  ],
  HANDS: ['Holding Hands', 'While you control 3 or more Sleepover units, they each gain 20 ATK.', 'cont'],
  BOOST: ['Squeaky Hammer', 'The unit gains 20 ATK, or 50 if it’s a Sleepover unit.', 'equip'],
  MEAL: ['Midnight Combo', 'Summon a 0/20 Burger token and Burn 40.'],
  PEPPER: ['Ghost Pepper Burger', 'Once per match, if you control 3 or more Night Shift units: Burn 100.'],
  DINER: ['All-Night Diner', 'At the start of your turn: Burn 20 for each Night Shift unit you control.', 1],
  SAUCE: ['Secret Sauce', 'Whenever you Burn your rival: Burn 10 more.', 'cont'],
  HAT: ['Paper Hat', 'The unit gains 40 HP. While you control 3 or more Night Shift cards, Burn 30 at the start of your turn.', 'equip'],
  VEST: ['Crew Vest', 'The unit gains 40 HP, stays in Guard and counts as a Guardian.', 'equip'],
  TOWEL: ['Concert Towel', 'The unit gains 30 ATK. When it’s destroyed: summon a 10/10 Light Stick token.', 'equip'],
  DEAL: ['Taeon’s Bargain', 'Lose 80 HP: set two different Nightglass Umbrals from your discard pile.'],
  SLAM: ['The Wall Walks', 'This turn, one of your Tour Crew Guardians switches to Strike and gains ATK equal to its remaining HP.'],
  VOICE: ['One Voice', 'This turn, one of your units switches to Strike and gains the ATK of all your other units.'],
  DARE: ['Truth or Dare', 'Your rival chooses: you draw 2 cards, or their unit with the most ATK goes to Sleep until the end of their next turn.'],
  BILL: ['The Bill, Please', 'Once per turn: Burn as much HP as you lost on your rival’s last turn, up to 100.'],
  VOTE: ['Voted Off', 'If you have less HP than your rival: destroy the opposing unit with the most ATK.'],
  TRADE: ['Photocard Trade', 'Each player chooses one of their units (not a token). Those two units switch sides.'],
  HONM: ['Honmoon Over Seoul', 'While your first shield is broken, your units gain 30 ATK.', 1],
  LINE: ['Standby Line', 'At the start of your turn, if your rival controls more units than you: summon a 10/10 Light Stick token.', 'cont'],
  STORM: ['Typhoon on Show Day', 'Destroy every card in both Rite zones.'],
  HUSH: ['The Honmoon Holds Its Breath', 'Umbrals can’t trigger.', 'cont'],
  PHONES: ['Noise-Canceling Headphones', 'The unit gains 30 ATK. Umbrals can’t trigger when it attacks.', 'equip'],
  // Masked Ball
  BALL: ['Midnight Ball', 'The first time each turn one of your units is revealed: you can summon a Rank 1 Masked Ball unit from your hand.', 1],
  CIRCLE: ['Full Moon Circle Dance', 'Put masks back on your Rank 1 and 2 Masked Ball units and shuffle all your masked units. Draw a card.'],
  STRAW: ['Straw Guests', 'Summon two masked 0/10 Straw Dummy tokens, then shuffle your masked units.'],
  MIDNT: ['Stroke of Midnight', 'Reveal one of your masked units (not a token), even if it got its mask this turn. Draw a card.'],
  GUESS: [
    'Guess the Guest',
    'Your rival guesses Girl Group or Boy Group for one of your masked units (not a token). Reveal it. If wrong: draw 2 cards.'
  ],
  // Living Paintings
  FRAME: ['Dubu Leaves the Frame', 'Summon one of your paintings. Its empty frame stays behind as a 10/10 token.'],
  COAT: ['Fresh Coat of Paint', 'Hang two Living Paintings units (no Umbrals) from your discard pile.'],
  GALL: ['Gallery at Midnight', 'At the start of your turn, if your rival controls more units than you: you can summon one of your paintings.', 1],
  SPLAT: ['Wet Ink', 'The first time each turn one of your paintings is summoned: deal 20 damage to opposing units in Strike or Balance.', 'cont'],
  OUT: ['Everybody Out', 'Once per match: summon up to three of your paintings.'],
  // The three starters
  BLADE: ['Sunrise Sword', 'The unit gains 30 ATK. When a Sori unit with this is destroyed: return this to your hand.', 'equip'],
  RAMP: ['Old City Wall', 'Your Dawn Patrol units gain 20 ATK.', 1],
  FEET: ['Back on Her Feet', 'Summon a Rank 1 Dawn Patrol unit from your discard pile.'],
  POLE: ['Drying Rail Polearm', 'The unit gains 20 ATK. On a Hana unit, extra damage goes through Guard too.', 'equip'],
  SUDS: ['Sunday Laundromat', 'The first time each turn your rival attacks a Hana unit: that unit switches to Guard this turn.', 1],
  SHAKE: ['Full Spin', 'If you control a Spin Cycle unit: switch all opposing units to Strike this turn.'],
  BELT: ['Ribbon Knives', 'The unit gains 30 ATK.', 'equip'],
  BOOTH: ['Open Mic on the Pier', 'Each Rite you play puts a Rite Counter on this (up to 3). Your Sunny Pier units gain 10 ATK for each.', 1],
  RAIN: ['Knives and Confetti', 'If you control a Sunny Pier unit: deal 20 damage to every opposing unit, then draw a card.']
};
// Rift deck. id: name, kind, ATK, HP, text, cost, line. Costs: '^Name' (a Rift card of that character), a class, 'any' (not a token), 'unit' (anything), '@k' (any Skylark card), '~Name' (any card with that character)
const CEL = {
  CHIM_k: [
    'Sori',
    'Leader of Skylark',
    150,
    120,
    'When Rift Summoned: you can discard a card to destroy an opposing unit.',
    ['EN', 'ST'],
    'With a snap of her fan, she can pull a stolen voice out of a shadow.'
  ],
  MOON_k: [
    'Hana, Full Moon',
    'Powered-up Hana',
    140,
    110,
    'When Rift Summoned: return an opposing unit to its owner’s hand.',
    ['~Hana', 'any'],
    'The hoop stopped spinning. The sky didn’t.'
  ],
  GREAT_k: [
    'Dubu, Great Spirit',
    'Powered-up Dubu',
    100,
    170,
    'Counts as a Guardian. When Rift Summoned: draw a card.',
    ['~Dubu', 'any'],
    'He grew to fit all the voices he had to carry.'
  ],
  TRIO_k: [
    'Skylark, Back to Back',
    'Group: Sori, Hana and Bom',
    180,
    130,
    'Umbrals can’t trigger when this attacks. When destroyed: summon a Skylark unit from your discard pile.',
    ['@k', '@k', 'unit'],
    'Three voices, one breath, no way through.'
  ],
  DIVS_k: [
    'Sori, River Dragon',
    'Divine Sori',
    250,
    200,
    'Once per turn: summon a unit from your rival’s discard pile to your side.',
    ['^Sori', '~Sori', '~Sori'],
    'The river remembers every voice it has ever carried.'
  ],
  DIVH_k: [
    'Hana, Eclipse',
    'Divine Hana',
    230,
    200,
    'Can attack each opposing unit once per turn, but can’t attack directly. Umbrals can’t trigger when this attacks.',
    ['^Hana', '~Hana', '~Hana'],
    'For four minutes, the moon belonged to her.'
  ],
  DIVB_k: [
    'Bom, Thunder Drum',
    'Divine Bom',
    220,
    180,
    'When Rift Summoned: draw 2 cards. Whenever you play a Rite: deal 40 damage to an opposing unit.',
    ['^Bom', '~Bom', '~Bom'],
    'Every storm needs someone to count it in.'
  ],
  HARV_n: [
    'Muyeol',
    'Demon king and conductor',
    170,
    120,
    'When Rift Summoned: your rival discards a random card. Once per turn, when your rival plays a Rite, you can Silence it.',
    ['UM', 'UM'],
    'A flick of his baton turns a thousand stolen voices into a single choir.'
  ],
  GLASS_n: [
    'Taeon, Broken Mirror',
    'Powered-up Taeon',
    180,
    100,
    'When this destroys a unit in battle, the extra damage hits its owner.',
    ['~Taeon', 'unit'],
    'Every shard sings a different year of his life.'
  ],
  THUN_n: [
    'Biseul, Thunderhead',
    'Powered-up Biseul',
    130,
    120,
    'When Rift Summoned: deal 40 damage to every opposing unit.',
    ['~Biseul', 'any'],
    'She ran out of teacups.'
  ],
  FIVE_n: [
    'Nightglass, Last Song',
    'Group: all five members',
    200,
    140,
    'When Rift Summoned: set an Umbral from your discard pile.',
    ['@n', '@n', '@n'],
    'They only play it once. You’ll wish they hadn’t.'
  ],
  TITAN_g: [
    'Yeon',
    'Mentor and former singer',
    150,
    140,
    'Counts as a Guardian. Once per turn: summon a Rank 1 unit from your hand as an extra summon.',
    ['GU', 'any'],
    'She taught Sori to fight with a fan and still wins every practice bout.'
  ],
  PUPP_g: [
    'Jun, Human Wall',
    'Powered-up Jun',
    120,
    190,
    'Counts as a Guardian. While this is in Guard, your rival can only attack it.',
    ['~Jun', 'unit'],
    'Nobody gets past him. The puppy gets past everybody.'
  ],
  ARIA_g: [
    'Ara, One Night Only',
    'Powered-up Ara',
    140,
    110,
    'When Rift Summoned: return a card from your discard pile to your hand.',
    ['~Ara', 'any'],
    'The whole street went quiet to hear if it was really her.'
  ],
  CREW_g: [
    'Tour Crew, All Hands',
    'Group: Yeon, Daeho, Mok and Jun',
    170,
    180,
    'Counts as a Guardian. It can take any number of hits for teammates each turn.',
    ['GU', 'GU', 'unit'],
    'The show goes on because they say so.'
  ],
  SUN_f: [
    'Siwan',
    'Awards host',
    170,
    120,
    'When this destroys a unit in battle: draw a card.',
    ['ST', 'TK', 'TK'],
    'He opens the winner’s envelope and hears someone whisper for help.'
  ],
  ROAR_f: [
    'Dojin, Section Leader',
    'Powered-up Dojin',
    140,
    100,
    'When Rift Summoned: your other units gain 30 ATK and switch to Strike this turn.',
    ['~Dojin', 'TK'],
    'One shout from him and the back row is the front row.'
  ],
  RIDE_f: [
    'Bora, Riding Big Dubu',
    'Powered-up Bora',
    130,
    130,
    'When Rift Summoned: summon two 20/10 Fan Flag tokens.',
    ['~Bora', 'unit'],
    'The heartbeat got louder. Then it got up.'
  ],
  FULL_f: [
    'Front Row, Full House',
    'Group: the loudest five fans',
    120,
    120,
    'Gains 20 ATK for each other unit you control.',
    ['TK', 'TK', 'TK'],
    'You can’t hear the band. Nobody minds.'
  ],
  ZOOM_b: [
    'Hana, Sugar Rush',
    'Kid Hana after cake',
    20,
    60,
    'Can attack past blockers. Can attack 3 times each turn.',
    ['~Hana', 'any'],
    'She found the birthday cake. All of it.'
  ],
  WAIL_b: [
    'Bom, Maximum Volume',
    'Kid Bom with a karaoke machine',
    20,
    80,
    'When Rift Summoned: deal 20 damage to every opposing unit for each Sleepover unit you control.',
    ['~Bom', 'unit'],
    'Three districts lost power. Nobody blames her.'
  ],
  DREAM_b: [
    'Sori, Bedtime Story',
    'Kid Sori with a very long book',
    10,
    160,
    'Once per turn: put an opposing unit to Sleep until the end of your rival’s next turn.',
    ['~Sori', 'unit'],
    'One more chapter, she says. Nobody has ever made it.'
  ],
  PILE_b: [
    'One Tall Adult, Definitely Real',
    'Group: kid Sori, Hana and Bom',
    0,
    200,
    'Counts as a Guardian. While this is in Guard, your rival can only attack it.',
    ['@b', '@b', '@b'],
    'One ticket, please. For one very normal adult.'
  ],
  CHEF_h: [
    'Taeon, Head Chef',
    'Powered-up Taeon',
    40,
    170,
    'Whenever your rival summons a unit (not a token): Burn 40.',
    ['~Taeon', 'unit'],
    'Every order goes through him.'
  ],
  SKATE_h: [
    'Roan, Roller Skate',
    'Powered-up Roan',
    30,
    150,
    'When Rift Summoned: Burn 20 for each card in your rival’s hand. The first time each turn you Burn your rival: draw a card.',
    ['~Roan', 'any'],
    'Table nine gets a spin. Table ten gets an encore.'
  ],
  STACK_h: [
    'Geon, Triple Stack',
    'Powered-up Geon',
    0,
    240,
    'Counts as a Guardian. At the start of your turn: Burn 60.',
    ['~Geon', 'TK'],
    'Three patties, zero fear, one very proud chef.'
  ],
  RUSH_h: [
    'Night Shift, Rush Hour',
    'Group: all five on the clock',
    40,
    190,
    'When Rift Summoned: Burn 20 for each unit on the field.',
    ['@h', '@h', 'unit'],
    'Forty orders, five idols, one spatula.'
  ],
  AIR: [
    'Live on Air',
    'Group: the studio cast',
    130,
    120,
    'When Rift Summoned: destroy an opposing Stage, Equip, or card in the Rite zone.',
    ['UM', 'any'],
    'And we’re back, with somebody who has been hiding from us.'
  ],
  BATH: [
    'Bathhouse Party',
    'Group: spirits and one regular',
    120,
    130,
    'When Rift Summoned: draw 2 cards.',
    ['EN', 'EN'],
    'Mansu was told this would be a quiet night.'
  ],
  RAPS: [
    'Rap Battle',
    'Duo: Bom and Niko',
    130,
    100,
    'Can attack twice each turn.',
    ['ST', 'ST'],
    'She keeps the beat. He steals the last word. Repeat.'
  ],
  KNIV_k: [
    'Bom',
    'Powered-up Bom',
    130,
    110,
    'When Rift Summoned: deal 30 damage to an opposing unit, three times.',
    ['~Bom', 'any'],
    'One for the beat, one for the rhyme, one because she had one left.'
  ],
  SUNL_g: [
    'First Trio Reunion',
    'Group: Yeon, Ara and Jia',
    130,
    140,
    'When Rift Summoned and at the start of your turn: remove all damage from your units.',
    ['~Family Ties', 'any'],
    'The tape had room for one more song.'
  ],
  EYES_h: [
    'Yul',
    'Powered-up Yul',
    40,
    160,
    'When Rift Summoned: switch all opposing units to Strike until the end of your rival’s next turn, then Burn 20 for each of them.',
    ['~Yul', 'any'],
    'Three customers dropped their trays. One dropped a sword.'
  ],
  FOLK: [
    'Tiger and Magpie',
    'Duo: Dubu and Piri',
    130,
    120,
    'When Rift Summoned: Silence an opposing unit.',
    ['any', 'any'],
    'An old painting, two old friends, one very old argument.'
  ],
  // Masked Ball
  HOST_m: [
    'Taeon, Host of the Ball',
    'Powered-up Taeon',
    160,
    130,
    'When Rift Summoned: put a mask on every other unit, then shuffle yours. Masked units can’t block this.',
    ['mask', 'mask'],
    'House rule number one: nobody shows a face before midnight.'
  ],
  FACE_m: [
    'Sori, No More Hiding',
    'Powered-up Sori',
    140,
    110,
    'When Rift Summoned: reveal all your masked units (not tokens), one after another.',
    ['~Sori', 'any'],
    'She took off the mask and every light in the hall turned gold.'
  ],
  DUET_m: [
    'One Masked Dance',
    'Duo: Sori and Taeon',
    140,
    110,
    'When Rift Summoned: put a mask on an opposing unit. Its owner can’t take it off on their next turn.',
    ['mask', 'unit'],
    'Neither of them asked who the other one was.'
  ],
  LION_m: [
    'Two-Man Lion',
    'Duo: Geon and Niko',
    100,
    140,
    'Counts as a Guardian. When destroyed: summon two Rank 1 Masked Ball units from your discard pile.',
    ['@m', '@m'],
    'Geon is the front. Niko was told he’d be the front.'
  ],
  // Living Paintings
  FIVE_p: [
    'The Whole Screen Wakes Up',
    'Group: everyone on the folding screen',
    180,
    130,
    'If this would be destroyed, discard one of your paintings instead. This stays with 10 HP.',
    ['#', '#', '@p'],
    'Eight panels, nine animals, one very surprised night guard.'
  ],
  RIDE_p: [
    'Dubu, Bubble Pipe',
    'Powered-up painted Dubu',
    130,
    120,
    'When Rift Summoned: summon one of your paintings.',
    ['~Dubu', 'unit'],
    'Long, long ago, when tigers blew bubbles.'
  ],
  MOON_p: [
    'Piri, Portrait Artist',
    'Powered-up painted Piri',
    120,
    100,
    'When Rift Summoned: Hang an opposing unit (not a token or Rift card) in your Rite zone.',
    ['~Piri', 'any'],
    'Hold still. Forever, please.'
  ],
  DRAG_p: [
    'Carp, Finally a Dragon',
    'Powered-up Carp',
    140,
    100,
    'When this destroys a unit in battle: Hang a Living Paintings unit (no Umbral) from your discard pile.',
    ['EN', '#'],
    'Attempt four hundred and thirteen.'
  ],
  // The three starters
  RISE_r: [
    'Sori',
    'Powered-up Sori',
    140,
    110,
    'In Strike, this can attack once more after it destroys a unit.',
    ['~Sori', 'any'],
    'The first note of the day belongs to her.'
  ],
  GLOW_r: [
    'Sori',
    'Powered-up Sori',
    160,
    130,
    'When Rift Summoned: summon a Sori unit from your discard pile.',
    ['@r', '@r', 'any'],
    'No scarf, no gloves, nothing left to hide.'
  ],
  FLOOR_i: [
    'Hana',
    'Powered-up Hana',
    130,
    110,
    'Once per turn: switch an opposing unit to Strike this turn.',
    ['~Hana', 'any'],
    'Soap on the tiles, bubbles in the light, and everybody staring.'
  ],
  HURL_i: [
    'Hana',
    'Powered-up Hana',
    150,
    120,
    'When Rift Summoned: return all opposing units in Strike to their owners’ hands.',
    ['@i', '@i', 'any'],
    'Out. All of you.'
  ],
  AIM_z: [
    'Bom',
    'Powered-up Bom',
    140,
    110,
    'Enters with 2 Rite Counters. Each Rite adds one (up to 3). Once per turn: remove one to deal 60 damage to an opposing unit.',
    ['~Bom', 'any'],
    'Every prize on the wall is hers by now.'
  ],
  BOOM_z: [
    'Bom',
    'Powered-up Bom',
    150,
    120,
    'When Rift Summoned: remove all Rite Counters from your cards. For each, deal 20 damage to every opposing unit.',
    ['@z', '@z', 'any'],
    'She saved the loudest one for last.'
  ]
};
const TOKENS = {
  SPARK_f: ['Plush Dubu', 20],
  WISP_f: ['Light Stick', 10],
  FLARE_f: ['Fan Flag', 20],
  BURG_h: ['Burger', 0, 20],
  DUMMY_m: ['Straw Dummy', 0, 10],
  FRAM_p: ['Empty Frame', 10]
};
// Divine cards: what destroys them if it's true at the end of their player's turn. Printed on its own line.
const WEAKX = {DIVS_k: 'you control no other unit', DIVH_k: 'this is in Guard', DIVB_k: 'your hand is empty'};
const CARDS = Object.create(null); // only cards in here: words every object has, like "constructor", are none, wherever a save gets them from
for (const id in RAW) {
  const [n, role, c, r, a, h, x, line] = RAW[id];
  CARDS[id] = {n, role, line, c, r, a, h, x};
}
for (const id in RITES) {
  const [n, x, stage] = RITES[id];
  CARDS[id] = {n, c: 'RI', x, stage: stage === 1, kind: stage === 1 ? 'stage' : stage || 'rite'};
}
for (const id in CEL) {
  const [n, role, a, h, x, cost, line] = CEL[id];
  CARDS[id] = {n, role, line, c: 'CE', r: 0, a, h, x, cost};
}
for (const id in TOKENS)
  CARDS[id] = {
    n: TOKENS[id][0],
    c: 'TK',
    r: 0,
    a: TOKENS[id][1],
    h: TOKENS[id][2] || 10,
    x: id === 'DUMMY_m' ? 'A token. It never takes off its mask. It can block or be given up.' : 'A token. It can block, attack or be given up.'
  };
// Every card has one title, with the character's name in it. The character is also listed as an archetype (WHO), so one character can have any number of different cards.
const TITLE = {
  SORI_k: 'Lead Singer Sori',
  DIVS_k: 'River Dragon Sori',
  DIVH_k: 'Eclipse Hana',
  DIVB_k: 'Thunder Drum Bom',
  PIKE_k: 'Lead Dancer Hana',
  COUR_k: 'Rapper and Drummer Bom',
  SCOUT_k: 'Kingfisher Courier Piri',
  BROOD_k: 'River Spirit Ryeon',
  LANCE_k: 'Demon Pilot Garam',
  READ_k: 'Raccoon Dog Spirit Dubu',
  CIND_k: 'Water Spirit Mul',
  PIKE_n: 'Word Thief Niko',
  COUR_n: 'Little Sister Dami',
  SCOUT_n: 'Harmony Vocalist Yul',
  LANCE_n: 'Nightglass Leader Taeon',
  ARCH_n: 'Stampede Stopper Geon',
  CIND_n: 'Storm Spirit Biseul',
  NEED_n: 'Golden Rose Tenor Roan',
  HOLL_n: 'Last Sound Keeper Nabi',
  PIKE_g: 'Guitarist Jia',
  COUR_g: 'Bathhouse Regular Mansu',
  SENT_g: 'Indigo Dyer Okhui',
  ARCH_g: 'Voice Doctor Mok',
  KEEP_g: 'Tour Manager Daeho',
  GATE_g: 'Head of Security Jun',
  CIND_g: 'News Anchor Eunbi',
  HOLL_g: 'Sori’s Mother Ara',
  PIKE_f: 'Dance Cover Artist Seul',
  COUR_f: 'First Concert Bora',
  SCOUT_f: 'Concert Vlogger Kiho',
  BROOD_f: 'Fan Chant Leader Miso',
  CAPT_f: 'Number One Fan Dojin',
  LANCE_f: 'Talk Show Host Nari',
  CIND_f: 'Game Show Host Pyo',
  NEED_f: 'Game Show Cohost Taesu',
  PIKE_b: 'Hula Hoop Champion Hana',
  COUR_b: 'Pots and Pans Bom',
  BROOD_b: 'Living Room Star Sori',
  GATE_b: 'Pillow Fort General Sori',
  CIND_b: 'Hide and Seek Hana',
  HOLL_b: 'Big Tantrum Bom',
  CHIM_k: 'Skylark Leader Sori',
  MOON_k: 'Full Moon Hana',
  GREAT_k: 'Great Spirit Dubu',
  TRIO_k: 'Skylark Back to Back',
  HARV_n: 'Demon King Muyeol',
  GLASS_n: 'Broken Mirror Taeon',
  THUN_n: 'Thunderhead Biseul',
  FIVE_n: 'Nightglass Last Song',
  TITAN_g: 'Sori’s Teacher Yeon',
  PUPP_g: 'Human Wall Jun',
  ARIA_g: 'One Night Only Ara',
  CREW_g: 'Tour Crew All Hands',
  SUN_f: 'Awards Host Siwan',
  ROAR_f: 'Section Leader Dojin',
  RIDE_f: 'Bora Rides Big Dubu',
  FULL_f: 'Front Row Full House',
  ZOOM_b: 'Sugar Rush Hana',
  WAIL_b: 'Maximum Volume Bom',
  DREAM_b: 'Bedtime Story Sori',
  PILE_b: 'One Tall Adult',
  PIKE_h: 'Fry Cook Niko',
  COUR_h: 'New Hire Yul',
  BROOD_h: 'Burger Flipper Geon',
  NEED_h: 'Cashier Roan',
  LANCE_h: 'Grill Master Taeon',
  CIND_h: 'Drive-Thru Yul',
  HOLL_h: 'Grease Fire Niko',
  CHEF_h: 'Head Chef Taeon',
  SKATE_h: 'Roller Skate Roan',
  STACK_h: 'Triple Stack Geon',
  RUSH_h: 'Night Shift Rush Hour',
  PATT_k: 'Sori Shows Her Stripes',
  SWAP_k: 'Hana Cuts In',
  KNIV_k: 'Knife Storm Bom',
  BACK_n: 'Geon Gets Back Up',
  MIC_n: 'Niko Sings It Too',
  DRIL_g: 'Yeon Strikes First',
  COPY_f: 'Seul’s Perfect Copy',
  SURF_f: 'Kiho’s Crowd Surf',
  DRES_b: 'Dress-Up Hana',
  BOO_b: 'Blanket Ghost Sori',
  FOOD_h: 'Food Fight Niko',
  EYES_h: 'Bangs Up Yul',
  POT: 'Dubu Knocks It Over',
  SUSS: 'Magpie Thief Piri',
  STARE: 'Dubu Stares Them Down',
  PLUG: 'Daeho Pulls the Plug',
  BREAK: 'Nari Cuts to Commercial',
  TONIC: 'Mok’s Strong Tonic',
  // Masked Ball
  PIKE_m: 'Mask-Popping Geon',
  COUR_m: 'Fool’s Mask Niko',
  SCOUT_m: 'Mask Under Mask Yul',
  BROOD_m: 'Silent Bride Sori',
  LANCE_m: 'Two-Faced Noble Taeon',
  ARCH_m: 'Party Crasher Hana',
  SENT_m: 'Mocking Servant Bom',
  NEED_m: 'Guess Who, Roan',
  GATE_m: 'Definitely Not Dubu',
  CIND_m: 'Dress Code Piri',
  HOLL_m: 'Master of Ceremonies Daeho',
  HOST_m: 'Host of the Ball Taeon',
  FACE_m: 'No More Hiding Sori',
  DUET_m: 'One Masked Dance',
  LION_m: 'Two-Man Lion',
  // The three starters
  JOG_r: 'Sori Takes the Stairs',
  LAMP_r: 'Sori Lights the Lantern',
  WARM_r: 'Sori Warms Up',
  HUM_r: 'Sori Hums Along',
  ROOST_r: 'Rooster on Guard',
  SCARF_r: 'Sori Loosens Her Scarf',
  PARRY_r: 'Sori Was Already Awake',
  CART_i: 'Hana Rides the Laundry Cart',
  COIN_i: 'Hana Finds a Coin',
  SLIDE_i: 'Hana Slides In on Socks',
  LOST_i: 'Hana Checks the Lost and Found',
  GRAN_i: 'Granny Runs This Place',
  PRESS_i: 'Hana Irons Out a Problem',
  WRONG_i: 'Hana Spins It Around',
  HOP_z: 'Bom Hops the Fence',
  NOTE_z: 'Bom Finds a Clean Page',
  TOSS_z: 'Bom Never Misses',
  PAGE_z: 'Bom Reads It Back',
  TURT_z: 'Lifeguard Turtle',
  BULL_z: 'Bom Hits the Bullseye',
  PRIZE_z: 'Bom in the Prize Box',
  RISE_r: 'First Light Sori',
  GLOW_r: 'Sori Greets the Sun',
  FLOOR_i: 'Hana Takes the Floor',
  HURL_i: 'Hana Empties the Machine',
  AIM_z: 'Bom Owns the Booth',
  BOOM_z: 'Bom’s Grand Finale',
  // Living Paintings
  PIKE_p: 'Cross-Eyed Dubu',
  SCOUT_p: 'Breaking News Piri',
  READ_p: 'Moon Rabbit Mixes the Paint',
  BROOD_p: 'Crane Gives a Lift',
  COUR_p: 'Carp Tries Again',
  SENT_p: 'Haetae Eats the Fire',
  GATE_p: 'Turtle on Moving Day',
  LANCE_p: 'Deer Between Two Frames',
  CIND_p: 'Dubu Behind the Screen',
  HOLL_p: 'The Eyes Follow You',
  FIVE_p: 'The Whole Screen Wakes Up',
  RIDE_p: 'Dubu Blows Bubbles',
  MOON_p: 'Piri Paints Your Portrait',
  DRAG_p: 'Carp Becomes a Dragon'
};
for (const id in CARDS) {
  const has = o => Object.keys(o).filter(a => o[a].split(' ').includes(id));
  CARDS[id].who = has(WHO);
  CARDS[id].t = [...has(LINEUP), ...CARDS[id].who];
}
for (const id in CARDS) {
  const c = CARDS[id],
    n = TITLE[id] || c.n;
  CARDS[id] = {
    id,
    n,
    w: n,
    v: '',
    c: c.c,
    r: c.r,
    a: c.a,
    h: c.h,
    x: c.x,
    cost: c.cost,
    role: c.role,
    line: c.line,
    weak: WEAKX[id] && `If ${WEAKX[id]} at the end of your turn, destroy this.`,
    kind: c.kind,
    stage: c.stage,
    who: c.who,
    t: c.t
  };
}
// Units that always enter the field behind a mask: face-down in the unit zone, in Guard. MASK stands in for a hidden one wherever its name must not show.
const MASKED = new Set('PIKE_m COUR_m SCOUT_m BROOD_m LANCE_m ARCH_m SENT_m NEED_m GATE_m DUMMY_m'.split(' '));
Object.defineProperty(CARDS, 'MASK', {
  value: {id: 'MASK', n: 'Masked guest', w: 'Masked guest', v: '', c: 'EN', r: 1, a: 30, h: 40, x: 'Nobody knows who this is.', who: [], t: []}
});
const DECKS = {
  combo: {
    n: 'Skylark',
    plan: 'Chain summons together, then swap your team for Rift cards.',
    l: 'PIKE3 COUR3 SCOUT3 BROOD3 LANCE2 READ3 SORI2 CIND3 PASS3 STITCH2 ROOF2 RESO3 SMASH1 CIND_f2 AGAIN1 CHECK1 HUSH2 AGENT1',
    rifts: ['CHIM_k', 'MOON_k', 'GREAT_k', 'TRIO_k', 'BATH', 'RAPS']
  },
  umbral: {
    n: 'Nightglass',
    plan: 'Fill your discard pile, hide Umbrals and call the demon king.',
    l: 'PIKE3 COUR3 SCOUT2 LANCE3 ARCH2 CIND3 NEED3 HOLL2 HALL3 WALLS2 SHARD2 STEAL2 PASS3 SMASH1 CONC1 AGAIN1 STORM1 AGENT1 CIND_f1 HOLL_g1',
    rifts: ['HARV_n', 'GLASS_n', 'THUN_n', 'FIVE_n', 'RAPS', 'SKATE_h']
  },
  guard: {
    n: 'Tour Crew',
    plan: 'Hold the line, hit back from Guard and replace whoever falls.',
    l: 'PIKE3 COUR3 SENT3 ARCH3 KEEP3 GATE2 CIND3 HOLL3 DOOR3 CASES1 VEST1 SMASH3 PASS2 AGAIN1 DRIL2 STORM2 AGENT2',
    rifts: ['TITAN_g', 'PUPP_g', 'ARIA_g', 'CREW_g', 'AIR', 'RAPS']
  },
  swarm: {
    n: 'Front Row',
    plan: 'Fill the stage with fans and get everyone singing.',
    l: 'PIKE3 COUR3 SCOUT3 BROOD3 CAPT3 LANCE1 CIND3 NEED3 TORCH3 CRY3 SHOW3 CHANT1 ASH1 SMASH2 AGAIN1 HUSH2 BREAK1 AGENT1',
    rifts: ['SUN_f', 'ROAR_f', 'RIDE_f', 'FULL_f', 'RAPS', 'AIR']
  },
  baby: {
    n: 'Sleepover',
    plan: 'Put the big units to sleep, then sneak right past them.',
    l: 'PIKE2 COUR3 BROOD3 GATE2 CIND3 HOLL2 NAP3 PLAY3 CRIB3 HANDS3 BOOST3 CROSS1 SMASH2 ASH1 CONC2 AGAIN1 HUSH1 CIND_f1 AGENT1',
    rifts: ['ZOOM_b', 'WAIL_b', 'DREAM_b', 'PILE_b', 'BATH', 'RAPS']
  },
  burn: {
    n: 'Night Shift',
    plan: 'Nobody here hits hard. Hide behind Burgers and Burn your rival down.',
    l: 'PIKE3 COUR3 BROOD3 NEED3 LANCE2 CIND3 HOLL2 MEAL3 PEPPER1 DINER3 SAUCE2 HAT2 HOLL_g2 CIND_g1 PASS2 ASH1 AGAIN1 STORM2 AGENT1',
    rifts: ['CHEF_h', 'SKATE_h', 'STACK_h', 'RUSH_h', 'BATH', 'CREW_g']
  },
  mask: {
    n: 'Masked Ball',
    plan: 'Hide everyone behind a mask and let your rival guess who to attack.',
    l: 'PIKE3 COUR3 BROOD3 LANCE2 ARCH3 SENT3 NEED2 GATE1 CIND2 HOLL1 BALL3 CIRCLE2 GUESS2 STRAW1 MIDNT3 SCOUT1 PASS1 HOLL_g1 HUSH2 AGAIN1',
    rifts: ['HOST_m', 'FACE_m', 'DUET_m', 'LION_m', 'AIR', 'RAPS']
  },
  paint: {
    n: 'Living Paintings',
    plan: 'Whoever falls hangs on your wall. Call them back, or save up for the big one.',
    l: 'PIKE3 SCOUT3 READ3 BROOD3 COUR3 SENT2 GATE1 LANCE1 CIND3 HOLL1 FRAME3 COAT1 GALL1 SPLAT1 OUT1 PASS3 HOLL_g3 AGENT1 STORM1 CIND_f1 SMASH1',
    rifts: ['FIVE_p', 'RIDE_p', 'MOON_p', 'DRAG_p', 'BATH', 'RAPS']
  },
  // Grown out of the three decks the story starts with (START in story.js)
  dawn: {
    n: 'Dawn Patrol',
    plan: 'Make one Sori strong and hit hard. When she falls, she gets back up.',
    l: 'JOG3 LAMP3 WARM2 HUM2 ROOST3 SCARF3 PARRY3 BLADE2 RAMP2 FEET2 BROOD_b1 GATE_b1 HOLL_g3 CIND_k1 PASS2 AGAIN1 SMASH1 ASH1 HUSH2 STORM1 AGENT1',
    rifts: ['RISE_r', 'GLOW_r', 'CHIM_k', 'DREAM_b', 'FOLK', 'RAPS']
  },
  spin: {
    n: 'Spin Cycle',
    plan: 'Push your rival’s units out of the way, then walk right through.',
    l: 'CART3 COIN3 SLIDE3 LOST2 GRAN3 PRESS3 WRONG2 POLE1 SUDS2 SHAKE2 CIND_b2 PIKE_k1 DRES_b1 ARCH_m1 HOLL_g2 CIND_k1 PASS2 AGAIN1 SMASH1 HUSH2 AGENT2',
    rifts: ['FLOOR_i', 'HURL_i', 'MOON_k', 'ZOOM_b', 'FOLK', 'RAPS']
  },
  pier: {
    n: 'Sunny Pier',
    plan: 'Every Rite puts counters on your cards. Keep them for power or spend them on big throws.',
    l: 'HOP3 NOTE3 TOSS3 PAGE2 TURT3 BULL3 PRIZE3 BELT2 BOOTH2 RAIN3 COUR_b2 HOLL_b1 HOLL_g2 CIND_k1 PASS3 CIND_f2 STORM1 TONIC1',
    rifts: ['AIM_z', 'BOOM_z', 'KNIV_k', 'WAIL_b', 'RAPS', 'BATH']
  }
};
// A ready-made deck to copy in the deck builder: Skylark and Sleepover together, built to call the divine cards. In tests it wins about half its games against the six starter decks.
const DIVINE = {
  list: 'PIKE_k3 COUR_k3 SORI_k3 SCOUT_k2 PIKE_b2 COUR_b3 BROOD_b3 GATE_b3 CIND_b2 HOLL_b2 PLAY2 PASS3 ROOF2 STITCH2 CROSS1 ASH2 SMASH1 AGAIN1'
    .split(' ')
    .flatMap(w => Array(+w.slice(-1)).fill(w.slice(0, -1))),
  rifts: ['TRIO_k', 'CHIM_k', 'MOON_k', 'DIVS_k', 'DIVH_k', 'DIVB_k']
};
// Two shields. The first breaks at 320 HP and opens the Rift. The last one breaks at 80 HP, stops the hit and gives 2 cards.
const MAXHP = 400,
  LIMITS = [80, 320],
  SHIELDS = LIMITS.length,
  ZONES = 5,
  MZONES = 5; // 5 spaces in the unit zone, 5 in the Rite zone behind it

let E = null; // event list; null while the computer is thinking ahead
let SRC = null; // the card whose effect is happening right now
const emit = e => {
  if (E) {
    if (SRC && !e.src) e.src = SRC;
    E.push(e);
  }
};
const by = (src, f) => {
    const k = SRC;
    SRC = src;
    try {
      return f();
    } finally {
      SRC = k;
    }
  },
  card = u => ({uid: u.uid, id: u.id, p: u.p});
// A unit's effect starts: the screen lights it up first.
const fire = (u, f) =>
  by(card(u), () => {
    emit({k: 'use', uid: u.uid, id: u.id, p: u.p, soft: 1});
    return f();
  });
const half = x => Math.ceil(Math.floor(x / 2) / 10) * 10,
  cap = n => n[0].toUpperCase() + n.slice(1);
// Each unit keeps a link to its card (k), so the computer player doesn't have to look it up every time.
const C = u => (u.k && u.k.id === u.id ? u.k : CARDS[u.id]),
  isTk = u => C(u).c === 'TK',
  isR = u => C(u).c === 'CE',
  live = u => !u.fd && !u.neg;
const WALLS = {TITAN_g: 1, PUPP_g: 1, GREAT_k: 1, CREW_g: 1, PILE_b: 1, STACK_h: 1, LION_m: 1},
  isGu = u => C(u).c === 'GU' || !!WALLS[u.id] || u.eq === 'VEST';
// Every type has one position: Strikers in Strike, Enchanters and tokens in Balance, Guardians and Umbrals in Guard. A Rift card keeps the one picked when it arrives (hm): Strike or Guard.
// Only effects move a unit, and it goes back at the end of the turn unless the effect lasts longer (till).
const HOMEST = {ST: 0, EN: 1, TK: 1, GU: 2, UM: 2, CE: 0},
  homeId = id => HOMEST[CARDS[id].c],
  homeOf = u => (u.eq === 'VEST' ? 2 : (u.hm ?? homeId(u.id)));
const setPos = (s, u, st, till) => {
  u.st = st;
  u.till = till || s.t;
  emit({k: 'turn', uid: u.uid, st});
};
// Every unit, player and game has the same fields in the same order, which keeps the computer player's copying fast. `used` is shared between copies, so mark() replaces it instead of changing it.
const cu = u => ({
  uid: u.uid,
  id: u.id,
  p: u.p,
  own: u.own,
  st: u.st,
  fd: u.fd,
  atkd: u.atkd,
  cov: u.cov,
  sav: u.sav,
  arr: u.arr,
  neg: u.neg,
  enc: u.enc,
  ret: u.ret,
  bk: u.bk,
  eq: u.eq,
  eqo: u.eqo,
  dmg: u.dmg,
  hits: u.hits,
  tmp: u.tmp,
  till: u.till,
  nap: u.nap,
  hm: u.hm,
  ct: u.ct,
  pt: u.pt,
  jmp: u.jmp,
  kn: u.kn,
  rc: u.rc,
  end: u.end,
  k: u.k
});
const cus = a => {
  const n = a.length,
    r = [];
  for (let i = 0; i < n; i++) r.push(cu(a[i]));
  return r;
};
const cq = q => ({
  d: q.d,
  n: q.n,
  face: q.face,
  hp: q.hp,
  nb: q.nb,
  hand: q.hand.slice(),
  deck: q.deck.slice(),
  grave: q.grave.slice(),
  f: cus(q.f),
  rifts: q.rifts.slice(),
  stage: q.stage,
  m: cus(q.m),
  ns: q.ns,
  set: q.set,
  rs: q.rs,
  bd: q.bd,
  sc: q.sc,
  lost: q.lost || 0,
  used: q.used,
  done: q.done
});
const clone = s => ({
  p: [cq(s.p[0]), cq(s.p[1])],
  t: s.t,
  cur: s.cur,
  first: s.first,
  win: s.win,
  uid: s.uid,
  noatk: s.noatk,
  seed: s.seed,
  dr: s.dr
});
const mark = (q, k) => {
  q.used = {...q.used, [k]: 1};
};
const rnd = (s, n) => {
  s.seed = (s.seed * 48271) % 2147483647;
  return s.seed % n;
};
function shuffle(s, a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(s, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const find = (s, id) => {
  for (const q of s.p) {
    for (const u of q.f) if (u.uid === id) return u;
    for (const u of q.m) if (u.uid === id) return u;
  }
  return null;
};
// The Rite zone holds hidden Umbrals (fd) and Continuous cards (ct).
const hasC = (q, id) => q.m.some(u => u.ct && u.id === id),
  countC = (q, id) => {
    let n = 0;
    for (const u of q.m) if (u.ct && u.id === id) n++;
    return n;
  },
  traps = q => q.m.filter(u => u.fd);
// Living Paintings. A unit that says "When destroyed: Hang this" goes to its owner's Rite zone as a painting. If the zone is full it goes to the discard pile like any other card.
const HANG = {PIKE_p: 1, SCOUT_p: 1, READ_p: 1, BROOD_p: 1, COUR_p: 1, SENT_p: 1, GATE_p: 1, LANCE_p: 1},
  paints = q => q.m.filter(u => u.pt),
  countP = q => {
    let n = 0;
    for (const u of q.m) if (u.pt) n++;
    return n;
  },
  isPic = (c, i) => !!HANG[i], // what a card may Hang from a deck or a discard pile
  hang = (s, p, id, o) => put(s, p, id, 0, {pt: true, ...o});
const EQ = {PIN: 30, SHARD: 20, TOWEL: 30, PHONES: 30, BLADE: 30, POLE: 20, BELT: 30};
// Crawlers can attack directly past blockers.
const sleeps = id => inA(id, 'b') && CARDS[id].a != null,
  CRAWL = {PIKE_b: 1, COUR_b: 1, ZOOM_b: 1, DRES_b: 1},
  crawls = u => !!CRAWL[u.id] && !u.neg,
  MULTI = {RAPS: 2, ZOOM_b: 3};
const nap = (s, u, till = s.t + 1) => {
  emit({k: 'sleep', uid: u.uid, id: u.id});
  setPos(s, u, 2, till);
  u.nap = till;
};
function atkOf(s, u) {
  let a = C(u).a + u.tmp;
  if (u.fd) return a;
  const q = s.p[u.p],
    id = u.id;
  if (u.eq) a += u.eq === 'BOOST' ? (sleeps(id) ? 50 : 20) : EQ[u.eq] || 0;
  if (sleeps(id)) {
    const n = countC(q, 'HANDS');
    if (n && q.f.filter(w => !w.fd && sleeps(w.id)).length > 2) a += 20 * n;
  }
  if (isTk(u)) a += 10 * countC(q, 'CHANT');
  if (q.stage === 'HONM' && q.nb < SHIELDS) a += 30;
  if (q.stage === 'RAMP' && inA(id, 'r')) a += 20;
  if (q.stage === 'BOOTH' && q.sc && inA(id, 'z')) a += 10 * q.sc;
  if (!u.neg) {
    if (id === 'PIKE_f') a += 10 * (q.f.length - 1);
    else if (id === 'PIKE_p') a += 20 * countP(q);
    else if (id === 'FULL_f') a += 20 * (q.f.length - 1);
    else if (id === 'SCARF_r') a += q.nb < SHIELDS ? 30 : 0;
    else if (id === 'ROOST_r') a += q.f.some(w => w !== u && !w.fd && inA(w.id, 'r')) ? 20 : 0;
    else if (id === 'LANCE_n') a += 10 * q.grave.filter(i => CARDS[i].c === 'UM').length;
    else if (id === 'PIKE_g') {
      if (q.f.some(w => w !== u && !w.fd && w.st === 2)) a += 30;
    } else if (id === 'GATE_g' && u.st === 0) a += 60;
    else if (id === 'COPY_f') {
      let m = 0; // two copies facing each other leave each other out
      for (const w of s.p[1 - u.p].f) if (!w.fd && w.id !== 'COPY_f') m = Math.max(m, atkOf(s, w));
      a += m;
    }
  }
  for (const w of q.f) if (w.id === 'CAPT_f' && w !== u && live(w)) a += 20;
  return a;
}
const hpOf = (s, u) =>
  C(u).h +
  (u.id === 'TURT_z' && u.rc && !u.neg ? 20 * u.rc : 0) +
  (u.eq === 'VEST' || u.eq === 'HAT' ? 40 : 0) +
  (isTk(u) ? 10 * countC(s.p[u.p], 'CHANT') : 0);

/* ---- choices: the engine asks, and whoever is playing answers ---- */
let CH = null;
class Ask {
  constructor(o) {
    Object.assign(this, o);
  }
}
function choose(s, p, kind, opts, text, opt, info = {}) {
  if (!opts.length) return null;
  if (opts.length === 1 && !opt) return opts[0];
  if (CH && CH.i < CH.ans.length) return CH.ans[CH.i++];
  if (CH && CH.ask)
    throw new Ask({
      p,
      kind,
      opts,
      text,
      opt,
      info,
      cards: opts.map(i => (typeof i === 'number' && kind !== 'stance' ? find(s, i) : null)).filter(Boolean)
    });
  return auto(s, p, kind, opts, info);
}
const uniq = a => [...new Set(a)],
  pickCard = (s, p, kind, from, pred, text, opt) => choose(s, p, kind, uniq(from.filter(i => pred(CARDS[i], i))), text, opt);
const take = (a, x) => {
  const i = a.indexOf(x);
  if (i >= 0) a.splice(i, 1);
  return i >= 0;
};

function newGame(d0, d1, first, seed) {
  const s = {p: [], t: 1, cur: first, first, win: -1, uid: 1, noatk: false, seed: seed || 1 + Math.floor(Math.random() * 2e9), dr: 0};
  for (const d of [d0, d1])
    s.p.push({
      d,
      n: DECKS[d].n,
      face: DECKS[d].rifts[0] || DECKS[d].list[0],
      hp: MAXHP,
      nb: SHIELDS,
      hand: [],
      deck: shuffle(s, listOf(d)),
      grave: [],
      f: [],
      rifts: DECKS[d].rifts.slice(),
      stage: null,
      m: [],
      ns: 0,
      set: 0,
      rs: 0,
      bd: 0,
      lost: 0, // HP lost during the rival’s last turn
      used: {},
      done: {}
    });
  for (let i = 0; i < 5; i++) {
    draw(s, 0);
    draw(s, 1);
  }
  return s;
}
function listOf(k) {
  if (DECKS[k].list) return DECKS[k].list.slice();
  return DECKS[k].l.split(' ').flatMap(w => {
    const id = w.slice(0, -1);
    return Array(+w.slice(-1)).fill(CARDS[id] ? id : id + '_' + TAG[k]);
  });
}
function draw(s, p) {
  const q = s.p[p];
  if (s.win >= 0) return;
  if (!q.deck.length) {
    s.win = 1 - p;
    emit({k: 'deckout', p});
    return;
  }
  const id = q.deck.pop();
  q.hand.push(id);
  emit({k: 'draw', p, id});
}
function put(s, p, id, st, o) {
  const q = s.p[p],
    mk = MASKED.has(id) && !(o && o.pt),
    back = !mk && o && (o.fd || o.ct || o.pt);
  if (back ? q.m.length >= MZONES : q.f.length >= ZONES) return null;
  if (mk) st = 2;
  else if (st == null) st = homeId(id);
  const u = cu({
    k: CARDS[id],
    uid: s.uid++,
    id,
    p,
    own: p,
    st,
    fd: false,
    atkd: false,
    cov: false,
    sav: false,
    arr: true,
    neg: false,
    enc: 0,
    ret: false,
    bk: 0,
    eq: null,
    dmg: 0,
    hits: null,
    tmp: 0,
    ...o,
    kn: 0,
    ...(mk && {fd: true})
  });
  (back ? q.m : q.f).push(u);
  emit({k: 'enter', uid: u.uid, ...face(s, u), p, fd: u.fd, ct: u.ct, mask: mk, pt: u.pt, from: o && o.pt ? o.from : undefined, st});
  return u;
}
/* ---- masks ---- */
// A masked unit is face-down (fd) in the unit zone, in Guard. kn: the rival has seen who it is (until the masks are shuffled).
// Events never carry its name in id: that says MASK, and the real one is in sec, for its owner's screen only.
// blind: the computer is thinking ahead, and this is a card of the rival it hasn't seen. What it already answered really happened, so there it may look.
const blind = u => SEE >= 0 && u.p !== SEE && u.fd && !u.kn && !(CH && CH.i < CH.ans.length);
const masked = q => q.f.filter(u => u.fd),
  face = (s, u) => (u.fd && !u.kn && s.p[u.p].f.includes(u) ? {id: 'MASK', sec: u.id} : {id: u.id}),
  forEyes = (ev, p) => ev.map(e => (e.sec && e.p !== p ? (({sec, ...r}) => r)(e) : e));
// Puts a mask on a face-up unit. It wipes away damage, gains, Equips and Silence. lock: the turn until which nobody can take it off.
function hide(s, u, lock) {
  if (u.eq) {
    emit({k: 'eqoff', uid: u.uid, id: u.eq});
    s.p[u.eqo].grave.push(u.eq);
    u.eq = null;
  }
  Object.assign(u, {fd: true, st: 2, arr: true, kn: 1, dmg: 0, tmp: 0, neg: false, enc: 0, till: 0, jmp: 0, nap: lock || 0});
  emit({k: 'mask', uid: u.uid, id: u.id, p: u.p});
}
// The faces move, the spaces stay: only who is behind which mask changes.
function mix(s, p) {
  const m = masked(s.p[p]).filter(u => !u.ret);
  if (m.length < 2) return;
  const f = shuffle(
    s,
    m.map(u => [u.id, u.k, u.own, u.hm, u.sav, u.hits]) // what somebody already did this turn goes with the face
  );
  m.forEach((u, i) => {
    [u.id, u.k, u.own, u.hm, u.sav, u.hits] = f[i];
    u.kn = 0;
  });
  emit({k: 'mix', p, uids: ids(m), id: 'MASK', sec: m.map(u => u.id)});
}
// The mask comes off. x: the attacker, if an attack did it. Otherwise its owner did, and that counts as summoning it.
function unmask(s, u, x) {
  if (CH && blind(u)) swap(u, 'MASK'); // an answer to a card that is only about to take the mask off
  u.fd = false;
  u.kn = 0;
  u.st = x ? 2 : homeOf(u);
  emit({k: 'flip', uid: u.uid, id: u.id, p: u.p, st: u.st, mask: 1});
  if (!x) arrive(s, u.p, u, 'mask');
}
// Midnight Ball: when a mask falls, the next guest walks in.
function nextGuest(s, p) {
  const q = s.p[p],
    ok = (c, i) => c.r === 1 && MASKED.has(i);
  if (SEE >= 0 && SEE !== p && !(CH && CH.i < CH.ans.length)) return; // the computer can't count on what is in the other hand
  if (q.stage !== 'BALL' || s.win >= 0 || q.used.ball || q.f.length >= ZONES || !has(q.hand, ok)) return;
  by({id: 'BALL', p, at: 'stage'}, () => {
    const i = pickCard(s, p, 'field', q.hand, ok, 'Midnight Ball: summon the next guest from your hand?', true);
    if (!i) return;
    mark(q, 'ball');
    emit({k: 'stagefx', p, id: 'BALL'});
    take(q.hand, i);
    special(s, p, i, null, 'hand');
  });
}
const GROUPS = ['Girl Group', 'Boy Group'];
// Straw Dummies stay behind their masks. Anybody else's tokens can take theirs off like every unit.
const canShow = (s, u) => u.fd && !u.arr && u.id !== 'DUMMY_m' && s.t > (u.nap || 0);
// Takes control of an opposing unit until the end of the turn. False if there is no space for it. bk: the side it goes back to (0: none, 1 or 2),
// which is not always its owner's: a traded unit goes back to whoever got it in the trade.
function charm(s, p, u) {
  if (s.p[p].f.length >= ZONES) return false;
  s.p[1 - p].f = s.p[1 - p].f.filter(w => w !== u);
  if (!u.ret) u.bk = 2 - p;
  u.p = p;
  u.ret = true;
  u.atkd = u.arr = false;
  u.enc = 0;
  s.p[p].f.push(u);
  emit({k: 'steal', uid: u.uid, p});
  return true;
}
// A hidden Umbral flips over and moves from the Rite zone into the unit zone. If there is no space it is used up instead.
// What an Umbral costs you, printed on the card. NORIFT: never pays for a Rift card, also not from the unit zone. SPENT: after its answer it is destroyed instead of summoned
// (you can still summon it yourself from the Rite zone, then it is a decent unit). FLEET: gone at the end of the turn. GIFT: it joins the rival
const NORIFT = new Set('CIND_k CIND_g HOLL_g POT AGENT'.split(' ')),
  SPENT = new Set(['CIND_f', 'NEED_f']),
  FLEET = new Set(['CIND_b']),
  GIFT = new Set(['MIX']),
  HIDDEN = new Set(); // Rift cards that may be paid with hidden Umbrals, if their words say so
// answer: it has just triggered. Otherwise its owner summons it
function reveal(s, u, answer) {
  const q = s.p[u.p];
  q.m = q.m.filter(x => x !== u);
  u.fd = false;
  u.st = 2;
  if (answer && GIFT.has(u.id) && s.p[1 - u.p].f.length < ZONES) {
    u.p = 1 - u.p;
    s.p[u.p].f.push(u);
    emit({k: 'flip', uid: u.uid, id: u.id, p: u.p});
    return true;
  }
  if (answer && FLEET.has(u.id)) u.end = 1;
  // no space over there for a GIFT: it is used up, so its price is never skipped
  if (!(answer && (SPENT.has(u.id) || GIFT.has(u.id))) && q.f.length < ZONES) {
    q.f.push(u);
    emit({k: 'flip', uid: u.uid, id: u.id, p: u.p});
    return true;
  }
  q.grave.push(u.id);
  emit({k: 'spent', uid: u.uid, id: u.id, p: u.p});
  return false;
}
const token = (s, p, id, n, st) => {
  const r = [];
  for (let i = 0; i < n; i++) r.push(put(s, p, id, st));
  return r.filter(Boolean);
};
// Takes a card off the field. to: 'grave', 'hand', 'deck' (on top) or 'die' (destroyed, so "when destroyed" effects happen)
function leave(s, u, to, battle) {
  const q = s.p[u.p];
  if (!q.f.includes(u) && !q.m.includes(u)) return;
  if (blind(u)) swap(u, 'MASK'); // the computer doesn't know what it is about to break, so it can't pick the better one
  const who = to === 'hand' || to === 'deck' ? face(s, u) : {id: u.id}; // back in the hand it stays a secret, in the discard pile everybody sees it
  q.f = q.f.filter(x => x !== u);
  q.m = q.m.filter(x => x !== u);
  emit({k: to === 'hand' || to === 'deck' ? 'bounce' : 'die', uid: u.uid, ...who, p: u.p, own: u.own, why: to});
  const o = s.p[u.own],
    on = live(u);
  if (isR(u)) {
    if (to === 'hand') o.rifts.push(u.id);
  } else if (on && (to === 'die' ? HANG[u.id] : to === 'grave' && u.id === 'COUR_p') && !u.pt && o.m.length < MZONES)
    hang(s, u.own, u.id, {from: u.uid});
  else if (!isTk(u)) (to === 'hand' ? o.hand : to === 'deck' ? o.deck : o.grave).push(u.id);
  const eq = u.eq;
  if (eq) {
    u.eq = null;
    const back = eq === 'BLADE' && to === 'die' && inA(u.id, 'Sori'); // Sunrise Sword waits for the next Sori
    s.p[u.eqo][back ? 'hand' : 'grave'].push(eq);
    if (back) emit({k: 'search', p: u.eqo, id: eq, from: 1});
    if (to === 'die' && eq === 'TOWEL') by({id: eq, p: u.eqo, at: 'grave'}, () => token(s, u.eqo, 'WISP_f', 1));
  }
  if (to === 'die' && on && s.win < 0 && FX[u.id]?.die)
    by({id: u.id, p: u.own, uid: u.uid, at: 'grave'}, () => {
      emit({k: 'use', id: u.id, uid: u.uid, p: u.own, soft: 1, at: 'grave'});
      FX[u.id].die(s, u.own, u, battle);
    });
}
// The Whole Screen Wakes Up: a painting falls instead, and it stays with 10 HP.
const spared = (s, u) => {
  if (u.id !== 'FIVE_p' || !live(u) || !countP(s.p[u.p])) return false;
  const t = wallPick(s, u.p, 'Choose a painting to discard instead.', {spend: 1});
  by(card(u), () => leave(s, t, 'grave'));
  u.dmg = hpOf(s, u) - 10;
  emit({k: 'note', uid: u.uid, t: 'Holds on'});
  return true;
};
const kill = (s, u) => spared(s, u) || leave(s, u, 'die');
function harm(s, u, n) {
  u.dmg += n;
  emit({k: 'hit', uid: u.uid, n});
  if (u.dmg >= hpOf(s, u)) kill(s, u);
}
function hurt(s, p, d, why) {
  const q = s.p[p];
  if (d <= 0 || s.win >= 0) return false;
  if (q.bd) {
    emit({k: 'safe', p});
    return false;
  } // after the last shield breaks, you are safe for the rest of the turn
  const was = q.hp;
  q.hp = Math.max(0, q.hp - d);
  let broke = false;
  const open = q.nb === SHIELDS && q.hp <= LIMITS[1];
  if (open) {
    q.nb--;
    broke = true;
  } // the first shield lets the rest of the hit through
  if (q.nb === 1 && q.hp <= LIMITS[0]) {
    q.hp = LIMITS[0];
    q.nb = 0;
    q.bd = 1;
    broke = true;
  } // the last shield stops it
  if (s.cur !== p) q.lost = (q.lost || 0) + was - q.hp;
  emit({k: 'hp', p, n: was - q.hp, broke, both: open && !q.nb, why, left: q.nb});
  if (!q.hp) s.win = 1 - p;
  else {
    if (open) emit({k: 'open', p});
    if (q.bd)
      by(null, () => {
        for (let i = 0; i < 2 && q.deck.length; i++) draw(s, p); // the shield's own cards never run you out
      });
  }
  return true;
}
// Night Shift cards hurt the rival directly. p is the player dealing the effect damage.
const NIGHT = new Set(LINEUP['Night Shift'].split(' ').filter(i => CARDS[i].a != null)),
  crewed = (s, p) => {
    let n = 0;
    for (const u of s.p[p].f) if (!u.fd && NIGHT.has(u.id)) n++;
    return n;
  },
  // everybody in a unit zone, behind a mask too. A crew only counts who it can see.
  onField = s => {
    let n = 0;
    for (const q of s.p) n += q.f.length;
    return n;
  };
// Secret Sauce adds to all effect damage, and a Guardian in Guard halves it.
function scorch(s, p, n, quiet) {
  const o = s.p[1 - p],
    q = s.p[p];
  if (n <= 0 || s.win >= 0 || (quiet && o.bd)) return;
  if (!o.bd) {
    const g = o.f.find(u => u.id === 'GATE_b' && u.st === 2 && live(u));
    if (g) {
      emit({k: 'note', uid: g.uid, t: 'Burn blocked', b: 1});
      return;
    }
  }
  if (!o.bd) {
    const k = countC(q, 'SAUCE');
    if (k) {
      emit({k: 'cont', p, id: 'SAUCE'});
      n += 10 * k;
    }
    const m = o.f.find(u => u.st === 2 && live(u) && isGu(u));
    if (m) {
      emit({k: 'note', uid: m.uid, t: 'Burn halved', b: 1});
      n = half(n);
    }
  }
  if (hurt(s, 1 - p, n, 'Burn') && s.win < 0 && q.f.some(u => u.id === 'SKATE_h' && live(u)) && once(s, p, 'SKATE')) {
    const u = q.f.find(u => u.id === 'SKATE_h');
    fire(u, () => draw(s, p));
  }
}
// Face-up units that deal effect damage when the rival does something.
function sting(s, p, id, n, key) {
  const u = s.p[p].f.find(w => w.id === id && live(w));
  if (!u || s.win >= 0 || s.p[1 - p].bd || (key && !once(s, p, key))) return;
  by(card(u), () => {
    emit({k: 'use', uid: u.uid, id, p});
    scorch(s, p, n, 1);
  });
}
// Thunder Drum Bom: 40 damage whenever her player plays a Rite
function drum(s, p) {
  for (const u of up(s, p).filter(w => w.id === 'DIVB_k' && !w.neg)) {
    if (s.win >= 0) return;
    fire(u, () => {
      const t = rival(s, p, 'Thunder Drum Bom: choose a unit to take 40 damage.', undefined, {n: 40});
      if (t) harm(s, t, 40);
    });
  }
}
// Each divine card has a weak spot. If it's showing at the end of its player's turn, the card is destroyed. It isn't an effect, so silencing the card doesn't take it away.
const WEAK = {DIVS_k: (q, u) => q.f.length < 2, DIVH_k: (q, u) => u.st === 2, DIVB_k: q => !q.hand.length};
function fade(s) {
  const q = s.p[s.cur];
  for (const u of q.f.slice())
    if (WEAK[u.id] && !u.fd && WEAK[u.id](q, u)) {
      emit({k: 'note', uid: u.uid, t: 'Weak spot'});
      kill(s, u);
    }
}
const once = (s, p, k) => (s.p[p].used[k] ? false : (mark(s.p[p], k), 1));

/* ---- what each card does ---- */
// face-up cards of a crew that a player controls: units and tokens, Continuous Rites, Equips and the Stage
const cardsOf = (s, p, k) => {
  const q = s.p[p],
    eq = q => q.f.filter(u => u.eq && u.eqo === p && inA(u.eq, k)).length;
  return (
    up(s, p).filter(u => inA(u.id, k)).length +
    eq(q) +
    eq(s.p[1 - p]) +
    q.m.filter(u => u.ct && inA(u.id, k)).length +
    (q.stage && inA(q.stage, k) ? 1 : 0)
  );
};
const foes = (s, p) => s.p[1 - p].f,
  up = (s, p) => s.p[p].f.filter(u => !u.fd),
  ids = a => a.map(u => u.uid);
const rival = (s, p, text, pred = () => true, info) => {
  const i = choose(s, p, 'foe', ids(foes(s, p).filter(u => !u.fd && pred(u))), text, false, info);
  return i ? find(s, i) : null;
};
function search(s, p, pred, text) {
  const q = s.p[p],
    i = pickCard(s, p, 'gain', q.deck, pred, text);
  if (i) {
    take(q.deck, i);
    shuffle(s, q.deck);
    q.hand.push(i);
    emit({k: 'search', p, id: i});
  }
}
function regain(s, p, pred, text) {
  const q = s.p[p],
    i = pickCard(s, p, 'gain', q.grave, pred, text);
  if (i) {
    take(q.grave, i);
    q.hand.push(i);
    emit({k: 'search', p, id: i, from: 1});
  }
}
// Special Summons go through here so stages and traps can see them.
function special(s, p, id, st, from = 'hand') {
  if (s.p[p].f.length >= ZONES) return null;
  const hid = MASKED.has(id) && from !== 'grave';
  emit({k: 'ss', p, id: hid ? 'MASK' : id, ...(hid && {sec: id}), from});
  const u = put(s, p, id, st);
  if (u.fd && from === 'grave') u.kn = 1; // everybody saw who climbed out of the discard pile
  arrive(s, p, u, 'special');
  return u;
}
// River Dragon Sori: a unit from the rival's discard pile joins her side. It still belongs to the rival, so it goes back to their hand or pile when it leaves.
function drown(s, p) {
  const q = s.p[p],
    o = s.p[1 - p];
  if (q.f.length >= ZONES) return;
  const i = pickCard(s, p, 'field', o.grave, isUnit, 'River Dragon Sori: choose a unit from your rival’s discard pile');
  if (!i) return;
  take(o.grave, i);
  emit({k: 'ss', p, id: i, from: 'theirs'});
  const u = put(s, p, i, null, {own: 1 - p});
  if (u.fd) u.kn = 1;
  arrive(s, p, u, 'special');
}
// Units that just arrived wait in line (Q) until the card that brought them out is done.
let Q = null;
const arrive = (s, p, u, how) => {
  if (Q) Q.push([p, u, how]);
  else landed(s, p, u, how);
};
function settle(s) {
  for (let n = 0; Q && Q.length && n < 60; n++) {
    const [p, u, how] = Q.shift();
    landed(s, p, u, how);
  }
}
function inOrder(s, f) {
  const k = Q;
  Q = [];
  try {
    f();
    settle(s);
    sweep(s);
    settle(s);
  } finally {
    Q = k;
  }
}
const out = (s, u) => s.p[0].f.includes(u) || s.p[1].f.includes(u);
function landed(s, p, u, how) {
  const q = s.p[p];
  // a unit that enters behind a mask isn't summoned yet as far as anybody can tell
  if (u.fd) return how === 'mask' ? nextGuest(s, p) : undefined;
  if (how !== 'normal' && how !== 'mask' && q.stage === 'ROOF' && inA(u.id, 'k') && once(s, p, 'roof'))
    by({id: 'ROOF', p, at: 'stage'}, () => {
      emit({k: 'stagefx', p, id: 'ROOF'});
      draw(s, p);
    });
  if (!isTk(u)) sting(s, 1 - p, 'CHEF_h', 40); // a token that takes a mask off isn't summoned either
  if (s.cur === p && out(s, u) && !isTk(u)) {
    respond(s, how === 'rift' ? 'rift' : 'summon', {
      u: u.uid,
      text: `${s.p[p].n} ${how === 'rift' ? 'Rift Summons' : how === 'mask' ? 'reveals' : 'summons'} ${C(u).n}.`
    });
    if (how === 'rift' && out(s, u)) respond(s, 'summon', {u: u.uid, text: `${s.p[p].n} Rift Summons ${C(u).n}.`});
  }
  const f = FX[u.id];
  if (how === 'mask') {
    const g = f && (f.own || f.rev);
    if (g && !u.neg && !u.fd && s.win < 0 && out(s, u) && (!f.need || f.need(s, p, u))) {
      if (once(s, p, 'rev' + u.id)) fire(u, () => g(s, p, u, null));
      else emit({k: 'note', uid: u.uid, t: 'Already used'});
    }
    nextGuest(s, p); // his mask fell, whatever happened to him after that
    return;
  }
  if (!f || u.neg || u.fd || s.win >= 0) return;
  if (how === 'normal' && f.ns && once(s, p, 'ns' + u.id)) fire(u, () => f.ns(s, p, u));
  if (f.sum && how !== 'rift' && once(s, p, 'sum' + u.id)) fire(u, () => f.sum(s, p, u));
  if (how === 'wall' && f.wall && (u.id === 'LANCE_p' || once(s, p, 'wall' + u.id))) fire(u, () => f.wall(s, p, u));
  if (how === 'rift' && f.rift) fire(u, () => f.rift(s, p, u));
}
function revive(s, p, from, pred, text, st) {
  const q = s.p[p];
  if (q.f.length >= ZONES) return null;
  const i = pickCard(s, p, 'field', q[from], pred, text);
  if (!i) return null;
  take(q[from], i);
  if (from === 'deck') shuffle(s, q.deck);
  return special(s, p, i, st, from);
}
const spill = (s, p) => {
  const q = s.p[p];
  if (!q.hand.length) return;
  const i = q.hand.splice(rnd(s, q.hand.length), 1)[0];
  q.grave.push(i);
  emit({k: 'discard', p, id: i});
};
// Choose one of your own paintings
const wallPick = (s, p, text, info = {}, opt) => {
  const i = choose(s, p, 'painting', ids(paints(s.p[p])), text, opt, info);
  return i ? find(s, i) : null;
};
// A painting jumps out: a fresh unit without damage. It still belongs to its owner.
function jump(s, p, text, opt) {
  const q = s.p[p];
  if (q.f.length >= ZONES || !countP(q)) return null;
  const t = wallPick(s, p, text, {}, opt);
  if (!t) return null;
  q.m = q.m.filter(w => w !== t);
  emit({k: 'unhang', uid: t.uid, id: t.id, p});
  emit({k: 'ss', p, id: t.id, from: 'wall', wall: t.uid});
  const u = put(s, p, t.id, null, {own: t.own});
  if (u.fd) u.kn = 1; // a guest from the rival's ball: everybody saw who it was
  arrive(s, p, u, 'wall');
  if (hasC(q, 'SPLAT') && once(s, p, 'splat') && foes(s, p).some(w => !w.fd && w.st < 2))
    // the first painting of the turn, even if nobody gets wet
    by({id: 'SPLAT', p, at: 'back'}, () => {
      emit({k: 'cont', p, id: 'SPLAT'});
      for (const w of foes(s, p).slice()) if (!w.fd && w.st < 2) harm(s, w, 20 * countC(q, 'SPLAT'));
    });
  return u;
}
// Hang a card from a pile
function hangFrom(s, p, from, text, pred = isPic) {
  const q = s.p[p];
  if (q.m.length >= MZONES) return null;
  const i = pickCard(s, p, 'hang', q[from], pred, text);
  if (!i) return null;
  take(q[from], i);
  if (from === 'deck') shuffle(s, q.deck);
  return hang(s, p, i, {from});
}
// one knife at a unit you choose, and one at everybody
// Rite Counters: every Rite you play puts one on each of your cards that collect them, up to three on a card. They leave with the card.
const COUNT = 3,
  COLLECT = new Set(['TURT_z', 'BULL_z', 'AIM_z', 'BOOTH', 'TONIC']),
  collectors = (s, p) => up(s, p).filter(u => COLLECT.has(u.id) && !u.neg && (u.rc || 0) < COUNT),
  stageCollects = (s, p) => COLLECT.has(s.p[p].stage) && (s.p[p].sc || 0) < COUNT,
  countOn = (s, u, n) => {
    u.rc = Math.min(COUNT, (u.rc || 0) + n);
    emit({k: 'count', p: u.p, uid: u.uid, id: u.id, n, to: u.rc});
  },
  countStage = (s, p, n) => {
    s.p[p].sc = Math.min(COUNT, (s.p[p].sc || 0) + n);
    emit({k: 'count', p, stage: p, id: s.p[p].stage, n, to: s.p[p].sc});
  },
  collect = (s, p) => {
    for (const u of collectors(s, p)) countOn(s, u, 1);
    if (stageCollects(s, p)) countStage(s, p, 1);
  };
const nick = (s, p, n, text) => {
    const t = rival(s, p, text, undefined, {n});
    if (t) harm(s, t, n);
  },
  prick = (s, p, n) => {
    for (const u of foes(s, p).slice()) if (!u.fd) harm(s, u, n);
  },
  // your rival attacks one of this character's units, and everybody can see that it is her
  aimed = w => (s, p, x) => {
    const y = target(s, x);
    return !!y && y.p === p && !y.fd && inA(y.id, w);
  };
const wallFull = (s, p) => s.p[p].m.length >= MZONES;
const isUnit = c => c.c !== 'RI' && c.c !== 'CE',
  has = (a, pred) => a.some(i => pred(CARDS[i], i));
// What Crack the Mirror can break: everything in the Rite zone by number, then 'stage', and 'e:' + the number of an equipped unit.
const hidden = (s, p) => [
  ...ids(s.p[1 - p].m),
  ...(s.p[1 - p].stage ? ['stage'] : []),
  ...foes(s, p)
    .filter(u => u.eq && u.eqo !== p)
    .map(u => 'e:' + u.uid)
];
function smash(s, p) {
  const t = choose(s, p, 'foe', hidden(s, p), 'Choose what to destroy.');
  if (!t) return;
  const o = s.p[1 - p];
  if (t === 'stage') {
    emit({k: 'doom', stage: 1 - p});
    emit({k: 'stageoff', p: 1 - p, id: o.stage});
    o.grave.push(o.stage);
    o.stage = null;
  } else if (t[0] === 'e') {
    const u = find(s, +t.slice(2));
    emit({k: 'doom', uid: u.uid});
    emit({k: 'eqoff', uid: u.uid, id: u.eq});
    s.p[u.eqo].grave.push(u.eq);
    u.eq = null;
  } else {
    const u = find(s, t);
    u.neg = true;
    emit({k: 'doom', uid: u.uid});
    kill(s, u);
  }
}
// Destroys one card in the rival's Rite zone: a hidden Umbral, a Continuous Rite or a painting
function wreck(s, p, text) {
  const i = choose(s, p, 'foe', ids(s.p[1 - p].m), text);
  if (!i) return;
  const u = find(s, i);
  u.neg = true;
  emit({k: 'doom', uid: u.uid});
  kill(s, u);
}
// Damage comes off all of a player's units.
const repair = (s, p, k) => {
  for (const u of up(s, p))
    if (u.dmg && (!k || inA(u.id, k))) {
      emit({k: 'heal', uid: u.uid, n: u.dmg});
      u.dmg = 0;
    }
};
const tradable = (s, p) => up(s, p).filter(u => !isTk(u) && !u.ret),
  darkSet = (s, p) => new Set(s.p[p].grave.filter(i => CARDS[i].c === 'UM' && inA(i, 'n'))).size, // different Nightglass Umbrals in the discard pile
  walkers = (s, p) => up(s, p).filter(u => isGu(u) && inA(u.id, 'g')),
  burgers = (s, p) => up(s, p).filter(u => u.id === 'BURG_h').length,
  topAtk = (s, p) => Math.max(...up(s, p).map(u => atkOf(s, u))),
  target = (s, x) => x && x.y && find(s, x.y);
// Umbrals that only answer while you have a unit of their crew. The hidden card itself doesn't count, tokens do.
// Another Masked Ball unit, behind a mask or not, or their Stage. MASK is a guest the computer can't name.
const party = (s, p, u) => (s.p[p].stage && inA(s.p[p].stage, 'm')) || s.p[p].f.some(w => w !== u && (w.id === 'MASK' || inA(w.id, 'm')));
const ally = k => (s, p) => s.p[p].f.some(u => !u.fd && inA(u.id, k));
// somebody on the other side who isn't in Strike, and the switch
const blocked = (s, p) => foes(s, p).some(u => !u.fd && u.st > 0),
  open1 = (s, p) => {
    const u = rival(s, p, 'Choose a unit to switch to Strike.', u => u.st > 0, {open: 1});
    if (u) setPos(s, u, 0);
  };
const FX = {
  // Living Paintings
  PIKE_p: {},
  SCOUT_p: {ns: (s, p) => search(s, p, (c, i) => c.c === 'RI' && inA(i, 'p'), 'Breaking News Piri: add a Living Paintings Rite to your hand')},
  READ_p: {ns: (s, p) => hangFrom(s, p, 'deck', 'Moon Rabbit: Hang a unit from your deck')},
  BROOD_p: {ns: (s, p) => jump(s, p, 'Crane Gives a Lift: summon one of your paintings')},
  COUR_p: {hand: (s, p) => countP(s.p[p]) > 0}, // hangs when given up too, see leave()
  SENT_p: {
    wall: (s, p) => {
      for (const u of foes(s, p).slice()) if (!u.fd) harm(s, u, 30);
    }
  },
  GATE_p: {wall: (s, p) => hangFrom(s, p, 'grave', 'Turtle on Moving Day: Hang a unit from your discard pile')},
  LANCE_p: {
    wall: (s, p, u) => {
      if (s.cur !== p) return; // in the rival's turn there is nothing to attack
      u.jmp = s.t;
      emit({k: 'note', uid: u.uid, t: 'Past blockers'});
    }
  },
  CIND_p: {
    trap: {
      on: ['attack', 'direct'],
      ok: (s, p) => countP(s.p[p]) > 0 && s.p[p].f.length < ZONES,
      go: (s, p) => jump(s, p, 'Dubu Behind the Screen: choose who jumps in front of the attack')
    }
  },
  HOLL_p: {
    trap: {
      on: ['attack', 'direct'],
      ok: (s, p) => countP(s.p[p]) > 0,
      go: (s, p, u, x) => {
        const t = find(s, x.x);
        if (t) harm(s, t, 30 * countP(s.p[p]));
      }
    }
  },
  FIVE_p: {},
  RIDE_p: {rift: (s, p) => jump(s, p, 'Dubu Blows Bubbles: summon one of your paintings')},
  MOON_p: {
    rift: (s, p) => {
      if (wallFull(s, p)) return;
      const t = rival(s, p, 'Piri Paints Your Portrait: choose a unit to Hang in your Rite zone.', u => !isR(u) && !isTk(u));
      if (!t) return;
      const own = t.own;
      if (t.eq) {
        s.p[t.eqo].grave.push(t.eq);
        t.eq = null;
      }
      s.p[1 - p].f = foes(s, p).filter(w => w !== t);
      emit({k: 'die', uid: t.uid, id: t.id, p: t.p, own, why: 'hang'});
      hang(s, p, t.id, {own, from: t.uid});
    }
  },
  DRAG_p: {kill: (s, p) => hangFrom(s, p, 'grave', 'Carp Becomes a Dragon: Hang a unit from your discard pile')},
  FRAME: {
    ok: (s, p) => countP(s.p[p]) > 0 && s.p[p].f.length < ZONES,
    go: (s, p) => jump(s, p, 'Dubu Leaves the Frame: summon one of your paintings') && token(s, p, 'FRAM_p', 1)
  },
  COAT: {
    ok: (s, p) => !wallFull(s, p) && has(s.p[p].grave, isPic),
    go: (s, p) => {
      for (let n = 0; n < 2; n++)
        hangFrom(s, p, 'grave', n ? 'Fresh Coat of Paint: Hang one more' : 'Fresh Coat of Paint: Hang a unit from your discard pile');
    }
  },
  OUT: {
    ok: (s, p) => countP(s.p[p]) > 0 && s.p[p].f.length < ZONES,
    go: (s, p) => {
      for (let n = 0; n < 3; n++)
        if (!jump(s, p, n ? 'Everybody Out: summon one more?' : 'Everybody Out: summon one of your paintings', n > 0)) return;
    }
  },
  SPLAT: {},
  GALL: {},
  // Masked Ball. own: when its owner takes the mask off. caught: when an attack does (x is the attacker). rev: either way.
  PIKE_m: {
    own: (s, p, u) => {
      u.enc = -1; // fight() lets the first attack pass without using it up
      emit({k: 'note', uid: u.uid, t: 'Attacks twice'});
    }
  },
  COUR_m: {
    rev: (s, p) =>
      search(s, p, (c, i) => inA(i, 'm') && c.c !== 'CE' && c.c !== 'TK' && i !== 'COUR_m', 'Fool’s Mask Niko: add a Masked Ball card to your hand')
  },
  SCOUT_m: {
    own: (s, p) => {
      draw(s, p);
      draw(s, p);
    }
  },
  BROOD_m: {
    rev: (s, p) =>
      revive(s, p, 'deck', (c, i) => c.r === 1 && inA(i, 'm') && i !== 'BROOD_m', 'Silent Bride Sori: summon a Masked Ball unit from your deck')
  },
  LANCE_m: {
    need: party,
    rev: (s, p) => {
      const t = rival(s, p, 'Two-Faced Noble Taeon: choose a unit to destroy.');
      if (t) {
        emit({k: 'doom', uid: t.uid});
        kill(s, t);
      }
    }
  },
  ARCH_m: {
    rev: (s, p) => smash(s, p)
  },
  SENT_m: {
    need: party,
    rev: (s, p) => {
      for (const t of foes(s, p).slice()) if (!t.fd) harm(s, t, 30);
    }
  },
  NEED_m: {
    caught: (s, p, u, x) => {
      charm(s, p, x); // no space for it: the attack just stops
      return 'stop';
    }
  },
  GATE_m: {
    caught: (s, p, u, x) => {
      if (u.sav) return; // counted for him, not for the space: a shuffle takes it along
      u.sav = true;
      hide(s, u);
      return 'stop';
    }
  },
  CIND_m: {
    trap: {
      on: ['summon'],
      ok: (s, p) => party(s, p),
      go: (s, p, u, x) => {
        const t = find(s, x.u);
        if (t && !t.fd) hide(s, t); // landed() sees the mask and skips the unit's own effect
      }
    }
  },
  HOLL_m: {
    trap: {
      on: ['attack', 'direct'],
      go: (s, p, u) => {
        if (s.p[p].f.includes(u)) hide(s, u);
        by({id: 'HOLL_m', p}, () => mix(s, p)); // without his number: nobody may follow him into the shuffle
        const m = masked(s.p[p]);
        return m.length ? m[rnd(s, m.length)] : undefined; // the attack goes on, against this one
      }
    }
  },
  CIRCLE: {
    ok: (s, p) => up(s, p).some(u => MASKED.has(u.id) && !isTk(u) && !u.ret),
    go: (s, p) => {
      for (const u of up(s, p)) if (MASKED.has(u.id) && !isTk(u) && !u.ret) hide(s, u);
      mix(s, p);
      draw(s, p);
    }
  },
  STRAW: {
    ok: (s, p) => s.p[p].f.length < ZONES,
    go: (s, p) => {
      token(s, p, 'DUMMY_m', 2);
      mix(s, p);
    }
  },
  MIDNT: {
    ok: (s, p) => s.p[p].f.some(u => u.fd && !isTk(u)),
    go: (s, p) => {
      const i = choose(s, p, 'show', ids(s.p[p].f.filter(u => u.fd && !isTk(u))), 'Stroke of Midnight: choose whose mask comes off.');
      if (!i) return;
      unmask(s, find(s, i));
      draw(s, p);
    }
  },
  GUESS: {
    ok: (s, p) => s.p[p].f.some(u => u.fd && !isTk(u)),
    go: (s, p) => {
      const i = choose(s, p, 'show', ids(s.p[p].f.filter(u => u.fd && !isTk(u))), 'Guess the Guest: choose who your rival has to guess.');
      if (!i) return;
      const u = find(s, i),
        say = choose(s, 1 - p, 'guess', GROUPS, 'Guess the Guest: who is behind this mask?', false, {u: i});
      emit({k: 'guess', p: 1 - p, uid: i, say});
      const right = inA(u.id, say); // Dubu is in neither group, the duo is in both
      unmask(s, u);
      emit({k: 'note', uid: i, t: right ? 'Right!' : 'Wrong!'});
      if (!right) for (let n = 0; n < 2; n++) draw(s, p);
    }
  },
  BALL: {},
  LION_m: {
    die: (s, p) => {
      for (let n = 0; n < 2; n++)
        if (!revive(s, p, 'grave', (c, i) => c.r === 1 && inA(i, 'm'), 'Two-Man Lion: choose who climbs out of the costume')) return;
    }
  },
  HOST_m: {
    rift: (s, p, u) => {
      for (const q of s.p) for (const w of q.f.slice()) if (w !== u && !w.fd) hide(s, w);
      mix(s, p);
    }
  },
  FACE_m: {
    rift: (s, p) => {
      for (const u of masked(s.p[p])) if (!isTk(u)) unmask(s, u);
    }
  },
  DUET_m: {
    rift: (s, p) => {
      const t = rival(s, p, 'One Masked Dance: choose who gets the mask.');
      if (t) hide(s, t, s.t + 1);
    }
  },
  PIKE_k: {hand: (s, p) => up(s, p).some(u => inA(u.id, 'k'))},
  LANCE_k: {hand: (s, p) => foes(s, p).length > s.p[p].f.length && cardsOf(s, p, 'k') > 0},
  COUR_k: {
    ns: (s, p) => search(s, p, (c, i) => c.r === 1 && inA(i, 'k') && i !== 'COUR_k', 'Rapper and Drummer Bom: add a Skylark unit to your hand')
  },
  SCOUT_k: {ns: (s, p) => search(s, p, c => c.c === 'RI', 'Kingfisher Courier Piri: add a Rite to your hand')},
  BROOD_k: {
    ns: (s, p) => revive(s, p, 'grave', (c, i) => c.r === 1 && inA(i, 'k'), 'River Spirit Ryeon: summon a Skylark unit from your discard pile')
  },
  READ_k: {mat: (s, p) => draw(s, p)},
  CIND_k: {trap: {on: ['direct'], go: (s, p, u) => u}, die: (s, p) => once(s, p, 'CIND_k') && draw(s, p)},
  PIKE_n: {kill: (s, p) => spill(s, 1 - p)},
  COUR_n: {die: (s, p) => once(s, p, 'COUR_n') && search(s, p, c => c.c === 'UM', 'Little Sister Dami: add an Umbral to your hand')},
  SCOUT_n: {
    sum: (s, p) => {
      const q = s.p[p],
        i = pickCard(s, p, 'dump', q.deck, (c, i) => inA(i, 'n'), 'Harmony Vocalist Yul: send a card to your discard pile');
      if (i) {
        take(q.deck, i);
        shuffle(s, q.deck);
        q.grave.push(i);
        emit({k: 'mill', p, id: i});
      }
    }
  },
  ARCH_n: {
    ig: {
      t: 'Switch an opposing unit to Strike',
      ok: (s, p) => foes(s, p).some(u => !u.fd && u.st > 0),
      go: (s, p) => {
        const u = rival(s, p, 'Choose a unit to switch to Strike.', u => u.st > 0, {open: 1});
        if (u) setPos(s, u, 0);
      }
    }
  },
  CIND_n: {
    trap: {
      on: ['attack', 'direct'],
      ok: ally('n'),
      go: (s, p) => {
        for (const u of foes(s, p).slice()) if (!u.fd && u.st === 0) harm(s, u, 50);
      }
    }
  },
  NEED_n: {
    trap: {
      on: ['summon'],
      ok: ally('n'),
      go: (s, p, u, x) => {
        const t = find(s, x.u);
        if (t) harm(s, t, 60);
      }
    },
    gy: {
      t: 'Remove it: deal 20 damage to an opposing unit',
      ok: (s, p) => foes(s, p).some(u => !u.fd),
      go: (s, p) => {
        const t = rival(s, p, 'Choose a unit to take 20 damage.', undefined, {n: 20});
        if (t) harm(s, t, 20);
      }
    }
  },
  HOLL_n: {
    trap: {
      on: ['rift'],
      go: (s, p, u, x) => {
        const t = find(s, x.u);
        if (t) {
          t.neg = true;
          t.atkd = true;
          emit({k: 'silence', uid: t.uid, id: t.id});
          setPos(s, t, 2);
        }
      }
    }
  },
  COUR_g: {
    die: (s, p, u, battle) =>
      battle &&
      once(s, p, 'COUR_g') &&
      revive(s, p, 'deck', c => c.c === 'GU' && c.r === 1, 'Bathhouse Regular Mansu: summon a Guardian from your deck')
  },
  SENT_g: {
    gy: {
      t: 'Remove it: switch one of your units to Strike this turn',
      ok: (s, p) => up(s, p).some(u => u.st > 0),
      go: (s, p) => {
        const i = choose(s, p, 'turn', ids(up(s, p).filter(u => u.st > 0)), 'Choose a unit to switch to Strike.');
        if (i) setPos(s, find(s, i), 0);
      }
    }
  },
  GATE_g: {
    ig: {
      t: 'Switch to Strike this turn',
      ok: (s, p) => s.t > 1 && up(s, p).some(u => u.id === 'GATE_g' && !u.neg && u.st > 0 && !u.atkd),
      go: (s, p, u) => setPos(s, u, 0)
    }
  },
  ARCH_g: {ns: (s, p) => regain(s, p, (c, i) => c.c !== 'RI' && inA(i, 'g'), 'Voice Doctor Mok: return a card to your hand')},
  KEEP_g: {
    ns: (s, p) => search(s, p, (c, i) => c.c !== 'RI' && inA(i, 'g') && i !== 'KEEP_g', 'Tour Manager Daeho: add a Tour Crew unit to your hand')
  },
  CIND_g: {trap: {on: ['rite', 'umbral'], go: () => 'stop'}},
  HOLL_g: {trap: {on: ['attack', 'direct'], go: () => 'stop'}},
  COUR_f: {sum: (s, p) => token(s, p, 'SPARK_f', 1)},
  SCOUT_f: {hit: (s, p) => once(s, p, 'SCOUT_f') && draw(s, p)},
  BROOD_f: {
    ns: (s, p) => token(s, p, 'WISP_f', 2),
    gy: {t: 'Remove it: summon a Light Stick', ok: (s, p) => s.p[p].f.length < ZONES, go: (s, p) => token(s, p, 'WISP_f', 1)}
  },
  LANCE_f: {
    ig: {
      t: 'Give up a token to deal 50 damage',
      ok: (s, p) => up(s, p).some(isTk) && foes(s, p).some(u => !u.fd),
      go: (s, p) => {
        const i = choose(s, p, 'give', ids(up(s, p).filter(isTk)), 'Choose a token to give up.');
        leave(s, find(s, i), 'grave');
        const t = rival(s, p, 'Choose a unit to take 50 damage.', undefined, {n: 50});
        if (t) harm(s, t, 50);
      }
    }
  },
  CIND_f: {
    trap: {
      on: ['attack', 'direct'],
      go: (s, p) => {
        s.noatk = true;
        draw(s, 1 - p);
        return 'stop';
      }
    }
  },
  NEED_f: {trap: {on: ['direct'], go: (s, p, u) => token(s, p, 'WISP_f', 2)[0] || u}},
  // Sleepover
  PIKE_b: {hand: (s, p) => up(s, p).some(u => inA(u.id, 'b')), hit: (s, p) => once(s, p, 'PIKE_b') && draw(s, p)},
  COUR_b: {sum: (s, p) => search(s, p, (c, i) => isUnit(c) && inA(i, 'b') && i !== 'COUR_b', 'Pots and Pans Bom: add a Sleepover unit to your hand')},
  BROOD_b: {ns: (s, p) => revive(s, p, 'deck', (c, i) => c.r === 1 && inA(i, 'b'), 'Living Room Star Sori: summon a Sleepover unit from your deck')},
  CIND_b: {
    trap: {
      on: ['attack', 'direct'],
      go: (s, p, u, x) => {
        const t = find(s, x.x);
        if (t) {
          nap(s, t, s.t);
          if (atkOf(s, t) >= 100) draw(s, p);
        }
      }
    }
  },
  HOLL_b: {
    trap: {
      on: ['attack', 'direct'],
      go: (s, p, u, x) => {
        const t = find(s, x.x);
        if (t) harm(s, t, 20 * up(s, p).filter(w => sleeps(w.id)).length);
      }
    }
  },
  DREAM_b: {
    ig: {
      t: 'Put an opposing unit to Sleep',
      ok: (s, p) => foes(s, p).some(u => !u.fd && u.st < 2),
      go: (s, p) => {
        const u = rival(s, p, 'Choose a unit to put to Sleep.', u => u.st < 2, {nap: 1});
        if (u) nap(s, u);
      }
    }
  },
  WAIL_b: {
    rift: (s, p) => {
      const n = 20 * up(s, p).filter(w => sleeps(w.id)).length;
      for (const u of foes(s, p).slice()) if (!u.fd) harm(s, u, n);
    }
  },
  NAP: {
    ok: (s, p) => foes(s, p).some(u => !u.fd && u.st < 2 && atkOf(s, u) >= 100),
    go: (s, p) => {
      for (const u of foes(s, p)) if (!u.fd && atkOf(s, u) >= 100) nap(s, u);
      draw(s, p);
    }
  },
  PLAY: {
    ok: (s, p) => s.p[p].f.length < ZONES && has(s.p[p].grave, (c, i) => c.r === 1 && inA(i, 'b')),
    go: (s, p) => {
      let w = '';
      for (let n = 0; n < 2; n++) {
        const u = revive(
          s,
          p,
          'grave',
          (c, i) => c.r === 1 && inA(i, 'b') && c.w !== w,
          n ? 'Playdate: summon one more' : 'Playdate: summon a Sleepover unit from your discard pile'
        );
        if (!u) return;
        w = CARDS[u.id].w;
      }
    }
  },
  // Night Shift
  PIKE_h: {sum: (s, p) => scorch(s, p, 20 * crewed(s, p))},
  COUR_h: {ns: (s, p) => search(s, p, (c, i) => c.c !== 'CE' && inA(i, 'h') && i !== 'COUR_h', 'New Hire Yul: add a Night Shift card to your hand')},
  BROOD_h: {sum: (s, p) => token(s, p, 'BURG_h', 2)},
  LANCE_h: {ig: {t: 'Burn 10 for each unit on the field', ok: (s, p) => !s.p[1 - p].bd, go: (s, p) => scorch(s, p, 10 * onField(s))}},
  CIND_h: {
    trap: {
      on: ['summon'],
      ok: ally('h'),
      go: (s, p, u, x) => {
        const t = find(s, x.u);
        if (t) scorch(s, p, atkOf(s, t));
      }
    }
  },
  HOLL_h: {
    trap: {
      on: ['attack', 'direct'],
      ok: ally('h'),
      go: (s, p, u, x) => {
        const t = find(s, x.x);
        if (t) harm(s, t, atkOf(s, t));
      }
    },
    gy: {t: 'Remove it: Burn 40', ok: (s, p) => !s.p[1 - p].bd, go: (s, p) => scorch(s, p, 40)}
  },
  SKATE_h: {rift: (s, p) => scorch(s, p, 20 * s.p[1 - p].hand.length)},
  RUSH_h: {rift: (s, p) => scorch(s, p, 20 * onField(s))},
  MEAL: {
    ok: (s, p) => s.p[p].f.length < ZONES,
    go: (s, p) => {
      token(s, p, 'BURG_h', 1);
      scorch(s, p, 40);
    }
  },
  PEPPER: {ok: (s, p) => crewed(s, p) > 2 && !s.p[1 - p].bd, go: (s, p) => scorch(s, p, 100)},
  // Rift cards
  CHIM_k: {
    rift: (s, p) => {
      const q = s.p[p];
      if (!q.hand.length || !up(s, 1 - p).length) return;
      const c = choose(s, p, 'pay', uniq(q.hand), 'Skylark Leader Sori: discard a card to destroy a unit?', true);
      if (!c) return;
      take(q.hand, c);
      q.grave.push(c);
      emit({k: 'discard', p, id: c});
      const t = rival(s, p, 'Choose a unit to destroy.');
      if (t) {
        emit({k: 'doom', uid: t.uid});
        kill(s, t);
      }
    }
  },
  MOON_k: {
    rift: (s, p) => {
      const t = rival(s, p, 'Choose a unit to send back.');
      if (t) leave(s, t, 'hand');
    }
  },
  GREAT_k: {rift: (s, p) => draw(s, p)},
  TRIO_k: {
    die: (s, p) => revive(s, p, 'grave', (c, i) => isUnit(c) && inA(i, 'k'), 'Skylark Back to Back: summon a teammate from your discard pile')
  },
  SORI_k: {hand: (s, p) => up(s, p).some(u => isR(u) && inA(u.id, 'k'))},
  DIVS_k: {
    ig: {
      t: 'Summon a unit from your rival’s discard pile',
      ok: (s, p) => s.p[p].f.length < ZONES && has(s.p[1 - p].grave, isUnit),
      go: (s, p) => drown(s, p)
    }
  },
  DIVH_k: {},
  DIVB_k: {
    rift: (s, p) => {
      draw(s, p);
      draw(s, p);
    }
  },
  HARV_n: {rift: (s, p) => spill(s, 1 - p), quick: {on: ['rite'], go: () => 'stop'}},
  THUN_n: {
    rift: (s, p) => {
      for (const u of foes(s, p).slice()) if (!u.fd) harm(s, u, 40);
    }
  },
  FIVE_n: {
    rift: (s, p) => {
      const q = s.p[p];
      if (q.m.length >= MZONES) return;
      const i = pickCard(s, p, 'field', q.grave, c => c.c === 'UM', 'Nightglass Last Song: set an Umbral from your discard pile');
      if (i) {
        take(q.grave, i);
        put(s, p, i, 2, {fd: true});
      }
    }
  },
  TITAN_g: {
    ig: {
      t: 'Summon a Rank 1 unit from your hand',
      ok: (s, p) => s.p[p].f.length < ZONES && has(s.p[p].hand, c => c.r === 1),
      go: (s, p) => revive(s, p, 'hand', c => c.r === 1, 'Sori’s Teacher Yeon: summon a unit from your hand')
    }
  },
  ARIA_g: {rift: (s, p) => regain(s, p, () => true, 'One Night Only Ara: return a card to your hand')},
  SUN_f: {kill: (s, p) => draw(s, p)},
  ROAR_f: {
    rift: (s, p, u) =>
      s.p[p].f.forEach(w => {
        if (w !== u && !w.fd) {
          w.tmp += 30;
          emit({k: 'buff', uid: w.uid, n: 30});
          if (w.st) setPos(s, w, 0);
        }
      })
  },
  RIDE_f: {rift: (s, p) => token(s, p, 'FLARE_f', 2)},
  AIR: {rift: (s, p) => smash(s, p)},
  BATH: {
    rift: (s, p) => {
      draw(s, p);
      draw(s, p);
    }
  },
  // Rites
  TORCH: {ok: (s, p) => s.p[p].f.length < ZONES, go: (s, p) => token(s, p, 'FLARE_f', 3)},
  CRY: {
    ok: (s, p) => up(s, p).length > 0,
    go: (s, p) =>
      up(s, p).forEach(u => {
        u.tmp += 30;
        emit({k: 'buff', uid: u.uid, n: 30});
        if (u.st) setPos(s, u, 0);
      })
  },
  ASH: {
    ok: (s, p) => up(s, 1 - p).length > 0 && foes(s, p).length > s.p[p].f.length,
    go: (s, p) => {
      for (const u of foes(s, p).slice()) if (!u.fd) harm(s, u, 40);
    }
  },
  CROSS: {
    ok: (s, p) => foes(s, p).some(u => !u.fd && C(u).r),
    go: (s, p) => {
      const t = rival(s, p, 'Choose a unit to send back to their hand.', u => C(u).r);
      if (t) leave(s, t, 'hand');
    }
  },
  CONC: {
    ok: (s, p) => up(s, p).length > 0,
    go: (s, p) => {
      const i = choose(s, p, 'buff', ids(up(s, p)), 'Choose who gains 80 ATK this turn.');
      if (i) {
        find(s, i).tmp += 80;
        emit({k: 'buff', uid: i, n: 80});
      }
    }
  },
  PASS: {
    ok: (s, p) => s.p[p].f.length < ZONES && has(s.p[p].hand, c => c.r === 1),
    go: (s, p) => {
      revive(s, p, 'hand', c => c.r === 1, 'Open the Fan: summon from your hand');
      draw(s, p);
    }
  },
  STITCH: {
    ok: (s, p) => s.p[p].f.some(u => !isTk(u) && !u.ret && has(s.p[p].deck, c => c.r === 1 && c.c !== C(u).c)),
    go: (s, p) => {
      const q = s.p[p],
        i = choose(
          s,
          p,
          'give',
          ids(q.f.filter(u => !isTk(u) && !u.ret && has(q.deck, c => c.r === 1 && c.c !== C(u).c))),
          'Silver Hoop: choose a unit to give up.'
        );
      if (!i) return;
      const u = find(s, i),
        k = C(u).c;
      leave(s, u, 'grave');
      revive(s, p, 'deck', c => c.r === 1 && c.c !== k, 'Silver Hoop: summon from your deck');
    }
  },
  AGAIN: {
    ok: (s, p) => s.p[p].f.length < ZONES && has(s.p[p].grave, isUnit),
    go: (s, p) => revive(s, p, 'grave', isUnit, 'One More Time: summon a unit from your discard pile')
  },
  SMASH: {ok: (s, p) => hidden(s, p).length > 0, go: smash},
  CHECK: {
    ok: (s, p) => s.p[p].deck.length > 3,
    go: (s, p) => {
      const q = s.p[p],
        t = q.deck.splice(-3),
        i = choose(s, p, 'gain', uniq(t), 'Soundcheck: keep one, discard the rest');
      take(t, i);
      q.hand.push(i);
      q.grave.push(...t);
      emit({k: 'search', p, id: i, top: 1});
      t.forEach(id => emit({k: 'mill', p, id}));
    }
  },
  STEAL: {
    ok: (s, p) => s.p[p].f.length < ZONES && foes(s, p).some(u => !u.fd && C(u).r),
    go: (s, p) => {
      const u = rival(s, p, 'Choose a unit to take control of this turn.', u => C(u).r, {steal: 1});
      if (u) charm(s, p, u); // your own answer to an answer may have taken the last space
    }
  },
  ROOF: {},
  HALL: {},
  DOOR: {},
  SHOW: {},
  CRIB: {},
  HANDS: {},
  BOOST: {},
  RESO: {},
  WALLS: {},
  CASES: {},
  CHANT: {},
  PIN: {},
  SHARD: {},
  VEST: {},
  TOWEL: {},
  DINER: {},
  SAUCE: {},
  HAT: {},
  // Dawn Patrol
  JOG_r: {hand: ally('r')},
  LAMP_r: {
    ns: (s, p) =>
      search(s, p, (c, i) => c.c !== 'RI' && inA(i, 'r') && i !== 'LAMP_r', 'Sori Lights the Lantern: add a Dawn Patrol unit to your hand')
  },
  WARM_r: {
    gy: {
      t: 'Remove it: one of your Sori units gains 30 ATK',
      ok: (s, p) => up(s, p).some(u => inA(u.id, 'Sori')),
      go: (s, p) => {
        const i = choose(s, p, 'buff', ids(up(s, p).filter(u => inA(u.id, 'Sori'))), 'Choose a Sori unit to gain 30 ATK this turn.');
        if (!i) return;
        find(s, i).tmp += 30;
        emit({k: 'buff', uid: i, n: 30});
      }
    }
  },
  PARRY_r: {
    trap: {
      on: ['attack'],
      ok: aimed('Sori'),
      go: (s, p, u, x) => {
        const a = find(s, x.x),
          y = target(s, x);
        if (a && y) harm(s, a, atkOf(s, y));
      }
    }
  },
  GLOW_r: {
    rift: (s, p) => revive(s, p, 'grave', (c, i) => isUnit(c) && inA(i, 'Sori'), 'Sori Greets the Sun: summon a Sori unit from your discard pile')
  },
  BLADE: {},
  RAMP: {},
  FEET: {
    ok: (s, p) => s.p[p].f.length < ZONES && has(s.p[p].grave, (c, i) => c.r === 1 && inA(i, 'r')),
    go: (s, p) => revive(s, p, 'grave', (c, i) => c.r === 1 && inA(i, 'r'), 'Back on Her Feet: summon a Dawn Patrol unit from your discard pile')
  },
  // Spin Cycle
  CART_i: {hand: ally('i')},
  COIN_i: {
    ns: (s, p) => search(s, p, (c, i) => c.c !== 'RI' && inA(i, 'i') && i !== 'COIN_i', 'Hana Finds a Coin: add a Spin Cycle unit to your hand')
  },
  SLIDE_i: {gy: {t: 'Remove it: switch an opposing unit to Strike', ok: blocked, go: open1}},
  LOST_i: {ns: (s, p) => regain(s, p, (c, i) => c.c === 'ST' && inA(i, 'i'), 'Hana Checks the Lost and Found: return a Striker to your hand')},
  // x is the attacker, if an attack destroyed her
  GRAN_i: {die: (s, p, u, x) => x?.uid && out(s, x) && once(s, p, 'GRAN_i') && leave(s, x, 'hand')},
  PRESS_i: {
    ns: (s, p) => {
      const t = rival(s, p, 'Hana Irons Out a Problem: choose a unit to send back.', u => C(u).r);
      if (t) leave(s, t, 'hand');
    }
  },
  WRONG_i: {
    trap: {
      on: ['attack'],
      ok: (s, p, x) => aimed('Hana')(s, p, x) && up(s, 1 - p).length > 1,
      go: (s, p, u, x) => {
        const a = find(s, x.x);
        return a ? rival(s, p, 'Choose which unit takes the hit instead.', w => w !== a, {n: hitOf(s, a)}) : null;
      }
    }
  },
  FLOOR_i: {ig: {t: 'Switch an opposing unit to Strike', ok: blocked, go: open1}},
  HURL_i: {
    rift: (s, p) => {
      for (const u of foes(s, p).slice()) if (!u.fd && u.st === 0) leave(s, u, 'hand');
    }
  },
  POLE: {},
  SUDS: {},
  SHAKE: {
    ok: (s, p) => ally('i')(s, p) && blocked(s, p),
    go: (s, p) => {
      for (const u of foes(s, p)) if (!u.fd && u.st) setPos(s, u, 0);
    }
  },
  // Sunny Pier
  HOP_z: {hand: ally('z')},
  NOTE_z: {
    ns: (s, p) => search(s, p, (c, i) => inA(i, 'z') && i !== 'NOTE_z', 'Bom Finds a Clean Page: add a Sunny Pier card to your hand')
  },
  TOSS_z: {
    gy: {
      t: 'Remove it: a Rite Counter on each card that collects them',
      ok: (s, p) => collectors(s, p).length > 0 || stageCollects(s, p),
      go: collect
    }
  },
  PAGE_z: {ns: (s, p) => regain(s, p, (c, i) => c.c === 'RI' && inA(i, 'z'), 'Bom Reads It Back: return a Sunny Pier Rite to your hand')},
  BULL_z: {
    ig: {
      t: 'Remove 2 Rite Counters: destroy an opposing unit',
      ok: (s, p, x) => x.rc > 1 && foes(s, p).some(u => !u.fd),
      go: (s, p, x) => {
        x.rc -= 2;
        emit({k: 'count', p, uid: x.uid, id: x.id, n: -2, to: x.rc});
        const t = rival(s, p, 'Bom Hits the Bullseye: choose a unit to destroy.', undefined, {kill: 1});
        if (!t) return;
        emit({k: 'doom', uid: t.uid});
        kill(s, t);
      }
    }
  },
  PRIZE_z: {
    trap: {
      on: ['attack'],
      ok: aimed('Bom'),
      go: (s, p, u, x) => {
        const a = find(s, x.x);
        if (a) harm(s, a, 60);
      }
    }
  },
  AIM_z: {
    rift: (s, p, u) => countOn(s, u, 2),
    ig: {
      t: 'Remove a Rite Counter: deal 60 damage to an opposing unit',
      ok: (s, p, x) => x.rc > 0 && foes(s, p).some(u => !u.fd),
      go: (s, p, x) => {
        x.rc--;
        emit({k: 'count', p, uid: x.uid, id: x.id, n: -1, to: x.rc});
        nick(s, p, 60, 'Bom Owns the Booth: choose a unit to take 60 damage.');
      }
    }
  },
  BOOM_z: {
    rift: (s, p) => {
      let n = 0;
      for (const u of up(s, p))
        if (u.rc) {
          n += u.rc;
          emit({k: 'count', p, uid: u.uid, id: u.id, n: -u.rc, to: 0});
          u.rc = 0;
        }
      const q = s.p[p];
      if (q.sc && COLLECT.has(q.stage)) {
        n += q.sc;
        emit({k: 'count', p, stage: p, id: q.stage, n: -q.sc, to: 0});
        q.sc = 0;
      }
      if (n) prick(s, p, 20 * n);
    }
  },
  BELT: {},
  BOOTH: {},
  RAIN: {
    ok: (s, p) => ally('z')(s, p) && foes(s, p).some(u => !u.fd),
    go: (s, p) => {
      prick(s, p, 20);
      draw(s, p);
    }
  },
  // For any deck
  POT: {
    trap: {on: ['umbral']},
    cut: (s, p) => {
      const i = choose(s, p, 'foe', ids(s.p[1 - p].m), 'Dubu Knocks It Over: choose another card to destroy.');
      if (!i) return;
      const u = find(s, i);
      u.neg = true;
      emit({k: 'doom', uid: u.uid});
      kill(s, u);
    }
  },
  SUSS: {
    ns: (s, p) => {
      const i = choose(s, p, 'foe', ids(s.p[1 - p].m), 'Magpie Thief Piri: choose a card to put on top of its owner’s deck.');
      if (i) leave(s, find(s, i), 'deck');
    }
  },
  MIX: {
    trap: {
      on: ['direct'],
      ok: (s, p) => up(s, 1 - p).length > 1,
      go: (s, p, u, x) => {
        const a = find(s, x.x);
        return a ? rival(s, p, 'Choose which unit takes the hit instead.', w => w !== a, {n: hitOf(s, a)}) : null;
      }
    }
  },
  MUTE: {quick: {on: ['umbral']}},
  STARE: {}, // see quiet()
  PLUG: {},
  HUSH: {},
  BREAK: {
    ig: {
      t: 'Destroy a card in your rival’s Rite zone',
      ok: (s, p) => s.p[1 - p].m.length > 0,
      go: (s, p) => wreck(s, p, 'Nari Cuts to Commercial: choose a card to destroy.')
    }
  },
  TONIC: {
    ig: {
      t: 'Remove 2 Rite Counters: destroy a card in your rival’s Rite zone',
      ok: (s, p, x) => x.rc > 1 && s.p[1 - p].m.length > 0,
      go: (s, p, x) => {
        x.rc -= 2;
        emit({k: 'count', p, uid: x.uid, id: x.id, n: -2, to: x.rc});
        wreck(s, p, 'Mok’s Strong Tonic: choose a card to destroy.');
      }
    }
  },
  STORM: {
    ok: (s, p) => s.p[1 - p].m.length > 0,
    go: (s, p) => {
      // the rival's first, then your own, all of them before anything they do when they fall
      for (const u of [...s.p[1 - p].m, ...s.p[p].m]) {
        u.neg = true;
        emit({k: 'doom', uid: u.uid});
        kill(s, u);
      }
    }
  },
  AGENT: {
    trap: {on: ['umbral']},
    cut: (s, p, t) => {
      if (!foes(s, p).includes(t) || s.p[p].f.length >= ZONES) return;
      s.p[1 - p].f = foes(s, p).filter(w => w !== t);
      t.p = p;
      t.atkd = t.arr = false;
      s.p[p].f.push(t);
      emit({k: 'steal', uid: t.uid, p});
    }
  },
  UNDER: {hand: (s, p) => foes(s, p).length > 0 && !s.p[p].f.length},
  VOTE: {
    ok: (s, p) => s.p[p].hp < s.p[1 - p].hp && up(s, 1 - p).length > 0,
    go: (s, p) => {
      if (!up(s, 1 - p).length) return;
      const m = topAtk(s, 1 - p),
        t = rival(s, p, 'It’s a tie. Choose who is voted off.', u => atkOf(s, u) === m);
      if (t) {
        emit({k: 'doom', uid: t.uid});
        kill(s, t);
      }
    }
  },
  TRADE: {
    ok: (s, p) => tradable(s, p).length > 0 && tradable(s, 1 - p).length > 0,
    go: (s, p) => {
      const text = 'Photocard Trade: choose the unit you give away.',
        a = choose(s, p, 'give', ids(tradable(s, p)), text),
        b = choose(s, 1 - p, 'give', ids(tradable(s, 1 - p)), text),
        x = find(s, a),
        y = find(s, b);
      if (!x || !y) return;
      s.p[p].f = s.p[p].f.map(w => (w === x ? y : w));
      s.p[1 - p].f = s.p[1 - p].f.map(w => (w === y ? x : w));
      x.p = 1 - p;
      y.p = p;
      y.atkd = y.arr = false;
      y.enc = 0;
      y.hits = null;
      emit({k: 'trade', uid: y.uid, to: x.uid, p});
    }
  },
  HONM: {},
  LINE: {},
  PHONES: {},
  FOLK: {
    rift: (s, p) => {
      const t = rival(s, p, 'Tiger and Magpie: choose a unit to Silence.', u => !u.neg && !isTk(u), {sil: 1});
      if (t) {
        t.neg = true;
        emit({k: 'silence', uid: t.uid, id: t.id});
      }
    }
  },
  // Skylark, second set
  PATT_k: {hand: (s, p) => s.p[p].nb < SHIELDS && s.p[p].grave.some(i => inA(i, 'k') && CARDS[i].r > 0 && CARDS[i].c !== 'CE')},
  SWAP_k: {
    trap: {
      on: ['attack'],
      ok: (s, p, x) => {
        const y = target(s, x);
        return !!y && !isTk(y) && y.own === p && inA(y.id, 'k');
      },
      go: (s, p, u, x) => {
        const y = target(s, x);
        if (y) leave(s, y, 'hand');
        return u;
      }
    }
  },
  KNIV_k: {
    rift: (s, p) => {
      for (let n = 1; n < 4; n++) {
        const t = rival(s, p, `Knife Storm Bom: choose a unit to take 30 damage (${n} of 3).`, undefined, {n: 30});
        if (!t) return;
        harm(s, t, 30);
      }
    }
  },
  // Nightglass
  BACK_n: {},
  MIC_n: {trap: {on: ['rite'], ok: (s, p, x) => CARDS[x.id].kind === 'rite', go: () => 'copy'}},
  DEAL: {
    ok: (s, p) => s.p[p].hp > 80 && darkSet(s, p) > 1 && s.p[p].m.length < MZONES - 1,
    go: (s, p) => {
      const q = s.p[p];
      hurt(s, p, 80, 'Price');
      let w = '';
      for (let n = 0; n < 2 && q.m.length < MZONES; n++) {
        const i = pickCard(
          s,
          p,
          'field',
          q.grave,
          (c, i) => c.c === 'UM' && inA(i, 'n') && i !== w,
          n ? 'Taeon’s Bargain: set one more' : 'Taeon’s Bargain: set an Umbral'
        );
        if (!i) return;
        w = i;
        take(q.grave, i);
        put(s, p, i, 2, {fd: true});
      }
    }
  },
  // Tour Crew
  DRIL_g: {hand: (s, p) => up(s, p).some(isGu)},
  SLAM: {
    ok: (s, p) => walkers(s, p).length > 0,
    go: (s, p) => {
      const i = choose(s, p, 'slam', ids(walkers(s, p)), 'Choose a Tour Crew Guardian. Its HP becomes ATK this turn.');
      if (!i) return;
      const u = find(s, i),
        n = hpOf(s, u) - u.dmg;
      if (u.st) setPos(s, u, 0);
      u.tmp += n;
      emit({k: 'buff', uid: i, n});
    }
  },
  SUNL_g: {rift: (s, p) => repair(s, p)},
  // Front Row
  COPY_f: {},
  SURF_f: {
    trap: {
      on: ['attack', 'direct'],
      ok: (s, p) => s.p[p].f.length > 2,
      go: (s, p, u, x) => {
        const a = find(s, x.x);
        if (a) leave(s, a, 'hand');
      }
    }
  },
  VOICE: {
    ok: (s, p) => up(s, p).length > 1,
    go: (s, p) => {
      const i = choose(s, p, 'buff', ids(up(s, p)), 'Choose who gains the ATK of all your other units.');
      if (!i) return;
      const u = find(s, i);
      let n = 0;
      for (const w of up(s, p)) if (w !== u) n += atkOf(s, w);
      if (u.st) setPos(s, u, 0);
      u.tmp += n;
      emit({k: 'buff', uid: i, n});
    }
  },
  // Sleepover
  DRES_b: {
    ig: {
      t: 'Gain the ATK of an opposing unit in Guard',
      ok: (s, p, x) => s.t > 1 && !x.atkd && foes(s, p).some(u => !u.fd && u.st === 2 && atkOf(s, u) > 0),
      go: (s, p, x) => {
        const u = rival(s, p, 'Choose a unit in Guard. Dress-Up Hana gains its ATK.', u => u.st === 2 && atkOf(s, u) > 0, {atk: 1});
        if (!u || !x) return;
        const n = atkOf(s, u);
        x.tmp += n;
        emit({k: 'buff', uid: x.uid, n});
      }
    }
  },
  BOO_b: {
    trap: {
      on: ['attack'],
      ok: (s, p, x) => {
        const y = target(s, x),
          a = x && find(s, x.x);
        return !!y && !!a && inA(y.id, 'b') && atkOf(s, a) >= 100;
      },
      go: (s, p, u, x) => {
        const a = find(s, x.x);
        if (a) leave(s, a, 'hand');
      }
    }
  },
  DARE: {
    ok: (s, p) => {
      if (!up(s, 1 - p).length) return false;
      const m = topAtk(s, 1 - p);
      return up(s, 1 - p).some(u => u.st < 2 && atkOf(s, u) === m);
    },
    go: (s, p) => {
      if (!up(s, 1 - p).length) return;
      const m = topAtk(s, 1 - p);
      if (choose(s, 1 - p, 'dare', ['draw', 'sleep'], 'Truth or Dare: you choose what happens.', false, {m}) === 'draw') {
        draw(s, p);
        draw(s, p);
        return;
      }
      const u = rival(s, p, 'It’s a tie. Choose which unit goes to Sleep.', u => u.st < 2 && atkOf(s, u) === m, {nap: 1});
      if (u) nap(s, u);
    }
  },
  // Night Shift
  FOOD_h: {
    ig: {
      t: 'Deal 40 damage to a unit for each Burger',
      ok: (s, p) => foes(s, p).some(u => !u.fd) && burgers(s, p) > 0,
      go: (s, p) => {
        const n = 40 * burgers(s, p),
          t = rival(s, p, `Choose a unit to take ${n} damage.`, undefined, {n});
        if (t) harm(s, t, n);
      }
    }
  },
  BILL: {ok: (s, p) => s.p[p].lost > 0 && !s.p[1 - p].bd, go: (s, p) => scorch(s, p, Math.min(100, s.p[p].lost))},
  EYES_h: {
    rift: (s, p) => {
      for (const u of foes(s, p))
        if (!u.fd) {
          u.nap = 0;
          setPos(s, u, 0, s.t + 1);
        }
      scorch(s, p, 20 * up(s, 1 - p).length);
    }
  }
};
const bare = (s, p) => up(s, p).filter(u => !u.eq);
const MATCH = {AGAIN: 1, PEPPER: 1, OUT: 1}; // once per match cards, remembered in done
// You can play any number of copies of a Rite in a turn, unless its text starts with "Once per turn". Copies of a Continuous card add up.
const ONCE = new Set(Object.keys(RITES).filter(i => RITES[i][1].startsWith('Once per turn')));
const playable = (s, p, id) => {
  const q = s.p[p],
    c = CARDS[id];
  return (
    !(ONCE.has(id) && q.used[id]) &&
    !q.done?.[id] &&
    (c.kind === 'stage' ? q.stage !== id : c.kind === 'cont' ? q.m.length < MZONES : c.kind === 'equip' ? bare(s, p).length > 0 : FX[id].ok(s, p))
  );
};
// Extra damage hits the owner's HP, unless the unit stood in Guard or is a token. These go through both.
const pierces = (u, y) => (u.id === 'GLASS_n' && !u.neg) || u.eq === 'SHARD' || (u.eq === 'POLE' && inA(u.id, 'Hana') && !isTk(y)),
  wall = u => live(u) && u.st === 2 && ['GATE_g', 'PUPP_g', 'GATE_b', 'PILE_b'].includes(u.id);

/* ---- responses: traps and quick effects of the player whose turn it isn't ---- */
let SEE = -1; // while thinking ahead: the player doing the thinking, who can't see hidden cards
// No Umbral can trigger, for both players. And none while the units of whoever has Dubu's stare attack
const quiet = s => s.p.some(q => hasC(q, 'HUSH') || q.f.some(u => u.id === 'PLUG' && live(u))),
  stared = (s, p) => s.p[1 - p].f.some(u => u.id === 'STARE' && live(u));
// trap.ok: a condition printed after "When your rival ...". x says what is happening: {x: attacker, y: target, u: unit, id: Rite}
const trapsFor = (s, p, ev, x) => {
  const off = quiet(s) || ((ev === 'attack' || ev === 'direct') && stared(s, p));
  return [...s.p[p].m, ...s.p[p].f].filter(u =>
    u.ct || u.pt
      ? false
      : u.fd
        ? !off &&
          s.p[p].m.includes(u) && // a masked Umbral in the unit zone can't answer
          !u.arr &&
          FX[u.id]?.trap?.on.includes(ev) &&
          (!FX[u.id].trap.ok || FX[u.id].trap.ok(s, p, x)) &&
          (SEE < 0 || SEE === p || (CH && CH.i < CH.ans.length))
        : live(u) && FX[u.id]?.quick?.on.includes(ev) && !s.p[p].used['q' + u.id]
  );
};
// t just triggered. Player p may answer it, and then the other side may answer that. Says whether t ended up Silenced.
function chained(s, p, t, n) {
  const T = trapsFor(s, p, 'umbral');
  if (s.win >= 0 || !T.length) return false;
  const i = choose(s, p, 'trap', ids(T), `${s.p[1 - p].n} answers with ${C(t).n}: ${C(t).x}`, true, {u: t.uid, chain: n});
  if (!i) return false;
  const u = find(s, i);
  return by(null, () => {
    emit({k: 'trap', uid: i, id: u.id, p, link: n});
    if (u.fd) {
      reveal(s, u, true);
      if (chained(s, 1 - p, u, n + 1)) return false;
    } else mark(s.p[p], 'q' + u.id);
    by(card(u), () => {
      t.neg = true;
      emit({k: 'silence', uid: t.uid, id: t.id, p: t.p});
      FX[u.id].cut?.(s, p, t);
    });
    return true;
  });
}
function respond(s, ev, x) {
  const p = 1 - s.cur;
  if (s.win >= 0) return;
  const T = trapsFor(s, p, ev, x);
  if (!T.length) return;
  const i = choose(s, p, 'trap', ids(T), x.text, true, x);
  if (!i) return;
  const u = find(s, i),
    f = FX[u.id];
  emit({k: 'trap', uid: i, id: u.id, p});
  return by(card(u), () => {
    if (u.fd) {
      const on = reveal(s, u, true);
      if (chained(s, 1 - p, u, 2)) return;
      for (
        let n = inA(u.id, 'n') && hasC(s.p[p], 'WALLS') && once(s, p, 'walls') ? countC(s.p[p], 'WALLS') : 0;
        n > 0 && s.win < 0 && foes(s, p).some(w => !w.fd);
        n--
      )
        by({id: 'WALLS', p, at: 'back'}, () => {
          emit({k: 'cont', p, id: 'WALLS'});
          const t = rival(s, p, 'Whispering Walls: choose a unit to take 30 damage.', undefined, {n: 30});
          if (t) harm(s, t, 30);
        });
      const z = f.trap.go(s, p, u, x);
      return z === u && !on ? 'stop' : z;
    }
    mark(s.p[p], 'q' + u.id);
    return f.quick.go(s, p, u, x);
  });
}

/* ---- battle ---- */
const blocks = q => q.f.some(u => u.st > 0); // a masked unit is in Guard and blocks too
// x is the attacker, t the target (null for a direct attack)
// The Host of the Ball walks past everybody behind a mask: only a face-up blocker stops him.
const strolls = (s, u) => u.id === 'HOST_m' && !u.neg && !s.p[1 - u.p].f.some(w => !w.fd && w.st > 0);
const crawl2 = (s, u) => crawls(u) || (u.jmp === s.t && !u.neg) || strolls(s, u) || (sleeps(u.id) && s.p[u.p].stage === 'CRIB');
const crib = s => s.p.some(q => q.stage === 'CRIB');
function legalTarget(s, t, x) {
  if (x && x.id === 'DIVH_k' && !x.neg && (!t || (x.hits && x.hits.includes(t.uid)))) return false;
  const o = s.p[1 - s.cur];
  if (!t && x && crawl2(s, x)) return !o.bd;
  if (t && x && crib(s) && !t.fd && t.st < 2 && sleeps(t.id) && atkOf(s, x) >= 100) return false;
  if (o.f.some(wall)) return !!t && wall(t);
  return t ? true : !o.bd && !blocks(o);
}
// With Backstage Door out, Guardians attack from Guard with half their HP.
const door = (s, u) => s.p[u.p].stage === 'DOOR' && u.st === 2 && isGu(u) && !u.fd;
// Only units in Strike attack, and tokens. Backstage Door lets Guardians attack from Guard.
const canAttack = (s, u) =>
  s.t > 1 &&
  !s.noatk &&
  !u.fd &&
  !u.atkd &&
  (u.id !== 'DIVH_k' || u.neg || s.p[1 - u.p].f.some(t => !u.hits || !u.hits.includes(t.uid))) &&
  (u.st === 0 || (u.st === 1 && isTk(u)) || (door(s, u) && s.t > (u.nap || 0)));
const hitOf = (s, u) => (door(s, u) ? half(atkOf(s, u)) : atkOf(s, u));
// An Enchanter in Balance never attacks. Once per turn she gives a teammate the ATK printed on her card.
const canBoost = (s, u) => s.t > 1 && !s.noatk && !u.fd && !u.atkd && !u.neg && C(u).c === 'EN' && u.st === 1,
  giftOf = (a, b) => C(a).a + (a.id === 'HUM_r' && !b.fd && inA(b.id, 'Sori') ? 20 : 0);
const coversFor = (s, t) => s.p[t.p].f.filter(u => u !== t && live(u) && u.st === 2 && isGu(u) && (!u.cov || u.id === 'CREW_g'));
function boost(s, x, t) {
  const a = find(s, x),
    b = find(s, t);
  const n = giftOf(a, b);
  b.tmp += n;
  a.atkd = true;
  emit({k: 'buff', uid: t, n, from: x});
}
function attack(s, xi, ti) {
  inOrder(s, () => fight(s, xi, ti));
}
function fight(s, xi, ti) {
  const a = s.cur,
    d = 1 - a,
    x = find(s, xi);
  let y = ti ? find(s, ti) : null;
  if (x.enc < 0 && !x.neg) x.enc = 0;
  else if (MULTI[x.id] && !x.neg && (x.enc = (x.enc || 0) + 1) < MULTI[x.id]);
  else if (x.id === 'DIVH_k' && !x.neg && y) x.hits = [...(x.hits || []), ti];
  else x.atkd = true;
  if (y && !wall(y)) {
    const c = choose(s, d, 'cover', ids(coversFor(s, y)), '', true, {x: xi, y: ti});
    if (c) {
      y = find(s, c);
      y.cov = true;
      emit({k: 'cover', uid: c});
      if (hasC(s.p[d], 'CASES')) {
        by({id: 'CASES', p: d, at: 'back'}, () => {
          emit({k: 'cont', p: d, id: 'CASES'});
          harm(s, x, 30 * countC(s.p[d], 'CASES'));
        });
        if (!find(s, xi)) return;
      }
    }
  }
  // Sunday Laundromat: she sits down before the hit lands
  if (y && y.p === d && sits(s, y) && once(s, d, 'suds'))
    by({id: 'SUDS', p: d, at: 'stage'}, () => {
      emit({k: 'stagefx', p: d, id: 'SUDS'});
      setPos(s, y, 2);
    });
  if (x.eq !== 'PHONES' && (x.neg || (x.id !== 'TRIO_k' && x.id !== 'DIVH_k'))) {
    const r = respond(s, y ? 'attack' : 'direct', {x: xi, y: y?.uid, text: ''});
    if (r === 'stop') {
      emit({k: 'stop', uid: xi, to: y ? y.uid : null, p: a});
      return;
    }
    if (s.win >= 0) return;
    if (r && r.uid) y = r;
  }
  if (!find(s, xi) || (x.st === 2 && !(door(s, x) && s.t > (x.nap || 0))) || (y && !find(s, y.uid))) return;
  battle(s, x, y);
}
// Strikers in Strike can attack again after they destroy a unit, once a turn. An attack that was free anyway (Geon after his reveal) doesn't use that up.
const tough = u => u.id === 'SENT_g' && !u.neg && !u.sav; // survives once per turn
const again = u => (C(u).c === 'ST' || u.id === 'RISE_r') && u.st === 0 && !u.neg;
// Will Sunday Laundromat put this unit in Guard when it is attacked? The forecast asks too
function sits(s, y) {
  const q = s.p[y.p];
  return !y.fd && y.st < 2 && q.stage === 'SUDS' && inA(y.id, 'Hana') && !q.used.suds;
}
function battle(s, x, y) {
  const a = x.p,
    d = 1 - a;
  // An attack on a masked unit: mask off, then its effect, then the hit, if both are still there to fight. It is in Guard, so it takes half damage and nothing passes through. It was caught by surprise, so it doesn’t hit back this once.
  const caught = y && y.fd;
  if (y && y.fd) {
    unmask(s, y, x);
    const k = FX[y.id],
      f = k && (!k.need || k.need(s, d, y)) && (k.caught || k.rev),
      r = f && fire(y, () => f(s, d, y, x));
    nextGuest(s, d);
    if (s.win >= 0) return;
    if (r === 'stop' || !find(s, x.uid) || !find(s, y.uid) || x.p !== a || x.fd || (x.st === 2 && !door(s, x))) {
      emit({k: 'stop', uid: x.uid, to: y.uid, p: a});
      return;
    }
  }
  // Yeon Strikes First: a Guardian's hit back lands first. If it destroys the attacker, the attack does nothing.
  const first =
    !!y && !caught && y.st === 2 && isGu(y) && s.p[y.p].f.some(w => w.id === 'DRIL_g' && live(w)) && x.dmg + atkOf(s, y) >= hpOf(s, x) && !tough(x);
  if (first) emit({k: 'note', uid: y.uid, t: 'Hits back first'});
  emit({k: 'clash', uid: x.uid, to: y ? y.uid : null, p: a, first, past: !y && blocks(s.p[d]) && crawl2(s, x)});
  if (first) {
    const n = atkOf(s, y);
    x.dmg += n;
    emit({k: 'hit', uid: x.uid, n});
    if (!spared(s, x)) leave(s, x, 'die', true);
    return;
  }
  const atk = hitOf(s, x);
  if (!y) {
    if (hurt(s, d, atk) && s.win < 0 && live(x) && FX[x.id]?.hit) fire(x, () => FX[x.id].hit(s, a, x));
    return;
  }
  const dm = y.st === 2 ? half(atk) : atk;
  const back = y.st === 2 && !caught ? atkOf(s, y) : 0; // only Guard hits back
  y.dmg += dm;
  emit({k: 'hit', uid: y.uid, n: dm});
  let dead = y.dmg >= hpOf(s, y);
  const ex = y.dmg - hpOf(s, y);
  if (dead && spared(s, y)) dead = false;
  if (dead && tough(y)) {
    dead = false;
    y.sav = true;
    y.dmg = hpOf(s, y) - 10;
    emit({k: 'note', uid: y.uid, t: 'Holds on'});
  }
  if (back) {
    x.dmg += back;
    emit({k: 'hit', uid: x.uid, n: back});
  }
  let xd = x.dmg >= hpOf(s, x);
  if (xd && spared(s, x)) xd = false;
  if (xd && tough(x)) {
    xd = false;
    x.sav = true;
    x.dmg = hpOf(s, x) - 10;
  }
  if (again(x) && x.atkd && dead && y.p !== x.p && !xd && once(s, a, 'again' + x.uid)) {
    x.atkd = false;
    emit({k: 'note', uid: x.uid, t: 'Attacks again'});
  }
  const through = pierces(x, y) || (y.st < 2 && !isTk(y)); // before the attacker leaves, because its Equip leaves with it
  if (xd) leave(s, x, 'die', true);
  if (dead) {
    if (through) hurt(s, y.p, ex, 'Extra'); // Choreography Mix-Up can send a hit to the attacker's own side
    leave(s, y, 'die', x);
    if (y.p === x.p) return; // somebody turned the attack on a teammate
    if (!xd && live(x) && s.win < 0 && FX[x.id]?.kill) fire(x, () => FX[x.id].kill(s, a, x));
  }
}

/* ---- everything a player can do in a main phase ---- */
const pays = (u, c) => {
  const k = C(u);
  if (NORIFT.has(u.id)) return false;
  if (u.pt || c === '#') return !!u.pt && c === '#';
  return (
    c === 'unit' ||
    (c === 'mask'
      ? u.fd // actions() only offers units from the unit zone for this
      : c === 'any'
        ? k.c !== 'TK'
        : c[0] === '^'
          ? k.c === 'CE' && inA(u.id, c.slice(1))
          : c[0] === '~'
            ? k.c !== 'TK' && inA(u.id, c.slice(1))
            : c[0] === '@'
              ? k.c !== 'TK' && inA(u.id, c[1])
              : c === 'GU'
                ? isGu(u)
                : k.c === c)
  );
};
const riftOpen = (s, p) => s.p[p].nb < SHIELDS; // your Rift opens when your own first shield breaks
function actions(s, m1) {
  const me = s.cur,
    v = [],
    q = s.p[me],
    seen = {},
    room = q.f.length < ZONES;
  for (const id of q.hand) {
    if (seen[id]) continue;
    seen[id] = 1;
    const c = CARDS[id];
    if (c.r && !q.ns) {
      if (c.r === 1) {
        if (room) v.push({k: 'summon', id});
      } else q.f.forEach(u => u.ret || v.push({k: 'summon', id, trib: u.uid}));
    }
    if (room && FX[id]?.hand && !q.used['h' + id] && FX[id].hand(s, me)) v.push({k: 'hss', id});
    if (c.c === 'UM' && q.set < 2 && q.m.length < MZONES) v.push({k: 'set', id});
    if (c.c === 'RI' && playable(s, me, id)) v.push({k: 'rite', id});
  }
  if (!q.rs && riftOpen(s, me))
    for (const id of q.rifts) {
      let sets = [[]];
      for (const n of CARDS[id].cost) {
        // A rule of the game: a hidden Umbral in the Rite zone pays for nothing, it has to be in the unit zone. If a Rift card ever allows it, name it in HIDDEN.
        // Paintings on the wall only pay where the card asks for them (#)
        const o = [...q.f, ...(n === 'mask' ? [] : q.m.filter(u => u.pt || (u.fd && HIDDEN.has(id))))]
          .filter(u => !u.ret && pays(u, n))
          .map(u => u.uid);
        sets = sets.flatMap(z => o.filter(u => !z.includes(u)).map(u => [...z, u]));
      }
      const done = {};
      for (const z of sets) {
        const k = z.slice().sort((a, b) => a - b) + '';
        if (done[k] || q.f.filter(u => !z.includes(u.uid)).length >= ZONES) continue;
        done[k] = 1;
        for (const st of [0, 2]) v.push({k: 'rift', id, mats: z, st});
      }
    }
  for (const u of q.f) {
    if (live(u) && FX[u.id]?.ig && !q.used['i' + u.id] && FX[u.id].ig.ok(s, me, u)) v.push({k: 'ig', uid: u.uid, id: u.id});
  }
  if (room) for (const u of traps(q)) if (!u.arr) v.push({k: 'flip', uid: u.uid});
  for (const u of q.f) if (canShow(s, u)) v.push({k: 'flip', uid: u.uid});
  for (const id of uniq(q.grave)) if (FX[id]?.gy && !q.used['g' + id] && FX[id].gy.ok(s, me)) v.push({k: 'gy', id});
  return v;
}
// Damage stays on a unit until it leaves the field. A hurt unit that loses a bonus can drop to 0 HP.
function sweep(s) {
  for (const q of s.p) for (const u of q.f.slice()) if (!u.fd && u.dmg >= hpOf(s, u)) kill(s, u);
}
function apply(s, x) {
  inOrder(s, () => act(s, x));
}
function act(s, x) {
  const me = s.cur,
    q = s.p[me];
  if (x.k === 'summon') {
    take(q.hand, x.id);
    q.ns = 1;
    if (x.trib) leave(s, find(s, x.trib), 'grave');
    const u = put(s, me, x.id, x.st);
    if (u) arrive(s, me, u, 'normal');
  } else if (x.k === 'hss') {
    take(q.hand, x.id);
    mark(q, 'h' + x.id);
    special(s, me, x.id, x.st);
  } else if (x.k === 'set') {
    take(q.hand, x.id);
    q.set++;
    put(s, me, x.id, 2, {fd: true});
  } else if (x.k === 'flip') {
    const u = find(s, x.uid);
    if (q.f.includes(u)) unmask(s, u);
    else reveal(s, u);
  } else if (x.k === 'ig') {
    mark(q, 'i' + x.id);
    by({uid: x.uid, id: x.id, p: me}, () => {
      emit({k: 'use', uid: x.uid, id: x.id, p: me});
      FX[x.id].ig.go(s, me, find(s, x.uid));
    });
  } else if (x.k === 'gy') {
    mark(q, 'g' + x.id);
    take(q.grave, x.id);
    by({id: x.id, p: me, at: 'pile'}, () => {
      emit({k: 'banish', p: me, id: x.id});
      FX[x.id].gy.go(s, me);
    });
  } else if (x.k === 'rite') {
    const c = CARDS[x.id];
    take(q.hand, x.id);
    mark(q, x.id);
    if (MATCH[x.id]) q.done = {...q.done, [x.id]: 1};
    emit({k: 'rite', p: me, id: x.id});
    sting(s, 1 - me, 'NEED_h', 30);
    collect(s, me);
    drum(s, me);
    if (s.win >= 0) {
      q.grave.push(x.id);
      return;
    }
    const ans = respond(s, 'rite', {id: x.id, text: `${q.n} plays ${c.n}: ${c.x}`});
    if (ans === 'stop') {
      q.grave.push(x.id);
      emit({k: 'negated', p: me, id: x.id});
      return;
    }
    if (c.stage) {
      if (q.stage) q.grave.push(q.stage);
      q.stage = x.id;
      q.sc = 0;
      emit({k: 'stage', p: me, id: x.id});
    } else if (c.kind === 'cont') put(s, me, x.id, 0, {ct: true});
    else if (c.kind === 'equip') {
      const i = choose(s, me, 'equip', ids(bare(s, me)), `${c.n}: choose a unit to equip.`, false, {id: x.id});
      if (!i) {
        q.grave.push(x.id);
        return;
      }
      const u = find(s, i);
      u.eq = x.id;
      u.eqo = me;
      if (x.id === 'VEST' && u.st !== 2) setPos(s, u, 2);
      emit({k: 'equip', uid: i, id: x.id, p: me});
    } else {
      by({id: x.id, p: me, at: 'rite'}, () => FX[x.id].go(s, me));
      if (ans === 'copy' && s.win < 0) {
        // Niko Sings It Too: the Rite goes to the other player's hand
        s.p[1 - me].hand.push(x.id);
        by({id: 'MIC_n', p: 1 - me}, () => emit({k: 'search', p: 1 - me, id: x.id, from: 'theirs'}));
      } else q.grave.push(x.id);
    }
  } else if (x.k === 'rift') {
    const ms = x.mats
        .map(i => find(s, i))
        .filter(Boolean)
        .sort((a, b) => !!b.pt - !!a.pt),
      names = (emit({k: 'rift', id: x.id, p: me, mats: x.mats}), ms.filter(u => live(u) && !u.pt)).map(u => u.id),
      pin = ms.some(u => u.eq === 'PIN');
    ms.forEach(u => leave(s, u, 'grave'));
    q.rs = 1;
    take(q.rifts, x.id);
    const u = put(s, me, x.id, x.st, {hm: x.st});
    names.forEach(
      i =>
        FX[i]?.mat &&
        once(s, me, 'm' + i) &&
        by({id: i, p: me, at: 'pile'}, () => {
          emit({k: 'use', id: i, p: me, at: 'pile'});
          FX[i].mat(s, me);
        })
    );
    if (pin)
      by({id: 'PIN', p: me, at: 'pile'}, () => {
        emit({k: 'use', id: 'PIN', p: me, at: 'pile'});
        draw(s, me);
      });
    arrive(s, me, u, 'rift');
    settle(s);
    if (hasC(q, 'RESO') && inA(x.id, 'k') && s.win < 0) {
      by({id: 'RESO', p: me, at: 'back'}, () => {
        emit({k: 'cont', p: me, id: 'RESO'});
        for (const w of foes(s, me).slice()) if (!w.fd) harm(s, w, 30 * countC(q, 'RESO'));
      });
    }
  }
}
// Cards you draw at the start of your turn (the very first turn of a match: always one)
const DRAWS = 2;
function startTurn(s) {
  const me = s.cur,
    q = s.p[me];
  Object.assign(q, {ns: 0, set: 0, rs: 0});
  s.p[1 - me].lost = 0;
  s.noatk = false;
  s.p.forEach((z, i) => {
    z.used = {};
    z.bd = 0;
    z.f.forEach(u => {
      u.cov = u.sav = false;
      if (i !== me) u.arr = false;
    });
    if (i !== me)
      z.m.forEach(u => {
        u.arr = false;
      });
  });
  q.f.forEach(u => {
    u.atkd = u.arr = false;
    u.enc = 0;
    u.hits = null;
  });
  q.m.forEach(u => {
    u.arr = false;
  });
  for (let i = s.t > 1 ? s.dr || DRAWS : 1; i > 0; i--) draw(s, me); // dr: a lesson stacks its own cards
  if (s.win >= 0) return;
  const st = (id, f) =>
    q.stage === id &&
    by({id, p: me, at: 'stage'}, () => {
      emit({k: 'stagefx', p: me, id});
      f();
    });
  if (!q.f.length && take(q.grave, 'BACK_n'))
    by({id: 'BACK_n', p: me, at: 'grave'}, () => {
      emit({k: 'use', id: 'BACK_n', p: me, at: 'grave'});
      special(s, me, 'BACK_n', null, 'grave');
    });
  if (s.win >= 0) return;
  const sun = up(s, me).find(u => u.id === 'SUNL_g' && !u.neg);
  if (sun) fire(sun, () => repair(s, me));
  if (q.f.length < ZONES) st('SHOW', () => token(s, me, 'WISP_f', 1));
  for (let n = countC(q, 'LINE'); n > 0 && s.p[1 - me].f.length > q.f.length && q.f.length < ZONES; n--)
    by({id: 'LINE', p: me, at: 'back'}, () => {
      emit({k: 'cont', p: me, id: 'LINE'});
      token(s, me, 'WISP_f', 1);
    });
  if (crewed(s, me) && !s.p[1 - me].bd) st('DINER', () => scorch(s, me, 20 * crewed(s, me), 1));
  sting(s, me, 'STACK_h', 60);
  if (q.f.length < s.p[1 - me].f.length && countP(q))
    st('GALL', () => inOrder(s, () => jump(s, me, 'Gallery at Midnight: summon one of your paintings?', true)));
  if (s.win >= 0) return;
  const ns = cardsOf(s, me, 'h');
  for (const u of q.f.slice())
    if (u.eq === 'HAT' && u.eqo === me && ns > 2 && s.win < 0 && !s.p[1 - me].bd)
      by({uid: u.uid, id: 'HAT', p: me}, () => {
        emit({k: 'use', uid: u.uid, id: 'HAT', p: me});
        scorch(s, me, 30, 1);
      });
  if (s.win >= 0) return;
  if (q.deck.length > 1)
    st('HALL', () => {
      const i = q.deck.pop(),
        um = CARDS[i].c === 'UM';
      (um ? q.hand : q.grave).push(i);
      emit({k: um ? 'search' : 'mill', p: me, id: i, top: 1});
    });
}
function endTurn(s) {
  fade(s);
  for (const q of s.p)
    for (const u of q.f.slice())
      if (u.end && !u.neg) {
        // Silence switches this off, too
        emit({k: 'doom', uid: u.uid});
        kill(s, u);
      }
  for (const q of s.p)
    for (const u of q.f.slice()) {
      u.tmp = 0;
      if (!u.fd && s.t >= (u.till || 0)) {
        const h = homeOf(u);
        if (u.st !== h) {
          u.st = h;
          emit({k: 'turn', uid: u.uid, st: h});
        }
      }
      if (u.ret) {
        q.f = q.f.filter(w => w !== u);
        const to = u.bk ? u.bk - 1 : u.own, // a match saved before bk existed
          o = s.p[to];
        u.p = to;
        u.ret = false;
        u.bk = 0;
        if (o.f.length < ZONES) o.f.push(u);
        else {
          if (!isTk(u) && !isR(u)) s.p[u.own].grave.push(u.id); // a mask can charm tokens and Rift cards too
          if (u.eq) s.p[u.eqo].grave.push(u.eq);
        }
      }
    }
  s.t++;
  s.cur = 1 - s.cur;
}

/* ---- computer player: tries every move, imagines its attacks, keeps the best ---- */
const WORTH = new Map(
    Object.keys(CARDS).map(id => {
      const c = CARDS[id];
      return [id, c.c === 'RI' ? 32 : c.c === 'UM' ? 30 : c.r === 2 ? 36 : 0.3 * c.a + 0.2 * c.h + (FX[id]?.ns || FX[id]?.hand ? 8 : 0)];
    })
  ),
  worth = id => WORTH.get(id) ?? 25,
  FROMGY = new Set([...Object.keys(FX).filter(i => FX[i].gy), 'BACK_n']),
  // Units whose effect keeps working while they stand there: the best ones to Silence
  KEEPS = new Set([
    ...Object.keys(FX).filter(i => FX[i].ig || FX[i].quick),
    ...Object.keys(WALLS),
    ...'CAPT_f GATE_b LANCE_n FULL_f RAPS ZOOM_b GLASS_n TRIO_k CHEF_h NEED_h COPY_f DRIL_g SUNL_g'.split(' ')
  ]);
const leftOf = (s, u) => Math.max(0, hpOf(s, u) - u.dmg),
  uval = (s, u) => 0.5 * (atkOf(s, u) - u.tmp) + 0.4 * leftOf(s, u) + (isTk(u) ? 5 : 15);
// What a masked unit is worth while the mask is on. An unknown one is always worth the same to the other side.
const WAIT = {PIKE_m: 98, COUR_m: 90, SCOUT_m: 85, BROOD_m: 83, LANCE_m: 93, ARCH_m: 78, SENT_m: 88, NEED_m: 81, GATE_m: 76, DUMMY_m: 18},
  burns = (s, p) => crewed(s, p) > 0 || s.p[p].stage === 'DINER',
  // some guests are worth more when there is somebody on the other side for them
  guestWorth = (s, u) => {
    let v = 0;
    for (const w of foes(s, u.p))
      if (!w.fd) {
        const k = uval(s, w);
        if (u.id === 'SENT_m') v += leftOf(s, w) <= 30 ? 0.5 * k : 4;
        else if (u.id === 'LANCE_m') v = Math.max(v, 0.5 * k);
      }
    if (u.id === 'BROOD_m') v += s.p[u.p].f.length < ZONES || u.fd ? 14 : 0;
    if (u.id === 'GATE_m' && burns(s, 1 - u.p)) v += 30;
    if (u.id === 'ARCH_m' && hidden(s, u.p).length) v += s.p[1 - u.p].stage === 'DINER' ? 45 : 18;
    return v;
  },
  maskVal = (s, u, mine) => (mine || u.kn ? (WAIT[u.id] ?? 0.5 * uval(s, u)) + (mine ? guestWorth(s, u) : 0) : 150);
const HW = 1.8,
  STYLE = {hp: 1, hand: 27, fd: 45, thr: 0.5};
// What a painting on the wall is worth: more if a better unit is waiting in it, less when the zone is nearly full.
const PT = {base: 28, per: 0.35, full: 8, fire: 25},
  // what Haetae's fire would do right now if he climbed out
  fire30 = (s, p) => {
    let v = 0;
    for (const w of foes(s, p)) if (!w.fd) v += leftOf(s, w) <= 30 ? 0.5 * uval(s, w) : 4;
    return v;
  },
  pval = (s, u) => PT.base + PT.per * worth(u.id) + (u.id === 'SENT_p' ? Math.min(PT.fire, 0.4 * fire30(s, u.p)) : 0),
  popv = (s, u) =>
    CARDS[u.id].a +
    0.5 * CARDS[u.id].h +
    (u.id === 'SENT_p'
      ? 1.5 * fire30(s, u.p)
      : u.id === 'GATE_p' && has(s.p[u.p].grave, isPic)
        ? 25
        : u.id === 'LANCE_p' && s.cur === u.p && !s.p[1 - u.p].bd
          ? 40
          : 0);
function score(s, me, battle) {
  if (s.win >= 0) return s.win === me ? 1e6 : -1e6;
  let v = 0;
  for (let i = 0; i < 2; i++) {
    const q = s.p[i];
    let y = HW * STYLE.hp * q.hp;
    if (!q.nb) y -= 40;
    if (i === me) {
      let n = 0;
      for (const c of q.hand) y += n++ < 7 ? STYLE.hand - 8 + 0.5 * worth(c) : 6;
    } else y += 34 * Math.min(q.hand.length, 7) + 6 * Math.max(0, q.hand.length - 7);
    if (q.deck.length < 4) y -= 30 * (4 - q.deck.length);
    if (q.stage) y += 38;
    if (q.sc && q.stage === 'BOOTH') y += 6 * q.sc;
    for (const u of q.f) if (u.rc && (u.id === 'BULL_z' || u.id === 'AIM_z' || u.id === 'TONIC')) y += (u.id === 'TONIC' ? 10 : 16) * u.rc;
    if (i === me && q.f.length === ZONES) for (const u of q.f) if (u.id === 'DUMMY_m') y -= 12; // a stage full of straw leaves no room for guests
    // a hidden Umbral that can't trigger is hardly worth anything
    const dim = quiet(s) ? 0.3 : stared(s, i) ? 0.6 : 1;
    for (const u of q.m) y += u.fd ? STYLE.fd * dim : u.pt ? pval(s, u) : 36;
    if (q.m.length === MZONES && countP(q)) y -= PT.full;
    for (const g of q.grave) if (FROMGY.has(g)) y += 6;
    if (i !== me && q.stage === 'DINER' && (s.p[me].hand.includes('ARCH_m') || s.p[me].deck.includes('ARCH_m'))) y += 30 * crewed(s, i);
    for (const u of q.f) {
      if (u.fd) {
        y += maskVal(s, u, i === me);
        continue;
      }
      if (u.ret) {
        y += (i === me || s.cur !== i ? -1 : 1) * uval(s, u); // charmed in its own turn: it goes home when the turn ends
        continue;
      }
      y += uval(s, u) + (u.eq ? 22 : 0) + (u.eq === 'PHONES' ? 8 * Math.min(3, traps(s.p[1 - i]).length) : 0);
      if (i === me && (u.id === 'GATE_m' || u.id === 'LION_m') && u.st === 2 && live(u) && burns(s, 1 - me)) y += 25; // a Guardian in Guard halves Burn
      if (battle && i === me && !u.atkd && u.st < 2) y += 0.4 * u.tmp;
    }
    v += i === me ? y : -y;
  }
  const q = s.p[me],
    o = s.p[1 - me];
  let th = 0,
    b = 0;
  for (const u of o.f)
    if (!u.fd) {
      const a = C(u).a;
      th += Math.min(a, 100);
    }
  for (const u of q.f)
    if (u.fd) b++;
    else {
      if (u.st > 0) b++;
      if (u.st === 2) v += 0.12 * leftOf(s, u) - 0.25 * C(u).a;
    }
  return v - (STYLE.thr * HW * STYLE.hp * th * (q.nb ? 1 : 1.6)) / (1 + b);
}
const best = (a, f) => {
  let b = null,
    bv = -1e18;
  for (const x of a) {
    const v = f(x);
    if (v > bv) {
      bv = v;
      b = x;
    }
  }
  return b;
};
// Quick answers while thinking ahead.
function auto(s, p, kind, opts, x) {
  const U = i => find(s, i);
  if (kind === 'trap') {
    const u = U(opts[0]);
    return u && !u.fd ? opts[0] : null;
  }
  if (kind === 'cover') {
    let b = null,
      bv = -1e18;
    const kc = CH,
      ke = E;
    CH = null;
    E = null;
    for (const o of [null, ...opts]) {
      const z = clone(s),
        w = find(z, o || x.y);
      if (o) w.cov = true;
      battle(z, find(z, x.x), w);
      const v = score(z, p, false);
      if (v > bv) {
        bv = v;
        b = o;
      }
    }
    CH = kc;
    E = ke;
    return b;
  }
  if (kind === 'foe')
    return best(opts, i => {
      if (i === 'stage') return 40;
      if (i[0] === 'e') return 30 + 0.2 * atkOf(s, U(+i.slice(2)));
      const u = U(i);
      if (u.fd) return 45;
      if (u.ct) return 42;
      if (u.pt) return pval(s, u) + 3 * countP(s.p[u.p]);
      if (x.atk) return atkOf(s, u);
      const v = uval(s, u) + (x.sil && KEEPS.has(u.id) ? 60 : 0);
      return x.n
        ? u.dmg + x.n >= hpOf(s, u)
          ? 200 + v
          : v * 0.2 + (40 * x.n) / leftOf(s, u)
        : x.open
          ? leftOf(s, u) * 0.2 + (s.p[1 - p].f.filter(w => !w.fd && w.st > 0).length === 1 ? 100 : 0) + v
          : v;
    });
  // What a human would pick in Truth or Dare: a strong unit is worth more than 2 cards
  if (kind === 'dare') return 0.85 * x.m - (s.p[p].hp < 200 ? 20 : 0) > 58 ? 'draw' : 'sleep';
  if (kind === 'slam')
    return best(opts, i => {
      const u = U(i);
      return hpOf(s, u) - u.dmg + C(u).a + (u.id === 'GATE_g' ? 60 : 0) - (u.atkd ? 500 : 0);
    });
  if (kind === 'buff' || kind === 'turn')
    return best(opts, i => {
      const u = U(i);
      return atkOf(s, u) * (canAttack(s, u) ? 1 : 0.2) + (u.st === 0 ? 20 : 0);
    });
  if (kind === 'equip')
    return best(opts, i => {
      const u = U(i);
      return x.id === 'VEST'
        ? leftOf(s, u) * 0.5 + (u.st > 0 ? 20 : 0) - (isGu(u) ? 25 : 0)
        : atkOf(s, u) * (canAttack(s, u) ? 1 : 0.4) + (isTk(u) ? -15 : 0) + (u.st === 2 ? -30 : 0);
    });
  if (kind === 'give') return best(opts, i => -(U(i).fd ? maskVal(s, U(i), true) : uval(s, U(i))));
  if (kind === 'guess') return pickGroup(s, U(x.u));
  if (kind === 'pay') return best(opts, i => -worth(i));
  if (kind === 'stance') return x.tok ? 1 : opts.includes(2) ? 2 : opts[0];
  if (kind === 'dump') return best(opts, i => (FROMGY.has(i) ? 40 : 0) + (CARDS[i].c === 'UM' ? 20 : 0) + CARDS[i].h * 0.1);
  if (kind === 'painting') return best(opts, i => (x.spend ? -pval(s, U(i)) : popv(s, U(i))));
  if (kind === 'hang') return best(opts, i => CARDS[i].a + 0.5 * CARDS[i].h);
  const q = s.p[p];
  return best(opts, i => worth(i) - (q.hand.includes(i) ? 9 : 0) + (kind === 'field' ? CARDS[i].a * 0.5 : 0));
}
// Who could be behind an unknown mask: every masked card there is, less the copies its owner has already shown.
let DEEP = 0;
const unknown = u => u.fd && !u.kn && u.p !== SEE,
  swap = (u, id) => {
    u.id = id;
    u.k = CARDS[id];
  },
  guests = (s, u) => {
    const q = s.p[u.p],
      seen = id => q.grave.filter(i => i === id).length + q.f.filter(w => w.id === id && (!w.fd || w.kn)).length;
    return [...MASKED].map(id => [id, Math.max(0, (id === 'DUMMY_m' ? 1 : 3) - seen(id))]).filter(g => g[1]);
  };
// The computer guesses like a person: by who could still be there, never by looking.
const pickGroup = (s, u) => {
  if (u.kn) return GROUPS.find(g => inA(u.id, g)) || GROUPS[0];
  let a = 0,
    b = 0;
  for (const [id, k] of guests(s, u)) {
    if (inA(id, GROUPS[0])) a += k;
    if (inA(id, GROUPS[1])) b += k;
  }
  return Math.random() * (a + b) < a ? GROUPS[0] : GROUPS[1];
};
function imagine(s) {
  for (let k = 0; k < 14 && s.win < 0; k++) {
    DEEP++;
    const b = pickAttack(s);
    DEEP--;
    if (!b) break;
    if (b.emp) boost(s, b.x, b.emp);
    else {
      const t = b.t && find(s, b.t);
      if (t && unknown(t)) swap(t, 'MASK');
      attack(s, b.x, b.t || null);
    }
  }
}
// How good is this position for me, once the attacks and the rival's reply are played out?
function judge(z, me, m1) {
  veil(z, me);
  if (z.win >= 0) return score(z, me, false);
  if (z.cur !== me) return score(z, me, false);
  if (m1 && z.t > 1) imagine(z);
  if (z.win >= 0) return score(z, me, false);
  const b = score(z, me, false);
  endTurn(z);
  z.noatk = false;
  z.p.forEach(q => {
    q.bd = 0;
    q.f.forEach(u => {
      u.cov = u.sav = false;
    });
  });
  z.p[z.cur].f.forEach(u => {
    u.atkd = u.arr = false;
    u.enc = 0;
    u.hits = null;
  });
  imagine(z);
  // If every line loses, the table before the last blow still decides, so the computer plays on instead of giving up.
  if (z.win >= 0) return score(z, me, false) + (z.win === me ? 0 : b);
  return b * 0.4 + score(z, me, false) * 0.6;
}
const think = (p, f) => {
  const k = [CH, E, SEE];
  CH = null;
  E = null;
  SEE = p;
  try {
    return f();
  } finally {
    [CH, E, SEE] = k;
  }
};
function prune(s, v) {
  const by = {};
  for (const a of v) if (a.mats) (by[a.id + a.st] = by[a.id + a.st] || []).push(a);
  const ok = new Set(),
    cost = a =>
      a.mats.reduce((n, i) => {
        const u = find(s, i);
        return (
          n + (u.fd && s.p[u.p].f.includes(u) ? maskVal(s, u, true) : u.pt ? pval(s, u) : uval(s, u)) - (u.atkd ? 12 : 0) - (FX[u.id]?.mat ? 15 : 0)
        );
      }, 0);
  for (const k in by)
    by[k]
      .sort((a, b) => cost(a) - cost(b))
      .slice(0, 2)
      .forEach(a => ok.add(a));
  return v.filter(a => !a.mats || ok.has(a));
}
// Things the computer can't see by looking one turn ahead: a Stage lasts, Taeon's Bargain opens the Rift and pays for a Rift card, The Bill is better after a big hit, and Voted Off is too good for a small unit. Below 160 HP the Bargain breaks your own last shield, so then it has to look good by itself.
const hunch = (s, me, id) =>
  CARDS[id].stage
    ? 4
    : id === 'DEAL'
      ? s.p[me].nb === SHIELDS
        ? 110
        : s.p[me].hp > 160
          ? 30
          : 0
      : id === 'BILL' && s.p[me].lost < 50
        ? -40
        : id === 'VOTE' && topAtk(s, 1 - me) < 60
          ? -30
          : 0;
// Giving up a guest who could take the mask off this very turn wastes what it does: reveal first, give it up afterwards.
const HASTE = 45,
  hasty = (s, a) =>
    (a.mats || (a.trib ? [a.trib] : [])).reduce((n, i) => {
      const u = find(s, i);
      return n + (u.fd && s.p[u.p].f.includes(u) && canShow(s, u) && (FX[u.id]?.own || FX[u.id]?.rev) ? HASTE : 0);
    }, 0);
// The computer thinks on a copy in which every guest of the rival it hasn't seen is the stand-in, so it can't act on what is behind the mask.
const veil = (s, me) => {
  for (const u of s.p[1 - me].f) if (u.fd && !u.kn) swap(u, 'MASK');
  return s;
};
function pickAction(s, m1, noise = 0) {
  const me = s.cur;
  s = veil(clone(s), me);
  return think(me, () => {
    const n = () => (noise ? (Math.random() - 0.5) * noise : 0);
    let bv = judge(clone(s), me, m1) + 0.5,
      b = null;
    for (const a of prune(s, actions(s, m1))) {
      const z = clone(s);
      z.seed = 1 + Math.floor(Math.random() * 2e9);
      apply(z, a);
      const v = judge(z, me, m1) + n() + (a.k === 'rite' ? hunch(s, me, a.id) : 0) - hasty(s, a);
      if (v > bv) {
        bv = v;
        b = a;
      }
    }
    return b;
  });
}
// Best next attack, or null. Face-down cards are treated as unknown.
// An attack that does nothing at all. Somebody who slips up may attack badly, but not for 0 damage.
const idle = (s, u, t) => {
  const v = preview(s, u.uid, t && t.uid);
  return !v.unknown && !v.dmg && !v.foe && !v.kill && !v.stop;
};
function pickAttack(s, noise = 0) {
  const me = s.cur;
  if (!DEEP) s = veil(clone(s), me);
  return think(me, () => {
    const base = score(s, me, true);
    let bv = base + 1,
      b = null;
    const fight = (u, t, bo) => {
      const go = id => {
        const z = clone(s);
        if (bo) boost(z, bo, u.uid);
        if (id) swap(find(z, t.uid), id);
        attack(z, u.uid, t ? t.uid : null);
        return score(z, me, true);
      };
      if (!t || !unknown(t)) return go();
      if (DEEP) return go('MASK');
      let v = 0,
        n = 0;
      for (const [id, k] of guests(s, t)) {
        v += k * go(id);
        n += k;
      }
      return v / n;
    };
    for (const u of s.p[me].f) {
      if (!canAttack(s, u) && !canBoost(s, u)) continue;
      for (const t of canAttack(s, u) ? [null, ...s.p[1 - me].f] : []) {
        if (!legalTarget(s, t, u)) continue;
        if (noise && idle(s, u, t)) continue;
        const v = fight(u, t) + (noise ? (Math.random() - 0.5) * noise : 0);
        if (v > bv) {
          bv = v;
          b = {x: u.uid, t: t && t.uid};
        }
      }
      if (canBoost(s, u))
        for (const t of s.p[me].f)
          if (t !== u && canAttack(s, t)) {
            const T = [null, ...s.p[1 - me].f].filter(w => legalTarget(s, w, t));
            let a = -1e18,
              c = -1e18;
            for (const w of T) {
              a = Math.max(a, fight(t, w, u.uid));
              c = Math.max(c, fight(t, w));
            }
            const v = base + a - Math.max(c, base); // no gift for an attack that still isn't worth making
            if (v > bv) {
              bv = v;
              b = {x: u.uid, emp: t.uid};
            }
          }
    }
    return b;
  });
}
// What an attack would do from public information only: hidden cards stay unknown.
// eyes: the player who is looking. An unknown mask shows nothing. A mask the rival has seen through (kn) is worked out in full, and so is your own.
function preview(s, xi, ti, eyes = s.cur) {
  const t = ti && find(s, ti);
  if (t && t.fd && !t.kn && t.p !== eyes) return {unknown: true};
  const z = clone(s),
    k = [CH, E];
  CH = null;
  E = [];
  const x_ = find(z, xi),
    y_ = ti ? find(z, ti) : null;
  if (y_ && y_.p !== x_.p && sits(z, y_)) y_.st = 2;
  battle(z, x_, y_);
  const ev = E;
  [CH, E] = k;
  const sum = i => ev.filter(e => e.k === 'hit' && e.uid === i).reduce((n, e) => n + e.n, 0),
    hp = ev.find(e => e.k === 'hp' && e.p === 1 - s.cur);
  return {
    dmg: sum(ti),
    kill: !!ti && !find(z, ti),
    hangs: ev.some(e => e.k === 'enter' && e.pt && e.from === ti),
    back: sum(xi),
    lost: !find(z, xi),
    foe: hp ? hp.n : 0,
    shield: !!hp?.broke,
    wins: z.win === s.cur,
    stop: ev.some(e => e.k === 'stop')
  };
}

/* ---- playing something for real: work it out on a copy, stopping at every choice ---- */
function work(s, fn, ans) {
  const z = clone(s),
    k = [CH, E];
  CH = {ans, i: 0, ask: true};
  E = [];
  SRC = null;
  try {
    fn(z);
    return {z, ev: E};
  } catch (e) {
    if (!(e instanceof Ask)) throw e;
    return {ask: e, z, ev: E};
  } finally {
    [CH, E] = k;
  }
}
function solve(s, fn, ans, ask) {
  if (ask.kind === 'guess') return pickGroup(s, find(s, ask.info.u));
  if (ask.kind === 'dare') return think(ask.p, () => auto(s, ask.p, 'dare', ask.opts, ask.info));
  let bv = -1e18,
    b = null;
  const p = ask.p,
    o = ask.opts.length > 14 ? ask.opts.slice(0, 14) : ask.opts;
  const first = think(p, () =>
    auto(
      s,
      p,
      ask.kind === 'trap' ? 'none' : ask.kind,
      ask.kind === 'trap' || ask.kind === 'cover'
        ? []
        : o.filter(i => typeof i === 'string' || (typeof i === 'number' && (ask.kind === 'stance' || find(s, i)))),
      ask.info || {}
    )
  );
  for (const x of [...(ask.opt ? [null] : []), ...o]) {
    const v =
      think(p, () => {
        const z = clone(s);
        CH = {ans: [...ans, x], i: 0, ask: false};
        fn(z);
        CH = null;
        return judge(z, p, true);
      }) -
      (ask.kind === 'trap' && x != null ? 12 : 0) +
      (x != null && x === first ? 3 : 0) +
      (x === 'BALL' && ask.kind === 'gain' && s.p[p].stage !== 'BALL' && !s.p[p].hand.includes('BALL') ? 25 : 0) +
      (x === 'ARCH_m' && ask.kind === 'gain' && s.p[1 - p].stage === 'DINER' && !s.p[p].hand.includes(x) ? 45 : 0);
    if (v > bv) {
      bv = v;
      b = x;
    }
  }
  return b;
}
// Both sides played by the computer. Returns the new state.
function run(s, fn) {
  const ans = [];
  for (let n = 0; n < 40; n++) {
    const r = work(s, fn, ans);
    if (!r.ask) return r.z;
    ans.push(solve(s, fn, ans, r.ask));
  }
  throw Error('too many choices');
}
// Cards that still wait for their real picture. They follow the rules, but the page keeps them out of packs, the collection, the list of all cards and the deck builder.
// When a picture is there: put it in art/ID.jpg, run `npm run cards ID`, look at the card, and take its id off this list.
const SOON = new Set(''.split(' ').filter(Boolean));
// A deck is offered as soon as none of its cards, and no token of its crew, is on that list. Its crew's packs come out on the same day.
// Until then even the finished cards of that crew wait, so nobody finds half a crew.
const deckReady = k =>
    !!DECKS[k] && ![...listOf(k), ...DECKS[k].rifts, ...Object.keys(TOKENS).filter(i => TAG[k] && inA(i, TAG[k]))].some(i => SOON.has(i)),
  openCrews = () => Object.fromEntries(Object.entries(CREW).filter(([c]) => deckReady(Object.keys(TAG).find(k => TAG[k] === c)))),
  cardWaits = id => {
    const of = Object.keys(CREW).filter(c => inA(id, c)),
      open = openCrews();
    return SOON.has(id) || (of.length > 0 && !of.some(c => open[c]));
  };
// Printed on the cards: rarity (1 Demo Tape to 4 Breakout Single) and the full art versions (5 Midnight Encore, 6 Lost Master).
const RARITY = {
    'PIKE_k': 2,
    'COUR_k': 1,
    'SCOUT_k': 1,
    'BROOD_k': 2,
    'LANCE_k': 3,
    'READ_k': 1,
    'CIND_k': 1,
    'SORI_k': 2,
    'PIKE_n': 2,
    'COUR_n': 1,
    'SCOUT_n': 1,
    'LANCE_n': 3,
    'ARCH_n': 2,
    'CIND_n': 2,
    'NEED_n': 1,
    'HOLL_n': 2,
    'PIKE_g': 2,
    'COUR_g': 1,
    'SENT_g': 1,
    'ARCH_g': 2,
    'KEEP_g': 1,
    'GATE_g': 3,
    'CIND_g': 1,
    'HOLL_g': 2,
    'PIKE_f': 2,
    'COUR_f': 1,
    'SCOUT_f': 1,
    'BROOD_f': 2,
    'CAPT_f': 3,
    'LANCE_f': 3,
    'CIND_f': 2,
    'NEED_f': 1,
    'PIKE_b': 2,
    'COUR_b': 1,
    'BROOD_b': 2,
    'GATE_b': 1,
    'CIND_b': 2,
    'HOLL_b': 1,
    'PIKE_h': 2,
    'COUR_h': 1,
    'BROOD_h': 1,
    'NEED_h': 1,
    'LANCE_h': 3,
    'CIND_h': 2,
    'HOLL_h': 2,
    'TORCH': 1,
    'CRY': 1,
    'CROSS': 1,
    'ASH': 1,
    'CONC': 1,
    'PASS': 1,
    'STITCH': 1,
    'AGAIN': 1,
    'SMASH': 1,
    'CHECK': 1,
    'STEAL': 2,
    'ROOF': 2,
    'HALL': 2,
    'DOOR': 2,
    'SHOW': 2,
    'RESO': 2,
    'WALLS': 2,
    'CASES': 2,
    'CHANT': 2,
    'PIN': 1,
    'SHARD': 2,
    'NAP': 1,
    'PLAY': 1,
    'CRIB': 2,
    'HANDS': 2,
    'BOOST': 1,
    'MEAL': 1,
    'PEPPER': 2,
    'DINER': 2,
    'SAUCE': 1,
    'HAT': 1,
    'VEST': 1,
    'TOWEL': 1,
    'CHIM_k': 4,
    'MOON_k': 4,
    'GREAT_k': 4,
    'TRIO_k': 4,
    'DIVS_k': 6,
    'DIVH_k': 6,
    'DIVB_k': 6,
    'HARV_n': 4,
    'GLASS_n': 4,
    'THUN_n': 4,
    'FIVE_n': 4,
    'TITAN_g': 4,
    'PUPP_g': 4,
    'ARIA_g': 4,
    'CREW_g': 4,
    'SUN_f': 4,
    'ROAR_f': 4,
    'RIDE_f': 4,
    'FULL_f': 4,
    'ZOOM_b': 4,
    'WAIL_b': 4,
    'DREAM_b': 4,
    'PILE_b': 4,
    'CHEF_h': 4,
    'SKATE_h': 4,
    'STACK_h': 4,
    'RUSH_h': 4,
    'AIR': 4,
    'BATH': 4,
    'RAPS': 4,
    'SPARK_f': 1,
    'WISP_f': 1,
    'FLARE_f': 1,
    'BURG_h': 1,
    'POT': 2,
    'SUSS': 1,
    'MIX': 2,
    'VOTE': 2,
    'MUTE': 2,
    'TRADE': 1,
    'FOLK': 4,
    'UNDER': 3,
    'AGENT': 2,
    'HONM': 2,
    'PHONES': 1,
    'LINE': 1,
    'STARE': 2,
    'PLUG': 3,
    'BREAK': 2,
    'TONIC': 1,
    'STORM': 2,
    'HUSH': 2,
    'PATT_k': 3,
    'SWAP_k': 2,
    'KNIV_k': 4,
    'BACK_n': 2,
    'MIC_n': 2,
    'DEAL': 2,
    'DRIL_g': 2,
    'SLAM': 2,
    'SUNL_g': 4,
    'COPY_f': 2,
    'SURF_f': 1,
    'VOICE': 1,
    'DRES_b': 2,
    'BOO_b': 2,
    'DARE': 1,
    'FOOD_h': 2,
    'BILL': 1,
    'EYES_h': 4,
    // Masked Ball
    'PIKE_m': 2,
    'COUR_m': 1,
    'SCOUT_m': 2,
    'BROOD_m': 2,
    'LANCE_m': 3,
    'ARCH_m': 2,
    'SENT_m': 1,
    'NEED_m': 3,
    'GATE_m': 2,
    'CIND_m': 1,
    'HOLL_m': 1,
    'BALL': 2,
    'CIRCLE': 2,
    'STRAW': 1,
    'MIDNT': 1,
    'GUESS': 2,
    'HOST_m': 4,
    'FACE_m': 4,
    'DUET_m': 4,
    'LION_m': 4,
    'DUMMY_m': 1,
    // The three starters
    'JOG_r': 1,
    'LAMP_r': 1,
    'WARM_r': 1,
    'HUM_r': 2,
    'ROOST_r': 1,
    'SCARF_r': 3,
    'PARRY_r': 2,
    'CART_i': 1,
    'COIN_i': 1,
    'SLIDE_i': 1,
    'LOST_i': 2,
    'GRAN_i': 2,
    'PRESS_i': 3,
    'WRONG_i': 2,
    'HOP_z': 1,
    'NOTE_z': 1,
    'TOSS_z': 1,
    'PAGE_z': 2,
    'TURT_z': 2,
    'BULL_z': 3,
    'PRIZE_z': 2,
    'BLADE': 2,
    'RAMP': 1,
    'FEET': 1,
    'POLE': 2,
    'SUDS': 1,
    'SHAKE': 1,
    'BELT': 2,
    'BOOTH': 1,
    'RAIN': 1,
    'RISE_r': 4,
    'GLOW_r': 4,
    'FLOOR_i': 4,
    'HURL_i': 4,
    'AIM_z': 4,
    'BOOM_z': 4,
    // Living Paintings
    'PIKE_p': 2,
    'SCOUT_p': 1,
    'READ_p': 1,
    'BROOD_p': 2,
    'COUR_p': 1,
    'SENT_p': 2,
    'GATE_p': 3,
    'LANCE_p': 3,
    'CIND_p': 2,
    'HOLL_p': 1,
    'FRAME': 2,
    'COAT': 1,
    'GALL': 2,
    'SPLAT': 1,
    'OUT': 2,
    'FIVE_p': 4,
    'RIDE_p': 4,
    'MOON_p': 4,
    'DRAG_p': 4,
    'FRAM_p': 1
  },
  FULLART = [
    ['PIKE_k', 5, 'hana5'],
    ['PIKE_k', 6, 'hana6'],
    ['GATE_g', 5, 'jun5'],
    ['BROOD_k', 5, 'ryeon5'],
    ['HOLL_n', 5, 'nabi5'],
    ['STEAL', 5, 'voice5'],
    ['CHIM_k', 5, 'CHIM_k5'],
    ['CHIM_k', 6, 'CHIM_k6'],
    ['MOON_k', 5, 'MOON_k5'],
    ['HARV_n', 5, 'HARV_n5'],
    ['HARV_n', 6, 'HARV_n6'],
    ['GLASS_n', 5, 'GLASS_n5'],
    ['TITAN_g', 5, 'TITAN_g5'],
    ['TITAN_g', 6, 'TITAN_g6'],
    ['ARIA_g', 5, 'ARIA_g5'],
    ['SUN_f', 5, 'SUN_f5'],
    ['SUN_f', 6, 'SUN_f6'],
    ['ROAR_f', 5, 'ROAR_f5'],
    ['ZOOM_b', 5, 'ZOOM_b5'],
    ['ZOOM_b', 6, 'ZOOM_b6'],
    ['DREAM_b', 5, 'DREAM_b5'],
    ['CHEF_h', 5, 'CHEF_h5'],
    ['CHEF_h', 6, 'CHEF_h6'],
    ['SKATE_h', 5, 'SKATE_h5'],
    ['DIVS_k', 6, 'DIVS_ka'],
    ['DIVH_k', 6, 'DIVH_ka'],
    ['DIVB_k', 6, 'DIVB_ka']
  ];
if (typeof module !== 'undefined')
  module.exports = {
    SOON,
    DRAWS,
    deckReady,
    openCrews,
    cardWaits,
    LINEUP,
    DIVINE,
    MASKED,
    hide,
    mix,
    canShow,
    forEyes,
    COUNT,
    COLLECT,
    WEAK,
    fade,
    ONCE,
    crewed,
    onField,
    scorch,
    sleeps,
    crawls,
    homeOf,
    homeId,
    playable,
    bare,
    hasC,
    traps,
    ZONES,
    MZONES,
    CARDS,
    DECKS,
    CREW,
    TAG,
    RARITY,
    FULLART,
    FX,
    CEL,
    RITES,
    LIMITS,
    newGame,
    startTurn,
    endTurn,
    pickAction,
    pickAttack,
    attack,
    boost,
    apply,
    actions,
    worth,
    listOf,
    run,
    work,
    solve,
    score,
    find,
    atkOf,
    hpOf,
    uval,
    clone,
    preview,
    C,
    isGu,
    canAttack,
    canBoost,
    giftOf,
    legalTarget
  };
