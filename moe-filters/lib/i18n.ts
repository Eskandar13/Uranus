export type Locale = "en" | "ar";

export type FilterKey = "oil" | "air" | "cabin" | "fuel" | "atf";
export type CityKey =
  | "latakia"
  | "tartus"
  | "aleppo"
  | "idlib"
  | "hama"
  | "homs"
  | "damascus"
  | "daraa"
  | "suwayda"
  | "raqqa"
  | "deir"
  | "hasakah"
  | "qamishli"
  | "palmyra";

export interface FilterItem {
  key: FilterKey;
  tag: string;
  name: string;
  lead: string;
  body: string;
  interval: string;
  protects: string;
}

export interface StatCard {
  title: string;
  value: string;
  unit?: string;
  footer: string;
  labels?: string[];
}

export interface Dict {
  locale: Locale;
  dir: "ltr" | "rtl";
  meta: { title: string; description: string };
  skip: string;
  nav: {
    links: { href: string; label: string }[];
    call: string;
    menu: string;
    close: string;
    langLabel: string;
    langHref: string;
    langName: string;
  };
  hero: {
    eyebrow: string;
    title1: string;
    title2: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
    specs: { k: string; v: string }[];
    scroll: string;
  };
  tape: string[];
  range: {
    eyebrow: string;
    title: string;
    lead: string;
    items: FilterItem[];
    intervalLabel: string;
    protectsLabel: string;
    ask: string;
    askMessage: string;
    note: string;
  };
  lab: {
    eyebrow: string;
    title: string;
    lead: string;
    on: string;
    off: string;
    stopped: string;
    reaching: string;
    hint: string;
    inlet: string;
    outlet: string;
    media: string;
    wear: string;
  };
  why: {
    eyebrow: string;
    title: string;
    reveal: string;
    cards: { t: string; d: string }[];
    origin: { k: string; v: string }[];
  };
  numbers: {
    eyebrow: string;
    title: string;
    lead: string;
    hint: string;
    cards: StatCard[];
  };
  about: {
    eyebrow: string;
    titleA: string;
    titleB: string;
    body: string;
    mapEyebrow: string;
    mapTitle: string;
    mapLead: string;
    hq: string;
    cities: Record<CityKey, string>;
    photos: Record<"latakia" | "damascus" | "hama" | "homs", string>;
  };
  finder: {
    eyebrow: string;
    title: string;
    lead: string;
    make: string;
    model: string;
    modelPh: string;
    year: string;
    engine: string;
    enginePh: string;
    needs: string;
    choose: string;
    other: string;
    submit: string;
    catalog: string;
    catalogNote: string;
    message: string;
    steps: string[];
    filterNames: Record<FilterKey, string>;
  };
  team: {
    eyebrow: string;
    title: string;
    lead: string;
    members: { initials: string; name: string; alt?: string; role: string }[];
  };
  contact: {
    eyebrow: string;
    title: string;
    addressLabel: string;
    address: string;
    supportLabel: string;
    call: string;
    whatsapp: string;
    maps: string;
    hoursLabel: string;
    hours: string;
  };
  footer: {
    tagline: string;
    trademark: string;
    creditsTitle: string;
    creditsIntro: string;
    rights: string;
    top: string;
    sections: string;
    reach: string;
  };
}

