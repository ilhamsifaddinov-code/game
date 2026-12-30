export type Lang = "uz" | "kaa";

export interface Dictionary {
  langLabel: string;
  brandTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  playButton: string;
  comingSoonBadge: string;
  comingSoonTitle: string;
  comingSoonNote: string;
  backHome: string;
  localSaveNote: string;
  share: string;
  copied: string;
  soundOn: string;
  soundOff: string;
  footerText: string;
  games: {
    draw: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      modeClassic: string;
      modeFree: string;
      roundProgress: (idx: number, total: number) => string;
      drawPromptLabel: string;
      freeDrawTitle: string;
      aiThinking: (guess: string) => string;
      aiFound: (guess: string) => string;
      aiIdle: string;
      startDrawingHint: string;
      undo: string;
      clear: string;
      hint: string;
      skip: string;
      replay: string;
      replaying: string;
      playAgain: string;
      savePng: string;
      timeLeft: string;
      bestRoundLabel: string;
      bestStreakLabel: string;
      totalGuessedLabel: string;
      foundBadge: string;
      timeUpBadge: string;
      timeUpTitle: string;
      closestMatchLabel: string;
      summaryTitle: (guessed: number, total: number) => string;
      summarySubtitle: string;
      clickToReplayHint: string;
      inkDark: string;
      inkMandarin: string;
      shareTemplate: (guessed: number, total: number) => string;
    };
    timer: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      modeLabel: string;
      modeRandom: string;
      targetPrompt: (sec: string) => string;
      newTargetHint: string;
      start: string;
      stop: string;
      retry: string;
      readyHint: string;
      runningHiddenHint: string;
      runningTitle: string;
      spaceHint: string;
      accuracyLabel: string;
      diffLabel: string;
      bestScoreLabel: string;
      noBestYet: string;
      newRecord: string;
      feedbackPerfect: string;
      feedbackGreat: string;
      feedbackClose: string;
      feedbackOff: string;
      shareTemplate: (target: string, actual: string, acc: string) => string;
    };
    shooting: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      vendorIntro: string;
      takeRifle: string;
      ammoLabel: string;
      scoreLabel: string;
      hitsLabel: string;
      bestLabel: string;
      comboLabel: string;
      zoomBtn: string;
      zoomHint: string;
      endReactionHigh: string;
      endReactionMid: string;
      endReactionLow: string;
      yesBtn: string;
      noBtn: string;
      declineReply: string;
      accuracyLabel: string;
      finalScoreLabel: string;
      bullseyeTag: string;
      shareTemplate: (score: number, hits: number, acc: string) => string;
    };
    spend: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      remainingLabel: string;
      spentPercentLabel: string;
      netWorthLabel: string;
      portfolioLabel: string;
      itemsSectionTitle: string;
      stocksSectionTitle: string;
      stocksSubtitle: string;
      liveTickerBadge: string;
      buy: string;
      sell: string;
      shareUnit: string;
      ownedLabel: string;
      receiptTitle: string;
      receiptEmpty: string;
      totalSpentLabel: string;
      copyReceipt: string;
      resetGame: string;
      stockGain: string;
      stockLoss: string;
      maxBuy: string;
      receiptHeader: string;
      receiptFooter: string;
    };
    reaction: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      idleTitle: string;
      idleHint: string;
      waitingTitle: string;
      waitingHint: string;
      tooEarlyTitle: string;
      tooEarlyHint: string;
      goTitle: string;
      resultNextHint: string;
      rankCheetah: string;
      rankFast: string;
      rankHuman: string;
      rankSleepy: string;
      attemptLabel: (idx: number, total: number) => string;
      avgLabel: string;
      bestSingleLabel: string;
      bestAvgLabel: string;
      newRecord: string;
      playAgain: string;
      spaceHint: string;
      shareTemplate: (avgMs: number, bestMs: number) => string;
    };
    tower: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      floorsLabel: string;
      scoreLabel: string;
      comboLabel: string;
      livesLabel: string;
      bestLabel: string;
      perfectText: string;
      missText: string;
      tapToStart: string;
      tapToDropHint: string;
      gameOverTitle: string;
      finalFloors: string;
      finalScore: string;
      newRecord: string;
      playAgain: string;
      shareTemplate: (floors: number, score: number) => string;
    };
    angle: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      roundLabel: (idx: number, total: number) => string;
      yourGuessLabel: string;
      checkBtn: string;
      nextBtn: string;
      finishBtn: string;
      actualLabel: string;
      guessLabel: string;
      diffLabel: string;
      pointsLabel: string;
      exactHitMsg: string;
      greatHitMsg: string;
      goodHitMsg: string;
      offHitMsg: string;
      summaryTitle: string;
      totalScoreLabel: string;
      avgErrorLabel: string;
      bestScoreLabel: string;
      bestAvgErrorLabel: string;
      newRecord: string;
      playAgain: string;
      shareTemplate: (score: number, avgDiff: string) => string;
    };
    house: {
      title: string;
      shortDesc: string;
    };
  };
}

