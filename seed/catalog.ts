// Demo catalogue. Prices are in Iraqi dinar and roughly match Baghdad retail prices in 2026.
// Images point at line drawings served by the store app (store/public/products).

export type SeedItem = {
  ref: string
  name: string
  arName: string
  details: string
  arDetails: string
  description: string
  arDescription: string
  image: string
  price: number
  quantity: number
  specs: Record<string, string>
  sale?: number
}

export type SeedCategory = {
  key: string
  name: string
  arName: string
  description: string
  arDescription: string
  image: string
  items: SeedItem[]
}

export const categories: SeedCategory[] = [
  {
    key: 'power',
    name: 'Power Tools',
    arName: 'العدد الكهربائية',
    description: 'Drills, grinders and saws for site and workshop.',
    arDescription: 'دريلات وصواريخ ومناشير للورشة والموقع.',
    image: '/products/drill.svg',
    items: [
      {
        ref: 'PT-1050', name: 'Hammer Drill 1050W', arName: 'دريل همر 1050 واط',
        details: '13 mm keyless chuck, two speeds, hammer mode for concrete',
        arDetails: 'ظرف 13 ملم بدون مفتاح، سرعتين، وضع تكسير للكونكريت',
        description: 'Everyday drill for brick, concrete and steel. #drill #concrete',
        arDescription: 'دريل يومي للطابوق والكونكريت والحديد. #دريل',
        image: '/products/drill.svg', price: 68000, quantity: 126, sale: 59000,
        specs: { Power: '1050 W', Chuck: '13 mm', 'No-load speed': '0–2800 rpm', Weight: '2.4 kg' },
      },
      {
        ref: 'PT-2018', name: 'Cordless Drill 20V', arName: 'دريل شحن 20 فولت',
        details: 'Two 2.0 Ah batteries, charger and carry case',
        arDetails: 'بطاريتين 2 أمبير مع شاحن وحقيبة',
        description: 'Light cordless driver for furniture and fixing work. #drill #cordless',
        arDescription: 'دريل شحن خفيف لتركيب الأثاث والتثبيت. #دريل',
        image: '/products/cordless-drill.svg', price: 95000, quantity: 75,
        specs: { Voltage: '20 V', Battery: '2 × 2.0 Ah', Torque: '45 Nm', Weight: '1.3 kg' },
      },
      {
        ref: 'PT-4115', name: 'Angle Grinder 115 mm', arName: 'صاروخ قطع 115 ملم',
        details: '850 W motor, side handle and guard included',
        arDetails: 'محرك 850 واط مع مقبض جانبي وغطاء حماية',
        description: 'Cuts tile, steel and pipe. #grinder',
        arDescription: 'يقطع الكاشي والحديد والبوري. #صاروخ',
        image: '/products/grinder.svg', price: 42000, quantity: 180, sale: 36000,
        specs: { Power: '850 W', Disc: '115 mm', Speed: '11000 rpm', Spindle: 'M14' },
      },
      {
        ref: 'PT-7185', name: 'Circular Saw 185 mm', arName: 'منشار دائري 185 ملم',
        details: '1400 W, 0–45° bevel, laser guide',
        arDetails: '1400 واط، ميلان حتى 45 درجة، دليل ليزر',
        description: 'Straight cuts in wood and MDF. #saw',
        arDescription: 'قطع مستقيم للخشب والـ MDF. #منشار',
        image: '/products/saw.svg', price: 110000, quantity: 42,
        specs: { Power: '1400 W', Blade: '185 mm', 'Cut depth': '63 mm', Bevel: '0–45°' },
      },
    ],
  },
  {
    key: 'hand',
    name: 'Hand Tools',
    arName: 'العدد اليدوية',
    description: 'Pliers, wrenches, hammers and screwdrivers.',
    arDescription: 'كلابات ومفاتيح وچواكيچ ومفكات.',
    image: '/products/pliers.svg',
    items: [
      {
        ref: 'HT-2514', name: 'Pipe Wrench 14"', arName: 'مفتاح بوري 14 إنج',
        details: 'Drop-forged jaw, cast iron handle',
        arDetails: 'فك مطروق وذراع حديد زهر',
        description: 'For plumbing and water pipes up to 2 inches. #plumbing',
        arDescription: 'للسباكة وأنابيب الماء حتى 2 إنج. #سباكة',
        image: '/products/pipe-wrench.svg', price: 16500, quantity: 240,
        specs: { Length: '350 mm', 'Max pipe': '50 mm', Material: 'Cr-V steel' },
      },
      {
        ref: 'HT-1008', name: 'Combination Pliers 8"', arName: 'كلاب عام 8 إنج',
        details: 'Insulated grips rated to 1000 V',
        arDetails: 'مقابض معزولة حتى 1000 فولت',
        description: 'Grip, bend and cut wire. #electrical',
        arDescription: 'للمسك والثني وقص الأسلاك. #كهرباء',
        image: '/products/pliers.svg', price: 7500, quantity: 450, sale: 6000,
        specs: { Length: '200 mm', Insulation: '1000 V VDE', Material: 'Cr-V steel' },
      },
      {
        ref: 'HT-0516', name: 'Claw Hammer 16 oz', arName: 'چاكوچ نجار 16 أونصة',
        details: 'Fibreglass handle, anti-slip grip',
        arDetails: 'ذراع فايبر مع مقبض مانع للانزلاق',
        description: 'General carpentry and demolition. #carpentry',
        arDescription: 'لأعمال النجارة العامة والتكسير. #نجارة',
        image: '/products/hammer.svg', price: 9000, quantity: 285,
        specs: { Head: '450 g', Handle: 'Fibreglass', Length: '330 mm' },
      },
      {
        ref: 'HT-3312', name: 'Adjustable Wrench 12"', arName: 'مفتاح انگليزي 12 إنج',
        details: 'Opens to 34 mm, laser-etched scale',
        arDetails: 'يفتح حتى 34 ملم مع مسطرة محفورة',
        description: 'One wrench for most nuts in the house. #wrench',
        arDescription: 'مفتاح واحد لأغلب الصواميل بالبيت. #مفتاح',
        image: '/products/adjustable-wrench.svg', price: 11000, quantity: 210,
        specs: { Length: '300 mm', Opening: '0–34 mm', Finish: 'Chrome' },
      },
      {
        ref: 'HT-6032', name: 'Screwdriver Set, 32 pcs', arName: 'طقم مفكات 32 قطعة',
        details: 'Ratchet handle, 30 bits, extension',
        arDetails: 'مقبض سقاطة و30 رأس مع وصلة',
        description: 'Phillips, flat, Torx and hex bits in one case. #screwdriver',
        arDescription: 'رؤوس صليب وعادي وتوركس وألن بحقيبة وحدة. #مفك',
        image: '/products/screwdrivers.svg', price: 18000, quantity: 165,
        specs: { Pieces: '32', Bits: 'PH, SL, TX, HEX', Case: 'ABS' },
      },
    ],
  },
  {
    key: 'measure',
    name: 'Measuring',
    arName: 'أدوات القياس',
    description: 'Tapes, levels and testers.',
    arDescription: 'أمتار وميزانات وأجهزة فحص.',
    image: '/products/tape.svg',
    items: [
      {
        ref: 'MS-0508', name: 'Tape Measure 5 m', arName: 'متر 5 م',
        details: '25 mm blade, belt clip, auto lock',
        arDetails: 'شريط 25 ملم مع ماسكة حزام وقفل تلقائي',
        description: 'Metric and inch marks. #measuring',
        arDescription: 'علامات بالسنتمتر والإنج. #قياس',
        image: '/products/tape.svg', price: 4000, quantity: 900,
        specs: { Length: '5 m', Blade: '25 mm', Case: 'ABS + rubber' },
      },
      {
        ref: 'MS-1260', name: 'Spirit Level 60 cm', arName: 'ميزان ماء 60 سم',
        details: 'Aluminium body, three vials',
        arDetails: 'جسم ألمنيوم وثلاث فقاعات',
        description: 'For tiling, shelves and frames. #measuring',
        arDescription: 'للكاشي والرفوف والإطارات. #قياس',
        image: '/products/level.svg', price: 8500, quantity: 270,
        specs: { Length: '600 mm', Accuracy: '0.5 mm/m', Vials: '3' },
      },
      {
        ref: 'MS-9205', name: 'Digital Multimeter', arName: 'ملتيميتر رقمي',
        details: 'AC/DC voltage, current, resistance, continuity buzzer',
        arDetails: 'فولتية متناوبة ومستمرة، تيار، مقاومة، صافرة توصيل',
        description: 'First tool for any electrician. #electrical',
        arDescription: 'أول أداة لأي كهربائي. #كهرباء',
        image: '/products/multimeter.svg', price: 22000, quantity: 120, sale: 18500,
        specs: { 'DC voltage': '600 V', 'AC voltage': '600 V', Current: '10 A', Display: '2000 counts' },
      },
    ],
  },
  {
    key: 'garden',
    name: 'Garden',
    arName: 'الحدائق',
    description: 'Shears, rakes and hoses.',
    arDescription: 'مقصات وأشاعيب وصوندات.',
    image: '/products/shears.svg',
    items: [
      {
        ref: 'GD-5808', name: 'Pruning Shears', arName: 'مقص تقليم',
        details: 'SK5 blade, safety lock',
        arDetails: 'شفرة SK5 مع قفل أمان',
        description: 'Cuts branches up to 20 mm. #garden',
        arDescription: 'يقص أغصان حتى 20 ملم. #حدائق',
        image: '/products/shears.svg', price: 6500, quantity: 360,
        specs: { Length: '200 mm', 'Max cut': '20 mm', Blade: 'SK5' },
      },
      {
        ref: 'GD-5813', name: 'Hand Rake, 5 Tooth', arName: 'شاعوب يدوي 5 أسنان',
        details: 'Steel head, 31 cm',
        arDetails: 'رأس حديد بطول 31 سم',
        description: 'Loosens soil in pots and beds. #garden',
        arDescription: 'لتفكيك التربة بالسنادين والأحواض. #حدائق',
        image: '/products/rake.svg', price: 3500, quantity: 600,
        specs: { Length: '310 mm', Teeth: '5', Material: 'Carbon steel' },
      },
    ],
  },
  {
    key: 'safety',
    name: 'Safety',
    arName: 'السلامة',
    description: 'Gloves, glasses and helmets.',
    arDescription: 'كفوف ونظارات وخوذ.',
    image: '/products/helmet.svg',
    items: [
      {
        ref: 'SF-0301', name: 'Safety Helmet', arName: 'خوذة سلامة',
        details: 'ABS shell, 6-point harness, adjustable',
        arDetails: 'قشرة ABS وحزام 6 نقاط قابل للتعديل',
        description: 'Site helmet for construction work. #safety',
        arDescription: 'خوذة لمواقع البناء. #سلامة',
        image: '/products/helmet.svg', price: 7000, quantity: 420,
        specs: { Shell: 'ABS', Harness: '6-point', Standard: 'EN 397' },
      },
      {
        ref: 'SF-0412', name: 'Work Gloves, 12 pairs', arName: 'كفوف عمل 12 زوج',
        details: 'Nitrile-coated palm',
        arDetails: 'كف مطلي نتريل',
        description: 'Grip for oily and wet work. #safety',
        arDescription: 'مسكة قوية للشغل الدهني والرطب. #سلامة',
        image: '/products/gloves.svg', price: 15000, quantity: 225,
        specs: { Pairs: '12', Coating: 'Nitrile', Size: 'L' },
      },
    ],
  },
]

export const bundles = [
  {
    name: 'Electrician Starter Kit', arName: 'عدة الكهربائي',
    description: 'Multimeter, insulated pliers and the 32 piece screwdriver set.',
    arDescription: 'ملتيميتر وكلاب معزول وطقم مفكات 32 قطعة.',
    image: '/products/multimeter.svg', refs: ['MS-9205', 'HT-1008', 'HT-6032'], price: 42000,
  },
  {
    name: 'Plumber Kit', arName: 'عدة السباك',
    description: 'Pipe wrench, adjustable wrench and a 5 m tape.',
    arDescription: 'مفتاح بوري ومفتاح انگليزي ومتر 5 م.',
    image: '/products/pipe-wrench.svg', refs: ['HT-2514', 'HT-3312', 'MS-0508'], price: 28000,
  },
]