const en: Dict = {
  locale: "en",
  dir: "ltr",
  meta: {
    title: "Moe Filters | Genuine MANN-FILTER filters in Syria",
    description:
      "Official MANN-FILTER distributor in Syria. Genuine oil, air, cabin, fuel and transmission fluid filters for passenger cars, from Latakia, with real support.",
  },
  skip: "Skip to content",
  nav: {
    links: [
      { href: "#range", label: "Filters" },
      { href: "#lab", label: "How it works" },
      { href: "#why", label: "Why MANN" },
      { href: "#about", label: "About" },
      { href: "#contact", label: "Contact" },
    ],
    call: "Call support",
    menu: "Menu",
    close: "Close",
    langLabel: "Switch to Arabic",
    langHref: "/ar/",
    langName: "عربي",
  },
  hero: {
    eyebrow: "Official MANN-FILTER distributor · Syria",
    title1: "The right filter.",
    title2: "The first time.",
    lead: "Genuine oil, air, cabin, fuel and transmission fluid filters for passenger cars. Tell us your car, we find the exact part.",
    ctaPrimary: "Find your filter",
    ctaSecondary: "Call support",
    specs: [
      { k: "Distributor", v: "Official MANN-FILTER" },
      { k: "Quality", v: "Original equipment" },
      { k: "Range", v: "Oil · Air · Cabin · Fuel · ATF" },
      { k: "Base", v: "Latakia, Syria" },
    ],
    scroll: "Scroll",
  },
  tape: ["Genuine MANN-FILTER", "Official distributor in Syria", "German engineering", "Made to fit"],
  range: {
    eyebrow: "The range",
    title: "Five filters. One standard.",
    lead: "Every filter we sell is genuine MANN-FILTER, built to the same specification carmakers fit at the factory.",
    items: [
      {
        key: "oil",
        tag: "Oil",
        name: "Oil filters",
        lead: "A new filter with every oil change protects your engine.",
        body: "A clogged filter opens its bypass valve, and unfiltered oil goes straight to the engine. Tell us your car and we find the exact one.",
        interval: "Every oil change",
        protects: "Bearings, turbo, camshaft",
      },
      {
        key: "air",
        tag: "Air",
        name: "Air filters",
        lead: "Better engine performance. Better fuel economy.",
        body: "The engine breathes through this panel. A dirty one costs power and fuel. Check it at every service and change it when it turns grey.",
        interval: "Check every service",
        protects: "Power and fuel economy",
      },
      {
        key: "cabin",
        tag: "Cabin",
        name: "Cabin filters",
        lead: "Keeps allergens, mold and bad smells out of your car.",
        body: "It catches dust and pollen before they reach the vents. Change it once a year, sooner on dusty roads. A blocked one also makes the AC weaker.",
        interval: "Once a year",
        protects: "You, and your AC",
      },
      {
        key: "fuel",
        tag: "Fuel",
        name: "Fuel filters",
        lead: "Protects injectors from dirt and water.",
        body: "Fuel can carry dirt and water. Modern injectors are precise and easy to damage. A good fuel filter is the cheap way to protect them.",
        interval: "Per service schedule",
        protects: "Injectors and fuel pump",
      },
      {
        key: "atf",
        tag: "ATF",
        name: "Transmission filters",
        lead: "Clean fluid for smooth, quiet shifts.",
        body: "Automatic gearboxes run on clean fluid. Change the filter with every fluid service to keep shifts smooth and the gearbox healthy.",
        interval: "Every fluid service",
        protects: "Gearbox and valve body",
      },
    ],
    intervalLabel: "Change",
    protectsLabel: "Protects",
    ask: "Ask about this filter",
    askMessage: "Hello Moe Filters, I need a {filter} for my car: ",
    note: "Passenger cars today. More vehicle types soon.",
  },
  lab: {
    eyebrow: "Inside the filter",
    title: "See what a filter stops.",
    lead: "Dirt, metal wear and soot travel with every drop of oil. Switch the filter off and watch where they go.",
    on: "Filter on",
    off: "No filter",
    stopped: "Particles stopped",
    reaching: "Reaching the engine",
    hint: "Move through the flow",
    inlet: "Dirty oil in",
    outlet: "Clean oil out",
    media: "Filter media",
    wear: "Engine wear",
  },
  why: {
    eyebrow: "Why MANN-FILTER",
    title: "German engineering, made to fit.",
    reveal:
      "MANN-FILTER is the aftermarket brand of MANN+HUMMEL, the German filtration specialist founded in 1941. Many cars leave the factory with the same filters. Now they are here in Syria, with real people behind them.",
    cards: [
      { t: "Original-equipment quality", d: "The same filters many carmakers fit at the factory." },
      { t: "Made for your car", d: "Exact fit, correct flow, no guessing." },
      { t: "Genuine, with support", d: "Real parts, real advice." },
    ],
    origin: [
      { k: "Brand", v: "MANN-FILTER" },
      { k: "Maker", v: "MANN+HUMMEL" },
      { k: "Origin", v: "Ludwigsburg, Germany" },
    ],
  },
  numbers: {
    eyebrow: "By the numbers",
    title: "Built to fit. Proven to last.",
    lead: "A few figures behind every box we hand over.",
    hint: "Drag, click or use the arrow keys",
    cards: [
      { title: "Genuine\nMANN-FILTER", value: "100", unit: "%", footer: "Official distributor, Syria", labels: ["Copy", "Genuine"] },
      { title: "Filter families\nin stock", value: "5", footer: "Oil · Air · Cabin · Fuel · ATF" },
      { title: "German filtration\nsince", value: "1941", footer: "MANN+HUMMEL, Ludwigsburg" },
      { title: "Cabin filter\nchange", value: "12", unit: "mo", footer: "Sooner on dusty roads", labels: ["Service", "in", "out"] },
    ],
  },
  about: {
    eyebrow: "About",
    titleA: "The right part.",
    titleB: "Right here.",
    body: "Moe Filters is the official MANN-FILTER distributor in Syria, bringing genuine filters to drivers and workshops across the country. One simple idea: the right part, available here.",
    mapEyebrow: "Coverage",
    mapTitle: "From Latakia, across Syria.",
    mapLead: "We supply drivers and workshops across the country from our base on Baghdad Street, Latakia.",
    hq: "HQ",
    cities: {
      latakia: "Latakia",
      tartus: "Tartus",
      aleppo: "Aleppo",
      idlib: "Idlib",
      hama: "Hama",
      homs: "Homs",
      damascus: "Damascus",
      daraa: "Daraa",
      suwayda: "As-Suwayda",
      raqqa: "Raqqa",
      deir: "Deir ez-Zor",
      hasakah: "Al-Hasakah",
      qamishli: "Qamishli",
      palmyra: "Palmyra",
    },
    photos: {
      latakia: "Fishing boats, Latakia",
      damascus: "Al-Hamidiyah Souq, Damascus",
      hama: "Noria of Hama",
      homs: "Krak des Chevaliers, near Homs",
    },
  },
  finder: {
    eyebrow: "Filter finder",
    title: "Tell us your car. We find the filter.",
    lead: "Send your car details on WhatsApp. Our team replies with the exact MANN-FILTER part for it.",
    make: "Make",
    model: "Model",
    modelPh: "e.g. Cerato",
    year: "Year",
    engine: "Engine",
    enginePh: "e.g. 1.6 petrol (optional)",
    needs: "Filters you need",
    choose: "Choose",
    other: "Other",
    submit: "Send on WhatsApp",
    catalog: "Search the official MANN-FILTER catalog",
    catalogNote: "Prefer to look it up yourself?",
    message: "Hello Moe Filters, I need: {needs}.\nCar: {car}",
    steps: ["Your car", "Your filters", "Our reply"],
    filterNames: { oil: "Oil filter", air: "Air filter", cabin: "Cabin filter", fuel: "Fuel filter", atf: "Transmission filter" },
  },
  team: {
    eyebrow: "Team",
    title: "The team behind Moe Filters.",
    lead: "A small team in Latakia that knows filters, and picks up the phone.",
    members: [
      { initials: "MK", name: "Moe Kateb", role: "CEO" },
      { initials: "OA", name: "Obada Alrayes", role: "CFO" },
      { initials: "MF", name: "Muhammad Fittahi", role: "COO" },
      { initials: "MK", name: "Muhammad Kamal", role: "Marketing Director" },
    ],
  },
  contact: {
    eyebrow: "Contact",
    title: "Call us. We will find your filter.",
    addressLabel: "Address",
    address: "Baghdad Street, Latakia, Syria",
    supportLabel: "Support",
    call: "Call support",
    whatsapp: "Message on WhatsApp",
    maps: "Open in Maps",
    hoursLabel: "Reply",
    hours: "Calls and WhatsApp",
  },
  footer: {
    tagline: "Official MANN-FILTER distributor in Syria.",
    trademark: "MANN-FILTER is a trademark of MANN+HUMMEL.",
    creditsTitle: "Photo credits",
    creditsIntro: "Photos from Wikimedia Commons, edited (cropped and toned).",
    rights: "© 2026 Moe Filters · Latakia, Syria",
    top: "Back to top",
    sections: "Sections",
    reach: "Reach us",
  },
};

