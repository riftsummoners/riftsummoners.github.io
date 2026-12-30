/* The rules of a run: demons, fighters, attacks, moves. No drawing here, so it can also be run thousands of times to balance it. */
if (typeof require !== 'undefined') require('./saveshow.js');
(root => {
  // Six maps seen from above, on a 720 x 405 field. A road starts at the Rift and ends at the stage. Corners are rounded off below. Every map has one Rift and one road.
  // spots: places from before fighters could stand anywhere, now only ideas for a good place. prop: the thing a player can tap.
  // The painted pictures (art/map-1 to map-6) are made from these same numbers, so a new road needs a new picture.
  const MAPS = [
    {
      'roads': [
        [
          [0.0, 65.8],
          [16.0, 65.9],
          [31.9, 66.0],
          [47.9, 66.0],
          [63.8, 65.9],
          [79.8, 65.9],
          [95.7, 66.0],
          [111.7, 66.0],
          [127.6, 65.9],
          [143.6, 66.1],
          [159.6, 66.2],
          [175.5, 66.1],
          [193.8, 67.9],
          [206.5, 76.9],
          [211.8, 93.3],
          [211.2, 108.5],
          [204.1, 123.1],
          [189.5, 130.5],
          [171.6, 131.4],
          [155.8, 132.0],
          [139.9, 132.6],
          [125.9, 133.1],
          [106.8, 139.7],
          [96.8, 154.4],
          [94.7, 171.1],
          [94.6, 186.6],
          [93.9, 202.3],
          [93.6, 217.9],
          [94.2, 233.5],
          [94.7, 249.2],
          [95.1, 262.9],
          [101.4, 281.6],
          [115.6, 291.5],
          [132.2, 293.5],
          [148.0, 293.5],
          [164.0, 293.9],
          [180.0, 294.3],
          [196.0, 294.4],
          [212.0, 294.5],
          [228.0, 294.4],
          [244.0, 294.4],
          [260.0, 294.2],
          [276.0, 294.0],
          [291.9, 294.4],
          [308.7, 292.4],
          [323.6, 282.3],
          [330.4, 263.2],
          [331.2, 249.0],
          [332.0, 233.0],
          [332.5, 217.0],
          [332.5, 201.0],
          [332.4, 185.0],
          [332.3, 169.0],
          [332.7, 153.0],
          [332.7, 137.0],
          [333.6, 120.9],
          [342.4, 103.4],
          [360.0, 94.8],
          [376.1, 93.8],
          [392.6, 93.7],
          [409.1, 93.5],
          [425.6, 93.6],
          [441.1, 93.7],
          [459.9, 98.0],
          [473.0, 111.1],
          [477.3, 129.9],
          [477.3, 145.2],
          [477.4, 161.6],
          [477.4, 177.9],
          [478.3, 194.4],
          [487.3, 212.7],
          [505.5, 221.9],
          [522.0, 223.4],
          [538.3, 223.6],
          [554.6, 223.7],
          [570.9, 223.8],
          [587.1, 223.9],
          [603.4, 223.9],
          [619.7, 222.0],
          [635.9, 222.0],
          [640, 221]
        ]
      ],
      'r': 6,
      'goal': [640, 221],
      'spots': [
        [156, 98],
        [388, 134],
        [522, 176],
        [150, 262],
        [292, 196],
        [388, 250],
        [120, 98],
        [424, 134],
        [558, 176],
        [186, 262],
        [256, 196],
        [424, 250],
        [150, 196],
        [186, 196],
        [256, 262],
        [292, 262],
        [388, 192],
        [424, 192],
        [528, 278],
        [564, 278]
      ],
      'prop': 'sign',
      'at': [272, 116]
    },
    {
      'roads': [
        [
          [0.0, 88.3],
          [15.9, 88.3],
          [31.9, 88.2],
          [47.8, 88.1],
          [63.8, 88.1],
          [79.7, 88.1],
          [95.7, 88.0],
          [111.6, 88.0],
          [127.5, 88.0],
          [143.5, 87.9],
          [159.4, 87.9],
          [175.4, 88.0],
          [191.3, 87.9],
          [207.3, 87.9],
          [223.2, 87.9],
          [239.1, 87.9],
          [255.1, 87.9],
          [271.0, 87.9],
          [287.0, 87.8],
          [302.9, 87.8],
          [318.9, 87.9],
          [334.8, 87.8],
          [350.7, 87.7],
          [366.7, 87.8],
          [382.6, 87.7],
          [398.6, 87.7],
          [414.5, 87.8],
          [430.5, 87.7],
          [446.4, 87.7],
          [462.3, 87.8],
          [478.3, 87.8],
          [494.2, 87.8],
          [510.2, 87.7],
          [526.1, 87.6],
          [542.1, 87.7],
          [558.0, 87.7],
          [572.1, 88.9],
          [588.6, 95.7],
          [601.4, 113.8],
          [603.9, 126.6],
          [604.2, 142.1],
          [604.2, 158.4],
          [604.2, 174.7],
          [604.1, 190.9],
          [604.1, 207.2],
          [604.2, 223.5],
          [604.2, 239.7],
          [604.2, 256.0],
          [603.0, 270.1],
          [596.3, 286.5],
          [578.3, 299.4],
          [565.4, 302.0],
          [550.0, 302.3],
          [534.1, 302.3],
          [518.2, 302.2],
          [502.3, 302.2],
          [486.4, 302.2],
          [470.4, 302.2],
          [454.5, 302.2],
          [438.6, 302.2],
          [422.7, 302.2],
          [406.8, 302.3],
          [390.9, 302.2],
          [374.9, 302.3],
          [359.0, 302.2],
          [343.1, 302.2],
          [327.2, 302.3],
          [311.3, 302.2],
          [295.3, 302.3],
          [279.4, 302.2],
          [263.5, 302.2],
          [247.6, 302.2],
          [231.7, 302.2],
          [215.8, 302.2],
          [199.8, 302.2],
          [183.9, 302.4],
          [168.0, 302.7],
          [153.7, 301.7],
          [136.9, 294.9],
          [123.6, 276.7],
          [120.8, 263.5],
          [120.5, 248.0],
          [121.0, 232.5],
          [123.9, 219.4],
          [137.2, 201.4],
          [153.8, 194.7],
          [168.0, 193.7],
          [184.0, 193.8],
          [200.0, 193.9],
          [216.0, 193.9],
          [232.0, 193.9],
          [248.0, 193.9],
          [264.0, 193.9],
          [280.0, 193.9],
          [296.0, 193.9],
          [312.0, 193.9],
          [328.0, 194.0],
          [344.0, 194.0],
          [360.0, 194.0],
          [376.0, 194.0],
          [400, 194]
        ]
      ],
      'r': 6,
      'goal': [400, 194],
      'spots': [
        [300, 250],
        [300, 142],
        [158, 236],
        [440, 138],
        [660, 200],
        [520, 200],
        [336, 250],
        [336, 142],
        [158, 272],
        [404, 136],
        [660, 240],
        [556, 200],
        [264, 142],
        [372, 250],
        [538, 236],
        [80, 150],
        [80, 190],
        [200, 142],
        [420, 344],
        [456, 344]
      ],
      'prop': 'cases',
      'at': [556, 146]
    },
    {
      'roads': [
        [
          [0.0, 201.2],
          [16.0, 201.0],
          [32.0, 200.5],
          [48.0, 199.8],
          [65.2, 196.6],
          [79.8, 185.5],
          [85.4, 166.0],
          [84.9, 152.0],
          [84.7, 136.0],
          [85.2, 120.5],
          [90.4, 100.8],
          [105.0, 87.0],
          [124.7, 83.1],
          [139.7, 83.7],
          [155.3, 84.3],
          [170.9, 84.6],
          [186.5, 84.6],
          [202.1, 84.5],
          [218.1, 85.5],
          [235.8, 94.2],
          [244.7, 111.8],
          [245.9, 128.1],
          [246.0, 144.3],
          [246.1, 160.5],
          [246.1, 176.7],
          [246.1, 192.9],
          [246.2, 209.1],
          [246.2, 225.3],
          [246.2, 241.5],
          [246.4, 257.7],
          [246.5, 273.9],
          [247.7, 290.1],
          [256.5, 307.5],
          [274.0, 316.1],
          [289.9, 317.1],
          [305.5, 317.1],
          [321.1, 317.1],
          [336.7, 316.8],
          [352.3, 316.2],
          [367.0, 315.5],
          [384.9, 310.9],
          [396.3, 298.6],
          [399.5, 280.8],
          [399.1, 265.8],
          [398.8, 249.6],
          [398.8, 233.4],
          [398.7, 217.2],
          [398.7, 201.0],
          [398.8, 184.8],
          [398.8, 168.6],
          [398.8, 152.4],
          [399.3, 136.2],
          [400.3, 120.4],
          [405.8, 100.4],
          [420.8, 86.6],
          [440.7, 82.8],
          [456.0, 83.6],
          [472.0, 84.4],
          [488.0, 85.6],
          [504.0, 86.6],
          [518.8, 87.7],
          [536.2, 92.5],
          [546.5, 104.3],
          [549.2, 121.5],
          [548.6, 136.0],
          [549.3, 152.0],
          [550.4, 167.8],
          [556.1, 188.4],
          [572.0, 203.1],
          [592.5, 206.9],
          [608.0, 204.0],
          [624.0, 204.0],
          [640, 204]
        ]
      ],
      'r': 6,
      'goal': [640, 204],
      'spots': [
        [204, 128],
        [288, 276],
        [446, 128],
        [362, 276],
        [288, 160],
        [514, 166],
        [168, 128],
        [324, 276],
        [482, 128],
        [362, 240],
        [324, 160],
        [514, 202],
        [204, 190],
        [168, 190],
        [362, 160],
        [446, 190],
        [446, 250],
        [204, 250],
        [600, 150],
        [600, 114]
      ],
      'prop': 'mirror',
      'at': [142, 272]
    },
    {
      'roads': [
        [
          [61.7, 0.0],
          [61.7, 15.7],
          [61.6, 31.4],
          [61.5, 47.1],
          [61.4, 62.9],
          [61.5, 78.6],
          [61.6, 94.3],
          [61.6, 110.0],
          [65.8, 130.1],
          [77.9, 142.1],
          [98.0, 146.0],
          [113.5, 145.8],
          [129.0, 145.6],
          [144.5, 145.4],
          [159.9, 145.1],
          [179.5, 141.0],
          [190.7, 129.4],
          [194.5, 109.8],
          [196.8, 91.8],
          [207.4, 77.1],
          [226.1, 71.0],
          [244.2, 71.0],
          [260.4, 71.2],
          [276.6, 71.4],
          [292.8, 71.4],
          [309.0, 71.5],
          [325.2, 71.5],
          [341.4, 71.6],
          [357.6, 71.9],
          [373.8, 72.5],
          [389.9, 72.9],
          [409.3, 75.5],
          [422.4, 85.2],
          [427.9, 102.5],
          [427.8, 120.0],
          [427.8, 136.0],
          [428.0, 152.0],
          [428.3, 168.0],
          [428.5, 183.9],
          [424.9, 203.5],
          [413.6, 215.1],
          [393.9, 219.2],
          [377.9, 219.4],
          [361.7, 219.5],
          [345.6, 219.5],
          [329.5, 219.5],
          [313.3, 219.4],
          [297.2, 219.4],
          [281.1, 219.4],
          [264.9, 219.5],
          [248.8, 219.5],
          [232.7, 219.5],
          [216.5, 219.5],
          [200.4, 219.5],
          [184.3, 219.3],
          [168.1, 218.9],
          [151.9, 218.7],
          [131.3, 222.6],
          [118.5, 235.2],
          [114.5, 255.9],
          [114.9, 273.3],
          [116.6, 293.1],
          [125.2, 308.8],
          [141.2, 316.0],
          [160.0, 316.3],
          [176.0, 315.7],
          [192.0, 315.4],
          [208.0, 315.4],
          [224.0, 315.4],
          [240.0, 315.3],
          [256.0, 315.3],
          [272.0, 315.3],
          [288.0, 315.3],
          [304.0, 315.3],
          [320.0, 315.3],
          [336.0, 315.3],
          [352.0, 315.3],
          [368.0, 315.4],
          [384.0, 315.3],
          [400.0, 315.2],
          [416.0, 315.2],
          [432.0, 315.2],
          [448.0, 315.1],
          [464.0, 315.1],
          [480.0, 315.0],
          [496.0, 314.5],
          [512.0, 314.1],
          [529.1, 313.5],
          [545.0, 308.0],
          [553.0, 296.2],
          [554.6, 277.9],
          [554.4, 262.5],
          [554.5, 246.8],
          [554.6, 231.2],
          [555.1, 215.5],
          [555.4, 199.7],
          [558.3, 178.9],
          [570.1, 163.2],
          [589.8, 156.9],
          [608.0, 160.0],
          [624.0, 160.0],
          [640, 160]
        ]
      ],
      'r': 6,
      'goal': [640, 160],
      'spots': [
        [200, 270],
        [300, 270],
        [130, 184],
        [340, 146],
        [500, 220],
        [300, 120],
        [236, 270],
        [336, 270],
        [166, 184],
        [380, 120],
        [500, 256],
        [264, 146],
        [610, 240],
        [380, 170],
        [94, 184],
        [372, 270],
        [480, 130],
        [516, 130],
        [62, 250],
        [610, 276]
      ],
      'prop': 'burger',
      'at': [224, 184]
    },
    {
      'roads': [
        [
          [720.0, 85.4],
          [704.4, 85.0],
          [688.9, 84.5],
          [673.3, 83.9],
          [658.2, 83.3],
          [644.4, 83.5],
          [631.0, 85.2],
          [617.8, 88.2],
          [604.9, 92.7],
          [592.4, 98.7],
          [581.5, 105.4],
          [570.8, 112.2],
          [559.9, 118.2],
          [548.7, 123.5],
          [537.1, 128.0],
          [525.1, 131.5],
          [512.6, 134.1],
          [502.9, 135.4],
          [490.8, 135.6],
          [478.9, 134.5],
          [467.2, 132.0],
          [455.7, 127.9],
          [444.5, 122.1],
          [436.3, 117.0],
          [425.3, 110.2],
          [414.2, 103.8],
          [403.0, 97.7],
          [391.5, 91.9],
          [379.7, 86.7],
          [367.0, 81.8],
          [353.6, 77.5],
          [340.0, 74.1],
          [326.2, 71.5],
          [312.3, 69.7],
          [298.2, 68.7],
          [283.4, 68.5],
          [267.3, 68.6],
          [252.3, 69.3],
          [237.4, 70.9],
          [222.6, 73.4],
          [208.0, 76.8],
          [193.4, 80.9],
          [178.0, 86.2],
          [165.6, 91.5],
          [154.0, 98.0],
          [143.2, 105.8],
          [133.3, 114.8],
          [124.4, 124.9],
          [116.9, 135.7],
          [108.3, 152.7],
          [103.8, 176.3],
          [107.4, 200.1],
          [111.6, 209.4],
          [122.4, 227.4],
          [139.3, 242.9],
          [157.9, 251.8],
          [169.6, 254.7],
          [182.0, 256.6],
          [194.1, 257.2],
          [205.9, 256.6],
          [217.6, 254.6],
          [229.3, 251.2],
          [241.6, 246.4],
          [253.5, 241.6],
          [265.4, 236.6],
          [277.2, 231.6],
          [289.1, 226.5],
          [300.9, 221.5],
          [312.9, 216.3],
          [332.9, 209.1],
          [356.1, 205.9],
          [379.4, 208.1],
          [399.3, 213.7],
          [416.3, 223.2],
          [429.7, 237.0],
          [437.9, 250.0],
          [450.4, 266.5],
          [465.2, 280.8],
          [479.5, 291.2],
          [498.2, 300.6],
          [517.6, 303.8],
          [538.0, 300.9],
          [553.6, 295.4],
          [572.6, 286.0],
          [590.0, 273.4],
          [605.4, 265.0],
          [616.7, 254.5],
          [628, 244]
        ]
      ],
      'r': 6,
      'goal': [628, 244],
      'spots': [
        [380, 166],
        [180, 176],
        [520, 220],
        [240, 150],
        [330, 284],
        [560, 190],
        [416, 178],
        [180, 212],
        [540, 254],
        [276, 150],
        [366, 284],
        [596, 190],
        [312, 162],
        [216, 196],
        [402, 300],
        [250, 300],
        [286, 300],
        [440, 92],
        [476, 92],
        [660, 150]
      ],
      'prop': 'pillow',
      'at': [474, 192]
    },
    {
      'roads': [
        [
          [720.0, 82.7],
          [703.9, 82.9],
          [687.8, 83.0],
          [671.7, 83.2],
          [655.6, 83.3],
          [639.5, 83.3],
          [623.5, 83.2],
          [607.4, 83.2],
          [591.3, 83.2],
          [575.2, 83.4],
          [559.1, 83.5],
          [543.0, 83.0],
          [525.3, 85.1],
          [509.3, 96.1],
          [502.3, 116.4],
          [501.9, 128.3],
          [506.0, 148.0],
          [519.9, 162.3],
          [539.6, 166.5],
          [555.3, 166.6],
          [571.6, 166.8],
          [587.9, 166.9],
          [604.9, 169.2],
          [619.6, 179.7],
          [625.9, 198.9],
          [626.1, 212.8],
          [626.4, 228.3],
          [626.7, 243.9],
          [626.8, 259.4],
          [627.0, 275.0],
          [624.8, 292.3],
          [614.1, 307.6],
          [594.3, 314.4],
          [580.0, 314.9],
          [564.0, 315.1],
          [548.0, 315.3],
          [532.0, 315.3],
          [516.0, 315.3],
          [500.0, 315.3],
          [484.0, 315.3],
          [468.0, 315.3],
          [452.0, 315.3],
          [436.0, 315.3],
          [420.0, 315.3],
          [404.0, 315.2],
          [388.0, 315.2],
          [372.0, 315.1],
          [356.0, 315.2],
          [340.0, 315.1],
          [324.0, 315.1],
          [308.0, 315.1],
          [292.0, 315.2],
          [276.0, 315.2],
          [260.0, 315.3],
          [244.0, 315.3],
          [228.0, 315.3],
          [212.0, 315.3],
          [196.0, 315.3],
          [180.0, 315.3],
          [164.0, 315.5],
          [148.0, 316.0],
          [132.6, 316.5],
          [112.7, 312.7],
          [97.8, 298.6],
          [92.5, 278.6],
          [91.7, 263.1],
          [91.4, 247.2],
          [91.2, 231.3],
          [91.2, 215.4],
          [91.3, 199.5],
          [91.3, 183.6],
          [91.3, 167.7],
          [91.4, 151.8],
          [91.5, 135.9],
          [91.9, 120.9],
          [99.4, 99.0],
          [117.0, 86.5],
          [135.8, 83.9],
          [152.7, 84.0],
          [169.3, 84.1],
          [186.2, 84.3],
          [204.7, 87.4],
          [221.5, 99.8],
          [228.5, 121.1],
          [228.6, 135.8],
          [228.1, 151.3],
          [227.7, 166.0],
          [231.4, 184.8],
          [244.1, 198.0],
          [262.8, 202.7],
          [277.8, 203.2],
          [293.4, 203.7],
          [309.1, 203.9],
          [324.8, 203.9],
          [340.4, 203.0],
          [356.1, 203.0],
          [360, 201]
        ]
      ],
      'r': 6,
      'goal': [360, 201],
      'spots': [
        [560, 124],
        [142, 136],
        [556, 270],
        [180, 270],
        [270, 150],
        [424, 270],
        [596, 124],
        [180, 136],
        [592, 270],
        [142, 270],
        [308, 150],
        [462, 270],
        [260, 270],
        [298, 270],
        [556, 214],
        [592, 214],
        [142, 202],
        [180, 202],
        [412, 150],
        [450, 150]
      ],
      'prop': 'pyro',
      'at': [360, 110]
    }
  ];
  // corners become curves, then the line is cut into small even steps
  const smooth = (pts, r = 24) => {
    const o = [],
      go = (x, y) => {
        const p = o[o.length - 1];
        if (!p) return void o.push([x, y]);
        const l = Math.hypot(x - p[0], y - p[1]),
          n = Math.max(1, Math.round(l / 4));
        for (let i = 1; i <= n; i++) o.push([p[0] + ((x - p[0]) * i) / n, p[1] + ((y - p[1]) * i) / n]);
      };
    go(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]],
        u = Math.hypot(b[0] - a[0], b[1] - a[1]),
        v = Math.hypot(c[0] - b[0], c[1] - b[1]),
        q = Math.min(r, u / 2, v / 2),
        A = [b[0] + ((a[0] - b[0]) * q) / u, b[1] + ((a[1] - b[1]) * q) / u],
        D = [b[0] + ((c[0] - b[0]) * q) / v, b[1] + ((c[1] - b[1]) * q) / v];
      go(...A);
      for (let k = 1; k <= 8; k++) {
        const t = k / 8,
          w = 1 - t;
        go(w * w * A[0] + 2 * w * t * b[0] + t * t * D[0], w * w * A[1] + 2 * w * t * b[1] + t * t * D[1]);
      }
    }
    go(...pts[pts.length - 1]);
    return o;
  };
  for (const m of MAPS) {
    m.lines = m.roads.map(q => smooth(q, m.r));
    m.rifts = [...new Set(m.roads.map(q => q[0].join()))].map(q => {
      const [x, y] = q.split(',').map(Number);
      return [Math.max(22, Math.min(698, x)), Math.max(52, y)];
    });
    m.cum = m.lines.map(L => {
      const C = [0];
      for (let i = 1; i < L.length; i++) C.push(C[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
      return C;
    });
    m.len = m.cum[0][m.cum[0].length - 1];
    m.rift = m.rifts[0];
    m.goal = m.roads[0][m.roads[0].length - 1];
  }
  let MAP = MAPS[0],
    LEN = MAP.len;
  const setMap = i => {
    MAP = MAPS[Math.min(MAPS.length - 1, Math.max(0, i))];
    LEN = MAP.len;
    return MAP;
  };
  const at = (d, lane = 0) => {
    d = Math.max(0, Math.min(LEN, d));
    const j = lane % MAP.lines.length,
      CUM = MAP.cum[j],
      LINE = MAP.lines[j];
    d *= CUM[CUM.length - 1] / LEN;
    let a = 0,
      b = CUM.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      CUM[m] <= d ? (a = m) : (b = m);
    }
    const k = (d - CUM[a]) / (CUM[b] - CUM[a] || 1);
    return [LINE[a][0] + (LINE[b][0] - LINE[a][0]) * k, LINE[a][1] + (LINE[b][1] - LINE[a][1]) * k];
  };
  const scaleAt = y => 0.655; // how big a figure is drawn. A fighter stands about 54 high, a small demon is about 40 wide
  const FLAT = 1.12,
    dist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * FLAT);
  const CREW = 6; // the names a save keeps at the front of the shop

  // The waves, the same in every show and on every map: [kind, how many, room from middle to middle, seconds of pause before them].
  // A kind that is new comes early and in small numbers, and a hard wave is followed by an easier one. docs/designs/tower/BALANCE.md says what each wave is for.
  const WAVES = [
    [],
    [['shade', 12, 60]],
    [['shade', 20, 46]],
    [
      ['imp', 6, 70],
      ['shade', 16, 44]
    ],
    [
      ['red', 10, 54],
      ['shade', 12, 42]
    ],
    [
      ['imp', 12, 56],
      ['red', 16, 44]
    ],
    [
      ['kite', 8, 72],
      ['shade', 26, 40]
    ],
    [
      ['red', 20, 40],
      ['brute', 2, 90, 2]
    ],
    [
      ['shade', 26, 36],
      ['red', 30, 36]
    ],
    [
      ['gold', 16, 40],
      ['kite', 10, 52, 0],
      ['red', 22, 40]
    ],
    [
      ['muyeol', 1, 0],
      ['imp', 14, 45, 3],
      ['red', 18, 40, 2]
    ],
    [
      ['brolly', 8, 52],
      ['red', 30, 40]
    ],
    [
      ['sneak', 8, 56],
      ['gold', 26, 40]
    ],
    [
      ['gold', 16, 40],
      ['imp', 60, 38, 0.5]
    ],
    [
      ['ember', 9, 50],
      ['gold', 24, 40]
    ],
    [
      ['bell', 4, 72],
      ['brute', 13, 60],
      ['red', 24, 40]
    ],
    [
      ['mole', 18, 42],
      ['kite', 24, 46, 0],
      ['gold', 36, 40]
    ],
    [
      ['scalper', 1, 60],
      ['ember', 18, 44],
      ['brolly', 16, 42]
    ],
    [
      ['frost', 16, 44],
      ['sneak', 22, 40],
      ['imp', 40, 38]
    ],
    [
      ['gold', 44, 36],
      ['lantern', 5, 52],
      ['ember', 18, 44]
    ],
    [
      ['muyeol', 1, 0],
      ['brute', 12, 60, 4],
      ['gold', 24, 40]
    ],
    [
      ['bus', 1, 0],
      ['shade', 40, 40, 3]
    ],
    [
      ['frost', 30, 44],
      ['hyper', 5, 58],
      ['ember', 28, 44]
    ],
    [
      ['kite', 56, 46],
      ['mole', 30, 42, 0],
      ['gold', 36, 40, 0.5],
      ['scalper', 2, 60]
    ],
    [
      ['brute', 26, 60],
      ['ember', 28, 44, 0],
      ['lantern', 7, 46]
    ],
    [
      ['doll', 16, 44],
      ['frost', 32, 44]
    ],
    [
      ['bus', 3, 150],
      ['sneak', 40, 40, 0],
      ['ember', 24, 44],
      ['gold', 30, 40]
    ],
    [
      ['bell', 30, 48],
      ['frost', 26, 44, 0],
      ['brolly', 20, 42],
      ['imp', 50, 38]
    ],
    [
      ['ember', 40, 44],
      ['hyper', 6, 52],
      ['frost', 34, 44]
    ],
    [
      ['bus', 5, 125],
      ['brute', 24, 60, 0],
      ['ember', 24, 44, 0],
      ['gold', 36, 40]
    ],
    [
      ['muyeol', 1, 0],
      ['bus', 2, 140, 5],
      ['ember', 30, 44],
      ['gold', 30, 40]
    ]
  ];

  // Every number that decides the balance is in this block, except the waves above.
  const B = {
    goal: 30, // the wave that wins the show
    voices: 40,
    hype: 120,
    rest: 1.2, // seconds between a clear road and the next wave
    full: 24, // the most fighters at once
    // the six maps, easy to hard. v: how fast demons walk. Health of: low: masks, imps and kites, mid: the ones that take more than a few hits (Ember, Frost, Stagehand and so on),
    // big: brutes, bells, buses and Gwi-Ma. low grows about as much as a player's training until then, so one good hit still pops a White Mask. souls: how many can be lost
    maps: [
      {v: 1.55, low: 1, mid: 0.92, big: 0.92, souls: 40},
      {v: 1.9, low: 1.15, mid: 1.5, big: 1.45, souls: 40},
      {v: 1.85, low: 1.4, mid: 2.5, big: 2.5, souls: 36},
      {v: 2.2, low: 1.55, mid: 3.6, big: 4.1, souls: 36},
      {v: 2.05, low: 1.75, mid: 4.9, big: 6.2, souls: 32},
      {v: 2.4, low: 1.95, mid: 5.9, big: 7.3, souls: 30}
    ],
    // how hard a show is, picked by the player: Rehearsal, Live show, Sold out. The second one is the map as it stands above. hp: health of everything that takes more than a few hits
    // (never of the White Masks: one good hit pops them on every difficulty), v: how fast demons walk, souls: how many can be lost, pay: echoes
    tiers: [
      {hp: 0.9, v: 0.95, souls: 1.5, pay: 0.7},
      {hp: 1, v: 1, souls: 1, pay: 1},
      {hp: 1.12, v: 1.05, souls: 0.65, pay: 1.5}
    ],
    // the second chance after a lost show: back to the start of that wave with at least this share of the souls, and this much more hype for each wave number
    again: {souls: 0.5, hype: 10},
    // where a fighter may stand. road: from the middle of the road, near: from another fighter, to the side and up or down, so nobody stands inside somebody else, cat: the tiger is this much wider, sign: in front of the thing to tap a head would cover its word, head: a road this far above the feet would be hidden, edge: left, top, right, bottom
    place: {road: 27, near: [38, 38], cat: 1.35, head: 60, headW: 15, stage: 50, prop: 30, sign: 62, edge: [18, 56, 702, 380]},
    // the line. near: closer than this to the one ahead and a demon walks no faster than that one. wide: the same for the wide kinds, half of it counts on each side. push: closer than this and it is slower (slow), but never slower than least. It is also the room a pushed line keeps
    line: {near: 37, slow: 0.6, least: 0.3, push: 31, wide: {brute: 56, bell: 42, bus: 84, muyeol: 60}},
    // demons are only hurried when something has held them up for far too long: this many times their normal walk
    stall: {walks: 2.6, extra: 18, by: 22},
    // prices in hype. A step costs the base price times this. treeCost: one number for each branch and step that is dearer or cheaper than that
    price: {
      sori: 50,
      hana: 55,
      bom: 60,
      roan: 75,
      tiger: 80,
      taeon: 80,
      niko: 90,
      jun: 75,
      geon: 85,
      yul: 90,
      siwan: 100,
      biseul: 100
    },
    copies: [1, 1.5, 2.25],
    back: 0.7,
    steps: [0.8, 1.4, 4, 11, 32],
    // steps and final forms count from this price: the dear fighters pay less than their full price here, or nobody would ever see their last steps
    base: id => 50 + (B.price[id] - 50) * 0.5,
    treeCost: {},
    stepCost: (id, kind, p, n) => B.base(id) * B.steps[n] * (B.treeCost[kind]?.[p]?.[n] ?? 1),
    finalCost: 24,
    treeOpen: [0, 0, 0, 0, 8], // training a step needs
    finalStep: 3, // a final form can be bought from this step on
    // money: a pop pays the pay of its kind times payAt, a cleared wave pays the bonus
    payAt: w => (w <= 20 ? 1 : w <= 30 ? 0.65 : w <= 40 ? 0.5 : w <= 60 ? 0.25 : 0.1),
    bonus: w => 10 + w,
    // after the goal: health and speed grow a little every wave
    late: {hp: 1.055, more: 0.0012, v: 0.008, maxV: 1.6},
    bossHp: w => (w <= 10 ? 390 : w <= 20 ? 2000 : 4500 + 5500 * (w / 10 - 3)),
    // what Gwi-Ma takes when he reaches the stage. From wave 30 on he does not leave: he comes out of the Rift again with the health he has left, until he is beaten or no soul is left
    bossSouls: w => (w <= 10 ? 10 : w <= 20 ? 20 : 15),
    bossStays: 30,
    // the crowd: how much of a fan section one cleared wave lights up, what a stolen soul costs, and what the full Honmoon does
    crowd: {
      wave: 0.42,
      lost: 0.25,
      group: 0.15,
      big: 0.03,
      boss: 0.5,
      t: 7,
      power: 2.5,
      touch: 0.4,
      back: 170,
      fast: 1.3,
      souls: 5,
      // the fans on the road, in seconds: until they set off, the run from the stage to the Rift, the cheer up there,
      // how long before the hit a demon freezes with fright, and how long they lie on top of Gwi-Ma
      lead: 0.35,
      run: 2,
      end: 1,
      fear: 0.7,
      pile: 0.6
    },
    // the group attack: seconds to recharge, seconds before the first one, and how hard the last cut hits
    group: {cd: 75, first: 12, hx: 2.2, sj: 2.1, need: 3},
    prop: {cd: 80, first: 25, power: 2},
    // long-term progress: options and a little strength
    form: [0, 1, 1.15, 1.3, 1.3],
    train: t => 1 + 0.01 * t,
    trainCost: t => Math.round(14 * Math.pow(1.17, t)),
    // echoes for a show: waves cleared, and which map (0 to 5)
    echoes: (w, map = 0) => Math.round(2.9 * (w > 30 ? 900 + 40 * (w - 30) : w * w) * (1 + 0.4 * map)),
    // picks after a show: one for each of these waves that was cleared. A show takes four times as long as it used to, so one pick would be too few
    picks: w => [8, 16, 24, 30].filter(n => w >= n).length,
    // old saves count waves across all maps, ten to a map. This turns a new show into the same count, for the best wave and the records
    rank: (w, map = 0) => (w ? w + 10 * map : 0),
    idle: best => (best ? 8 + best * 7 : 0),
    idleCap: 8,
    // hp and v never change before the goal. pay: hype. souls: what it takes when it gets through. drops: what jumps out when it is beaten.
    // noBurn / noIce: cannot be set on fire / frozen, and hates the other one. armor: this much bounces off every hit.
    kinds: {
      shade: {hp: 10, v: 42, pay: 1, souls: 1, size: 0.9},
      red: {hp: 10, v: 48, pay: 1, souls: 2, size: 0.9, drops: ['shade']},
      gold: {hp: 30, v: 53, pay: 1, souls: 3, size: 0.9, drops: ['red']},
      ember: {hp: 260, v: 50, pay: 3, souls: 4, size: 0.92, noBurn: 1, drops: ['gold']},
      frost: {hp: 290, v: 48, pay: 3, souls: 4, size: 0.92, noIce: 1, drops: ['gold']},
      imp: {hp: 10, v: 80, pay: 1, souls: 1, size: 0.94},
      brute: {hp: 170, v: 34, pay: 5, souls: 6, size: 1.05, tough: 1, drops: ['imp', 'imp']},
      lantern: {hp: 210, v: 45, pay: 3, souls: 3, size: 0.94, heal: 1, drops: ['shade']},
      kite: {hp: 30, v: 58, pay: 2, souls: 1, size: 0.92, fly: 1},
      sneak: {hp: 80, v: 48, pay: 2, souls: 2, hide: 1},
      bell: {hp: 230, v: 35, pay: 6, souls: 5, armor: 8, tough: 1, size: 1.1},
      brolly: {hp: 80, v: 45, pay: 3, souls: 2, size: 0.9, guard: 6},
      mole: {hp: 100, v: 46, pay: 2, souls: 2, size: 0.88, dig: 1},
      hyper: {hp: 260, v: 47, pay: 4, souls: 2, size: 0.94, haste: 1},
      scalper: {hp: 160, v: 64, pay: 5, souls: 0, size: 0.94, thief: 1},
      doll: {hp: 430, v: 46, pay: 5, souls: 3, mend: 0.06},
      bus: {hp: 1700, v: 26, pay: 30, souls: 15, size: 2, tough: 1, big: 1, drops: ['red', 'gold', 'imp', 'imp', 'brolly', 'gold', 'red', 'brute']},
      muyeol: {hp: 1, v: 27, pay: 60, souls: 40, size: 1.5, boss: 1, tough: 1}
    },
    steal: [0.15, 60], // a scalper takes this share of the hype, and never more than this
    // How each fighter attacks. "do" is the kind of attack, the rest are its numbers. max: the most demons one hit can reach. Three numbers in a row: no step 2 yet, step 2, step 3 and up.
    attacks: {
      blade: {dmg: 10, cd: 1.3, range: 126, do: 'blade', n: [1, 2, 3], hits: [3, 3, 4], reach: 168, w: [19, 20, 25], spread: 0.28},
      ring: {dmg: 11, cd: 1.7, range: 106, do: 'ring', n: [1, 1, 2], reach: [118, 132, 142], w: [18, 22, 24], max: [4, 5, 7]},
      drum: {dmg: 6, cd: 2.2, range: [88, 94, 102], do: 'drum', beats: [2, 2, 3], sticks: [3, 4, 6], max: [4, 5, 8]},
      flame: {dmg: 10, cd: 2.8, range: 132, do: 'lob', n: 1, r: [28, 33, 40], pool: [2.6, 3.2, 4], max: [3, 5, 8], fx: {burn: 1.5}},
      thorn: {dmg: 10, cd: 4.4, range: 130, do: 'thorn', n: 1, r: [19, 22, 26], life: [18, 20, 24], hits: [6, 8, 13]},
      charge: {
        dmg: 16,
        cd: 2.7,
        range: 126,
        do: 'run',
        len: [150, 185, 235],
        w: [21, 24, 29],
        v: 300,
        max: [6, 8, 12],
        fx: [{push: 14}, {push: 18}, {push: 24}]
      },
      frost: {
        dmg: 10,
        cd: 1.6,
        range: 118,
        do: 'missile',
        n: [1, 1, 2],
        r: [27, 31, 36],
        v: 220,
        max: [4, 6, 9],
        fx: [{ice: 0.9}, {ice: 1.1}, {ice: 1.4}]
      },
      words: {dmg: 10, cd: 1.1, range: 212, do: 'missile', n: [1, 1, 2], r: 0, v: 460},
      slam: {dmg: 20, cd: 2.4, range: [76, 82, 90], do: 'slam', max: [5, 7, 10], fx: [{stun: 0.45}, {stun: 0.6}, {stun: 0.8}]},
      bolt: {dmg: 14, cd: 1.6, range: 126, do: 'bolt', jumps: [4, 5, 7]},
      // sinks into the ground and comes up under a demon, claws first
      pounce: {
        dmg: 15,
        cd: 1.7,
        range: 150,
        do: 'pounce',
        n: [1, 1, 2],
        r: [29, 33, 37],
        max: [4, 5, 7],
        fx: [{stun: 0.2}, {stun: 0.25}, {stun: 0.3}]
      },
      burst: {dmg: 10, cd: 2.3, range: 122, do: 'lob', n: [1, 1, 2], r: [28, 31, 36], max: [4, 6, 9], cheer: [0.14, 0.17, 0.22], near: 108}
    },
    // the final form of each attack: demon burns and curses, robot freezes and fires fast, god hits big areas
    finals: {
      blade: {
        demon: {do: 'blade', n: 5, hits: 7, reach: 170, w: 26, spread: 0.34, fx: {burn: 3}},
        robot: {do: 'missile', n: 4, r: 26, v: 250, cd: 1.1, mul: 0.8, fx: {ice: 0.8}},
        god: {do: 'run', len: 300, w: 34, v: 130, cd: 3.4, mul: 0.95, tick: 0.3, fx: {push: 12}}
      },
      ring: {
        demon: {do: 'ring', n: 3, reach: 160, w: 27, fx: {burn: 3}},
        robot: {do: 'ring', n: 2, reach: 176, w: 34, cd: 1.15, fx: {ice: 0.7, shock: 2}},
        god: {do: 'sky', n: 6, r: 30, cd: 1.7, mul: 1.2, pick: 'any'}
      },
      drum: {
        demon: {do: 'drum', beats: 4, sticks: 10, range: 124, fx: {burn: 3}},
        robot: {do: 'beam', T: 0.9, w: 26, len: 210, cd: 2, mul: 0.9, fx: {shock: 3, push: 4}},
        god: {do: 'drum', beats: 5, sticks: 14, range: 140, cd: 2.2, fx: {stun: 0.25}}
      },
      flame: {
        demon: {do: 'lob', n: 3, r: 46, pool: 3, fx: {burn: 4}},
        robot: {do: 'beam', T: 1.2, w: 30, len: 170, cd: 2, mul: 0.85, fx: {burn: 2.5}},
        god: {do: 'run', len: 420, w: 34, v: 330, cd: 2.9, mul: 2.1, pool: 1.4, fx: {burn: 3}}
      },
      thorn: {
        demon: {do: 'thorn', n: 3, r: 28, life: 14, hits: 22, fx: {curse: 5, burn: 2}},
        robot: {do: 'missile', n: 6, r: 22, v: 270, cd: 1.9, mul: 1, fx: {chill: 2}},
        god: {do: 'sky', n: 5, r: 34, cd: 2.2, mul: 1.5, pick: 'first', fx: {stun: 0.5}}
      },
      charge: {
        demon: {do: 'run', len: 330, w: 32, v: 330, mul: 1.5, pool: 1.4, fx: {burn: 4, push: 18}},
        robot: {do: 'slam', range: 118, cd: 2, mul: 1.1, fx: {ice: 1, push: 16}},
        god: {do: 'sky', n: 2, r: 64, cd: 2.6, mul: 1.6, pick: 'strong', fx: {stun: 1, push: 14}}
      },
      frost: {
        demon: {do: 'missile', n: 4, r: 30, v: 190, fx: {curse: 5, chill: 3}},
        robot: {do: 'beam', T: 1.1, w: 24, len: 230, cd: 1.9, mul: 1.15, fx: {ice: 1.1}},
        god: {do: 'hole', r: 74, T: 2.4, cd: 3.8, mul: 1.1, fx: {ice: 0.5, chill: 2}}
      },
      words: {
        demon: {do: 'missile', n: 3, r: 14, v: 340, fx: {burn: 1.5, curse: 3}},
        robot: {do: 'missile', n: 7, r: 24, v: 260, cd: 1.3, mul: 1.6, fx: {shock: 2}},
        god: {do: 'bolt', jumps: 10, cd: 0.8, mul: 1.5, fx: {stun: 0.15}}
      },
      slam: {
        demon: {do: 'run', len: 260, w: 36, v: 280, both: 1, mul: 1.35, pool: 1.4, fx: {burn: 4, stun: 0.5}},
        robot: {do: 'slam', range: 126, cd: 1.8, mul: 1.2, fx: {ice: 1.3}},
        god: {do: 'sky', n: 1, r: 78, cd: 2.2, mul: 2.6, pick: 'strong', fx: {stun: 1.4}}
      },
      bolt: {
        demon: {do: 'hole', r: 78, T: 1.8, cd: 2.9, mul: 1.05, fx: {shock: 3}},
        robot: {do: 'bolt', jumps: 12, cd: 0.85, mul: 0.8, fx: {shock: 3, ice: 0.25}},
        god: {do: 'sky', n: 5, r: 34, cd: 1.7, mul: 1.5, pick: 'strong', fx: {shock: 3}}
      },
      pounce: {
        demon: {do: 'pounce', n: 3, r: 42, fx: {burn: 3.5}},
        robot: {do: 'pounce', n: 2, r: 48, cd: 1.3, fx: {ice: 0.9}},
        god: {do: 'pounce', n: 1, r: 86, cd: 2.4, mul: 2.2, fx: {stun: 1.1}}
      },
      burst: {
        demon: {do: 'lob', n: 4, r: 38, fx: {curse: 6}},
        robot: {do: 'missile', n: 8, r: 26, v: 240, cd: 1.9, mul: 0.95},
        god: {do: 'sky', n: 3, r: 46, cd: 2.2, mul: 1.5, pick: 'strong'}
      }
    },
    // evens the finals out against each other: demon, robot, god
    tune: {
      blade: [1.52, 1.69, 2.46],
      ring: [1.75, 0.717, 1.88],
      drum: [1.83, 14.6, 1.17],
      flame: [1.6, 9.33, 1],
      thorn: [0.252, 1.12, 1.21],
      charge: [0.787, 1.68, 2.9],
      frost: [2.17, 4.59, 0.51],
      words: [0.632, 0.269, 0.629],
      slam: [0.579, 1.5, 2.97],
      bolt: [0.881, 1.72, 0.757],
      burst: [0.97, 0.722, 1.05],
      pounce: [1.56, 2.09, 2.41]
    },
    finalMore: [0.85, 0.85, 0.85, 0.85, 1.1, 1.7], // how strong a final form is with steps up to 3, 4 and 5 in a branch
    finalMax: 12, // the most demons one hit of a final form can reach
    pathUp: 1.3, // what a final form does to the tricks and moves of a fighter
    cheer4: 0.26,
    statusDps: 0.34,
    super: {demon: 5, robot: 6, god: 6},
    // the upgrade tree of every attack style: three branches of five. One branch can go to the end, a second one to step 2. The words are in cast.js.
    tree: {
      blade: [
        [{cd: 0.87}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{gust: 3}, {w: 1.3, reach: 1.25}, {gust: 2, gustP: 44}, {lift: 1}, {gust: 1, n: 2}],
        [{hits: 2}, {spill: 1}, {pierce: 1, dmg: 1.25}, {again: 3}, {again: 1}]
      ],
      ring: [
        [{w: 1.25}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{dizzy: 0.4}, {tug: 7}, {dizzyT: 2}, {dizzyHurt: 1}, {dizzySpread: 1, dizzy: 0.6}],
        [{range: 1.15, reach: 1.2}, {hang: 1}, {n: 1}, {cd: 0.74}, {n: 2, pierce: 1}]
      ],
      drum: [
        [{cd: 0.87}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{dance: 4}, {range: 1.2}, {dance: 3, danceT: 1.5}, {danceHurt: 1}, {dance: 2}],
        [{dmg: 1.25}, {reverb: 1, see: 1}, {beats: 1, sticks: 4}, {hush: 4}, {reverb: 3, reverbP: 16}]
      ],
      flame: [
        [{fx: {burn: 1.5}}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{r: 1.25}, {grease: 1}, {pool: 1.6}, {sticky: 1}, {n: 2, r: 1.2}],
        [{cd: 0.87}, {dry: 1}, {burnX: 2}, {blue: 1, pierce: 1}, {spread: 1, dmg: 1.3}]
      ],
      thorn: [
        [{range: 1.2}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{hits: 5}, {seed: 1}, {n: 1}, {life: 2}, {n: 2, r: 1.3}],
        [{fx: {chill: 1.5}}, {root: 3}, {fx: {curse: 4}}, {strangle: 1, root: 2}, {gulp: 7}]
      ],
      charge: [
        [{len: 1.3}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{toss: 1}, {fx: {push: 14}}, {toss: 3}, {crash: 1}, {orbit: 1}],
        [{cd: 0.87}, {steam: 1}, {fx: {stun: 0.45}}, {pierce: 1, dmg: 1.25}, {again: 1, againD: 0.75}]
      ],
      frost: [
        [{range: 1.2}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{fx: {ice: 0.4}}, {brittle: 1}, {shards: 1}, {cold: 1}, {r: 1.6, fx: {ice: 0.6}}],
        [{cd: 0.87}, {n: 1}, {fx: {chill: 3}}, {slowHurt: 1}, {n: 3}]
      ],
      words: [
        [{splash: 28}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{mark: 2}, {bounty: 1}, {see: 1, dmg: 1.1}, {beef: 1}, {cancel: 1}],
        [{cd: 0.87}, {punch: 5}, {cd: 0.77}, {pierce: 1}, {n: 1, punch: 3}]
      ],
      slam: [
        [{dmg: 1.25}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{dog: 3.4}, {rope: 4}, {ropeT: 2}, {ropeHurt: 1}, {rope: 2, ropeBoss: 1}],
        [{range: 1.2}, {center: 1}, {fx: {stun: 0.5}}, {guard: 1, dmg: 1.2}, {again: 1, againD: 0.8}]
      ],
      bolt: [
        [{jumps: 1}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{fx: {shock: 2}}, {lights: 1}, {short: 1}, {conduct: 1}, {blackout: 5}],
        [{cd: 0.87}, {volt: 1}, {jumps: 3}, {pierce: 1, dmg: 1.2}, {again: 2}]
      ],
      pounce: [
        [{cd: 0.87}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{range: 1.2}, {again: 3}, {fx: {stun: 0.45}}, {r: 1.35, dmg: 1.1}, {again: 1, againD: 0.8}],
        [{bird: 5}, {mark: 1}, {radar: 1, dmg: 1.15}, {birdX: 3, mark: 2}, {cancel: 1}]
      ],
      burst: [
        [{r: 1.2}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{royal: 12}, {bribe: 0.06}, {bribe: 0.1}, {royal: 130}, {bribe: 0.16, bribeBoom: 1}],
        [{cheer: 0.08}, {work: 1}, {mini: 1}, {cheerR: 1.5, cheer: 0.1}, {award: 9}]
      ]
    },
    // how much harder a fighter hits after 1, 2, 3, 4 and 5 steps in a branch, on top of what the step itself does. Measured with "balance-tower.cjs lab".
    up: {
      blade: [
        [1.1, 1.15, 1.52, 3.32, 11],
        [1.1, 1.15, 1.72, 4.36, 10.5],
        [1.1, 1.15, 1.5, 3.4, 8.53]
      ],
      ring: [
        [1.1, 1.25, 1.93, 4.21, 25.5],
        [1.1, 1.25, 2.08, 8.03, 39],
        [1.1, 1.25, 1.93, 4.69, 14.1]
      ],
      drum: [
        [1.1, 1.2, 1.86, 3.21, 12],
        [1.1, 1.2, 2.01, 3.84, 16],
        [1.1, 1.2, 1.86, 3.21, 9.2]
      ],
      flame: [
        [1.1, 1.25, 1.86, 4.29, 14.5],
        [1.1, 1.25, 1.75, 3.24, 3.98],
        [1.1, 1.25, 1.71, 5.57, 18.9]
      ],
      thorn: [
        [1.1, 1.25, 1.4, 4.4, 7.05],
        [1, 1, 0.88, 1.8, 4.57],
        [1.1, 1.25, 1.85, 3.51, 11]
      ],
      charge: [
        [1.1, 1.25, 1.75, 4.11, 17],
        [1.1, 1.25, 1.75, 2.78, 24.8],
        [1.1, 1.25, 1.75, 4.24, 10.8]
      ],
      frost: [
        [1.2, 1.4, 1.88, 6.98, 27.6],
        [1.2, 1.45, 2.4, 9.2, 19],
        [1.2, 1.4, 1.88, 4.07, 11.2]
      ],
      words: [
        [1.25, 1.55, 2.4, 6.6, 11],
        [1.25, 1.55, 2.2, 7.6, 20.8],
        [1.25, 1.55, 2.1, 4.9, 8.5]
      ],
      slam: [
        [1.1, 1.25, 1.61, 3.24, 14.1],
        [1.1, 1.25, 1.89, 4.54, 37.5],
        [1.1, 1.25, 1.65, 5.8, 20.5]
      ],
      bolt: [
        [1.15, 1.45, 2.7, 9, 24],
        [1.15, 1.45, 3.3, 12.8, 38.4],
        [1.15, 1.45, 2.7, 9.64, 24.6]
      ],
      burst: [
        [1.2, 1.5, 2.3, 6.4, 23.7],
        [1.2, 1.5, 2.2, 6.9, 26.7],
        [1.2, 1.5, 2.3, 7.6, 18.4]
      ],
      pounce: [
        [1.1, 1.25, 1.5, 3.07, 12.4],
        [1.1, 1.25, 1.63, 3.33, 14.5],
        [1.1, 1.25, 1.79, 4.8, 22.1]
      ]
    },
    second: 1.15, // what every step after the second adds in the weaker of two branches (Double Headliner)
    // what every style does from the start, before any upgrades. heavy: hits Gwi-Ma and buses this much harder. royal: hype after every wave. bird: seconds between two gifts, at most four in a wave (six with the first Magpie step)
    born: {
      pounce: {bird: 9, birdX: 1, see: 1},
      blade: {gust: 5, gustP: 26},
      ring: {dizzy: 0.1, dizzyT: 1},
      drum: {dance: 6, danceT: 1},
      words: {mark: 1},
      bolt: {fx: {shock: 1}},
      burst: {bribe: 0.03, royal: 8},
      slam: {ropeT: 1, dog: 7, heavy: 1.7},
      charge: {heavy: 1.8}
    },
    // the moves the player taps: seconds to recharge
    big: {blade: 55, ring: 55, drum: 65, flame: 60, thorn: 60, charge: 55, frost: 70, words: 65, slam: 55, bolt: 60, burst: 65, pounce: 55},
    ab: {
      prowl: 5,
      bird: 1,
      birds: [4, 6],
      spill: 1,
      storm: 1,
      orbit: 0.7,
      reverb: 0.4,
      quake: 5,
      flash: 3.2,
      seed: 0.6,
      vine: [0.34, 0.5, 0.6],
      bulls: 1.5,
      shard: 2.4,
      punch: 3,
      breaker: 3.2,
      cloud: 1.6,
      mini: 0.4,
      work: 1.1,
      finale: 3,
      finalePay: 2
    },
    // permanent boosts: how much each level adds, how many levels, first price in echoes, how fast the price grows
    boosts: {
      power: [0.005, 40, 40, 1.17],
      tempo: [0.005, 25, 55, 1.22],
      reach: [0.005, 20, 45, 1.24],
      open: [0.05, 20, 25, 1.22],
      fans: [0.005, 25, 55, 1.21],
      sales: [0.04, 25, 40, 1.22],
      encore: [0.02, 20, 50, 1.25],
      last: [0.02, 20, 45, 1.24]
    },
    boostCost: (k, l) => Math.round((B.boosts[k][2] * Math.pow(B.boosts[k][3], l)) / 5) * 5,
    // permanent perks: three branches, bought from the top down with gold records. Four can be used in a show.
    perks: {
      stage: ['opening', 'duet', 'solo', 'headliner'],
      fight: ['sound', 'quick', 'ovation', 'lastencore'],
      back: ['draw', 'reroll', 'savings', 'scout']
    },
    evo: {
      2: [0, 0],
      3: [9, 1],
      path: [
        [16, 2],
        [26, 3],
        [36, 4]
      ],
      gem: [18, 0.7]
    }, // evolution: training, bosses beaten. path: the same for the first, second and third final form of one fighter. gem: soul crystals for the first final form in the game, and how much each one after it adds
    // what a fighter still needs for the next form
    evoNeed(to, train, boss, own, gems = 1e9, total = 0) {
      const [t, b] = isNaN(to) ? B.evo.path[Math.min(own, 2)] : B.evo[to],
        k = isNaN(to) ? Math.round(B.evo.gem[0] + B.evo.gem[1] * total) : 0;
      return {train: t, boss: b, gems: k, ok: (train || 0) >= t && boss >= b && gems >= k};
    },
    // Gwi-Ma counts the same way: his first visit on map 1 is 1, his second there or his first on map 2 is 2.
    // soul crystals: number 2 pays 1, number 3 pays 2 and so on, and three more the first time. beat: map + how often he fell in this show, from: 10 * map
    gems: (beat, from, before) => {
      let n = 3 * Math.max(0, beat - before);
      for (let k = Math.floor(from / 10) + 1; k <= beat; k++) n += Math.min(8, k - 1);
      return n;
    },
    perkCost: [1, 2, 3, 4],
    perkSlots: 4,
    // opening: prices. duet: speed side by side. solo: the fighter with the most hype spent. sound: first attack of a wave. quick: speed and seconds after an upgrade. savings: interest, most interest, and a fixed part each wave
    pk: {off: 0.92, duet: 1.1, solo: 1.25, sound: 4, quick: [1.5, 8], savings: 0.05, saveCap: 40, bonus: 8, ovation: 8, back: 3},
    records: (best, boss) => Math.floor(best / 3) + 2 * Math.min(6, boss),
    moves: {
      wave: {cd: 45, slow: [0, 0.5, 0.6, 0.7], t: [0, 4, 5, 6], power: 1},
      encore: {cd: 60, t: [0, 6, 8, 10]},
      chorus: {cd: 75, power: [0, 3, 4.5, 6]}
    }
  };
  const one = (v, f) => (Array.isArray(v) ? v[f - 1] : v);
  // which of the three thrown objects a fighter uses now: it follows the highest step bought in this show
  const stage = t => {
    const top = Math.max(0, ...(t || []));
    return top > 2 ? 3 : top > 1 ? 2 : 1;
  };
  // the numbers of a fighter's attack right now, with every upgrade counted. o.f holds the special tricks, o.g is the thrown object (1 to 3).
  function attack(c) {
    const A = B.attacks[c.kind],
      F = c.form > 3 ? B.finals[c.kind][c.path] : null,
      g = stage(c.t),
      o = {mul: 1, tick: 0},
      f = (o.f = {});
    let up = 1;
    if (F) {
      Object.assign(o, {cd: A.cd, range: one(A.range, 3) + 10}, F);
      o.mul *= B.tune[c.kind][['demon', 'robot', 'god'].indexOf(c.path)];
    } else for (const k in A) o[k] = one(A[k], g);
    o.max ||= F ? B.finalMax : 0;
    o.fx = {...(o.fx || {})};
    let wide = 1;
    const add = m => {
      for (const k in m) {
        const v = m[k];
        if (k === 'w' || k === 'r' || (k === 'range' && !o.reach)) wide *= v;
        if (k === 'fx') {
          for (const q in v) o.fx[q] = (o.fx[q] || 0) + v[q];
        } else if (k === 'dmg') o.mul *= v;
        else if (k === 'cd' || k === 'range') o[k] *= v;
        else if (k === 'w' || k === 'reach' || k === 'r' || k === 'len' || k === 'life' || k === 'pool')
          o[k] ? (o[k] *= v) : (o.mul *= 1 + (v - 1) * 0.5);
        else if (k === 'n' || k === 'hits' || k === 'jumps' || k === 'beats' || k === 'sticks')
          o[k] !== undefined ? (o[k] += v) : (o.mul *= 1 + 0.12 * v);
        else f[k] = k === 'cheer' || k === 'royal' ? (f[k] || 0) + v : v;
      }
    };
    if (B.born[c.kind]) add(B.born[c.kind]);
    (c.t || []).forEach((n, p) => {
      for (let i = 0; i < n; i++) add(B.tree[c.kind][p][i]);
    });
    // the branch that went furthest counts in full. A second one counts like step 2 and a little for every step after that, or Double Headliner would multiply two step 5s
    const top = (c.t || []).reduce(
      (a, n, p) => (n && (a < 0 || n > c.t[a] || (n === c.t[a] && B.up[c.kind][p][n - 1] > B.up[c.kind][a][n - 1])) ? p : a),
      -1
    );
    (c.t || []).forEach((n, p) => {
      if (n) up *= p === top ? B.up[c.kind][p][n - 1] : B.up[c.kind][p][Math.min(n, 2) - 1] * Math.pow(B.second, Math.max(0, n - 2));
    });
    if (o.max) o.max = Math.round(o.max * (wide || 1));
    // a final form is as strong with any branch. Steps 4 and 5 make it a little stronger still
    if (F) up = B.up[c.kind][0][3] * B.finalMore[Math.max(0, ...(c.t || []))];
    o.up = up;
    o.g = g;
    o.dmg = A.dmg * o.mul * up;
    if (f.tug) o.fx.push = (o.fx.push || 0) + f.tug;
    if (f.splash && !o.r) o.r = f.splash;
    const w = c.reach || 1;
    o.range *= w;
    if (o.reach) o.reach *= w;
    if (o.len) o.len *= w;
    return o;
  }

  // what a fighter throws, as a number for the pictures: 1 to 3, or 4 for a final form
  const look = c => (c.form > 3 ? c.form : c.A?.g || 1);
  let uid = 0;

  // ---- the waves
  // after the goal the last ten waves come back, each time with more demons. No dice, so wave 47 is always the same wave 47
  const groups = w => {
      if (w < WAVES.length) return WAVES[w];
      const k = w - B.goal,
        L = WAVES[B.goal - 9 + ((k - 1) % 10)],
        more = 1 + k * 0.035;
      return L.map(([kind, n, gap, wait]) => [
        kind,
        kind === 'muyeol' ? 1 : Math.min(kind === 'bus' ? 9 : 60, Math.round(n * more)),
        Math.max(gap * (1 - Math.min(0.3, k * 0.01)), Math.min(gap, 34)),
        wait
      ]);
    },
    // the health and speed that grow in the endless part
    late = w => {
      const k = Math.max(0, w - B.goal);
      return {hp: Math.pow(B.late.hp + B.late.more * k, k), v: Math.min(B.late.maxV, 1 + B.late.v * k)};
    },
    // what is in a wave, for the preview and the clock: q is [seconds, kind], n counts them, top is what to show first
    wave = (w, v = 1, met) => {
      const q = [],
        n = {};
      let t = 0;
      for (const [kind, many, gap, wait] of groups(w)) {
        if (q.length) t += wait ?? 1.2;
        for (let i = 0; i < many; i++) {
          if (i) t += gap / (B.kinds[kind].v * v);
          q.push([t, kind]);
        }
        n[kind] = (n[kind] || 0) + many;
      }
      const top = Object.keys(n)
        .sort(
          (a, b) =>
            (b === 'muyeol') - (a === 'muyeol') ||
            (b === 'bus') - (a === 'bus') ||
            (met ? !met[b] - !met[a] : 0) ||
            B.kinds[b].pay * n[b] - B.kinds[a].pay * n[a]
        )
        .slice(0, 3);
      return {w, q, n, top, secs: t};
    },
    // the pay of a demon and of everything inside it
    worth = kind => B.kinds[kind].pay + (B.kinds[kind].drops || []).reduce((n, k) => n + worth(k), 0);

  // ---- may a fighter stand here? '' is yes. crew: the fighters already there, kind: who wants to stand here
  function canPlace(map, crew, x, y, kind) {
    const m = MAPS[map] || MAP,
      P = B.place,
      E = P.edge;
    if (!(x >= E[0] && y >= E[1] && x <= E[2] && y <= E[3])) return 'edge';
    let head = false;
    for (const L of m.lines)
      for (const q of L) {
        const dx = Math.abs(q[0] - x),
          dy = y - q[1];
        if (dx * dx + dy * dy < P.road * P.road) return 'road';
        if (dx < P.headW && dy > 0 && dy < P.head) head = true;
      }
    if (Math.hypot(m.goal[0] - x, m.goal[1] - y) < P.stage) return 'road';
    if (Math.hypot(m.at[0] - x, m.at[1] - y) < P.prop || (Math.abs(m.at[0] - x) < P.prop && y > m.at[1] && y < m.at[1] + P.sign)) return 'near';
    for (const c of crew) {
      const w = P.near[0] * (kind === 'pounce' || c.kind === 'pounce' ? P.cat : 1);
      if (Math.hypot((c.x - x) / w, (c.y - y) / P.near[1]) < 1) return 'near';
    }
    return head ? 'head' : '';
  }

  function start(o) {
    // o: {map: 0 to 5, tier: 0 to 2 (1 if missing), roster: [{id, kind, form, path, train, aim}], moves, seed, boost: {power: 3}, perks: ['duet']}. path: the final form this player owns
    const mapNo = Math.min(MAPS.length - 1, Math.max(0, o.map | 0)),
      m0 = B.maps[mapNo],
      tier = B.tiers[o.tier] ? +o.tier : 1,
      T0 = B.tiers[tier],
      // the map at this difficulty
      land0 = {v: m0.v * T0.v, low: m0.low, mid: m0.mid * T0.hp, big: m0.big * T0.hp, souls: Math.round(m0.souls * T0.souls)};
    setMap(mapNo);
    const lift = k => 1 + B.boosts[k][0] * (o.boost?.[k] || 0),
      M = {
        power: lift('power'),
        tempo: lift('tempo'),
        reach: lift('reach'),
        open: lift('open'),
        fans: lift('fans'),
        last: lift('last'),
        encore: 1 / lift('encore')
      },
      pk = new Set(o.perks || []);
    let s = (o.seed ?? 1) >>> 0;
    const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 4; i++) rnd();
    const S = {
      map: mapNo,
      tier,
      met: {},
      t: 0,
      phase: 'build',
      wave: 0,
      first: 1,
      goal: B.goal,
      won: false,
      endless: false,
      auto: o.auto !== false,
      next: 0,
      queue: [],
      born: [],
      full: land0.souls,
      voices: land0.souls,
      hype: Math.round(B.hype * M.open),
      earned: 0,
      foes: [],
      shots: [],
      pools: [],
      ev: [],
      over: false,
      cleared: 0,
      slow: 0,
      slowBy: 0,
      encore: 0,
      kills: 0,
      dealt: 0,
      id: 1,
      boss: null,
      beat: 0,
      moves: {},
      gift: 0,
      acts: 0,
      fans: 0,
      seal: 0,
      mob: null,
      gcd: B.group.first,
      vines: [],
      ropes: [],
      perks: pk,
      crew: [],
      fl: {},
      group: '',
      girls: 0,
      boys: 0,
      lead: null
    };
    S.roster = (o.roster || []).map(r => ({aim: 'first', train: 0, ...r, form: Math.min(3, r.form || 1)}));
    for (const m in o.moves) if (o.moves[m] && B.moves[m]) S.moves[m] = {lvl: o.moves[m], cd: 6};
    const who = id => S.roster.find(r => r.id === id),
      off = pk.has('opening') ? B.pk.off : 1,
      five = n => Math.max(5, Math.round(n / 5) * 5),
      ev = (k, d) => S.ev.push({k, ...d}),
      earn = n => {
        S.hype += n;
        S.earned += n;
      };
    const power = c => B.form[c.form] * B.train(c.train || 0) * M.power * (S.lead === c ? B.pk.solo : 1),
      dmgOf = c => c.A.dmg * power(c) * (c.star > 0 ? 3 : 1),
      own = c => B.attacks[c.kind].dmg * power(c) * c.A.up * (c.form > 3 ? 0.65 * B.pathUp : 1),
      rangeOf = c => c.A.range;
    const team = () => S.crew.reduce((n, c) => n + own(c) / B.attacks[c.kind].cd, 0);

    // ---- the crew. Everything that depends on who is on the map is worked out again here, after every hire, sale and upgrade
    const GIRLS = ['blade', 'ring', 'drum'],
      BOYS = ['flame', 'thorn', 'charge', 'frost', 'words'],
      // the members of a group who are here, one of each kind: the one with the most hype spent
      inCrew = L => L.map(k => S.crew.reduce((a, c) => (c.kind === k && (!a || c.paid > a.paid) ? c : a), null)).filter(Boolean);
    function gather() {
      S.lead = pk.has('solo') ? S.crew.reduce((a, c) => (!a || c.paid > a.paid ? c : a), null) : null;
      // S.fl: who has a trick that works for everybody. With several, the strongest
      S.fl = {};
      for (const c of S.crew) for (const k in c.f) if (!S.fl[k] || own(c) > own(S.fl[k])) S.fl[k] = c;
      for (const c of S.crew) c.duo = S.crew.some(q => q !== c && dist(c.x, c.y, q.x, q.y) <= 125);
      S.girls = inCrew(GIRLS).length;
      S.boys = inCrew(BOYS).length;
      const was = S.group;
      S.group = S.girls === 3 ? 'hx' : S.boys >= B.group.need ? 'sj' : '';
      if (S.group && !was) S.gcd = Math.max(S.gcd, B.group.first);
    }
    const tune = c => {
      c.A = attack(c);
      c.f = c.A.f;
    };
    const has = k => S.fl[k];
    S.price = id => {
      const r = who(id),
        n = S.crew.filter(c => c.id === id).length;
      return !r || n >= B.copies.length || S.crew.length >= B.full ? 0 : five(B.price[id] * B.copies[n] * off);
    };
    // '' yes, 'max' three of this one are here, 'full' no room for anybody, 'poor' not enough hype
    S.whyNot = id =>
      !who(id) || S.crew.filter(c => c.id === id).length >= B.copies.length
        ? 'max'
        : S.crew.length >= B.full
          ? 'full'
          : S.hype < S.price(id)
            ? 'poor'
            : '';
    S.canPlace = (id, x, y) => canPlace(mapNo, S.crew, x, y, who(id)?.kind);
    S.hire = (id, x, y) => {
      if (S.over || S.whyNot(id) || S.canPlace(id, x, y)) return null;
      const r = who(id),
        k = S.price(id);
      S.hype -= k;
      const c = recruit(r, x, y, k);
      tune(c);
      S.crew.push(c);
      gather();
      ev('hired', {c});
      return c;
    };
    const recruit = (r, x, y, k) => ({
      uid: ++uid,
      id: r.id,
      kind: r.kind,
      form: r.form,
      train: r.train,
      aim: r.aim,
      x,
      y,
      paid: k,
      t: [0, 0, 0],
      big: 8,
      lvl: 1,
      n: 0,
      hits: 0,
      combo: 0,
      tk: 4,
      reach: M.reach,
      wait: 0.4,
      mute: 0,
      face: 1,
      act: 0,
      orb: 0,
      orbT: 0,
      star: 0,
      rush: 0,
      birds: 0,
      pops: 0,
      dealt: 0
    });
    S.sellValue = c => Math.floor(c.paid * B.back);
    // whatever is still in the air keeps c as its owner, so nothing breaks. c.gone tells everybody that c has left
    S.sell = c => {
      const i = S.crew.indexOf(c);
      if (i < 0 || S.over) return false;
      const n = S.sellValue(c);
      S.crew.splice(i, 1);
      c.gone = true;
      S.hype += n;
      gather();
      ev('sold', {c, n});
      return true;
    };
    // what an upgrade would change, without buying it: branch 0 to 2, or 'final'
    S.preview = (c, p) => {
      const q = p === 'final' ? {...c, form: 4, path: who(c.id)?.path} : {...c, t: c.t.map((n, i) => n + (i === p))},
        A = attack(q);
      return {dmg: A.dmg * power(c), cd: A.cd, range: A.range, look: A.g, A};
    };

    // ---- the demons
    const gone = (e, how) => e.dead || e.ally || e.d < 0 || (e.under > 0 && how !== 'q' && how !== 'a') || (e.fly && (how === 'g' || how === 'q')),
      near = (x, y, r, how, max = 99) => {
        // the ones furthest along the road first, and no more than max of them
        const L = [];
        for (const e of S.foes)
          if (!gone(e, how) && dist(x, y, e.x, e.y) <= r) {
            L.push(e);
            if (L.length >= max) break;
          }
        return L;
      };
    const pos = e => {
      if (!B.kinds[e.kind].fly) return at(e.d, e.lane);
      const u = Math.max(0, Math.min(1, e.d / LEN));
      const [ax, ay] = MAP.rifts[0],
        [bx, by] = MAP.goal,
        l = dist(ax, ay, bx, by) || 1,
        s = Math.sin(u * 8) * 58 * Math.sin(u * Math.PI);
      return [ax + (bx - ax) * u - ((by - ay) / l) * s, ay + (by - ay) * u + ((bx - ax) / l) * s];
    };
    const soft = e => !e.boss && !B.kinds[e.kind].big && !e.dead && !e.ally; // can be pushed, thrown and tricked
    // only for demons that something has held up far longer than any walk takes: they shake off tricks and hurry, so no show can stall for ever
    const mad = e => Math.max(0, S.t - e.since - e.due) / B.stall.by;
    // pushed demons do not land on top of each other: the ones behind have to make room, and the line stays a line
    const push = (e, n) => {
        e.from ??= e.d;
        e.d = Math.max(-60, e.d - n);
        S.shoved = 1;
      },
      queued = e => soft(e) && !e.fly && !(e.under > 0) && !e.fly2 && !e.loot && !B.kinds[e.kind].tough;
    const wideOf = e => B.line.wide[e.kind] || B.line.near;
    function dress() {
      if (!S.shoved) return;
      S.shoved = 0;
      let c = 1e9;
      for (const e of S.foes.filter(queued).sort((a, b) => (b.from ?? b.d) - (a.from ?? a.d))) {
        if (e.d > c - B.line.push && e.d > c - 90) c = e.d = Math.max(-400, c - B.line.push);
        else c = e.from === undefined ? 1e9 : e.d;
      }
      for (const e of S.foes) e.from = undefined;
    }
    // somebody who was thrown back takes the next free place in the line
    const settle = e => {
      if (!queued(e)) return;
      for (const q of S.foes.filter(q => q !== e && queued(q)).sort((a, b) => b.d - a.d))
        if (Math.abs(q.d - e.d) < B.line.push) e.d = Math.max(-1500, q.d - B.line.push);
    };
    function afflict(e, fx, d, src) {
      const K = B.kinds[e.kind],
        big = (e.boss ? 0.3 : K.tough ? 0.6 : 1) / (1 + 2 * mad(e)),
        L = M.last;
      if (e.shield > 0) return;
      if (L > 1) {
        fx = {...fx};
        for (const k of ['ice', 'burn', 'shock', 'chill', 'curse', 'stun']) if (fx[k]) fx[k] *= L;
      }
      if (fx.ice && !(K.guard && e.guard > 0)) {
        const cold = src?.f?.cold;
        if (K.noIce && !cold) {
        } else if (e.boss || K.big) e.chill = Math.max(e.chill, fx.ice * 1.5);
        else if (e.iceCd <= 0) {
          freeze(e, (fx.ice * (cold && K.tough ? 1 / (1 + 2 * mad(e)) : big)) / (1 + e.cold));
          ev('ice', {e});
        }
      }
      if (fx.burn && e.guard > 0) {
        e.guard = 0;
        ev('brolly', {e});
      }
      if (fx.burn && (!K.noBurn || src?.f?.blue)) {
        const p = d * B.statusDps * (K.noIce ? 2 : 1) * (src?.f?.burnX || 1);
        if (e.ice > 0) {
          e.ice = 0;
          ev('melt', {e, x: e.x, y: e.y});
          hurt(e, d * 1.6, src);
        }
        if (!e.burn || p >= e.burnP) e.burnP = p;
        if (!e.burn) ev('burn', {e});
        e.burn = Math.max(e.burn, fx.burn);
        e.burnBy = src;
      }
      if (fx.shock) e.shock = Math.max(e.shock, fx.shock);
      if (fx.chill) e.chill = Math.max(e.chill, fx.chill * (e.boss ? 0.5 : 1));
      if (fx.curse) {
        e.curse = Math.max(e.curse, fx.curse);
        e.curseP = Math.max(e.curseP || 0, d);
        e.curseBy = src;
      }
      if (fx.stun && !K.big) {
        const z = (fx.stun * (e.boss ? 0.12 : big)) / (1 + e.tire);
        if (z > e.stun) {
          e.stun = z;
          if (z > 0.3) e.tire = Math.min(2.4, e.tire + 0.35);
        }
      }
      if (fx.push && soft(e) && !e.fly2) {
        push(e, (fx.push * (K.tough ? 0.4 : 1)) / (1 + e.shove) / (1 + 2 * mad(e)));
        e.shove = Math.min(3, e.shove + fx.push * 0.012);
      }
    }
    // each time the ice holds a shorter time
    const freeze = (e, t) => {
      e.ice = t;
      e.iceCd = t + 2;
      e.burn = 0;
      e.cold = Math.min(2.5, e.cold + 0.4);
    };
    // what a fighter's upgrades add when a hit lands
    const spin = (e, t, wide) => {
      if (!soft(e) || e.dizzyCd > 0) return;
      e.dizzy = t / (1 + e.tire) / (1 + 2 * mad(e));
      e.dizzyCd = e.dizzy + 2.6;
      e.tire = Math.min(2.4, e.tire + 0.2);
      ev('dizzy', {e});
      if (wide) for (const q of near(e.x, e.y, 44)) if (q !== e) spin(q, t);
    };
    const jig = (e, t) => {
      if (e.boss || B.kinds[e.kind].big) {
        e.chill = Math.max(e.chill, t);
        return;
      }
      const z = (t * (B.kinds[e.kind].tough ? 0.6 : 1)) / (1 + e.tire) / (1 + 2 * mad(e));
      if (z > e.dance) {
        e.dance = z;
        e.tire = Math.min(2.4, e.tire + 0.35);
      }
    };
    const turn = (e, c, t = 6) => {
      if (!soft(e) || B.kinds[e.kind].tough || B.kinds[e.kind].fly || e.loot || S.foes.filter(q => q.ally).length > 4) return false;
      e.ally = c;
      e.allyT = t;
      e.bumps = 5;
      e.ice = e.burn = e.stun = e.dance = e.dizzy = 0;
      e.under = 0;
      e.bump = 0.2;
      ev('bribe', {e, c});
      return true;
    };
    const fling = (e, c, n) => {
      c.tossed = (c.tossed || 0) + 1;
      e.toss++;
      e.fly2 = {from: e.d, to: c.f.orbit ? 8 : Math.max(-20, e.d - n), t: 0, c};
      ev('toss', {e, c});
    };
    function onHit(e, d, c) {
      const f = c.f,
        K = B.kinds[e.kind];
      c.hits++;
      if (f.steam) d *= 1 + Math.min(0.6, c.combo++ * 0.08);
      if (f.center && dist(e.x, e.y, c.x, c.y) < 62) d *= 1.5;
      if (f.lights && (K.heal || K.haste)) d *= 2;
      if (f.heavy && (e.boss || K.big)) d *= f.heavy;
      if (f.volt) d *= 1 + Math.min(0.7, e.volt++ * 0.1);
      if (f.punch && c.hits % f.punch === 0) {
        d *= B.ab.punch;
        ev('punch', {c, x: e.x, y: e.y});
      }
      if (f.bounty) e.bounty = 1;
      if (f.mark) {
        e.mark = Math.min(10, e.mark + f.mark);
        e.markT = 5;
      }
      if (f.toss && (c.tossed || 0) < f.toss && soft(e) && !K.tough && !e.fly && !e.loot && !e.fly2 && e.toss < 2 && e.d > 40) fling(e, c, 95);
      if (f.root && c.hits % f.root === 0 && soft(e) && !e.fly) {
        afflict(e, {stun: 0.8}, d, c);
        ev('root', {e, c});
        if (f.strangle) for (const t of [0.25, 0.5, 0.75]) S.later.push({t, go: () => hurt(e, own(c) * 0.7, c, null, 1)});
      }
      if (f.dizzy && rnd() < f.dizzy) spin(e, 0.8 * (f.dizzyT || 1), f.dizzySpread);
      if (f.short && rnd() < 0.14) afflict(e, {stun: 0.4}, d, c);
      if (f.bribe && rnd() < f.bribe && e.d > 60) turn(e, c);
      return d;
    }
    function onDown(e, over, c) {
      const f = has('grease'),
        y = has('shards');
      if (f && e.burn > 0 && S.pools.length < 26) {
        S.pools.push({x: e.x, y: e.y, r: 20, t: 2.4, T: 2.4, d: own(f) * 0.5, f: look(f), c: f, tick: 0});
      }
      if (y && e.ice > 0) {
        ev('shards', {x: e.x, y: e.y, c: y});
        S.later.push({
          t: 0.06,
          go: () => {
            for (const q of near(e.x, e.y, 56)) hurt(q, own(y) * B.ab.shard, y, null, 1);
          }
        });
      }
      if (c?.f?.seed && rnd() < 0.4 && S.pools.length < 26 && e.d > 30) {
        S.pools.push({thorn: 1, x: e.x, y: e.y, r: 17, t: 6, T: 6, hits: 5, d: own(c) * B.ab.seed, f: look(c), c, A: {fx: {}}, hit: new Map()});
        ev('plant', {x: e.x, y: e.y, r: 17, c, f: look(c)});
      }
      if (c?.f?.spill && over > 0) {
        let m = 78,
          q = null;
        for (const o of S.foes)
          if (!gone(o)) {
            const z = dist(e.x, e.y, o.x, o.y);
            if (z < m) {
              m = z;
              q = o;
            }
          }
        if (q) {
          ev('spill', {x: e.x, y: e.y, x1: q.x, y1: q.y, c});
          const d = over * B.ab.spill;
          S.later.push({t: 0.05, go: () => hurt(q, d, c, null, 1)});
        }
      }
    }
    // x: this damage comes from an ability, so it does not set off more abilities. src 0: the whole crew
    function hurt(e, d, src, fx, x) {
      if (e.dead || e.ally) return;
      const K = B.kinds[e.kind];
      if (e.hide) e.seen = Math.max(e.seen, 2.5);
      if (e.under > 0) {
        e.under = 0;
        e.dig = 4;
        e.stun = Math.max(e.stun, 1.1);
        ev('dug', {e});
      }
      if (e.guard > 0 && !src?.f?.pierce) {
        if (--e.guard <= 0) ev('brolly', {e});
        else {
          e.block = 0.15;
          ev('block', {e});
          if (fx?.burn) afflict(e, {burn: fx.burn}, d, src);
          return;
        }
      }
      if (src?.f && !x) d = onHit(e, d, src);
      if (K.armor && !src?.f?.pierce && !(e.shock > 0) && src !== 0) {
        if (d < K.armor * 2) {
          e.block = 0.15;
          ev('block', {e});
        }
        d = Math.max(Math.min(1, d), d - K.armor);
      }
      if (e.shield > 0) d *= 0.15;
      if (e.weak > 0) d *= 1.5;
      if (e.shock > 0) d *= has('conduct') ? 1.5 : 1.25;
      if (e.ice > 0) d *= has('brittle') ? 1.65 : 1.3;
      if (e.mark > 0) d *= 1 + e.mark * (has('beef') && (e.boss || K.big) ? 0.07 : 0.03);
      if (e.dizzy > 0 && has('dizzyHurt')) d *= 1.4;
      if (e.dance > 0 && has('danceHurt')) d *= 1.5;
      if (e.chill > 0 && has('slowHurt')) d *= 1.25;
      if (e.burn > 0 && has('dry')) d *= 1.15;
      if (fx && fx.ice && K.noBurn) d *= 2;
      const n = Math.min(d, e.hp);
      S.dealt += n;
      if (src?.dealt !== undefined) src.dealt += n;
      e.hp -= d;
      e.flash = 0.12;
      ev('hit', {x: e.x, y: e.y, d, by: src, e});
      if (e.vine && e.vine.t > 0 && !x) for (const q of e.vine.list) if (q !== e && !q.dead) hurt(q, d * e.vine.k, e.vine.c, null, 1);
      if (e.dead) return;
      if (e.mark >= 5 && e.hp > 0 && e.hp < e.max * 0.2 && soft(e) && has('cancel')) {
        e.hp = 0;
        ev('cancel', {x: e.x, y: e.y, c: has('cancel')});
      }
      if (e.hp <= 0) {
        e.dead = true;
        S.kills++;
        if (src?.pops !== undefined) src.pops++;
        if (e.loot) {
          S.hype += e.loot * 1.5;
          ev('loot', {x: e.x, y: e.y, n: e.loot * 1.5});
        }
        const p = B.payAt(e.w) * K.pay * M.fans * (e.bounty ? 1.3 : 1);
        onDown(e, -e.hp, src);
        earn(p);
        cheerUp(e.boss ? B.crowd.boss : (B.crowd.wave * K.pay) / (S.worth[e.w] || 60));
        ev('kill', {x: e.x, y: e.y, kind: e.kind, pay: p, boss: e.boss, e});
        const D = K.drops;
        if (D)
          D.forEach((k, i) =>
            S.born.push({
              k,
              w: e.w,
              lane: e.lane,
              d: Math.min(LEN - 20, Math.max(2, e.d + ((D.length - 1) / 2 - i) * B.line.push)),
              // what was inside remembers how often it was stopped
              tire: e.tire,
              cold: e.cold,
              shove: e.shove,
              iceCd: Math.max(0, e.iceCd - Math.max(0, e.ice))
            })
          );
        if (e.curse > 0) {
          e.curse = 0;
          ev('curse', {x: e.x, y: e.y, c: e.curseBy});
          S.later.push({
            t: 0.12,
            go: () => {
              for (const q of near(e.x, e.y, 46)) hurt(q, e.curseP * 0.9, e.curseBy);
            }
          });
        }
        if (e.boss) {
          if (S.boss === e) S.boss = null;
          S.beat = Math.max(S.beat, e.w);
          S.voices = Math.min(S.full, S.voices + 3);
          ev('bossdown', {w: e.w, x: e.x, y: e.y});
        }
      } else if (fx) afflict(e, fx, d, src);
    }
    S.later = [];
    // ---- the crowd. Three fan sections light up one after another. All three together can close the Honmoon.
    function cheerUp(n) {
      if (S.seal > 0 || S.over) return;
      const was = Math.floor(S.fans + 1e-6);
      S.fans = Math.min(3, S.fans + n / M.encore);
      const now = Math.floor(S.fans + 1e-6);
      if (now > was) ev(now === 3 ? 'full' : 'sing', {n: now});
    }
    function hushed(n) {
      const was = Math.floor(S.fans + 1e-6);
      S.fans = Math.max(0, S.fans - (n / 3) * B.crowd.lost);
      if (Math.floor(S.fans + 1e-6) < was) ev('quiet', {n: Math.floor(S.fans + 1e-6)});
    }
    // Encore: the crowd's own attack. The fans run up the road from the stage to the Rift, hit every demon they reach and shut the Rift.
    // S.mob is all there is to know about them, so a pause, the speed and a show saved in the middle need nothing extra
    S.canEncore = () => !S.over && !(S.seal > 0) && S.fans >= 3 - 1e-6;
    S.crowdAttack = () => {
      if (!S.canEncore()) return false;
      S.fans = 0;
      S.seal = B.crowd.t;
      const home = Math.max(0, Math.min(S.full - S.voices, B.crowd.souls));
      S.voices += home;
      S.mob = {t: 0, d: team() * B.crowd.power, home};
      ev('seal', {home});
      for (const c of S.crew) S.wake(c);
      // only the demons who are here now. What falls out of them later is left alone
      for (const e of S.foes)
        if (!e.dead && !e.ally) {
          e.seen = 12;
          e.mob = 1;
        }
      return true;
    };
    // how far down the road the first fans are after t seconds
    S.front = t => LEN * (1 - Math.min(1, Math.max(0, (t - B.crowd.lead) / B.crowd.run)));
    function storm(dt) {
      const m = S.mob,
        K = B.crowd,
        there = K.lead + K.run,
        was = m.t;
      m.t += dt;
      const now = S.front(m.t),
        soon = S.front(m.t + K.fear);
      for (const e of [...S.foes]) {
        if (!e.mob || e.dead) continue;
        if (e.mob === 1 && (soon <= e.d || m.t + K.fear >= there)) {
          e.mob = 2;
          if (soft(e)) e.stun = Math.max(e.stun, 0.9);
          ev('fright', {e});
        }
        if (now > e.d && m.t < there) continue;
        e.mob = 0;
        if (e.ally) continue;
        e.under = 0;
        if (e.boss && e.shield > 0) crack(e);
        ev('swept', {x: e.x, y: e.y, e});
        if (soft(e)) e.fly2 = {from: e.d, to: e.d - K.back, t: 0, slow: 1, fans: 1};
        else if (e.boss) {
          e.pile = K.pile;
          e.stun = Math.max(e.stun, 1.6);
        }
        hurt(e, m.d * (e.boss ? 0.7 : 1), 0, {stun: 0.5}, 1);
      }
      if (was < there && m.t >= there) ev('shut', {home: m.home});
      if (m.t >= there + K.end) S.mob = null;
    }
    // ---- the group attack: three members, one after another
    S.groupCd = B.group.cd * M.encore;
    S.together = () => {
      if (!S.group || S.gcd > 0 || S.over || !S.foes.some(e => !gone(e, 'a'))) return false;
      S.gcd = S.groupCd;
      const L = S.group === 'hx' ? inCrew(['drum', 'ring', 'blade']) : inCrew(BOYS).slice(0, 3),
        all = () => S.foes.filter(e => !gone(e, 'a'));
      for (const c of L) S.wake(c);
      const step = (t, i, go) =>
        S.later.push({
          t,
          go() {
            if (S.over) return;
            L[i].act = 0.5;
            L[i].show = 0.9;
            go(L[i]);
          }
        });
      if (S.group === 'hx') {
        let P = null;
        step(0, 0, c => {
          ev('trio', {i: 0, c, g: 'hx'});
          for (const e of all()) {
            if (e.under > 0) e.under = 0;
            e.seen = 9;
            if (e.boss) {
              e.stun = Math.max(e.stun, 1.7);
              if (e.shield > 0) crack(e);
            } else e.stun = Math.max(e.stun, 2.2);
          }
        });
        step(0.75, 1, c => {
          const F = all().filter(e => !e.boss && !B.kinds[e.kind].big),
            b = S.boss || S.foes.find(e => B.kinds[e.kind].big && !gone(e)),
            first = Math.max(0, ...F.map(e => e.d));
          P = b && b.d > 40 ? {d: b.d, lane: 0} : {d: Math.max(70, first - 260), lane: 0};
          [P.x, P.y] = at(P.d, P.lane);
          ev('trio', {i: 1, c, g: 'hx', x: P.x, y: P.y});
          let i = 0;
          for (const e of F)
            if (e.d > P.d - 12 && !e.loot) {
              e.fly2 = {from: e.d, to: Math.max(6, P.d - 7 * (i++ % 9)), t: 0, slow: 1};
              e.stun = Math.max(e.stun, 1.6);
            }
        });
        step(1.55, 2, c => {
          if (!P) return;
          ev('trio', {i: 2, c, g: 'hx', x: P.x, y: P.y});
          const d = team() * B.group.hx;
          for (const e of all()) {
            const z = dist(P.x, P.y, e.x, e.y);
            if (z < 96) {
              e.guard = 0;
              hurt(e, d * (e.boss ? 0.8 : 1), 0, {stun: 0.4}, 1);
            } else hurt(e, d * 0.25, 0, null, 1);
          }
          cheerUp(B.crowd.group);
        });
      } else {
        // the boys turn the demons around
        L.forEach((c, i) =>
          step(i * 0.55, i, () => {
            ev('trio', {i, c, g: 'sj'});
            for (const e of all()) {
              if (i === 0) {
                e.dizzyCd = 0;
                if (soft(e)) {
                  e.dizzy = 2.6 / (1 + e.tire) / (1 + 2 * mad(e));
                  e.dizzyCd = e.dizzy + 2.6;
                } else if (e.boss) {
                  if (e.shield > 0) crack(e);
                  else e.stun = Math.max(e.stun, 1.2);
                }
              }
              hurt(e, ((team() * B.group.sj) / 3) * (e.boss ? 0.8 : 1), 0, i === 2 ? {burn: 3} : null, 1);
            }
            if (i === 2) cheerUp(B.crowd.group);
          })
        );
      }
      return true;
    };
    function spawn(kind, w, more) {
      const K = B.kinds[kind],
        L = late(w),
        hp = (K.boss ? B.bossHp(w) : K.hp) * L.hp * (K.tough ? land0.big : K.hp >= 50 ? land0.mid : land0.low),
        v = K.v * land0.v * L.v;
      const e = {
        lane: 0,
        id: S.id++,
        kind,
        w,
        d: 0,
        x: MAP.rift[0],
        y: MAP.rift[1],
        hp,
        max: hp,
        v,
        off: 0,
        stun: 0,
        flash: 0,
        face: 1,
        boss: !!K.boss,
        size: K.size || 1,
        z: 1,
        shield: 0,
        weak: 0,
        timer: 5,
        turn: 0,
        heal: 2,
        born: S.t,
        since: S.t,
        due: (LEN / v) * B.stall.walks + B.stall.extra,
        burn: 0,
        burnP: 0,
        ice: 0,
        iceCd: 0,
        cold: 0,
        shock: 0,
        chill: 0,
        curse: 0,
        tick: 0,
        tire: 0,
        shove: 0,
        hush: 0,
        volt: 0,
        toss: 0,
        back: -99,
        mark: 0,
        markT: 0,
        dizzy: 0,
        dizzyCd: 0,
        dance: 0,
        nap: 0,
        haste: 0,
        sp: v,
        up: 0,
        block: 0,
        bounty: 0,
        fly: !!K.fly,
        hide: !!K.hide,
        seen: 0,
        guard: K.guard || 0,
        under: 0,
        dig: 2.5,
        ...more
      };
      [e.x, e.y] = pos(e);
      if (!S.met[kind]) {
        S.met[kind] = 1;
        ev('meet', {kind});
      }
      S.foes.push(e);
      if (e.boss) {
        S.boss = e;
        ev('boss', {w});
      }
      return e;
    }
    S.spawn = spawn;

    // ---- the waves of this show. build: nothing walks and the clocks stand still. wave: demons are coming
    S.worth = {};
    const plan = () => (S.plan = wave(S.wave + 1, land0.v, S.met)),
      left = () => S.queue.length > 0 || S.born.length > 0 || S.foes.some(e => !e.ally && !e.loot && !e.dead);
    plan();
    function nextWave() {
      S.due = 0;
      S.onWave?.(S);
      const w = ++S.wave,
        p = S.plan;
      S.phase = 'wave';
      S.worth[w] = p.q.reduce((n, [, k]) => n + worth(k), 0);
      for (const c of S.crew) {
        c.birds = 0;
        if (pk.has('sound')) c.fresh = 1;
      }
      S.queue.push(...p.q.map(([t, k]) => ({t: S.t + t, k, w})));
      S.next = 0;
      plan();
      ev('wave', {w});
    }
    // may the next wave start now? Early is fine once the whole wave is out of the Rift, but not on top of Gwi-Ma or after the last wave
    S.canGo = () =>
      !S.over &&
      !(S.won && !S.endless) &&
      (S.phase === 'build' || (!S.queue.length && !S.boss && !(S.wave >= B.goal && !S.endless) && !(S.wave % 10 === 0 && left()) && !(S.seal > 0)));
    S.go = () => {
      if (!S.canGo()) return false;
      nextWave();
      return true;
    };
    S.onward = () => {
      if (!S.won || S.endless || S.over) return false;
      S.endless = true;
      S.phase = 'wave';
      S.next = S.t + B.rest;
      return true;
    };
    // hype for a wave that is completely gone
    function payday(w) {
      const n = (B.bonus(w) + (pk.has('savings') ? Math.min(S.hype * B.pk.savings, B.pk.saveCap) + B.pk.bonus : 0)) * Math.min(1, B.payAt(w) + 0.2);
      earn(n);
      ev('cleared', {w, n});
      for (const c of S.crew)
        if (c.f.royal) {
          const n = c.f.royal * (w > B.goal ? B.payAt(w) : 1) * M.fans;
          earn(n);
          ev('royal', {c, n});
        }
    }
    function clocks() {
      let low = S.wave;
      for (const e of S.foes) if (!e.ally && !e.loot && !e.dead) low = Math.min(low, e.w - 1);
      for (const q of S.queue) low = Math.min(low, q.w - 1);
      for (const q of S.born) low = Math.min(low, q.w - 1);
      while (S.cleared < low) payday(++S.cleared);
      if (S.phase !== 'wave' || low < S.wave) return;
      if (S.cleared >= B.goal && !S.won) {
        S.won = true;
        S.phase = 'build';
        S.next = 0;
        // whoever Host turned around goes too, or what is inside them could still walk to the stage
        for (const e of S.foes) e.dead = true;
        ev('won', {map: mapNo});
      } else if (S.won && !S.endless) S.phase = 'build';
      else if (!S.auto && !(S.endless && S.wave === B.goal)) {
        S.phase = 'build';
        S.next = 0;
      } else if (!S.next) S.next = S.t + B.rest;
      else if (S.t >= S.next && !(S.seal > 0)) S.due = 1;
    }
    function target(c, range) {
      let best = null,
        b = -1e9;
      const G = c.A.do === 'thorn' || c.A.do === 'run' ? 'g' : c.A.do === 'slam' || c.A.do === 'pounce' ? 'q' : c.A.do === 'drum' ? 'a' : '';
      for (const e of S.foes) {
        if (gone(e, G) || e.d < 14 || (e.hide && !(e.seen > 0) && !c.f.see)) continue;
        const z = dist(c.x, c.y, e.x, e.y);
        if (z > range) continue;
        const v =
          c.f.lights && (e.kind === 'lantern' || e.kind === 'hyper')
            ? 1e12
            : c.aim === 'last'
              ? -e.d
              : c.aim === 'strong'
                ? e.max * 1e4 + e.d
                : c.aim === 'close'
                  ? -z
                  : e.d;
        if (v > b) {
          b = v;
          best = e;
        }
      }
      return best;
    }
    const cheer = c => {
      let k = 0;
      for (const o of S.crew)
        if (o !== c && o.kind === 'burst' && !(o.mute > 0) && dist(o.x, o.y, c.x, c.y) <= B.attacks.burst.near * (o.f.cheerR || 1))
          k = Math.max(k, (o.form > 3 ? B.cheer4 : B.attacks.burst.cheer[o.A.g - 1]) + (o.f.cheer || 0));
      return k;
    };
    const some = (c, n, how, r) => {
      const L = S.foes.filter(
        e => !gone(e) && e.d > 10 && !(e.hide && !(e.seen > 0) && !c.f.see) && (how === 'any' || dist(c.x, c.y, e.x, e.y) <= r * 1.5)
      );
      L.sort(how === 'strong' ? (a, b) => b.hp - a.hp : how === 'first' ? (a, b) => b.d - a.d : () => rnd() - 0.5);
      const o = [];
      for (let i = 0; i < n && L.length; i++) o.push(L[i % L.length]);
      return o;
    };
    // every kind of attack in the game
    const DO = {
      blade(c, T, A, d) {
        const g = Math.atan2(T.y - c.y, T.x - c.x);
        for (let i = 0; i < A.n; i++) {
          const q = g + (i - (A.n - 1) / 2) * A.spread;
          S.shots.push({
            kind: 'blade',
            c,
            x: c.x,
            y: c.y,
            vx: Math.cos(q) * 250,
            vy: Math.sin(q) * 250,
            go: A.reach,
            hit: new Set(),
            left: A.hits,
            w: A.w,
            d,
            a: q,
            f: look(c),
            fx: A.fx
          });
        }
      },
      ring(c, T, A, d) {
        const g = Math.atan2(T.y - c.y, T.x - c.x);
        for (let i = 0; i < A.n; i++)
          S.shots.push({
            kind: 'ring',
            c,
            x: c.x,
            y: c.y,
            a: g + (i - (A.n - 1) / 2) * 0.62,
            u: 0,
            T: 0.95,
            reach: A.reach,
            w: A.w,
            max: A.max,
            hit: [new Set(), new Set()],
            d,
            f: look(c),
            fx: A.fx
          });
      },
      slam(c, T, A, d) {
        ev('slam', {c, x: c.x, y: c.y, r: A.range, f: look(c)});
        for (const q of near(c.x, c.y, A.range, 'q', A.max)) hurt(q, d, c, A.fx);
      },
      drum(c, T, A, d) {
        for (let i = 0; i < A.beats; i++)
          S.later.push({
            t: i * 0.17,
            go: () => {
              if (c.mute > 0 || c.gone) return;
              ev('drum', {c, x: c.x, y: c.y, r: A.range, f: look(c), i});
              for (const q of near(c.x, c.y, A.range, 'a', A.max))
                hurt(q, d, c, i === A.beats - 1 ? {push: 5, ...A.fx} : A.fx.push ? {...A.fx, push: 0} : A.fx);
            }
          });
        if (A.sticks)
          S.later.push({
            t: A.beats * 0.17,
            go() {
              if (c.mute > 0 || c.gone) return;
              for (let i = 0; i < A.sticks; i++) {
                const a = (i * 6.283) / A.sticks + c.n * 0.3;
                S.shots.push({
                  kind: 'stick',
                  c,
                  x: c.x,
                  y: c.y,
                  vx: Math.cos(a) * 240,
                  vy: Math.sin(a) * 180,
                  go: A.range * 1.5,
                  hit: new Set(),
                  left: 2,
                  w: 15,
                  d: d * 1.4,
                  a,
                  f: look(c),
                  fx: A.fx
                });
              }
            }
          });
      },
      bolt(c, T, A, d) {
        const pts = [[c.x, c.y]],
          seen = new Set();
        let cur = T,
          k = d;
        for (let i = 0; i < A.jumps && cur; i++) {
          seen.add(cur);
          pts.push([cur.x, cur.y, cur]);
          const was = cur;
          hurt(cur, k, c, A.fx);
          k *= 0.88;
          cur = null;
          let m = 82;
          for (const q of S.foes)
            if (!gone(q) && !seen.has(q)) {
              const z = dist(was.x, was.y, q.x, q.y);
              if (z < m) {
                m = z;
                cur = q;
              }
            }
        }
        ev('bolt', {c, pts, f: look(c)});
      },
      lob(c, T, A, d) {
        for (let i = 0; i < A.n; i++) {
          const [tx, ty] = T.fly
            ? [T.x, T.y]
            : at(
                Math.min(
                  LEN - 6,
                  T.d + (T.stun > 0 || T.ice > 0 ? 0 : T.v * (1 - S.slowBy * (S.slow > 0)) * 0.5) + (i ? Math.ceil(i / 2) * (i % 2 ? -34 : 34) : 0)
                ),
                T.lane
              );
          S.shots.push({kind: 'lob', c, A, x: c.x, y: c.y, x0: c.x, y0: c.y, x1: tx, y1: ty, u: -i * 0.12, T: 0.5, d, f: look(c)});
        }
      },
      missile(c, T, A, d) {
        for (let i = 0; i < A.n; i++)
          S.shots.push({
            kind: 'missile',
            c,
            A,
            x: c.x,
            y: c.y,
            to: T,
            a: Math.atan2(T.y - c.y, T.x - c.x) + (A.n > 1 ? (i - (A.n - 1) / 2) * 0.75 : 0),
            v: A.v,
            t: 2.4,
            late: i * 0.05,
            d,
            f: look(c),
            i
          });
      },
      sky(c, T, A, d) {
        const L = some(c, A.n, A.pick, A.range);
        (L.length ? L : [T]).forEach((e, i) => {
          const q = {kind: 'sky', c, A, e, x: e.x, y: e.y, t: 0.5 + i * 0.1, T: 0.5 + i * 0.1, d, f: look(c), i};
          S.shots.push(q);
        });
      },
      run(c, T, A, d) {
        const from = Math.min(LEN, T.d + 26);
        for (const k of A.both ? [-1, 1] : [-1])
          S.shots.push({
            kind: 'run',
            lane: T.lane,
            c,
            A,
            dd: A.both ? T.d : from,
            k,
            go: A.len,
            x: T.x,
            y: T.y,
            hit: new Map(),
            d,
            f: look(c),
            pt: 0
          });
      },
      beam(c, T, A, d) {
        S.shots.push({kind: 'beam', c, A, x: c.x, y: c.y, to: T, a: Math.atan2(T.y - c.y, T.x - c.x), t: A.T, T: A.T, tick: 0, d, f: look(c)});
      },
      pounce(c, T, A, d) {
        const L = [T, ...some(c, A.n * 3, 'first', A.range).filter(e => e !== T && !B.kinds[e.kind].fly)];
        for (let i = 0; i < A.n; i++) leap(c, L[i % L.length], 0.16 + i * 0.3, A.r, d, A.fx, i === 0 || A.n < 3);
      },
      hole(c, T, A, d) {
        const [x, y] = at(Math.max(20, T.d - 8), T.lane);
        S.shots.push({kind: 'hole', lane: T.lane, c, A, x, y, dd: Math.max(20, T.d - 8), t: A.T, T: A.T, tick: 0, d, f: look(c)});
      },
      thorn(c, T, A, d) {
        for (let i = 0; i < A.n; i++) {
          const dd = Math.min(LEN - 10, T.d + 26 + i * 34),
            [x, y] = at(dd, T.lane);
          S.shots.push({kind: 'lob', c, A, x: c.x, y: c.y, x0: c.x, y0: c.y, x1: x, y1: y, u: -i * 0.1, T: 0.45, d, f: look(c), thorn: 1});
        }
      }
    };
    // one pop-up: a shadow runs under the road, then the claws come out. show: the tiger himself is seen there
    function leap(c, e, wait, r, d, fx, show, big) {
      const go = () => {
        if (c.mute > 0 || c.gone || S.over) return;
        const T = e.dead ? lead().find(q => !q.fly) || e : e,
          [x, y] = T.dead ? [T.x, T.y] : at(Math.min(LEN - 6, T.d + (T.stun > 0 || T.ice > 0 ? 0 : T.v * 0.16)), T.lane);
        ev('leap', {c, x, y, show, big});
        S.later.push({
          t: 0.2,
          go() {
            ev('claw', {c, x, y, r, f: look(c), big});
            for (const q of near(x, y, r, 'q', big ? 99 : c.A.max)) hurt(q, d, c, fx, big);
          }
        });
      };
      wait > 0.01 ? S.later.push({t: wait, go}) : go();
    }
    function fire(c, e) {
      c.face = e.x >= c.x ? 1 : -1;
      c.act = 0.5;
      c.n++;
      ev('act', {c});
      S.later.push({
        t: 0.2,
        go() {
          if (c.mute > 0 || c.gone) return;
          const T = e.dead ? target(c, c.A.range * 1.2) || e : e;
          let d = dmgOf(c);
          if (c.fresh) {
            c.fresh = 0;
            d *= B.pk.sound;
            ev('fresh', {c});
          }
          c.combo = 0;
          c.tossed = 0;
          DO[c.A.do](c, T, c.A, d);
          extra(c, T, own(c));
        }
      });
    }
    const run = (c, dd, d, as, len, w, fx, lane) =>
      S.shots.push({
        kind: 'run',
        lane: lane ?? 0,
        c,
        A: {v: 260, w, fx, pool: 0},
        dd: Math.min(LEN - 2, dd),
        k: -1,
        go: len,
        x: c.x,
        y: c.y,
        hit: new Map(),
        d,
        f: look(c),
        pt: 0,
        look: as,
        x1: 1
      });
    // tricks that go off every few attacks
    function extra(c, T, d) {
      S.acts++;
      const f = c.f,
        n = c.n,
        b = has('work') && S.crew.find(b => b.f.work && b !== c && !(b.mute > 0) && dist(b.x, b.y, c.x, c.y) <= 125);
      if (b && rnd() < 0.2) {
        const [x, y] = pos(T);
        S.shots.push({
          kind: 'work',
          c: b,
          A: {r: 28},
          x: c.x,
          y: c.y,
          x0: c.x,
          y0: c.y,
          x1: x,
          y1: y,
          u: 0,
          T: 0.55,
          d: own(b) * B.ab.work,
          f: look(b)
        });
      }
      if (f.again && n % f.again === 0)
        S.later.push({
          t: 0.16,
          go() {
            if (!(c.mute > 0) && !c.gone) {
              ev('again', {c});
              DO[c.A.do](c, T.dead ? target(c, c.A.range * 1.2) || T : T, c.A, dmgOf(c) * (f.againD || 1));
            }
          }
        });
      if (f.gust && n % f.gust === 0) {
        ev('gust', {c, x: T.x, y: T.y});
        for (const e of near(T.x, T.y, 58))
          if (soft(e)) {
            afflict(e, {push: f.gustP, chill: 0.5}, d, c);
            if (f.lift && !B.kinds[e.kind].tough && !(e.up > 0) && !e.fly) {
              e.up = 1.1;
              afflict(e, {stun: 1.1}, d, c);
            }
          }
      }
      if (f.dance && n % f.dance === 0) {
        ev('jig', {c, x: c.x, y: c.y, r: c.A.range});
        for (const e of near(c.x, c.y, Math.min(150, c.A.range), 'a')) jig(e, 1.1 * (f.danceT || 1));
      }
      if (f.hush && n % f.hush === 0) {
        for (const e of near(c.x, c.y, c.A.range * 1.3, 'a')) e.hush = 3;
        ev('hush', {c, x: c.x, y: c.y, r: c.A.range * 1.3});
      }
      if (f.reverb)
        S.later.push({
          t: 0.75,
          go() {
            ev('reverb', {c, x: c.x, y: c.y, r: c.A.range * 1.1});
            for (const e of near(c.x, c.y, Math.min(150, c.A.range * 1.1), 'a', c.A.max))
              hurt(e, d * B.ab.reverb * 3 * f.reverb, c, f.reverbP ? {push: f.reverbP} : null, 1);
          }
        });
      if (f.rope && n % 4 === 0) for (let i = 0; i < (f.rope === 2 ? 2 : 1); i++) rope(c, Math.min(LEN - 60, T.d + 34 + i * 70), T.lane);
      if (f.blackout && n % f.blackout === 0) {
        const L = S.foes.filter(e => !gone(e) && e.shock > 0);
        if (L.length) {
          ev('blackout', {c, list: L});
          for (const e of L) hurt(e, d * 1.6, c, null, 1);
        }
      }
    }
    function rope(c, d, lane) {
      if (S.ropes.filter(r => r.c === c).length > 1) return;
      const [x, y] = at(d, lane);
      S.ropes.push({lane: lane || 0, c, d, x, y, t: 2.6 * (c.f.ropeT || 1), T: 2.6 * (c.f.ropeT || 1), tick: 0.4});
      ev('rope', {c, x, y});
    }
    // tricks that go off on a clock
    function clock(c, dt) {
      const f = c.f;
      if (c.mute > 0 || !S.foes.length) return;
      if (c.orbT > 0) {
        c.orbT -= dt;
        c.orb += dt * 3;
        if ((c.ot = (c.ot || 0) - dt) <= 0) {
          c.ot = 0.1;
          c.om = c.om || new Map();
          for (const o of c.wide ? S.crew : [c])
            for (let i = 0; i < c.orbN; i++) {
              const g = c.orb + (i * 6.283) / c.orbN,
                x = o.x + Math.cos(g) * c.orbR,
                y = o.y + (Math.sin(g) * c.orbR) / 1.35;
              for (const e of near(x, y, 24))
                if (S.t - (c.om.get(e) || -9) > 0.4) {
                  c.om.set(e, S.t);
                  hurt(e, own(c) * B.ab.orbit * (c.wide ? 0.7 : 1), c, {push: 3}, 1);
                  if (rnd() < 0.3) spin(e, 0.8 * (f.dizzyT || 1));
                }
            }
        }
      }
      if (f.dog && (c.dt = (c.dt ?? 3) - dt) <= 0) {
        const e = lead().find(e => soft(e) && !e.fly && !e.hide && !e.fly2 && !e.loot && e.d > 90 && !(e.under > 0) && S.t - e.back > 5);
        if (e) {
          c.dt = f.dog;
          e.back = S.t;
          S.shots.push({kind: 'dog', c, e, x: c.x, y: c.y, go: 0, d: own(c) * 1.6, f: look(c)});
        } else c.dt = 0.6;
      }
      if (f.bird && c.birds < B.ab.birds[c.t[2] > 0 ? 1 : 0] && (c.bt = (c.bt ?? 4) - dt) <= 0) {
        c.bt = f.bird;
        c.birds++;
        const n = B.ab.bird * (f.birdX || 1) * B.payAt(S.wave) * M.fans,
          q = S.foes[Math.floor(rnd() * S.foes.length)];
        earn(n);
        ev('bird', {c, n, x: q.x, y: q.y});
      }
      if (f.radar) for (const e of S.foes) if (e.hide && !gone(e) && dist(c.x, c.y, e.x, e.y) <= c.A.range * 1.3) e.seen = Math.max(e.seen, 0.5);
      if (!f.gulp && !f.award) return;
      if ((c.tk -= dt) > 0) return;
      if (f.gulp) {
        const L = S.foes.filter(e => soft(e) && !gone(e, 'g') && !e.hide && e.d > 40).sort((a, b) => b.hp - a.hp);
        if (!L.length) {
          c.tk = 0.5;
          return;
        }
        c.tk = f.gulp;
        const e = L[0];
        e.stun = 1;
        ev('gulp', {c, e, x: e.x, y: e.y});
        S.later.push({
          t: 0.55,
          go: () => {
            e.guard = 0;
            hurt(e, e.hp * 9, c, null, 1);
          }
        });
      } else if (f.award) {
        const L = S.crew.filter(o => o !== c && !(o.mute > 0));
        if (!L.length) return;
        c.tk = f.award;
        const o = L[Math.floor(rnd() * L.length)];
        o.star = 5;
        ev('award', {c: o, by: c});
      }
    }
    // ---- the big move a player taps. Final forms add their super to it.
    S.bigCd = c => B.big[c.kind] * M.encore;
    S.canBig = c => !!(c.f.move || c.form > 3);
    S.use = c => {
      if (!S.canBig(c) || c.big > 0 || c.mute > 0 || c.gone || S.over || S.phase !== 'wave') return false;
      c.big = S.bigCd(c);
      cheerUp(B.crowd.big);
      if (S.boss && S.boss.shield > 0) crack(S.boss); // the page says: Shield! Tap a move.
      const L = c.f.move || 0;
      ev('big', {c, L});
      c.show = 1.3;
      if (L) MOVE[c.kind](c, L, own(c));
      if (c.form > 3) S.later.push({t: L ? 0.5 : 0, go: () => superMove(c)});
      return true;
    };
    const lead = () => S.foes.filter(e => !gone(e) && e.d > 0).sort((a, b) => b.d - a.d);
    const MOVE = {
      blade(c, L, d) {
        const F = lead(),
          T = L > 1 ? 6 : 3;
        for (let i = 0; i < (L > 2 ? 2 : 1); i++) {
          const e = F[Math.min(F.length - 1, i * 4)] || {x: 360, y: 200, dead: 1};
          S.shots.push({kind: 'storm', c, x: e.x, y: e.y, to: e, t: T, T, tick: 0, r: 74, d: d * B.ab.storm * (L > 2 ? 1.7 : 1), f: look(c)});
        }
      },
      ring(c, L) {
        c.orbT = L > 1 ? 13 : 8;
        c.orbN = L > 1 ? 5 : 3;
        c.orbR = L === 2 ? 96 : 74;
        c.wide = L > 2;
        if (L > 2) {
          c.orbN = 3;
          c.orbR = 70;
        }
      },
      drum(c, L, d) {
        const T = L > 1 ? 5 : 2.5;
        ev('quake', {c});
        for (const e of [...S.foes])
          if (!gone(e, 'a')) {
            e.tire = 0;
            jig(e, T);
            hurt(e, d * B.ab.quake, c, null, 1);
          }
        if (L > 2) S.encore = Math.max(S.encore, T);
      },
      flame(c, L, d) {
        const go = k =>
          S.later.push({
            t: 0.5 + k * 0.9,
            go() {
              S.foes
                .filter(e => !gone(e) && e.burn > 0)
                .slice(0, 22)
                .forEach((e, i) =>
                  S.later.push({
                    t: i * 0.035,
                    go() {
                      ev('flash', {x: e.x, y: e.y, r: 40, c});
                      for (const q of near(e.x, e.y, 38)) hurt(q, d * B.ab.flash * 0.5, c, {burn: 1.5}, 1);
                    }
                  })
                );
            }
          });
        for (const e of S.foes)
          if (!gone(e)) {
            e.guard = 0;
            afflict(e, {burn: 3}, d, c);
          }
        go(0);
        if (L > 1) go(1);
        if (L > 2)
          for (let i = 1; i < 12; i++) {
            const [x, y] = at((LEN * i) / 12, i);
            S.pools.push({x, y, r: 32, t: 6, T: 6, d: d * 1.1, f: 3, c, tick: 0});
          }
      },
      thorn(c, L, d) {
        const N = [5, 8, 30][L - 1],
          F = lead()
            .filter(e => !e.fly)
            .slice(0, N);
        if (!F.length) return;
        const v = {t: 7, T: 7, c, list: F, k: B.ab.vine[L - 1] / Math.sqrt(Math.max(1, F.length / 6))};
        for (const e of F) {
          e.vine = v;
          hurt(e, d * 2, c, {stun: 0.9}, 1);
        }
        S.vines.push(v);
        ev('vines', {c, list: F});
      },
      charge(c, L, d) {
        const F = lead(),
          n = [3, 5, 9][L - 1],
          dd = F[0] ? F[0].d + 40 : LEN - 6;
        for (let i = 0; i < n; i++)
          S.later.push({t: 0.1 + i * 0.26, go: () => run(c, Math.min(LEN - 4, dd), d * B.ab.bulls, 'bull', 520, 30, {push: 12})});
      },
      frost(c, L, d) {
        ev('iceage', {c});
        const T = L > 1 ? 3.6 : 2;
        for (const e of S.foes) {
          if (gone(e, 'a')) continue;
          const K = B.kinds[e.kind];
          if (e.boss || K.big) {
            e.chill = Math.max(e.chill, T + 1);
            hurt(e, d * 6, c, null, 1);
          } else if (!K.noIce || c.f.cold) {
            freeze(e, (T * (K.tough && !c.f.cold ? 0.7 : 1)) / (1 + e.cold * 0.5) / (1 + 2 * mad(e)));
            e.guard = 0;
            hurt(e, d * 3, c, null, 1);
            if (L > 2)
              S.later.push({
                t: e.ice - 0.05,
                go() {
                  if (!e.dead) {
                    ev('shards', {x: e.x, y: e.y, c});
                    hurt(e, d * 7, c, null, 1);
                  }
                }
              });
          }
        }
      },
      words(c, L, d) {
        const T = target(c, c.A.range * 1.6) || lead()[0];
        if (!T) return;
        const F = L > 2 ? S.foes.filter(e => !gone(e)) : near(T.x, T.y, L > 1 ? 185 : 125);
        ev('rewind', {c, x: T.x, y: T.y, L});
        for (const e of F) {
          if (soft(e) && !e.fly) e.fly2 = {from: e.d, to: L > 2 ? 6 : e.d - e.v * 3.4, t: 0, slow: 1, c};
          hurt(e, d * (L > 1 ? 12 : 5) * (soft(e) ? 1 : 2.4), c, null, 1);
        }
      },
      pounce(c, L, d) {
        const n = [4, 7, 12][L - 1],
          F = S.foes.filter(e => !gone(e, 'q')).sort((a, b) => b.hp - a.hp);
        if (!F.length) return;
        for (let i = 0; i < n; i++) leap(c, F[i % F.length], 0.1 + i * (L > 2 ? 0.15 : 0.2), 50, d * B.ab.prowl, {stun: 0.8}, 1, 1);
        if (L > 2)
          S.later.push({
            t: 0.4 + n * 0.15,
            go() {
              for (const e of [...S.foes])
                if (!gone(e, 'q')) {
                  e.dizzyCd = 0;
                  spin(e, 1.6);
                }
            }
          });
      },
      slam(c, L, d) {
        const F = lead(),
          dd = F[0] ? F[0].d + 40 : LEN - 6;
        for (let i = 0; i < L; i++)
          S.later.push({
            t: 0.1 + i * 0.55,
            go: () => run(c, Math.min(LEN - 4, dd), d * B.ab.breaker * 1.8, 'quake', 560, 36, {stun: L > 2 ? 1.6 : 0.7})
          });
      },
      bolt(c, L, d) {
        const F = lead(),
          T = L > 1 ? 11 : 6;
        for (let i = 0; i < (L > 2 ? 3 : 1); i++) {
          const e = F[Math.min(F.length - 1, i * 3)] || {x: 360, y: 200};
          S.shots.push({kind: 'cloud', c, x: e.x, y: e.y - 60, t: T, T, tick: 0.3 + i * 0.12, d: d * B.ab.cloud, f: look(c), i});
        }
      },
      burst(c, L, d) {
        ev('finale', {c});
        const n = 10 * L;
        some(c, n, 'any', 999).forEach((e, i) =>
          S.shots.push({
            kind: 'work',
            c,
            A: {r: 36},
            big: 1,
            e,
            pays: L > 2,
            x: e.x,
            y: 405,
            x0: 60 + ((i * 61) % 600),
            y0: 410,
            x1: e.x,
            y1: e.y,
            u: -i * 0.13,
            T: 0.6,
            d: d * B.ab.finale,
            f: look(c)
          })
        );
      }
    };
    const minis = (c, x, y, d, n = 3) => {
      if (!c.f?.mini) return;
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.28;
        S.shots.push({
          kind: 'lob',
          mini: 1,
          c,
          A: {r: 17},
          x,
          y,
          x0: x,
          y0: y,
          x1: x + Math.cos(a) * 34,
          y1: y + Math.sin(a) * 24,
          u: 0,
          T: 0.32,
          d: d * B.ab.mini,
          f: 1
        });
      }
    };
    function land(q) {
      const A = q.A;
      if (q.thorn) {
        S.pools.push({thorn: 1, x: q.x1, y: q.y1, r: A.r, t: A.life, T: A.life, hits: A.hits, d: q.d, f: q.f, c: q.c, A, hit: new Map()});
        ev('plant', {x: q.x1, y: q.y1, r: A.r, c: q.c, f: q.f});
        return;
      }
      ev(A.pool ? 'flame' : 'burst', {x: q.x1, y: q.y1, r: A.r, f: q.f, c: q.c});
      for (const e of near(q.x1, q.y1, A.r + 6, '', q.mini ? 2 : A.max)) hurt(e, q.d, q.c, A.fx, q.mini);
      if (!q.mini) minis(q.c, q.x1, q.y1, q.d, A.n > 2 ? 2 : 3);
      if (A.pool) puddle(q.x1, q.y1, A.r, A.pool, q);
    }
    const puddle = (x, y, r, t, q) => S.pools.push({x, y, r, t, T: t, d: q.d, f: q.f, c: q.c, tick: 0});
    // the tree. why: '' yes, 'max' all done, 'shut' another branch is taken, 'taken' another one of this kind owns this step 5, 'train' needs more training
    S.why = (c, p) => {
      const n = c.t[p];
      if (n >= 5) return 'max';
      const o = c.t.filter((_, i) => i !== p).sort((a, b) => b - a);
      if ((o[1] > 0 && !n) || (n >= 2 && o[0] > 2 && !pk.has('headliner'))) return 'shut';
      if (n === 4 && S.crew.some(q => q !== c && q.id === c.id && q.t[p] > 4)) return 'taken';
      return (c.train || 0) < B.treeOpen[n] ? 'train' : '';
    };
    // price of the next step in a branch, 0 if it cannot be bought
    S.stepCost = (c, p) => {
      if (c.gone || S.why(c, p)) return 0;
      const n = c.t[p];
      return five(B.stepCost(c.id, c.kind, p, n) * off);
    };
    const grown = (c, k) => {
      const had = c.f.move;
      S.hype -= k;
      c.paid += k;
      tune(c);
      gather();
      if (c.f.move && !had) c.big = Math.min(c.big, 1.2);
      if (pk.has('quick')) {
        c.wait = Math.min(c.wait, 0.1);
        c.rush = B.pk.quick[1];
        ev('rush', {c});
      }
    };
    S.buy = (c, p) => {
      const k = S.stepCost(c, p);
      if (!k || S.hype < k || S.over) return false;
      c.t[p]++;
      if (c.t[p] > c.t[c.top | 0]) c.top = p; // the main branch, for the clothes and the colors
      grown(c, k);
      ev('level', {c, path: p, step: c.t[p]});
      return true;
    };
    // the final form. '' yes, 'none' the player does not own one, 'done' has it already, 'step' needs a step 3 first, 'taken' another one has it
    S.whyFinal = c => {
      const path = who(c.id)?.path;
      return !path || !B.finals[c.kind][path]
        ? 'none'
        : c.form > 3
          ? 'done'
          : S.crew.some(q => q !== c && q.id === c.id && q.form > 3)
            ? 'taken'
            : Math.max(...c.t) < B.finalStep
              ? 'step'
              : '';
    };
    S.finalCost = c => (c.gone || S.whyFinal(c) ? 0 : five(B.base(c.id) * B.finalCost * off));
    S.goFinal = c => {
      const k = S.finalCost(c);
      if (!k || S.hype < k || S.over) return false;
      c.form = 4;
      c.path = who(c.id).path;
      grown(c, k);
      ev('final', {c});
      return true;
    };
    // the thing on the map a player can tap
    S.prop = B.prop.first;
    S.propCd = B.prop.cd * M.encore;
    S.tapProp = () => {
      if (S.prop > 0 || S.over || S.phase !== 'wave') return false;
      S.prop = S.propCd;
      const k = MAP.prop,
        d = team() * B.prop.power,
        all = S.foes.filter(e => !gone(e, 'a'));
      ev('prop', {id: k, x: MAP.at[0], y: MAP.at[1]});
      const src = {kind: 'prop', id: 0, f: {}, form: 1, x: MAP.at[0], y: MAP.at[1], A: {}};
      if (k === 'sign')
        all.forEach((e, i) =>
          S.later.push({
            t: i * 0.03,
            go() {
              ev('zap', {x: e.x, y: e.y - 90, x1: e.x, y1: e.y, c: src});
              hurt(e, d, src, {shock: 6, stun: 0.6}, 1);
            }
          })
        );
      else if (k === 'cases')
        for (let i = 0; i < 4; i++)
          S.later.push({
            t: i * 0.4,
            go: () =>
              S.shots.push({
                kind: 'run',
                lane: 0,
                c: src,
                A: {v: 230, w: 30, fx: {push: 26}, pool: 0},
                dd: LEN - 4,
                k: -1,
                go: LEN,
                x: 0,
                y: 0,
                hit: new Map(),
                d: d * 0.7,
                f: 1,
                pt: 0,
                look: 'case',
                x1: 1
              })
          });
      else if (k === 'mirror')
        for (const e of all) {
          e.dizzyCd = 0;
          spin(e, 3);
          hurt(e, d * 0.6, src, null, 1);
        }
      else if (k === 'burger') {
        let b = null,
          m = -1;
        for (const e of all) {
          const n = near(e.x, e.y, 70).length + e.d / LEN;
          if (n > m) {
            m = n;
            b = e;
          }
        }
        const [x, y] = b ? [b.x, b.y] : at(LEN / 2);
        S.later.push({
          t: 0.7,
          go() {
            ev('burger', {x, y, c: src});
            for (const e of near(x, y, 92, 'a')) hurt(e, d * 2.2, src, {stun: 1.4}, 1);
            S.pools.push({x, y, r: 48, t: 6, T: 6, d: d * 0.12, f: 2, c: src, tick: 0});
          }
        });
      } else if (k === 'pillow')
        for (const e of all) {
          if (soft(e)) {
            e.nap = 3 / (1 + e.tire) / (1 + 2 * mad(e));
            if (e.under > 0) e.under = 0;
          } else e.chill = Math.max(e.chill, 5);
          hurt(e, d * 0.5, src, null, 1);
        }
      else
        for (let i = 1; i < 20; i++)
          S.later.push({
            t: i * 0.05,
            go() {
              const [x, y] = at(LEN * (1 - i / 20), i);
              ev('flash', {x, y, r: 40, c: src});
              for (const e of near(x, y, 46, 'a')) hurt(e, d * 0.9, src, {burn: 4}, 1);
            }
          });
      return true;
    };
    S.wake = c => {
      if (c.mute > 0) {
        c.mute = 0;
        ev('wake', {c});
        return true;
      }
    };
    S.cast = id => {
      const m = S.moves[id];
      if (!m || m.cd > 0 || S.over || S.phase !== 'wave') return false;
      const Q = B.moves[id],
        l = m.lvl;
      m.cd = Q.cd * M.encore;
      if (id === 'wave') {
        for (const e of S.foes) if (e.hide) e.seen = 9;
        S.slow = Q.t[l] * M.last;
        S.slowBy = Q.slow[l];
        const d = team() * Q.power;
        for (const e of [...S.foes]) hurt(e, d);
      } else if (id === 'encore') {
        S.encore = Q.t[l] * M.last;
        for (const c of S.crew) S.wake(c);
      } else {
        const d = team() * Q.power[l];
        for (const e of [...S.foes]) hurt(e, d * (e.boss ? 0.8 : 1));
      }
      const b = S.boss;
      if (b && b.shield > 0) crack(b);
      ev('cast', {id, lvl: l});
      return true;
    };
    const crack = b => {
      b.shield = 0;
      b.weak = 4;
      b.stun = 2.4;
      ev('break', {x: b.x, y: b.y, e: b});
      if (pk.has('ovation')) {
        for (const c of S.crew) S.wake(c);
        S.encore = Math.max(S.encore, B.pk.ovation);
      }
    };
    function superMove(c) {
      const p = c.path,
        d = own(c) * B.super[p];
      ev('super', {c, path: p});
      if (p === 'robot') S.shots.push({kind: 'sweep', c, dd: LEN, x: MAP.goal[0], y: MAP.goal[1], hit: new Set(), d, t: 1.3});
      else
        S.later.push({
          t: 0.45,
          go() {
            for (const e of [...S.foes]) if (!gone(e, 'a')) hurt(e, d, c, p === 'demon' ? {burn: 5} : {stun: 0.9}, 1);
            if (p === 'god' && S.voices < S.full && S.t > S.gift) {
              S.voices++;
              S.gift = S.t + 50;
              ev('gift', {c});
            }
          }
        });
    }
    S.step = dt => {
      if (S.over) return;
      if (S.due) nextWave();
      S.t += dt;
      // while nothing walks, every clock waits too
      const on = S.phase === 'wave';
      if (on) {
        if (S.prop > 0) S.prop -= dt;
        if (S.gcd > 0) S.gcd -= dt;
        for (const m in S.moves) S.moves[m].cd = Math.max(0, S.moves[m].cd - dt);
      }
      if (S.slow > 0) S.slow -= dt;
      if (S.encore > 0) S.encore -= dt;
      if (S.seal > 0) {
        S.seal -= dt;
        if (S.next) S.next += dt;
        for (const q of S.queue) q.t += dt;
        S.touch = (S.touch || 0) - dt;
        if (S.touch <= 0) {
          S.touch = 0.4;
          const d = team() * B.crowd.touch;
          for (const e of [...S.foes]) if (!e.ally && !e.dead && e.d > LEN - 70) hurt(e, d, 0, null, 1);
        }
        if (S.seal <= 0) ev('unseal', {});
      }
      clocks();
      for (const {k, w, ...more} of S.born.splice(0)) spawn(k, w, {...more, born: S.t - 9, pop: 0.18});
      for (let i = S.queue.length; i--;)
        if (S.t >= S.queue[i].t) {
          spawn(S.queue[i].k, S.queue[i].w);
          S.queue.splice(i, 1);
        }
      if (S.later.length) {
        const L = S.later;
        S.later = [];
        for (const q of L) (q.t -= dt) <= 0 ? q.go() : S.later.push(q);
      }
      if (S.mob) storm(dt);
      const sl = S.slow > 0 ? 1 - S.slowBy : 1;
      dress();
      // the first one stands first. They hardly ever change places, so this is quick
      for (let i = 1; i < S.foes.length; i++)
        for (let j = i; j && S.foes[j].d > S.foes[j - 1].d; j--) [S.foes[j], S.foes[j - 1]] = [S.foes[j - 1], S.foes[j]];
      let ahead = null;
      for (const r of S.ropes) r.n = 0;
      let wait = 0;
      for (const e of S.foes) {
        if (e.dead) continue;
        e.flash = Math.max(0, e.flash - dt);
        if (e.weak > 0) e.weak -= dt;
        if (e.tire > 0) e.tire -= dt * 0.12;
        if (e.cold > 0) e.cold -= dt * 0.05;
        if (e.shove > 0) e.shove -= dt * 0.06;
        if (e.hush > 0) e.hush -= dt;
        if (e.markT > 0 && (e.markT -= dt) <= 0) e.mark = 0;
        if (e.dizzyCd > 0) e.dizzyCd -= dt;
        if (e.haste > 0) e.haste -= dt;
        if (e.seen > 0) e.seen -= dt;
        if (e.up > 0) e.up -= dt;
        if (e.block > 0) e.block -= dt;
        if (e.shock > 0) e.shock -= dt;
        if (e.chill > 0) e.chill -= dt;
        if (e.curse > 0) e.curse -= dt;
        if (e.iceCd > 0) e.iceCd -= dt;
        // a bribed demon walks back up the road and bumps into the others
        if (e.ally) {
          e.allyT -= dt;
          e.d = Math.max(20, e.d - e.v * 1.25 * dt);
          [e.x, e.y] = at(e.d, e.lane);
          if ((e.bump -= dt) <= 0) {
            const q = S.foes.find(q => q !== e && !gone(q, 'g') && !q.boss && (q.lane || 0) === (e.lane || 0) && Math.abs(q.d - e.d) < 20);
            if (q) {
              e.bump = 0.45;
              e.bumps--;
              hurt(q, e.max * (B.kinds[q.kind].big ? 0.12 : 0.24), e.ally, {push: 10}, 1);
              ev('bump', {x: q.x, y: q.y});
            }
          }
          if (e.allyT <= 0 || e.bumps <= 0) {
            const c = e.ally;
            e.ally = 0;
            e.guard = 0;
            if (c.f.bribeBoom) {
              ev('boom', {x: e.x, y: e.y, r: 46, c, f: look(c)});
              for (const q of near(e.x, e.y, 50)) if (q !== e) hurt(q, e.max * 0.6, c, null, 1);
            }
            hurt(e, e.hp * 99, 0, null, 1);
          }
          continue;
        }
        const K = B.kinds[e.kind];
        if (K.mend && e.hp < e.max && !(e.burn > 0) && !(e.hush > 0)) {
          e.hp = Math.min(e.max, e.hp + e.max * K.mend * dt);
          if (rnd() < dt * 2) ev('mend', {e});
        }
        if (K.haste && !(e.hush > 0) && !(e.ice > 0) && !(e.stun > 0) && !(e.dance > 0) && (e.heal -= dt) <= 0) {
          e.heal = 3.4;
          e.cast = 0.7;
          let n = 0;
          for (const q of S.foes)
            if (q !== e && soft(q) && dist(e.x, e.y, q.x, q.y) < 84) {
              q.haste = 2.8;
              n++;
            }
          if (n) ev('hype', {e});
        }
        if (K.dig && !(e.hush > 0) && !(e.ice > 0) && !(e.stun > 0) && !(e.dance > 0) && !e.fly2) {
          e.dig -= dt;
          if (e.under > 0) {
            e.under -= dt;
            if (e.under <= 0) {
              e.dig = 3.2;
              ev('dug', {e});
            }
          } else if (e.dig <= 0 && e.d < LEN - 150) {
            e.under = 2.6;
            ev('burrow', {e});
          }
        }
        if (e.burn > 0) {
          e.burn -= dt;
          if ((e.tick -= dt) <= 0) {
            e.tick = 0.5;
            if (e.burnBy?.f?.spread && rnd() < 0.4)
              for (const q of near(e.x, e.y, 34))
                if (!(q.burn > 0)) {
                  afflict(q, {burn: 2}, (e.burnP / B.statusDps) * 0.8, e.burnBy);
                  break;
                }
            hurt(e, e.burnP * 0.5, K.armor && !e.burnBy?.f?.pierce ? e.burnBy : e.burnBy, null, 1);
            if (e.dead) continue;
          }
        }
        if (e.boss) {
          if (e.shield > 0) {
            e.shield -= dt;
            if (e.shield <= 0) ev('unshield', {e});
          } else if (!(e.hush > 0) && (e.timer -= dt) <= 0) {
            e.timer = 7.2;
            const guards = S.crew.filter(g => g.f.guard),
              up = S.crew.filter(c => !(c.mute > 0) && !guards.some(g => dist(g.x, g.y, c.x, c.y) <= 130)),
              acts = ['shield', up.length ? 'mute' : 'shield'];
            if (e.w >= 20) acts.push('call');
            if (e.w >= 30) acts.push('step');
            const act = acts[e.turn++ % acts.length];
            if (act === 'call') {
              ev('call', {e});
              for (let i = 0; i < 3; i++) S.born.push({k: ['red', 'imp', 'gold'][i], w: e.w, d: Math.min(LEN - 60, e.d + 40 + i * 26)});
            } else if (act === 'step') {
              ev('step', {e, x: e.x, y: e.y});
              e.d = Math.max(e.d, Math.min(LEN - 170, e.d + 110)); // never back when he is close to the stage
              [e.x, e.y] = at(e.d, e.lane);
            } else if (act === 'mute') {
              const c = up[Math.floor(rnd() * up.length)];
              c.mute = 4.5;
              ev('mute', {c, e});
            } else {
              e.shield = 5;
              ev('shield', {e});
            }
            e.cast = 0.9;
          }
          if (e.cast > 0) e.cast -= dt;
          // the fans who jumped on him push him back up the road at the end
          if (e.pile > 0) {
            const k = 0.3,
              was = Math.min(k, e.pile);
            e.pile = Math.max(0, e.pile - dt);
            e.d = Math.max(Math.min(6, e.d), e.d - ((was - Math.min(k, e.pile)) / k) * 60);
            [e.x, e.y] = at(e.d, e.lane);
          }
        }
        if (e.kind === 'lantern' && !(e.hush > 0) && (e.heal -= dt) <= 0) {
          e.heal = 2.6;
          let n = 0;
          for (const q of S.foes)
            if (!q.dead && q !== e && !q.boss && !q.ally && q.hp < q.max && !(q.burn > 0 && has('dry')) && dist(e.x, e.y, q.x, q.y) < 62) {
              q.hp = Math.min(q.max, q.hp + e.max * 0.15);
              n++;
            }
          if (n) {
            e.cast = 0.5;
            ev('heal', {e});
          }
        }
        if (!e.boss && e.cast > 0) e.cast -= dt;
        if (e.fly2) {
          const f = e.fly2;
          f.t += dt / (f.slow ? 0.5 : 0.4);
          const u = Math.min(1, f.t);
          e.d = f.from + (f.to - f.from) * u;
          [e.x, e.y] = pos(e);
          if (u >= 1) {
            e.fly2 = null;
            e.stun = Math.max(e.stun, 0.25);
            settle(e);
            if (f.c?.f.crash && !f.slow) {
              ev('boom', {x: e.x, y: e.y, r: 44, c: f.c, f: 1});
              ev('slam', {c: f.c, x: e.x, y: e.y, r: 44, f: 1});
              for (const q of near(e.x, e.y, 46)) hurt(q, own(f.c) * 1.8, f.c, null, 1);
            }
          }
          continue;
        }
        if (e.ice > 0) {
          e.ice -= dt;
          if (e.ice <= 0) ev('thaw', {e});
          [e.x, e.y] = pos(e);
          continue;
        }
        if (e.stun > 0) {
          e.stun -= dt;
          continue;
        }
        if (e.dance > 0) {
          e.dance -= dt;
          continue;
        }
        if (e.nap > 0) {
          e.nap -= dt;
          continue;
        }
        const back = e.dizzy > 0 ? -0.75 : e.loot ? -1.15 : 1;
        if (e.dizzy > 0) e.dizzy -= dt;
        const was = e.d;
        const free =
          e.v *
          (e.haste > 0 ? 1.5 : 1) *
          (e.under > 0 ? 1.5 : 1) *
          (1 + mad(e)) *
          (e.boss ? 0.5 + sl * 0.5 : sl) *
          (e.chill > 0 ? (e.boss ? 0.8 : 0.6) : 1) *
          (e.shield > 0 ? 0.55 : 1);
        // the line: whoever gets too close to the one ahead walks no faster than that one, or slower until there is room again.
        // Much faster kinds walk past, somebody who is frozen or stunned is walked around, and nobody ever stops. So nothing can block the road
        let sp = free;
        if (back > 0 && !e.fly && !(e.under > 0)) {
          const m = ahead ? ahead.d - e.d : 99;
          const room = ahead ? (wideOf(e) + wideOf(ahead)) / 2 : 0;
          if (m < room && e.v * (e.haste > 0 ? 1.5 : 1) < ahead.v * 1.2)
            sp = Math.max(free * B.line.least, Math.min(free, ahead.sp * (m < room - 6 ? B.line.slow : 1)));
          e.sp = sp;
        }
        e.d += back * sp * dt;
        if (back < 0) e.d = Math.max(e.loot ? 0 : -60, e.d);
        e.held = 0;
        if (!e.fly && !(e.under > 0) && !K.big && back > 0)
          for (const r of S.ropes)
            if (r.lane === (e.lane || 0) && was <= r.d - 6 && e.d > r.d - 7 - r.n * 20 && (!e.boss || r.c.f.ropeBoss)) {
              e.d = Math.max(was, r.d - 7 - r.n * 20);
              r.n++;
              e.held = 1;
            }
        if (back > 0 && !e.fly && !(e.under > 0) && !e.held) ahead = e;
        if (S.seal > 0 && !e.loot && e.d > LEN - 58) e.d = LEN - 58 - Math.min(9, wait++) * 22;
        if (e.loot && e.d <= 6) {
          e.dead = true;
          ev('escape', {e});
          continue;
        }
        const [x, y] = pos(e),
          ox = e.x;
        e.x = x + e.off * 0.5;
        e.y = y + e.off * 0.5;
        if (Math.abs(e.x - ox) > 0.05 && Math.abs(e.x - ox) < 6) e.face = e.x > ox ? 1 : -1;
        if (e.d >= LEN - 3 && K.thief) {
          const n = Math.round(Math.min(S.hype * B.steal[0], B.steal[1]));
          e.loot = Math.max(1, n);
          S.hype -= n;
          e.d = LEN - 6;
          ev('robbed', {e, n});
          continue;
        }
        if (e.d >= LEN - 3) {
          e.dead = true;
          const n = Math.min(S.voices, e.boss ? B.bossSouls(e.w) : K.souls);
          S.voices -= n;
          hushed(n);
          if (e.boss) S.boss = null;
          ev('steal', {x: e.x, y: e.y, n, e});
          // Last Encore comes first, so the last Gwi-Ma comes back after it too and has to be beaten
          const saved = S.voices <= 0 && pk.has('lastencore') && !S.saved;
          if (saved) {
            S.saved = 1;
            S.voices = B.pk.back;
          }
          if (e.boss && e.w >= B.bossStays && S.voices > 0) {
            e.dead = false;
            S.boss = e;
            Object.assign(e, {d: 0, since: S.t, shield: 0, born: S.t});
            [e.x, e.y] = pos(e);
            ev('again', {e});
          }
          if (saved) {
            ev('saved', {});
            for (const q of S.foes)
              if (!q.dead) {
                q.d = Math.max(q.boss ? 0 : -200, q.d - LEN * (q.boss ? 0.25 : 0.42));
                [q.x, q.y] = pos(q);
              }
            break;
          }
          if (S.voices <= 0) {
            S.over = true;
            ev('over', {});
            return;
          }
        }
      }
      if (S.foes.some(e => e.dead)) S.foes = S.foes.filter(e => !e.dead);
      for (const c of S.crew) {
        if (c.act > 0) c.act -= dt;
        if (c.rush > 0) c.rush -= dt;
        clock(c, dt);
        if (c.big > 0 && on) c.big -= dt;
        if (c.star > 0) c.star -= dt;
        if (c.mute > 0) {
          c.mute -= dt;
          if (c.mute <= 0) ev('wake', {c});
          continue;
        }
        c.wait -=
          dt *
          (S.encore > 0 ? 2 : S.seal > 0 ? B.crowd.fast : 1) *
          (1 + cheer(c)) *
          M.tempo *
          (pk.has('duet') && c.duo ? B.pk.duet : 1) *
          (c.rush > 0 ? B.pk.quick[0] : 1);
        if (c.wait <= 0) {
          const e = target(c, c.A.range);
          if (e) {
            c.wait = c.A.cd;
            fire(c, e);
          } else if (c.A.do === 'thorn' && S.pools.filter(p => p.thorn && p.c === c).length < 5 + 3 * c.A.n) {
            for (let i = 0; i < 14; i++) {
              const dd = 30 + rnd() * (LEN - 90),
                [x, y] = at(dd);
              if (dist(c.x, c.y, x, y) > c.A.range || S.pools.some(p => p.thorn && dist(p.x, p.y, x, y) < 20)) continue;
              c.wait = c.A.cd;
              c.act = 0.5;
              c.face = x >= c.x ? 1 : -1;
              S.shots.push({
                kind: 'lob',
                c,
                A: c.A,
                x: c.x,
                y: c.y,
                x0: c.x,
                y0: c.y,
                x1: x,
                y1: y,
                u: 0,
                T: 0.45,
                d: dmgOf(c),
                f: look(c),
                thorn: 1
              });
              break;
            }
          }
        }
      }
      const now = S.shots,
        keep = [];
      S.shots = [];
      for (const q of now) {
        let live = true;
        const A = q.A;
        if (q.kind === 'blade' || q.kind === 'stick') {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.go -= 250 * dt;
          for (const e of S.foes)
            if (!gone(e) && !q.hit.has(e) && dist(q.x, q.y, e.x, e.y) < q.w) {
              q.hit.add(e);
              hurt(e, q.d, q.c, q.fx);
              if (--q.left <= 0) break;
            }
          live = q.go > 0 && q.left > 0;
          if (!live && q.kind === 'blade') ev('fade', {x: q.x, y: q.y, f: q.f, c: q.c});
        } else if (q.kind === 'ring') {
          if (q.c.f.hang && q.u >= 0.5 && (q.hang ??= 0.5) > 0) {
            q.hang -= dt;
            if ((q.ht = (q.ht || 0) - dt) <= 0) {
              q.ht = 0.17;
              for (const e of S.foes) if (!gone(e) && dist(q.x, q.y, e.x, e.y) < q.w * 1.25) hurt(e, q.d * 0.33, q.c, null, 1);
            }
          } else q.u += dt / q.T;
          const r = Math.sin(Math.min(1, q.u) * Math.PI) * q.reach,
            h = q.u < 0.5 ? 0 : 1;
          q.x = q.c.x + Math.cos(q.a) * r;
          q.y = q.c.y + Math.sin(q.a) * r * 0.85;
          for (const e of S.foes)
            if (!gone(e) && q.hit[h].size < q.max && !q.hit[h].has(e) && dist(q.x, q.y, e.x, e.y) < q.w) {
              q.hit[h].add(e);
              hurt(e, q.d, q.c, q.fx);
            }
          live = q.u < 1;
        } else if (q.kind === 'lob') {
          q.u += dt / q.T;
          const u = Math.max(0, Math.min(1, q.u));
          q.x = q.x0 + (q.x1 - q.x0) * u;
          q.y = q.y0 + (q.y1 - q.y0) * u;
          if (q.u >= 1) {
            land(q);
            live = false;
          }
        } else if (q.kind === 'missile') {
          if (q.late > 0) q.late -= dt;
          else {
            q.t -= dt;
            if (gone(q.to)) {
              let m = 170,
                b = null;
              for (const e of S.foes)
                if (!gone(e)) {
                  const z = dist(q.x, q.y, e.x, e.y);
                  if (z < m) {
                    m = z;
                    b = e;
                  }
                }
              if (b) q.to = b;
              else q.t -= dt * 6;
            }
            const g = Math.atan2(q.to.y - q.y, q.to.x - q.x);
            let k = g - q.a;
            while (k > Math.PI) k -= 2 * Math.PI;
            while (k < -Math.PI) k += 2 * Math.PI;
            q.a += Math.max(-9 * dt, Math.min(9 * dt, k)) * (q.t < 1.9 ? 2 : 1);
            q.x += Math.cos(q.a) * q.v * dt;
            q.y += Math.sin(q.a) * q.v * dt;
            if (!q.to.dead && dist(q.x, q.y, q.to.x, q.to.y) < 13) {
              if (A.r) for (const e of near(q.x, q.y, A.r, '', A.max)) hurt(e, q.d, q.c, A.fx);
              else hurt(q.to, q.d, q.c, A.fx);
              ev('boom', {x: q.x, y: q.y, r: A.r || 10, c: q.c, f: q.f});
              minis(q.c, q.x, q.y, q.d, 1);
              live = false;
            } else live = q.t > 0;
          }
        } else if (q.kind === 'sky') {
          q.t -= dt;
          if (!q.e.dead && q.t > 0.12) {
            q.x = q.e.x;
            q.y = q.e.y;
          }
          if (q.t <= 0) {
            ev('strike', {x: q.x, y: q.y, r: A.r, c: q.c, f: q.f, i: q.i});
            for (const e of near(q.x, q.y, A.r, '', A.max)) hurt(e, q.d, q.c, A.fx, q.twice);
            minis(q.c, q.x, q.y, q.d, 2);
            if (q.c.f.hang && !q.twice) keep.push({...q, t: 0.34, T: 0.34, twice: 1, d: q.d * 0.5});
            live = false;
          }
        } else if (q.kind === 'run') {
          const go = A.v * dt;
          q.dd += q.k * go;
          q.go -= go;
          [q.x, q.y] = at(q.dd, q.lane);
          for (const e of S.foes)
            if (!gone(e, q.look === 'quake' ? 'q' : 'g') && dist(q.x, q.y, e.x, e.y) < A.w) {
              const t = q.hit.get(e);
              if ((t === undefined && q.hit.size < (A.max || 99)) || (A.tick && S.t - t > A.tick)) {
                q.hit.set(e, S.t);
                hurt(e, q.d, q.c, A.fx, q.x1);
              }
            }
          if (A.pool && (q.pt += go) > 44) {
            q.pt = 0;
            puddle(q.x, q.y, 24, A.pool, {...q, d: q.d * 0.35});
          }
          live = q.go > 0 && q.dd > 0 && q.dd < LEN;
        } else if (q.kind === 'beam') {
          q.t -= dt;
          if (q.to.dead) q.to = target(q.c, q.c.A.range * 1.2) || q.to;
          const g = Math.atan2(q.to.y - q.y, q.to.x - q.x);
          let k = g - q.a;
          while (k > Math.PI) k -= 2 * Math.PI;
          while (k < -Math.PI) k += 2 * Math.PI;
          q.a += Math.max(-5 * dt, Math.min(5 * dt, k));
          if ((q.tick -= dt) <= 0) {
            q.tick = 0.15;
            const cx = Math.cos(q.a),
              sy = Math.sin(q.a);
            for (const e of S.foes) {
              if (gone(e)) continue;
              const dx = e.x - q.x,
                dy = e.y - q.y,
                l = dx * cx + dy * sy;
              if (l > 0 && l < A.len && Math.abs(-dx * sy + dy * cx) < A.w * 0.7) hurt(e, q.d * 0.34, q.c, A.fx);
            }
          }
          live = q.t > 0 && !(q.c.mute > 0);
        } else if (q.kind === 'hole') {
          q.t -= dt;
          for (const e of S.foes)
            if (soft(e) && !gone(e, 'g') && (e.lane || 0) === (q.lane || 0) && dist(q.x, q.y, e.x, e.y) < A.r) {
              e.d += Math.max(-1, Math.min(1, (q.dd - e.d) / 14)) * 80 * dt * (B.kinds[e.kind].tough ? 0.5 : 1);
            }
          if ((q.tick -= dt) <= 0) {
            q.tick = 0.3;
            for (const e of near(q.x, q.y, A.r)) hurt(e, q.d * 0.5, q.c, A.fx);
          }
          if (q.t <= 0) {
            ev('pop', {x: q.x, y: q.y, r: A.r, c: q.c});
            for (const e of near(q.x, q.y, A.r)) hurt(e, q.d * 1.5, q.c);
            live = false;
          }
        } else if (q.kind === 'work') {
          q.u += dt / q.T;
          const u = Math.max(0, Math.min(1, q.u));
          if (q.e && !q.e.dead) {
            q.x1 = q.e.x;
            q.y1 = q.e.y;
          }
          q.x = q.x0 + (q.x1 - q.x0) * u;
          q.y = q.y0 + (q.y1 - q.y0) * u;
          if (q.u >= 1) {
            ev('work', {x: q.x1, y: q.y1, r: A.r, c: q.c, big: q.big});
            for (const e of near(q.x1, q.y1, A.r)) hurt(e, q.d, q.c, null, 1);
            if (q.pays) earn(B.ab.finalePay * B.payAt(S.wave));
            live = false;
          }
        } else if (q.kind === 'dog') {
          const v = 270 * dt;
          if (!q.go) {
            if (gone(q.e) || q.e.fly2) q.go = 2;
            else {
              const z = Math.hypot(q.e.x - q.x, q.e.y - q.y);
              if (z < v + 8) {
                q.go = 1;
                q.from = q.e.d;
                q.t = 0;
                ev('bite', {x: q.e.x, y: q.e.y, c: q.c});
                hurt(q.e, q.d, q.c, null, 1);
              } else {
                q.x += ((q.e.x - q.x) / z) * v;
                q.y += ((q.e.y - q.y) / z) * v;
                q.face = q.e.x > q.x ? 1 : -1;
              }
            }
          } else if (q.go === 1) {
            q.t += dt / 0.9;
            const e = q.e;
            if (gone(e) || q.t >= 1) {
              q.go = 2;
              settle(e);
            } else {
              const ox = e.x;
              e.d = Math.max(-20, q.from - 105 * (B.kinds[e.kind].tough ? 0.5 : 1) * q.t);
              e.stun = Math.max(e.stun, 0.12);
              [e.x, e.y] = pos(e);
              q.x = e.x + (e.x > ox ? 14 : -14);
              q.y = e.y + 2;
              q.face = e.x > ox ? 1 : -1;
            }
          } else {
            const z = Math.hypot(q.c.x - q.x, q.c.y - q.y);
            q.face = q.c.x > q.x ? 1 : -1;
            if (z < v + 4) live = false;
            else {
              q.x += ((q.c.x - q.x) / z) * v;
              q.y += ((q.c.y - q.y) / z) * v;
            }
          }
        } else if (q.kind === 'storm') {
          q.t -= dt;
          if (gone(q.to)) {
            let m = 190,
              b = null;
            for (const e of S.foes)
              if (!gone(e)) {
                const z = dist(q.x, q.y, e.x, e.y);
                if (z < m) {
                  m = z;
                  b = e;
                }
              }
            if (b) q.to = b;
          } else {
            const k = Math.min(1, dt * 3);
            q.x += (q.to.x - q.x) * k;
            q.y += (q.to.y - q.y) * k;
          }
          if ((q.tick -= dt) <= 0) {
            q.tick = 0.2;
            for (const e of near(q.x, q.y, q.r)) hurt(e, q.d, q.c, null, 1);
          }
          live = q.t > 0;
        } else if (q.kind === 'cloud') {
          q.t -= dt;
          let b = null,
            m = -1e9;
          for (const e of S.foes)
            if (!gone(e) && e.d - (q.i || 0) * 90 * (e.id % 3 === q.i ? 0 : 1) > m) {
              m = e.d - (q.i || 0) * 90 * (e.id % 3 === q.i ? 0 : 1);
              b = e;
            }
          if (b) {
            const z = Math.hypot(b.x - q.x, b.y - q.y),
              v = Math.min(z, 95 * dt);
            if (z > 1) {
              q.x += ((b.x - q.x) / z) * v;
              q.y += ((b.y - q.y) / z) * v;
            }
          }
          if ((q.tick -= dt) <= 0) {
            q.tick = 0.42;
            const L = near(q.x, q.y, 74);
            if (L.length) {
              const e = L[Math.floor(rnd() * L.length)];
              ev('zap', {x: q.x, y: q.y, x1: e.x, y1: e.y, c: q.c});
              for (const o of near(e.x, e.y, 24)) hurt(o, q.d, q.c, {shock: 2}, 1);
            }
          }
          live = q.t > 0;
        } else if (q.kind === 'sweep') {
          q.dd -= (LEN / q.t) * dt;
          [q.x, q.y] = at(q.dd);
          for (const e of S.foes)
            if (!gone(e) && !q.hit.has(e) && e.d > q.dd - 30) {
              q.hit.add(e);
              hurt(e, q.d, q.c, {ice: 1.3});
            }
          live = q.dd > 6;
        }
        if (live) keep.push(q);
      }
      S.shots = keep.concat(S.shots);
      for (const p of S.pools) {
        p.t -= dt;
        if (p.thorn) {
          for (const e of near(p.x, p.y, p.r, 'g')) {
            const t = p.hit.get(e);
            if (t === undefined || S.t - t > 0.55) {
              p.hit.set(e, S.t);
              hurt(e, p.d, p.c, {chill: 0.8, ...p.A.fx});
              if (--p.hits <= 0) {
                p.t = 0;
                break;
              }
            }
          }
        } else if ((p.tick -= dt) <= 0) {
          p.tick = 0.5;
          for (const e of near(p.x, p.y, p.r + 5, 'g', p.c.A.max)) hurt(e, p.d * 0.52, p.c, {burn: 0.6, chill: p.c.f.sticky ? 1 : 0});
        }
      }
      S.pools = S.pools.filter(p => p.t > 0);
      for (const r of S.ropes) {
        r.t -= dt;
        if ((r.tick -= dt) <= 0) {
          r.tick = 0.5;
          if (r.c.f.ropeHurt)
            for (const e of S.foes) if (e.held && !gone(e, 'g') && e.d < r.d && r.d - e.d < 120) hurt(e, own(r.c) * 1.1, r.c, null, 1);
        }
      }
      S.ropes = S.ropes.filter(r => r.t > 0);
      for (const v of S.vines) {
        v.t -= dt;
        if (v.t <= 0) for (const e of v.list) if (e.vine === v) e.vine = null;
      }
      S.vines = S.vines.filter(v => v.t > 0);
    };
    S.team = team;
    S.dmgOf = dmgOf;
    S.rangeOf = rangeOf;
    S.rnd = rnd;
    S.rng = () => s;
    S.boost = {...o.boost};
    // the whole show as plain data, see saveshow.js. S.onWave is called right before a wave starts: the moment to save
    S.pack = () => ({rules: RULES(), tier, ...root.SaveShow.pack(S)});
    if (o.from) {
      const rules = {
        tune,
        make: recruit,
        settle(n, top) {
          s = n >>> 0;
          uid = Math.max(uid, top);
          gather();
          plan();
        }
      };
      // the second chance always starts on an empty road
      !o.fresh && o.from.rules === RULES() && root.SaveShow.whole(o.from, B)
        ? root.SaveShow.unpack(S, o.from, rules)
        : root.SaveShow.rebuild(S, o.from, api, rules);
      if (o.fresh) {
        S.voices = Math.max(S.voices, o.fresh.souls);
        S.hype += o.fresh.hype;
      }
    }
    return S;
  }
  // a fingerprint of the rules and all their numbers. A saved show from other rules is rebuilt instead of continued to the letter
  let print = '';
  const RULES = () =>
      (print ||= root.SaveShow.hash(
        String(start) +
          attack +
          wave +
          canPlace +
          at +
          groups +
          late +
          JSON.stringify([B, WAVES, MAPS], (k, v) => (typeof v === 'function' ? String(v) : v))
      )),
    // a saved show again. more: {auto, fresh: {souls, hype}}. fresh is the second chance: the start of the wave after the last cleared one, at least so many souls, so much hype on top.
    // A saved text can be old or broken, so nothing in it is taken for granted
    resume = (d, more) =>
      start({
        map: d.S?.map,
        tier: d.tier,
        roster: (Array.isArray(d.roster) ? d.roster : []).filter(r => r && B.attacks[r.kind] && B.price[r.id]),
        moves: Object.fromEntries(Object.entries(d.moves || {}).map(([k, m]) => [k, Math.min(3, m?.lvl | 0)])),
        boost: d.boost || {},
        perks: Array.isArray(d.perks) ? d.perks : [],
        ...more,
        from: d
      });
  const api = {
    start,
    resume,
    RULES,
    B,
    // only for the old home screen
    get SPOTS() {
      return MAP.spots;
    },
    get LEN() {
      return LEN;
    },
    get MAP() {
      return MAP;
    },
    MAPS,
    setMap,
    canPlace,
    WAVES,
    wave,
    CREW,
    attack,
    at,
    scaleAt,
    dist,
    FLAT
  };
  if (typeof module !== 'undefined') module.exports = api;
  root.Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);
