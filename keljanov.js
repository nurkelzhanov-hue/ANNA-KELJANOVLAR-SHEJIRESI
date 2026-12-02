/* =====================================================================
   SHEJIRE MAǴLÍWMATLARÍ
   Jańa adam qosıw ushın:
   1) PEOPLE dizimine adamdı qosıń (id — birdeyi bolmawı kerek, latın háripleri).
   2) Súwreti bolsa photos/<id>.webp faylın salıń hám photo:true jazıń.
   3) TREE dúzilisinde sol adamdı ata-anasınıń kids dizimine qosıń.
   ===================================================================== */

window.KELJANOV_CONFIG = {
  title: "Anna Keljanovlar Shejiresi",
  // Telegram Mini App siltemesi (BotFather arqalı alǵannan keyin jazıń), mısalı:
  // "https://t.me/SizdinBot/shejire"
  appLink: "",
};

const U = "Kórsetilmegen";

// kind: ata | apa | kelin | kuyew  (kártochka reńi ushın)
window.KELJANOV_PEOPLE = [
  { id:"taynim", name:"Taynim", full:"Taynim", sex:"m", kind:"ata", role:"Úlken Ata", years:"", dates:"", ruw:"Anna", place:"Shımbay rayonı", status:"Qaytıs bolǵan", dead:true, edu:"", bio:"Shańaraqtıń eń úlken babası." },
  { id:"keljan", name:"Keljan Taynim uli", full:"Keljan Taynim uli", sex:"m", kind:"ata", role:"Ekinshi Ata", years:"", dates:"", ruw:"Anna", place:"Shımbay rayonı", status:"Qaytıs bolǵan", dead:true, edu:"", bio:"Shańaraqtıń ekinshi babası." },
  { id:"bazargul1", name:"Bazargul Qalila qizi", full:"Bazargul Qalila qizi", sex:"f", kind:"kelin", role:"Úlken Apa", years:"", dates:"", ruw:"", place:"Kegeyli rayonı", status:"Qaytıs bolǵan", dead:true, edu:"", bio:"Keljan atanıń ómirlik joldası." },

  { id:"najimatdin", name:"Keljanov Najimatdin", full:"Keljanov Najimatdin", sex:"m", kind:"ata", role:"Ushinshi Ata", years:"1916 — 1983", dates:"1916 jıl — 1983 jıl iyul", ruw:"Anna", place:"Shımbay rayonı, Tazqara awılı", status:"Nukus qalasında qaytıs bolǵan", dead:true, edu:"", bio:"Qurılısshı bolıp jumıs islegen. Shańaraqtıń tikarshı babası.", photo:true },
  { id:"bazargul2", name:"Najimova Bazargul", full:"Najimova Bazargul", sex:"f", kind:"kelin", role:"Apa (Áje)", years:"1914 — 1995", dates:"1914 jıl — 1995 jıl may", ruw:"Qazayaqlı", place:"Kegeyli rayonı", status:"Nukus qalasında qaytıs bolǵan", dead:true, edu:"", bio:"Shańaraqtıń úlken apası hám mútteber anası.", photo:true },

  { id:"sharapatdin", name:"Keljanov Sharapatdin", full:"Keljanov Sharapatdin", sex:"m", kind:"ata", role:"Ata", years:"1924 — 1995", dates:"1924 jıl — 1995 jıl fevral", ruw:"Anna", place:"Shımbay rayonı, Tazqara awılı", status:"1995 jıl fevralda qaytıs bolǵan", dead:true, edu:"", bio:"1941-1945 jılları urısqa qatnasqan. Ishki isler bóliminde uzaq jıllar múnasip xızmet etken.", photo:true },
  { id:"gulayim", name:"Sultanyazova Gúlayım", full:"Sultanyazova Gúlayım", sex:"f", kind:"kelin", role:"Apa (Áje)", years:"1928", dates:"1928 jıl", ruw:"", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń ómirlik joldası. Shańaraqqa kelin bolıp túsip, 9 perzentti dúnyaǵa keltirgen.", photo:true },

  // --- Sharapatdin hám Gúlayımnıń perzentleri ---
  { id:"gulzar", name:"Gulzar Sharapatdinovna", full:"Nazimova Gulzar Sharapatdinovna", sex:"f", kind:"apa", role:"1-Qızı", years:"1949", dates:"1949 jıl", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"", bio:"Sharapatdin atanıń birinshi qızı." },
  { id:"jumamurat", name:"Seytimbetov Jumamurat", full:"Seytimbetov Jumamurat", sex:"m", kind:"kuyew", role:"Kúyew Bala", years:"1947 — 2023", dates:"1947 jıl — 2023 jıl", ruw:"", place:"Shımbay rayonı", status:"Nukus qalasında qaytıs bolǵan", dead:true, edu:"", bio:"Gulzar apanıń ómirlik joldası, shańaraqtıń kúyew balası." },

  { id:"xayratdin", name:"Xayratdin Sharapatdinovich", full:"Keljanov Xayratdin Sharapatdinovich", sex:"m", kind:"ata", role:"2-Ulı", years:"1951", dates:"1951 jıl 24 avgust", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Orta", bio:"1974-jıldan 1994-jılǵa shekem Ishki isler bóliminde xızmet etken, hazirgi waqıtta napaqada.", photo:true },
  { id:"asiya", name:"Awezova Asiya Qallievna", full:"Awezova Asiya Qallievna", sex:"f", kind:"kelin", role:"Shańaraq Kelini", years:"1959", dates:"1959 jıl 14 may", ruw:"Qazayaqlı", place:"Qaraózek rayonı, Qazayaqlı awılı", status:"Tiri", edu:"Orta", bio:"Qalalıq poshta bóliminde xatker bolıp islegen. Shańaraqtıń múnasip kelini.", photo:true },

  { id:"ziyratdin", name:"Ziyratdin", full:"Keljanov Ziyratdin Sharapatdinovich", sex:"m", kind:"ata", role:"3-Ulı", years:"1954", dates:"1954 jıl", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń úshinshi ulı." },
  { id:"qizlargul", name:"Qizlargul", full:"Qizlargul", sex:"f", kind:"kelin", role:"Shańaraq Kelini", years:"", dates:"", ruw:"", place:"", status:"Tiri", edu:"", bio:"Ziyratdinnıń ómirlik joldası, shańaraq kelini." },

  { id:"gulsanem", name:"Gulsanem", full:"Keljanova Gulsanem Sharapatdinovna", sex:"f", kind:"apa", role:"4-Qızı", years:"", dates:"", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń qızı." },
  { id:"sheripbay", name:"Sheripbay", full:"Ayimbetov Sheripbay Saburovich", sex:"m", kind:"kuyew", role:"Kúyew Bala", years:"", dates:"", ruw:"", place:"", status:"Tiri", edu:"", bio:"Gulsanemniń ómirlik joldası, kúyew bala." },

  { id:"shaxsanem", name:"Shaxsanem", full:"Keljanova Shaxsanem Sharapatdinovna", sex:"f", kind:"apa", role:"5-Qızı", years:"", dates:"", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń besinshi qızı." },

  { id:"karamatdin", name:"Karamatdin", full:"Keljanov Karamatdin Sharapatdinovich", sex:"m", kind:"ata", role:"6-Ulı", years:"", dates:"", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń altınshı ulı." },
  { id:"anar", name:"Anar", full:"Anar", sex:"f", kind:"kelin", role:"Shańaraq Kelini", years:"", dates:"", ruw:"", place:"", status:"Tiri", edu:"", bio:"Karamatdinnıń ómirlik joldası, shańaraq kelini." },

  { id:"nuratdin", name:"Nuratdin", full:"Keljanov Nuratdin Sharapatdinovich", sex:"m", kind:"ata", role:"7-Ulı", years:"", dates:"", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń ulı." },
  { id:"aysha", name:"Aysha", full:"Aysha", sex:"f", kind:"kelin", role:"Shańaraq Kelini", years:"", dates:"", ruw:"", place:"", status:"Tiri", edu:"", bio:"Nuratdinnıń ómirlik joldası, shańaraq kelini." },

  { id:"genjexan", name:"Genjexan", full:"Keljanova Genjexan Sharapatdinovna", sex:"f", kind:"apa", role:"8-Qızı", years:"", dates:"", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń qızı." },

  { id:"gulbaxar", name:"Gulbaxar", full:"Keljanova Gulbaxar Sharapatdinovna", sex:"f", kind:"apa", role:"9-Qızı", years:"", dates:"", ruw:"Anna", place:"", status:"Tiri", edu:"", bio:"Sharapatdin atanıń toǵızınshı qızı." },
  { id:"baxtiyar1", name:"Baxtiyar", full:"Ikmetullaev Baxtiyar Bayjanovich", sex:"m", kind:"kuyew", role:"Kúyew Bala", years:"", dates:"", ruw:"", place:"", status:"Tiri", edu:"", bio:"Gulbaxardıń ómirlik joldası, kúyew bala." },

  // --- Xayratdin hám Asiyanıń perzentleri ---
  { id:"shamshetdin", name:"Shamshetdin", full:"Keljanov Shamshetdin Xayratdinovich", sex:"m", kind:"ata", role:"1-Ulı", years:"1980", dates:"1980 jıl 10 iyun", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Joqarı", bio:"Esapshı bolıp jumıs isleydi. Xayratdin ákemizdiń birinshi ulı.", photo:true },
  { id:"gulmiyra", name:"Gulmiyra", full:"Maxanbetova Gulmiyra Baxitovna", sex:"f", kind:"kelin", role:"Kelin", years:"1981", dates:"1981 jıl 11 fevral", ruw:"Qazayaqlı", place:"Nukus qalası", status:"Tiri", edu:"Orta", bio:"Shamshetdinniń ómirlik joldası, shańaraq kelini.", photo:true },

  { id:"baxtiyar", name:"Baxtiyar", full:"Keljanov Baxtiyar Xayratdinovich", sex:"m", kind:"ata", role:"2-Ulı", years:"1983", dates:"1983 jıl 8 yanvar", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Orta", bio:"Házirgi waqıtta qurılısshı bolıp jumıs isleydi. Xayratdin ákemizdiń ekinshi ulı." },
  { id:"gulchexra", name:"Gulchexra", full:"Atamuratova Gulchexra Nuratdinovna", sex:"f", kind:"kelin", role:"Kelin", years:"1983", dates:"1983 jıl 4 noyabr", ruw:"Ayteke", place:"Kegeyli rayonı", status:"Tiri", edu:"Orta", bio:"Baxtiyardıń ómirlik joldası, shańaraq kelini." },

  { id:"tursinay", name:"Tursinay", full:"Keljanova Tursinay Xayratdinovna", sex:"f", kind:"apa", role:"3-Qızı", years:"", dates:"29 aprel", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Orta", bio:"Xayratdin ákemizdiń qızı." },
  { id:"daryabay", name:"Daryabay", full:"Turdimuratov Daryabay", sex:"m", kind:"kuyew", role:"Kúyew Bala", years:"1985", dates:"1985 jıl 10 fevral", ruw:"Uygır", place:"Shımbay rayonı", status:"Tiri", edu:"Orta", bio:"Tursinaydıń ómirlik joldası, múnasip kúyew bala." },

  { id:"quralay", name:"Quralay", full:"Keljanova Quralay Xayratdinovna", sex:"f", kind:"apa", role:"4-Qızı", years:"1988", dates:"1988 jıl 17 mart", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Orta", bio:"Meyirbiyke bolıp jumıs isleydi. Xayratdin ákemizdiń tórtinshi perzenti.", photo:true },
  { id:"salamat", name:"Salamatdin", full:"Shimbergenov Salamatdin Ziynatdinovich", sex:"m", kind:"kuyew", role:"Kúyew Bala", years:"1986", dates:"1986 jıl 4 oktyabr", ruw:"Qoldawlı", place:"Taxiyatash rayonı", status:"Tiri", edu:"Joqarı", bio:"Quralaydıń ómirlik joldası, shańaraq kúyew balası.", photo:true },

  { id:"nurmux", name:"Nurmuxammeddin", full:"Keljanov Nurmuxammeddin Xayratdinovich", sex:"m", kind:"ata", role:"5-Ulı (Boydaq)", years:"1990", dates:"1990 jıl 20 may", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Joqarı", bio:"Xayratdin ákemizdiń ulı. Házirgi waqıtta uylenbegen.", photo:true },

  { id:"gulziyra", name:"Gulziyra", full:"Keljanova Gulziyra Xayratdinovna", sex:"f", kind:"apa", role:"6-Qızı", years:"1991", dates:"1991 jıl 30 noyabr", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Joqarı", bio:"Xayratdin ákemizdiń altınshı perzenti, qızı." },
  { id:"erkinbay", name:"Erkinbay", full:"Xojabekov Erkinbay Jolmurzayevich", sex:"m", kind:"kuyew", role:"Kúyew Bala", years:"1991", dates:"1991 jıl 13 oktyabr", ruw:"Uygır", place:"Nukus qalası", status:"Tiri", edu:"Orta", bio:"Gulziyradıń ómirlik joldası, kúyew bala." },

  { id:"nurlibek", name:"Nurlibek", full:"Keljanov Nurlibek Xayratdinovich", sex:"m", kind:"ata", role:"Kenje Ulı", years:"2012", dates:"2012 jıl 1 dekabr", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Oqıwshı", bio:"Xayratdin ákemizdiń ulı." },

  // --- Aqlıqlar (Shamshetdinniń perzentleri) ---
  { id:"dilfayruz", name:"Dilfayruz", full:"Xayratdinova Dilfayruz Shamshetdin qızı", sex:"f", kind:"apa", role:"Shamshetdin Qızı", years:"2006", dates:"2006 jıl 28 yanvar", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Joqarı", bio:"Shamshetdinniń qızı." },
  { id:"dilshoda", name:"Dilshoda", full:"Xayratdinova Dilshoda Shamshetdin qızı", sex:"f", kind:"apa", role:"Shamshetdin Qızı", years:"2007", dates:"2007 jıl 22 noyabr", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Joqarı", bio:"Shamshetdinniń qızı." },
  { id:"maxinur", name:"Maxinur", full:"Xayratdinova Maxinur Shamshetdin qızı", sex:"f", kind:"apa", role:"Shamshetdin Qızı", years:"2010", dates:"2010 jıl 30 may", ruw:"Anna", place:"Taxiyatash qalası", status:"Tiri", edu:"Oqıwshı", bio:"Shamshetdinniń qızı.", photo:true },
  { id:"batirbek", name:"Batirbek", full:"Xayratdinov Batirbek Shamshetdin ulı", sex:"m", kind:"ata", role:"Shamshetdin Ulı", years:"2013", dates:"2013 jıl 30 dekabr", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Oqıwshı", bio:"Shamshetdinniń ulı.", photo:true },
  { id:"mubina", name:"Mubina", full:"Xayratdinova Mubina Shamshetdin qızı", sex:"f", kind:"apa", role:"Shamshetdin Qızı", years:"2021", dates:"2021 jıl 25 dekabr", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Kishi aqlıq", bio:"Shamshetdinniń kenje qızı." },

  // --- Aqlıqlar (Baxtiyardıń perzentleri) ---
  { id:"ismayl", name:"Ismayl", full:"Keljanov Ismayl Baxtiyar ulı", sex:"m", kind:"ata", role:"Baxtiyar Ulı", years:"2021", dates:"2021 jıl 21 aprel", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Kishi aqlıq", bio:"Baxtiyardıń ulı." },
  { id:"munira", name:"Munira", full:"Keljanova Munira Baxtiyar qızı", sex:"f", kind:"apa", role:"Baxtiyar Qızı", years:"2022", dates:"2022 jıl 16 iyul", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Kishi aqlıq", bio:"Baxtiyardıń qızı." },
  { id:"ibrahim", name:"Ibrahim", full:"Keljanov Ibrahim Baxtiyar ulı", sex:"m", kind:"ata", role:"Baxtiyar Ulı", years:"2025", dates:"2025 jıl 25 iyul", ruw:"Anna", place:"Nukus qalası", status:"Tiri", edu:"Kishi aqlıq", bio:"Baxtiyardıń kenje ulı." },

  // --- Aqlıqlar (qız tárepten) ---
  { id:"jasmina", name:"Jasmina", full:"Jiyemuratova Jasmina Daryabay qızı", sex:"f", kind:"apa", role:"Tursinay Qızı", years:"2022", dates:"2022 jıl 21 aprel", ruw:"Uygır", place:"Nukus qalası", status:"Tiri", edu:"Kishi aqlıq", bio:"Tursinaydıń qızı." },
  { id:"ruslan", name:"Ruslan", full:"Ziynatdinov Ruslan Salamatdin ulı", sex:"m", kind:"ata", role:"Quralay Ulı", years:"2015", dates:"2015 jıl 20 yanvar", ruw:"Qoldawlı", place:"Taxiyatash rayonı", status:"Tiri", edu:"Oqıwshı", bio:"Quralaydıń ulı." },
  { id:"ranogul", name:"Ranogul", full:"Ziynatdinova Ranogul Salamatdin qızı", sex:"f", kind:"apa", role:"Quralay Qızı", years:"2018", dates:"2018 jıl 17 mart", ruw:"Qoldawlı", place:"Taxiyatash rayonı", status:"Tiri", edu:"Oqıwshı", bio:"Quralaydıń qızı." },
  { id:"aydos", name:"Aydos", full:"Jolmurzayev Aydos Erkinbay ulı", sex:"m", kind:"ata", role:"Gulziyra Ulı", years:"2020", dates:"2020 jıl 11 iyun", ruw:"Uygır", place:"Nukus qalası", status:"Tiri", edu:"Kishi aqlıq", bio:"Gulziyranıń ulı." },
];

// p — qan tuwıs adam yamasa shańaraqtıń negizgi adamı, s — joldası, kids — perzentleri
window.KELJANOV_TREE = {
  p: "taynim",
  kids: [{
    p: "keljan", s: "bazargul1",
    kids: [
      { p: "najimatdin", s: "bazargul2" },
      {
        p: "sharapatdin", s: "gulayim",
        kids: [
          { p: "gulzar", s: "jumamurat" },
          { p: "xayratdin", s: "asiya", kids: [
            { p: "shamshetdin", s: "gulmiyra", kids: [
              { p: "dilfayruz" }, { p: "dilshoda" }, { p: "maxinur" }, { p: "batirbek" }, { p: "mubina" },
            ]},
            { p: "baxtiyar", s: "gulchexra", kids: [
              { p: "ismayl" }, { p: "munira" }, { p: "ibrahim" },
            ]},
            { p: "tursinay", s: "daryabay", kids: [ { p: "jasmina" } ] },
            { p: "quralay", s: "salamat", kids: [ { p: "ruslan" }, { p: "ranogul" } ] },
            { p: "nurmux" },
            { p: "gulziyra", s: "erkinbay", kids: [ { p: "aydos" } ] },
            { p: "nurlibek" },
          ]},
          { p: "ziyratdin", s: "qizlargul" },
          { p: "gulsanem", s: "sheripbay" },
          { p: "shaxsanem" },
          { p: "karamatdin", s: "anar" },
          { p: "nuratdin", s: "aysha" },
          { p: "genjexan" },
          { p: "gulbaxar", s: "baxtiyar1" },
        ],
      },
    ],
  }],
};

// 9 qatlam (dástúriy atamalar)
window.KELJANOV_LAYERS = [
  ["1. Ata-Ákemizdiń Ákesi (Baba)", "Shańaraqtıń eń joqarı hám baslı tınshı babaları sızıǵı. Bizniń shejirede: Najimatdin baba hám Sharapatdin ata."],
  ["2. Áke", "Ózińizdiń tuwılǵan ákeńiz bolǵan áwlad sızıǵı. Bizniń shejirede: Xayratdin áke."],
  ["3. Bala", "Ózińizden tuwılǵan rásmiy nesil bolıp tabıladı. Bizniń shejirede: Ulları hám qızları (Shamshetdin, Baxtiyar, Tursinay, Quralay, Nurmuxammeddin, Gulziyra, Nurlibek)."],
  ["4. Aqlıq", "Balańızdıń balası. Bizniń shejirede: Ullardan hám qızlardan tuwılǵan nesiller (Dilfayruz, Dilshoda, Maxinur, Batirbek, Ruslan, Ranogul, Aydos, Mubina, Ismayl, Munira, Jasmina, Ibrahim)."],
  ["5. Shawlıq", "Aqlıǵıńızdıń perzenti (Aqlıqtıń balası)."],
  ["6. Quwlıq", "Shawlıǵıńızdıń perzenti (Shawlıqtıń balası)."],
  ["7. Jawlıq", "Quwlıǵıńızdıń perzenti (Quwlıqtıń balası)."],
  ["8. Bizliq", "Jawlıǵıńızdıń perzenti (Jawlıqtıń balası)."],
  ["9. Muzlıq", "Bizliǵińizdiń perzenti (Bizliqtıń balası)."],
];
