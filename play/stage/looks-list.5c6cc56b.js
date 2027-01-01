/* Written by tools/looks.mjs, not by hand.
   LOOKS_LIST: the pictures of upgraded fighters that are there. A fighter without a line keeps today's picture.
     cols, rows: the grid. feet: how far down the feet are. size: how much of a box the character uses. tall: the height of the body. face: where the face is, one for each step.
   LOOKS_BODY: the same for today's sheets.
   at: back and belt in every box, 4 numbers of two letters (base 36), in thousandths of the box. 0: nobody to hang something on. */
window.LOOKS_LIST = {
  'look-biseul-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9818,
    'size': 1.1325,
    'tall': 0.855,
    'face': [
      [0.52, 0.348],
      [0.532, 0.337],
      [0.554, 0.344],
      [0.544, 0.335],
      [0.523, 0.332]
    ],
    'at': 'e1d1e7hbd6dme3hpfee6dvi4d4f1edipdvd1dthbe9azejeuebd1dthbdrdmdnhpeue6dti4cyf1e7ipdvd1dphbemavdreqdrd1dxhbdpdmdxhpewe6dpi4d9f1faipdbd1dxhbe9c3e1fxdhd1dxhbcydmdthpe9e6dri4cgf1f6ipd2d1dhhbdpc3e1fxdfd1e7hbdbdmdnhpeme6dzi4djf1eyipd4d1dbhbdvc3dxfx'
  },
  'look-biseul-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9811,
    'size': 1.1752,
    'tall': 0.887,
    'face': [
      [0.525, 0.328],
      [0.522, 0.335],
      [0.538, 0.323],
      [0.545, 0.329],
      [0.547, 0.311]
    ],
    'at': 'dvchdvgxdcd2e2hcfcdoe4hqd3ekdxiddvchd1gxdza8dhe7dxchdtgxd8d2dzhcerdoe9hqdfekdxide4chcugxe4asdfesebchdtgxdad2dvhcf1dodzhqdjekekide6chcugxe2afd8eedqchdogxdjd2dthcerdodjhqdoekeriddcchd1gxdm9edjdddhchd3gxdod2d8hcerdod8hqdmekedidd8chdagxdjbfcwff'
  },
  'look-biseul-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9758,
    'size': 1.2036,
    'tall': 0.908,
    'face': [
      [0.521, 0.296],
      [0.527, 0.303],
      [0.546, 0.315],
      [0.558, 0.299],
      [0.544, 0.278]
    ],
    'at': 'e2bzdxgidvcle2gyg1d7dxhddte3dxi0dkbzdbgid27vehbydvbzdzgidbcldxgyfdd7dthddme3dvi0dqbzd0gidt94dod7dhbzdvgid8cldkgyehd7efhddhe3edi0dvbzd4gidqabd6eedhbzdogicxcldtgye2d7d2hddhe3eoi0dqbzdmgidm9tdkdwd8bzdmgidkcldogye8d7dthde4e3e8i0dmbzdqgid6aidmem'
  },
  'look-bom-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9833,
    'size': 1.0381,
    'tall': 0.783,
    'face': [
      [0.509, 0.389],
      [0.52, 0.384],
      [0.526, 0.391],
      [0.529, 0.395],
      [0.603, 0.39]
    ],
    'at': 'e7e9e9i6dvese5ijf4fbdvixdog3dojgece9dvi6dxcue2gddte9dti6dqesdoijeufbdgixd4g3dgjge4e9dgi6e7cudngcd5e9dqi6d4esdhije9fbdcixcqg3dgjgdte9dai6e9crdjgad9e9doi6d9esdjije9fbdhixcvg3dgjgd9e9dai6dgctdjgcdne9dti6dqesdcijejfbd2ixd4g3dqjgdne9dhi6dndedvgx'
  },
  'look-bom-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9778,
    'size': 1.1073,
    'tall': 0.836,
    'face': [
      [0.503, 0.344],
      [0.547, 0.342],
      [0.56, 0.344],
      [0.56, 0.37],
      [0.553, 0.353]
    ],
    'at': 'ehd8e6hfdvdse1htfgede1i7d2f7drise4d8dthfefbje6fbesd8elhfefdsehhtg8edeci7dtf7dbise4d8e6hfecbpe6fhejd8e6hfe8dsechtg6ede1i7e4f7dmisejd8eahfe4cbe6g2eud8ejhfeadsefhtfreddri7eqf7diisead8eahfe4cbefg2dvd8dzhfdmdsdthtf9edd5i7d5f7e4isdzd8dxhfdrcbdxg2'
  },
  'look-bom-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9817,
    'size': 1.1429,
    'tall': 0.862,
    'face': [
      [0.51, 0.328],
      [0.518, 0.324],
      [0.524, 0.322],
      [0.524, 0.32],
      [0.553, 0.294]
    ],
    'at': 'e4cwe2h7eddhdthmfle2dvi0dbexdkimeacwdzh7dx9zdmdveacwe2h7ehdhdvhmfje2dti0ddexdmimeacwe4h7e2a1dodwd6cwdth7dfdhdqhmeze2dxi0d0exdoimdicwdqh7dma1d6dwd6cwdqh7crdhdthme6e2dqi0bwexdximcpcwe4h7d0avdbeqdbcwd2h7cydhd6hmdxe2ddi0bpexe4imcycwdih7d6bedbfa'
  },
  'look-geon-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9828,
    'size': 1.0684,
    'tall': 0.803,
    'face': [
      [0.558, 0.324],
      [0.556, 0.325],
      [0.55, 0.323],
      [0.573, 0.314],
      [0.603, 0.328]
    ],
    'at': 'dtdxdzhydxehe8ibg3f0dmipcbftdqj9emdxdkhye6c6dtfsdddxe6hydfehebibfdf0dbipckftdoj9dxdxdohydtcgdzg2dvdxe4hydkehebibfqf0dkipd4fte4j9e6dxdthye4cddmfzdxdxe2hydxehe6ibfhf0dqipdbftdvj9dvdxdzhyedd1dzgndvdxebhye2ehe6ibfff0dvipdkfte2j9dqdxdmhye8d1e2gn'
  },
  'look-geon-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9773,
    'size': 1.1315,
    'tall': 0.85,
    'face': [
      [0.537, 0.284],
      [0.548, 0.28],
      [0.551, 0.283],
      [0.557, 0.281],
      [0.579, 0.286]
    ],
    'at': 'drczdhh8e5dkdphngfe4dfi1ctezddime9czd9h8dx91ddcvdhczdhh8e1dkddhnfje4dhi1c7ezdfimdhczd3h8e98yd9crdtczdlh8dxdkdnhng5e4dhi1chezdlimdxczdbh8e791dbcudpczdbh8dpdkdbhnfre4dhi1cfezdvimdjczd3h8ed9zd3dtdtczdph8dpdkdjhneze4dfi1dbezejime9czdfh8dxbcedf6'
  },
  'look-geon-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9792,
    'size': 1.0372,
    'tall': 0.779,
    'face': [
      [0.546, 0.339],
      [0.543, 0.335],
      [0.525, 0.336],
      [0.542, 0.34],
      [0.577, 0.3]
    ],
    'at': 'dze8e3i4djeqdtihflf9djiuchg1dljee9e8dhi4drccdzfudhe8e7i4d5eqdxihezf9dliuclg1djjedne8dji4dpcidzg1dhe8e1i4dleqe9ihfff9dliucrg1dzjedhe8dji4dtcre3gadpe8dzi4dneqdxihfbf9driucrg1e7jed9e8dli4dzc1djfje1e8e3i4ereqe7ihfnf9d5iucrg1dvjedte8dti4e3d0djgj'
  },
  'look-hana-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9816,
    'size': 0.916,
    'tall': 0.691,
    'face': [
      [0.501, 0.447],
      [0.52, 0.452],
      [0.504, 0.45],
      [0.539, 0.449],
      [0.56, 0.462]
    ],
    'at': 'cvfrdkj7d4g7dqjjdogodqjvbmhdd6kccofrdfj7d8dhdxgld6frdqj7ddg7dqjjdxgodtjvbkhdcvkcd2frdhj7d6ece2hgctfrdtj7ctg7dtjjdzgodvjvbbhdd4kcckfrdkj7d8eae6hedkfre8j7e4g7e8jjesgoe6jvc9hddvkcddfrdxj7dqezdxi3d4fre8j7dmg7edjjdhgoezjvcrhdfqkcd6frdbj7d4ezdqi3'
  },
  'look-hana-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9775,
    'size': 1.1223,
    'tall': 0.847,
    'face': [
      [0.513, 0.322],
      [0.516, 0.32],
      [0.518, 0.322],
      [0.517, 0.321],
      [0.544, 0.33]
    ],
    'at': 'd2d1dohacfdmdkhodfe6e4i2bhf1ddiocxd1dbhacvaqczejczd1dmhackdmdkhodve6dxi2bof1d4iod4d1dhhacvancqegcxd1dbhactdmdohoe6e6dki2bvf1dmiockd1d2hacac3e2fxctd1d4hac6dmdmhodve6dki2bzf1dmiochd1cthac4c3cxfxcxd1chhacmdmcmhodoe6cki2cmf1cziockd1cahac4c3czfx'
  },
  'look-hana-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9816,
    'size': 1.1481,
    'tall': 0.866,
    'face': [
      [0.513, 0.311],
      [0.558, 0.313],
      [0.555, 0.315],
      [0.572, 0.305],
      [0.598, 0.303]
    ],
    'at': 'cxcue1h6dgdfdvhke1dzdthzceevdkild3cudph6draddpe9drcuegh6eadfechkf4dzechzdcevdtild1cudvh6dpardvendacue1h6eadfechkerdzekhzdgeve8ildccudxh6dmaddze9dgcueah6czdff1hkerdzdxhzcvevdvilctcue3h6czbee6fadpcudkh6cmdfdxhkdxdzeahzb7evdgilcmcue6h6bvahdked'
  },
  'look-jun-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9808,
    'size': 1.1968,
    'tall': 0.899,
    'face': [
      [0.489, 0.215],
      [0.509, 0.222],
      [0.514, 0.211],
      [0.529, 0.226],
      [0.546, 0.219]
    ],
    'at': 'ddc9dvgre2cvdvh6emdhekhldbedd6i8e4c9dbgrdx8pddcqdfc9dxgrdvcve6h6eodhehhlcvedd6i8ekc9dbgre69ad6dbdkc9e2gre4cvefh6exdhekhlcvedd2i8ebc9dbgrdz9ddddfdmc9dtgrd4cvexh6ebdhfkhld8edd6i8emc9dkgre6asdfeudhc9dkgrczcvefh6eddhf6hldheddoi8ddc9ddgre6a3dde5'
  },
  'look-jun-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.978,
    'size': 1.0966,
    'tall': 0.824,
    'face': [
      [0.494, 0.289],
      [0.512, 0.288],
      [0.506, 0.3],
      [0.512, 0.299],
      [0.539, 0.303]
    ],
    'at': 'dndgdthkdedze7hyfvejdzice3fddgiwekdgdahkekb6dgewdjdgdrhkdrdzdxhyfdejdpicdpfdd4iwecdgdchkeib3dnese3dgdrhkdpdzechyf2ejdxicdxfdd2iwewdgdchkemb8dgexdzdgdnhkdjdze5hyfbejdgice5fdd0iwemdgd8hkdxb3dretdedge3hke1dzdxhyeyejeeicdgfddziwdldge7hkdvbweofm'
  },
  'look-jun-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9821,
    'size': 1.1163,
    'tall': 0.839,
    'face': [
      [0.496, 0.267],
      [0.465, 0.257],
      [0.483, 0.276],
      [0.49, 0.279],
      [0.527, 0.277]
    ],
    'at': 'dndbdzhicqdve7hwehefe5iadvf9dtivdvdbe1hidlaze9erdbdbdnhicqdve3hwenefe9iadpf9dvivdjdbdrhidfaqe7eidldbdthid1dve7hwf6efe7iadvf9e3ivdldbdphidhcde9g5d7dbdjhid7dvdnhwfcefdjiad3f9dpivd9dbdjhidbcddvg5dzdbdzhidtdvdthwfoefd7iad5f9dhivdhdbdlhidxcddzg5'
  },
  'look-niko-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9796,
    'size': 1.0169,
    'tall': 0.767,
    'face': [
      [0.509, 0.386],
      [0.53, 0.384],
      [0.54, 0.377],
      [0.533, 0.384],
      [0.567, 0.389]
    ],
    'at': 'dvefdvi9deeye2imf5fgdxizd7g8dnjieeefdji9dnbkdzf0dcefdsi9dneye2imesfgdsizcxg8dhjidzefdhi9e4bwdgfdd7efdli9dneydqimejfgdsizczg8dljidvefdei9dxbudcfadnefdsi9dqeydsimehfgdlizdvg8dojidoefdni9dsc7dnfodlefdqi9djeydhimeqfgd7izd7g8dzjid9efdti9dlcddjft'
  },
  'look-niko-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9736,
    'size': 1.0975,
    'tall': 0.828,
    'face': [
      [0.517, 0.333],
      [0.514, 0.341],
      [0.507, 0.354],
      [0.509, 0.341],
      [0.525, 0.336]
    ],
    'at': 'ebd9e3hedhdtdxhsfnecdti6dhf6e1iqebd9dphedraldxebedd9e5heebdte7hsghece3i6cvf6dhiqehd9dthedlane1edd3d9edhedddte9hsenece5i6cjf6d1iqdhd9dvhedjbfdtf5c9d9ephed7dte3hsdreceni6c7f6dniqd5d9e1hed3bedvf4cfd9f1hedfdtdzhsepeceti6clf6e9iqczd9dvhedzccdtg2'
  },
  'look-niko-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9818,
    'size': 1.1325,
    'tall': 0.855,
    'face': [
      [0.516, 0.321],
      [0.518, 0.319],
      [0.503, 0.342],
      [0.498, 0.35],
      [0.552, 0.339]
    ],
    'at': 'e4d1dzhbd0dmdzhpese6dki4cyf1dmipe6d1dihbdxaodoeie1d1dzhbd9dmdxhpene6dmi4cqf1diipe4d1dohbdxaqdtekdmd1drhbd5dmdzhpece6dti4d5f1diipe1d1dmhbdzbqdrfkdkd1dthbcudme8hpe4e6dxi4d0f1doipe8d1dkhbe8c3dofxeld1eshbe4dmechpfoe6e8i4dof1dripeud1ejhbdzc3ehfx'
  },
  'look-roan-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9825,
    'size': 1.088,
    'tall': 0.821,
    'face': [
      [0.546, 0.308],
      [0.548, 0.313],
      [0.548, 0.319],
      [0.531, 0.312],
      [0.531, 0.312]
    ],
    'at': 'eddmdxhqdme6dsi4fmepdtihcyfjdoj2e4dmdjhqeba3dmdseddmdthqdte6dvi4fkepdqihd0fjdej2e6dmdfhqeda3dldse6dme0hqdze6dti4faepe7ihdcfjdtj2dxdmdohqe4bndvfcdjdme0hqdse6dxi4esepe4ihdefje4j2dqdmdxhqdmcpe6gedldmdthqdle6e0i4egepdxihdtfje2j2e4dmdthqdscpdxge'
  },
  'look-roan-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.979,
    'size': 1.0468,
    'tall': 0.79,
    'face': [
      [0.531, 0.33],
      [0.557, 0.332],
      [0.549, 0.336],
      [0.562, 0.328],
      [0.582, 0.302]
    ],
    'at': 'e5e1dxhzdseke0icfmf3dyiqd3fvdcjae6e1dphzdub1dbeldhe1dphzdmekdriceyf3dpiqcmfvdcjadme1dkhze0awdcegdje1dnhzdhekdvicfbf3e3iqcufvd8jadee1dhhzdgcke8g4e5e1e1hzekekdpicfxf3dmiqd0fvcnjadne1dshzdkc7dufqe3e1dvhzegekduicfgf3duiqd9fvdmjae1e1dxhze5cxe0gh'
  },
  'look-roan-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.978,
    'size': 1.0975,
    'tall': 0.828,
    'face': [
      [0.55, 0.302],
      [0.552, 0.301],
      [0.552, 0.316],
      [0.561, 0.326],
      [0.599, 0.29]
    ],
    'at': 'e7dde3hidddxdthwfsehdpiadbfbdxivebdddvhidlbqdjfgdzdde1hid6dxdvhwfiehdriaddfbdvive3dddthidfbrdnfhe3dde1hidddxe9hwf4ehe7iadffbe9ivdvdddjhidzc4drfudvdddphidndxdthweqehdziadnfbebivdpddd6hidxcgddg6dldde7hidxdxdthwf2ehdviadjfbehivdfdddzhidtcge3g6'
  },
  'look-siwan-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9824,
    'size': 1.0975,
    'tall': 0.828,
    'face': [
      [0.536, 0.315],
      [0.55, 0.316],
      [0.543, 0.322],
      [0.546, 0.307],
      [0.593, 0.314]
    ],
    'at': 'eldhdvhndre1dvi0fweldmiecwffdtizehdhdkhnecbgdrf6dxdhe1hndme1dri0fceldoiecwffdmizdrdhdohndmb4doeudidhdxhndme1dti0f8eldoied0ffdzizdidhdmhndobjdmf9dfdhe2hndbe1e2i0f5eldviedbffe6izd5dhdvhndmbqddfge6dhechneae1eai0frele6ied5ffesizdtdhdohndzc3difu'
  },
  'look-siwan-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9824,
    'size': 1.0975,
    'tall': 0.828,
    'face': [
      [0.543, 0.315],
      [0.528, 0.316],
      [0.532, 0.32],
      [0.542, 0.317],
      [0.58, 0.311]
    ],
    'at': 'ejdhdvhndve1e1i0foeldkiecqffdzizejdhdmhnehbcdtf2egdhdxhndve1dzi0fdeldriecuffdtizecdhdihnegcadog1dmdhdzhndbe1dxi0ereldoieckffdgizdzdhdchne3c1dkfrdcdhe3hndpe1e4i0eyele3ied5ffehizczdhdvhne1bxdtfnejdhe1hnege1dzi0fmeldiiedrffeaizdvdheahne3ckecgb'
  },
  'look-siwan-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9777,
    'size': 1.1122,
    'tall': 0.839,
    'face': [
      [0.547, 0.302],
      [0.539, 0.296],
      [0.542, 0.311],
      [0.598, 0.311],
      [0.598, 0.332]
    ],
    'at': 'efd6e1hdefdqdthrfteadvi5ddf5d3ire1d6dnhde1bje3fbe5d6drhdefdqdphrfteadri5dff5d3ire1d6djhddvbndvffdpd6dphddxdqdrhrfpeadti5cvf5d3irdxd6dhhddlbhdpf9eld6e5hddvdqd9hrg2eae5i5e9f5edireld6e1hddnc9dtg0dzd6e1hddzdqdzhrfpeadri5f9f5ejirehd6dlhde5c9dvg0'
  },
  'look-sori-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9775,
    'size': 1.1213,
    'tall': 0.842,
    'face': [
      [0.531, 0.343],
      [0.552, 0.329],
      [0.546, 0.334],
      [0.561, 0.336],
      [0.574, 0.329]
    ],
    'at': 'drd4drhcd9dodzhqe1e9dvi4ctf3dqipdvd4dohcdoc6dffze1d4dthcdvdodrhqeke9dri4d2f3d8ipdvd4dkhcdqc5difye4d4e8hcdtdoedhqf2e9dti4d2f3dbipdvd4dqhcdtc6dqfzdrd4e4hcdmdodthqf4e9dii4d4f3dxipdmd4dohcdoc6dofzdtd4dvhcdfdodvhqf2e9dki4cmf3dxipdzd4dihcdxb4dkew'
  },
  'look-sori-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9762,
    'size': 1.1854,
    'tall': 0.89,
    'face': [
      [0.552, 0.306],
      [0.55, 0.315],
      [0.552, 0.311],
      [0.554, 0.3],
      [0.528, 0.302]
    ],
    'at': 'ebcad7gqcvcvdjh5epdhd7hkcfedd3i7dtcad3gqdtapcpepehcadfgqd3cvdhh5erdhdthkctedczi7edcadjgqe3b0dlf0elcadbgqdncvdnh5fddhdnhkd3edddi7ebcadlgqedaadneaehcaddgqdrcvdhh5fldhdjhkbseddni7dzcadjgqdrbadxfbdncadfgqelcvdnh5fndhdlhkd3ededi7dxcadfgqepbae5fb'
  },
  'look-sori-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9754,
    'size': 1.0148,
    'tall': 0.762,
    'face': [
      [0.54, 0.397],
      [0.537, 0.389],
      [0.532, 0.394],
      [0.558, 0.395],
      [0.58, 0.395]
    ],
    'at': 'e6eee6i7dvewe3ikf7ffe0ixcvg6djjgdyeedri7e0chdsfxe6eee3i7drewe3ikf1ffe0ixctg6dmjgdxeedsi7dydke3gze3eedyi7drewe1ikfbffdrixcwg6dojgdgeedhi7dvd8dygoeheee1i7e3ewduikfsffdpixd5g6dhjgdseedri7dycrdyg7f1eeeei7e9ewdxikg6ffduixddg6djjgdyeedxi7e4dke4gz'
  },
  'look-taeon-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9816,
    'size': 1.1472,
    'tall': 0.862,
    'face': [
      [0.517, 0.274],
      [0.516, 0.27],
      [0.519, 0.264],
      [0.529, 0.257],
      [0.526, 0.252]
    ],
    'at': 'etcxe6h8dtdhdxhmfve2dmi1cvexdkimegcxdrh8e1awdiese1cxe3h8dpdhdvhmfie2dci1ceexdpimdxcxdrh8debcdef8dvcxe8h8dtdhekhmfre2e1i1deexdzimdicxdvh8dabxdvftdrcxe1h8drdhe6hmg1e2dpi1dvexdvimdccxe1h8dabde3f9dvcxdph8dedhdmhmeze2e1i1diexekimdicxdph8dtbbdrf7'
  },
  'look-taeon-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9823,
    'size': 1.1015,
    'tall': 0.827,
    'face': [
      [0.504, 0.303],
      [0.523, 0.303],
      [0.533, 0.294],
      [0.573, 0.305],
      [0.591, 0.276]
    ],
    'at': 'codidghnd9e2dti1czemdoifc7ffdrizdodidihndeb3dretcxdid9hndve2dei1dkemdcifcdffd7izdpdidmhndebmdrfcd5did7hnd7e2dmi1deemdxifc7ffdgize6didmhndrc9e3fzerdie8hndte2e8i1f4emegifdoffe6izf8didzhneec6dgfwf6dieahnete2e8i1fremerifecffelizfcdieahnencldxgb'
  },
  'look-taeon-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9788,
    'size': 1.0548,
    'tall': 0.792,
    'face': [
      [0.51, 0.328],
      [0.537, 0.327],
      [0.529, 0.319],
      [0.543, 0.304],
      [0.58, 0.306]
    ],
    'at': 'drdzdrhyd6eidxibf3f1dmipcyfudkj9ehdze1hye8d1dvgldbdzdqhyd2eidtibeof1dmipcpfuddj9dxdzdrhydqcydhgidodze1hydmeie1ibfff1dxipdmfueaj9e2dzdxhydzcoe2g8dxdze4hye1eidqibflf1d9ipdvfue2j9e1dzdthye4ctdtgddkdzdmhydxeidbibeuf1d4ipdffudrj9dmdzdfhydtckefg4'
  },
  'look-tiger-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9751,
    'size': 1.2364,
    'tall': 0.92,
    'face': [
      [0.675, 0.522],
      [0.666, 0.531],
      [0.69, 0.516],
      [0.663, 0.523],
      [0.663, 0.523]
    ],
    'at': 'e9bre9gdd9cde0gse9cze7h7dsdwe5hvd4brehgddj8we7d1e2bre7gdd4cde0gsejczfch7d9dwe5hvd2brejgddn96eedbdnbre0gdd2cde0gseqczeyh7d4dwe0hvdgbrecgddj9ee5djdnbrdxgdcncddlgse9czehh7d2dwdshvdgbrecgddb95dxdad9brdsgdcicddngsdgczdvh7d4dwdvhvd2bre7gddg91e0d6'
  },
  'look-tiger-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.977,
    'size': 1.0709,
    'tall': 0.797,
    'face': [
      [0.618, 0.587],
      [0.618, 0.593],
      [0.618, 0.608],
      [0.625, 0.6],
      [0.629, 0.481]
    ],
    'at': 'ekdvedhucweedxi8egexe3ilcufqe3j5dxdvemhuebaye3eke3dvedhucoeedvi8dvexe9ild4fqe1j5dzdve1hue5b4e7epe1dve9hucseedri8euexf6ild2fqdzj5efdve9huefbjesf4dddve3hucieee7i8eoexfgildcfqefj5e5dve3hueic9f0fud2dvdchucyeedti8f8exf2ildnfqe1j5dzdvdphuesaweweh'
  },
  'look-tiger-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9763,
    'size': 1.1141,
    'tall': 0.829,
    'face': [
      [0.625, 0.567],
      [0.635, 0.566],
      [0.636, 0.564],
      [0.693, 0.557],
      [0.642, 0.549]
    ],
    'at': 'dzdbe7hgcddvdghudzeeeci8chf8e1itdvdbewhgdxaveeeldcdbe5hgc2dvdnhudveeeki8clf8dzitdzdbdxhgdtaseeeidgdbdzhgd2dvdnhue5eeewi8daf8e1itdidbe5hgdtbmeefde1dbe7hgdldvdxhueceeffi8dlf8e1itdtdbe7hgdtb8eeeyd4dbd2hgd8dvdchudzeeeqi8dgf8dritdtdbe3hgdpb3eaet'
  },
  'look-yul-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9821,
    'size': 1.1163,
    'tall': 0.839,
    'face': [
      [0.517, 0.32],
      [0.522, 0.322],
      [0.508, 0.323],
      [0.522, 0.319],
      [0.521, 0.309]
    ],
    'at': 'eddbdohidfdvdthwf7efdoiad3f9dfive9dbdahie7bbd8f2eidbdzhidvdvdvhwetefdoiae0f9daivekdbdfhie9bfddf7efdbe9hie9dvdzhwfeefdsiae6f9dqiveddbdthiebc8dqg0emdbeihie9dve0hwfcefdviae7f9e4ivefdbe7hie7cdedg5efdbe6hiefdvdthwfjefdmiadtf9dvivdqdbdzhie9cddxg5'
  },
  'look-yul-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9804,
    'size': 1.2203,
    'tall': 0.917,
    'face': [
      [0.521, 0.257],
      [0.518, 0.252],
      [0.527, 0.259],
      [0.527, 0.271],
      [0.543, 0.242]
    ],
    'at': 'eibydxgjdhcke0gzfed6dxhedle3dmi1edbydsgjef9cdsdge6bydzgjdlcke0gzf5d6dvhed3e3dsi1dzbydvgje691dtd5dxbye0gjcyckdvgzewd6dqhecne3dmi1e0bydlgje69gd6dkdhbydvgjdjckdsgzepd6cwhed1e3doi1e2bydlgje490dad4dfbye2gjdfckdjgzeid6d1hecwe3dsi1dlbydsgjdoafdjej'
  },
  'look-yul-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9787,
    'size': 1.0593,
    'tall': 0.796,
    'face': [
      [0.52, 0.351],
      [0.514, 0.371],
      [0.543, 0.369],
      [0.56, 0.356],
      [0.559, 0.329]
    ],
    'at': 'dtdxdzhxd0egdtiaf6ezdxind0fsdzj7ehdxdvhxe8b1dvemdhdxdthxcoegdtiafdezdzindbfsdfj7ebdxdzhxe4cedzfzcvdxdvhxdbegdxiae4eze2incrfse2j7dkdxdkhxdtd1dqgmdkdxe2hxdkegdqiaezeze4indmfse6j7eddxdohxe4cudxgfe8dxe2hxdvege6iafmezdtindzfsevj7ebdxdvhxekcde8fy'
  }
};
window.LOOKS_BODY = {
  'biseul-1': {
    'tall': 0.587,
    'at': 'dqdedigcdqdhdigedqdkdiggdqdodigidqdkdiggdqdhdigebredcph0b5drbmgldkelc5h5e5etcghbe3ffewhqdqdedkgce2e8degxdweadagyegclduf3eibwdxe9egc6dwekdwe7dagwcce1bkgtc0e3c5gwble2bzgvbee2bsgvbee2blgvbge2b1gv'
  },
  'biseul-2': {
    'tall': 0.613,
    'at': 'dtcwdvfydtcxdvfzdtd2dvg2dtd4dvg4dtd2dvg2dtcxdvfzczdqdtgjcwd4d9g4ede1d1gqexe6dcguf0eyg2hedqctdsfve4dqdqgle4dqdsglegc0e0eoeib7e2doefbjdye2e4dpdqgkc8djbpghc0dmbzgkbndlbvgibgdkbogjbgdmbegkbedjbggh'
  },
  'biseul-3': {
    'tall': 0.658,
    'at': 'dnc9dffjdocbdffkdncfdffndncjdffqdncfdffndocbdffkdnd4dkg6dec2dtfbfqdeerg7gkdkfkgbhoegiigye1cedtfmeccie1fqeicie4fqetaweadoena3e9cserb2e2duejcie2fqb4cuavg0b2ctatfyajcxaug2amcwb2g0b2cxbig2b5czazg3'
  },
  'biseul-demon': {
    'tall': 0.705,
    'at': 'dnbidkf1dnbldkf3dnbqdmf6dnbtdmf8dnbqdmf6dnbldkf3cobyd9fbd0bud6f8eocdd5flfccmdrfreecwfjfydnbidkf1c1bqbqf6c6btbvf8eqacefdlen9pe9cueo9idzcjcbbxbwfcbjc7befkbbc6bhfjadcbbcfm9xccb2foa5cfb1fqbqcfbvfq'
  },
  'biseul-god': {
    'tall': 0.737,
    'at': 'e3aqdqeee3atdqege3aydqeje3b1dqeme3aydqeje3atdqegdxb8dpesdrb0duenfmc2eafdgac3esfcgbcgg3fne2axdqekd4b6clerd6b6cmerdl9ccycjd990d1c1dg9od5ctd6b7cmes9wbka7f39mbka0f39ybmaif4a1blarf3aabnawf59ybka8f3'
  },
  'biseul-robot': {
    'tall': 0.711,
    'at': 'e0bddlexe0bhdleze0bldlf2e0bpdlf5e0bldlf2e0bhdlezcsb8cgesceb0c4engfbregf5h2c1f3fcgacrhafudybfdkeydobcdgevdobcdieves9ce9caer8we7bnep9ee3c8dpbddkexbxbic6f3bnbkc5f4bfbpc5f7bebscdf9bnbucffabublcbf5'
  },
  'bom-1': {
    'tall': 0.587,
    'at': 'e5dgdbgde6dhdcgee5dmdbghe5dpdbgje5dmdbghe6dhdcgedqdsdogmdqdhdmgefce8drgxfke8dzgxf5exekhee5dedcgcdce6d4gwdae4d4gveaboe3e3edb3e5dfe9bkdvdzdce4d4gvcce2c4gvc1e5c0gxbye5c9gxbze8cfgzbye5cagxbqe5bygx'
  },
  'bom-2': {
    'tall': 0.618,
    'at': 'e0cyd9g1e0czd9g2e0d4d9g6e0d7d9g8e0d4d9g6e0czd9g2e0dae7gae0cye2g1fkdqe4glftdqedglflejfdh5dzcvd6fzd3dnd0gjd6dld1gienb0ecdkeoafefcxemaye7did8dld1gickdgcjgfc6djccghc3djcrghbydnclgjc4djcpghbrdjc9gh'
  },
  'bom-3': {
    'tall': 0.658,
    'at': 'dxcad5fldxcdd5fndxcid5fqdxckd5frdxcid5fqdxcdd5fndrcndwftdtcadtflfgd4dog6fnd4dwg6fae0engsdxc7d5fid4czcyg2d6cycyg1eda8e6cyef9pe5cbeba6dvcvd3czcxg2cocyclg3cbd3ceg6c4d3cpg6c7d6csg9bxd5chg7bud3c7g6'
  },
  'bom-demon': {
    'tall': 0.7,
    'at': 'd0bhcqezd0bjcqf0d0bncqf3d0brcqf5d0bncqf3d0bjcqf0ddc5d5fhddbtd0f8d0ckbqfrddckc5frcld9cbg9d0bpcuf5d3cid8fqdacfdofodp9qdnchdv8zdqbndy9fdnc7d5ciddfqbzcbccfmbuchcffqbfcmcffubmcmcqfubnclcnftbfclcaft'
  },
  'bom-god': {
    'tall': 0.737,
    'at': 'djaye5emdib1e4eodib6e4erdib9e4eudib6e4erdib1e4eodlbcdxevdmake5ebdpcbccfke6cgcofncacrcbfvdiaxe4ekcqb4cseqctb4cueqct8hcuc4ct8hcuc4ct8hcuc4czb2czepbwbec6ezbmbebxezb9bjc3f2bbbjcjf2b5bjcif2bobgbzf0'
  },
  'bom-robot': {
    'tall': 0.711,
    'at': 'dlbfdieydlbidgf1dlbmdgf4dlbqdif6dlbmdgf4dlbidgf1dpcae6fldgbbe6ewgfd1eng3ghd6etg7fydkfxghdobjdif2cybgd4f0cwbgd4f0cw8td4cdcw8td4cdcw8td4cdczbgd5f0cycfdjfqcfcfd7fqbucjd6fsbscjdafsbncjd9fscacccwfo'
  },
  'geon-1': {
    'tall': 0.584,
    'at': 'cudgcygdcudjcygfctdmcyghctdpcygjctdmcyghcudjcygfc0djbpgfbudbbogae0egcuh2euemdbh7fpevg6hecsdhcvgebwdebjgcbzdgbogde8c4dseoe9bldcdye6byd8ecc2drbtglcje2c5guc8e4c5gvc0e9c0gzc2edc5h2c5edc8h2c7e7bwgy'
  },
  'geon-2': {
    'tall': 0.618,
    'at': 'e0cye2g1e0cze3g2e0d4e2g6e0d7e2g8e0d4e2g6e0cze3g2f6d1etg3ewcweng0gfdxewgph1e4f7gvggeeh4h2dwczdwg2cucucgfxcucvcefyecbadrdwe9avdddae8badfdrd1d1cog3cqdociglcbdoc9glbvdvc7gqbre0c1gubve0c8guc5drc5gn'
  },
  'geon-3': {
    'tall': 0.658,
    'at': 'dqc9dvfjdqcddvfndqcidvfqdqckdvfrdqcidvfqdqcddvfne9c9dsfje2bydufbd2dbbogadtdkbygggqdsgzgmdocbdufkbxc3bhffc0c4bmfgedapdqdmeea6dkcvedahdmd7c0chbofpcud0ceg4cnd0cig4c9d8cfgac6decegecbddchgdchd5c6g7'
  },
  'geon-demon': {
    'tall': 0.705,
    'at': 'dsbhdkezdsbkdlf1dqbpdjf5dsbsdkf7dqbpdjf5dsbkdlf1ejbse8f6ecbsdzf6fic7dmfggccddxfkdwcveofxdtbhdlezchbwbyfbcibwbyfbcw9vbycpd099boc1cz9ebqc8cibwbyfbd5c1cifgcsc4chficac4cjfic0c3cjfhc1c4cqficnc4cffi'
  },
  'geon-god': {
    'tall': 0.737,
    'at': 'dqazdmendqb2dmeqdqb7dmetdqbadmevdqb7dmetdqb2dmeqe4b2e4epe4b0dueofcbtdlf8ftc0dufcezcmg7fsdob0djeobpb8boesbpb8boese996e7c7ej8me7beee8te6bpbob8bmesbzbpc9f7bwbqcgf8bpbscif9bxbqcyf8c7btdefac4bpcif7'
  },
  'geon-robot': {
    'tall': 0.711,
    'at': 'chbfcteychbictf1chbmctf4chbqctf6chbmctf4chbictf1d1bgdbf0cpbbcxewddckbefre7ckbxfreudag7gacebccrevatb3afepasb3afepdga2cvd3do9kcqcfdo9mcrcib1bjatf0bqbybkfeblbybhfeb5c6bjfjboc7bzfkboc9bzflbnc9blfl'
  },
  'hana-1': {
    'tall': 0.587,
    'at': 'dedhdugededkdughdedndugjdcdqdugldedndugjdedkdughdidge3gddcdhdvgefiecf6gzg7effgh1fueifmh3dbdhdtgecfdnd6gjcgdvd3godxbsexe7e2bdf4dme5bif7drcme1ddgtcue9dygzcpece0h1cpeke2h6cnehe2h4csehe6h4d2ede7h2'
  },
  'hana-2': {
    'tall': 0.616,
    'at': 'd3cxdeg0d3d0deg2d2d5ddg5d1d6deg6d2d5ddg5d3d0deg2d2czdkg2czd1dcg3f7dxeegpfve0eqgsfne6f9gwd0czddg2c6d4cvg6c8dbcvgadkb7ebdrdoapemd3draweodacedkd5ghd2dre4gncqdwdvgqcpe2dwgucoe1dwgtcre1e2gtd2dye5gr'
  },
  'hana-3': {
    'tall': 0.658,
    'at': 'drcae7fldpcde7fndpcie7fqdpcke7frdpcie7fqdpcde7fndqc8ecfhdic8ecfhg7d7fug6gudbg8g9g2dfg1gbdrc9e7fjdjcfd8fodncndcfteqabemd1ex9tf5cdf39zflcjdqcvdifzdpd4egg6dddae7gacwdgdzgfcrdfdzgecudfe3gededbe8gb'
  },
  'hana-demon': {
    'tall': 0.703,
    'at': 'dfbjdtf2dfbldtf3dfbqdtf6dfbtdtf8dfbqdtf6dfbldtf3eebhf0ezeabheuezekcedzfmfbcoebfte2cmdvfrddbgdteyckbod9f5cmbrdcf7e69kfbched90fibpei94fnbucqc7ddfid4ceegfpcxcee5focfchdyfqcgcldzftcxclejftd5cgejfp'
  },
  'hana-god': {
    'tall': 0.734,
    'at': 'cpb0d6eocpb2d6eqcpb8d6eucobbd6ewcpb8d6eucpb2d6eqeaaxevemd2avduejeebjdbezf1brdqf5cobwcbf8cpayd6emc5b7d7erc5b8d9escp9adxc9cy8oedbdd08pedbcc8bfdkeyd4c0eifeczc2egffcwc3ecfhcuc3effhcsc3edfhd3c5ejfi'
  },
  'hana-robot': {
    'tall': 0.711,
    'at': 'c9bfcyeyc9bicyf1c9bmcyf4c9bqcyf6c9bmcyf4c9bicyf1bubjbwf2bjb2bzeqdobzclfbe1c8cqfhf1cuf6fxcab9d1etbqbtccf8bqbucef9db9udgcod98udfbkda92djbpbqbucef9dgc6eifjdac6erfjcyc0effed2bzerfdddc0ewfedic6etfj'
  },
  'jun-1': {
    'tall': 0.584,
    'at': 'dvdge9gddvdhe9gedvdme9ghdvdpe9gjdvdme9ghdvdhe9gedye8e8gxd9d4ekg6ewfgewhsh8fggphsb4ewbfhddydde9gbd5dhdaged8dhddgedic4dgeodnb7dfdkdmcodmf7d1dmd6ghcddqciglc1dqcfglbwdpc9gkc1docugkc5docsgkc6dqchgl'
  },
  'jun-2': {
    'tall': 0.618,
    'at': 'd0cyd8g1d0d1d8g3d0d6d8g7d0d7d8g8d0d6d8g7d0d1d8g3cydmdvghd8cvebfygcepfwh9f5eoeoh8dieoeeh8d6d1deg3cjd4c9g6ced6c8g7e7bcdidue7andid2e8b9dhdscad6c4g7cndebygec4dfbpgebxdhbxgec3dicgggcbdgcfgdcbdobwgl'
  },
  'jun-3': {
    'tall': 0.658,
    'at': 'dfcae0fldfcde0fndfcie0fqdecke0frdfcie0fqdfcde0fndpd4eug4dsbxfcfaf6e8etgxf3dyepgreidmeqghdic2e3fdctcccvfmczccd0fmddb0dgdwdm9ydicndsbgdkeccwcccyfmcuckcjftcackc9ftc4cjc5fscacmcwfucgckcqftcjckcift'
  },
  'jun-demon': {
    'tall': 0.703,
    'at': 'dmbeduewdmbhduezdnbmdvf2dnbpdvf4dnbmdvf2dmbhduezdqc7eofidwbgf1f0ejd4fog4fzd8ggg7g4dih4gfdobadwetczc1d0fecxc1czfedla9dgd9dt9edbc3dka3dad0cxc1czfedjc4d5fidec4dafid8c6ddfjdkc6dyfjdmc6dnfjdkc4dbfi'
  },
  'jun-god': {
    'tall': 0.737,
    'at': 'crazdaencrb2daeqcrb7daetcrbadaevcrb7daetcrb2daeqdzbpe4f4deaieoe8fxcbgrfiggcjh6fnegcleufqcpaod5edcvbgd0f0csbgcsf0dr9idtcje786dxb1e09hdwcdcwblcyf3cgbmbzf4c6bjc1f2bkbqbzf6btbpcaf7bxbmc6f4c9bkbvf3'
  },
  'jun-robot': {
    'tall': 0.711,
    'at': 'd6bfdieyd6bidif1d6bmdgf4d5bqdff6d6bmdgf4d6bidif1dwbxenfcdjazesengycyezg1gzd3f7g4fjdaglgad6bgdif0bxbpc0f5c6boc7f5dta2dmd5dy91dubxdsa7dqd8ccbqc5f6cebwc1fdbxbwbsfdboc3cdfhc4c4cyficic3d6fhcjbvc3fb'
  },
  'niko-1': {
    'tall': 0.587,
    'at': 'e0dhdigedzdkdighe0dndigje0dqdigle0dndigjdzdkdighdqe5dxgvdregewh2flejewh4gzeufzhcfpetfshbdzdhdgged8dtd2gndadtd2gne0bxdmeae0bkdodxdyc7dmejdcdtd4gnd7e8dtgzcve9dmgzcveadmh0cbe8d4gxc0dzcsglcze9dqgz'
  },
  'niko-2': {
    'tall': 0.618,
    'at': 'dscyd9g1dsd1d9g3dsd4d8g6dsd7d8g8dsd4d8g6dsd1d9g3dwdkdmggdvdkdkggfmdveegoi0e3gmgtg9eagkgydscxd9g0d5d9d2g9d5d9d2g9dobjdie5duaudrdddybvdsehdgded9gcd8d9digbcwdbdcgccvd9dqgbcrd9djgbckdbddgcd3dbd9gc'
  },
  'niko-3': {
    'tall': 0.658,
    'at': 'e1c9dafje1ccdafle1chdafpe1cjdafqe1chdafpe1ccdafldlcvd5fyedcvdxfygad3ezg4iadegsgcfsdxgegpdyc9d8fjddckcxfrdfckd0freeasdydhemagdyd3ekaxdydkdpcvd3fye5cydwg3dtd0dkg4dgcydlg3cqdbdfgccqd9dcgbdedbdlgc'
  },
  'niko-demon': {
    'tall': 0.703,
    'at': 'dzbjdkf2dzbldkf3dybrdjf7dzbudkf9dybrdjf7dzbldkf3dtc1effedwbze5fdegccd3fmesccd9fmdgd1dzg3dybjdjf2dbbzddfbddbxddfadfadcwdadha3cvctdiafczd9dobzdifbduc3dzfhdmc7dxfkdicbe7fmdkcbeofmddcbe5fme8c9e9fl'
  },
  'niko-god': {
    'tall': 0.737,
    'at': 'diayd8emdib1d8eodgb6d8erdgb9d8eudgb6d8erdib1d8eodmb9eletdmb9eletdebscbf6dtcacifjcucecyfmdfayd5emdfbcdsewddbddrexe59ne3cre69idzcje99ydycydkbcdgewdtbye2fedlbwdvfdd9bwdnfdd9bsdzf9d1btdjfadqbsdzf9'
  },
  'niko-robot': {
    'tall': 0.711,
    'at': 'dcbfcpeydcbicpf1dcbmcpf4dcbqcpf6dcbmcpf4dcbicpf1cmbmchf4dbbkd1f1gkc2eefdhfc2fdfdfhckftfpdcbfcpeybybkbsf1c1bkbtf1doa8cyd5ds9pd1cldoa6czd2c6bjbtf0crbucjfacfbucofac0bzcufdc5c0d2febmc0ckfecubucofa'
  },
  'roan-1': {
    'tall': 0.587,
    'at': 'd2dhcoged2dicogfd2dncogjd2dqcogld2dncogjd2dicogfdldqd9gjdddgd2gcfbedech0fyeiewh3gaengsh6d2dfcogdczdpczgkczdpcygkdsc6doeoe0bddxdtdxcgdzf1d3dpd0gkd4dld9gicidocvgkcedncwgjcidod7gkcqdpddgmctdod1gk'
  },
  'roan-2': {
    'tall': 0.618,
    'at': 'dpcyd4g1dpczd4g2dpd4d4g6dnd7d4g8dpd4d4g6dpczd4g2e3d4e2g3e2cwe5fydxdvchgmeke0d1gpgbe4gngtdscvdcfzd5d7czg8d6d6d0g7dybjdse7e6andyd7e3btdxeiddd6d2g7czd2cqg5ced6chg9c7d4clg6ced4cvg6cmd5d3g7cpd4cqg6'
  },
  'roan-3': {
    'tall': 0.658,
    'at': 'dycadffldycddffndycidffqdyckdffrdycidffqdycddffndfccd9fmdkcadkflerd9dag8f0dfd6gbgrdogxgidyc5dhfhdkccdcfldjccd6flemahebd9eg9se2ciekale6dcdqceddfmc5ckc1ftbocnc1fvbscncgfvbzcncifvbzcncifvc5cpc7fw'
  },
  'roan-demon': {
    'tall': 0.705,
    'at': 'djbid2f1djbld2f3dibqd1f6dibtd1f8dibqd1f6djbld2f3djbiczeyd7bocrf3escecufkg4cke8fpelcvetfxdjbad2evcpbocff5clblcif3da99cxc5d88hctbbda9ectc8cobjcgf2chbvchfbbybycefebdc6bvfjbtc6ckfjbrcbcmfmbwc4c7fi'
  },
  'roan-god': {
    'tall': 0.737,
    'at': 'dlazd9endlb2d9eqdlb7d9etdlbad9evdlb7d9etdlb2d9eqepbdewexenb0eueogdc0epfcfxc9ebfhfuccgdfjdjaxd6emcsb5cxesczb5d1esdn9bd6ckdo7zdgazdm8ydgc2d2b5d2esc9bccqeybsbacqexbrbccveybtbcd0eyc3bddaezc4bacqex'
  },
  'roan-robot': {
    'tall': 0.711,
    'at': 'dubfdfeydubidef1dubmdef4dubqdef6dubmdef4dubidef1e7c2f6ffdlbbeqewercud3fxf8czdeg2godagigadobgd9f0d1bwcgfbcwbvcif9dv9jdycgdz8rdzbme59oe6cjcuc1cafdcvc0ckffcjc1cgfgcic0csfecbc2cwffcbc0czfecobycdfe'
  },
  'siwan-1': {
    'tall': 0.587,
    'at': 'didgd1gddidhd1gedidmd1ghdidpd1gjdidmd1ghdidhd1gec7dpbtgjc4dpbogjepe0cwgrfle0e3grh0eihrh3dhdgcygddsdfdkgddsdfdkgddycadiexe2budde8e4c5deemdzdpdogkcudwcmgqcmdxcygrc7dzcjgscbdxclgrckdzcngscvdycegr'
  },
  'siwan-2': {
    'tall': 0.616,
    'at': 'dycudafxdxcwd9fydyd0d9g1dyd4d9g4dyd0d9g1dxcwd9fydcd9dag9cycld0fsebdyccgrf6e9d2gyg7ebh2gze1cvddfzdxcodkftdzcqdpfveeb8dnduecamdqd4ehb8dsdqdzcydog1cmd6c0g9ccd6c2g9bjddbugdbtdbcigcbyddcfgdc7d9bmgb'
  },
  'siwan-3': {
    'tall': 0.655,
    'at': 'djc6d0fgdjcad0fjdjcdcyfldjcgcyfndjcdcyfldjcad0fjctcjclfpc1chb5foescvczfyfmcwdng0fndjg3gfdkc5d1ffdpc0dmfcdrc2dofddob0d3dwdwadcyczdzand2dcduc6dofhd3cocsfvcucmcvfucmcjcvfscmcmdafud3codhfvd4cpctfw'
  },
  'siwan-demon': {
    'tall': 0.705,
    'at': 'cmbibmf1cmblbmf3cmbqbmf6cmbtbkf8cmbqbmf6cmblbmf3cebuc7f8bwbcbmevdwcbblfke5cjbnfpd4d8ctg7cmbibmf1bybvbqf9c1bvbtf9bfadb7ddbp9mb4cibvafb1decbbwbqfbamc1a8fgadc1acfg9fc49rfiacc6b0fjagc6avfjamc1aefg'
  },
  'siwan-god': {
    'tall': 0.737,
    'at': 'cbazbuencab2bueqcab7buetcababsevcab7buetcab2bueqdbasclejcwasc2ejdnbzbufdeec5cbfhdccod6fuc9awbrelctbbd9eucvbbdaeubk99cvcabs8rcybkbu8sczbmcnbsdbf6clbnd6f5c5bnd1f5bpbzd0fdbnbvd5fbbnbud9fabwbpcff7'
  },
  'siwan-robot': {
    'tall': 0.711,
    'at': 'dgbfczeydgbiczf1dgbmczf4dgbqczf6dgbmczf4dgbiczf1c5bwd9fbczbge0f0e0cnd0fteqcvdofzf8cofufudgbdd0excxb3ddercxb3dderdx9de0cbdz9ee4cdds9hdpcgd8bfdgeyd7bqd5f8cubqcyf8cgbtd9facibtddfacpbtdifad5bsd5f9'
  },
  'sori-1': {
    'tall': 0.584,
    'at': 'cydgcrgdcydhcrgecydmcrghcydpcrgjcydmcrghcydhcrgedndee7gcdndge6gdfoe3f1gtg7e8fhgxgee9gcgyd3decwgcchdmccghcidpcagje2cbdrese7bhdxdve9che1f1cndqccglcbe2crgvbue8cegzbpe7cigybse7cogyc0e5cugwc7e7cqgy'
  },
  'sori-2': {
    'tall': 0.618,
    'at': 'd5cyczg1d5czczg2d5d4czg6d5d7czg8d5d4czg6d5czczg2dtcteefwdvcueefxfidiekgeg1dnf0ghgndngfghdecud6fxcid0cag2cld3cbg4e0bkdme6e9aodxd6e9brdyefcqd5cfg5cedfcsgebvdncegjbqdnckgjbsdncrgjbydncxgjc7dncsgj'
  },
  'sori-3': {
    'tall': 0.655,
    'at': 'dqc9defjdqcbdefkdpcfdefndpcjdefqdpcfdefndqcbdefkehc3f2feehc5ezfff2cudyfxfed0e8g1hod1hcg3dxc3dmfedacgdafpddcidbfqejawecdoex9yeocnetb2eqdxdfckdafrcqcvd4g1c7d3cvg6c0d3ctg6c5d3d4g6c5d3d2g6cld3d7g6'
  },
  'sori-demon': {
    'tall': 0.705,
    'at': 'cmbhc4ezcmbkc4f1cmbpc4f5clbsc2f7cmbpc4f5cmbkc4f1dec5dcfhdgb2emeqducocnftedcpcvfud8dadag8clbgc4eyd7c7cqfid7c9cqfjdaa3d0d7dd9fcsccd99wcvctd7c9cqfjcfbvbzfbc7bvcefbbobvc1fbbobvc4fbblbvbtfbbdbvbgfb'
  },
  'sori-god': {
    'tall': 0.737,
    'at': 'cgazbxencfb2bweqcfb7bwetcfbabwevcfb7bwetcfb2bweqcebrc9f7ccasc5ejc8cla7fscjcramfxawd1ang3cgb0bxeobvbjbxf2bvblbxf3be9waycvc797bvc5bn9xb1d0bzbrc1f7c4blcff5bzbncdf6bwbvcmfbbybud5fac1bqcqf8brbmc2f4'
  },
  'sori-robot': {
    'tall': 0.711,
    'at': 'cwbfcteycwbicrf1cwbmcrf4cvbqcqf6cwbmcrf4cwbicrf1cqb2d8eqcib2d1eqcycfbnfodjcic1fqg3cifvfqczbdcvexc5boccf5c6bocff5e798e0c6e38ndubee594dxbxcgbzcjfdc5c9crflbzcbcmfmc4cjdbfsc6cmdgfuc5cjd7fsccccd4fo'
  },
  'taeon-1': {
    'tall': 0.584,
    'at': 'e4didkgfe4dkdkghe4dpdkgke4dqdkgle4dpdkgke4dkdkghede3e2gueee3dvgufqebetgzg3ecf2h0g6emgmh7e4didkgfd9dld2gidadnd4gje7c5dreke5bjdndwe6c6dsemdhdqd9glcte3d5gwcoe7d5gyc6e7csgybye2ckgsbue0cjgpcbe5cvgx'
  },
  'taeon-2': {
    'tall': 0.618,
    'at': 'cqcyc2g1cqd1c2g3cqd4c2g6cqd7c2g8cqd4c2g6cqd1c2g3abd69xg7acd99sg9azdk9oghbjdl9ygifke0fsgscscrc7fvcud3cmg4cvd4ckg6e9bjdte5e7avdqdde4bkdme6d4d6ctg7cgdmcjgkc8drcggnc7drcjgnbzdscggoc6drcognc8drcdgn'
  },
  'taeon-3': {
    'tall': 0.658,
    'at': 'escaecflescdecfnesciecfqesckecfresciecfqescdecfnbicaboflbicabnflc8cyawg1cwd3bdg4godffsgdescaecfldic2duffdic2duffdzaoe7didva7e1cudyave1drdzc2e9ffblcmcifub6cnc0fvbccscifzbdcscqfzbfcscpfzbhcncdfv'
  },
  'taeon-demon': {
    'tall': 0.705,
    'at': 'dwbicuf1dwblcuf3dwbqcuf6dwbtcuf8dwbqcuf6dwblcuf3cyc0cwfccmbzc6fbdlchblfpdzcrbsfuehdke1gedybjcwf2cnbqc6f6cnbqc6f6cgagbndkch9pbncnclaobldscnbqc6f6b7c2awffb2c3avfhaxcabaflamcab1flayc6bafjb7c3asfh'
  },
  'taeon-god': {
    'tall': 0.737,
    'at': 'cqazceencqb2ceeqcpb7ceetcqbaccevcpb7ceetcqb2ceeqd3bldgf2cqavd4ekfec6dvfhfgc7dkfidocodtftcqawccelbvb8c3eubvb8c5eubv8wc5cibv8lc5c7bv8oc5cabzb5c6esblb7bjevbgbabvexbebcc8eybibccmeybvbccgeybpbcbuey'
  },
  'taeon-robot': {
    'tall': 0.711,
    'at': 'drb9daetdrbcdaevdrbhdaezdrbkdaf1drbhdaezdrbcdaevd9bre6f5e4breaf5djcebyfme4cochftg6d5geg5dubcdcevcibpd2f5cibpd1f5di9wdactdk9kd4cddm9ud6cocrbtd4f8d2bsdkf9czbtdwfacmc1dofgckc1dzfgczc1edfgd7btdyfa'
  },
  'tiger-1': {
    'tall': 0.579,
    'at': 'f2dgf3gcexdgf0gcemdwetgnehe2eqgseedveigoeudgewgcdaexdyhfaggjbbim00000000fddffcggf3fig1hyetdkepghebd8emg8e0d8edg8eybleve1etb1f0dmezc0f2emdxd8ebg8dvefe1h3d9efdfh3czefd2h3d3eed9h4d4ebdah1d3ebd8h1'
  },
  'tiger-2': {
    'tall': 0.671,
    'at': 'elbwetf8egbwerf8ehcgevfne8cteofweachelfoekbxexfacvdse0go9yfcaohr00000000fkbrfwf9fgeagoh3e9c4emfge5buexf8dybmemf2dxa4edd6e58rexbre9auesdsdybkemf1elc5f2fidvc5ehfhduboerf0drbrf6f0dzbveuf4dzc4ekfg'
  },
  'tiger-3': {
    'tall': 0.689,
    'at': 'fnbng4f3fkbng2f3g4c2gmfdg3c3gmfeg6bvgmf9ftbsg7f6cidbddgaaber9nh800000000fdb3freofae1g3gvfqbjg5ezflbvfzf9frbpg4f4d59odecxd38sdobxd3abdsdcfubxgmfccwbue2facwbtdef8brbscif7b1bnbzf4bebhchezc2bpd2f7'
  },
  'tiger-demon': {
    'tall': 0.711,
    'at': 'hrb9i4ethpb9i0eth7bshlf6h5c0hmfch6bshkf6hnb9hyetcycxe5g09keyb6hi00000000f7b3feesexdhgagjhtbdi1exetaxenemeiaxedemee8segbte67ze6b4e49fe7coebaxegemf1chf9fpeicdenfneccbeafmeec6eefjeic4eifieic3egfh'
  },
  'tiger-god': {
    'tall': 0.718,
    'at': 'fkb8fpesfbb9fletfkbxg1fcfcc7fwfifabwflfbfkbdfsexded9e8gba0f0b8hl00000000f9b0fcerfhdrgggpfjbefmeze1ane7eedwandyeeeq8renbref7seuayel9aetcjdhandxeeezcbfbfkehcgetfpe4cge7fpe4cge7fpe0c6e4fjehc6emfj'
  },
  'tiger-robot': {
    'tall': 0.705,
    'at': 'gfbigff1gfbjgff2gyc2h1ffgvcch0fmgsc1gnfegibjgmf2d3d1dxg39pf0aphj00000000feb6fjeufrdsglgqgfbjgcf2eeb1ekepe4b1edepee93e1c5e486dzbae99pe6cudzb2edeqf8cdfdfnerceewfoemcjegfseecge8fpegcae8flegc6ebfj'
  },
  'yul-1': {
    'tall': 0.584,
    'at': 'e2didhgfe2dkdhghe2dpdhgke2dqdhgle2dpdhgke2dkdhghdzedesh0cydmdsghffeue5hcguf1gchhfmfafohne2dgdhgdd2e5d5gvd0e5d5gvelcae7esepbdeadterc4eheld4e7d8gwctdvctgqcce2cugvc7e5ctgxc2e5cugxc6e3cxgwbwe3chgw'
  },
  'yul-2': {
    'tall': 0.618,
    'at': 'dlcyctg1dld1ctg3dld4ctg6dld7ctg8dld4ctg6dld1ctg3cvdte2gndfd1emg3eneed8h2fyemfgh7emevexhedhcwcqg0cjdjcigfcjdjcigfeibidye5eoane7d7enbcdzdzcjdmcjghctd9cpgbcfdgcqgfc8djcoghc1djckghc8dicpggbzdjcdgh'
  },
  'yul-3': {
    'tall': 0.658,
    'at': 'excaeaflexcdeafnexcie9fqexckeafrexcie9fqexcdeafne2cuewfxd6cae8fjg8dlevggfbdoe9gicte2cogsezc7edficwcncqftd3cmcwfse9aoe5dieh9ue8cle7ardwdkd4cncvftd9cjd7fscycpd9fwbzcucrg0c3ctd0fycccsd9fzd5csddfz'
  },
  'yul-demon': {
    'tall': 0.703,
    'at': 'dtbgd8eydtbjd8f0dtbnd8f3dsbrd7f5dtbnd8f3dtbjd8f0dwbfdweydkb5dcesglccfnflgrceg6fmf7d2f2g2dqbjd5f2bubobkf5bubobkf5e5a5dkd2e79fdkcce89mdlcic1bmbnf4dabpcxf7cqbocqf5cebvcqfbcebvcvfbcgbwd5fdcpbwclfd'
  },
  'yul-god': {
    'tall': 0.737,
    'at': 'dfazd9endfb2d9eqddb7d9etddbad9evddb7d9etdfb2d9eqcjbbcpewckbdcfexd2blb2f2debtbif8d1cmbzfsdfazd9encqaxd5ekcqaxd5ekcq8ad5bycq8ad5bycq8ad5byczaxd5ekczbkd4f3cybkd9f3cnbmd9f4cnbndbf5cwbpdof7d2bkdaf3'
  },
  'yul-robot': {
    'tall': 0.711,
    'at': 'd0bfd3eyd0bid3f1d0bmd3f4d0bqd3f6d0bmd3f4d0bid3f1djcfe3foecbleyf3fnd1efg3fdd7ewg8fjdlfzgid9bfdceyc4c4cffgc7c1clfddu9odlcme48odvbief9ee7cac5c4cgfgc4brcff8c2bucpfabwc1cqfgbmc1crfgbxbyd0febibycefe'
  }
};
