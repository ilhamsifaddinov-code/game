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
    cps: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      modeLabel: string;
      idleTitle: string;
      idleHint: string;
      runningHint: string;
      tapsLabel: string;
      timeLeftLabel: string;
      cpsUnit: string;
      totalTapsLabel: string;
      cpsLabel: string;
      bestCpsLabel: string;
      newRecord: string;
      rankTurtle: string;
      rankGood: string;
      rankFast: string;
      rankCyber: string;
      playAgain: string;
      spaceHint: string;
      shareTemplate: (modeSec: number, taps: number, cps: string) => string;
    };
    bigger: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      roundLabel: (idx: number, total: number) => string;
      step1Prompt: string;
      step1HeightTag: string;
      step1LengthTag: string;
      step2Prompt: (name: string) => string;
      guessScaleLabel: (scale: string) => string;
      readyBtn: string;
      yoursGhostLabel: string;
      realLabel: string;
      compareLine: (
        bigName: string,
        bigVal: string,
        smallName: string,
        smallVal: string,
        ratio: string
      ) => string;
      diffRatioLabel: string;
      wrongPickPenalty: string;
      pointsLabel: string;
      accuracyLabel: string;
      feedbackAwesome: string;
      feedbackClose: string;
      feedbackOff: string;
      nextBtn: string;
      finishBtn: string;
      summaryTitle: string;
      totalScoreLabel: string;
      avgAccuracyLabel: string;
      bestScoreLabel: string;
      newRecord: string;
      playAgain: string;
      shareTemplate: (score: number, avgAcc: number) => string;
      items: {
        burj_khalifa: string;
        shanghai_tower: string;
        empire_state: string;
        tashkent_tower: string;
        eiffel_tower: string;
        giza_pyramid: string;
        big_ben: string;
        statue_liberty: string;
        pisa_tower: string;
        registon: string;
        panel_house: string;
        giraffe: string;
        elephant: string;
        human: string;
        titanic: string;
        football_field: string;
        boeing_747: string;
        blue_whale: string;
        school_bus: string;
        shark: string;
      };
    };
    maze: {
      title: string;
      shortDesc: string;
      intro: string;
      rules: string;
      diffEasy: string;
      diffMedium: string;
      diffHard: string;
      fogLabel: string;
      newMazeBtn: string;
      hintBtn: string;
      timeLabel: string;
      movesLabel: string;
      bestLabel: string;
      startTag: string;
      finishTag: string;
      winTitle: string;
      winSubtitle: string;
      newRecord: string;
      controlsHint: string;
      shareTemplate: (diffLabel: string, timeStr: string, moves: number) => string;
    };
    zombie: {
      title: string;
      shortDesc: string;
      mission1: string;
      mission2: string;
      mission2Return: string;
      hpLabel: string;
      ammoLabel: string;
      grenadeLabel: string;
      killsLabel: string;
      survivorsLabel: string;
      bestLabel: string;
      reloadingTag: string;
      baseRefillToast: string;
      crateRefillToast: string;
      survivorFoundToast: (count: number) => string;
      shootBtn: string;
      grenadeBtn: string;
      reloadBtn: string;
      victoryTitle: string;
      victorySubtitle: string;
      gameOverTitle: string;
      gameOverSubtitle: string;
      newRecord: string;
      playAgain: string;
      timeLabel: string;
      controlsHint: string;
      shareTemplate: (timeStr: string, kills: number) => string;
    };
    zombieOps: {
      title: string;
      shortDesc: string;
      briefingSlides: { tag: string; title: string; body: string }[];
      skipBtn: string;
      nextSlideBtn: string;
      startMissionBtn: string;
      ch1Title: string;
      ch1Obj: string;
      ch1ObjTowerLobby: string;
      ch1ObjBriefing: string;
      ch2Title: string;
      ch2ObjBoss: string;
      ch2ObjAntivirus: string;
      ch2ObjC4: string;
      ch2ObjEscape: string;
      baseTransitionTitle: string;
      baseTransitionBody: string;
      baseContinueBtn: string;
      weaponAr: string;
      weaponPistol: string;
      weaponSniper: string;
      exitBtn: string;
      elevatorPrompt: string;
      ziplinePrompt: string;
      hatchPrompt: string;
      rooftopCounterLabel: string;
      elevatorFloorLabel: string;
      mapBtn: string;
      mapTitle: string;
      bossLabel: string;
      c4TimerLabel: string;
      grabAntivirusPrompt: string;
      plantC4Prompt: string;
      bossAliveHint: string;
      landmarks: {
        uy: string;
        dokon: string;
        maktab: string;
        koprik: string;
        tower: string;
        shifoxona: string;
        fabrika: string;
        blokpost: string;
        baza: string;
      };
      kapitanMarker: string;
      adsLabel: string;
      radioCallouts: {
        start: string;
        blockedTurnRight: string;
        alleyTurnLeft: string;
        maktab: string;
        fabrika: string;
        towerHorde: string;
        elevator1: string;
        elevator2: string;
        grappleAttached: string;
        rooftopClear: string;
        descendNow: string;
        shifoxona: string;
        blokpost: string;
        baza: string;
      };
      ch2Callouts: {
        lobby: string;
        server: string;
        medical: string;
        virology: string;
        arena: string;
        morgue: string;
        vault: string;
        escape: string;
      };
      victoryTitle: string;
      victorySubtitle: string;
      accuracyLabel: string;
      gameOverTitle: string;
      gameOverTimeout: string;
      gameOverSlain: string;
      playAgain: string;
      shareTemplate: (timeStr: string, kills: number) => string;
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
      cps: {
        title: "Necha marta bosasan?",
        shortDesc: "5 soniyada barmog‘ingiz nechta bosishga ulguradi?",
        intro:
          "Tanlangan vaqt ichida iloji boricha tezroq bosing va barmoq tezligingizni (CPS) sinab ko‘ring!",
        rules:
          "Qoidalar: Rejimni tanlang (5s, 10s yoki 1s). Taymer birinchi bosish bilan avtomatik boshlanadi — ekran tugmasiga yoki SPACE tugmasiga tez-tez bosing!",
        modeLabel: "Vaqt",
        idleTitle: "Boshlash uchun bosing!",
        idleHint: "Birinchi bosishingiz bilan taymer ishga tushadi",
        runningHint: "To‘xtamang — tezroq bosing!",
        tapsLabel: "Bosishlar",
        timeLeftLabel: "Qolgan vaqt",
        cpsUnit: "bosish/s",
        totalTapsLabel: "Jami bosish",
        cpsLabel: "Tezlik (CPS)",
        bestCpsLabel: "Eng yaxshi",
        newRecord: "Yangi rekord!",
        rankTurtle: "Toshbaqa — uyg‘oning!",
        rankGood: "Yaxshi, oddiy tezlik.",
        rankFast: "Tezkor barmoqlar!",
        rankCyber: "Kiber-qo‘l! Rekord daraja!",
        playAgain: "Qayta o‘ynash",
        spaceHint: "Barmoq bilan bosing yoki SPACE tugmasini tez-tez bosing",
        shareTemplate: (modeSec, taps, cps) =>
          `just. 🚀 Necha marta bosasan? (${modeSec}s) o‘yinida ${taps} marta bosib ${cps} bosish/s natija qayd etdim!`,
      },
      bigger: {
        title: "Qaysi biri katta?",
        shortDesc: "Siluetlarni ko‘z bilan o‘lchab, haqiqiy hajmini toping!",
        intro:
          "5 bosqichda mashhur inshootlar, hayvonlar va texnikalarning haqiqiy o‘lcham nisbatini toping!",
        rules:
          "Qoidalar: 1) Avval kattasini tanlang; 2) Slayder bilan siluetni haqiqiy hajmgacha cho‘zing; 3) 'Tayyor!' tugmasini bosing.",
        roundLabel: (idx, total) => `Juftlik ${idx} / ${total}`,
        step1Prompt: "Qaysi biri kattaroq? Avval kattasini tanlang!",
        step1HeightTag: "Balandlik",
        step1LengthTag: "Uzunlik",
        step2Prompt: (name) => `${name} haqiqatda qanchalik katta?`,
        guessScaleLabel: (scale) => `Taxmin: ${scale}×`,
        readyBtn: "Tayyor!",
        yoursGhostLabel: "Sizniki",
        realLabel: "Haqiqiy",
        compareLine: (bigName, bigVal, smallName, smallVal, ratio) =>
          `${bigName}: ${bigVal} vs ${smallName}: ${smallVal} — ${ratio}× kattaroq!`,
        diffRatioLabel: "Farqingiz",
        wrongPickPenalty: "Tanlov xatosi (-25 ball)",
        pointsLabel: "Ball",
        accuracyLabel: "Aniqlik",
        feedbackAwesome: "Ajoyib ko‘z!",
        feedbackClose: "Juda yaqin!",
        feedbackOff: "Ozgina adashdingiz!",
        nextBtn: "Keyingisi",
        finishBtn: "Natijani ko‘rish",
        summaryTitle: "5 ta taqqoslash natijasi",
        totalScoreLabel: "Umumiy ball",
        avgAccuracyLabel: "O‘rtacha aniqlik",
        bestScoreLabel: "Eng yaxshi ball",
        newRecord: "Yangi rekord!",
        playAgain: "Qayta o‘ynash",
        shareTemplate: (score, avgAcc) =>
          `just. 📏 Qaysi biri katta? o‘yinida ${score}/500 ball (${avgAcc}% aniqlik) to‘pladim!`,
        items: {
          burj_khalifa: "Burj Khalifa",
          shanghai_tower: "Shanghai Tower",
          empire_state: "Empire State Building",
          tashkent_tower: "Toshkent Teleminorasi",
          eiffel_tower: "Eyfel minorasi",
          giza_pyramid: "Giza piramidasi",
          big_ben: "Big Ben",
          statue_liberty: "Ozodlik haykali",
          pisa_tower: "Piza minorasi",
          registon: "Registon peshtoqi",
          panel_house: "9 qavatli uy",
          giraffe: "Zirafa",
          elephant: "Fil",
          human: "Odam",
          titanic: "Titanik",
          football_field: "Futbol maydoni",
          boeing_747: "Boing 747",
          blue_whale: "Ko‘k kit",
          school_bus: "Maktab avtobusi",
          shark: "Akula",
        },
      },
      maze: {
        title: "Labirint",
        shortDesc: "Har safar yangi murakkab labirintdan chiqish yo‘lini toping.",
        intro:
          "Har safar nol dan yaratiladigan murakkab labirintdan eng tez va kam qadamda chiqib keting!",
        rules:
          "Qoidalar: Strelkalar/WASD, yo‘lak bo‘ylab surish yoki pastdagi tugmalar bilan yuring. Qiyin rejim (25×25) odatiy yoqilgan; adashsangiz 💡 Yordam yo‘l ko‘rsatadi.",
        diffEasy: "Oson",
        diffMedium: "O‘rta",
        diffHard: "Qiyin",
        fogLabel: "Tuman",
        newMazeBtn: "Yangi labirint",
        hintBtn: "Yordam",
        timeLabel: "Vaqt",
        movesLabel: "Qadam",
        bestLabel: "Rekord",
        startTag: "START",
        finishTag: "FINISH",
        winTitle: "Labirintdan chiqdingiz!",
        winSubtitle: "Ajoyib orientatsiya va tezkor fikrlash!",
        newRecord: "Yangi rekord!",
        controlsHint: "WASD / Strelkalar yoki yo‘lak bo‘ylab barmoq bilan suring",
        shareTemplate: (diffLabel, timeStr, moves) =>
          `just. 🌀 Labirint (${diffLabel}) o‘yinidan ${timeStr} vaqt va ${moves} qadamda chiqdim!`,
      },
      zombie: {
        title: "Zombi Qamal",
        shortDesc: "3D shahardagi zombilarni yengib, harbiy bazaga yorib kiring va 3 fuqaroni qutqaring!",
        mission1: "1-topshiriq: Harbiy Bazaga yetib boring!",
        mission2: "2-topshiriq: 3 ta fuqaroni qutqaring!",
        mission2Return: "Fuqarolarni bazadagi vertolyotga olib keling!",
        hpLabel: "Jon",
        ammoLabel: "O‘q",
        grenadeLabel: "Granata",
        killsLabel: "Zombi",
        survivorsLabel: "Fuqaro",
        bestLabel: "Rekord",
        reloadingTag: "Qayta o‘qlanmoqda...",
        baseRefillToast: "Harbiy Baza! Jon, o‘q va +2 granata to‘ldirildi!",
        crateRefillToast: "Bazadan o‘q-dori to‘ldirildi!",
        survivorFoundToast: (count) =>
          count >= 3
            ? "3/3 fuqaro topildi! Bazadagi vertolyotga qayting!"
            : `Fuqaro qutqarildi (${count}/3)!`,
        shootBtn: "OTISH",
        grenadeBtn: "GRANATA",
        reloadBtn: "R",
        victoryTitle: "Missiya bajarildi!",
        victorySubtitle: "Vertolyot barcha fuqarolar bilan havoga ko‘tarildi!",
        gameOverTitle: "Yiqildingiz!",
        gameOverSubtitle: "Zombilar qurshovida qoldingiz — yana urinib ko‘ring!",
        newRecord: "Yangi rekord!",
        playAgain: "Qayta o‘ynash",
        timeLabel: "Vaqt",
        controlsHint: "WASD: yurish • Sichqoncha: otish • G / O‘ng tugma: granata • R: qayta o‘qlash",
        shareTemplate: (timeStr, kills) =>
          `just. 🧟 Zombi Qamalda 3 fuqaroni qutqarib, ${kills} zombini yengdim (${timeStr})!`,
      },
      zombieOps: {
        title: "Zombi Ops: Antivirus",
        shortDesc: "2 bobli 1-shaxsli 3D FPS hikoya: shahardan bazaga va laboratoriya portlashi!",
        briefingSlides: [
          {
            tag: "01 / BOSHLANISH",
            title: "Oddiy oqshom — halokatli xato",
            body: "Sokin shahar oqshomida maxfiy laboratoriyadagi tajriba kutilmaganda nazoratdan chiqdi...",
          },
          {
            tag: "02 / EPIDEMIYA",
            title: "O‘likxonadan tarqalgan virus",
            body: "O‘likxonada boshlangan noma’lum virus bir necha soatda butun shahar ko‘chalarini qamrab oldi.",
          },
          {
            tag: "03 / OTRYAD",
            title: "Siz — sobiq harbiysiz",
            body: "Do‘stlaringiz bilan qurollanib, qamal ichidagi shaharni kesib o‘tishga qaror qildingiz.",
          },
          {
            tag: "04 / MAQSAD",
            title: "Harbiy Bazaga yetib boring!",
            body: "Maktab, Shifoxona va Fabrika pistirmalaridan yorib o‘tib, shimoldagi Harbiy Bazaga kiring.",
          },
        ],
        skipBtn: "O‘tkazib yuborish (Skip)",
        nextSlideBtn: "Davom etish",
        startMissionBtn: "Operatsiyani boshlash",
        ch1Title: "1-BOB • Shahardan Bazaga",
        ch1Obj: "Shimoldagi Harbiy Aviabazaga yetib boring!",
        ch1ObjTowerLobby: "16-qavatli bino liftiga kiring!",
        ch1ObjBriefing: "Aviabaza Shtab chodiriga (Briefing) boring!",
        ch2Title: "2-BOB • Cho‘ldagi Laboratoriya",
        ch2ObjBoss: "Mutant Boss zombini yenging!",
        ch2ObjAntivirus: "Shisha kameradan Antivirusni [F] oling!",
        ch2ObjC4: "Laboratoriya markaziga [F] C4 o‘rnating!",
        ch2ObjEscape: "TEZ! Tashqaridagi vertolyotga qoching!",
        baseTransitionTitle: "Aviabazadasiz!",
        baseTransitionBody:
          "10 kishilik maxsus guruh tayyor! O‘q-dori va jon to‘ldirildi — vertolyotga chiqing!",
        baseContinueBtn: "Vertolyotga chiqish (2-bob)",
        weaponAr: "Avtomat",
        weaponPistol: "Pistolet",
        weaponSniper: "Snayper",
        exitBtn: "Chiqish",
        elevatorPrompt: "[E] Eshikni yopib liftga chiqish",
        ziplinePrompt: "[E] Arqondan o‘tish (Zipline)",
        hatchPrompt: "[E] Pastga tushish (Chiqish)",
        rooftopCounterLabel: "Tomni tozalash",
        elevatorFloorLabel: "QAVAT",
        mapBtn: "Xarita",
        mapTitle: "Taktik Xarita (Shahardan Bazaga)",
        bossLabel: "MUTANT BOSS",
        c4TimerLabel: "C4 PORTLASH",
        grabAntivirusPrompt: "[F] Antivirus namunani olish",
        plantC4Prompt: "[F] C4 o‘rnatish",
        bossAliveHint: "Avval Mutant Bossni yenging!",
        landmarks: {
          uy: "Start / Uy",
          dokon: "Do‘kon ko‘chasi",
          maktab: "Maktab hovlisi (!)",
          koprik: "Ko‘prik chorrahasi",
          tower: "16-qavatli Bino (!)",
          shifoxona: "Shifoxona (!)",
          fabrika: "Fabrika (!)",
          blokpost: "Tashqi Blokpost",
          baza: "Katta Harbiy Baza",
        },
        kapitanMarker: "KAPITAN — ERGASHING",
        adsLabel: "ADS",
        radioCallouts: {
          start: "KAPITAN: Safga turing! Shahardan chiqish yo‘lini topamiz!",
          blockedTurnRight: "KAPITAN: To‘g‘ridagi asosiy yo‘l to‘silgan, o‘ngdan aylanamiz!",
          alleyTurnLeft: "KAPITAN: Chapga burilamiz — tor hovli yo‘lagidan kesib o‘tamiz!",
          maktab: "BRAVO-2: Maktab hovlisidan to‘da chiqdi! O‘t oching!",
          fabrika: "KAPITAN: Fabrika yonida ko‘plab dushman! Granata ishlating!",
          towerHorde: "KAPITAN: To‘da kelyapti! 16-qavatli binoga, liftga!",
          elevator1: "BRAVO-1: Eshik orqasidan zombilar urilyapti! Lift ishga tushdi!",
          elevator2: "BRAVO-2: 16-qavatga ko‘tarilyapmiz — qurollarni tayyorlang!",
          grappleAttached: "KAPITAN: Arqon bog‘landi! Avval narigi tomni [3] Snayper bilan tozalang!",
          rooftopClear: "KAPITAN: Toza! Arqondan [E] o‘ting!",
          descendNow: "KAPITAN: Lyukdan [E] pastga tushing — ko‘chadagi to‘dadan qutuldik!",
          shifoxona: "BRAVO-1: Shifoxona maydonida pistirma! Qoplamani oling!",
          blokpost: "KAPITAN: Oxirgi blokpost! Aviabaza ko‘rindi — oldinga!",
          baza: "KAPITAN: Bazaga kirdik! To‘g‘ridagi Shtab chodiriga yuring!",
        },
        ch2Callouts: {
          lobby: "KAPITAN: Markaziy eshik qulflangan! G‘arbiy Server xonasidan aylanamiz!",
          server: "SWAT-1: Server xonasi tozalandi! Tibbiyot bo‘limiga o‘tamiz!",
          medical: "KAPITAN: O‘likxona va Virusologiya qanoti oldinda — hushyor bo‘ling!",
          virology: "SWAT-2: O‘ngda Markaziy Arena! Yorib kirishga tayyor!",
          arena: "KAPITAN: MUTANT BOSS! Hamma birga o‘t ochsin!",
          morgue: "KAPITAN: Shimoliy koridor ochildi! Antivirus omboriga yuring!",
          vault: "KAPITAN: Antivirusni [F] olib, [F] C4 o‘rnating! 35s qochish yo‘li!",
          escape: "KAPITAN: C4 o‘rnatildi! Yashil yo‘lak bo‘ylab tez vertolyotga!",
        },
        victoryTitle: "Antivirus qo‘lga kiritildi!",
        victorySubtitle: "Laboratoriya portladi — vertolyot muvaffaqiyatli havoga ko‘tarildi!",
        accuracyLabel: "Aniqlik",
        gameOverTitle: "Operatsiya muvaffaqiyatsiz!",
        gameOverTimeout: "C4 taymeri tugadi — laboratoriyadan chiqishga ulgurmadingiz!",
        gameOverSlain: "Zombilar zarbasidan yiqildingiz!",
        playAgain: "Qayta o‘ynash",
        shareTemplate: (timeStr, kills) =>
          `just. 🎖️ Zombi Ops: Antivirus 2-bobini ${timeStr} vaqtda (${kills} zombi) yakunladim!`,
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
      cps: {
        title: "Neshe márte basasań?",
        shortDesc: "5 sekundta barmaǵıńız neshe basıwǵa úlgeredi?",
        intro:
          "Tańlanǵan waqıt ishinde múmkin bolǵanınsha tezirek basıń hám barmaq tezligińizdi (CPS) sınap kóriń!",
        rules:
          "Qaǵıydalar: Rejimdi tańlań (5s, 10s yamasa 1s). Taymer birinshi basıw menen avtomat baslanadı — ekran túymesine yamasa SPACE túymesine tez-tez basıń!",
        modeLabel: "Waqıt",
        idleTitle: "Baslaw ushın basıń!",
        idleHint: "Birinshi basıwıńız benen taymer iske túsedi",
        runningHint: "Toqtamań — tezirek basıń!",
        tapsLabel: "Basıwlar",
        timeLeftLabel: "Qalǵan waqıt",
        cpsUnit: "basıw/s",
        totalTapsLabel: "Jámi basıw",
        cpsLabel: "Tezlik (CPS)",
        bestCpsLabel: "Eń jaqsı",
        newRecord: "Jańa rekord!",
        rankTurtle: "Tasbaqa — oyanıń!",
        rankGood: "Jaqsı, ápiwayı tezlik.",
        rankFast: "Tezkor barmaqlar!",
        rankCyber: "Kiber-qol! Rekord dáreje!",
        playAgain: "Qayta oynaw",
        spaceHint: "Barmaq penen basıń yamasa SPACE túymesin tez-tez basıń",
        shareTemplate: (modeSec, taps, cps) =>
          `just. 🚀 Neshe márte basasań? (${modeSec}s) oyınında ${taps} márte basıp ${cps} basıw/s nátiyje kórsettim!`,
      },
      bigger: {
        title: "Qaysısı úlken?",
        shortDesc: "Siluetlerdi kóz benen ólshep, haqıyqıy kólemin tabıń!",
        intro:
          "5 basqıshta belgili imaratlar, haywanlar hám texnikalardıń haqıyqıy ólshem qatnasın tabıń!",
        rules:
          "Qaǵıydalar: 1) Dáslep úlkenin tańlań; 2) Slayder menen siluetti haqıyqıy kólemge shekem úlkeytiń; 3) 'Tayar!' túymesin basıń.",
        roundLabel: (idx, total) => `Jup ${idx} / ${total}`,
        step1Prompt: "Qaysısı úlkenirek? Dáslep úlkenin tańlań!",
        step1HeightTag: "Biyiklik",
        step1LengthTag: "Uzınlıq",
        step2Prompt: (name) => `${name} haqıyqatta qanshelli úlken?`,
        guessScaleLabel: (scale) => `Boljam: ${scale}×`,
        readyBtn: "Tayar!",
        yoursGhostLabel: "Sizdiki",
        realLabel: "Haqıyqıy",
        compareLine: (bigName, bigVal, smallName, smallVal, ratio) =>
          `${bigName}: ${bigVal} vs ${smallName}: ${smallVal} — ${ratio}× úlkenirek!`,
        diffRatioLabel: "Ayırmashılıq",
        wrongPickPenalty: "Tańlaw qátesi (-25 ball)",
        pointsLabel: "Ball",
        accuracyLabel: "Anıqlıq",
        feedbackAwesome: "Ájayıp kóz!",
        feedbackClose: "Júdá jaqın!",
        feedbackOff: "Azmaz adastıńız!",
        nextBtn: "Keyingisi",
        finishBtn: "Nátiyjeni kóriw",
        summaryTitle: "5 salıstırıw nátiyjesi",
        totalScoreLabel: "Ulıwma ball",
        avgAccuracyLabel: "Ortasha anıqlıq",
        bestScoreLabel: "Eń jaqsı ball",
        newRecord: "Jańa rekord!",
        playAgain: "Qayta oynaw",
        shareTemplate: (score, avgAcc) =>
          `just. 📏 Qaysısı úlken? oyınında ${score}/500 ball (${avgAcc}% anıqlıq) jıynadım!`,
        items: {
          burj_khalifa: "Burj Khalifa",
          shanghai_tower: "Shanghai Tower",
          empire_state: "Empire State Building",
          tashkent_tower: "Tashkent Teleminarası",
          eiffel_tower: "Eyfel minarası",
          giza_pyramid: "Giza piramidası",
          big_ben: "Big Ben",
          statue_liberty: "Azatlıq háykeli",
          pisa_tower: "Piza minarası",
          registon: "Registon peshtag‘ı",
          panel_house: "9 qabatlı úy",
          giraffe: "Jirafa",
          elephant: "Pil",
          human: "Adam",
          titanic: "Titanik",
          football_field: "Futbol maydanı",
          boeing_747: "Boing 747",
          blue_whale: "Kók kit",
          school_bus: "Mektep avtobusı",
          shark: "Akula",
        },
      },
      maze: {
        title: "Labirint",
        shortDesc: "Hár sapar jańa qıyın labirintten shıǵıw jolın tabıń.",
        intro:
          "Hár sapar nolden jaratılatuǵın qıyın labirintten eń tez hám az qádemde shıǵıp ketiń!",
        rules:
          "Qaǵıydalar: Strelkalar/WASD, jolak boylap súriw yamasa tómendegi túymeler menen júriń. Qıyın rejim (25×25) ádetiy qosılǵan; adassańız 💡 Járdem jol kórsetedi.",
        diffEasy: "Ańsat",
        diffMedium: "Orta",
        diffHard: "Qıyın",
        fogLabel: "Tuman",
        newMazeBtn: "Jańa labirint",
        hintBtn: "Járdem",
        timeLabel: "Waqıt",
        movesLabel: "Qádem",
        bestLabel: "Rekord",
        startTag: "START",
        finishTag: "FINISH",
        winTitle: "Labirintten shıqtıńız!",
        winSubtitle: "Ájayıp baǵdar hám tez oylaw!",
        newRecord: "Jańa rekord!",
        controlsHint: "WASD / Strelkalar yamasa jolak boylap barmaq penen súriń",
        shareTemplate: (diffLabel, timeStr, moves) =>
          `just. 🌀 Labirint (${diffLabel}) oyınınan ${timeStr} waqıt hám ${moves} qádemde shıqtım!`,
      },
      zombie: {
        title: "Zombi Qamal",
        shortDesc: "3D qaladaǵı zombilerdi jeńip, áskeriy bazaǵa jarıp kiriń hám 3 puqaranı qutqarıń!",
        mission1: "1-tapsırma: Áskeriy Bazaǵa jetip barıń!",
        mission2: "2-tapsırma: 3 puqaranı qutqarıń!",
        mission2Return: "Puqaralardı bazadaǵı vertolyotqa alıp keliń!",
        hpLabel: "Jan",
        ammoLabel: "Oq",
        grenadeLabel: "Granata",
        killsLabel: "Zombi",
        survivorsLabel: "Puqara",
        bestLabel: "Rekord",
        reloadingTag: "Qayta oqlanbaqta...",
        baseRefillToast: "Áskeriy Baza! Jan, oq hám +2 granata toltırıldı!",
        crateRefillToast: "Bazadan oq-dári toltırıldı!",
        survivorFoundToast: (count) =>
          count >= 3
            ? "3/3 puqara tabıldı! Bazadaǵı vertolyotqa qaytıń!"
            : `Puqara qutqarıldı (${count}/3)!`,
        shootBtn: "ATIW",
        grenadeBtn: "GRANATA",
        reloadBtn: "R",
        victoryTitle: "Missiya orınlandı!",
        victorySubtitle: "Vertolyot barlıq puqaralar menen aspanǵa kóterildi!",
        gameOverTitle: "Jıǵıldıńız!",
        gameOverSubtitle: "Zombiler qorshawında qaldıńız — jáne urınıp kóriń!",
        newRecord: "Jańa rekord!",
        playAgain: "Qayta oynaw",
        timeLabel: "Waqıt",
        controlsHint: "WASD: júriw • Tıshqansha: atıw • G / Oń túyme: granata • R: qayta oqlaw",
        shareTemplate: (timeStr, kills) =>
          `just. 🧟 Zombi Qamalda 3 puqaranı qutqarıp, ${kills} zombidi jeńdim (${timeStr})!`,
      },
      zombieOps: {
        title: "Zombi Ops: Antivirus",
        shortDesc: "2 baplı 1-shaxslı 3D FPS gúrriń: qaladan bazaǵa hám laboratoriya jarılıwı!",
        briefingSlides: [
          {
            tag: "01 / BASLANIW",
            title: "Ápiwayı aqsham — qáwipli qáte",
            body: "Tınısh qala aqshamında jasırın laboratoriyadaǵı tájiriybe qadaǵalawdan shıǵıp ketti...",
          },
          {
            tag: "02 / EPIDEMIYA",
            title: "Ólikxanadan taralǵan virus",
            body: "Ólikxanada baslanǵan belgisiz virus bir neshe saatta pútkil qala kóshelerin qaplap aldı.",
          },
          {
            tag: "03 / OTRYAD",
            title: "Siz — burınǵı áskersiz",
            body: "Doslarıńız benen quraldanıp, qamal ishindegi qalanı kesip ótiwge sheshim qıldıńız.",
          },
          {
            tag: "04 / MAQSET",
            title: "Áskeriy Bazaǵa jetip barıń!",
            body: "Mektep, Emlewxana hám Fabrika pistirmalarınan jarıp ótip, arqadaǵı Áskeriy Bazaǵa kiriń.",
          },
        ],
        skipBtn: "Ótkerip jiberiw (Skip)",
        nextSlideBtn: "Dawam etiw",
        startMissionBtn: "Operaciyanı baslaw",
        ch1Title: "1-BAP • Qaladan Bazaǵa",
        ch1Obj: "Arqadaǵı Áskeriy Aviabazaǵa jetip barıń!",
        ch1ObjTowerLobby: "16-qabatlı imarat liftine kiriń!",
        ch1ObjBriefing: "Aviabaza Shtab shatırına (Briefing) barıń!",
        ch2Title: "2-BAP • Shóldegi Laboratoriya",
        ch2ObjBoss: "Mutant Boss zombidi jeńiń!",
        ch2ObjAntivirus: "Shiyshe kameradan Antivirustı [F] alıń!",
        ch2ObjC4: "Laboratoriya orayına [F] C4 ornatıń!",
        ch2ObjEscape: "TEZ! Sırtqı vertolyotqa qashıń!",
        baseTransitionTitle: "Aviabazadasız!",
        baseTransitionBody:
          "10 adamlıq arnawlı topar tayar! Oq-dári hám jan toltırıldı — vertolyotqa shıǵıń!",
        baseContinueBtn: "Vertolyotqa shıǵıw (2-bap)",
        weaponAr: "Avtomat",
        weaponPistol: "Pistolet",
        weaponSniper: "Snayper",
        exitBtn: "Shıǵıw",
        elevatorPrompt: "[E] Esikti jawıp liftke shıǵıw",
        ziplinePrompt: "[E] Arqannan ótiw (Zipline)",
        hatchPrompt: "[E] Tómenge túsiw (Shıǵıw)",
        rooftopCounterLabel: "Tóbenni tazalaw",
        elevatorFloorLabel: "QABAT",
        mapBtn: "Karta",
        mapTitle: "Taktik Karta (Qaladan Bazaǵa)",
        bossLabel: "MUTANT BOSS",
        c4TimerLabel: "C4 JARILIW",
        grabAntivirusPrompt: "[F] Antivirus úlgisin alıw",
        plantC4Prompt: "[F] C4 ornatıw",
        bossAliveHint: "Dáslep Mutant Bosstı jeńiń!",
        landmarks: {
          uy: "Start / Úy",
          dokon: "Dúkan kóshesi",
          maktab: "Mektep háwlisi (!)",
          koprik: "Kópir kóshesi",
          tower: "16-qabatlı Imarat (!)",
          shifoxona: "Emlewxana (!)",
          fabrika: "Fabrika (!)",
          blokpost: "Sırtqı Blokpost",
          baza: "Úlken Áskeriy Baza",
        },
        kapitanMarker: "KAPITAN — ERSIŃ",
        adsLabel: "ADS",
        radioCallouts: {
          start: "KAPITAN: Sapqa turıń! Qaladan shıǵıw jolın tabamız!",
          blockedTurnRight: "KAPITAN: Tuwrıdaǵı tiykarǵı jol jabılǵan, ońnan aylanamız!",
          alleyTurnLeft: "KAPITAN: Shepke burılamız — tar háwli jolaǵınan ótemiz!",
          maktab: "BRAVO-2: Mektep háwlisinen toda shıqtı! Oq atıń!",
          fabrika: "KAPITAN: Fabrika janında kóp dushpan! Granata qollanıń!",
          towerHorde: "KAPITAN: Toda kiyatır! 16-qabatlı imaratqa, liftke!",
          elevator1: "BRAVO-1: Esik artınan zombiler urıp atır! Lift júrdi!",
          elevator2: "BRAVO-2: 16-qabatqa kóterilip atırmız — qurallardı tayarlań!",
          grappleAttached: "KAPITAN: Arqan baylandı! Dáslep arǵı tóbenni [3] Snayper menen tazalań!",
          rooftopClear: "KAPITAN: Taza! Arqannan [E] ótiń!",
          descendNow: "KAPITAN: Lyuktan [E] tómenge túsiń — kóshedegi todadan qutıldıq!",
          shifoxona: "BRAVO-1: Emlewxana maydanında pistirma! Qaplama alıń!",
          blokpost: "KAPITAN: Sońǵı blokpost! Aviabaza kórindi — alǵa!",
          baza: "KAPITAN: Bazaǵa kirdik! Tuwrıdaǵı Shtab shatırına júriń!",
        },
        ch2Callouts: {
          lobby: "KAPITAN: Oraylıq esik qulplanǵan! Batıs Server bólmesinen aylanamız!",
          server: "SWAT-1: Server bólmesi tazalandı! Medicina bólimine ótemiz!",
          medical: "KAPITAN: Ólikxana hám Virusologiya qanatında saq bolıń!",
          virology: "SWAT-2: Ońda Oraylıq Arena! Jarıp kiriwge tayar!",
          arena: "KAPITAN: MUTANT BOSS! Hámme birge oq atsın!",
          morgue: "KAPITAN: Arqa koridor ashıldı! Antivirus saqlawshısına júriń!",
          vault: "KAPITAN: Antivirustı [F] alıp, [F] C4 ornatıń! 35s qashıw jolı!",
          escape: "KAPITAN: C4 ornatıldı! Jasıl jolaq boylap tez vertolyotqa!",
        },
        victoryTitle: "Antivirus qolǵa kirgizildi!",
        victorySubtitle: "Laboratoriya jarıldı — vertolyot tabıslı aspanǵa kóterildi!",
        accuracyLabel: "Dállik",
        gameOverTitle: "Operaciya áwmetsiz!",
        gameOverTimeout: "C4 taymeri tamamlandı — laboratoriyadan shıǵıwǵa úlgermedińiz!",
        gameOverSlain: "Zombiler soqqısınan jıǵıldıńız!",
        playAgain: "Qayta oynaw",
        shareTemplate: (timeStr, kills) =>
          `just. 🎖️ Zombi Ops: Antivirus 2-babın ${timeStr} waqıtta (${kills} zombi) juwmaqladım!`,
      },
    },
  },
};
