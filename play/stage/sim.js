/* The rules of a run: demons, fighters, attacks, moves. No drawing here, so it can also be run thousands of times to balance it. */
(root => {
  // Six maps seen from above, on a 720 x 405 field. A road starts at the Rift and ends at the stage. Corners are rounded off below. Every map has one Rift and one road.
  // len: how long the road counts as, for timing. water: the river, wide: its width. spots: where fighters stand. prop: the thing a player can tap.
  // The painted pictures (art/map-1 to map-6) are made from these same numbers, so a new road needs a new picture.
  const MAPS = [
    {
      'len': 1300,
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
      'len': 1300,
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
      'len': 1300,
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
      'len': 1300,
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
      'len': 1300,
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
      'len': 1300,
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
    m.rift = m.rifts[0];
    m.goal = m.roads[0][m.roads[0].length - 1];
  }
  let MAP = MAPS[0],
    LEN = MAP.len;
  const setMap = i => {
      MAP = MAPS[Math.min(MAPS.length - 1, Math.max(0, i))];
      LEN = MAP.len;
      return MAP;
    },
    mapOf = w => Math.min(MAPS.length - 1, Math.max(0, Math.floor((w - 1) / 10)));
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
  const scaleAt = y => 0.52;
  const FLAT = 1.12,
    dist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * FLAT);
  const CREW = 6;

  // Every number that decides the balance is in this block.
  const B = {
    voices: 30,
    pack: {shade: 3, imp: 3, red: 3, gold: 3, kite: 3, ember: 2, frost: 2, sneak: 2, mole: 2, brolly: 2},
    packHp: 1.42,
    gapPack: 10.5,
    hype: 18,
    field: 1.15, // these maps are bigger, so everyone reaches a little further
    // the crowd: how much of a fan section one cleared wave lights up, what a stolen soul costs, and what the full Honmoon does
    crowd: {wave: 0.62, lost: 0.5, group: 0.3, big: 0.06, boss: 1, t: 8, power: 7, touch: 0.55, back: 170, fast: 1.4, souls: 6, lead: 0.85, run: 0.5},
    // the group attack: seconds to recharge, seconds before the first one, and how hard the last cut hits
    group: {cd: 34, first: 9, hx: 7.5, sj: 5, need: 3},
    hp: w => 14 * Math.pow(1.317, Math.min(w, 30) - 1) * Math.pow(1.255, Math.max(0, w - 30)) * (1 + w * 0.05),
    count: w => Math.min(19, 5 + Math.floor(w * 0.55)),
    gap: 11.5,
    bossHp: w => (w < 11 ? 9.5 : 15 - Math.min(4, w / 10)),
    pay: w => 1.7 * Math.pow(1.105, w - 1),
    cost: l => Math.round(9 * Math.pow(1.29, l - 1)),
    lvl: l => Math.pow(1.19, l - 1),
    maxLvl: 60,
    form: [0, 1, 1.9, 3.6, 6],
    train: t => Math.pow(1.075, t),
    trainCost: t => Math.round(14 * Math.pow(1.17, t)),
    echoes: w => Math.round(5 * Math.pow(w, 1.5)),
    idle: best => (best ? 8 + best * 7 : 0),
    idleCap: 8,
    // drops: what jumps out when it is beaten. noBurn / noIce: cannot be set on fire / frozen, and hates the other one.
    kinds: {
      shade: {hp: 0.8, v: 40, pay: 0.8},
      red: {hp: 0.75, v: 47, pay: 0.7, drops: ['shade']},
      gold: {hp: 0.9, v: 43, pay: 0.9, drops: ['red', 'red']},
      ember: {hp: 1.5, v: 44, pay: 1.3, noBurn: 1, drops: ['red']},
      frost: {hp: 1.7, v: 38, pay: 1.3, noIce: 1, drops: ['shade', 'shade']},
      imp: {hp: 0.5, v: 74, pay: 0.6},
      brute: {hp: 3.1, v: 26, pay: 2.4, size: 1.15, tough: 1, drops: ['imp', 'imp']},
      lantern: {hp: 1.5, v: 36, pay: 1.5, heal: 1, drops: ['shade']},
      kite: {hp: 0.75, v: 60, pay: 1, fly: 1},
      sneak: {hp: 0.9, v: 50, pay: 1.2, hide: 1},
      bell: {hp: 1.7, v: 29, pay: 2, armor: 0.05, tough: 1, size: 1.1},
      brolly: {hp: 0.9, v: 39, pay: 1.3, guard: 10},
      mole: {hp: 1.1, v: 41, pay: 1.3, dig: 1},
      hyper: {hp: 1.4, v: 41, pay: 1.6, haste: 1},
      scalper: {hp: 1.5, v: 74, pay: 2.6, thief: 1},
      doll: {hp: 1.5, v: 37, pay: 1.6, mend: 0.06},
      bus: {hp: 15, v: 17, pay: 13, size: 2, tough: 1, big: 1, drops: ['red', 'gold', 'imp', 'imp', 'brolly', 'gold', 'red', 'brute']},
      muyeol: {hp: 1, v: 21, pay: 26, size: 1.5, boss: 1, tough: 1}
    },
    // when each demon first shows up, and how common it is after that
    horde: [
      ['shade', 1, 6],
      ['imp', 2, 3],
      ['red', 3, 4],
      ['brute', 4, 1.3],
      ['kite', 5, 1.7],
      ['lantern', 6, 1],
      ['gold', 7, 3],
      ['brolly', 8, 1.4],
      ['scalper', 9, 0.6],
      ['sneak', 11, 1.5],
      ['mole', 12, 1.5],
      ['bell', 13, 1.3],
      ['hyper', 14, 0.8],
      ['ember', 16, 1.6],
      ['frost', 17, 1.6],
      ['doll', 18, 1.4]
    ],
    // attack by evolution 1, 2, 3. "do" is the kind of attack, the rest are its numbers.
    attacks: {
      blade: {dmg: 8.1, cd: 1, range: 112, do: 'blade', n: [1, 2, 3], hits: [3, 4, 7], reach: 150, w: [17, 20, 27], spread: 0.3},
      ring: {dmg: 5.6, cd: 0.95, range: 104, do: 'ring', n: [1, 1, 2], reach: [112, 136, 146], w: [16, 22, 24]},
      drum: {dmg: 3.0, cd: 1.9, range: [86, 98, 112], do: 'drum', beats: [2, 2, 3], sticks: [5, 7, 9]},
      flame: {dmg: 7, cd: 2.3, range: 128, do: 'lob', n: 1, r: [27, 34, 42], pool: [2.6, 3.4, 4.2], fx: {burn: 1.5}},
      thorn: {dmg: 6.5, cd: 2.5, range: 126, do: 'thorn', n: 1, r: [18, 22, 27], life: [16, 19, 24], hits: [8, 12, 20]},
      charge: {dmg: 14.6, cd: 3.2, range: 122, do: 'run', len: [130, 175, 235], w: [20, 24, 30], v: 300, fx: [{push: 14}, {push: 20}, {push: 30}]},
      frost: {dmg: 8.2, cd: 1.9, range: 114, do: 'missile', n: [1, 1, 2], r: [22, 28, 34], v: 210, fx: [{ice: 0.8}, {ice: 1.1}, {ice: 1.5}]},
      words: {dmg: 7.0, cd: 0.48, range: 900, do: 'missile', n: [1, 1, 2], r: 0, v: 460},
      slam: {dmg: 10.4, cd: 2.1, range: [74, 86, 98], do: 'slam', fx: [{stun: 0.5}, {stun: 0.75}, {stun: 1.05}]},
      bolt: {dmg: 15.4, cd: 1.55, range: 118, do: 'bolt', jumps: [3, 5, 8]},
      // sinks into the ground and comes up under a demon, claws first
      pounce: {dmg: 13, cd: 1.55, range: 134, do: 'pounce', n: [1, 1, 2], r: [27, 33, 38], fx: [{stun: 0.2}, {stun: 0.25}, {stun: 0.3}], pay: 0.1},
      burst: {dmg: 11, cd: 1.7, range: 116, do: 'lob', n: [1, 1, 3], r: [26, 32, 38], cheer: [0.1, 0.17, 0.27], near: 108}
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
        demon: {do: 'lob', n: 3, r: 46, pool: 5.5, fx: {burn: 4}},
        robot: {do: 'beam', T: 1.2, w: 30, len: 170, cd: 2, mul: 0.85, fx: {burn: 2.5}},
        god: {do: 'run', len: 420, w: 34, v: 330, cd: 2.9, mul: 2.1, pool: 2.5, fx: {burn: 3}}
      },
      thorn: {
        demon: {do: 'thorn', n: 3, r: 28, life: 14, hits: 22, fx: {curse: 5, burn: 2}},
        robot: {do: 'missile', n: 6, r: 22, v: 270, cd: 1.9, mul: 1, fx: {chill: 2}},
        god: {do: 'sky', n: 5, r: 34, cd: 2.2, mul: 1.5, pick: 'first', fx: {stun: 0.5}}
      },
      charge: {
        demon: {do: 'run', len: 330, w: 32, v: 330, mul: 1.5, pool: 3, fx: {burn: 4, push: 18}},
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
        demon: {do: 'run', len: 260, w: 36, v: 280, both: 1, mul: 1.35, pool: 3.5, fx: {burn: 4, stun: 0.5}},
        robot: {do: 'slam', range: 126, cd: 1.8, mul: 1.2, fx: {ice: 1.3}},
        god: {do: 'sky', n: 1, r: 78, cd: 2.2, mul: 2.6, pick: 'strong', fx: {stun: 1.4}}
      },
      bolt: {
        demon: {do: 'hole', r: 78, T: 1.8, cd: 2.9, mul: 1.05, fx: {shock: 3}},
        robot: {do: 'bolt', jumps: 12, cd: 0.85, mul: 0.8, fx: {shock: 3, ice: 0.25}},
        god: {do: 'sky', n: 5, r: 34, cd: 1.7, mul: 1.5, pick: 'strong', fx: {shock: 3}}
      },
      pounce: {
        demon: {do: 'pounce', n: 3, r: 42, fx: {burn: 3.5}, pay: 0.1},
        robot: {do: 'pounce', n: 2, r: 48, cd: 1.3, fx: {ice: 0.9}, pay: 0.1},
        god: {do: 'pounce', n: 1, r: 86, cd: 2.4, mul: 2.2, fx: {stun: 1.1}, pay: 0.1}
      },
      burst: {
        demon: {do: 'lob', n: 4, r: 38, fx: {curse: 6}},
        robot: {do: 'missile', n: 8, r: 26, v: 240, cd: 1.9, mul: 0.95},
        god: {do: 'sky', n: 3, r: 46, cd: 2.2, mul: 1.5, pick: 'strong', pay: 1}
      }
    },
    // evens the finals out against each other: demon, robot, god
    tune: {
      blade: [0.42, 0.75, 1.22],
      ring: [0.87, 0.87, 1.61],
      drum: [1.51, 5.24, 0.68],
      flame: [0.46, 2.01, 0.55],
      thorn: [0.41, 1.41, 1.01],
      charge: [0.27, 0.5, 0.64],
      frost: [1.03, 0.66, 0.39],
      words: [0.66, 0.65, 1.1],
      slam: [0.24, 0.69, 0.85],
      bolt: [0.33, 0.73, 0.45],
      burst: [0.5, 0.59, 0.7],
      pounce: [0.62, 0.8, 0.85]
    },
    cheer4: 0.43,
    statusDps: 0.34,
    super: {demon: 6, robot: 7, god: 7},
    // the upgrade tree of every attack style: three branches of five. One branch can go to the end, a second one to step 2. The words are in cast.js.
    tree: {
      blade: [
        [{cd: 0.87}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{gust: 3}, {w: 1.3, reach: 1.25}, {gust: 2, gustP: 44}, {lift: 1}, {gust: 1, n: 2}],
        [{hits: 2}, {spill: 1}, {again: 4}, {pierce: 1, dmg: 1.25}, {again: 2}]
      ],
      ring: [
        [{w: 1.25}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{dizzy: 0.5}, {tug: 7}, {dizzyT: 2}, {dizzyHurt: 1}, {dizzySpread: 1, dizzy: 0.7}],
        [{range: 1.15, reach: 1.2}, {hang: 1}, {n: 1}, {cd: 0.74}, {n: 2, pierce: 1}]
      ],
      drum: [
        [{cd: 0.87}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{dance: 4}, {range: 1.2}, {dance: 3, danceT: 1.5}, {danceHurt: 1}, {dance: 2}],
        [{dmg: 1.25}, {reverb: 1}, {beats: 1, sticks: 4}, {hush: 4}, {reverb: 3, reverbP: 16}]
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
        [{splash: 20}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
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
        [{bird: 5.5}, {mark: 1}, {see: 1, dmg: 1.15}, {birdX: 2, mark: 2}, {cancel: 1}]
      ],
      burst: [
        [{r: 1.2}, {move: 1}, {dmg: 1.35}, {move: 2}, {move: 3}],
        [{pay: 0.3}, {bribe: 0.06}, {bribe: 0.1}, {royal: 1.2}, {bribe: 0.16, bribeBoom: 1}],
        [{cheer: 0.1}, {work: 1}, {mini: 1}, {cheerR: 1.5, cheer: 0.1}, {award: 9}]
      ]
    },
    treeCost: [25, 85, 290, 1000, 3400],
    treeOpen: [0, 0, 3, 8, 15],
    step: [1.06, 1.1, 1.22, 1.36, 1.6], // price in hype, training needed, and how much stronger every step makes a fighter
    even: {
      blade: [1, 0.85, 1.35],
      ring: [1.15, 1, 0.9],
      drum: [1.2, 0.9, 0.92],
      flame: [1.1, 0.5, 0.65],
      thorn: [1.07, 0.72, 0.95],
      charge: [1.1, 0.88, 0.78],
      frost: [1.5, 1.35, 1.15],
      words: [1, 2.2, 0.97],
      slam: [1.15, 1.15, 0.75],
      bolt: [0.88, 1.25, 1.2],
      burst: [0.85, 0.8, 1],
      pounce: [1, 1, 1]
    },
    // what every style does from the start, before any upgrades
    born: {
      pounce: {bird: 9, birdX: 1},
      blade: {gust: 5, gustP: 26},
      ring: {dizzy: 0.16, dizzyT: 1},
      drum: {dance: 6, danceT: 1},
      words: {mark: 1},
      bolt: {fx: {shock: 1}},
      burst: {bribe: 0.03, royal: 0.4},
      slam: {ropeT: 1, dog: 7}
    },
    // the moves the player taps: seconds to recharge
    big: {blade: 23, ring: 27, drum: 30, flame: 25, thorn: 26, charge: 23, frost: 33, words: 29, slam: 23, bolt: 26, burst: 30, pounce: 25},
    ab: {
      prowl: 5,
      bird: 2.2,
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
      finale: 3
    },
    // permanent boosts: how much each level adds, how many levels, first price in echoes, how fast the price grows
    boosts: {
      power: [0.03, 40, 40, 1.17],
      tempo: [0.02, 25, 55, 1.22],
      reach: [0.025, 20, 45, 1.24],
      open: [0.2, 20, 25, 1.22],
      fans: [0.02, 25, 55, 1.21],
      sales: [0.04, 25, 40, 1.22],
      encore: [0.04, 20, 50, 1.25],
      last: [0.08, 20, 45, 1.24]
    },
    boostCost: (k, l) => Math.round((B.boosts[k][2] * Math.pow(B.boosts[k][3], l)) / 5) * 5,
    // permanent perks: three branches, bought from the top down with gold records. Four can be used in a show.
    perks: {
      stage: ['opening', 'duet', 'solo', 'headliner'],
      fight: ['sound', 'quick', 'ovation', 'lastencore'],
      back: ['draw', 'reroll', 'savings', 'scout']
    },
    evo: {
      2: [2, 0],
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
    // soul crystals: the boss of wave 20 pays 1, wave 30 pays 2 and so on, and three more the first time you beat him that far in
    gems: (beat, from, before) => {
      let n = 3 * Math.max(0, beat - before);
      for (let k = Math.floor(from / 10) + 1; k <= beat; k++) n += Math.min(8, k - 1);
      return n;
    },
    perkCost: [1, 2, 3, 4],
    perkSlots: 4,
    pk: {off: 0.9, solo: 1.7, sound: 9, savings: 0.08, saveCap: 20, bonus: 2.5, ovation: 10, back: 3},
    records: (best, boss) => Math.floor(best / 3) + 2 * Math.min(6, boss),
    moves: {
      wave: {cd: 20, slow: [0, 0.5, 0.6, 0.7], t: [0, 4, 5, 6], power: 1},
      encore: {cd: 28, t: [0, 6, 8, 10]},
      chorus: {cd: 42, power: [0, 5, 8, 12]}
    }
  };
  const one = (v, f) => (Array.isArray(v) ? v[f - 1] : v);
  // the numbers of a fighter's attack right now, with every upgrade counted. o.f holds the special tricks.
  function attack(c) {
    const A = B.attacks[c.kind],
      F = c.form > 3 ? B.finals[c.kind][c.path] : null,
      o = {mul: 1, tick: 0},
      f = (o.f = {});
    let up = 1;
    if (F) {
      Object.assign(o, {cd: A.cd, range: one(A.range, 3) + 10}, F);
      o.mul *= B.tune[c.kind][['demon', 'robot', 'god'].indexOf(c.path)];
    } else for (const k in A) o[k] = one(A[k], c.form);
    o.fx = {...(o.fx || {})};
    const add = m => {
      for (const k in m) {
        const v = m[k];
        if (k === 'fx') {
          for (const q in v) o.fx[q] = (o.fx[q] || 0) + v[q];
        } else if (k === 'dmg') o.mul *= v;
        else if (k === 'cd' || k === 'range') o[k] *= v;
        else if (k === 'w' || k === 'reach' || k === 'r' || k === 'len' || k === 'life' || k === 'pool')
          o[k] ? (o[k] *= v) : (o.mul *= 1 + (v - 1) * 0.5);
        else if (k === 'n' || k === 'hits' || k === 'jumps' || k === 'beats' || k === 'sticks')
          o[k] !== undefined ? (o[k] += v) : (o.mul *= 1 + 0.12 * v);
        else f[k] = k === 'cheer' ? (f[k] || 0) + v : v;
      }
    };
    if (B.born[c.kind]) add(B.born[c.kind]);
    (c.t || []).forEach((n, p) => {
      for (let i = 0; i < n; i++) {
        add(B.tree[c.kind][p][i]);
        up *= B.step[i];
      }
      if (n > 2) up *= 1 + ((B.even[c.kind][p] - 1) * (n - 2)) / 3;
    });
    o.up = up;
    o.dmg = A.dmg * o.mul * up;
    if (f.tug) o.fx.push = (o.fx.push || 0) + f.tug;
    if (f.splash && !o.r) o.r = f.splash;
    if (f.pay) o.pay = (o.pay || 0) + f.pay;
    const g = c.reach || 1;
    o.range *= g;
    if (o.reach) o.reach *= g;
    if (o.len) o.len *= g;
    return o;
  }

  function start(o) {
    // o: {crew:[{id,kind,form,path,train,spot,aim}], moves, from, seed, boost:{power:3}, perks:['duet']}
    setMap(mapOf((o.from || 0) + 1));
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
      met: {},
      t: 0,
      wave: o.from || 0,
      first: (o.from || 0) + 1,
      next: 2.2,
      queue: [],
      born: [],
      voices: B.voices,
      hype: B.hype,
      foes: [],
      shots: [],
      pools: [],
      ev: [],
      over: false,
      cleared: o.from || 0,
      slow: 0,
      slowBy: 0,
      encore: 0,
      kills: 0,
      id: 1,
      boss: null,
      beat: 0,
      moves: {},
      gift: 0
    };
    if (o.from) S.hype = B.hype + B.pay(o.from) * o.from * 8;
    S.hype = Math.round(S.hype * M.open);
    S.acts = 0;
    S.fans = 0;
    S.seal = 0;
    S.gcd = B.group.first;
    S.kit = {};
    S.vines = [];
    S.perks = pk;
    S.crew = o.crew.slice(0, CREW).map((c, i) => ({
      aim: 'first',
      ...c,
      t: [0, 0, 0],
      big: 8,
      x: MAP.spots[c.spot][0],
      y: MAP.spots[c.spot][1],
      lvl: pk.has('opening') ? 3 : 1,
      n: 0,
      hits: 0,
      combo: 0,
      tk: 4,
      reach: M.reach * B.field,
      wait: 0.4 + rnd() * 0.5,
      mute: 0,
      face: 1,
      act: 0,
      orb: 0,
      orbT: 0,
      star: 0
    }));
    const tune = c => {
      c.A = attack(c);
      c.f = c.A.f;
      S.fl = {};
      for (const q of S.crew) for (const k in q.A?.f) S.fl[k] = q;
    };
    S.crew.forEach(tune);
    S.ropes = [];
    S.haste = 0;
    const place = () => {
      for (const c of S.crew) c.duo = S.crew.some(q => q !== c && dist(c.x, c.y, q.x, q.y) <= 125);
    };
    place();
    const has = k => S.fl[k];
    for (const c of S.crew) S.kit[c.kind] = c;
    for (const m in o.moves) if (o.moves[m] && B.moves[m]) S.moves[m] = {lvl: o.moves[m], cd: 6};
    const off = pk.has('opening') ? B.pk.off : 1,
      leadNow = () => {
        S.lead = pk.has('solo') ? S.crew.reduce((a, c) => (c.lvl > a.lvl ? c : a)) : null;
      };
    leadNow();
    const power = c => B.form[c.form] * B.lvl(c.lvl) * B.train(c.train || 0) * M.power * (S.lead === c ? B.pk.solo : 1),
      dmgOf = c => c.A.dmg * power(c) * (c.star > 0 ? 3 : 1),
      own = c => B.attacks[c.kind].dmg * power(c) * c.A.up * (c.form > 3 ? 0.65 : 1),
      rangeOf = c => c.A.range;
    const team = () => S.crew.reduce((n, c) => n + (B.attacks[c.kind].dmg * power(c) * c.A.up) / B.attacks[c.kind].cd, 0);
    const ev = (k, d) => S.ev.push({k, ...d}),
      gone = (e, how) => e.dead || e.ally || (e.under > 0 && how !== 'q' && how !== 'a') || (e.fly && (how === 'g' || how === 'q')),
      near = (x, y, r, how) => S.foes.filter(e => !gone(e, how) && dist(x, y, e.x, e.y) <= r);
    const pos = e => {
      if (!B.kinds[e.kind].fly) return at(e.d, e.lane);
      const u = Math.min(1, e.d / LEN);
      const [ax, ay] = MAP.rifts[0],
        [bx, by] = MAP.goal,
        l = dist(ax, ay, bx, by) || 1,
        s = Math.sin(u * 8 + e.id) * 58 * Math.sin(u * Math.PI);
      return [ax + (bx - ax) * u - ((by - ay) / l) * s, ay + (by - ay) * u + ((bx - ax) / l) * s];
    };
    const soft = e => !e.boss && !B.kinds[e.kind].big && !e.dead && !e.ally; // can be pushed, thrown and tricked
    const mad = e => Math.max(0, S.t - e.born - 40) / 22; // demons that have been held up for a long time get angry and faster
    function afflict(e, fx, d, src) {
      const K = B.kinds[e.kind],
        big = (e.boss ? 0.3 : K.tough ? 0.6 : 1) / (1 + 2 * mad(e)),
        L = M.last;
      if (e.shield > 0) return;
      if (L > 1) {
        fx = {...fx};
        for (const k of ['ice', 'burn', 'shock', 'chill', 'curse', 'stun']) if (fx[k]) fx[k] *= L;
      }
      if (fx.odds && rnd() > fx.odds) fx = {...fx, ice: 0};
      if (fx.ice && K.guard && e.guard > 0) return;
      if (fx.ice) {
        if (K.noIce && !has('cold')) {
        } else if (e.boss || K.big) e.chill = Math.max(e.chill, fx.ice * 1.5);
        else if (e.iceCd <= 0) {
          e.ice = fx.ice * (has('cold') && K.tough ? 1 / (1 + 2 * mad(e)) : big);
          e.iceCd = e.ice + 1.6;
          e.burn = 0;
          ev('ice', {e});
        }
      }
      if (fx.burn && e.guard > 0) {
        e.guard = 0;
        ev('brolly', {e});
      }
      if (fx.burn && (!K.noBurn || has('blue'))) {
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
      if (fx.shock) {
        e.shock = Math.max(e.shock, fx.shock);
      }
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
          if (z > 0.3) e.tire = Math.min(2, e.tire + 0.3);
        }
      }
      if (fx.push && soft(e)) {
        e.d = Math.max(4, e.d - (fx.push * (K.tough ? 0.4 : 1)) / (1 + e.shove));
        e.shove = Math.min(3, e.shove + fx.push * 0.012);
      }
    }
    // what a fighter's upgrades add when a hit lands
    const spin = (e, t, wide) => {
      if (!soft(e) || e.dizzyCd > 0) return;
      e.dizzy = t / (1 + 2 * mad(e));
      e.dizzyCd = e.dizzy + 2.6;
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
        e.tire = Math.min(2.4, e.tire + 0.3);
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
      e.fly2 = {from: e.d, to: Math.max(6, c.f.orbit ? 8 : e.d - n), t: 0, c};
      ev('toss', {e, c});
    };
    function onHit(e, d, c) {
      const f = c.f,
        K = B.kinds[e.kind];
      c.hits++;
      if (f.steam) d *= 1 + Math.min(0.6, c.combo++ * 0.08);
      if (f.center && dist(e.x, e.y, c.x, c.y) < 62) d *= 1.5;
      if (f.lights && (K.heal || K.haste)) d *= 2;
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
      if (f.toss && (c.tossed || 0) < f.toss && soft(e) && !K.tough && !e.fly && !e.loot && e.toss < 2 && e.d > 40) fling(e, c, 95);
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
        S.pools.push({x: e.x, y: e.y, r: 20, t: 2.4, T: 2.4, d: own(f) * 0.5, f: f.form, c: f, tick: 0});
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
        S.pools.push({thorn: 1, x: e.x, y: e.y, r: 17, t: 6, T: 6, hits: 5, d: own(c) * B.ab.seed, f: c.form, c, A: {fx: {}}, hit: new Map()});
        ev('plant', {x: e.x, y: e.y, r: 17, c, f: c.form});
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
    // x: this damage comes from an ability, so it does not set off more abilities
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
          return;
        }
      }
      if (src?.f && !x) d = onHit(e, d, src);
      if (K.armor && !src?.f?.pierce && !(e.shock > 0) && src !== 0) {
        const a = K.armor * e.max;
        d = Math.max(d * 0.15, d - a);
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
      e.hp -= d;
      e.flash = 0.12;
      ev('hit', {x: e.x, y: e.y, d, by: src, e});
      if (e.vine && e.vine.t > 0 && !x) for (const q of e.vine.list) if (q !== e && !q.dead) hurt(q, d * e.vine.k, e.vine.c, null, 1);
      if (e.mark >= 5 && e.hp > 0 && e.hp < e.max * 0.2 && soft(e) && has('cancel')) {
        e.hp = 0;
        ev('cancel', {x: e.x, y: e.y, c: has('cancel')});
      }
      if (e.hp <= 0) {
        e.dead = true;
        S.kills++;
        if (e.loot) {
          S.hype += e.loot * 1.5;
          ev('loot', {x: e.x, y: e.y, n: e.loot * 1.5});
        }
        const p = B.pay(e.w) * K.pay * (e.z || 1) * (1 + (src?.A?.pay || 0)) * M.fans * (e.bounty ? 1.3 : 1);
        onDown(e, -e.hp, src);
        S.hype += p;
        cheerUp(
          e.boss ? B.crowd.boss : ((B.crowd.wave * Math.min(4, Math.sqrt(K.pay)) * (e.z || 1)) / B.count(e.w)) * (S.born.length > 90 ? 0.3 : 1)
        );
        ev('kill', {x: e.x, y: e.y, kind: e.kind, pay: p, boss: e.boss, e});
        const D = K.drops;
        if (D)
          D.forEach((k, i) => {
            const p = B.pack[k] || 1,
              m = e.z < 1 ? 1 : p;
            for (let j = 0; j < m; j++)
              S.born.push({
                k,
                w: e.w,
                lane: e.lane,
                z: e.z < 1 ? e.z : 1 / p,
                d: Math.max(2, e.d - 4 - j * 8 + (D.length > 2 ? 34 - i * 11 : D.length > 1 ? (i ? -9 : 9) : 0))
              });
          });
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
          S.boss = null;
          S.beat = e.w;
          S.voices = Math.min(B.voices, S.voices + 3);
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
    // Encore: the crowd's own attack. A wave of light runs up from the stage, hits every demon as it passes and shuts the Rift behind it
    S.canEncore = () => !S.over && !(S.seal > 0) && S.fans >= 3 - 1e-6;
    S.crowdAttack = () => {
      if (!S.canEncore()) return false;
      S.fans = 0;
      S.seal = B.crowd.t;
      const home = Math.min(B.voices - S.voices, B.crowd.souls);
      S.voices += Math.max(0, home);
      ev('seal', {home});
      for (const c of S.crew) S.wake(c);
      const d = team() * B.crowd.power;
      for (const e of [...S.foes]) {
        if (e.dead || e.ally) continue;
        e.seen = 12;
        if (soft(e))
          S.later.push({
            t: 0.3,
            go() {
              e.stun = Math.max(e.stun, 0.9);
            }
          });
        S.later.push({
          t: B.crowd.lead + (Math.max(0, 415 - e.y) / 450) * B.crowd.run,
          go() {
            if (e.dead || e.ally || S.over) return;
            e.under = 0;
            if (e.boss && e.shield > 0) crack(e);
            ev('swept', {x: e.x, y: e.y});
            if (soft(e)) e.fly2 = {from: e.d, to: Math.max(6, e.d - B.crowd.back), t: 0, slow: 1};
            else if (e.boss) {
              e.d = Math.max(6, e.d - 60);
              e.stun = Math.max(e.stun, 1.6);
            }
            hurt(e, d * (e.boss ? 0.7 : 1), 0, {stun: 0.5}, 1);
          }
        });
      }
      return true;
    };
    // ---- the group attack: three members, one after another
    const GIRLS = ['blade', 'ring', 'drum'],
      BOYS = ['flame', 'thorn', 'charge', 'frost', 'words'],
      inCrew = L => S.crew.filter(c => L.includes(c.kind));
    S.group = inCrew(GIRLS).length === 3 ? 'hx' : inCrew(BOYS).length >= B.group.need ? 'sj' : '';
    S.girls = inCrew(GIRLS).length;
    S.boys = inCrew(BOYS).length;
    S.groupCd = B.group.cd * M.encore;
    S.together = () => {
      if (!S.group || S.gcd > 0 || S.over || !S.foes.some(e => !gone(e, 'a'))) return false;
      S.gcd = S.groupCd;
      const L = S.group === 'hx' ? ['drum', 'ring', 'blade'].map(k => S.kit[k]) : inCrew(BOYS).slice(0, 3),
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
          P = b && b.d > 40 ? {d: b.d, lane: b.lane || 0} : {d: Math.max(70, first - 260), lane: lead()[0]?.lane || 0};
          [P.x, P.y] = at(P.d, P.lane);
          ev('trio', {i: 1, c, g: 'hx', x: P.x, y: P.y});
          for (const e of F)
            if (e.d > P.d - 12 && !e.loot) {
              e.lane = P.lane;
              e.fly2 = {from: e.d, to: Math.max(6, P.d - 4 + (rnd() - 0.5) * 34), t: 0, slow: 1};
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
                  e.dizzy = 3.2 / (1 + 2 * mad(e));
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
    function spawn(kind, w, z = 1) {
      const K = B.kinds[kind],
        hp = B.hp(w) * K.hp * z * (z < 1 ? B.packHp : 1) * (K.boss ? B.bossHp(w) : 1);
      const e = {
        lane: MAP.lines.length > 1 && !K.boss ? S.id % 2 : 0,
        id: S.id++,
        kind,
        w,
        d: 0,
        x: MAP.rift[0],
        y: MAP.rift[1],
        hp,
        max: hp,
        v: K.v * (0.94 + rnd() * 0.12),
        off: K.boss ? 0 : (rnd() - 0.5) * 15,
        stun: 0,
        flash: 0,
        face: 1,
        boss: !!K.boss,
        size: (K.size || 1) * (z < 1 ? 0.84 : 1),
        z,
        shield: 0,
        weak: 0,
        timer: 5,
        turn: 0,
        heal: 1.5 + rnd(),
        born: S.t,
        burn: 0,
        burnP: 0,
        ice: 0,
        iceCd: 0,
        shock: 0,
        chill: 0,
        curse: 0,
        tick: 0,
        tire: 0,
        shove: 0,
        hush: 0,
        frail: 0,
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
        fly: !!K.fly,
        hide: !!K.hide,
        seen: 0,
        guard: K.guard || 0,
        under: 0,
        dig: 2 + rnd() * 1.5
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
    function plan(w) {
      const q = [];
      if (w % 10 === 0) {
        q.push([0, 'muyeol']);
        const L = B.horde.filter(h => h[1] <= w && h[0] !== 'bell');
        for (let i = 0; i < 5 + w / 10; i++) q.push([4 + i * 2.6, i % 2 ? 'imp' : L[Math.floor(rnd() * L.length)][0]]);
      } else {
        // every wave has a star: a new demon the first time, then one that comes up more often than the rest
        const n = B.count(w),
          L = B.horde.filter(h => h[1] <= w),
          fresh = B.horde.find(h => h[1] === w),
          star = fresh || L[(w * 5 + 2) % L.length],
          W = L.map(h => (h[0] === 'shade' ? Math.max(1, 6 - w * 0.18) : h[2]) * (h === star ? 1 : 1)),
          all = W.reduce((a, b) => a + b, 0);
        let t = 0;
        if (w % 10 === 5 && w > 10) (q.push([1.5, 'bus']), w > 40 && q.push([5, 'bus']));
        for (let i = 0; i < n; i++) {
          let k = star[0];
          if (rnd() > (star[2] < 1 ? 0.2 : 0.38)) {
            let r = rnd() * all;
            for (let j = 0; j < L.length; j++)
              if ((r -= W[j]) <= 0) {
                k = L[j][0];
                break;
              }
          }
          q.push([t + rnd() * 0.3, k]);
          t += k === 'imp' ? 0.5 : 0.72;
        }
      }
      for (const o of q.slice()) {
        const p = B.pack[o[1]] || 1;
        if (p > 1) {
          o[2] = 1 / p;
          for (let j = 1; j < p; j++) q.push([o[0] + (j * B.gapPack) / B.kinds[o[1]].v, o[1], 1 / p]);
        }
      }
      const n = {};
      for (const [, k] of q) n[k] = (n[k] || 0) + 1;
      return {
        w,
        q,
        top: Object.keys(n)
          .sort((a, b) => (b === 'muyeol') - (a === 'muyeol') || (b === 'bus') - (a === 'bus') || !S.met[b] - !S.met[a] || n[b] - n[a])
          .slice(0, 3),
        n
      };
    }
    function wave() {
      const w = ++S.wave,
        q = (S.plan || plan(w)).q;
      if (w > S.first && MAPS[mapOf(w)] !== MAP) {
        const old = LEN;
        setMap(mapOf(w));
        for (const e of S.foes) {
          e.d = (e.d / old) * LEN;
          e.lane = MAP.lines.length > 1 && !e.boss ? e.id % 2 : 0;
          e.fly2 = null;
          [e.x, e.y] = pos(e);
        }
        for (const c of S.crew) {
          c.x = MAP.spots[c.spot][0];
          c.y = MAP.spots[c.spot][1];
          c.wait = Math.max(c.wait, 0.6);
        }
        S.shots = [];
        S.pools = [];
        S.ropes = [];
        place();
        S.prop = 4;
        ev('tour', {w});
      }
      if (has('royal')) {
        const c = has('royal'),
          n = B.pay(w) * 9 * c.f.royal;
        S.hype += n;
        ev('royal', {c, n});
      }
      if (pk.has('sound')) for (const c of S.crew) c.fresh = 1;
      if (pk.has('savings') && w > S.first) {
        const n = Math.min(S.hype * B.pk.savings, B.pay(w) * B.pk.saveCap) + B.pay(w) * B.pk.bonus;
        if (n >= 1) {
          S.hype += n;
          ev('interest', {n});
        }
      }
      S.queue.push(...q.map(([t, k, z]) => ({t: S.t + t, k, w, z})));
      S.next = S.t + (w % 10 === 0 ? 20 : B.gap);
      S.plan = plan(w + 1);
      ev('wave', {w});
    }
    function target(c, range) {
      let best = null,
        b = -1e9;
      const G = c.A.do === 'thorn' || c.A.do === 'run' ? 'g' : c.A.do === 'slam' || c.A.do === 'pounce' ? 'q' : c.A.do === 'drum' ? 'a' : '';
      for (const e of S.foes) {
        if (gone(e, G) || e.d < 14 || e.flying || (e.hide && !(e.seen > 0) && !c.f.see && dist(c.x, c.y, e.x, e.y) > 60)) continue;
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
        if (o !== c && o.kind === 'burst' && !(o.mute > 0) && dist(o.x, o.y, c.x, c.y) <= 108 * (o.f.cheerR || 1))
          k = Math.max(k, (o.form > 3 ? B.cheer4 : B.attacks.burst.cheer[o.form - 1]) + (o.f.cheer || 0));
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
            f: c.form,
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
            hit: [new Set(), new Set()],
            d,
            f: c.form,
            fx: A.fx
          });
      },
      slam(c, T, A, d) {
        ev('slam', {c, x: c.x, y: c.y, r: A.range, f: c.form});
        for (const q of near(c.x, c.y, A.range, 'q')) hurt(q, d, c, A.fx);
      },
      drum(c, T, A, d) {
        for (let i = 0; i < A.beats; i++)
          S.later.push({
            t: i * 0.17,
            go: () => {
              if (c.mute > 0) return;
              ev('drum', {c, x: c.x, y: c.y, r: A.range, f: c.form, i});
              for (const q of near(c.x, c.y, A.range, 'a'))
                hurt(q, d, c, i === A.beats - 1 ? {push: 5, ...A.fx} : A.fx.push ? {...A.fx, push: 0} : A.fx);
            }
          });
        if (A.sticks)
          S.later.push({
            t: A.beats * 0.17,
            go() {
              if (c.mute > 0) return;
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
                  d: d * 1.7,
                  a,
                  f: c.form,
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
        ev('bolt', {c, pts, f: c.form});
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
          S.shots.push({kind: 'lob', c, A, x: c.x, y: c.y, x0: c.x, y0: c.y, x1: tx, y1: ty, u: -i * 0.12, T: 0.5, d, f: c.form});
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
            f: c.form,
            i
          });
      },
      sky(c, T, A, d) {
        const L = some(c, A.n, A.pick, A.range);
        (L.length ? L : [T]).forEach((e, i) => {
          const q = {kind: 'sky', c, A, e, x: e.x, y: e.y, t: 0.5 + i * 0.1, T: 0.5 + i * 0.1, d, f: c.form, i};
          S.shots.push(q);
        });
      },
      run(c, T, A, d) {
        const from = Math.min(LEN, T.d + 26);
        for (const k of A.both ? [-1, 1] : [-1])
          S.shots.push({kind: 'run', lane: T.lane, c, A, dd: A.both ? T.d : from, k, go: A.len, x: T.x, y: T.y, hit: new Map(), d, f: c.form, pt: 0});
      },
      beam(c, T, A, d) {
        S.shots.push({kind: 'beam', c, A, x: c.x, y: c.y, to: T, a: Math.atan2(T.y - c.y, T.x - c.x), t: A.T, T: A.T, tick: 0, d, f: c.form});
      },
      pounce(c, T, A, d) {
        const L = [T, ...some(c, A.n * 3, 'first', A.range).filter(e => e !== T && !B.kinds[e.kind].fly)];
        for (let i = 0; i < A.n; i++) leap(c, L[i % L.length], 0.16 + i * 0.3, A.r, d, A.fx, i === 0 || A.n < 3);
      },
      hole(c, T, A, d) {
        const [x, y] = at(Math.max(20, T.d - 8), T.lane);
        S.shots.push({kind: 'hole', lane: T.lane, c, A, x, y, dd: Math.max(20, T.d - 8), t: A.T, T: A.T, tick: 0, d, f: c.form});
      },
      thorn(c, T, A, d) {
        for (let i = 0; i < A.n; i++) {
          const dd = Math.min(LEN - 10, T.d + 26 + i * 34),
            [x, y] = at(dd, T.lane);
          S.shots.push({kind: 'lob', c, A, x: c.x, y: c.y, x0: c.x, y0: c.y, x1: x, y1: y, u: -i * 0.1, T: 0.45, d, f: c.form, thorn: 1});
        }
      }
    };
    // one pop-up: a shadow runs under the road, then the claws come out. show: the tiger himself is seen there
    function leap(c, e, wait, r, d, fx, show, big) {
      const go = () => {
        if (c.mute > 0 || S.over) return;
        const T = e.dead ? lead().find(q => !q.fly) || e : e,
          [x, y] = T.dead ? [T.x, T.y] : at(Math.min(LEN - 6, T.d + (T.stun > 0 || T.ice > 0 ? 0 : T.v * 0.16)), T.lane);
        ev('leap', {c, x, y, show, big});
        S.later.push({
          t: 0.2,
          go() {
            ev('claw', {c, x, y, r, f: c.form, big});
            for (const q of near(x, y, r, 'q')) hurt(q, d, c, fx, big);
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
          if (c.mute > 0) return;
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
    const run = (c, dd, d, look, len, w, fx, lane) =>
      S.shots.push({
        kind: 'run',
        lane: lane ?? S.id++ % 2,
        c,
        A: {v: 260, w, fx, pool: 0},
        dd: Math.min(LEN - 2, dd),
        k: -1,
        go: len,
        x: c.x,
        y: c.y,
        hit: new Map(),
        d,
        f: c.form,
        pt: 0,
        look,
        x1: 1
      });
    // tricks that go off every few attacks
    function extra(c, T, d) {
      S.acts++;
      const f = c.f,
        n = c.n,
        b = has('work');
      if (b && b !== c && !(b.mute > 0) && rnd() < 0.2 && dist(b.x, b.y, c.x, c.y) <= 125) {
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
          f: b.form
        });
      }
      if (f.again && n % f.again === 0)
        S.later.push({
          t: 0.16,
          go() {
            if (!(c.mute > 0)) {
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
            for (const e of near(c.x, c.y, Math.min(150, c.A.range * 1.1), 'a'))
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
          S.shots.push({kind: 'dog', c, e, x: c.x, y: c.y, go: 0, d: own(c) * 1.6, f: c.form});
        } else c.dt = 0.6;
      }
      if (f.bird && (c.bt = (c.bt ?? 5) - dt) <= 0) {
        c.bt = f.bird;
        const n = B.pay(S.wave) * B.ab.bird * (f.birdX || 1) * M.fans,
          q = S.foes[Math.floor(rnd() * S.foes.length)];
        S.hype += n;
        ev('bird', {c, n, x: q.x, y: q.y});
      }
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
      if (!S.canBig(c) || c.big > 0 || c.mute > 0 || S.over) return false;
      c.big = S.bigCd(c);
      cheerUp(B.crowd.big);
      const L = c.f.move || 0;
      ev('big', {c, L});
      c.show = 1.3;
      if (L) MOVE[c.kind](c, L, own(c));
      if (c.form > 3) S.later.push({t: L ? 0.5 : 0, go: () => superMove(c)});
      return true;
    };
    const lead = () => S.foes.filter(e => !gone(e)).sort((a, b) => b.d - a.d);
    const MOVE = {
      blade(c, L, d) {
        const F = lead(),
          T = L > 1 ? 6 : 3;
        for (let i = 0; i < (L > 2 ? 2 : 1); i++) {
          const e = F[Math.min(F.length - 1, i * 4)] || {x: 360, y: 200, dead: 1};
          S.shots.push({kind: 'storm', c, x: e.x, y: e.y, to: e, t: T, T, tick: 0, r: 74, d: d * B.ab.storm * (L > 2 ? 1.7 : 1), f: c.form});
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
          } else if (!K.noIce || has('cold')) {
            e.ice = (T * (K.tough && !has('cold') ? 0.7 : 1)) / (1 + 2 * mad(e));
            e.iceCd = e.ice + 2;
            e.burn = 0;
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
          if (soft(e) && !e.fly) e.fly2 = {from: e.d, to: Math.max(6, L > 2 ? 6 + rnd() * 50 : e.d - e.v * 3.4), t: 0, slow: 1, c};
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
          S.shots.push({kind: 'cloud', c, x: e.x, y: e.y - 60, t: T, T, tick: 0.3 + i * 0.12, d: d * B.ab.cloud, f: c.form, i});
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
            f: c.form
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
      for (const e of near(q.x1, q.y1, A.r + 6)) hurt(e, q.d, q.c, A.fx, q.mini);
      if (!q.mini) minis(q.c, q.x1, q.y1, q.d, A.n > 2 ? 2 : 3);
      if (A.pool) puddle(q.x1, q.y1, A.r, A.pool, q);
    }
    const puddle = (x, y, r, t, q) => S.pools.push({x, y, r, t, T: t, d: q.d, f: q.f, c: q.c, tick: 0});
    // the tree: price of the next step in a branch, 0 if it cannot be bought. why: 'max', 'shut' (another branch is taken) or 'train'
    S.stepCost = (c, p) => {
      const n = c.t[p];
      if (n >= 5) return 0;
      const o = c.t.filter((_, i) => i !== p).sort((a, b) => b - a);
      if (o[1] > 0 && !n) return 0;
      if (n >= 2 && o[0] > 2 && !pk.has('headliner')) return 0;
      if ((c.train || 0) < B.treeOpen[n]) return 0;
      return Math.round(B.treeCost[n] * off);
    };
    S.why = (c, p) => {
      const n = c.t[p];
      if (n >= 5) return 'max';
      const o = c.t.filter((_, i) => i !== p).sort((a, b) => b - a);
      if ((o[1] > 0 && !n) || (n >= 2 && o[0] > 2 && !pk.has('headliner'))) return 'shut';
      return (c.train || 0) < B.treeOpen[n] ? 'train' : '';
    };
    S.buy = (c, p) => {
      const k = S.stepCost(c, p);
      if (!k || S.hype < k) return false;
      S.hype -= k;
      c.t[p]++;
      const had = c.f.move;
      tune(c);
      if (c.f.move && !had) c.big = Math.min(c.big, 1.2);
      ev('level', {c, path: p, step: c.t[p]});
      return true;
    };
    S.lvlCost = c => Math.round(B.cost(c.lvl) * off);
    S.level = c => {
      const k = S.lvlCost(c);
      if (c.lvl >= B.maxLvl || S.hype < k) return false;
      S.hype -= k;
      c.lvl++;
      leadNow();
      ev('level', {c});
      return true;
    };
    // the thing on the stage a player can tap, every 45 seconds
    S.prop = 10;
    S.propCd = 45;
    S.plan = plan(S.wave + 1);
    S.tapProp = () => {
      if (S.prop > 0 || S.over) return false;
      S.prop = S.propCd;
      const k = MAP.prop,
        d = team() * 5,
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
            e.nap = 3.4 / (1 + 2 * mad(e));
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
    S.moveTo = (c, spot) => {
      const o = S.crew.find(q => q.spot === spot && q !== c),
        was = c.spot;
      for (const [q, z] of [
        [c, spot],
        [o, was]
      ])
        if (q) {
          q.spot = z;
          q.x = MAP.spots[z][0];
          q.y = MAP.spots[z][1];
          q.wait = Math.max(q.wait, 0.5);
          ev('moved', {c: q});
        }
      place();
      if (pk.has('quick') && S.t > (c.hopAt || 0)) {
        c.hopAt = S.t + 8;
        c.wait = 0;
        c.rush = 4;
        ev('rush', {c});
      }
    };
    S.cast = id => {
      const m = S.moves[id];
      if (!m || m.cd > 0 || S.over) return false;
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
        d = B.attacks[c.kind].dmg * power(c) * B.super[p];
      ev('super', {c, path: p});
      if (p === 'robot') S.shots.push({kind: 'sweep', c, dd: LEN, x: MAP.goal[0], y: MAP.goal[1], hit: new Set(), d, t: 1.3});
      else
        S.later.push({
          t: 0.45,
          go() {
            for (const e of [...S.foes]) if (!gone(e, 'a')) hurt(e, d, c, p === 'demon' ? {burn: 5} : {stun: 0.9}, 1);
            if (p === 'god' && S.voices < B.voices && S.t > S.gift) {
              S.voices++;
              S.gift = S.t + 50;
              ev('gift', {c});
            }
          }
        });
    }
    S.step = dt => {
      if (S.over) return;
      S.t += dt;
      if (S.prop > 0) S.prop -= dt;
      if (S.slow > 0) S.slow -= dt;
      if (S.encore > 0) S.encore -= dt;
      if (S.gcd > 0) S.gcd -= dt;
      if (S.seal > 0) {
        S.seal -= dt;
        S.next += dt;
        for (const q of S.queue) q.t += dt;
        S.touch = (S.touch || 0) - dt;
        if (S.touch <= 0) {
          S.touch = 0.4;
          const d = team() * B.crowd.touch;
          for (const e of [...S.foes]) if (!e.ally && !e.dead && e.d > LEN - 70) hurt(e, d, 0, null, 1);
        }
        if (S.seal <= 0) ev('unseal', {});
      }
      for (const m in S.moves) S.moves[m].cd = Math.max(0, S.moves[m].cd - dt);
      if (
        (S.t >= S.next && !(S.boss && S.wave % 10 === 0)) ||
        (!S.foes.some(e => !e.ally) && !S.queue.length && !S.born.length && S.next - S.t > 1.2 && S.wave && ((S.next = S.t + 1.2), 0))
      )
        wave();
      for (const q of S.born.splice(0)) {
        const e = spawn(q.k, q.w, q.z);
        e.d = q.d;
        if (q.lane !== undefined) e.lane = q.lane;
        [e.x, e.y] = pos(e);
        e.born = S.t - 9;
        e.pop = 0.18;
      }
      for (let i = S.queue.length; i--;)
        if (S.t >= S.queue[i].t) {
          spawn(S.queue[i].k, S.queue[i].w, S.queue[i].z);
          S.queue.splice(i, 1);
        }
      if (S.later.length) {
        const L = S.later;
        S.later = [];
        for (const q of L) (q.t -= dt) <= 0 ? q.go() : S.later.push(q);
      }
      const sl = S.slow > 0 ? 1 - S.slowBy : 1;
      for (const e of S.foes) {
        if (e.dead) continue;
        e.flash = Math.max(0, e.flash - dt);
        if (e.weak > 0) e.weak -= dt;
        if (e.tire > 0) e.tire -= dt * 0.12;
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
              ev('boom', {x: e.x, y: e.y, r: 46, c, f: c.form});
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
            const g = has('guard'),
              up = S.crew.filter(c => !(c.mute > 0) && !(g && dist(g.x, g.y, c.x, c.y) <= 130)),
              acts = ['shield', up.length ? 'mute' : 'shield'];
            if (e.w >= 20) acts.push('call');
            if (e.w >= 30) acts.push('step');
            const act = acts[e.turn++ % acts.length];
            if (act === 'call') {
              ev('call', {e});
              for (let i = 0; i < 3; i++) S.born.push({k: ['red', 'imp', 'gold'][i], w: e.w, d: e.d + 20 + i * 12});
            } else if (act === 'step') {
              ev('step', {e, x: e.x, y: e.y});
              e.d = Math.min(LEN - 170, e.d + 110);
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
        }
        if (e.kind === 'lantern' && !(e.hush > 0) && (e.heal -= dt) <= 0) {
          e.heal = 2.6;
          let n = 0;
          for (const q of S.foes)
            if (!q.dead && q !== e && !q.boss && !q.ally && q.hp < q.max && !(q.burn > 0 && has('dry')) && dist(e.x, e.y, q.x, q.y) < 62) {
              q.hp = Math.min(q.max, q.hp + e.max * 0.22);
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
        e.d +=
          ((back * e.v * LEN) / 1210) *
          (e.haste > 0 ? 1.5 : 1) *
          (e.under > 0 ? 1.5 : 1) *
          (1 + mad(e)) *
          (e.boss ? 0.5 + sl * 0.5 : sl) *
          (e.chill > 0 ? (e.boss ? 0.8 : 0.6) : 1) *
          (e.shield > 0 ? 0.55 : 1) *
          dt;
        if (back < 0) e.d = Math.max(e.loot ? 0 : 5, e.d);
        e.held = 0;
        if (!e.fly && !(e.under > 0) && !K.big && back > 0)
          for (const r of S.ropes)
            if (r.lane === (e.lane || 0) && was <= r.d - 6 && e.d > r.d - 7 && (!e.boss || r.c.f.ropeBoss)) {
              e.d = Math.max(was, r.d - 7 - (e.id % 5) * 3.4);
              e.held = 1;
            }
        if (S.seal > 0 && !e.loot && e.d > LEN - 58) e.d = LEN - 58 - (e.id % 4) * 3;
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
          const n = Math.round(S.hype * 0.15);
          e.loot = Math.max(1, n);
          S.hype -= n;
          e.d = LEN - 6;
          ev('robbed', {e, n});
          continue;
        }
        if (e.d >= LEN - 3) {
          e.dead = true;
          const n = e.boss ? S.voices : Math.min(S.voices, K.big ? 15 : K.tough ? 6 : Math.max(1, Math.round(3 * (e.z || 1))));
          S.voices -= n;
          hushed(n);
          if (e.boss) S.boss = null;
          ev('steal', {x: e.x, y: e.y, n, e});
          if (S.voices <= 0 && pk.has('lastencore') && !S.saved) {
            S.saved = 1;
            S.voices = B.pk.back;
            ev('saved', {});
            for (const q of S.foes)
              if (!q.dead) {
                q.d = Math.max(0, q.d - LEN * (q.boss ? 0.25 : 0.42));
                q.flying = 0;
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
      {
        let low = S.wave;
        for (const e of S.foes) if (!e.ally && !e.loot) low = Math.min(low, e.w - 1);
        for (const q of S.queue) low = Math.min(low, q.w - 1);
        for (const q of S.born) low = Math.min(low, q.w - 1);
        if (low > S.cleared) {
          S.cleared = low;
          ev('cleared', {w: low});
        }
      }
      for (const c of S.crew) {
        if (c.act > 0) c.act -= dt;
        if (c.rush > 0) c.rush -= dt;
        clock(c, dt);
        if (c.big > 0) c.big -= dt;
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
          (pk.has('duet') && c.duo ? 1.15 : 1) *
          (c.rush > 0 ? 1.5 : 1);
        if (c.wait <= 0) {
          const e = target(c, c.A.range);
          if (e) {
            c.wait = c.A.cd;
            fire(c, e);
          } else if (c.A.do === 'thorn' && S.pools.filter(p => p.thorn && p.c === c).length < 5 + 3 * c.A.n) {
            for (let i = 0; i < 14; i++) {
              const dd = 30 + rnd() * (LEN - 90),
                l = i % 2,
                [x, y] = at(dd, l);
              if (dist(c.x, c.y, x, y) > c.A.range || S.pools.some(p => p.thorn && dist(p.x, p.y, x, y) < 20)) continue;
              c.wait = c.A.cd;
              c.act = 0.5;
              c.face = x >= c.x ? 1 : -1;
              S.shots.push({kind: 'lob', c, A: c.A, x: c.x, y: c.y, x0: c.x, y0: c.y, x1: x, y1: y, u: 0, T: 0.45, d: dmgOf(c), f: c.form, thorn: 1});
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
            if (!gone(e) && !q.hit[h].has(e) && dist(q.x, q.y, e.x, e.y) < q.w) {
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
              if (A.r) for (const e of near(q.x, q.y, A.r)) hurt(e, q.d, q.c, A.fx);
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
            for (const e of near(q.x, q.y, A.r)) hurt(e, q.d, q.c, A.fx, q.twice);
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
              if (t === undefined || (A.tick && S.t - t > A.tick)) {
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
            if (q.pays) S.hype += B.pay(S.wave) * 0.8;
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
            if (gone(e) || q.t >= 1) q.go = 2;
            else {
              const ox = e.x;
              e.d = Math.max(10, q.from - 105 * (B.kinds[e.kind].tough ? 0.5 : 1) * q.t);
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
          for (const e of near(p.x, p.y, p.r + 5, 'g')) hurt(e, p.d * 0.52, p.c, {burn: 0.6, chill: p.c.f.sticky ? 1 : 0});
        }
      }
      S.pools = S.pools.filter(p => p.t > 0);
      for (const r of S.ropes) {
        r.t -= dt;
        if ((r.tick -= dt) <= 0) {
          r.tick = 0.5;
          if (r.c.f.ropeHurt) for (const e of S.foes) if (e.held && !gone(e, 'g') && Math.abs(e.d - r.d) < 34) hurt(e, own(r.c) * 1.1, r.c, null, 1);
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
    return S;
  }
  const api = {
    start,
    B,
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
    mapOf,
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
