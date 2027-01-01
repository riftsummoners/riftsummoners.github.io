/* ============================================================
   THE CAST FILE. Everything about who is in the game lives here.
   To swap characters: change the words and colors below, then
   replace the pictures in the art folder that have the same names.
   See HOW-TO-SWAP.md. No other file needs to change.
   ============================================================ */
window.CAST = {
  title: 'Kpop Defenders',
  tagline: 'Protect the Honmoon. Defend the stage.',
  voiceWord: 'souls',

  // Only needed if a picture is not a .webp file, for example: { 'sori-1': 'sori-1.png' }
  pictures: {},

  // How the characters sit inside each box of a sprite sheet (6 across, 4 down).
  // feet: how far down the feet are, from 0 to 1. size: how much of the box the character uses, from 0 to 1.
  // If your new sheets fill the box with the feet near the bottom, use { feet: 0.93, size: 1 }.
  // One fighter can have its own: add sheet: { feet: 0.93, size: 1 } to that fighter below.
  sheet: {feet: 0.82, size: 0.7},
  demonSheet: {feet: 0.82, size: 0.7},
  // One picture that is laid out differently, for example: { 'sori-1': { feet: 0.93, size: 1 } }
  oneSheet: {},

  // What each fighter throws is the "throws" line of that fighter below. The picture is in the art folder: 4 boxes across, 2 down.
  //   1 evolution 1, 2 evolution 2, 3 evolution 3, 4 the hit, 5 demon form, 6 robot form, 7 god form, 8 the piece on the ground.
  // fly: 'spin' turns fast, 'point' flies tip first, 'tumble' rocks a little, 'flat' lies flat like a hoop,
  //      'run' runs along the road, 'up' bursts out of the ground. size: how wide it is. The road is 26 wide.

  // The three final paths every fighter can take, and the super attack each one gives.
  paths: {
    demon: {name: 'Demon', about: 'Fire and curses', color: '#ff5a4a', super: 'Hellfire'},
    robot: {name: 'Robot', about: 'Ice and rapid fire', color: '#38e8ff', super: 'Satellite Beam'},
    god: {name: 'God', about: 'Huge hits from the sky', color: '#ffd75a', super: 'Judgment'}
  },

  // Twelve fighters. Keep the ids (sori, hana, ...): the pictures use them as file names.
  // The first three are the ones a new player starts with. job: one short word in the shop.
  // attack: blade, ring, drum, flame, thorn, charge, frost, words, slam, bolt or burst. Use each once.
  // colors: main, bright, deep. They tint the attacks, the floor ring and the cards.
  // eyes: how far down the eyes are in the cut- painting, from 0 to 1. It keeps the face in view when a big move is used.
  // faceTop (optional): where the face starts in evolutions 1, 2, 3 and the final forms, for the small card picture. Bigger moves the crop down.
  fighters: [
    {
      id: 'sori',
      name: 'Rumi',
      job: 'All-round',
      eyes: 0.233,
      crew: 'HUNTR/X',
      attack: 'blade',
      throws: {picture: 'attack-sori', fly: 'point', size: 38},
      colors: ['#ff62c2', '#fff2fe', '#942ddd'],
      does: 'Throws crystal swords through a line of demons.',
      forms: ['Rookie Rumi', 'HUNTR/X Leader Rumi', 'Golden Honmoon Rumi'],
      perks: ['One sword cuts through a few demons in a row', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Hellclaw Rumi', 'Five burning swords at once'],
        robot: ['Frostblade Rumi', 'Four homing ice blades that freeze demons'],
        god: ['Tempest Rumi', 'A winged sword drives demons back up the road']
      }
    },
    {
      id: 'hana',
      name: 'Mira',
      job: 'Crowds',
      eyes: 0.33,
      crew: 'HUNTR/X',
      attack: 'ring',
      throws: {picture: 'attack-hana', fly: 'spin', size: 39},
      colors: ['#fe61ad', '#fdf2ff', '#935ff9'],
      faceTop: [88, 88, 88, 74],
      does: 'A spinning crescent blade hits on the way out and back.',
      forms: ['Dance Practice Mira', 'Lead Dancer Mira', 'Full Moon Mira'],
      perks: ['One crescent, out and back', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Blood Moon Mira', 'Three burning crescents'],
        robot: ['Twin Rotor Mira', 'Two giant rotors that freeze and shock'],
        god: ['Starfall Mira', 'Six star blades fall anywhere on screen']
      }
    },
    {
      id: 'bom',
      name: 'Zoey',
      job: 'Close up',
      eyes: 0.238,
      crew: 'HUNTR/X',
      attack: 'drum',
      throws: {picture: 'attack-bom', fly: 'point', size: 35},
      colors: ['#38f5de', '#ffffbe', '#187eaa'],
      faceTop: [80, 56, 56, 60],
      does: 'Her beat hits every nearby demon and sends crystal daggers flying.',
      forms: ['Bedroom Rapper Zoey', 'Main Rapper Zoey', 'Maximum Volume Zoey'],
      perks: ['Two quick beats and a few daggers', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Hellbeat Zoey', 'Four beats that set nearby demons on fire'],
        robot: ['Bass Cannon Zoey', 'A sonic beam that shocks and shoves'],
        god: ['Thunderclap Zoey', 'Five thunderbeats that stun']
      }
    },
    {
      id: 'taeon',
      name: 'Jinu',
      job: 'Fire',
      eyes: 0.389,
      crew: 'Saja Boys',
      attack: 'flame',
      throws: {picture: 'attack-taeon', fly: 'tumble', size: 34},
      colors: ['#ff703d', '#fff2c7', '#c43476'],
      faceTop: [52, 44, 52, 52],
      does: 'Throws burning mirror shards that leave fire on the road.',
      forms: ['Rookie Jinu', 'Saja Boys Leader Jinu', 'Broken Mirror Jinu'],
      perks: ['A shard starts a small fire', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Inferno King Jinu', 'Three hellfire shards at once'],
        robot: ['Plasma Jinu', 'A plasma beam sets demons on fire'],
        god: ['Phoenix Jinu', 'A phoenix shard sets the road ablaze']
      }
    },
    {
      id: 'roan',
      name: 'Romance Saja',
      job: 'Traps',
      short: 'Romance',
      eyes: 0.249,
      crew: 'Saja Boys',
      attack: 'thorn',
      throws: {picture: 'attack-roan', fly: 'point', size: 34},
      colors: ['#ff78ae', '#ffee99', '#b9226e'],
      does: 'Throws roses that bloom into thorn patches on the road.',
      forms: ['Secret Admirer Romance Saja', 'Golden Rose Romance Saja', 'Midnight Rose Romance Saja'],
      perks: ['A rose patch hurts whoever walks over it', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Blood Rose Romance', 'Three thickets make defeated demons explode'],
        robot: ['Cyber Rose Romance', 'Six homing roses slow their targets'],
        god: ['Eden Rose Romance', 'Five golden roses strike from above']
      }
    },
    {
      id: 'geon',
      name: 'Abby Saja',
      job: 'Pushes',
      short: 'Abby',
      eyes: 0.351,
      crew: 'Saja Boys',
      attack: 'charge',
      throws: {picture: 'attack-geon', fly: 'run', size: 52},
      colors: ['#4ce7ae', '#fff4cc', '#f75078'],
      does: 'Summons a spirit bull that pushes demons back and hits the big ones extra hard.',
      forms: ['Gym Rookie Abby Saja', 'Powerhouse Abby Saja', 'Raging Bull Abby Saja'],
      perks: ['A bull charge that shoves demons back', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Hellhorn Abby', 'A burning bull sets the road on fire'],
        robot: ['Cryo Fist Abby', 'A freezing ground strike'],
        god: ['Titan Abby', 'Two golden bulls drop from the sky']
      }
    },
    {
      id: 'yul',
      name: 'Mystery Saja',
      job: 'Freezes',
      short: 'Mystery',
      eyes: 0.284,
      crew: 'Saja Boys',
      attack: 'frost',
      throws: {picture: 'attack-yul', fly: 'tumble', size: 34},
      colors: ['#a9baff', '#ecffff', '#7c5cce'],
      does: 'Sings ice notes that freeze demons and make them take more damage.',
      forms: ['Quiet Trainee Mystery Saja', 'Velvet Voice Mystery Saja', 'Frozen Harmony Mystery Saja'],
      perks: ['Freezes a small group', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Phantom Mask Mystery', 'Four cursed notes slow demons down'],
        robot: ['Absolute Zero Mystery', 'A beam of ice'],
        god: ['Winter King Mystery', 'A blizzard pulls demons in']
      }
    },
    {
      id: 'niko',
      name: 'Baby Saja',
      job: 'Bosses',
      short: 'Baby',
      eyes: 0.319,
      crew: 'Saja Boys',
      attack: 'words',
      throws: {picture: 'attack-niko', fly: 'point', size: 33},
      colors: ['#47dedf', '#ffffd9', '#e54998'],
      does: 'Fires fast rap verses from his mic. Great against bosses.',
      forms: ['Rookie Rapper Baby Saja', 'Word Thief Baby Saja', 'Stolen Verse Baby Saja'],
      perks: ['One fast verse after another', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Infernal Verse Baby', 'Three flaming verses at once'],
        robot: ['Missile Mic Baby', 'Seven homing shouts'],
        god: ['Divine Voice Baby', 'One shout jumps to 10 demons']
      }
    },
    {
      id: 'jun',
      name: 'Security Guard',
      job: 'Stuns',
      short: 'Guard',
      eyes: 0.289,
      crew: 'Tour Crew',
      attack: 'slam',
      throws: {picture: 'attack-jun', fly: 'up', size: 38},
      colors: ['#ffb53d', '#fff7c1', '#646dac'],
      does: 'Slams the road and stuns nearby demons. Hits the big ones extra hard.',
      forms: ['Backstage Guard', 'Head of Security', 'Unbreakable Guard'],
      perks: ['Stone spikes with a short stun', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Underworld Guard', 'Splits the road with fire in both directions'],
        robot: ['Ironclad Guard', 'Freezing drills erupt in a wide ring'],
        god: ['Heavenly Guardian', 'A giant golden crystal falls from the sky']
      }
    },
    {
      id: 'biseul',
      name: 'Flight Attendant Demon',
      job: 'Chains',
      short: 'Attendant',
      eyes: 0.395,
      crew: 'Strange Encounters',
      attack: 'bolt',
      throws: {picture: 'attack-biseul', fly: 'tumble', size: 30},
      colors: ['#bb76fa', '#f8ecff', '#f13578'],
      faceTop: [58, 54, 54, 52],
      does: 'Pours lightning from a storm cup. It jumps between demons.',
      forms: ['Cabin Crew Demon', 'Teacup Storm Demon', 'Thunder Queen Demon'],
      perks: ['Lightning jumps from demon to demon', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Void Empress', 'A black hole drags demons in'],
        robot: ['Tesla Queen', 'Lightning keeps jumping to 12 demons'],
        god: ['Sky Goddess', 'Five giant storms drop from the sky']
      }
    },
    {
      id: 'tiger',
      name: 'Tiger',
      job: 'Hunter',
      eyes: 0.3,
      crew: 'Strange Encounters',
      attack: 'pounce',
      throws: {picture: 'attack-tiger', fly: 'point', size: 40},
      colors: ['#4aa8ff', '#eaf6ff', '#2a3fd0'],
      does: 'Sinks into the ground and pops up right under a demon, claws first. He smells hidden ones, and his bird brings a little hype.',
      forms: ['Doorstep Tiger', 'Shadow Tiger', 'Wild Night Tiger'],
      perks: ['One swipe from below', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Ember Claw Tiger', 'Pops up in three places and sets them on fire'],
        robot: ['Frost Mech Tiger', 'Two icy strikes that freeze demons'],
        god: ['Mountain Guardian Tiger', 'One giant golden paw that stuns everything around it']
      }
    },
    {
      id: 'siwan',
      name: 'Idol Host',
      job: 'Helper',
      short: 'Host',
      eyes: 0.259,
      crew: 'Front Row',
      attack: 'burst',
      throws: {picture: 'attack-siwan', fly: 'spin', size: 33},
      colors: ['#34dbc9', '#fff4ab', '#e6a143'],
      does: 'Throws exploding prize envelopes. Nearby fighters attack faster.',
      forms: ['Backstage Host', 'Awards Host', 'Golden Encore Host'],
      perks: ['Nearby fighters attack a little faster', 'Everything hits 15% harder', 'Everything hits 30% harder'],
      finals: {
        demon: ['Cursed Contract Host', 'Four contracts curse demons and make them explode'],
        robot: ['Rocket Host', 'Eight rocket envelopes hunt demons down'],
        god: ['Divine Awards Host', 'Giant winged envelopes fall on the strongest demons']
      }
    }
  ],

  // The upgrade tree of every attack style: three branch names, then five upgrades in each, [name, what it does]. The numbers are in sim.js.
  trees: {
    pounce: {
      branches: ['Pounce', 'Shadow', 'Magpie'],
      ups: [
        [
          ['Quick Paws', 'Attacks 15% faster'],
          ['Night Prowl', 'NEW MOVE: pops up under the four strongest demons, one after another'],
          ['Sharper Claws', 'Everything hits 35% harder'],
          ['Longer Hunt', 'Hunts seven demons instead'],
          ['Lord of the Mountain', 'Hunts twelve, and his roar turns every demon around']
        ],
        [
          ['Long Tunnel', 'Reaches 20% farther'],
          ['Pop-Up', 'Every 3rd attack he pops up twice'],
          ['Boo!', 'Demons stay stunned much longer'],
          ['Big Paws', 'Claw marks are 35% wider'],
          ['Everywhere at Once', 'Every attack he pops up twice']
        ],
        [
          ['Shiny Things', 'The bird brings more hype in every wave'],
          ['Lookout', 'Each hit marks a demon, and marks make everyone hit it harder'],
          ['Six Eyes', 'He shows hidden demons to everyone, and hits 15% harder'],
          ['Bigger Nest', 'The bird brings three times as much, and marks count double'],
          ['Not My Friend', 'Marked demons below 20% health are gone']
        ]
      ]
    },
    blade: {
      branches: ['Storm', 'Wind', 'Edge'],
      ups: [
        [
          ['Quick Wrist', 'Attacks 15% faster'],
          ['Thousand Cuts', 'NEW MOVE: a storm of blades that follows demons'],
          ['Sharper Edge', 'Everything hits 35% harder'],
          ['Long Set', 'The storm lasts twice as long'],
          ['Ten Thousand Cuts', 'Two storms at once, twice as strong']
        ],
        [
          ['Stiff Breeze', 'Every 3rd attack is a gust that blows demons back'],
          ['Wide Slash', 'Cuts are wider and fly farther'],
          ['Headwind', 'Every 2nd attack is a gust, and it blows harder'],
          ['Updraft', 'Gusts lift demons into the air, where they are helpless'],
          ['Typhoon', 'Every attack is a gust, with 2 more cuts']
        ],
        [
          ['Long Blades', 'Cuts go through 2 more demons'],
          ['Follow Through', 'Leftover damage flies into the next demon'],
          ['Armor Piercer', 'Cuts go through armor and umbrellas'],
          ['Cross Cut', 'Every 3rd attack strikes twice'],
          ['Final Bow', 'Every attack strikes twice']
        ]
      ]
    },
    ring: {
      branches: ['Carousel', 'Dizzy', 'Crescents'],
      ups: [
        [
          ['Wider Arc', 'Crescents are 25% wider'],
          ['Merry-Go-Round', 'NEW MOVE: crescents circle her and hit everything close'],
          ['Rainbow Spin', 'Everything hits 35% harder'],
          ['Second Ride', 'More crescents, a bigger circle, more time'],
          ['Grand Carousel', 'Crescents circle the whole crew']
        ],
        [
          ['Spin Cycle', 'Hits often make demons walk the wrong way'],
          ['Tug of War', 'Hits pull demons back up the road'],
          ['Round and Round', 'Demons stay dizzy twice as long'],
          ['Motion Sickness', 'Dizzy demons take 40% more damage from everyone'],
          ['Upside Down', 'Dizziness spreads to every demon nearby']
        ],
        [
          ['Long Throw', 'Reaches farther'],
          ['Hang Time', 'Hits linger and strike again'],
          ['Twin Moons', 'One more crescent'],
          ['Quick Crescent', 'Attacks 35% faster'],
          ['Moon Shower', 'Two more crescents that go through armor']
        ]
      ]
    },
    drum: {
      branches: ['Drop', 'Dance', 'Volume'],
      ups: [
        [
          ['Warm-Up', 'Attacks 15% faster'],
          ['Drop the Beat', 'NEW MOVE: the whole road has to dance'],
          ['Bass Boost', 'Everything hits 35% harder'],
          ['Extended Mix', 'They dance twice as long'],
          ['World Tour', 'The crew attacks twice as fast while they dance']
        ],
        [
          ['Catchy Rhythm', 'Every 4th attack makes demons stop and dance'],
          ['Stage Presence', 'Reaches 20% farther'],
          ["Can't Stop", 'Every 3rd attack makes them dance, for longer'],
          ['Dance Battle', 'Dancing demons take 50% more damage from everyone'],
          ['Everybody Dance', 'Every 2nd attack makes them dance']
        ],
        [
          ['Heavy Blades', 'Hits 25% harder'],
          ['Reverb', 'Every attack echoes, and she finds hidden demons'],
          ['Blade Flurry', 'One more beat and 4 more daggers'],
          ['Interruption', 'Every 4th attack stops demon powers for 3 seconds'],
          ['Wall of Sound', 'Echoes are three times as strong and push demons back']
        ]
      ]
    },
    flame: {
      branches: ['Flashover', 'Embers', 'Mirrors'],
      ups: [
        [
          ['Hot Glass', 'Demons burn longer'],
          ['Flashover', 'NEW MOVE: sets every demon on fire, then they explode'],
          ['Sharp Reflection', 'Everything hits 35% harder'],
          ['Chain Reaction', 'They explode twice'],
          ['Shattered Sky', 'The whole road burns for 6 seconds too']
        ],
        [
          ['Blast Radius', 'Fires are 25% wider'],
          ['Cinders', 'Demons that burn away leave fire behind'],
          ['Afterburn', 'Fires burn 60% longer'],
          ['Clinging Embers', 'Fires slow demons down'],
          ['Lava Flow', 'Two more fires, all of them wider']
        ],
        [
          ['Quick Cast', 'Attacks 15% faster'],
          ['Dry Heat', "Burning demons can't heal and take 15% more damage"],
          ['Mirror Blaze', 'Burning hurts twice as much'],
          ['Blue Flame', 'Burns Ember Masks and melts armor'],
          ["Dragon's Breath", 'Fire jumps from demon to demon']
        ]
      ]
    },
    thorn: {
      branches: ['Fates', 'Garden', 'Grip'],
      ups: [
        [
          ['Longer Stems', 'Reaches 20% farther'],
          ['Tangled Fates', 'NEW MOVE: ties 5 demons together. Hurt one, hurt all'],
          ['Sharper Thorns', 'Everything hits 35% harder'],
          ['Tighter Knots', 'Ties 8 demons, and they share more'],
          ['One Heart', 'Ties every demon on the road']
        ],
        [
          ['Extra Thorns', 'Roses hit 5 more times'],
          ['Self-Seeding', 'Beaten demons often grow new roses'],
          ['Double Bouquet', 'One more rose patch each time'],
          ['Evergreen', 'Roses last twice as long'],
          ['Secret Garden', 'Two more patches, all of them wider']
        ],
        [
          ['Sticky Sap', 'Slows demons for longer'],
          ['Deep Roots', 'Every 3rd hit holds a demon in place'],
          ['Poison Petals', 'Cursed demons explode when they die'],
          ['Strangle', 'Held demons keep getting hurt'],
          ['Venus Trap', 'Every 7 seconds a giant flower swallows a demon whole']
        ]
      ]
    },
    charge: {
      branches: ['Stampede', 'Rodeo', 'Horns'],
      ups: [
        [
          ['Longer Run', 'The bull runs 30% farther'],
          ['Stampede', 'NEW MOVE: three giant bulls run up the road'],
          ['Thick Neck', 'Everything hits 35% harder'],
          ['The Herd', 'Five bulls'],
          ['Running of the Bulls', 'Nine bulls']
        ],
        [
          ['Toss', 'Throws the first demon it hits back up the road'],
          ['Big Shove', 'Pushes demons back harder'],
          ['Juggler', 'Throws the first 3 demons'],
          ['Crash Landing', 'Thrown demons land with a blast'],
          ['Into Orbit', 'Thrown demons land all the way back at the start']
        ],
        [
          ['Bull Rush', 'Attacks 15% faster'],
          ['Head of Steam', 'Each demon hit in a row takes more damage'],
          ['Trample', 'Stuns whatever it runs over'],
          ['Bronze Horns', 'Smashes armor and umbrellas'],
          ['Twin Bulls', 'Every charge is two bulls']
        ]
      ]
    },
    frost: {
      branches: ['Ice Age', 'Deep Freeze', 'Harmony'],
      ups: [
        [
          ['Cold Front', 'Reaches 20% farther'],
          ['Ice Age', 'NEW MOVE: the whole road freezes for 2 seconds'],
          ['Black Ice', 'Everything hits 35% harder'],
          ['Deep Winter', 'Freezes them almost twice as long'],
          ['Absolute Zero', 'The ice bursts when it breaks']
        ],
        [
          ['Colder Notes', 'Demons stay frozen longer'],
          ['Brittle', 'Frozen demons take even more damage from everyone'],
          ['Ice Shards', 'Demons beaten while frozen burst into ice'],
          ['Frostbite', 'Freezes Frost Masks too, and big demons for the full time'],
          ['Glacier', 'Freezes huge groups']
        ],
        [
          ['Quick Tempo', 'Attacks 15% faster'],
          ['Second Voice', 'One more note'],
          ['Slow Song', 'Hits slow demons down for 3 seconds'],
          ['Cold Shoulder', 'Slowed demons take 25% more damage from everyone'],
          ['Full Choir', 'Three more notes']
        ]
      ]
    },
    words: {
      branches: ['Rewind', 'Callout', 'Flow'],
      ups: [
        [
          ['Louder Mic', 'Verses also hit demons next to the target'],
          ['Rewind', 'NEW MOVE: nearby demons go back 3 seconds'],
          ['Harder Bars', 'Everything hits 35% harder'],
          ['Say It Again', 'Rewound demons take a big hit, and it reaches farther'],
          ['From the Top', 'Sends every demon back to the start']
        ],
        [
          ['Name Drop', 'Each hit marks a demon, and marks make everyone hit it harder'],
          ['Bounty', 'Demons he hits pay 30% more hype'],
          ['Spotlight', 'He sees hidden demons'],
          ['Beef', 'Marks work twice as well on bosses and buses'],
          ['Cancelled', 'Marked demons below 20% health are gone']
        ],
        [
          ['Faster Flow', 'Attacks 15% faster'],
          ['Punchline', 'Every 5th hit does triple damage'],
          ['Double Time', 'Attacks 30% faster'],
          ['Hard Bars', 'Verses go through armor and umbrellas'],
          ['Rap God', 'One more verse at a time, and every 3rd hit is a punchline']
        ]
      ]
    },
    slam: {
      branches: ['Breaker', 'Security', 'Bodyguard'],
      ups: [
        [
          ['Heavy Boots', 'Hits 25% harder'],
          ['World Breaker', 'NEW MOVE: a wave of rock rolls up the road'],
          ['Iron Fists', 'Everything hits 35% harder'],
          ['Aftershock', 'A second wave follows'],
          ['Fault Line', 'Three waves that stun']
        ],
        [
          ['Good Boy', 'His dog fetches demons twice as often'],
          ['Velvet Rope', 'Every 4th slam puts up a rope that stops demons'],
          ['Longer Line', 'The rope holds twice as long'],
          ['Pat-Down', 'Demons waiting at the rope keep getting hurt'],
          ['VIP Only', 'Twice as many ropes. Even bosses have to wait']
        ],
        [
          ['Wide Stance', 'Reaches 20% farther'],
          ['Dead Center', 'Demons right next to him take 50% more damage'],
          ['Knockout', 'Longer stuns'],
          ['On Duty', "Fighters near him can't be silenced"],
          ['Double Slam', 'Every slam strikes twice']
        ]
      ]
    },
    bolt: {
      branches: ['Supercell', 'Static', 'Voltage'],
      ups: [
        [
          ['Longer Arc', 'Lightning jumps once more'],
          ['Supercell', 'NEW MOVE: a storm cloud that hunts demons'],
          ['Dark Clouds', 'Everything hits 35% harder'],
          ['Long Storm', 'The cloud lasts twice as long'],
          ['Perfect Storm', 'Three clouds']
        ],
        [
          ['Static Cling', 'Demons stay shocked longer and take more damage'],
          ['Lights Out', 'Hits Lantern Ghouls and Hype Demons first, for double damage'],
          ['Short Circuit', 'Hits can stop a demon for a moment'],
          ['Conductor', 'Shocked demons take 50% more damage from everyone'],
          ['Blackout', 'Every 5th attack hits every shocked demon again']
        ],
        [
          ['Quick Charge', 'Attacks 15% faster'],
          ['Building Charge', 'Each hit makes the next one on that demon stronger'],
          ['Chain Lightning', 'Lightning jumps 3 more times'],
          ['Live Wire', 'Lightning goes through armor and umbrellas'],
          ['Overcharge', 'Every 2nd attack strikes twice']
        ]
      ]
    },
    burst: {
      branches: ['Finale', 'Envelopes', 'Host'],
      ups: [
        [
          ['Bigger Bang', 'Explosions are 20% wider'],
          ['Grand Finale', 'NEW MOVE: fireworks fill the road'],
          ['Better Powder', 'Everything hits 35% harder'],
          ['Second Barrage', 'Twice as many fireworks'],
          ['Standing Ovation', 'Three times as many, and they pay hype']
        ],
        [
          ['Big Tip', 'He pays you more hype after every wave'],
          ['Under the Table', 'Some demons take the bribe and turn on their friends'],
          ['Better Offer', 'More demons take the bribe'],
          ['Royalties', 'He pays you a lot of hype after every wave'],
          ['Everyone Has a Price', 'Many demons take it, and they explode at the end']
        ],
        [
          ['Warm Welcome', 'Neighbors attack even faster'],
          ['Fan Service', 'Neighbors sometimes launch fireworks'],
          ['Confetti', 'Explosions scatter small ones'],
          ['Full House', 'His help reaches farther'],
          ['And the Winner Is', 'Every 9 seconds a fighter wins an award and hits 3 times as hard for 5 seconds']
        ]
      ]
    }
  },

  // Permanent upgrades, bought between shows. The numbers are in sim.js, the words are here. {n} becomes the current bonus.
  boosts: {
    power: ['Vocal Power', '+{n}% attack damage'],
    tempo: ['Tempo', '+{n}% attack speed'],
    reach: ['Stage Presence', '+{n}% range'],
    open: ['Opening Hype', '+{n}% hype at the start'],
    fans: ['Fan Support', '+{n}% hype from demons'],
    sales: ['Record Sales', '+{n}% echoes'],
    encore: ['Quick Encore', 'Moves, group attacks and the crowd fill up {n}% faster'],
    last: ['Lasting Impression', 'Fire, ice, stuns and crew moves last {n}% longer']
  },
  branches: {stage: 'Stage', fight: 'Fight', back: 'Backstage'},
  perks: {
    opening: ['Opening Act', 'Fighters and upgrades cost 8% less.'],
    duet: ['Duet', 'Fighters standing close together attack 10% faster.'],
    solo: ['Lead Singer', 'The fighter you spent the most hype on hits 25% harder.'],
    headliner: ['Double Headliner', 'Every fighter can take two upgrade branches all the way.'],
    sound: ['Sound Check', "Everyone's first attack in each wave hits 4 times as hard."],
    quick: ['Quick Change', 'A fighter who gets an upgrade attacks 50% faster for 8 seconds.'],
    ovation: ['Standing Ovation', 'Breaking the boss shield wakes everyone and doubles attack speed for 8 seconds.'],
    lastencore: ['Last Encore', 'Once per show, losing your last soul gives it back and shoves every demon far down the road.'],
    draw: ['Lucky Draw', 'Pick from four rewards after a show, not three.'],
    reroll: ['Second Opinion', 'Swap the rewards for new ones, once per show.'],
    savings: ['Savings Account', 'Every cleared wave pays extra hype, plus 5% interest on hype you have not spent.'],
    scout: ['Talent Scout', 'Every third show gives an extra pick.']
  },

  // Three moves the player taps. "face" is the fighter whose painting sweeps across for the big one.
  moves: [
    {
      id: 'wave',
      name: 'Light Stick Wave',
      short: 'Wave',
      color: '#7fe9ff',
      does: ['Slows every demon by half for 4 seconds', 'Slows by 60% for 5 seconds', 'Slows by 70% for 6 seconds']
    },
    {
      id: 'encore',
      name: 'Double Time',
      short: 'Double',
      color: '#ffd75a',
      does: ['Everyone attacks twice as fast for 6 seconds', 'Twice as fast for 8 seconds', 'Twice as fast for 10 seconds']
    },
    {
      id: 'chorus',
      name: 'Final Chorus',
      short: 'Chorus',
      color: '#ff7ad9',
      face: 'sori',
      does: ['Hits every demon on screen', 'Hits every demon even harder', 'Hits every demon for massive damage']
    }
  ],

  // Gold cracks into a red, red cracks into a white, brutes burst into two imps, Ember and Frost Masks hide a gold.
  // Ember masks cannot burn and hate ice. Frost masks cannot freeze and hate fire.
  demons: {
    shade: 'White Mask',
    imp: 'Horn Imp',
    red: 'Red Mask',
    brute: 'Ram Brute',
    kite: 'Kite Ghost',
    lantern: 'Lantern Ghoul',
    gold: 'Gold Mask',
    brolly: 'Umbrella Goblin',
    scalper: 'Ticket Scalper',
    sneak: 'Stagehand',
    mole: 'Dig Imp',
    bell: 'Bronze Bell',
    hyper: 'Hype Demon',
    bus: 'Ghost Tour Bus',
    ember: 'Ember Mask',
    frost: 'Frost Mask',
    doll: 'Stitch Doll'
  },
  // what each demon does, for the demon book
  demonDoes: {
    shade: 'Walks to the stage. That is all it does.',
    imp: 'Small and very fast.',
    red: 'Cracks open into a White Mask.',
    brute: 'Big and tough. Bursts into two imps and takes 6 souls.',
    kite: "Flies over the road. Roses, bulls, ropes and ground slams can't reach it.",
    lantern: 'Heals the demons around it.',
    gold: 'Cracks open into a Red Mask.',
    brolly: 'Blocks the first 6 hits. Fire burns the umbrella right away.',
    scalper: 'Steals hype, not a soul. Catch it before it gets away to get the hype back, and more.',
    sneak: 'Hides in the dark. Only a few fighters find it. Light Stick Wave lights it up.',
    mole: 'Digs under the road. Most attacks miss it there. Shaking the ground throws it out.',
    bell: 'Small hits bounce off its armor. Shock it first, or hit hard.',
    hyper: 'Makes demons nearby run faster.',
    bus: "Can't be frozen, pushed or tricked. When it breaks, 8 demons jump out. Takes 15 souls.",
    ember: "Can't burn. Hates ice. Hides a Gold Mask.",
    frost: "Can't freeze. Hates fire. Hides a Gold Mask.",
    doll: 'Sews itself back up. Fire stops that.'
  },
  // The warning one wave before a kind comes for the first time: what it does, and who is good against it (the ones the player owns are shown).
  // A fighter who needs an upgrade for it has the branch (0 to 2) and the step behind them.
  demonAsk: {
    imp: ['Very fast.', {hana: '', bom: '', yul: '', niko: ''}],
    red: ['Has a White Mask inside.', {hana: '', bom: '', sori: ''}],
    brute: ['Slow and tough, two imps inside.', {sori: '', niko: '', biseul: ''}],
    kite: ['Flies straight over the bends.', {sori: '', hana: '', bom: '', niko: '', yul: ''}],
    lantern: ['Heals the others.', {sori: '', biseul: '', jun: '', taeon: ''}],
    gold: ['Has a Red Mask inside.', {hana: '', bom: '', sori: ''}],
    brolly: ['Blocks 6 hits.', {taeon: '', bom: '', hana: '', niko: ''}],
    scalper: ['Steals hype.', {niko: '', tiger: '', hana: ''}],
    sneak: ['Hidden.', {tiger: '', bom: [2, 2], niko: [1, 3]}],
    mole: ['Digs under the road.', {bom: '', jun: '', tiger: ''}],
    bell: ['Small hits bounce off.', {jun: '', biseul: '', sori: [2, 3]}],
    hyper: ['Makes the others faster.', {niko: '', biseul: '', sori: ''}],
    bus: ['Huge, 8 demons inside.', {niko: '', biseul: '', sori: ''}],
    ember: ['Fire does nothing.', {yul: '', hana: '', sori: '', bom: ''}],
    frost: ['Ice does nothing.', {taeon: '', hana: '', sori: '', bom: ''}],
    doll: ['Heals itself. Hit it hard.', {taeon: '', sori: '', niko: ''}],
    muyeol: ['Silences fighters, raises a shield.', {niko: '', biseul: '', sori: ''}]
  },
  // Where the head is in each detailed picture (evolution 1, 2, 3, demon, robot, god), for the portraits
  heads: {
    sori: [
      [178, 75],
      [155, 77],
      [168, 70],
      [200, 88],
      [164, 72],
      [183, 82]
    ],
    hana: [
      [186, 93],
      [187, 85],
      [180, 103],
      [212, 120],
      [183, 92],
      [182, 97]
    ],
    bom: [
      [183, 65],
      [173, 53],
      [180, 53],
      [202, 82],
      [153, 55],
      [207, 78]
    ],
    yul: [
      [168, 68],
      [215, 62],
      [160, 72],
      [170, 73],
      [168, 72],
      [155, 95]
    ],
    niko: [
      [150, 73],
      [145, 77],
      [163, 73],
      [174, 77],
      [148, 75],
      [150, 85]
    ],
    jun: [
      [165, 75],
      [167, 75],
      [175, 80],
      [170, 70],
      [177, 83],
      [177, 98]
    ],
    taeon: [
      [173, 70],
      [173, 68],
      [182, 92],
      [177, 92],
      [171, 78],
      [168, 102]
    ],
    roan: [
      [173, 67],
      [170, 62],
      [180, 77],
      [180, 80],
      [173, 70],
      [170, 92]
    ],
    geon: [
      [197, 83],
      [172, 85],
      [188, 108],
      [185, 87],
      [187, 104],
      [178, 87]
    ],
    biseul: [
      [195, 78],
      [177, 70],
      [192, 78],
      [167, 88],
      [180, 70],
      [165, 72]
    ],
    siwan: [
      [187, 77],
      [163, 65],
      [163, 78],
      [175, 78],
      [150, 78],
      [168, 72]
    ],
    tiger: [
      [215, 228],
      [211, 235],
      [212, 228],
      [208, 262],
      [224, 221],
      [225, 201]
    ]
  },
  // The concert. stars: who is on the opening screen, left, middle, right. group: the attack a full group does together. lines: what they say in a show.
  feel: {
    hd: 1, // art/hd-NAME-FORM.webp: a full figure without background, 2 by 3. art/eye-NAME-FORM.webp: a strip with their eyes, 3 by 1
    stars: ['hana', 'sori', 'bom'],
    group: {
      hx: {
        crew: 'HUNTR/X',
        hint: 'HUNTR/X is ready. Tap the button with all three faces.',
        steps: ['{n} stops them!', '{n} pulls them in!', '{n} cuts through!']
      },
      sj: {
        crew: 'Saja Boys',
        hint: 'The Saja Boys are ready. Tap the button with their faces.',
        steps: ['{n} turns heads!', '{n} joins in!', '{n} finishes it!']
      }
    },
    need: 'Put Rumi, Mira and Zoey on the map, or three Saja Boys.',
    lines: {
      start: [
        ['sori', 'Mics on. Blades up.'],
        ['hana', "Let's finish before dinner."],
        ['bom', "Hi, everybody! Please don't get eaten!"]
      ],
      sing: [
        ['bom', 'That section is SO loud. I love them.'],
        ['sori', 'They are singing. Keep going.'],
        ['hana', 'Okay. That side is good.']
      ],
      full: [
        ['sori', "That's all of them. Close it!"],
        ['bom', 'EVERYBODY is singing! Do it, do it!'],
        ['hana', "That's everyone. Hit it."]
      ],
      quiet: [
        ['hana', 'That side went quiet. Not on my watch.'],
        ['bom', 'No, no, no, they stopped singing!'],
        ['sori', 'They took some. Not one more.']
      ],
      rescue: [
        ['bom', "Got you! You're safe!"],
        ['hana', 'Stay behind me.'],
        ['sori', 'Welcome back.']
      ],
      low: [
        ['sori', 'Not one more soul.'],
        ['hana', 'Nobody else gets taken. Nobody.'],
        ['bom', 'Hold the line! Please!']
      ],
      boss: [
        ['sori', "He's here. Stay together."],
        ['hana', 'Ugh. Him again.'],
        ['bom', 'Big mouth, big target.']
      ]
    }
  },
  boss: {
    id: 'muyeol',
    name: 'Demon King Gwi-Ma',
    eyes: 0.228,
    short: 'Gwi-Ma',
    does: 'Silences fighters and raises a shield that a move breaks. From wave 20 he calls more demons. From wave 30 he steps through the Rift.'
  },
  // the thing on each stage a player can tap
  props: {
    sign: ['Storm Drum', 'Lightning strikes every demon'],
    cases: ['Road Cases', 'Four cases roll up the road'],
    mirror: ['Magic Mirror', 'Demons get dizzy and turn around'],
    burger: ['Order Up', 'A giant burger falls on the demons'],
    pillow: ['Pillow Fort', 'Demons fall asleep'],
    pyro: ['Fire Jets', 'Fire shoots up along the road']
  },

  // How hard a show is: the words for B.tiers in sim.js, and the demon who stands for it
  tiers: [
    {name: 'Rehearsal', word: 'Easy', demon: 'shade'},
    {name: 'Live show', word: 'Normal', demon: 'brute'},
    {name: 'Sold out', word: 'Hard', demon: 'muyeol'}
  ],

  // The six maps, easy to hard. A show stays on one map. short: for a small phone.
  stages: [
    {
      name: 'Rooftop in the Rain',
      ground: '#1a1f4d',
      art: 1,
      floorAt: 0.722,
      floor: ['#16204a', '#0b0f2c'],
      glow: ['#ffdca6', '#a9c4ff'],
      rain: 1,
      song: 'rooftop'
    },
    {
      name: 'Backstage',
      ground: '#3a0c26',
      art: 2,
      floorAt: 0.672,
      floor: ['#2c1638', '#120a20'],
      glow: ['#ffc878', '#ff9a5a'],
      rain: 0,
      song: 'backstage'
    },
    {
      name: 'Hall of Broken Mirrors',
      short: 'Broken Mirrors',
      ground: '#0c2f38',
      art: 3,
      floorAt: 0.672,
      floor: ['#23134a', '#0d0722'],
      glow: ['#e4f7f2', '#9fdccf'],
      rain: 0,
      song: 'mirrors'
    },
    {
      name: 'Midnight Diner',
      ground: '#2b2028',
      art: 6,
      floorAt: 0.43,
      floor: ['#3a0f34', '#16061a'],
      glow: ['#ffbe7a', '#ff8f40'],
      rain: 0,
      song: 'diner2'
    },
    {
      name: 'The Sleepover',
      ground: '#33245f',
      art: 5,
      floorAt: 0.7,
      floor: ['#1a1c5a', '#0a0b2a'],
      glow: ['#ffe3a8', '#c3bfee'],
      rain: 0,
      song: 'sleep'
    },
    {
      name: 'The Encore',
      ground: '#11143a',
      art: 4,
      floorAt: 0.728,
      floor: ['#14184a', '#080a26'],
      glow: ['#ffe6b0', '#fff5dc'],
      rain: 0,
      song: 'encore'
    }
  ]
};
