/* What every upgrade does, as a moving picture and one short line.
   UPS.of(kind, branch, step) gives { type, n, fx, text }. UPS.draw(g, w, h, t, u, o) paints the picture. The numbers themselves are in sim.js. */
window.UPS = (() => {
  // type:number:look | the line under the picture. Three branches of five
  const T = {
    pounce: [
      [
        'faster:15|Attacks 15% faster',
        'move|Tap it to hit the 4 strongest demons',
        'harder:35|Hits 35% harder',
        'more:3|The move hits 7 demons',
        'turn|The move hits 12 demons and turns them around'
      ],
      [
        'farther:20|Reaches 20% farther',
        'twice:3|Every 3rd attack strikes twice',
        'longer:.6:stun|Demons stay stunned much longer',
        'wider:35|Claws hit a 35% wider area',
        'twice:1|Every attack strikes twice'
      ],
      [
        'hype:x1|The bird brings more hype in every wave',
        'mark|Demons he hits take more damage from everyone',
        'see|Shows hidden demons to everyone, hits 15% harder',
        'hype:x3|The bird brings 3 times the hype, marks count double',
        'finish|Marked demons under 20% health are gone'
      ]
    ],
    blade: [
      [
        'faster:15|Attacks 15% faster',
        'move|Tap it: a storm of blades chases demons',
        'harder:35|Hits 35% harder',
        'longer:1:storm|The storm lasts twice as long',
        'more:1|Two storms at once, twice as strong'
      ],
      [
        'push:3|Every 3rd attack blows demons back',
        'wider:30|Wider cuts that fly farther',
        'push:2|Every 2nd attack blows them back, harder',
        "hold:0:lift|Blown demons float and can't move",
        'push:1|Every attack blows them back, with 2 more cuts'
      ],
      [
        'pierce:2|Cuts through 2 more demons',
        'pierce:0|Leftover damage hits the next demon',
        'armor|Cuts through armor and umbrellas',
        'twice:3|Every 3rd attack strikes twice',
        'twice:1|Every attack strikes twice'
      ]
    ],
    ring: [
      [
        'wider:25|Crescents are 25% wider',
        'move|Tap it: crescents circle her and hit everything close',
        'harder:35|Hits 35% harder',
        'more:2|The move gets more crescents and lasts longer',
        'team|The move circles the whole crew'
      ],
      [
        'turn|Hits often make demons walk the wrong way',
        'push:1|Hits pull demons back up the road',
        'longer:1:dizzy|Demons stay dizzy twice as long',
        'mark:40|Dizzy demons take 40% more damage from everyone',
        'spread:0:dizzy|Dizziness spreads to demons nearby'
      ],
      [
        'farther:25|Reaches farther',
        'twice:1|Hits linger and strike again',
        'more:1|One more crescent',
        'faster:35|Attacks 35% faster',
        'more:2|Two more crescents that cut through armor'
      ]
    ],
    drum: [
      [
        'faster:15|Attacks 15% faster',
        'move|Tap it: the whole road has to dance',
        'harder:35|Hits 35% harder',
        'longer:1:dance|They dance twice as long',
        'team|The crew attacks twice as fast while they dance'
      ],
      [
        'hold:4:dance|Every 4th attack makes demons stop and dance',
        'farther:20|Reaches 20% farther',
        'hold:3:dance|Every 3rd attack makes them dance, for longer',
        'mark:50|Dancing demons take 50% more damage',
        'hold:2:dance|Every 2nd attack makes them dance'
      ],
      [
        'harder:25|Hits 25% harder',
        'twice:1|Every attack echoes, and she finds hidden demons',
        'more:4|4 more daggers and one more beat',
        'mute:4|Every 4th attack stops demon powers for 3 seconds',
        'push:1|Echoes hit 3 times as hard and push demons back'
      ]
    ],
    flame: [
      [
        'longer:.6:burn|Demons burn longer',
        'move|Tap it: every demon burns, then explodes',
        'harder:35|Hits 35% harder',
        'boom|With the move, they explode twice',
        'leave:0:burn|The move sets the whole road on fire too'
      ],
      [
        'wider:25|Fires are 25% wider',
        'leave:0:burn|Burned demons leave fire behind',
        'longer:.6:burn|Fires last 60% longer',
        'slow|Fires slow demons down',
        'more:2|Two more fires, all of them wider'
      ],
      [
        'faster:15|Attacks 15% faster',
        "mark:15|Burning demons take 15% more damage and can't heal",
        'burn:2|Burning hurts twice as much',
        'armor|Melts armor and burns Ember Masks',
        'spread:0:burn|Fire jumps from demon to demon'
      ]
    ],
    thorn: [
      [
        'farther:20|Reaches 20% farther',
        'move|Tap it: ties 5 demons together. Hurt one, hurt all',
        'harder:35|Hits 35% harder',
        'spread:0:tie|The move ties 8 demons, and they share more',
        'spread:0:tie|The move ties every demon on the road'
      ],
      [
        'burn:2:rose|Roses hit 5 more times',
        'leave:0:rose|Beaten demons often grow new roses',
        'more:1|One more rose patch each time',
        'longer:1:rose|Roses last twice as long',
        'more:2|Two more patches, all of them wider'
      ],
      [
        'slow|Slows demons for longer',
        'hold:3:root|Every 3rd hit holds a demon in place',
        'boom|Cursed demons explode when they die',
        'burn:1:root|Held demons keep getting hurt',
        'finish:0:rose|Every 7 seconds a giant flower swallows a demon'
      ]
    ],
    charge: [
      [
        'farther:30|The bull runs 30% farther',
        'move|Tap it: three giant bulls run up the road',
        'harder:35|Hits 35% harder',
        'more:2|The move sends 5 bulls',
        'more:4|The move sends 9 bulls'
      ],
      [
        'push:1|Throws the first demon it hits back up the road',
        'push:1|Pushes demons back harder',
        'push:1|Throws the first 3 demons',
        'boom|Thrown demons land with a blast',
        'home|Thrown demons land all the way back at the start'
      ],
      [
        'faster:15|Attacks 15% faster',
        'crit:0|Each demon hit in a row takes more damage',
        'hold:1:stun|Stuns whatever it runs over',
        'armor|Smashes armor and umbrellas',
        'more:1|Every charge is two bulls'
      ]
    ],
    frost: [
      [
        'farther:20|Reaches 20% farther',
        'move|Tap it: the whole road freezes for 2 seconds',
        'harder:35|Hits 35% harder',
        'longer:1:ice|The move freezes them almost twice as long',
        'boom|The ice bursts when it breaks'
      ],
      [
        'longer:.6:ice|Demons stay frozen longer',
        'mark|Frozen demons take even more damage from everyone',
        'boom|Frozen demons burst into ice when beaten',
        'hold:1:ice|Freezes Frost Masks, and big demons for longer',
        'wider:80|Freezes huge groups'
      ],
      [
        'faster:15|Attacks 15% faster',
        'more:1|One more note',
        'slow|Hits slow demons down for 3 seconds',
        'mark:25|Slowed demons take 25% more damage from everyone',
        'more:3|Three more notes'
      ]
    ],
    words: [
      [
        'wider:60|Also hits demons next to the target',
        'move|Tap it: nearby demons go back 3 seconds',
        'harder:35|Hits 35% harder',
        'harder:80|The move hits hard and reaches farther',
        'home|The move sends every demon back to the start'
      ],
      [
        'mark|Demons he hits take more damage from everyone',
        'hype:+30%|Demons he hits pay 30% more hype',
        'see|He sees hidden demons',
        'mark:100|Marks work twice as well on bosses and buses',
        'finish|Marked demons under 20% health are gone'
      ],
      [
        'faster:15|Attacks 15% faster',
        'crit:5|Every 5th hit does triple damage',
        'faster:30|Attacks 30% faster',
        'armor|Goes through armor and umbrellas',
        'crit:3|One more verse, and every 3rd hit does triple damage'
      ]
    ],
    slam: [
      [
        'harder:25|Hits 25% harder',
        'move|Tap it: a wave of rock rolls up the road',
        'harder:35|Hits 35% harder',
        'twice:1|The move sends a second wave',
        'hold:1:stun|The move sends three waves that stun'
      ],
      [
        'push:1|His dog drags demons back twice as often',
        'hold:4:rope|Every 4th slam puts up a rope that stops demons',
        'longer:1:rope|The rope holds twice as long',
        'burn:1:rope|Demons waiting at the rope keep getting hurt',
        'hold:2:rope|Twice as many ropes, and bosses have to wait too'
      ],
      [
        'farther:20|Reaches 20% farther',
        'harder:50|Hits demons right next to him 50% harder',
        'longer:.6:stun|Stuns last longer',
        "safe|Fighters near him can't be silenced",
        'twice:1|Every slam strikes twice'
      ]
    ],
    bolt: [
      [
        'spread:0:shock|Lightning jumps to 1 more demon',
        'move|Tap it: a storm cloud hunts demons',
        'harder:35|Hits 35% harder',
        'longer:1:storm|The cloud lasts twice as long',
        'more:2|Three clouds at once'
      ],
      [
        'longer:.6:shock|Shock lasts longer and hurts more',
        'harder:100|Hits healers and hype demons first, twice as hard',
        'hold:0:stun|Hits can stop a demon for a moment',
        'mark:50|Shocked demons take 50% more damage from everyone',
        'spread:0:shock|Every 5th attack hits all shocked demons again'
      ],
      [
        'faster:15|Attacks 15% faster',
        'crit:0|Each hit makes the next one on that demon stronger',
        'spread:0:shock|Lightning jumps to 3 more demons',
        'armor|Goes through armor and umbrellas',
        'twice:2|Every 2nd attack strikes twice'
      ]
    ],
    burst: [
      [
        'wider:20|Explosions are 20% wider',
        'move|Tap it: fireworks fill the road',
        'harder:35|Hits 35% harder',
        'more:3|The move has twice as many fireworks',
        'hype:+|Three times as many, and they pay hype'
      ],
      [
        'hype:+|He pays you more hype after every wave',
        'charm|Some demons switch sides and fight for you',
        'charm|More demons switch sides',
        'hype:+|He pays you a lot of hype after every wave',
        'charm|Many demons switch sides, then explode'
      ],
      [
        'team|Fighters next to him attack even faster',
        'team|Fighters next to him sometimes launch fireworks',
        'boom|His explosions scatter small ones',
        'farther:40|His help reaches farther',
        'crit:1|Every 9 seconds a fighter hits 3 times as hard for 5 seconds'
      ]
    ]
  };
  // the name on the button in a show: a few plain words, two short lines at most
  const SHORT = {
    pounce: [
      ['Attacks faster', 'Move: hunt', 'Hits harder', 'Hunt gets 7', 'Hunt gets 12'],
      ['Reaches farther', 'Sometimes hits twice', 'Longer stuns', 'Wider claws', 'Always hits twice'],
      ['Bird brings more', 'Marks demons', 'Shows hidden', 'Bird brings 3x', 'Finishes weak ones']
    ],
    blade: [
      ['Attacks faster', 'Move: blade storm', 'Hits harder', 'Longer storm', 'Two storms'],
      ['Gusts push back', 'Bigger swords', 'More gusts', 'Gusts lift them', 'Always a gust'],
      ['Cuts 2 more', 'Damage carries on', 'Cuts armor', 'Sometimes hits twice', 'Always hits twice']
    ],
    ring: [
      ['Wider crescents', 'Move: moon ring', 'Hits harder', 'Bigger ring', 'Ring for everyone'],
      ['Makes them dizzy', 'Pulls them back', 'Dizzy for longer', 'Dizzy ones suffer', 'Dizziness spreads'],
      ['Throws farther', 'Hits again', 'One more crescent', 'Attacks faster', 'Two more, cut armor']
    ],
    drum: [
      ['Attacks faster', 'Move: all dance', 'Hits harder', 'Longer dance', 'Dance speeds crew'],
      ['Makes them dance', 'Reaches farther', 'More dancing', 'Dancers suffer', 'Dance all the time'],
      ['Hits harder', 'Echo finds hidden', '4 more daggers', 'Stops their powers', 'Huge echoes']
    ],
    flame: [
      ['Burns longer', 'Move: all burn', 'Hits harder', 'Explodes twice', 'Road on fire'],
      ['Wider fires', 'Leaves fire behind', 'Fires last longer', 'Fires slow them', 'Two more fires'],
      ['Attacks faster', 'Stops healing', 'Burns twice as hot', 'Melts armor', 'Fire jumps']
    ],
    thorn: [
      ['Reaches farther', 'Move: tie 5', 'Hits harder', 'Ties 8', 'Ties everyone'],
      ['Roses hit more', 'Roses spread', 'One more rose', 'Roses last longer', 'Two more roses'],
      ['Slows for longer', 'Holds them', 'Curses explode', 'Held ones hurt', 'Giant flower eats']
    ],
    charge: [
      ['Bull runs farther', 'Move: 3 big bulls', 'Hits harder', '5 big bulls', '9 big bulls'],
      ['Throws one back', 'Pushes harder', 'Throws 3 back', 'Landing blast', 'Back to the start'],
      ['Attacks faster', 'Hits grow', 'Bull stuns', 'Smashes armor', 'Two bulls']
    ],
    frost: [
      ['Reaches farther', 'Move: freeze all', 'Hits harder', 'Longer freeze', 'Ice bursts'],
      ['Frozen for longer', 'Frozen ones suffer', 'Ice explodes', 'Freezes the tough', 'Freezes big groups'],
      ['Attacks faster', 'One more note', 'Slows them', 'Slow ones suffer', '3 more notes']
    ],
    words: [
      ['Hits those near too', 'Move: rewind', 'Hits harder', 'Rewind hurts', 'Rewind to the start'],
      ['Marks demons', 'More hype', 'Sees hidden', 'Big ones suffer', 'Finishes weak ones'],
      ['Attacks faster', 'Every 5th hits big', 'Even faster', 'Cuts armor', 'More, bigger hits']
    ],
    slam: [
      ['Hits harder', 'Move: rock wave', 'Hits even harder', 'Second wave', '3 waves that stun'],
      ['Dog fetches more', 'Rope stops them', 'Rope lasts longer', 'Rope hurts', 'Twice the ropes'],
      ['Reaches farther', 'Strong up close', 'Longer stuns', 'Protects friends', 'Always hits twice']
    ],
    bolt: [
      ['One more jump', 'Move: storm cloud', 'Hits harder', 'Longer cloud', 'Three clouds'],
      ['Shocks for longer', 'Healers first', 'Stops some', 'Shock hurts more', 'Shocks all again'],
      ['Attacks faster', 'Hits grow', '3 more jumps', 'Cuts armor', 'Often hits twice']
    ],
    burst: [
      ['Bigger blasts', 'Move: fireworks', 'Hits harder', 'Twice the fireworks', 'Fireworks pay hype'],
      ['More hype', 'Some join you', 'More join you', 'Lots of hype', 'Many join you'],
      ['Speeds up friends', 'Friends get rockets', 'More small blasts', 'Helps from farther', 'Gives awards']
    ]
  };
  const NAME = {
    faster: 'Faster',
    harder: 'Harder',
    farther: 'Reach',
    wider: 'Wider',
    move: 'New move',
    more: 'More',
    longer: 'Longer',
    pierce: 'Cuts through',
    armor: 'Breaks armor',
    push: 'Push back',
    home: 'Back to start',
    hold: 'Stops them',
    slow: 'Slows',
    burn: 'Hurts over time',
    mark: 'Weak spot',
    twice: 'Hits twice',
    crit: 'Big hits',
    spread: 'Spreads',
    hype: 'More hype',
    finish: 'Finishes',
    see: 'Sees hidden',
    turn: 'Turns around',
    charm: 'Switch sides',
    boom: 'Explodes',
    leave: 'Stays on road',
    team: 'Helps crew',
    mute: 'No powers',
    safe: 'Protects'
  };
  const COL = {
    faster: '#5fe3ff',
    harder: '#ff7a5c',
    farther: '#8fe06a',
    wider: '#c58bff',
    move: '#ff7ad9',
    more: '#ffd75a',
    longer: '#7fb8ff',
    pierce: '#ff9a4a',
    armor: '#d7dcef',
    push: '#7fe0d0',
    home: '#7fe0d0',
    hold: '#8fb4ff',
    slow: '#8fd8ff',
    burn: '#ff8a3a',
    mark: '#ff6a9a',
    twice: '#ff9a4a',
    crit: '#ffb03a',
    spread: '#ffe14d',
    hype: '#ffd75a',
    finish: '#e9e2ff',
    see: '#fff3b0',
    turn: '#ffa6f0',
    charm: '#ff8ac4',
    boom: '#ff8a3a',
    leave: '#ff9a5a',
    team: '#8fe06a',
    mute: '#c9b8ff',
    safe: '#8fe0b0'
  };
  const ICON = {
    faster: 'M4 5l7 7-7 7M12 5l7 7-7 7',
    harder: 'M5 19L17 7M13 4l7 7M3 17l4 4M15.500 5.500L18 3l3 3-2.500 2.500',
    farther: 'M12 3v18M3 12h18M12 3L9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
    wider: 'M12 9a3 3 0 1 0 .01 0M12 3a9 9 0 1 0 .01 0',
    move: 'M12 2.500l2.900 6.300 6.800.8-5 4.700 1.300 6.800L12 17.700 6 21.100l1.300-6.800-5-4.700 6.800-.8z',
    more: 'M12 4v16M4 12h16',
    longer: 'M12 3a9 9 0 1 0 .01 0M12 7v5.500l3.500 2',
    pierce: 'M2 12h19M16 7l5 5-5 5M8 5v4M8 15v4M13 5v3M13 16v3',
    armor: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM13 4l-3 6 4 3-3 8',
    push: 'M21 4v16M17 12H3M9 6l-6 6 6 6',
    home: 'M3 4v16M21 12H7M13 6l-6 6 6 6',
    hold: 'M8 4v16M16 4v16',
    slow: 'M12 3v14M5 11l7 7 7-7M5 21h14',
    burn: 'M12 2.500c1 4.500 6 6.500 6 12a6 6 0 0 1-12 0c0-2.500 1.200-4 2.600-5.200.2 2 1 3 2.200 3.200C12.500 9 9.800 6 12 2.500z',
    mark: 'M12 5a7 7 0 1 0 .01 0M12 10.500a1.500 1.500 0 1 0 .01 0M12 1.500V6M12 18v4.500M1.500 12H6M18 12h4.500',
    twice: 'M4 7l6 10M10 7L4 17M14 9.500a3 3 0 1 1 5 2L14 17h6',
    crit: 'M12 2l2.600 7.400L22 12l-7.400 2.600L12 22l-2.600-7.400L2 12l7.400-2.600z',
    spread: 'M5 12a2 2 0 1 0 .01 0M18 5a2 2 0 1 0 .01 0M18 19a2 2 0 1 0 .01 0M7 11l9-4.500M7 13l9 4.500',
    hype: 'M12 3a9 9 0 1 0 .01 0M12 7l1.500 3.300 3.500.4-2.600 2.400.7 3.500L12 14.900l-3.100 1.700.7-3.500L7 10.700l3.500-.4z',
    finish: 'M5 11a7 7 0 1 1 14 0c0 2.500-1.500 4-3 5v3H8v-3c-1.500-1-3-2.500-3-5zM9 11.500h.01M15 11.500h.01M11 19v-2M13 19v-2',
    see: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 .01 0',
    turn: 'M20 19V11a6 6 0 0 0-12 0v6M4 13l4 4.500 4-4.500',
    charm: 'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z',
    boom: 'M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.500 3.500M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19',
    leave: 'M3 17c0-2 4-3.500 9-3.500s9 1.500 9 3.500-4 3.500-9 3.500S3 19 3 17zM12 3c.5 2.500 3 3.500 3 6a3 3 0 0 1-6 0c0-1.500 1-2.500 1.500-3',
    team: 'M8 5a3 3 0 1 0 .01 0M16.500 6a2.500 2.500 0 1 0 .01 0M2.500 20c0-4 2.500-6 5.500-6s5.500 2 5.500 6M15.500 14c3 0 5.500 2 5.500 5.500',
    mute: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6',
    safe: 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM8.500 12l2.500 2.500 4.500-5'
  };
  const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
  const parse = s => {
    const [a, text] = s.split('|'),
      [type, n, fx] = a.split(':');
    return {type, n, fx: fx || '', text};
  };
  const of = (k, b, i) => {
    const q = T[k]?.[b]?.[i];
    return q ? {...parse(q), short: SHORT[k][b][i]} : null;
  };

  /* ---- the moving pictures ---- */
  const TAU = Math.PI * 2,
    {sin, cos, min, max, floor, abs} = Math,
    clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
    INK = '#160722',
    ease = u => 1 - (1 - clamp(u)) ** 3,
    seg = (u, a, b) => clamp((u - a) / (b - a));
  function draw(g, w, h, t, u, o) {
    // everything is laid out on a page 200 wide and 100 high. o: { id, form, now, after, sprite, demon, shot, icon }
    const k = min(w / 200, h / 97);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.setTransform(k, 0, 0, k, (w - 200 * k) / 2, min(h - 100 * k, h * 0.5 - 46 * k));
    const C = COL[u.type],
      n = parseFloat(u.n) || 0,
      L = 2.4,
      c = (t % L) / L,
      turn = floor(t / L),
      Y = 82;
    let G = g.createLinearGradient(0, 0, 0, 100);
    G.addColorStop(0, '#2b1a5e');
    G.addColorStop(1, '#170d3a');
    g.fillStyle = G;
    g.fillRect(-60, -120, 320, 340);
    g.fillStyle = C;
    g.globalAlpha = 0.16;
    g.beginPath();
    g.ellipse(100, 46, 96, 50, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    const road = (y = Y, d = 11) => {
      g.fillStyle = '#0f0828';
      g.fillRect(-60, y - d - 2, 320, d * 2 + 4);
      G = g.createLinearGradient(0, y - d, 0, y + d);
      G.addColorStop(0, '#e9d9ba');
      G.addColorStop(1, '#bfa884');
      g.fillStyle = G;
      g.fillRect(-60, y - d, 320, d * 2);
    };
    const text = (s, x, y, z, col = '#fff', al = 1, by = 'center') => {
      g.save();
      g.globalAlpha = al;
      g.font = `800 ${z}px Outfit,system-ui,sans-serif`;
      g.textAlign = by;
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.lineWidth = z * 0.3;
      g.strokeStyle = INK;
      g.strokeText(s, x, y);
      g.fillStyle = col;
      g.fillText(s, x, y);
      g.restore();
    };
    const F = (x, y, act = -1, z = 78, al = 1) => {
      g.save();
      g.fillStyle = 'rgba(4,2,16,.45)';
      g.beginPath();
      g.ellipse(x, y, 15, 5, 0, 0, TAU);
      g.fill();
      o.sprite(g, o.id, o.form, act >= 0 ? 1 : 0, act >= 0 ? min(5.9, act * 6) : (t * 7) % 6, x, y, z, false, al);
      g.restore();
    };
    const D = (x, y = Y, q = {}) => {
      const z = q.z || 60;
      g.save();
      g.globalAlpha = q.al ?? 1;
      g.fillStyle = 'rgba(4,2,16,.42)';
      g.beginPath();
      g.ellipse(x, y, z * 0.2, z * 0.07, 0, 0, TAU);
      g.fill();
      g.translate(x, y - (q.up || 0));
      if (q.sq) g.scale(1 + 0.2 * q.sq, 1 - 0.2 * q.sq);
      if (q.r) {
        g.translate(0, -z * 0.3);
        g.rotate(q.r);
        g.translate(0, z * 0.3);
      }
      o.demon(g, q.k || 'shade', q.still ? 2 : 0, q.still ? 0 : ((t + (q.o || 0)) * 8) % 6, 0, 2, z, !q.back, q.tint, q.ta);
      g.restore();
    };
    const S = (x, y, z = 26, r = 0, rim = '') => o.shot(g, x, y, z, r + t * (o.spin ? 14 : 0), rim);
    const hit = (x, y, q, z = 1) => {
      if (q <= 0 || q >= 1) return;
      const R = (6 + 17 * ease(q)) * z,
        a = 1 - q;
      g.save();
      g.globalAlpha = a;
      g.translate(x, y);
      g.fillStyle = '#fff';
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const v = (i * TAU) / 16,
          m = i % 2 ? R * 0.45 : R;
        g.lineTo(cos(v) * m, sin(v) * m);
      }
      g.fill();
      g.strokeStyle = C;
      g.lineWidth = 3 * a * z;
      g.beginPath();
      g.arc(0, 0, R * 1.15, 0, TAU);
      g.stroke();
      g.restore();
    };
    const pop = (x, y, q) => {
      if (q <= 0 || q >= 1) return;
      hit(x, y, q, 1.15);
      g.save();
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + 0.4,
          r = 8 + 26 * ease(q);
        g.globalAlpha = 1 - q;
        g.fillStyle = i % 2 ? '#fff' : C;
        g.beginPath();
        g.arc(x + cos(a) * r, y + sin(a) * r * 0.8, 3.6 * (1 - q), 0, TAU);
        g.fill();
      }
      g.restore();
    };
    const arrow = (x0, y0, x1, y1, col = C, W = 6) => {
      const a = Math.atan2(y1 - y0, x1 - x0);
      for (const [q, s] of [
        [W + 5, INK],
        [W, col]
      ]) {
        g.save();
        g.lineCap = g.lineJoin = 'round';
        g.strokeStyle = s;
        g.fillStyle = s;
        g.lineWidth = q;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1 - cos(a) * 8, y1 - sin(a) * 8);
        g.stroke();
        g.translate(x1, y1);
        g.rotate(a);
        g.lineWidth = q - W + 1;
        g.beginPath();
        g.moveTo(2, 0);
        g.lineTo(-10, -9);
        g.lineTo(-10, 9);
        g.closePath();
        g.stroke();
        g.fill();
        g.restore();
      }
    };
    const ring = (x, y, r, col, dash, al = 1, f = 0.5) => {
      g.save();
      g.globalAlpha = al;
      g.strokeStyle = col;
      g.lineWidth = dash ? 2.4 : 3.4;
      if (dash) g.setLineDash([6, 5]);
      g.beginPath();
      g.ellipse(x, y, r, r * f, 0, 0, TAU);
      if (!dash) {
        g.globalAlpha = al * 0.18;
        g.fillStyle = col;
        g.fill();
        g.globalAlpha = al;
      }
      g.stroke();
      g.restore();
    };
    const glyph = (name, x, y, z, col = '#fff', lw = 2.6) => {
      g.save();
      g.translate(x - z / 2, y - z / 2);
      g.scale(z / 24, z / 24);
      const p = new Path2D(ICON[name]);
      g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = INK;
      g.lineWidth = lw + 3.6;
      g.stroke(p);
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.stroke(p);
      g.restore();
    };
    const flame = (x, y, z, q = 0) => {
      g.save();
      g.translate(x, y);
      for (const [c1, m] of [
        ['#ff5a2a', 1],
        ['#ffc04a', 0.6]
      ]) {
        g.fillStyle = c1;
        g.beginPath();
        const f = z * m * (1 + 0.14 * sin(t * 13 + q));
        g.moveTo(-f * 0.42, 0);
        g.quadraticCurveTo(-f * 0.55, -f * 0.55, sin(t * 11 + q) * 2, -f * 1.2);
        g.quadraticCurveTo(f * 0.55, -f * 0.55, f * 0.42, 0);
        g.quadraticCurveTo(0, f * 0.22, -f * 0.42, 0);
        g.fill();
      }
      g.restore();
    };
    const rose = (x, y, z) => {
      g.save();
      g.fillStyle = '#2f8a4a';
      g.beginPath();
      g.ellipse(x, y, z * 1.1, z * 0.42, 0, 0, TAU);
      g.fill();
      for (let i = 0; i < 3; i++) {
        g.fillStyle = i % 2 ? '#ff5a8a' : '#ff8ab0';
        g.beginPath();
        g.arc(x + (i - 1) * z * 0.6, y - 3 - (i % 2) * 4, z * 0.34, 0, TAU);
        g.fill();
      }
      g.restore();
    };
    // what a demon wears while something holds it
    const wear = (x, y, fx, al = 1) => {
      g.save();
      g.globalAlpha = al;
      if (fx === 'ice') {
        g.fillStyle = 'rgba(160,232,255,.55)';
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(x - 17, y - 42, 34, 44, 7);
        g.fill();
        g.stroke();
      } else if (fx === 'burn') {
        flame(x - 8, y - 4, 17, 1);
        flame(x + 8, y - 6, 20, 3);
      } else if (fx === 'rose' || fx === 'root') {
        rose(x, y, 14);
        g.strokeStyle = '#3fae5c';
        g.lineWidth = 3.4;
        g.beginPath();
        for (let i = 0; i <= 14; i++) g.lineTo(x + sin(i * 0.9) * 14, y - i * 2.6);
        g.stroke();
      } else if (fx === 'shock') {
        g.strokeStyle = '#ffe14d';
        g.lineWidth = 2.6;
        for (let j = 0; j < 3; j++) {
          g.beginPath();
          for (let i = 0; i < 4; i++) g.lineTo(x - 16 + j * 14 + sin(floor(t * 16) * 3 + i * 7 + j) * 6, y - 40 + i * 13);
          g.stroke();
        }
      } else if (fx === 'dance')
        for (let i = 0; i < 2; i++) {
          const q = (t * 0.9 + i * 0.5) % 1;
          g.globalAlpha = al * (1 - q);
          text('♪', x + (i ? 14 : -14), y - 38 - q * 16, 17, i ? '#ffd75a' : '#7fe9ff', al * (1 - q));
        }
      else if (fx === 'rope') {
        g.strokeStyle = '#e03a5a';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x - 26, y - 22);
        g.quadraticCurveTo(x - 24, y - 6, x - 22, y + 12);
        g.stroke();
        for (const v of [-24, 10]) {
          g.fillStyle = '#ffd75a';
          g.beginPath();
          g.arc(x - 26, y + v, 4, 0, TAU);
          g.fill();
        }
      } else if (fx !== 'lift' && fx !== 'storm')
        for (let i = 0; i < 3; i++) {
          const a = t * 5 + (i * TAU) / 3;
          text('★', x + cos(a) * 14, y - 46 + sin(a) * 4, 12, '#ffd75a', al);
        }
      g.restore();
    };
    const storm = (x, y) => {
      for (let i = 0; i < 6; i++) {
        const a = t * 6 + (i * TAU) / 6;
        S(x + cos(a) * 20, y + sin(a) * 9 - 14, 17, a);
      }
    };
    const throwAt = (q, x0, x1, y = 52, z = 26, rim) => {
      if (q > 0 && q < 1) S(x0 + (x1 - x0) * q, y, z, 0, rim);
    };
    const tag = (s, x = 100, y = 17, z = 19) => text(s, x, y, z, C);
    const dots = (m, on, x = 100, y = 12) => {
      for (let i = 0; i < m; i++) {
        g.fillStyle = INK;
        g.beginPath();
        g.arc(x + (i - (m - 1) / 2) * 15, y, 6.4, 0, TAU);
        g.fill();
        g.fillStyle = i < on ? (i === m - 1 ? '#fff' : C) : '#4a3f86';
        g.beginPath();
        g.arc(x + (i - (m - 1) / 2) * 15, y, i === m - 1 ? 5 : 4, 0, TAU);
        g.fill();
      }
    };
    // every k-th throw is the special one: returns [q of this throw, is it the special one]
    const every = (m, len = 0.8) => {
      const v = t / len,
        i = floor(v) % m;
      return [v % 1, i === m - 1, i];
    };
    const V = {
      faster() {
        const lane = (y, gap, al, lab, col) => {
          g.fillStyle = al < 1 ? 'rgba(10,6,30,.4)' : 'rgba(255,255,255,.1)';
          g.beginPath();
          g.roundRect(8, y - 19, 184, 38, 10);
          g.fill();
          g.save();
          g.beginPath();
          g.rect(58, y - 20, 134, 40);
          g.clip();
          g.globalAlpha = al;
          for (let x = ((t * 62) % gap) - gap; x < 150; x += gap) S(58 + x, y, 25);
          g.restore();
          text(lab, 14, y, 15, col, 1, 'left');
        };
        lane(27, 62, 0.55, 'Now', '#b8aee6');
        lane(73, 62 / (1 + (n / 100) * 2.2), 1, 'New', C);
      },
      harder() {
        road();
        const q = seg(c, 0, 0.22),
          s = seg(c, 0.22, 0.5),
          sq = s > 0 && s < 1 ? Math.exp(-s * 5) * cos(s * 16) : 0;
        F(24, 90, c < 0.3 ? c / 0.3 : -1);
        D(76, Y, {sq, tint: s > 0 && s < 0.3 ? '#fff' : 0, ta: 0.7});
        throwAt(q, 36, 72, 56, 30);
        hit(74, 56, s, 1.5);
        if (o.now) {
          text(o.now, 124, 34, 18, '#b8aee6');
          text(o.after, 162, 66, 27 + 5 * Math.exp(-s * 4) * (s > 0 ? 1 : 0), C);
          arrow(127, 48, 142, 59, '#fff', 4);
        } else tag('+' + n + '%', 150, 42, 28);
      },
      farther() {
        road();
        const r0 = 50,
          r1 = r0 * (1 + (n / 100) * 1.7),
          r = r0 + (r1 - r0) * ease(seg(c, 0.1, 0.4));
        ring(40, 82, r, C, 0);
        ring(40, 82, r0, '#fff', 1, 0.75);
        const s = seg(c, 0.62, 0.85);
        F(40, 88, c > 0.42 && c < 0.72 ? (c - 0.42) / 0.3 : -1, 70);
        D(40 + r1 - 12, Y, {o: 1, tint: s > 0 && s < 0.5 ? '#fff' : 0, ta: 0.7});
        throwAt(seg(c, 0.45, 0.62), 52, 40 + r1 - 14, 58);
        hit(40 + r1 - 12, 58, s, 1.2);
        arrow(40 + r0 + 4, 22, 40 + r1 + 8, 22);
        tag('+' + n + '%', 40 + r1 + 34 > 170 ? 40 + (r0 + r1) / 2 : 40 + r1 + 34, 40 + r1 + 34 > 170 ? 42 : 22, 16);
      },
      wider() {
        road(80, 15);
        const f = 1 + (n / 100) * 1.5,
          r0 = 26,
          s = seg(c, 0.2, 0.8),
          r = r0 * f * ease(s * 2.4);
        [100, 100 - r0 * f * 0.72, 100 + r0 * f * 0.72].forEach((x, i) =>
          D(x, 84 - (i ? 5 : 0), {z: 50, o: i, tint: s > 0 && s < 0.35 ? '#fff' : 0, ta: 0.7})
        );
        throwAt(1 - seg(c, 0, 0.2), 100, 100, 74 - 60 * (1 - seg(c, 0, 0.2)), 30);
        if (s > 0 && s < 1) {
          ring(100, 80, r, C, 0, 1 - s * s);
          hit(100, 66, s, 1.5);
        }
        ring(100, 80, r0, '#fff', 1, 0.85);
        arrow(100 - r0 + 2, 18, 100 - r0 * f - 6, 18);
        arrow(100 + r0 - 2, 18, 100 + r0 * f + 6, 18);
        tag('+' + n + '%', 100, 19, 16);
      },
      move() {
        road();
        const tap = seg(c, 0.1, 0.26),
          go = seg(c, 0.3, 0.95);
        [70, 104, 138, 172].forEach((x, i) => {
          const q = seg(go, 0.1 + i * 0.12, 0.45 + i * 0.12);
          if (q <= 0) D(x, Y, {o: i});
          else pop(x, 60, q);
        });
        if (go > 0 && go < 1)
          for (let i = 0; i < 4; i++) {
            const x = 40 + go * 220 - i * 24;
            S(x, 54 + sin(x * 0.06 + i) * 14, 36, 0, '#fff');
          }
        const z = 46 * (1 - 0.12 * sin(tap * Math.PI));
        g.save();
        g.translate(30, 46);
        g.fillStyle = INK;
        g.beginPath();
        g.roundRect(-z / 2 - 3, -z / 2 - 3, z + 6, z + 6, 13);
        g.fill();
        g.fillStyle = C;
        g.beginPath();
        g.roundRect(-z / 2, -z / 2, z, z, 11);
        g.fill();
        o.icon(g, 0, 0, z * 0.84);
        g.restore();
        if (tap > 0 && tap < 1) ring(30, 46, 20 + 24 * tap, '#fff', 0, 1 - tap, 1);
        g.save();
        g.fillStyle = '#fff';
        g.strokeStyle = INK;
        g.lineWidth = 3;
        const y = 66 - 9 * sin(tap * Math.PI);
        g.translate(40, y);
        g.beginPath();
        g.moveTo(0, -12);
        g.quadraticCurveTo(5, -12, 5, -5);
        g.lineTo(5, 2);
        g.quadraticCurveTo(15, 2, 14, 12);
        g.lineTo(12, 22);
        g.lineTo(-2, 22);
        g.lineTo(-9, 9);
        g.quadraticCurveTo(-8, 4, -4, 7);
        g.lineTo(-4, -5);
        g.quadraticCurveTo(-4, -12, 0, -12);
        g.closePath();
        g.stroke();
        g.fill();
        g.restore();
      },
      more() {
        road();
        const m = min(4, n),
          q = seg(c, 0.12, 0.62),
          s = seg(c, 0.62, 0.92);
        F(24, 90, c < 0.3 ? c / 0.3 : -1);
        D(150, Y, {tint: s > 0 && s < 0.4 ? '#fff' : 0, ta: 0.7, sq: s > 0 && s < 0.6 ? Math.exp(-s * 6) * cos(s * 18) : 0});
        if (q > 0 && q < 1)
          for (let i = 0; i <= m; i++) {
            const e = sin(q * Math.PI),
              y = 54 + (i - m / 2) * 17 * e;
            S(38 + 108 * q, y, 26, 0, i ? '#ffd75a' : '');
          }
        hit(148, 56, s, 1.5);
        tag('+' + n, 96, 16, 24);
      },
      longer() {
        road();
        const f = u.fx,
          e = seg(c, 0.08, 0.94),
          was = 1 / (1 + (n || 0.6) * 1.1),
          live = c > 0.04 && c < 0.94,
          off = c >= 0.94;
        f === 'storm'
          ? (D(62, Y, {o: 1}), live && storm(62, 74))
          : (D(62, Y, {
              still: live && f !== 'burn',
              back: f === 'dizzy' && live && sin(t * 9) > 0,
              up: f === 'dance' && live ? abs(sin(t * 9)) * 9 : 0
            }),
            live && wear(62, Y, f));
        const X = 96,
          W = 82;
        text(off ? '' : 'Lasts', X, 30, 14, '#cfc4f7', 1, 'left');
        g.fillStyle = INK;
        g.beginPath();
        g.roundRect(X - 3, 40, W + 6, 20, 9);
        g.fill();
        g.fillStyle = '#4a3f86';
        g.beginPath();
        g.roundRect(X, 43, W * was, 14, 6);
        g.fill();
        g.save();
        g.beginPath();
        g.roundRect(X, 43, W, 14, 6);
        g.clip();
        g.fillStyle = C;
        g.fillRect(X, 43, W * e, 14);
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillRect(X, 43, W * e, 5);
        g.restore();
        g.fillStyle = '#fff';
        g.fillRect(X + W * was - 1.5, 37, 3, 26);
        text('now', X + W * was, 72, 12, '#fff');
        text('new', X + W, 72, 12, C);
      },
      pierce() {
        road();
        const q = seg(c, 0.1, 0.85),
          x = 34 + 200 * q;
        F(20, 90, c < 0.3 ? c / 0.3 : -1);
        [78, 108, 138, 168].forEach((X, i) => {
          const s = clamp((x - X) / 60),
            old = i < 2;
          if (x < X) D(X, Y, {o: i, z: 54});
          else pop(X, 60, s);
        });
        if (q > 0 && q < 1) {
          g.save();
          g.globalAlpha = 0.35;
          g.fillStyle = C;
          g.fillRect(34, 53, x - 34, 6);
          g.restore();
          S(x, 56, 32, 0, '#ffd75a');
        }
        if (n) tag('+' + n, 153, 17, 24);
      },
      armor() {
        road();
        const q = seg(c, 0.1, 0.36),
          s = seg(c, 0.36, 0.75);
        F(24, 90, c < 0.32 ? c / 0.32 : -1);
        D(136, Y, {k: s > 0 ? 'brolly2' : 'brolly', z: 74, sq: s > 0 ? Math.exp(-s * 6) * cos(s * 18) : 0});
        throwAt(q, 38, 122, 52, 30, '#fff');
        if (s > 0 && s < 1) {
          hit(124, 50, s, 1.7);
          for (let i = 0; i < 7; i++) {
            const a = -2.6 + i * 0.5;
            g.save();
            g.globalAlpha = 1 - s;
            g.fillStyle = i % 2 ? '#fff' : '#ff8ac0';
            g.translate(126 + cos(a) * 46 * ease(s), 46 + sin(a) * 34 * ease(s) + 40 * s * s);
            g.rotate(a + s * 7);
            g.beginPath();
            g.moveTo(0, -6);
            g.lineTo(5, 5);
            g.lineTo(-5, 4);
            g.fill();
            g.restore();
          }
        }
      },
      push() {
        const m = clamp(n || 1, 1, 4),
          [q, yes, i] = every(m, m > 1 ? 0.95 : 1.5),
          a = seg(q, 0.04, 0.3),
          s = seg(q, 0.3, 0.8),
          z = yes ? ease(s) * (1 - seg(q, 0.85, 1)) : 0;
        road();
        F(24, 90, q < 0.3 ? q / 0.3 : -1);
        D(96 + 72 * z, Y, {r: yes ? 0.5 * sin(s * Math.PI) : 0, up: yes ? 16 * sin(s * Math.PI) : 0, tint: s > 0 && s < 0.25 ? '#fff' : 0, ta: 0.7});
        throwAt(a, 38, 90, 56, yes ? 34 : 24, yes ? '#fff' : '');
        hit(92, 56, s, yes ? 1.5 : 0.8);
        if (yes && s > 0 && s < 1) {
          g.save();
          g.globalAlpha = 1 - s;
          g.strokeStyle = '#fff';
          g.lineWidth = 3;
          g.lineCap = 'round';
          for (const y of [46, 58, 70]) {
            g.beginPath();
            g.moveTo(92 + 50 * z, y);
            g.lineTo(76 + 40 * z, y);
            g.stroke();
          }
          g.restore();
        }
        arrow(116, 16, 176, 16);
        if (m > 1) dots(m, i + 1, 58, 12);
      },
      home() {
        road();
        const s = seg(c, 0.25, 0.75),
          x = 80 + 104 * ease(s);
        F(24, 90, c < 0.25 ? c * 4 : -1);
        g.save();
        g.fillStyle = INK;
        g.fillRect(180, 30, 5, 54);
        g.fillStyle = '#b86aff';
        g.fillRect(184, 32, 30, 50);
        g.restore();
        if (c < 0.92) D(x, Y, {r: 6 * ease(s), up: 34 * sin(s * Math.PI)});
        hit(80, 56, seg(c, 0.25, 0.5), 1.5);
        throwAt(seg(c, 0.05, 0.25), 38, 78, 56, 30);
        arrow(96, 14, 164, 14);
        text('start', 178, 26, 13, '#e6c8ff');
      },
      hold() {
        const f = u.fx,
          m = clamp(n || 1, 1, 4),
          [q, yes, i] = every(m, m > 1 ? 1 : 2),
          a = seg(q, 0.02, 0.2),
          s = seg(q, 0.2, 0.5),
          on = yes && q > 0.2 && q < 0.97;
        road();
        F(24, 90, q < 0.25 ? q * 4 : -1);
        D(118 - (on ? 0 : 0), Y, {
          still: on && f !== 'dance',
          o: 1,
          up: on ? (f === 'lift' ? 20 + sin(t * 4) * 3 : f === 'dance' ? abs(sin(t * 9)) * 10 : 0) : 0,
          back: on && f === 'dance' && sin(t * 5) > 0,
          tint: s > 0 && s < 0.3 ? '#fff' : 0,
          ta: 0.6
        });
        if (f === 'rope' && on) D(146, Y, {o: 0.5, still: 1});
        throwAt(a, 38, 112, 56, yes ? 32 : 22, yes ? '#fff' : '');
        hit(114, 56, s, yes ? 1.4 : 0.7);
        if (on) {
          wear(118, Y - (f === 'lift' ? 20 : 0), f);
          if (f === 'lift') {
            g.save();
            g.strokeStyle = C;
            g.lineWidth = 2.6;
            g.globalAlpha = 0.8;
            for (let j = 0; j < 3; j++) {
              g.beginPath();
              g.ellipse(118, 80 - j * 7, 18 - j * 4, 4, 0, t * 6 + j, t * 6 + j + 4.4);
              g.stroke();
            }
            g.restore();
          }
          glyph('hold', 166, 30, 30, C, 4);
        }
        if (m > 1) dots(m, i + 1, 74, 12);
      },
      slow() {
        road(30, 9);
        road(78, 9);
        const a = 200 - ((t * 78) % 230),
          b = 200 - ((t * 26 + 60) % 230);
        D(a, 34, {z: 46});
        D(b, 82, {z: 46, tint: '#7fdcff', ta: 0.55});
        g.save();
        g.globalAlpha = 0.85;
        g.fillStyle = '#c9f2ff';
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.arc(b - 10 + i * 10, 62 - abs(sin(t * 3 + i)) * 4, 2.6, 0, TAU);
          g.fill();
        }
        g.restore();
        text('Now', 12, 13, 13, '#b8aee6', 1, 'left');
        text('New', 12, 60, 13, C, 1, 'left');
      },
      burn() {
        road();
        const f = u.fx || 'burn',
          x = f === 'rope' || f === 'root' ? 72 : 82 - 18 * c,
          k2 = floor(c * 6),
          q = (c * 6) % 1;
        D(x, Y, {still: f === 'root' || f === 'rope', tint: q < 0.25 ? '#fff' : 0, ta: 0.6});
        f === 'rope' ? wear(x, Y, 'rope') : wear(x, Y, f === 'rose' || f === 'root' ? 'root' : 'burn');
        for (let i = 0; i < 3; i++) {
          const z = ((c * 6 + i) % 3) / 3;
          text(
            o.now && n > 1 ? '-' + max(2, Math.round(o.raw * 0.4)) : '-' + max(1, Math.round((o.raw || 20) * 0.25)),
            x + 26 + i * 20 + 6 * z,
            46 - 26 * z,
            18,
            i % 2 ? '#fff' : C,
            1 - z
          );
        }
        if (n > 1) tag('x2', 166, 26, 26);
      },
      mark() {
        road();
        const x = 100;
        D(x, Y, {tint: '#ff4a7a', ta: 0.22 + 0.12 * sin(t * 6), z: 66});
        g.save();
        g.translate(x, 52);
        g.rotate(t * 0.9);
        glyph('mark', 0, 0, 46 + 3 * sin(t * 6), C, 2.4);
        g.restore();
        [
          [-1, -0.4],
          [1, -0.4],
          [-1, 0.35],
          [1, 0.35]
        ].forEach(([a, b], i) => {
          const q = (t * 1.1 + i * 0.25) % 1,
            s = seg(q, 0.5, 1),
            m = seg(q, 0, 0.5);
          if (m < 1) S(x + a * (96 - 78 * m), 50 + b * (60 - 50 * m), 20, a > 0 ? Math.PI : 0);
          hit(x + a * 14, 50 + b * 10, s, 0.9);
        });
        tag(n ? '+' + n + '%' : 'All hit harder', n ? 160 : 100, 14, n ? 22 : 15);
      },
      twice() {
        const m = clamp(n || 1, 1, 4),
          [q, yes, i] = every(m, m > 1 ? 0.95 : 1.4);
        road();
        F(24, 90, q < 0.3 ? q / 0.3 : -1);
        const a = seg(q, 0.05, 0.38),
          b = yes ? seg(q, 0.22, 0.55) : 0,
          s = seg(q, 0.38, 0.62),
          s2 = yes ? seg(q, 0.55, 0.85) : 0;
        D(140, Y, {tint: (s > 0 && s < 0.5) || (s2 > 0 && s2 < 0.5) ? '#fff' : 0, ta: 0.7, sq: s2 > 0 ? Math.exp(-s2 * 6) * cos(s2 * 18) : 0});
        throwAt(a, 38, 134, 58, 28);
        throwAt(b, 38, 134, 48, 28, '#ffd75a');
        hit(138, 58, s, 1.1);
        hit(140, 46, s2, 1.5);
        if (yes && q > 0.5) tag('x2', 174, 28, 28);
        if (m > 1) dots(m, i + 1, 90, 12);
      },
      crit() {
        const grow2 = !n,
          m = grow2 ? 4 : clamp(n, 1, 5),
          [q, yes, i] = every(m, m > 1 ? 0.72 : 1.6),
          a = seg(q, 0.05, 0.4),
          s = seg(q, 0.4, 0.95),
          big = grow2 ? 0.8 + i * 0.35 : yes ? 2 : 0.8;
        road();
        F(24, 90, q < 0.3 ? q / 0.3 : -1);
        D(118, Y, {tint: s > 0 && s < 0.3 ? '#fff' : 0, ta: 0.7, sq: s > 0 ? big * 0.5 * Math.exp(-s * 6) * cos(s * 18) : 0});
        throwAt(a, 38, 112, 56, 18 + 9 * big, yes ? '#fff' : '');
        hit(116, 56, s, big);
        if (s > 0) text(grow2 ? '+' + (i + 1) : yes ? 'x3' : '', 158, 42 - 8 * s, 15 + 7 * big, yes || grow2 ? C : '#cfc4f7', 1 - s * 0.3);
        if (m > 1 && !grow2) dots(m, i + 1, 100, 12);
      },
      spread() {
        road();
        const X = [70, 106, 142, 178],
          f = u.fx;
        X.forEach((x, i) => {
          const on = c > 0.14 + i * 0.16 && c < 0.95;
          D(x, Y - (i % 2) * 5, {o: i, z: 52, back: f === 'dizzy' && on, tint: on && f === 'shock' && (t * 14) % 2 < 1 ? '#fff6a0' : 0, ta: 0.7});
          if (on) wear(x, Y - (i % 2) * 5, f === 'tie' ? 'lift' : f);
        });
        F(22, 90, c < 0.2 ? c * 5 : -1);
        throwAt(seg(c, 0.02, 0.14), 36, 66, 56, 26);
        for (let i = 0; i < 3; i++) {
          const q = seg(c, 0.16 + i * 0.16, 0.3 + i * 0.16);
          if (q > 0 && c < 0.95) {
            const x0 = X[i],
              x1 = x0 + 36 * q;
            g.save();
            g.lineCap = 'round';
            for (const [lw, col] of [
              [7, INK],
              [4, f === 'tie' ? '#ff5a9a' : C]
            ]) {
              g.lineWidth = lw;
              g.strokeStyle = col;
              g.beginPath();
              if (f === 'shock') {
                for (let j = 0; j <= 5; j++) g.lineTo(x0 + ((x1 - x0) * j) / 5, 48 + (j % 5 ? sin(floor(t * 18) * 5 + j * 9) * 8 : 0));
              } else {
                g.moveTo(x0, 50);
                g.quadraticCurveTo((x0 + x1) / 2, f === 'tie' ? 62 : 24, x1, 50);
              }
              g.stroke();
            }
            g.restore();
          }
        }
      },
      hype() {
        road();
        const s = seg(c, 0.3, 0.95);
        F(24, 90, c < 0.3 ? c / 0.3 : -1);
        throwAt(seg(c, 0.08, 0.3), 38, 88, 56, 28);
        if (c < 0.3) D(92, Y);
        else pop(92, 58, seg(c, 0.3, 0.6));
        for (let i = 0; i < 6; i++) {
          const a = -2.7 + i * 0.42,
            q = ease(s * 1.4),
            x = 92 + cos(a) * 44 * q + 40 * s * s,
            y = 58 + sin(a) * 40 * q - 6 * s;
          if (s > 0 && s < 1) o.star(g, x, y, 17 + 5 * sin(i + t * 6), 1 - s ** 4);
        }
        if (u.n && u.n !== '+') tag(u.n, 160, 50, 28);
      },
      finish() {
        road();
        const s = seg(c, 0.5, 1),
          x = 100;
        if (c < 0.5) {
          D(x, Y, {z: 66, sq: 0});
          const w2 = 56;
          g.fillStyle = INK;
          g.fillRect(x - w2 / 2 - 2, 14, w2 + 4, 12);
          g.fillStyle = '#4a3f86';
          g.fillRect(x - w2 / 2, 16, w2, 8);
          g.fillStyle = '#ff4a5d';
          g.fillRect(x - w2 / 2, 16, w2 * max(0.2, 0.7 - c * 1.4), 8);
          if (c > 0.32) glyph('mark', x, 54, 50 - 30 * seg(c, 0.32, 0.5), C);
        } else {
          pop(x, 54, s);
          hit(x, 54, seg(c, 0.5, 0.8), 2.2);
        }
        if (u.fx === 'rose' && c > 0.36 && c < 0.8) {
          const q = sin(seg(c, 0.36, 0.8) * Math.PI);
          g.save();
          g.translate(x, 86);
          for (const v of [-1, 1]) {
            g.save();
            g.rotate(v * (1 - q) * 1.1);
            g.fillStyle = '#ff5a8a';
            g.beginPath();
            g.ellipse(v * 14, -34 * q, 16, 38 * q, v * 0.2, 0, TAU);
            g.fill();
            g.restore();
          }
          g.restore();
        }
        text('20%', x + 46, 20, 15, '#ff8a9a', c < 0.5 ? 1 : 0);
      },
      see() {
        road();
        const s = seg(c, 0.2, 0.45),
          on = c > 0.3 && c < 0.95;
        D(130, Y, {k: 'sneak', al: on ? 1 : 0.22, z: 64});
        if (s > 0 && c < 0.95) {
          g.save();
          g.globalCompositeOperation = 'screen';
          const L2 = g.createLinearGradient(130, 0, 130, 90);
          L2.addColorStop(0, 'rgba(255,243,176,.75)');
          L2.addColorStop(1, 'rgba(255,243,176,.15)');
          g.fillStyle = L2;
          g.globalAlpha = s;
          g.beginPath();
          g.moveTo(122, -6);
          g.lineTo(138, -6);
          g.lineTo(164, 88);
          g.lineTo(96, 88);
          g.fill();
          g.restore();
        }
        F(24, 90, c > 0.5 && c < 0.8 ? (c - 0.5) / 0.3 : -1);
        throwAt(seg(c, 0.55, 0.72), 38, 126, 56, 28);
        hit(128, 56, seg(c, 0.72, 0.95), 1.4);
        glyph('see', 72, 24, 34, C);
      },
      turn() {
        road();
        const s = seg(c, 0.3, 0.4),
          x = c < 0.3 ? 130 - 110 * c : 97 + 130 * (c - 0.3);
        F(24, 90, c < 0.3 ? c / 0.3 : -1);
        throwAt(seg(c, 0.1, 0.3), 38, 94, 56, 28);
        D(x, Y, {back: c > 0.3});
        hit(97, 56, seg(c, 0.3, 0.55), 1.3);
        if (c > 0.3) {
          wear(x, Y, 'dizzy');
          arrow(x - 16, 18, x + 26, 18);
        }
      },
      charm() {
        road();
        const s = seg(c, 0.25, 0.4),
          x = c < 0.25 ? 100 : 100 + 60 * (c - 0.25);
        D(170 - 40 * min(c, 0.62) - (c > 0.62 ? 25 - 60 * (c - 0.62) : 0), Y, {
          o: 1,
          tint: c > 0.62 && c < 0.72 ? '#fff' : 0,
          ta: 0.8,
          r: c > 0.62 ? 0.4 * seg(c, 0.62, 0.8) : 0
        });
        D(x, Y, {back: c > 0.3, tint: c > 0.3 ? '#ff5fae' : 0, ta: 0.42});
        if (c > 0.25) glyph('charm', x, 26 + 3 * sin(t * 6), 28 + 14 * (1 - ease(s)), '#ff5fae', 3);
        hit(144, 56, seg(c, 0.62, 0.9), 1.3);
      },
      boom() {
        road();
        const s = seg(c, 0.3, 0.9),
          X = [66, 100, 134];
        if (c < 0.3) D(100, Y, {tint: '#fff', ta: 0.5 + 0.5 * sin(c * 90)});
        X.forEach((x, i) => {
          if (i === 1) return;
          const q = seg(c, 0.4, 0.9);
          q <= 0 ? D(x, Y - 4, {o: i, z: 52}) : pop(x, 58, q);
        });
        if (s > 0 && s < 1) {
          ring(100, 72, 60 * ease(s), C, 0, 1 - s);
          hit(100, 56, s, 2.6);
        }
      },
      leave() {
        road(80, 14);
        const f = u.fx,
          on = c > 0.3 && c < 0.97;
        if (c < 0.3) D(84, Y, {tint: '#fff', ta: sin(c * 60) > 0 ? 0.7 : 0});
        else pop(84, 58, seg(c, 0.3, 0.55));
        if (on) {
          if (f === 'rose') {
            rose(76, 84, 15);
            rose(98, 80, 13);
          } else {
            flame(66, 86, 20, 1);
            flame(84, 88, 25, 2);
            flame(102, 86, 20, 4);
          }
        }
        const x = 190 - 120 * seg(c, 0.3, 0.95);
        if (c > 0.3) D(x, Y, {o: 1, tint: x < 116 && (t * 10) % 2 < 1 ? '#fff' : 0, ta: 0.7});
        if (x < 116 && c > 0.3) text('-' + max(1, Math.round((o.raw || 20) * 0.3)), x + 22, 36, 18, C, 1);
      },
      team() {
        const L2 = o.mates || [];
        g.fillStyle = 'rgba(10,6,30,.35)';
        g.fillRect(-60, 72, 320, 160);
        ring(100, 86, 74 + 3 * sin(t * 4), C, 0, 0.9, 0.34);
        [
          [46, 88],
          [154, 88]
        ].forEach(([x, y], i) => {
          const m = L2[i] || {id: o.id, form: o.form};
          o.sprite(g, m.id, m.form, 1, (t * 9 + i * 3) % 6, x, y, 70, i > 0, 1);
          for (let j = 0; j < 2; j++) {
            const q = (t * 1.4 + j * 0.5) % 1;
            g.save();
            g.globalAlpha = 1 - q;
            g.translate(x + (i ? 26 : -26), 58 - q * 26);
            g.scale(1, 1);
            g.rotate(-Math.PI / 2);
            const p = new Path2D('M-7 -5l6 5-6 5M0 -5l6 5-6 5');
            g.lineCap = g.lineJoin = 'round';
            g.strokeStyle = INK;
            g.lineWidth = 7;
            g.stroke(p);
            g.strokeStyle = C;
            g.lineWidth = 3.6;
            g.stroke(p);
            g.restore();
          }
        });
        F(100, 90, -1, 82);
      },
      mute() {
        road();
        const s = seg(c, 0.4, 0.55),
          on = c < 0.4;
        F(24, 90, c < 0.38 && c > 0.1 ? (c - 0.1) / 0.28 : -1);
        D(128, Y, {k: 'hyper', z: 66, still: !on});
        if (on)
          for (let i = 0; i < 2; i++) {
            const q = (t * 1.1 + i * 0.5) % 1;
            ring(128, 56, 14 + 34 * q, '#ff8a4a', 0, 0.9 * (1 - q), 1);
          }
        else {
          glyph('mute', 128, 22, 34, C, 3);
        }
        throwAt(seg(c, 0.2, 0.4), 38, 122, 56, 28);
        hit(124, 56, seg(c, 0.4, 0.7), 1.4);
      },
      safe() {
        g.fillStyle = 'rgba(10,6,30,.35)';
        g.fillRect(-60, 72, 320, 160);
        const m = (o.mates || [])[0] || {id: o.id, form: o.form};
        F(74, 90);
        o.sprite(g, m.id, m.form, 0, (t * 7) % 6, 126, 90, 74, true, 1);
        g.save();
        g.globalAlpha = 0.5 + 0.2 * sin(t * 5);
        g.strokeStyle = C;
        g.lineWidth = 4;
        g.fillStyle = 'rgba(143,224,176,.18)';
        g.beginPath();
        g.ellipse(100, 62, 58, 40, 0, 0, TAU);
        g.fill();
        g.stroke();
        g.restore();
        const q = seg(c, 0.2, 0.55);
        g.save();
        g.globalAlpha = 1 - seg(c, 0.55, 0.75);
        glyph('mute', 196 - 40 * min(q, 1) + 26 * seg(c, 0.55, 0.75), 40, 24, '#ff8ac4');
        g.restore();
        hit(160, 44, seg(c, 0.55, 0.85), 1);
      }
    };
    (V[u.type] || V.harder)();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  return {of, NAME, COL, icon, draw, T};
})();
