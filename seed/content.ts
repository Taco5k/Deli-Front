// Home page and "about" content. All people and businesses here are made up.

export const content = {
  hero: {
    title: 'Tools that show up for work',
    arTitle: 'عدة تشتغل وياك',
    description: 'Power tools, hand tools and safety gear, stocked in Baghdad and delivered to all 18 governorates.',
    arDescription: 'عدد كهربائية ويدوية ومعدات سلامة، مخزنة ببغداد وتوصل لكل المحافظات الـ18.',
    image: '/products/drill.svg',
    redirectButton: 'Browse the catalogue',
    arRedirectButton: 'تصفح الكتالوج',
    miniTitle1: 'Next-day in Baghdad', arMiniTitle1: 'توصيل باچر ببغداد',
    miniDescription1: 'Order before 4 PM and it ships the same day.',
    arMiniDescription1: 'اطلب قبل الساعة 4 العصر ويطلع بنفس اليوم.',
    miniTitle2: 'One-year warranty', arMiniTitle2: 'ضمان سنة',
    miniDescription2: 'Every power tool is covered for twelve months.',
    arMiniDescription2: 'كل العدد الكهربائية مضمونة 12 شهر.',
    miniTitle3: 'Cash on delivery', arMiniTitle3: 'الدفع عند الاستلام',
    miniDescription3: 'Pay the driver when the box is in your hands.',
    arMiniDescription3: 'ادفع للمندوب من يوصلك الطلب.',
  },
  about: {
    title: 'A tool counter in Al-Sinak since 2009',
    arTitle: 'محل عدد بالسنك من 2009',
    description:
      'We started as one shop on Al-Sinak street selling to electricians and plumbers. Today the same team runs a warehouse, a delivery fleet and this store, and we still answer the phone ourselves.',
    arDescription:
      'بدينا بمحل واحد بشارع السنك نبيع للكهربائية والسباكين. اليوم نفس الفريق يدير مخزن وأسطول توصيل وهذا المتجر، وبعدنا نرد على التلفون بنفسنا.',
    redirectButton: 'About us', arRedirectButton: 'من نحن',
    image1: '/products/pipe-wrench.svg', image2: '/products/grinder.svg', image3: '/products/level.svg',
  },
  stats: {
    statName1: 'Products in stock', statArName1: 'منتج متوفر', statCount1: '1,200+',
    statName2: 'Orders delivered', statArName2: 'طلب موصل', statCount2: '38,000',
    statName3: 'Governorates', statArName3: 'محافظة', statCount3: '18',
    statName4: 'Years on Al-Sinak', statArName4: 'سنة بالسنك', statCount4: '17',
  },
  settings: {
    deliPhoneNumber: '+964 770 000 0000',
    deliEmail: 'hello@example.com',
    deliAddress: 'Al-Sinak Street, Al-Rusafa, Baghdad',
    deliArAddress: 'شارع السنك، الرصافة، بغداد',
    latitude: 33.3337, longitude: 44.4041,
    sameGovernorateDeliveryPrice: 5000,
    otherGovernorateDeliveryPrice: 8000,
  },
  testimonials: [
    {
      name: 'Haider Jassim', arName: 'حيدر جاسم', position: 'Electrician, Karrada', arPosition: 'كهربائي، الكرادة',
      comment: 'Ordered a multimeter and pliers at night, they were at my door before noon. Prices are the same as the shop.',
      arComment: 'طلبت ملتيميتر وكلاب بالليل ووصلوا قبل الظهر. الأسعار نفس المحل.', rating: 5, image: '',
    },
    {
      name: 'Zainab Ali', arName: 'زينب علي', position: 'Site engineer, Basra', arPosition: 'مهندسة موقع، البصرة',
      comment: 'We buy safety gear for the whole crew here. Delivery to Basra takes two days and nothing has been missing.',
      arComment: 'نشتري معدات السلامة لكل الكادر من هنا. التوصيل للبصرة يومين وما نقص شي.', rating: 5, image: '',
    },
    {
      name: 'Omar Saad', arName: 'عمر سعد', position: 'Carpenter, Erbil', arPosition: 'نجار، أربيل',
      comment: 'Circular saw is solid. I would like more blade sizes in stock.',
      arComment: 'المنشار الدائري قوي. أتمنى يوفرون قياسات شفرات أكثر.', rating: 4, image: '',
    },
  ],
  partners: [
    { name: 'Rafidain Contracting', logo: '' },
    { name: 'Tigris Build Co.', logo: '' },
    { name: 'Al-Noor Electrical', logo: '' },
    { name: 'Babil Plumbing Supply', logo: '' },
  ],
  news: [
    {
      title: 'Same-day delivery now covers all of Baghdad', arTitle: 'التوصيل بنفس اليوم صار يشمل كل بغداد',
      description: 'Orders placed before 4 PM in any Baghdad district now leave the warehouse the same afternoon.',
      arDescription: 'الطلبات قبل الساعة 4 العصر من أي منطقة ببغداد تطلع من المخزن بنفس اليوم.',
      image: '/products/cordless-drill.svg', images: [], isMain: true,
    },
    {
      title: 'Winter stock: heaters and extension cables', arTitle: 'بضاعة الشتاء: صوبات وتمديدات',
      description: 'New extension reels and heavy-duty cables arrived for the winter season.',
      arDescription: 'وصلت تمديدات وكيبلات ثقيلة جديدة لموسم الشتاء.',
      image: '/products/multimeter.svg', images: [], isMain: false,
    },
  ],
  questions: [
    {
      question: 'How long does delivery take?', arQuestion: 'شكد ياخذ التوصيل؟',
      answer: 'Next day inside Baghdad, two to three days for other governorates.',
      arAnswer: 'باچر داخل بغداد، ويومين لثلاثة للمحافظات.',
    },
    {
      question: 'Can I return a tool?', arQuestion: 'أكدر أرجع العدة؟',
      answer: 'Yes, within 7 days if it is unused and in its box.',
      arAnswer: 'إي، خلال 7 أيام إذا ما مستعملة وبكارتونها.',
    },
    {
      question: 'Do you sell wholesale?', arQuestion: 'تبيعون جملة؟',
      answer: 'Yes. Contractors and shops can call us for wholesale prices.',
      arAnswer: 'إي. المقاولين والمحلات يكدرون يتصلون بينا لأسعار الجملة.',
    },
  ],
}
