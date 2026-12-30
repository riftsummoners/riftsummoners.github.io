/* Written by tools/looks.mjs, not by hand.
   LOOKS_LIST: the pictures of upgraded fighters that are there. A fighter without a line keeps today's picture.
     cols, rows: the grid. feet: how far down the feet are. size: how much of a box the character uses. tall: the height of the body. face: where the face is, one for each step.
   LOOKS_BODY: the same for today's sheets.
   at: back and belt in every box, 4 numbers of two letters (base 36), in thousandths of the box. 0: nobody to hang something on. */
window.LOOKS_LIST = {
  'look-biseul-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9802,
    'size': 0.9863,
    'tall': 0.743,
    'face': [
      [0.516, 0.422],
      [0.538, 0.422],
      [0.547, 0.41],
      [0.56, 0.412],
      [0.558, 0.375]
    ],
    'at': 'dpeveaikdffce0ixf0fue0j9csgle5jsdievdkikdsdhdigte8evdvikdpfcdiixevfudpj9cmgle3jsdsevdcikdsdhdpgudfevedikdcfce3ixf3fuegj9dnglfdjsdcevdsikcze1e8hddievdkikcxfcdvixf3fudpj9digletjsdaevdsikdve1eahddsevdvikdpfcdxixdnfudpj9eagldxjsdcevdkikdae1dphd'
  },
  'look-biseul-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9786,
    'size': 1.0654,
    'tall': 0.802,
    'face': [
      [0.52, 0.382],
      [0.522, 0.383],
      [0.522, 0.374],
      [0.541, 0.36],
      [0.558, 0.362]
    ],
    'at': 'dldtduhud3eddoi7fbewdrilcxfpe7j5dodtcxhue1cxd3gjdfdtduhud3eddri7f7ewdoilcufpe7j5dldtcxhue1cvd9ghdydte4hudieddyi7f7ewdrilcxfpe4j5e7dtdfhudoc1dcfndldtdfhudceddfi7f1ewd9ilcxfpesj5didtcxhudubtd0ffd3dtcbhud0edcri7eaewcuildcfpemj5dcdtdchudycgdyg2'
  },
  'look-bom-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9756,
    'size': 0.9719,
    'tall': 0.732,
    'face': [
      [0.516, 0.413],
      [0.53, 0.41],
      [0.524, 0.42],
      [0.533, 0.421],
      [0.571, 0.402]
    ],
    'at': 'eiexe0ikegfedoixesfwdxj9cygmdqjreeexdvikdvcne0fydhexdjike7fedhixesfwdqj9cvgmdvjrdcexdjikdld5dogfd0exdoikdlfedhixelfwdvj9cvgme0jrcvexdeikdad4dlged0exdsikdofedjixesfwdhj9d5gmdcjrcvexdqikdod8e0gjctexcyikd2fed2ixe4fwdjj9ckgmdsjrctexd5ikd0dgdlgq'
  },
  'look-bom-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9791,
    'size': 1.0431,
    'tall': 0.785,
    'face': [
      [0.51, 0.375],
      [0.543, 0.381],
      [0.532, 0.377],
      [0.554, 0.369],
      [0.56, 0.367]
    ],
    'at': 'eje4dsi1e5endxiefhf6e2iscufydvjbe0e4dni1e0c0dvfjf3e4e5i1f0ene2iefwf6dvisdjfydxjbe9e4e7i1ecbze2fie5e4e5i1ecene7ieevf6e7isdefydvjbe9e4e2i1e9bqe0f9e7e4e0i1eeene0iefcf6e2isdsfye2jbe7e4e0i1dsc4e5fndge4dsi1dxendvieehf6dlisdvfye0jbe5e4e9i1dxd8e5gs'
  },
  'look-bom-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.978,
    'size': 1.0947,
    'tall': 0.824,
    'face': [
      [0.507, 0.345],
      [0.513, 0.352],
      [0.507, 0.347],
      [0.532, 0.342],
      [0.559, 0.333]
    ],
    'at': 'ejdgdvhke9dzdxhyflejdsicd4fddeiweldgdxhkecb9e4ezejdgdshkecdze0hyflejdsicd7fddjiweodge2hkecb8e0exdqdgdvhke9dze2hyfcejdxicd7fddviwe2dgdxhkdsc4dvfue9dgdqhkeqdzdqhyfeejdsicbxfddsiwdsdgdxhke0bhdgf7dldgdehke0dzdjhyejejdgicbqfde0iwcvdgd7hkdocjecg8'
  },
  'look-geon-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9806,
    'size': 0.9671,
    'tall': 0.728,
    'face': [
      [0.509, 0.385],
      [0.508, 0.376],
      [0.508, 0.373],
      [0.537, 0.367],
      [0.548, 0.353]
    ],
    'at': 'dmf4dvire1fldvj3fdg3dzjfcsgtdzjydof4dcirdxd9dkgjdmf4dxirdzfldxj3f8g3e3jfczgtdzjydrf4dgirdvdjdkgtdrf4dxireafldzj3fag3e1jfcsgte6jydtf4dcirdzdldmgvdxf4dzire6fle3j3g9g3drjfd3gtdojydkf4dtireae7e6hhe3f4e8ire6fldzj3fjg3dmjfdigte1jydkf4dzirepdkeggu'
  },
  'look-geon-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9796,
    'size': 1.0165,
    'tall': 0.765,
    'face': [
      [0.514, 0.344],
      [0.538, 0.338],
      [0.525, 0.337],
      [0.553, 0.32],
      [0.535, 0.307]
    ],
    'at': 'dvegddiaekezdzinghfhdxj0cxg9e6jjdfegd6iad3dmedh2dzegdjiaeiezdfinfwfhdjj0cng9e9jjd6egd8iadadme9h2e6egdjiaepeze2ingqfhe4j0d8g9ebjjdfegd8iad8dfebgve6egdhiaevezddinfgfhdhj0djg9dzjjd8egd1iad6dle2h1e2egdjiadmezdxinetfhe6j0dtg9e2jjdxegdviadvcte6g8'
  },
  'look-geon-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9751,
    'size': 0.9912,
    'tall': 0.746,
    'face': [
      [0.509, 0.355],
      [0.513, 0.353],
      [0.51, 0.347],
      [0.52, 0.328],
      [0.527, 0.351]
    ],
    'at': 'dqendsiedqf5dxiqfnfndvj3cagee2jmdxendfiee2bpd7f2diendviedvf5dviqfdfndvj3ccgee5jmdienddiedsbrcvf4dnendqiee5f5e5iqfdfndvj3d2geeajmdiendaiedkbzddfcdqendvieeaf5e2iqf8fndxj3csgeefjmdfend5iedsbydffbddendfiedif5dfiqeafndqj3cngee2jmcfencpied2ckd7fx'
  },
  'look-hana-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.981,
    'size': 0.8475,
    'tall': 0.638,
    'face': [
      [0.519, 0.484],
      [0.499, 0.489],
      [0.509, 0.478],
      [0.568, 0.475],
      [0.56, 0.482]
    ],
    'at': 'ddgmdpjtdmh1dvk4echhdskecji4d4kudagme6jtd4dge3gbd4gmdmjte0h1dvk4efhhdvkechi4dakudsgme9jtdddte0gpdvgmdxjte9h1dsk4euhhe0kecvi4djkudsgme6jtdpdudmgpelgmeljtf0h1erk4fqhheukeddi4efkue0gme9jte9eed7h9dmgmdgjte3h1efk4erhhe9kee0i4f9kudxgmdmjtcsfbd7i6'
  },
  'look-hana-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9796,
    'size': 1.0165,
    'tall': 0.765,
    'face': [
      [0.516, 0.379],
      [0.531, 0.382],
      [0.507, 0.374],
      [0.516, 0.362],
      [0.511, 0.355]
    ],
    'at': 'd5egebiadhezdsineufhdvj0cdg9d5jjd7ege9iad5bmdxf2cyegebiad0ezdvinegfhdvj0cdg9dajjd0ege9iacybhdqexcrege7iad0ezdxinepfhdxj0ctg9dcjjctege2iactbldxf1c8ege2iacrezdvineefhdqj0cwg9d3jjcdege2iac1bgdsewbpegdoiacieze4ine4fhdvj0cig9dejjbxegdviackbudqfa'
  },
  'look-hana-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9686,
    'size': 1.0153,
    'tall': 0.764,
    'face': [
      [0.514, 0.368],
      [0.586, 0.372],
      [0.547, 0.367],
      [0.578, 0.36],
      [0.558, 0.346]
    ],
    'at': 'cve6dzi0dgeodxiceef7dtipcpfydej8d8e6e5i0cpbidneydve6eqi0emeoegicfdf7eeipdkfyegj8dxe6evi0dxbddxetdke6eei0e1eoeticexf7eeipd8fydnj8dne6e1i0dabadreqeie6eqi0ekeoe1icezf7dxipd4fydcj8dre6eci0d8aye8eedie6dri0cveodricf5f7eeipc4fydgj8die6dxi0dxctdxg9'
  },
  'look-jun-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9788,
    'size': 1.0541,
    'tall': 0.794,
    'face': [
      [0.494, 0.315],
      [0.516, 0.311],
      [0.521, 0.305],
      [0.529, 0.29],
      [0.537, 0.265]
    ],
    'at': 'didzdshye7eidvibdsf1cyiocjftdlj8didzddhyd3bre2fcdvdzdxhye0eie0ibdnf1cyioc9ftdgj8dxdzdihyddbudqfedqdze0hye0eidxibdnf1d3ioc7ftdlj8e2dzdghyd8bmdvf7dsdzdxhye5eidvibcyf1diioc7ftcwj8e5dzd1hydgbtdifddvdzdxhyeceidvibdsf1dxiobzftctj8eudzdbhyd8ckdng5'
  },
  'look-jun-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.981,
    'size': 0.9297,
    'tall': 0.7,
    'face': [
      [0.493, 0.395],
      [0.499, 0.394],
      [0.492, 0.384],
      [0.493, 0.4],
      [0.532, 0.375]
    ],
    'at': 'defldpj3e3g2e6jfdbgjdpjqcrh8dvk8dpfldej3djc4defadhfldpj3dxg2e6jfd5gjdjjqcrh8dsk8dpfldej3dpbxdef2dmfldsj3e0g2e9jfdjgjdpjqcuh8dvk8dmfldej3d3ccdjfhcxfld8j3dsg2e3jfdbgjd5jqd3h8dpk8dpfldmj3cudadbgfdvfle0j3e0g2e0jfdegje0jqdhh8dmk8dmfldxj3dxeme9hr'
  },
  'look-jun-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9792,
    'size': 1.01,
    'tall': 0.76,
    'face': [
      [0.5, 0.336],
      [0.46, 0.322],
      [0.479, 0.307],
      [0.457, 0.295],
      [0.514, 0.292]
    ],
    'at': 'dseje5icddf1eaipcffjdaj1c7gbdvjldxejddicdqavddebdfejdqicd0f1e2ipccfjdkj1cngbdvjle8ejdkice5b2dneie2ejdvice0f1eiipd7fjdxj1dvgbdvjldsejdiice2bkeaf0d2ejd7icd7f1ddipdifje0j1digbdijlddejdfice8c0e8ffe0eje2ice5f1e0ipe5fje0j1dngbdsjle2ejdxice8d6dxgl'
  },
  'look-niko-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9701,
    'size': 0.9912,
    'tall': 0.746,
    'face': [
      [0.523, 0.391],
      [0.535, 0.392],
      [0.538, 0.387],
      [0.535, 0.373],
      [0.534, 0.386]
    ],
    'at': 'e6eidti9elf0dtilfffidtiydeg9dmjhe6eidvi9e6c0dofddeeidoi9ecf0diileufidoiyd9g9dkjhdieidki9dvc1defed0eidei9dzf0deilelfidgiyd9g9dojhd9eidgi9dibtdbf6dgeidmi9dbf0dtile6fidziycwg9dojhdeeid9i9dbbmdkezdgeieei9dkf0dzilecfie4iycng9dmjhdeeidzi9dxc8e4fl'
  },
  'look-niko-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9784,
    'size': 1.0769,
    'tall': 0.811,
    'face': [
      [0.513, 0.343],
      [0.51, 0.345],
      [0.517, 0.352],
      [0.522, 0.358],
      [0.549, 0.339]
    ],
    'at': 'd4dodthqdoe7dvi3fderdxihcifkdtj2eddoe2hqdbcme2g9cvdodmhqdte7dxi3g6erdzihc9fkdmj2efdoe4hqddcee6g1cddodthqdve7dqi3fferdvihcffkdmj2e2doe2hqd2bqdtfebgdodmhqdde7dxi3f4erdtihc6fkdqj2dvdoefhqcob7dqeucrdod6hqeke7dxi3foerdxihcxfkebj2eddoefhqe6c2e8fq'
  },
  'look-niko-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9786,
    'size': 1.0654,
    'tall': 0.802,
    'face': [
      [0.519, 0.355],
      [0.53, 0.347],
      [0.527, 0.349],
      [0.525, 0.352],
      [0.564, 0.321]
    ],
    'at': 'e7dtdxhue0eddxi7fiewdsilcufpdqj5dxdtdihue7bpdlfbeadtdxhue7eddsi7f8ewdxilcrfpdnj5e5dtdqhue5bpdvfbe0dtdvhudxeddqi7f3ewdiild1fpdgj5e0dtdqhue5bsdvfee2dtdxhue0eddxi7ewewdxildbfpe0j5didtdnhudvc5e7frerdtekhuf6edeki7eyewecildxfpdsj5efdtemhue7bydsfk'
  },
  'look-roan-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9775,
    'size': 1.1193,
    'tall': 0.843,
    'face': [
      [0.525, 0.285],
      [0.516, 0.284],
      [0.527, 0.277],
      [0.535, 0.253],
      [0.528, 0.245]
    ],
    'at': 'ecd4drhcdxdodohqf6e8dvi4cbf3dmipdkd4dkhcdzazdmere8d4dmhce1dodohqf4e8dvi4cgf3doipdod4dihce1b0dmete8d4dxhce3dodthqf4e8e6i4daf3dzipdrd4dxhcdobedzf6dvd4dxhcdtdodvhqeee8dvi4dkf3e6ipdid4dmhceab7ecezdtd4drhce1doe1hqene8e1i4e6f3ecipdrd4dxhcdxbsdzfl'
  },
  'look-roan-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9724,
    'size': 0.9833,
    'tall': 0.74,
    'face': [
      [0.524, 0.361],
      [0.546, 0.365],
      [0.534, 0.35],
      [0.56, 0.339],
      [0.562, 0.322]
    ],
    'at': 'eceodxiddtf6dviqfcfodzj2d3gedijle1eodride1brdkf3dmeodkiddrf6dpiqekfodxj2cggedcjldceodeiddibwdgf8dreodpide8f6dxiqeifoe1j2d6gedrjldieodtiddid2eagee8eoe8idexf6eeiqerfoe6j2d8gedgjldzeoeciddxclecfxe3eodvideef6dviqekfoe1j2eegedxjleceodxidepdieggu'
  },
  'look-roan-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9788,
    'size': 1.0541,
    'tall': 0.794,
    'face': [
      [0.525, 0.325],
      [0.522, 0.309],
      [0.53, 0.314],
      [0.537, 0.326],
      [0.535, 0.304]
    ],
    'at': 'efdzdthydoeidxibf8f1dviocdftdmj8dxdzdqhydxbbdtewebdzdvhydmeidtibf4f1dvioc6ftdmj8ebdzdmhydxb9dveue8dzdxhye6eiebibfmf1e4iodofte4j8e6dzdmhyebbndzf7dxdze4hyedeieoibfvf1ekiodvftebj8dvdzdthydvchdxg1dbdzdohydxeidtibemf1e6ioe2ftdxj8d4dzdzhyd2cwe2gh'
  },
  'look-sori-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9785,
    'size': 1.0711,
    'tall': 0.806,
    'face': [
      [0.507, 0.377],
      [0.516, 0.372],
      [0.546, 0.372],
      [0.553, 0.364],
      [0.539, 0.364]
    ],
    'at': 'dxdrdrhsdgeadri5eaetdtijcpfmdkj3e2dre4hsdocfdvg2dxdrdrhsdxeadqi5eyetdrijcjfmdfj3e6dre1hsdqc9dqfvehdredhsepeae8i5gdetdxijd3fmd9j3e2dreahsdrbse4ffefdre1hseneae4i5gletdxijd3fmdfj3dodrdohsdrcddtg0dmdrdqhse4eaeci5g2etdvijcnfmddj3dmdrdqhse1cbe2fy'
  },
  'look-sori-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9672,
    'size': 1.0887,
    'tall': 0.82,
    'face': [
      [0.509, 0.357],
      [0.529, 0.358],
      [0.56, 0.352],
      [0.532, 0.355],
      [0.529, 0.34]
    ],
    'at': 'dgd7dchbd3drdrhpdzebdki2bsf4dcindkd7dohbdic2d5frecd7dahbe3drdvhpfdebdoi2czf4d1ineld7dxhbecbydxfmerd7drhberdre3hpgbebdvi2def4dginerd7dzhbeebhdzf6eld7dmhbdkdrdohpfhebe1i2cbf4dkindvd7dihbdrcbe6fzegd7eehbevdrdghpfnebdmi2czf4dmine3d7dthbepcbdzfz'
  },
  'look-sori-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9797,
    'size': 1.0113,
    'tall': 0.761,
    'face': [
      [0.508, 0.412],
      [0.492, 0.421],
      [0.515, 0.406],
      [0.531, 0.399],
      [0.549, 0.39]
    ],
    'at': 'e6ejdricdsf1duipf6fjdvj1ckgbdgjlebeje3icdydoe3h4dvejdricdsf1dmipfjfjdmj1cygbdjjle3ejduice8doe9h4ebeje3icebf1e0ipg2fje0j1dbgbdnjle5ejdvice1doe9h4eheje5icebf1dyipgjfje0j1degbdujle1eje3ice5doech4f5ejesiceyf1eeiphafjf0j1drgbe0jle8eje8icendoeyh4'
  },
  'look-taeon-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9785,
    'size': 1.0711,
    'tall': 0.806,
    'face': [
      [0.507, 0.327],
      [0.511, 0.313],
      [0.526, 0.301],
      [0.526, 0.311],
      [0.546, 0.305]
    ],
    'at': 'dqdrdxhsdneadvi5fdetdvijd4fmdsj3e7drdshsdsbydsfld9drdxhsdgeadvi5f8etdxijd6fmdsj3dldrdqhsd6c1dsfodldre7hsejeaeci5fietejijdxfme2j3dldre2hsdibvecfhdbdre2hse0eaeci5f8etejijeafmecj3d6dre0hsdgbzejfmdndrdxhsdgeadni5e5etdsijdvfmdsj3e0drdvhsehbceeez'
  },
  'look-taeon-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9794,
    'size': 0.979,
    'tall': 0.737,
    'face': [
      [0.506, 0.384],
      [0.52, 0.375],
      [0.526, 0.376],
      [0.551, 0.37],
      [0.557, 0.359]
    ],
    'at': 'd4exdhimdtffdpiyeefwdzjbdcgndjjtdjexe3imdjcfdnfrdhexdeimdzffdpiyecfwdxjbd8gndejtdpexdzimdtcbdxfmdhexdgimdtffdjiye1fwdpjbcugndnjte7exdpime1cfdhfqf2exe5imeyffe7iyf9fweejbecgne7jtfdexe7imeud2dtgdegexe5imemffe5iyfvfwdrjbe7gneujteeexe1imeme4eehf'
  },
  'look-taeon-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9788,
    'size': 1.019,
    'tall': 0.767,
    'face': [
      [0.508, 0.359],
      [0.52, 0.35],
      [0.521, 0.344],
      [0.542, 0.336],
      [0.559, 0.321]
    ],
    'at': 'dmefdvi9dzexdvimf4ffdxiycmg7ddjie8efe8i9e2azdtegdbefdqi9dzexdximf2ffdxiycag7dbjidqefdzi9dkb0doegdtefdxi9efexe8imfxffemiyddg7dqjidvefdqi9e2axe2eee6efdvi9emexdoimffffdtiye4g7dtjidxefdki9e6b2e6eidvefdmi9dmexdoimdkffdoiydfg7dqjidhefdhi9dva5eodm'
  },
  'look-yul-1': {
    'cols': 6,
    'rows': 5,
    'feet': 0.975,
    'size': 0.9696,
    'tall': 0.73,
    'face': [
      [0.532, 0.396],
      [0.539, 0.4],
      [0.544, 0.391],
      [0.562, 0.389],
      [0.558, 0.392]
    ],
    'at': 'dxexdrikdzffdrixe8fwdvj9crgmdxjrdqexdvike4bkdbeudxexdrike2ffdrixelfwdoj9cygmdijrdvexdrike2bodveze2exdtike2ffdxixehfwdkj9dggme1jrdvexdxikecc3e6fde6exe1ikeaffe4ixf3fwe8j9e2gmefjre4exeaike6die8gse8exe8ike6ffdvixfufwdtj9dfgmedjre1exe4ikeye4edhe'
  },
  'look-yul-2': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9789,
    'size': 1.0486,
    'tall': 0.789,
    'face': [
      [0.523, 0.353],
      [0.521, 0.34],
      [0.524, 0.349],
      [0.525, 0.347],
      [0.556, 0.339]
    ],
    'at': 'ede1dvhzdsekduideaf3duiqd4fwdsjae0e1dxhzdxb2dqeme2e1dvhzdvekdvide3f3dviqd2fwdujadne1dyhzdmazdsejdye1dvhzdxekdxide8f3duiqd9fwdujadme1dvhzdibadpeudve1dvhzebeke0idewf3e0iqcyfwdfjadue1e2hzdqb1dseldse1dmhzdqekdkidf5f3dqiqctfwdpjad7e1dfhzdicge6g0'
  },
  'look-yul-3': {
    'cols': 6,
    'rows': 5,
    'feet': 0.9786,
    'size': 1.0654,
    'tall': 0.802,
    'face': [
      [0.548, 0.337],
      [0.518, 0.333],
      [0.533, 0.331],
      [0.548, 0.33],
      [0.559, 0.318]
    ],
    'at': 'e0dtdqhudxeddqi7eyewdvilc7fpdxj5e2dtdkhudvbhddf3dkdtdnhudkeddni7efewdsilckfpedj5didtdfhudabadfevdndte0hudxede8i7f8ewenildqfpelj5e5dtdfhue8c5dqfrdndte5hudiede2i7f0eweiildnfpenj5e5dtdqhudscldvg7eddte8hue5ede8i7f3ewe5ile5fpefj5eadtdshueacxeagj'
  }
};
window.LOOKS_BODY = {
  'biseul-1': {
    'tall': 0.586,
    'at': 'dvdgdngedvdgdngedsdsdmgmdsdsdmgmdsdsdmgmdvdgdnged8dsd2gmcbdschgmdsecddh0eiecdwh0fnezg3hgdvdgdngedud4dog5ducydofze4dadofpe4cqdof6e4dadofpdud4dog5c6ecdfh0bzecd9h0bzeid9h6c6eidfh6ccecdmh0c6ecdfh0'
  },
  'biseul-2': {
    'tall': 0.618,
    'at': 'e4cwe4g0e4cwe4g0e6d4e2g5e6d4e2g5e6d4e2g5e4cwe4g0dmd4djg5cgd4big5dwdsczgmegdsdjgmg2e8fwgxe4cwe4g0e9cie7fpe9cbe7fje6cfeff2e6bwefeie6cfeff2e9cie7fpc7dgddgec1dgd6gec1dnd6gkc7dnddgkcedgdjgec7dgddge'
  },
  'biseul-3': {
    'tall': 0.658,
    'at': 'dsc9dmfjdsc9dmfjdycpdqfudycpdqfudycpdqfudsc9dmfjdecpd6fucgcwcsg0dkdgc8gee6dgcsgefee8fcgxdsc9dmfje8cde8fme8c6e8ffehc5elezehblelefehc5eleze8cde8fmc1d0cgg3bud0cag3bud7cag9c1d7cgg9c7d0cng3c1d0cgg3'
  },
  'biseul-demon': {
    'tall': 0.704,
    'at': 'ecbfe6ewecbfe6ewe9bpe1f5e9bpe1f5e9bpe1f5ecbfe6ewedbxdpfbe6bxdjfbewctdufxf2cte1fxdrd0dng3ecbfe6ewdjbhdqf0djbbdqete19qe3cse196e3c8e19qe3csdjbhdqf0e3c9elfjdwc9eefjdwcfeefqe3cfelfqe9c9erfje3c9elfj'
  },
  'biseul-god': {
    'tall': 0.737,
    'at': 'e2aqdyebe2aqdyebe2axdyege2axdyege2axdyege2aqdyebdwaje2e4dqajdwe4egc1e6f8enc1edf8euc0f4f9e2aqdyebddaadhe0dda3dhdtd38oczbud384czbad38oczbuddaadhe0ddb1dhejd6b1daejd6b8daepddb8dhepdjb1dnejddb1dhej'
  },
  'biseul-robot': {
    'tall': 0.711,
    'at': 'e8bddkexe8bddkexedbxdmfbedbxdmfbedbxdmfbe8bddkexdubxd2fbd2bhdsf0ekche2fpf6chemfph5d4gzg5e8bddkexe2b5e0ese2aze0elefbienehefazendxefbienehe2b5e0escsc1e1feclc1dufeclc7dufkcsc7e1fkcyc1e8fecsc1e1fe'
  },
  'bom-1': {
    'tall': 0.586,
    'at': 'e4dgdggee4dgdggee7dodfgje7dodfgje7dodfgje4dgdggeeddkd8gge7dkd1ggf8e8dlgxffe8dsgxf4ekegh5e4dgdggedldcdjgbdld6djg4eeagead1ee9xeacheeagead1dldcdjgbcgdscxgmc9dscrgmc9dzcrgscgdzcxgscmdsd4gmcgdscxgm'
  },
  'bom-2': {
    'tall': 0.618,
    'at': 'e2cwdkg0e2cwdkg0e4d4dgg5e4d4dgg5e4d4dgg5e2cwdkg0erd4dug5eld4dng5f9dodsgjfgdodygjfae0fagre2cwdkg0dfclddfrdfceddfle99ue2cje99ae2bze99ue2cjdfclddfrcid8cyg8ccd8csg8ccdfcsgfcidfcygfcpd8d5g8cid8cyg8'
  },
  'bom-3': {
    'tall': 0.658,
    'at': 'dxc9ddfjdxc9ddfjdvchdbfpdvchdbfpdvchdbfpdxc9ddfjejchd7fpecchd1fpf4d8dng8fbd8dug8ezd4erg5dxc9ddfjd0btd0f8d0bmd0f2e89he8cce88xe8bse89he8ccd0btd0f8cpcld7frcicld0frcicrd0fycpcrd7fycvclddfrcpcld7fr'
  },
  'bom-demon': {
    'tall': 0.704,
    'at': 'cabhcif0cabhcif0ccbpcmf5ccbpcmf5ccbpcmf5cabhcif0czbpcuf5ctbpcnf5c4c1bkfecac1brfecec1csfecabhcif0c9bddbexc9b7dberdl9cdxcgdl8sdxbwdl9cdxcgc9bddbexcobpdjf5chbpddf5chbwddfccobwdjfccubpdqf5cobpdjf5'
  },
  'bom-god': {
    'tall': 0.737,
    'at': 'ctaxcremctaxcremcqb5cmescqb5cmescqb5cmesctaxcremdwaxdcemdpaxd5emceblbkf3ckblbrf3cxblczf3ctaxcremcnagd9eacna9d9e3e88qdqc3e887dqbke88qdqc3cnagd9eacxaqduehcqaqdoehcqawdoencxawduend3aqe1ehcxaqdueh'
  },
  'bom-robot': {
    'tall': 0.711,
    'at': 'etbdehexetbdehexeublecf3eublecf3eublecf3etbdehexerbtdhf8ekbtdbf8h0c9epfjh7c9ewfjgbcwh9g0etbdehexcab9breucab3breoe68tcxbve689cxbce68tcxbvcab9breubxc9bzfjbrc9btfjbrcfbtfqbxcfbzfqc4c9c6fjbxc9bzfj'
  },
  'geon-1': {
    'tall': 0.586,
    'at': 'dxdgdxgedxdgdxgedvdodxgjdvdodxgjdvdodxgjdxdgdxgefzekesh5ftekelh5g1eke4h5g8ekebh5ggeghdh2dxdgdxgecpd2clg4cpcwclfxdybldwe3dyb1dwdjdybldwe3cpd2clg4cvdkcvggcodkcoggcodrcogncvdrcvgnd1dkd1ggcvdkcvgg'
  },
  'geon-2': {
    'tall': 0.618,
    'at': 'djcwd9g0djcwd9g0dkd4dig5dkd4dig5dkd4dig5djcwd9g0ele0dagrefe0d3grfle0dsgrfre0dygrgge4h7gudjcwd9g0c7cic5fpc7cbc5fjdyaze2dldyafe2d2dyaze2dlc7cic5fpcsd8d2g8cmd8cvg8cmdfcvgfcsdfd2gfczd8d9g8csd8d2g8'
  },
  'geon-3': {
    'tall': 0.658,
    'at': 'ebc9e5fjebc9e5fje6che2fpe6che2fpe6che2fpebc9e5fjfjcpdgfufccpd9fuele4c6guere4ccgufedwfxgpebc9e5fjcobtd1f8cobmd1f2e09ze6cxe09fe6cde09ze6cxcobtd1f8cfclcxfrc8clcqfrc8crcqfycfcrcxfycmcld3frcfclcxfr'
  },
  'geon-demon': {
    'tall': 0.704,
    'at': 'cibhcsf0cibhcsf0cjbpcvf5cjbpcvf5cjbpcvf5cibhcsf0e4bhenf0dxbhehf0e8btdef8eebtdkf8eucwf6g0cibhcsf0bsb5byesbsazbyelcx9ccqcgcx8scqbwcx9ccqcgbsb5byesdac5dafgd3c5d3fgd3cbd3fndacbdafndhc5dhfgdac5dafg'
  },
  'geon-god': {
    'tall': 0.737,
    'at': 'dfaxdlemdfaxdlemdfb5dlesdfb5dlesdfb5dlesdfaxdlemfeb1eoepf7b1ehepgcbdedexgjbdekexfxbxgyfbdfaxdlemc3agc1eac3a9c1e3e192e1cce18je1bse192e1ccc3agc1eadvb9e1eudob9dueudobgduf1dvbge1f1e2b9e8eudvb9e1eu'
  },
  'geon-robot': {
    'tall': 0.711,
    'at': 'dubde8exdubde8exdsble8f3dsble8f3dsble8f3dubde8exfic9eifjfbc9ebfjfwctf4fxg3ctfbfxgtd4hwg5dubde8excab1ccepcaavcceidl9zdhcxdl9fdhcddl9zdhcxcab1ccepcmc9czfjcfc9ctfjcfcfctfqcmcfczfqcsc9d6fjcmc9czfj'
  },
  'hana-1': {
    'tall': 0.586,
    'at': 'd4dgdgged4dgdgged8dodmgjd8dodmgjd8dodmgjd4dgdggee0dge6gedudge0geehece5h0enecebh0fee4fkgud4dgdggecgd8dfg8cgd2dfg2eeaefecxee9ufecdeeaefecxcgd8dfg8cpe0dygrcie0dsgrcie7dsgycpe7dygycve0e5grcpe0dygr'
  },
  'hana-2': {
    'tall': 0.618,
    'at': 'd8cwdcg0d8cwdcg0d7d4d9g5d7d4d9g5d7d4d9g5d8cwdcg0dqcwdmg0djcwdfg0ebdwczgpehdwd6gpfndwfagpd8cwdcg0c3cpd7fuc3cid7foe69uf5cje69af5bze69uf5cjc3cpd7fucgd8dyg8cad8drg8cadfdrgfcgdfdygfcnd8e4g8cgd8dyg8'
  },
  'hana-3': {
    'tall': 0.658,
    'at': 'dqc9e0fjdqc9e0fjdwchdwfpdwchdwfpdwchdwfpdqc9e0fjdhc9eifjdac9ebfjendgddgeetdgdkgef0d0evg3dqc9e0fjdjbtdbf8djbmdbf2fe9df8c9fe8tf8bpfe9df8c9djbtdbf8dmcheefpdgche8fpdgcne8fvdmcneefvdtchelfpdmcheefp'
  },
  'hana-demon': {
    'tall': 0.704,
    'at': 'c5bhcbf0c5bhcbf0c8bpcef5c8bpcef5c8bpcef5c5bhcbf0d6bhcuf0czbhcof0cnbpcbf5cubpcif5cpc1cxfec5bhcbf0c0b9cueuc0b3cueoe19je3cme190e3c2e19je3cmc0b9cueucjbldhf3ccbldaf3ccbsdaf9cjbsdhf9cqbldnf3cjbldhf3'
  },
  'hana-god': {
    'tall': 0.737,
    'at': 'ccaxd6emccaxd6emcdb5d3escdb5d3escdb5d3esccaxd6emcyaqdiehcsaqdbehckc1c0fecqc1c6fec4cdcefmccaxd6embvatd8ejbvand8edcz9ceocgcz8seobwcz9ceocgbvatd8ejc4bddjexbxbdddexbxbkddf4c4bkdjf4cabddqexc4bddjex'
  },
  'hana-robot': {
    'tall': 0.711,
    'at': 'cobdd4excobdd4excobld4f3cobld4f3cobld4f3cobdd4excpb5d1escib5cuesczbtcaf8d6btcgf8evbxe6fbcobdd4exa9b9cieua9b3cieodp8jdlbmdp7zdlb2dp8jdlbma9b9cieucebtf3f8c8btexf8c8c0exffcec0f3ffclbtfaf8cebtf3f8'
  },
  'jun-1': {
    'tall': 0.586,
    'at': 'dvdge7gedvdge7gedtdoe7gjdtdoe7gjdtdoe7gjdvdge7geecdwdmgpd9d2ebg4ehfvexi2fpfvf5i2epeoeph8dvdge7ged2d4d2g5d2cyd2fzdlbmdre2dlb3drdidlbmdre2d2d4d2g5c8docmgjc1docfgjc1dvcfgqc8dvcmgqcedocsgjc8docmgj'
  },
  'jun-2': {
    'tall': 0.618,
    'at': 'dlcwdrg0dlcwdrg0dgd4dmg5dgd4dmg5dgd4dmg5dlcwdrg0dwcwdsg0d4cidufpf4e4evguereoeth8faezfehgdlcwdrg0cncicffpcncbcffjdqb1dadpdqaidad6dqb1dadpcncicffpcodccsgbchdcclgbchdjclghcodjcsghcudccygbcodccsgb'
  },
  'jun-3': {
    'tall': 0.658,
    'at': 'djc9drfjdjc9drfjdjchdufpdjchdufpdjchdufpdjc9drfje7cld1frd8bte6f8e8ecesh0egegech2euecf2h0djc9drfjcqbxckfbcqbqckf4e2a2dkd0e29idkche2a2dkd0cqbxckfbcochcgfpchchc9fpchcnc9fvcocncgfvcuchcmfpcochcgfp'
  },
  'jun-demon': {
    'tall': 0.704,
    'at': 'dgbhdof0dgbhdof0dgbpdof5dgbpdof5dgbpdof5dgbhdof0epbxdwfbejbxdpfbendgf4geetdgfbgedidke2ggdgbhdof0cqb1coepcqavcoeidi9cdgcgdi8sdgbwdi9cdgcgcqb1coepdobldmf3dibldgf3dibsdgf9dobsdmf9dvbldtf3dobldmf3'
  },
  'jun-god': {
    'tall': 0.737,
    'at': 'eraxejemeraxejemerb5eleserb5eleserb5eleseraxejemfib5gjesfbb5gcesgicpgcfugocpgifuf6d8fmg8eraxejemcvaxcremcvarcrefdf90dpc8df8gdpbodf90dpc8cvaxcremcib9ckeuccb9ceeuccbgcef1cibgckf1cpb9creucib9ckeu'
  },
  'jun-robot': {
    'tall': 0.711,
    'at': 'dcbddgexdcbddgexdgbldgf3dgbldgf3dgbldgf3dcbddgexf2b9feeucpawegelffchftfpezd4fng5fhd4fdg5dcbddgexc1awbxelc1aqbxefea9zdbcxea9fdbcdea9zdbcxc1awbxelcqbxcufbcjbxcnfbcjc4cnficqc4cuficwbxd0fbcqbxcufb'
  },
  'niko-1': {
    'tall': 0.586,
    'at': 'dtdgdbgedtdgdbgedmdod3gjdmdod3gjdmdod3gjdtdgdbgeeqdoe2gjegdkg1ggfmegesh2fifje9hufreofzh8dtdgdbged5dcczgbd5d6czg4etbbe6duetare6daetbbe6dud5dcczgbcvdwd9gpcodwd2gpcoe3d2gvcve3d9gvd1dwdfgpcvdwd9gp'
  },
  'niko-2': {
    'tall': 0.618,
    'at': 'docwdgg0docwdgg0dtd4djg5dtd4djg5dtd4djg5docwdgg0e9dcdpgbe9cwfeg0fcdwetgpfgf7ebhmfbecg9h0docwdgg0d0ctdafxd0cmdafqenaxeldnenaeeld3enaxeldnd0ctdafxcldcd5gbcedccygbcedjcyghcldjd5ghcsdcdbgbcldcd5gb'
  },
  'niko-3': {
    'tall': 0.658,
    'at': 'doc9d1fjdoc9d1fjdtchd7fpdtchd7fpdtchd7fpdoc9d1fjdtcwd1g0e1cdf2fmfcdsdzgmf8esdfhbemdwemgpdoc9d1fjczc9cmfjczc2cmfdesabe6d5es9re6clesabe6d5czc9cmfjd0cwd6g0cucwczg0cud3czg6d0d3d6g6d7cwddg0d0cwd6g0'
  },
  'niko-demon': {
    'tall': 0.704,
    'at': 'dobhdhf0dobhdhf0dobpdhf5dobpdhf5dobpdhf5dobhdhf0embtecf8efbte6f8d6cpckfuddcpcrfudfd0djg3dobhdhf0c9bhcff0c9bbcfeten9nefcoen94efc5en9nefcoc9bhcff0d6c1e6feczc1dzfeczc7dzfkd6c7e6fkddc1ecfed6c1e6fe'
  },
  'niko-god': {
    'tall': 0.737,
    'at': 'dyaxdoemdyaxdoemdub5dqesdub5dqesdub5dqesdyaxdoemehb5efeseab5e8esdubxdhfbe1bxdnfbd4cddgfmdyaxdoemdpaqdvehdpajdveaep8wepc5ep8cepblep8wepc5dpaqdvehe4bde8exdxbde1exdxbke1f4e4bke8f4eabdeeexe4bde8ex'
  },
  'niko-robot': {
    'tall': 0.711,
    'at': 'dbbdczexdbbdczexcyblcof3cyblcof3cyblcof3dbbdczexdqbddhexdkblf3f3f2cde5fmeke0d1grewctfrfxdbbdczexbjawc5elbjaqc5efe29aeiche28qeibxe29aeichbjawc5elc1bhd0f0bubhcuf0bubocuf6c1bod0f6c7bhd7f0c1bhd0f0'
  },
  'roan-1': {
    'tall': 0.586,
    'at': 'dpdgddgedpdgddgedtdodpgjdtdodpgjdtdodpgjdpdgddgefkdketggfedkemggggegg4h2gmeggbh2g5ecgsh0dpdgddged4dcd6gbd4d6d6g4e4bhebe0e4axebdhe4bhebe0d4dcd6gbcxdwdqgpcqdwdkgpcqe3dkgvcxe3dqgvd3dwdxgpcxdwdqgp'
  },
  'roan-2': {
    'tall': 0.618,
    'at': 'dscwddg0dscwddg0dkd4d8g5dkd4d8g5dkd4d8g5dscwddg0f3cte4fxexctdxfxcldsbjgmcsdsbqgmgqdsgugmdscwddg0cucicwfpcucbcwfjdnb3drdodnajdrd5dnb3drdocucicwfpcwctdgfxcqctd9fxcqczd9g4cwczdgg4d3ctdmfxcwctdgfx'
  },
  'roan-3': {
    'tall': 0.658,
    'at': 'ddc9c8fjddc9c8fjddchc3fpddchc3fpddchc3fpddc9c8fjeobtcjf8ehbtccf8czd0bhg3d5d0bog3fkd4f2g5ddc9c8fjcec1bnfecebubnf7f7ateddkf7aaedd0f7ateddkcec1bnfedhc5d7fgdac5d0fgdacbd0fndhcbd7fndnc5ddfgdhc5d7fg'
  },
  'roan-demon': {
    'tall': 0.704,
    'at': 'd7bhcnf0d7bhcnf0d7bpcrf5d7bpcrf5d7bpcrf5d7bhcnf0ebbhdxf0e4bhdqf0drbtcif8dybtcof8f2cpfefud7bhcnf0ckb9coeuckb3coeodz9ld5cldz91d5c1dz9ld5clckb9coeudfc1ecfed8c1e6fed8c7e6fkdfc7ecfkdlc1ejfedfc1ecfe'
  },
  'roan-god': {
    'tall': 0.737,
    'at': 'craxdbemcraxdbemcqb5d9escqb5d9escqb5d9escraxdbemd9axe1emd3axduemdob5d5esdvb5dbesepbderexcraxdbemc9amcneec9afcne7dd8sdkc2dd88dkbidd8sdkc2c9amcneed3b9eceucwb9e6eucwbge6f1d3bgecf1d9b9ejeud3b9eceu'
  },
  'roan-robot': {
    'tall': 0.711,
    'at': 'dlbddbexdlbddbexdmbldff3dmbldff3dmbldff3dlbddbexerbpedf5elbpe7f5edc9d8fjekc9dffjh0bph2f5dlbddbexc8bhcof0c8bbcoetena7exd2en9nexciena7exd2c8bhcof0dgblf1f3d9blevf3d9bsevf9dgbsf1f9dmblf8f3dgblf1f3'
  },
  'siwan-1': {
    'tall': 0.586,
    'at': 'dydgd7gedydgd7gedue4cxgudue4cxgudue4cxgudydgd7gedbe4cdgucve8c6gxdjekcth5dwekddh5ggeogyh8dydgd7gedod2dmg4docwdmfxe7d4elfoe7clelf4e7d4elfodod2dmg4ccd8ckg8c6d8ceg8c6dfcegfccdfckgfcjd8crg8ccd8ckg8'
  },
  'siwan-2': {
    'tall': 0.618,
    'at': 'ebcwdbg0ebcwdbg0etdgdegeetdgdegeetdgdegeebcwdbg0e9dgcuged5dccggbdydkclggeedkd5gggze0h9grebcwdbg0e9cie0fpe9cbe0fjencletfaenc1eteqencletfae9cie0fpcycpd2fucscpcvfucscvcvg1cycvd2g1d5cpd9fucycpd2fu'
  },
  'siwan-3': {
    'tall': 0.658,
    'at': 'dxc9czfjdxc9czfje4cwd5g0e4cwd5g0e4cwd5g0dxc9czfjdkcwclg0cschbkfpdmcwc5g0e2cwcog0fgdsfigmdxc9czfjdpbtdtf8dpbmdtf2e6cle0fae6c1e0eqe6cle0fadpbtdtf8c6cdcmfmbzcdcffmbzcjcfftc6cjcmftcccdcsfmc6cdcmfm'
  },
  'siwan-demon': {
    'tall': 0.704,
    'at': 'c3bhauf0c3bhauf0cbbpawf5cbbpawf5cbbpawf5c3bhauf0brbpabf5bkbpa5f5cbcea0flcicea7flc6ctbvfxc3bhauf0b8bhaqf0b8bbaqetbt9jb7cmbt90b7c2bt9jb7cmb8bhaqf0ddbpd3f5d7bpcxf5d7bwcxfcddbwd3fcdkbpdaf5ddbpd3f5'
  },
  'siwan-god': {
    'tall': 0.737,
    'at': 'c3axb7emc3axb7emc5b5b7esc5b5b7esc5b5b7esc3axb7emcibdbbexccbdb4exccc1awfecic1b3fecpbxd9fbc3axb7embnaic1ebbnabc1e4c38nc5bvc383c5bbc38nc5bvbnaic1ebcoaxd0emciaxcuemcib4cuetcob4d0etcvaxd7emcoaxd0em'
  },
  'siwan-robot': {
    'tall': 0.711,
    'at': 'dvbddvexdvbddvexe1cdcxfme1cdcxfme1cdcxfmdvbddvexdhcdcefmctbtc5f8e4cdcwfmejcddgfmggc9hifjdvbddvexdjawdfeldjaqdfefe4bweueue4bceueae4bweueudjawdfelccbtczf8c5btctf8c5c0ctffccc0czffcibtd6f8ccbtczf8'
  },
  'sori-1': {
    'tall': 0.586,
    'at': 'dodgdogedodgdogedododogjdododogjdododogjdodgdogeegdkekgge9dkedggfre4f4gufye4fagufzecfzh0dodgdogecqdcd0gbcqd6d0g4e4amedd2e4a2edcje4amedd2cqdcd0gbcqe4djgucje4ddgucjeaddh1cqeadjh1cwe4dqgucqe4djgu'
  },
  'sori-2': {
    'tall': 0.618,
    'at': 'dgcwd6g0dgcwd6g0dqd4deg5dqd4deg5dqd4deg5dgcwd6g0dod8d9g8did8d2g8fedse7gmfldsedgmfqdkg0ggdgcwd6g0cxcld3frcxced3fle6a6eacre69meac8e6a6eacrcxcld3frchdgd5gecadgcygecadncygkchdnd5gkcodgdbgechdgd5ge'
  },
  'sori-3': {
    'tall': 0.658,
    'at': 'e6c9difje6c9difje4chdbfpe4chdbfpe4chdbfpe6c9difjdscdddfmdmcdd6fmdkd4c8g5dqd4cfg5g0cdf0fme6c9difjdebtd6f8debmd6f2f499fmc6f48pfmbnf499fmc6debtd6f8e6cdf2fme0cdevfme0cjevfte6cjf2ftedcdf8fme6cdf2fm'
  },
  'sori-demon': {
    'tall': 0.704,
    'at': 'cnbhc9f0cnbhc9f0crbpchf5crbpchf5crbpchf5cnbhc9f0dsbpduf5dlbpdnf5cecwbdg0clcwbjg0ckd4c6g5cnbhc9f0crb5ddescrazddele29hdmcie28xdmbye29hdmcicrb5ddescybtduf8csbtdnf8csc0dnffcyc0duffd5bte0f8cybtduf8'
  },
  'sori-god': {
    'tall': 0.737,
    'at': 'btaxbjembtaxbjembtb5bhesbtb5bhesbtb5bhesbtaxbjembgatbgejb9atb9ejb9c1abfebgc1aifeb8c1befebtaxbjemb0aib8ebb0abb8e4bw8tboc1bw89bobhbw8tboc1b0aib8ebapb9bceuaib9b6euaibgb6f1apbgbcf1avb9bjeuapb9bceu'
  },
  'sori-robot': {
    'tall': 0.711,
    'at': 'd3bdcnexd3bdcnexd4blcsf3d4blcsf3d4blcsf3d3bdcnexenbhf9f0ehbhf2f0dubxd0fbe0bxd7fbgmbpggf5d3bdcnexbvawcselbvaqcsefdw8jewbmdw7zewb2dw8jewbmbvawcselc8axdremc1axdkemc1b4dketc8b4dretceaxdyemc8axdrem'
  },
  'taeon-1': {
    'tall': 0.586,
    'at': 'dsdgdfgedsdgdfgedvdodlgjdvdodlgjdvdodlgjdsdgdfgefgdsewgmf9dsepgmfoegfgh2fvegfnh2g9ekgqh5dsdgdfgedadgd4gedadad4g7e7bidndze7azdndge7bidndzdadgd4gecudwd4gpcodwcxgpcoe3cxgvcue3d4gvd1dwdbgpcudwd4gp'
  },
  'taeon-2': {
    'tall': 0.618,
    'at': 'dwcwdkg0dwcwdkg0djd4d9g5djd4d9g5djd4d9g5dwcwdkg0f6dceqgbezdcejgbg4e8fugxgbe8g1gxg2e8gsgxdwcwdkg0cwcicwfpcwcbcwfje9ave0dje9abe0cze9ave0djcwcicwfpcxd0dhg3cqd0dag3cqd7dag9cxd7dhg9d3d0dng3cxd0dhg3'
  },
  'taeon-3': {
    'tall': 0.658,
    'at': 'eec9dufjeec9dufje2chdkfpe2chdkfpe2chdkfpeec9dufjebd8dyg8e5d8drg8egdkd5ggendkdbggdpe0d7greec9dufje2c5ddfge2byddfaehardwdgeha7dwcwehardwdge2c5ddfgd5d0d9g3czd0d3g3czd7d3g9d5d7d9g9dcd0dgg3d5d0d9g3'
  },
  'taeon-demon': {
    'tall': 0.704,
    'at': 'dfbhcxf0dfbhcxf0dbbtcxf8dbbtcxf8dbbtcxf8dfbhcxf0d9bdczexd3bdctexdoc9clfjdvc9csfjetd4edg5dfbhcxf0cmbhcef0cmbbceetdl96cmc8dl8ncmbpdl96cmc8cmbhcef0dlcddvfmdfcddofmdfcjdoftdlcjdvftdscde2fmdlcddvfm'
  },
  'taeon-god': {
    'tall': 0.737,
    'at': 'beaxblembeaxblemb7b5bfesb7b5bfesb7b5bfesbeaxblembsaxbyemblaxbremcgbdbtexcnbdbzexcwbhcsf0beaxblemayaqbjehayajbjeacg8qcyc3cg87cybkcg8qcyc3ayaqbjehbrbhd5f0blbhcyf0blbocyf6brbod5f6bybhdbf0brbhd5f0'
  },
  'taeon-robot': {
    'tall': 0.711,
    'at': 'dobdddexdobdddexdgbld6f3dgbld6f3dgbld6f3dobdddexfnblezf3fgbletf3e0cdd2fme6cdd9fmgbc9h1fjdobdddexccb9cqeuccb3cqeods9veacuds9ceacads9veacuccb9cqeud8c1e0fed1c1dtfed1c7dtfkd8c7e0fkdfc1e6fed8c1e0fe'
  },
  'tiger-1': {
    'tall': 0.579,
    'at': 'ffdkezggffdkezggf5ekezh5f5ekezh5f5ekezh5ffdkezggdoe9e9h20000000000000000g3djetgkeddpfogoffdkezggerd6exg7erd0exg0f3crerfgf3c7erexf3crerfgerd6exg7fdegfdh2f6egf6h2f6emf6h9fdemfdh9fkegfkh2fdegfdh2'
  },
  'tiger-2': {
    'tall': 0.671,
    'at': 'fbbyfffafbbyfffaf0def8gaf0def8gaf0def8gafbbyfffabocud7g20000000000000000fobye1fgdkcyf1g5fbbyfffae3cielfoe3cbelfhelclerfaelc1ereqelclerfae3cielfofkehfah1fdehf3h1fdeof3h8fkeofah8fqehfgh1fkehfah1'
  },
  'tiger-3': {
    'tall': 0.691,
    'at': 'e8bkeceye8bkeceyebcjenfnebcjenfnebcjenfne8bkeceyc6cqd5fz0000000000000000f2bmfef7cyc6ejfle8bkeceydkb5dsemdkazdsefduc1doewdubhdoecduc1doewdkb5dsemdwcpeefodqcpe8fodqcve8fvdwcveefve3cpelfodwcpeefo'
  },
  'tiger-demon': {
    'tall': 0.711,
    'at': 'enbbezetenbbezetencieyfoencieyfoencieyfoenbbezetbwcmd7fw0000000000000000ezb9d6eydscifdfuenbbezete0bbekete0b4ekenebbheheiebaxehdyebbheheie0bbeketetcyf1fzencyevfzend4evg5etd4f1g5f0cyf8fzetcyf1fz'
  },
  'tiger-god': {
    'tall': 0.717,
    'at': 'evb7eperevb7eperexc2evfdexc2evfdexc2evfdevb7eperc8cmdkfw0000000000000000f8b5efevd3bqeqfaevb7eperemavfgeiemaofgecehb5eleaehameldqehb5eleaemavfgeifccueyfwf5cuerfwf5d0erg3fcd0eyg3ficuf4fwfccueyfw'
  },
  'tiger-robot': {
    'tall': 0.704,
    'at': 'f6bcemesf6bcemesevcfejfkevcfejfkevcfejfkf6bcemesccd6dbga0000000000000000fabdd7f1d7caexfof6bcemese8anenebe8ahene4dwbmdsekdwb3dse0dwbmdseke8anenebebcbe4fhe5cbdxfhe5cidxfoebcie4foeicbeafhebcbe4fh'
  },
  'yul-1': {
    'tall': 0.586,
    'at': 'djdgctgedjdgctgedodocygjdodocygjdodocygjdjdgctgeeeecdqh0ccd2dkg4fjeoerh8h1fjg7hufrewgghedjdgctgecwdccwgbcwd6cwg4e5bddzdye5atdzdee5bddzdycwdccwgbcododbgjchdod5gjchdvd5gqcodvdbgqcudodigjcododbgj'
  },
  'yul-2': {
    'tall': 0.618,
    'at': 'dbcwc1g0dbcwc1g0dhd4c7g5dhd4c7g5dhd4c7g5dbcwc1g0dbd0d1g3bncic3fpdydwd9gpgcezefhgfhe8evgxdbcwc1g0cncpc9fucncic9foedate4dkedaae4d0edate4dkcncpc9fucpd8ctg8cid8cmg8cidfcmgfcpdfctgfcvd8czg8cpd8ctg8'
  },
  'yul-3': {
    'tall': 0.658,
    'at': 'ebc9e5fjebc9e5fje9che2fpe9che2fpe9che2fpebc9e5fjdschdffpckbtd2f8e4dcd3gbfsecdxh0dedgdegeebc9e5fjdjc1d5fedjbud5f7e3a3e5cze39je5cge3a3e5czdjc1d5fectcldbfrcmcld4frcmcrd4fyctcrdbfyczcldhfrctcldbfr'
  },
  'yul-demon': {
    'tall': 0.704,
    'at': 'dwbhd0f0dwbhd0f0e2bpd8f5e2bpd8f5e2bpd8f5dwbhd0f0egbtczf8e9btcsf8dlctckfxdsctcqfxdpd8d9g8dwbhd0f0e4b9doeue4b3doeoe296e2c2e28ne2bje296e2c2e4b9doeuctc1crfecmc1ckfecmc7ckfkctc7crfkczc1cxfectc1crfe'
  },
  'yul-god': {
    'tall': 0.737,
    'at': 'csaxbtemcsaxbtemcqb5btescqb5btescqb5btescsaxbtemcaaxbjemc4axbcemcac5b9fgchc5bgfgcycdc1fmcsaxbtembuagb4eabua9b4e3ee8jd7bsee7zd7b8ee8jd7bsbuagb4eaccb5ceesc6b5c8esc6bcc8eyccbcceeycjb5clesccb5cees'
  },
  'yul-robot': {
    'tall': 0.711,
    'at': 'dkbddbexdkbddbexdkbldbf3dkbldbf3dkbldbf3dkbddbexe7c1dvfecmawedelfocpelfugidsf9gmfxd4h3g5dkbddbexbzbdcdexbzb7cderdy9rdqcrdy98dqc7dy9rdqcrbzbdcdexbxc9d2fjbqc9cvfjbqcfcvfqbxcfd2fqc3c9d9fjbxc9d2fj'
  }
};