const ar: Dict = {
  locale: "ar",
  dir: "rtl",
  meta: {
    title: "Moe Filters | فلاتر MANN-FILTER أصلية في سوريا",
    description:
      "الموزّع الرسمي لفلاتر MANN-FILTER في سوريا. فلاتر أصلية للزيت والهواء والمكيّف والوقود وزيت ناقل الحركة لسيارات الركاب، من اللاذقية، مع دعم حقيقي.",
  },
  skip: "تخطَّ إلى المحتوى",
  nav: {
    links: [
      { href: "#range", label: "الفلاتر" },
      { href: "#lab", label: "كيف يعمل" },
      { href: "#why", label: "لماذا MANN" },
      { href: "#about", label: "من نحن" },
      { href: "#contact", label: "تواصل" },
    ],
    call: "احكي معنا",
    menu: "القائمة",
    close: "إغلاق",
    langLabel: "Switch to English",
    langHref: "/",
    langName: "EN",
  },
  hero: {
    eyebrow: "الموزّع الرسمي لـ MANN-FILTER · سوريا",
    title1: "الفلتر الصحيح.",
    title2: "من أول مرة.",
    lead: "فلاتر أصلية للزيت والهواء والمكيّف والوقود وزيت ناقل الحركة لسيارات الركاب. أخبرنا بنوع سيارتك، ونجد لك القطعة المطابقة.",
    ctaPrimary: "دوّر على فلترك",
    ctaSecondary: "احكي معنا",
    specs: [
      { k: "التوزيع", v: "MANN-FILTER رسمي" },
      { k: "الجودة", v: "قطع أصلية للمصنع" },
      { k: "التشكيلة", v: "زيت · هواء · مكيّف · وقود · ناقل حركة" },
      { k: "المقر", v: "اللاذقية، سوريا" },
    ],
    scroll: "مرّر",
  },
  tape: ["MANN-FILTER أصلي", "الموزّع الرسمي في سوريا", "هندسة ألمانية", "مقاس دقيق لسيارتك"],
  range: {
    eyebrow: "التشكيلة",
    title: "خمسة فلاتر. معيار واحد.",
    lead: "كل فلتر نبيعه هو MANN-FILTER أصلي، مصنوع بنفس المواصفات التي تركّبها شركات السيارات في المصنع.",
    items: [
      {
        key: "oil",
        tag: "زيت",
        name: "فلاتر الزيت",
        lead: "فلتر جديد مع كل تبديل زيت يحمي محرّك سيارتك.",
        body: "الفلتر المسدود يفتح صمّام التجاوز، فيصل الزيت غير المفلتر إلى المحرّك مباشرة. أخبرنا بنوع سيارتك ونجد لك الفلتر المطابق.",
        interval: "مع كل تبديل زيت",
        protects: "المحامل والتيربو وعمود الكامات",
      },
      {
        key: "air",
        tag: "هواء",
        name: "فلاتر الهواء",
        lead: "أداء أفضل للمحرّك، واستهلاك أقل للوقود.",
        body: "يتنفّس المحرّك من خلال هذا الفلتر. الفلتر المتّسخ يكلّفك قوة ووقوداً. افحصه في كل صيانة، وغيّره عندما يصبح لونه رمادياً.",
        interval: "افحصه في كل صيانة",
        protects: "قوة المحرّك وتوفير الوقود",
      },
      {
        key: "cabin",
        tag: "مقصورة",
        name: "فلاتر المكيّف",
        lead: "تُبعد مسبّبات الحساسية والعفن والروائح الكريهة عن سيارتك.",
        body: "يلتقط الغبار وحبوب الطلع قبل أن تصل إلى فتحات التكييف. غيّره مرة في السنة، وأبكر على الطرق المغبرة. الفلتر المسدود يُضعف المكيّف أيضاً.",
        interval: "مرة في السنة",
        protects: "صحتك، والمكيّف",
      },
      {
        key: "fuel",
        tag: "وقود",
        name: "فلاتر الوقود",
        lead: "تحمي البخّاخات من الأوساخ والماء.",
        body: "قد يحمل الوقود أوساخاً وماء. البخّاخات الحديثة دقيقة وسهلة التلف، والفلتر الجيد هو الطريقة الأرخص لحمايتها.",
        interval: "حسب جدول الصيانة",
        protects: "البخّاخات ومضخة الوقود",
      },
      {
        key: "atf",
        tag: "ناقل حركة",
        name: "فلاتر ناقل الحركة",
        lead: "زيت نظيف لتبديل سلس وهادئ.",
        body: "علب السرعة الأوتوماتيكية تعمل بزيت نظيف. غيّر الفلتر مع كل تبديل لزيت ناقل الحركة ليبقى التبديل سلساً وعلبة السرعة بحالة جيدة.",
        interval: "مع كل تبديل لزيت الناقل",
        protects: "علبة السرعة وجسم الصمّامات",
      },
    ],
    intervalLabel: "التبديل",
    protectsLabel: "يحمي",
    ask: "اسأل عن هذا الفلتر",
    askMessage: "مرحباً Moe Filters، أحتاج {filter} لسيارتي: ",
    note: "لسيارات الركاب حالياً، وأنواع أخرى من المركبات قريباً.",
  },
  lab: {
    eyebrow: "داخل الفلتر",
    title: "شاهد ما يوقفه الفلتر.",
    lead: "الأوساخ وبرادة المعادن والسخام تدور مع كل قطرة زيت. أطفئ الفلتر وشاهد إلى أين تذهب.",
    on: "الفلتر يعمل",
    off: "بدون فلتر",
    stopped: "جزيئات تم إيقافها",
    reaching: "تصل إلى المحرّك",
    hint: "حرّك المؤشر داخل التدفّق",
    inlet: "زيت متّسخ يدخل",
    outlet: "زيت نظيف يخرج",
    media: "وسط الفلترة",
    wear: "اهتراء المحرّك",
  },
  why: {
    eyebrow: "لماذا MANN-FILTER",
    title: "هندسة ألمانية، مصنوعة لتناسب سيارتك.",
    reveal:
      "MANN-FILTER هي علامة قطع ما بعد البيع من MANN+HUMMEL، الشركة الألمانية المتخصصة بالفلترة منذ تأسيسها عام 1941. كثير من السيارات تخرج من المصنع بالفلاتر نفسها، وهي الآن هنا في سوريا، ومعها أشخاص حقيقيون.",
    cards: [
      { t: "جودة القطع الأصلية", d: "الفلاتر نفسها التي تركّبها كثير من شركات السيارات في المصنع." },
      { t: "مصنوع لسيارتك", d: "مقاس دقيق، وتدفّق صحيح، ومن دون تخمين." },
      { t: "أصلي، ومعه دعم", d: "قطع حقيقية ونصيحة حقيقية." },
    ],
    origin: [
      { k: "العلامة", v: "MANN-FILTER" },
      { k: "الشركة المصنّعة", v: "MANN+HUMMEL" },
      { k: "المنشأ", v: "لودفيغسبورغ، ألمانيا" },
    ],
  },
  numbers: {
    eyebrow: "بالأرقام",
    title: "مقاس دقيق. أداء يدوم.",
    lead: "بعض الأرقام وراء كل علبة نسلّمها.",
    hint: "اسحب أو انقر أو استخدم الأسهم",
    cards: [
      { title: "MANN-FILTER\nأصلي", value: "100", unit: "%", footer: "الموزّع الرسمي، سوريا", labels: ["تقليد", "أصلي"] },
      { title: "أنواع الفلاتر\nالمتوفّرة", value: "5", footer: "زيت · هواء · مكيّف · وقود · ناقل حركة" },
      { title: "فلترة ألمانية\nمنذ عام", value: "1941", footer: "MANN+HUMMEL، لودفيغسبورغ" },
      { title: "تبديل فلتر\nالمكيّف كل", value: "12", unit: "شهر", footer: "وأبكر على الطرق المغبرة", labels: ["صيانة", "↓", "↑"] },
    ],
  },
  about: {
    eyebrow: "من نحن",
    titleA: "القطعة الصحيحة.",
    titleB: "هنا.",
    body: "Moe Filters هي الموزّع الرسمي لفلاتر MANN-FILTER في سوريا، وتقدّم الفلاتر الأصلية للسائقين والورشات في كل أنحاء البلاد. فكرتنا بسيطة: القطعة الصحيحة، متوفّرة هنا.",
    mapEyebrow: "التغطية",
    mapTitle: "من اللاذقية، إلى كل سوريا.",
    mapLead: "نخدم السائقين والورشات في كل أنحاء البلاد من مقرّنا في شارع بغداد، اللاذقية.",
    hq: "المقر",
    cities: {
      latakia: "اللاذقية",
      tartus: "طرطوس",
      aleppo: "حلب",
      idlib: "إدلب",
      hama: "حماة",
      homs: "حمص",
      damascus: "دمشق",
      daraa: "درعا",
      suwayda: "السويداء",
      raqqa: "الرقة",
      deir: "دير الزور",
      hasakah: "الحسكة",
      qamishli: "القامشلي",
      palmyra: "تدمر",
    },
    photos: {
      latakia: "قوارب الصيد، اللاذقية",
      damascus: "سوق الحميدية، دمشق",
      hama: "ناعورة حماة",
      homs: "قلعة الحصن، قرب حمص",
    },
  },
  finder: {
    eyebrow: "دليل الفلاتر",
    title: "أخبرنا بسيارتك، ونجد لك الفلتر.",
    lead: "أرسل تفاصيل سيارتك على واتساب، ويردّ فريقنا برقم قطعة MANN-FILTER المطابقة لها.",
    make: "الشركة المصنّعة",
    model: "الطراز",
    modelPh: "مثلاً سيراتو",
    year: "سنة الصنع",
    engine: "المحرّك",
    enginePh: "مثلاً 1.6 بنزين (اختياري)",
    needs: "الفلاتر التي تحتاجها",
    choose: "اختر",
    other: "أخرى",
    submit: "أرسل على واتساب",
    catalog: "ابحث في كتالوج MANN-FILTER الرسمي",
    catalogNote: "تفضّل البحث بنفسك؟",
    message: "مرحباً Moe Filters، أحتاج: {needs}.\nالسيارة: {car}",
    steps: ["سيارتك", "فلاترك", "ردّنا"],
    filterNames: { oil: "فلتر زيت", air: "فلتر هواء", cabin: "فلتر مكيّف", fuel: "فلتر وقود", atf: "فلتر ناقل حركة" },
  },
  team: {
    eyebrow: "الفريق",
    title: "الفريق خلف Moe Filters.",
    lead: "فريق صغير في اللاذقية يعرف الفلاتر، ويردّ على الهاتف.",
    members: [
      { initials: "MK", name: "محمود كاتب", alt: "Moe Kateb", role: "الرئيس التنفيذي" },
      { initials: "OA", name: "عبادة الريس", alt: "Obada Alrayes", role: "المدير المالي" },
      { initials: "MF", name: "محمد فتاحي", alt: "Muhammad Fittahi", role: "مدير العمليات" },
      { initials: "MK", name: "محمد كمال", alt: "Muhammad Kamal", role: "مدير التسويق" },
    ],
  },
  contact: {
    eyebrow: "تواصل معنا",
    title: "احكي معنا، ومنلاقيلك الفلتر المناسب.",
    addressLabel: "العنوان",
    address: "شارع بغداد، اللاذقية، سوريا",
    supportLabel: "الدعم",
    call: "احكي معنا",
    whatsapp: "راسلنا عالواتساب",
    maps: "افتح في الخرائط",
    hoursLabel: "التواصل",
    hours: "اتصال وواتساب",
  },
  footer: {
    tagline: "الموزّع الرسمي لفلاتر MANN-FILTER في سوريا.",
    trademark: "MANN-FILTER علامة تجارية مملوكة لـ MANN+HUMMEL.",
    creditsTitle: "مصادر الصور",
    creditsIntro: "الصور من ويكيميديا كومنز، مع تعديل (قص وتلوين).",
    rights: "© 2026 Moe Filters · اللاذقية، سوريا",
    top: "للأعلى",
    sections: "الأقسام",
    reach: "تواصل",
  },
};

export const dictionaries: Record<Locale, Dict> = { en, ar };
export const getDict = (l: Locale) => dictionaries[l];