export const dictionaries: Record<Lang, Dictionary> = {
  uz: {
    langLabel: "O‘Z",
    brandTagline: "qisqa, qiziqarli mini-o‘yinlar",
    heroTitle: "Oddiy va qiziqarli mini-o‘yinlar",
    heroSubtitle: "Hisob ochmasdan, bir bosishda o‘ynang.",
    playButton: "O‘ynash",
    comingSoonBadge: "Tez kunda",
    comingSoonTitle: "Tez kunda qo‘shiladi",
    comingSoonNote:
      "Bu o‘yin ustida ishlayapmiz. Hozircha boshqa o‘yinlarni sinab ko‘rishingiz mumkin!",
    backHome: "← Bosh sahifa",
    localSaveNote: "Natijangiz avtomatik shu qurilmada saqlanadi",
    share: "Ulashish",
    copied: "Nusxalandi!",
    soundOn: "Ovoz yoqilgan",
    soundOff: "Ovoz o‘chirilgan",
    footerText: "just. — ro‘yxatdan o‘tishsiz, faqat zavq uchun.",
    games: {
      draw: {
        title: "Chiz va Top",
        shortDesc: "6 ta sinovda tez chizing — AI jonli topadi.",
        intro:
          "Har bir rasm uchun 20 soniya! AI sizning chizgilaringizni jonli tahlil qilib topishga urinadi.",
        rules:
          "Qoidalar: 6 ta sinov ketma-ket keladi yoki Erkin chizish rejimida xohlagan narsangizni chizing. Yordam tugmasi 2 soniyaga kontur ko‘rsatadi!",
        modeClassic: "6 ta sinov",
        modeFree: "Erkin chizish",
        roundProgress: (idx, total) => `${idx} / ${total}`,
        drawPromptLabel: "Chizing:",
        freeDrawTitle: "Xohlagan narsangizni chizing!",
        aiThinking: (guess) => `Mmm... bu ${guess}ga o‘xshayapti!`,
        aiFound: (guess) => `Tushundim! Bu — ${guess}!`,
        aiIdle: "Menimcha bu...",
        startDrawingHint: "Chizishni boshlang — AI taxminlari shu yerda ko‘rinadi.",
        undo: "Orqaga",
        clear: "Tozalash",
        hint: "Yordam",
        skip: "Keyingi",
        replay: "3x Takror",
        replaying: "Ijro...",
        playAgain: "Yana o‘ynash",
        savePng: "Saqlash",
        timeLeft: "Vaqt",
        bestRoundLabel: "Eng yaxshi",
        bestStreakLabel: "Seriya",
        totalGuessedLabel: "Jami",
        foundBadge: "Topildi!",
        timeUpBadge: "Vaqt tugadi!",
        timeUpTitle: "Bu safar ulgurmadik!",
        closestMatchLabel: "Eng ko‘p o‘xshagan:",
        summaryTitle: (guessed, total) => `Natija: ${guessed} / ${total} topildi`,
        summarySubtitle:
          "Istalgan rasm ustiga bosib 3x tezlikda qanday chizilganini ko‘rishingiz mumkin.",
        clickToReplayHint: "3x ko‘rish uchun bosing",
        inkDark: "Qora siyoh",
        inkMandarin: "Mandarin",
        shareTemplate: (guessed, total) =>
          `just. ✏️ Chiz va Top (6 ta sinov) o‘yinida ${guessed}/${total} rasmni topdirdim!`,
      },
      timer: {
        title: "5.00s Taymer",
        shortDesc: "Vaqt ko‘rinmaydi — boshingizda sanab to‘xtating.",
        intro:
          "Ichki soatingizni sinang! Boshlashni bosganingizdan keyin vaqt ham, aylana ham ko‘rinmaydi — hamma hisob boshingizda.",
        rules:
          "Qoidalar: 5.00s, 10.00s yoki Random rejimini tanlang. Boshlash tugmasini bosing (yoki SPACE / ekranga teging), belgilangan vaqtga yetganda to‘xtating.",
        modeLabel: "Rejim",
        modeRandom: "Random",
        targetPrompt: (sec) => `Topishingiz kerak bo‘lgan vaqt: ${sec}s`,
        newTargetHint: "Har urinishda kompyuter yangi tasodifiy vaqt tanlaydi.",
        start: "Boshlash",
        stop: "To‘xtatish",
        retry: "Qayta",
        readyHint: "Tayyormisiz? Boshlash tugmasini bosing.",
        runningHiddenHint: "Vaqt yashirin ketmoqda... boshingizda sanang!",
        runningTitle: "Taymer ishlamoqda",
        spaceHint: "Yoki SPACE tugmasi / tugmani bosish",
        accuracyLabel: "Aniqlik",
        diffLabel: "Farq",
        bestScoreLabel: "Eng yaxshi natija",
        noBestYet: "Hali yo‘q",
        newRecord: "Yangi rekord!",
        feedbackPerfect: "Ajoyib his! Sizning ichki soatingiz shveytsariya soatidek!",
        feedbackGreat: "Zo‘r natija! 97%+ nishonga urdingiz!",
        feedbackClose: "Yaxshi urinish! Yana biroz mashq qiling.",
        feedbackOff: "Qaytadan urinib ko‘ring — ritmni topib olasiz!",
        shareTemplate: (target, actual, acc) =>
          `just. ⏱️ ${target}s Ko‘r-ko‘rona Taymerda ${actual}s to‘xtatdim (${acc}% aniqlik)!`,
      },
      shooting: {
        title: "Karnaval Tir",
        shortDesc: "3 qatorli tirda o‘rdak, nishon va bankalarni uring.",
        intro:
          "Karnaval tiriga xush kelibsiz! Harakatlanuvchi o‘rdak, nishon va bankalarni 10 ta o‘q bilan mo‘ljalga oling.",
        rules:
          "Qoidalar: O‘rdak +10, Banka +15, Nishon +20 (markaz +35!). Desktopda o‘ng tugma yoki Shift/Z, telefonda ZOOM tugmasi bilan yaqinlashtiring.",
        vendorIntro:
          "Xo‘sh, kelib ko‘r! Buni faqat haqiqiy merganlar eplaydi — 10 ta o‘qing bor, nishonlar kutyapti!",
        takeRifle: "Qurolni olish",
        ammoLabel: "O‘qlar",
        scoreLabel: "Ball",
        hitsLabel: "Tegdi",
        bestLabel: "Rekord",
        comboLabel: "Kombo",
        zoomBtn: "ZOOM",
        zoomHint: "O‘ng tugma / Shift / Z yoki ZOOM — 1.65x yaqinlashtirish",
        endReactionHigh:
          "Voy-bo‘! Haqiqiy snayper ekansan! Qayta o‘ynaysanmi?",
        endReactionMid:
          "Qo‘ling yaxshi ekan! Yana bir bor sinab ko‘rasanmi?",
        endReactionLow:
          "Hechqisi yo‘q, birinchi urinishda shunaqa bo‘ladi. Qayta o‘ynaysanmi?",
        yesBtn: "HA",
        noBtn: "YO‘Q",
        declineReply:
          "Ha mayli, natijang yomon emas! Xohlagan paytingda qaytib kel, mergan!",
        accuracyLabel: "Aniqlik",
        finalScoreLabel: "Umumiy ball",
        bullseyeTag: "MARKAZ!",
        shareTemplate: (score, hits, acc) =>
          `just. 🎯 Karnaval Tirda ${hits}/10 nishon urib ${score} ball (${acc}% aniqlik) to‘pladim!`,
      },
      spend: {
        title: "Ilon Maskning pulini sarfla",
        shortDesc: "$962 milliardni hashamatli buyum va aksiyalarga sarflang.",
        intro:
          "Tasavvur qiling, sizda Ilon Maskning $962,000,000,000 boyligi bor. Uni qanday sarflagan bo‘lardingiz?",
        rules:
          "Buyumlarni sotib oling yoki soting, shuningdek jonli aksiyalarga sarmoya kiritib boylikni ko‘paytiring yoki sarflang.",
        remainingLabel: "Qolgan pul",
        spentPercentLabel: "Sarflandi",
        netWorthLabel: "Umumiy boylik",
        portfolioLabel: "Aksiya portfeli",
        itemsSectionTitle: "Hashamatli buyumlar va mega-loyihalar",
        stocksSectionTitle: "Jonli Aksiya Bozori",
        stocksSubtitle: "Narxlar har ~4 soniyada yangilanadi — foyda qiling yoki sarflang!",
        liveTickerBadge: "JONLI",
        buy: "Sotib olish",
        sell: "Sotish",
        shareUnit: "dona",
        ownedLabel: "Sizda",
        receiptTitle: "Xarid Cheki",
        receiptEmpty: "Hali hech narsa xarid qilinmadi. Yuqoridan boshlang!",
        totalSpentLabel: "Jami sarflangan",
        copyReceipt: "Chekni nusxalash",
        resetGame: "Qaytadan boshlash",
        stockGain: "Foyda",
        stockLoss: "Zarar",
        maxBuy: "Maks",
        receiptHeader: "🧾 just. — Ilon Maskning $962B boyligi cheki",
        receiptFooter: "Qolgan naqd pul:",
      },
      reaction: {
        title: "Yashilga bos!",
        shortDesc: "Reaksiya tezligingizni millisekundlarda o‘lchang.",
        intro:
          "Ekran yashil rangga kirishi bilanoq imkon qadar tez bosing! 5 ta urinishdan o‘rtacha tezligingiz hisoblanadi.",
        rules:
          "Qoidalar: Qizil/sariq kutilayotgan holatda shoshilmang — yashil chiqishi bilan bosing (yoki SPACE tugmasini bosing).",
        idleTitle: "Boshlash uchun bosing",
        idleHint: "5 ta urinish — o‘rtacha reaksiya tezligi",
        waitingTitle: "Yashilni kuting...",
        waitingHint: "Hali bosmang!",
        tooEarlyTitle: "Erta bosdingiz!",
        tooEarlyHint: "Yashil bo‘lishini kuting. Davom etish uchun bosing.",
        goTitle: "BOSING!",
        resultNextHint: "Keyingi urinish uchun bosing",
        rankCheetah: "Gepard / Kiber-reaksiya!",
        rankFast: "Tezkor! O‘rtachadan ancha yaxshi.",
        rankHuman: "Yaxshi, oddiy inson darajasi.",
        rankSleepy: "Biroz uyqusirab qoldingizmi?",
        attemptLabel: (idx, total) => `Urinish ${idx} / ${total}`,
        avgLabel: "O‘rtacha",
        bestSingleLabel: "Eng tezkor",
        bestAvgLabel: "Rekord o‘rtacha",
        newRecord: "Yangi rekord!",
        playAgain: "Qayta o‘ynash",
        spaceHint: "Yoki SPACE tugmasi / ekranga teging",
        shareTemplate: (avgMs, bestMs) =>
          `just. ⚡ Yashilga bos! o‘yinida o‘rtacha ${avgMs} ms (eng tez: ${bestMs} ms) natija ko‘rsatdim!`,
      },
      tower: {
        title: "Minora Qur",
        shortDesc: "Tebranuvchi kranda qavatlarni ustma-ust aniq tashlang.",
        intro:
          "Kran kancasidan tebranayotgan qavatlarni aniq ustma-ust tushirib, osmono‘par minora quring!",
        rules:
          "Qoidalar: Qavatni tushirish uchun ekranga bosing (yoki SPACE). Aniq tushirish kombo beradi; 3 ta urinish (jon) bor.",
        floorsLabel: "Qavat",
        scoreLabel: "Ball",
        comboLabel: "Kombo",
        livesLabel: "Jon",
        bestLabel: "Rekord",
        perfectText: "ANIQ!",
        missText: "Tushib ketdi!",
        tapToStart: "Boshlash uchun bosing",
        tapToDropHint: "Qavatni tushirish uchun bosing yoki SPACE",
        gameOverTitle: "Minora yakunlandi!",
        finalFloors: "Jami qavat",
        finalScore: "Umumiy ball",
        newRecord: "Yangi rekord!",
        playAgain: "Qayta o‘ynash",
        shareTemplate: (floors, score) =>
          `just. 🏗️ Minora Qur o‘yinida ${floors} qavatli minora (${score} ball) qurdim!`,
      },
      angle: {
        title: "Necha Gradus?",
        shortDesc: "Tasodifiy burchak necha gradus ekanini toping.",
        intro:
          "Ko‘z o‘lchovingizni sinang! 5 ta bosqichda ko‘rsatilgan burchakning necha gradus ekanini taxmin qiling.",
        rules:
          "Qoidalar: Slayder yoki +/- tugmalar yordamida 0°–360° oralig‘ida javob tanlang va Tekshirish tugmasini bosing.",
        roundLabel: (idx, total) => `Burchak ${idx} / ${total}`,
        yourGuessLabel: "Sizning taxminingiz",
        checkBtn: "Tekshirish",
        nextBtn: "Keyingi burchak",
        finishBtn: "Natijani ko‘rish",
        actualLabel: "Haqiqiy",
        guessLabel: "Sizniki",
        diffLabel: "Farq",
        pointsLabel: "Ball",
        exactHitMsg: "Qoyil! 0° farq — mutlaqo aniq!",
        greatHitMsg: "Zo‘r ko‘z! Juda yaqin!",
        goodHitMsg: "Yaxshi taxmin!",
        offHitMsg: "Keyingi burchakda aniqroq bo‘lasiz!",
        summaryTitle: "5 ta burchak natijasi",
        totalScoreLabel: "Umumiy ball",
        avgErrorLabel: "O‘rtacha farq",
        bestScoreLabel: "Eng yaxshi ball",
        bestAvgErrorLabel: "Eng kam farq",
        newRecord: "Yangi rekord!",
        playAgain: "Qayta o‘ynash",
        shareTemplate: (score, avgDiff) =>
          `just. 📐 Necha Gradus? o‘yinida ${score}/500 ball (o‘rtacha farq: ${avgDiff}°) to‘pladim!`,
      },
      house: {
        title: "3D Mening Uyim",
        shortDesc: "10 xonali real uy bo‘ylab 1-shaxs va 3-shaxsda sayohat.",
      },
    },
  },
  kaa: {
    langLabel: "QAA",
    brandTagline: "qısqa, qızıqlı mini-oyınlar",
    heroTitle: "Ápiwayı hám qızıqlı mini-oyınlar",
    heroSubtitle: "Dizimnen ótpesten, bir basıwda oynań.",
    playButton: "Oynaw",
    comingSoonBadge: "Jaqında",
    comingSoonTitle: "Jaqında qosıladı",
    comingSoonNote:
      "Bul oyın ústinde islep atırmız. Házirshe basqa oyınlardı sınap kórseńiz boladı!",
    backHome: "← Bas bet",
    localSaveNote: "Nátiyjeńiz avtomat túrde usı qurılmada saqlanadı",
    share: "Bólisiw",
    copied: "Kóshirildi!",
    soundOn: "Ses qosılǵan",
    soundOff: "Ses óshirilgen",
    footerText: "just. — dizimnen ótiwsiz, tek zawıq ushın.",
    games: {
      draw: {
        title: "Sız hám Tap",
        shortDesc: "6 sınawda tez sızıń — AI janlı tabadı.",
        intro:
          "Hár bir súwret ushın 20 sekund! AI sizdiń sızılmalarıńızdı janlı túrde tallap tabıwǵa háreket etedi.",
        rules:
          "Qaǵıydalar: 6 sınaw izbe-iz keledi yamasa Erkin sızıw rejiminde qálegen nárseni sızıń. Járdem túymesi 2 sekundqa kontur kórsetedi!",
        modeClassic: "6 sınaw",
        modeFree: "Erkin sızıw",
        roundProgress: (idx, total) => `${idx} / ${total}`,
        drawPromptLabel: "Sızıń:",
        freeDrawTitle: "Qálegen nárseni sızıń!",
        aiThinking: (guess) => `Mmm... bul ${guess}ǵa uqsap tur!`,
        aiFound: (guess) => `Túsindim! Bul — ${guess}!`,
        aiIdle: "Menińshe bul...",
        startDrawingHint: "Sızıwdı baslań — AI boljamları usı jerde kórinedi.",
        undo: "Artqa",
        clear: "Tazalaw",
        hint: "Járdem",
        skip: "Keyingi",
        replay: "3x Kóriw",
        replaying: "Kórsetilmekte...",
        playAgain: "Jáne oynaw",
        savePng: "Saqlaw",
        timeLeft: "Waqıt",
        bestRoundLabel: "Eń jaqsı",
        bestStreakLabel: "Seriya",
        totalGuessedLabel: "Jámi",
        foundBadge: "Tabıldı!",
        timeUpBadge: "Waqıt pitti!",
        timeUpTitle: "Bul saparı úlgermedik!",
        closestMatchLabel: "Eń kóp uqsaǵan:",
        summaryTitle: (guessed, total) => `Nátiyje: ${guessed} / ${total} tabıldı`,
        summarySubtitle:
          "Qálegen súwretti basıp 3x tezlikte qalay sızılǵanın kórseńiz boladı.",
        clickToReplayHint: "3x kóriw ushın basıń",
        inkDark: "Qara sıya",
        inkMandarin: "Mandarin",
        shareTemplate: (guessed, total) =>
          `just. ✏️ Sız hám Tap (6 sınaw) oyınında ${guessed}/${total} súwretti taptırdım!`,
      },
      timer: {
        title: "5.00s Taymer",
        shortDesc: "Waqıt kórinbeydi — basıńızda sanap toqtatıń.",
        intro:
          "Ishki saatıńızdı sınań! Baslaw túymesin basqannan keyin waqıt ta, sheńber de kórinbeydi — barlıq esap basıńızda.",
        rules:
          "Qaǵıydalar: 5.00s, 10.00s yamasa Random rejimdi tańlań. Baslaw túymesin basıń (yamasa SPACE / ekranǵa tiyiń), belgilengen waqıtqa jetkende toqtatıń.",
        modeLabel: "Rejim",
        modeRandom: "Random",
        targetPrompt: (sec) => `Tabıwıńız kerek bolǵan waqıt: ${sec}s`,
        newTargetHint: "Hár hárekette kompyuter jańa tosınnan waqıt tańlaydı.",
        start: "Baslaw",
        stop: "Toqtatıw",
        retry: "Qayta",
        readyHint: "Tayarsız ba? Baslaw túymesin basıń.",
        runningHiddenHint: "Waqıt jasırın ótip atır... basıńızda sanań!",
        runningTitle: "Taymer islep tur",
        spaceHint: "Yamasa SPACE túymesi / túymeni basıw",
        accuracyLabel: "Anıqlıq",
        diffLabel: "Ayırmashılıq",
        bestScoreLabel: "Eń jaqsı nátiyje",
        noBestYet: "Ele joq",
        newRecord: "Jańa rekord!",
        feedbackPerfect: "Ájayıp sezim! Ishki saatıńız Shveycariya saatınday!",
        feedbackGreat: "Zor nátiyje! 97%+ nıshanaǵa urdıńız!",
        feedbackClose: "Jaqsı háreket! Jáne azmaz shınıǵıń.",
        feedbackOff: "Qaytadan urınıp kóriń — ritmdi tabasız!",
        shareTemplate: (target, actual, acc) =>
          `just. ⏱️ ${target}s Kór-kórine Taymerde ${actual}s toqtattım (${acc}% anıqlıq)!`,
      },
      shooting: {
        title: "Karnaval Tir",
        shortDesc: "3 qatarlı tirde úyrek, nıshana hám bankalardı urıń.",
        intro:
          "Karnaval tirine xosh keldińiz! Qozǵalıwshı úyrek, nıshana hám bankalardı 10 oq penen gózleń.",
        rules:
          "Qaǵıydalar: Úyrek +10, Banka +15, Nıshana +20 (orayı +35!). Desktopda oń túyme yamasa Shift/Z, telefonda ZOOM túymesi menen jaqınlastırıń.",
        vendorIntro:
          "Qani, kórip kór! Bunı tek haqıyqıy mergenler ǵana epleydi — 10 oǵıń bar, nıshanalar kútip tur!",
        takeRifle: "Quraldı alıw",
        ammoLabel: "Oqlar",
        scoreLabel: "Ball",
        hitsLabel: "Tiydi",
        bestLabel: "Rekord",
        comboLabel: "Kombo",
        zoomBtn: "ZOOM",
        zoomHint: "Oń túyme / Shift / Z yamasa ZOOM — 1.65x jaqınlastırıw",
        endReactionHigh:
          "Oy-bo! Haqıyqıy snayper ekenseń! Qayta oynaysań ba?",
        endReactionMid:
          "Qolıń jaqsı eken! Jáne bir ret sınap kóreseń be?",
        endReactionLow:
          "Heshqısı joq, birinshi hárekette sonday boladı. Qayta oynaysań ba?",
        yesBtn: "AWA",
        noBtn: "YAQ",
        declineReply:
          "Jaqsı, nátiyjeń jaman emes! Qálegen waqtıńda qaytıp kel, mergen!",
        accuracyLabel: "Anıqlıq",
        finalScoreLabel: "Ulıwma ball",
        bullseyeTag: "ORAY!",
        shareTemplate: (score, hits, acc) =>
          `just. 🎯 Karnaval Tirde ${hits}/10 nıshana urıp ${score} ball (${acc}% anıqlıq) jıynadım!`,
      },
      spend: {
        title: "Ilon Masktıń pulın jumsa",
        shortDesc: "$962 milliardtı sánli buyım hám akciyalarǵa jumsap kóriń.",
        intro:
          "Kóz aldına keltiriń, sizde Ilon Masktıń $962,000,000,000 baylıǵı bar. Onı qalay jumsar edińiz?",
        rules:
          "Buyımlardı satıp alıń yamasa satıń, sonday-aq janlı akciyalarǵa qarjı kirgizip baylıqtı kóbeytiń yamasa jumsap kóriń.",
        remainingLabel: "Qalǵan pul",
        spentPercentLabel: "Jumsaldı",
        netWorthLabel: "Ulıwma baylıq",
        portfolioLabel: "Akciya portfeli",
        itemsSectionTitle: "Sánli buyımlar hám mega-joybarlar",
        stocksSectionTitle: "Janlı Akciya Bazarı",
        stocksSubtitle: "Bahalar hár ~4 sekundta jańalanadı — payda kóriń yamasa jumsap kóriń!",
        liveTickerBadge: "JANLI",
        buy: "Satıp alıw",
        sell: "Satıw",
        shareUnit: "dana",
        ownedLabel: "Sizde",
        receiptTitle: "Satıp alıw Cheki",
        receiptEmpty: "Ele hesh nárse satıp alınbadı. Joqarıdan baslań!",
        totalSpentLabel: "Jámi jumsaldı",
        copyReceipt: "Chekti kóshiriw",
        resetGame: "Qaytadan baslaw",
        stockGain: "Payda",
        stockLoss: "Zıyan",
        maxBuy: "Maks",
        receiptHeader: "🧾 just. — Ilon Masktıń $962B baylıǵı cheki",
        receiptFooter: "Qalǵan naq pul:",
      },
      reaction: {
        title: "Jasılǵa bas!",
        shortDesc: "Reakciya tezligińizdi millisekundlarda ólsheń.",
        intro:
          "Ekran jasıl reńge kirisi menen múmkin bolǵanınsha tez basıń! 5 háreketten ortasha tezligińiz esaplanadı.",
        rules:
          "Qaǵıydalar: Qızıl/sarı kútiw jaǵdayında asıqpań — jasıl shıǵıwı menen basıń (yamasa SPACE túymesin basıń).",
        idleTitle: "Baslaw ushın basıń",
        idleHint: "5 háreket — ortasha reakciya tezligi",
        waitingTitle: "Jasıldı kútiń...",
        waitingHint: "Ele baspań!",
        tooEarlyTitle: "Erte bastıńız!",
        tooEarlyHint: "Jasıl bolıwın kútiń. Dawam etiw ushın basıń.",
        goTitle: "BASIŃ!",
        resultNextHint: "Keyingi háreket ushın basıń",
        rankCheetah: "Gepard / Kiber-reakciya!",
        rankFast: "Tezkor! Ortashadan ádewir jaqsı.",
        rankHuman: "Jaqsı, ápiwayı insan dárejesi.",
        rankSleepy: "Azmaz uyqısırap qaldıńız ba?",
        attemptLabel: (idx, total) => `Háreket ${idx} / ${total}`,
        avgLabel: "Ortasha",
        bestSingleLabel: "Eń tez",
        bestAvgLabel: "Rekord ortasha",
        newRecord: "Jańa rekord!",
        playAgain: "Qayta oynaw",
        spaceHint: "Yamasa SPACE túymesi / ekranǵa tiyiń",
        shareTemplate: (avgMs, bestMs) =>
          `just. ⚡ Jasılǵa bas! oyınında ortasha ${avgMs} ms (eń tez: ${bestMs} ms) nátiyje kórsettim!`,
      },
      tower: {
        title: "Minora Qur",
        shortDesc: "Terbeliwshi kranda qabatlardı ústine anıq túsiriń.",
        intro:
          "Kran ilgiginen terbelip turǵan qabatlardı anıq ústine túsirip, kókke jetetuǵın minora quriń!",
        rules:
          "Qaǵıydalar: Qabattı túsiriw ushın ekranǵa basıń (yamasa SPACE). Anıq túsiriw kombo beredi; 3 múmkinshilik (jan) bar.",
        floorsLabel: "Qabat",
        scoreLabel: "Ball",
        comboLabel: "Kombo",
        livesLabel: "Jan",
        bestLabel: "Rekord",
        perfectText: "ANIQ!",
        missText: "Túsip ketti!",
        tapToStart: "Baslaw ushın basıń",
        tapToDropHint: "Qabattı túsiriw ushın basıń yamasa SPACE",
        gameOverTitle: "Minora tamamlandı!",
        finalFloors: "Jámi qabat",
        finalScore: "Ulıwma ball",
        newRecord: "Jańa rekord!",
        playAgain: "Qayta oynaw",
        shareTemplate: (floors, score) =>
          `just. 🏗️ Minora Qur oyınında ${floors} qabatlı minora (${score} ball) qurdım!`,
      },
      angle: {
        title: "Neshe Gradus?",
        shortDesc: "Tosınnan múyesh neshe gradus ekenin tabıń.",
        intro:
          "Kóz ólshemińizdi sınań! 5 basqıshta kórsetilgen múyeshtiń neshe gradus ekenin boljań.",
        rules:
          "Qaǵıydalar: Slayder yamasa +/- túymeler járdeminde 0°–360° aralıǵında juwap tańlań hám Tekseriw túymesin basıń.",
        roundLabel: (idx, total) => `Múyesh ${idx} / ${total}`,
        yourGuessLabel: "Sizdiń boljamıńız",
        checkBtn: "Tekseriw",
        nextBtn: "Keyingi múyesh",
        finishBtn: "Nátiyjeni kóriw",
        actualLabel: "Haqıyqıy",
        guessLabel: "Sizdiki",
        diffLabel: "Ayırmashılıq",
        pointsLabel: "Ball",
        exactHitMsg: "Qoyıl! 0° ayırmashılıq — pútkilley anıq!",
        greatHitMsg: "Zor kóz! Júdá jaqın!",
        goodHitMsg: "Jaqsı boljam!",
        offHitMsg: "Keyingi múyeshte anıǵıraq bolasız!",
        summaryTitle: "5 múyesh nátiyjesi",
        totalScoreLabel: "Ulıwma ball",
        avgErrorLabel: "Ortasha ayırma",
        bestScoreLabel: "Eń jaqsı ball",
        bestAvgErrorLabel: "Eń az ayırma",
        newRecord: "Jańa rekord!",
        playAgain: "Qayta oynaw",
        shareTemplate: (score, avgDiff) =>
          `just. 📐 Neshe Gradus? oyınında ${score}/500 ball (ortasha ayırma: ${avgDiff}°) jıynadım!`,
      },
      house: {
        title: "3D Meniń Úyim",
        shortDesc: "10 bólmeli real úy boylap 1-shaxs hám 3-shaxsta sayaxat.",
      },
    },
  },
};
