(() => {
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

  const I18N = {
    fa: {
      appTitle: "دوئل ذهن",
      guest: "بازیکن مهمان",
      shop: "فروشگاه",
      bestScore: "بهترین امتیاز",
      duelWins: "برد دوئل",
      cashback: "برگشت ۱۰٪",
      prizeTag: "🏆 صندوق جایزه هفتگی",
      prizeDesc: "۱۰٪ از هر خرید به صندوق جایزه اضافه می‌شه + ۱۰٪ هم برمی‌گرده به کیف پاداش خودت!",
      rewardWallet: "🎁 کیف پاداش ۱۰٪ شما:",
      redeemRevive: "۲ ⭐ ← ۱ نجات بازی",
      redeemBooster: "۳ ⭐ ← ۱ بوستر ۲x",
      redeemOk: "✅ پاداش با موفقیت فعال شد!",
      redeemErr: "موجودی پاداش کافی نیست! با خرید یا برد دوئل پاداش بگیر.",
      outOfEnergyTitle: "انرژی روزانه تموم شد!",
      outOfEnergyDesc: "هر ۵ دست رایگان امروز رو بازی کردی! یک رفیق دعوت کن (+۳ دست رایگان) یا با ۱۰ ستاره فوراً شارژ کن.",
      inviteEnergyBtn: "🎁 دعوت رفیق (+۳ دست رایگان)",
      buyEnergyBtn: "⭐ شارژ ۵ دست فوری (۱۰ Stars)",
      heroTitle: "۳۰ ثانیه وقت داری رفیقتو شکست بدی!",
      heroSub: "یک حالت بازی انتخاب کن، رکورد بزن و لینک دوئل رو بفرست تو گروه یا پی‌وی.",
      useBooster: "فعال‌سازی بوستر ۲x امتیاز",
      modeMathTitle: "محاسبه برق‌آسا",
      modeMathDesc: "جواب درست رو قبل از تموم شدن زمان بزن",
      modeMemoryTitle: "حافظه تصویری",
      modeMemoryDesc: "الگوی روشن‌شده رو به خاطر بسپار و تکرار کن",
      modeColorTitle: "تله رنگ",
      modeColorDesc: "رنگِ نوشته رو بزن، نه خودِ کلمه رو!",
      leaderboardTitle: "🏆 برترین‌های این هفته",
      refresh: "بروزرسانی",
      score: "امتیاز",
      combo: "کمبو",
      lives: "جان",
      quit: "خروج از بازی",
      finalScore: "امتیاز نهایی",
      saveStreakBtn: "ادامه با امتیاز فعلی (۱۰ Stars)",
      useReviveTokenBtn: "❤️ ادامه رایگان (از بسته نجات)",
      challengeFriend: "چالش رفیق (ارسال در تلگرام)",
      playAgain: "بازی مجدد",
      home: "منوی اصلی",
      shopTitle: "فروشگاه Telegram Stars",
      shopSub: "پرداخت مستقیم و آنی با ستاره‌های تلگرام",
      packReviveTitle: "❤️ بسته نجات امتیاز (۳ عدد)",
      packReviveDesc: "وقتی می‌بازی امتیازت رو نگه دار و ادامه بده",
      packBoosterTitle: "⚡ پکیج ۵ بوستر ۲x امتیاز",
      packBoosterDesc: "امتیازت تو هر راند دو برابر حساب میشه",
      packVipTitle: "👑 تاج VIP + قاب طلایی",
      packVipDesc: "نشان طلایی کنار اسمت در جدول + ۲ بوستر هدیه",
      memoryWatch: "نگاه کن و به خاطر بسپار...",
      memoryTap: "حالا خانه‌ها رو به ترتیب بزن!",
      colorPrompt: "رنگِ متن رو بزن! (نه کلمه)",
      colorWordPrompt: "خودِ کلمه رو بزن! (نه رنگ)",
      duelWon: "🔥 ایول! رکورد حریف رو زدی!",
      duelLost: "😅 نزدیک بود! حریف هنوز بالاتره، دوباره بزن.",
      noLeaderboard: "هنوز رکوردی ثبت نشده. اولین نفر باش!",
      demoPayOk: "پرداخت آزمایشی (دمو) انجام شد! در تلگرام واقعی با Stars پرداخت میشه.",
      payOk: "✅ پرداخت با موفقیت انجام شد و به حسابت اضافه شد!",
      payCancel: "پرداخت لغو شد.",
      noBooster: "بوستر نداری! از فروشگاه ⭐ بگیر.",
      resZero: "ای بابا! صفر امتیاز 😅",
      resLow: "بد نبود، ولی می‌تونی بهتر بزنی!",
      resMid: "خوب بود! داری راه می‌افتی 🔥",
      resHigh: "عالی بود! کارت درسته ⚡",
      resLegend: "فوق‌العاده! ترکوندی 🏆"
    },
    en: {
      appTitle: "MindDuel",
      guest: "Guest Player",
      shop: "Shop",
      bestScore: "Best Score",
      duelWins: "Duel Wins",
      cashback: "10% Cashback",
      prizeTag: "🏆 WEEKLY PRIZE POOL",
      prizeDesc: "10% of every Stars pack grows the pool + returns to your Cashback Wallet!",
      rewardWallet: "🎁 Your 10% Cashback Wallet:",
      redeemRevive: "2 ⭐ → +1 Revive",
      redeemBooster: "3 ⭐ → +1 Booster",
      redeemOk: "✅ Reward redeemed!",
      redeemErr: "Not enough Cashback ⭐ yet. Win duels or buy a pack!",
      outOfEnergyTitle: "Out of Daily Energy!",
      outOfEnergyDesc: "You used all 5 free rounds today. Invite a friend for +3 free rounds or refill instantly with Stars!",
      inviteEnergyBtn: "🎁 Invite a Friend (+3 Free Rounds)",
      buyEnergyBtn: "⭐ Refill 5 Rounds (10 Stars)",
      heroTitle: "Beat your friend in 30 seconds!",
      heroSub: "Pick a mode, set a high score, and drop the duel link in any chat.",
      useBooster: "Activate 2x Score Booster",
      modeMathTitle: "Speed Math",
      modeMathDesc: "Tap the right answer before time runs out",
      modeMemoryTitle: "Memory Grid",
      modeMemoryDesc: "Watch the glowing pattern and repeat it",
      modeColorTitle: "Color Trap",
      modeColorDesc: "Tap the INK COLOR, not the written word!",
      leaderboardTitle: "🏆 Weekly Leaderboard",
      refresh: "Refresh",
      score: "Score",
      combo: "Combo",
      lives: "Lives",
      quit: "Quit Round",
      finalScore: "Final Score",
      saveStreakBtn: "Continue Run (10 Stars)",
      useReviveTokenBtn: "❤️ Continue Free (Use Revive)",
      challengeFriend: "Challenge a Friend on Telegram",
      playAgain: "Play Again",
      home: "Main Menu",
      shopTitle: "Telegram Stars Shop",
      shopSub: "Instant in-app checkout with Telegram Stars",
      packReviveTitle: "❤️ 3x Run Revives",
      packReviveDesc: "Keep your score and continue after losing",
      packBoosterTitle: "⚡ 5x Double Score Boosters",
      packBoosterDesc: "Earn 2x points for the entire round",
      packVipTitle: "👑 VIP Crown + Gold Badge",
      packVipDesc: "Golden crown on leaderboard + 2 free boosters",
      memoryWatch: "Watch closely...",
      memoryTap: "Now tap the tiles!",
      colorPrompt: "Tap the INK COLOR! (Ignore the word)",
      colorWordPrompt: "Tap the WORD MEANING! (Ignore the ink)",
      duelWon: "🔥 Boom! You beat the challenger's score!",
      duelLost: "😅 So close! Try again to beat the target.",
      noLeaderboard: "No scores yet. Be the first on the board!",
      demoPayOk: "Demo checkout succeeded! Inside Telegram this charges real Stars.",
      payOk: "✅ Payment complete! Items added to your account.",
      payCancel: "Payment cancelled.",
      noBooster: "No boosters left! Grab some in the ⭐ Shop.",
      resZero: "Ouch! 0 Points 😅",
      resLow: "Warming up! Try again",
      resMid: "Nice run! Keep pushing 🔥",
      resHigh: "Awesome score! ⚡",
      resLegend: "Unstoppable Legend! 🏆"
    }
  };

  const COLOR_BANK = [
    { id: "red", fa: "قرمز", en: "RED", hex: "#ef4444" },
    { id: "blue", fa: "آبی", en: "BLUE", hex: "#38bdf8" },
    { id: "green", fa: "سبز", en: "GREEN", hex: "#22c55e" },
    { id: "yellow", fa: "زرد", en: "YELLOW", hex: "#facc15" },
    { id: "purple", fa: "بنفش", en: "PURPLE", hex: "#a855f7" },
    { id: "orange", fa: "نارنجی", en: "ORANGE", hex: "#fb923c" }
  ];

  const STORAGE_KEY = "mindduel_state_v2";
  const defaultState = {
    lang: "en",
    bestScore: 0,
    streak: 0,
    duelWins: 0,
    boosters: 1,
    revives: 0,
    vip: false,
    rewardCredits: 0,
    prizePoolStars: 120,
    energy: 5
  };

  let state = loadState();
  let botUsername = "";
  let duelTarget = null; // { score, mode, challenger }

  const game = {
    mode: "math",
    score: 0,
    combo: 1,
    lives: 3,
    multiplier: 1,
    timeLeftMs: 30000,
    totalMs: 30000,
    timerId: null,
    locked: false,
    memSeq: [],
    memStep: 0
  };

  // DOM refs
  const views = {
    home: document.getElementById("view-home"),
    game: document.getElementById("view-game"),
    result: document.getElementById("view-result")
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  function getPlayerInfo() {
    const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u) {
      return {
        id: String(u.id),
        name: [u.first_name, u.last_name].filter(Boolean).join(" ") || u.username || "Player"
      };
    }
    return { id: "guest_local", name: I18N[state.lang].guest };
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || key;
  }

  function applyLanguage() {
    const isFa = state.lang === "fa";
    document.documentElement.lang = state.lang;
    document.documentElement.dir = isFa ? "rtl" : "ltr";
    document.getElementById("lang-toggle").textContent = isFa ? "EN" : "FA";
    document.getElementById("app-title").textContent = t("appTitle");
    document.getElementById("stars-balance-label").textContent = t("shop");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    const p = getPlayerInfo();
    document.getElementById("player-tag").textContent = (state.vip ? "👑 " : "") + p.name;
    renderStats();
  }

  function renderStats() {
    document.getElementById("stat-best").textContent = state.bestScore;
    document.getElementById("stat-duels").textContent = `⚔️ ${state.duelWins || 0}`;
    document.getElementById("stat-credits").textContent = `🎁 ${state.rewardCredits || 0} ⭐`;
    document.getElementById("stat-boosters").textContent = `⚡ ${state.boosters}`;
    document.getElementById("prize-pool-value").textContent = state.prizePoolStars || 120;
    document.getElementById("modal-credits-value").textContent = `${state.rewardCredits || 0} ⭐`;
    document.getElementById("energy-pill").textContent = `🔋 ${state.energy ?? 5}`;
  }

  function showView(name) {
    Object.values(views).forEach((v) => v.classList.remove("active"));
    views[name].classList.add("active");
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.add("hidden"), 2800);
  }

  function haptic(type = "light") {
    try {
      if (tg && tg.HapticFeedback) {
        if (type === "success" || type === "error") {
          tg.HapticFeedback.notificationOccurred(type);
        } else {
          tg.HapticFeedback.impactOccurred(type);
        }
      }
    } catch {
      // ignore
    }
  }

  let refByParam = "";

  function parseDuelParam() {
    const startParam =
      (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) ||
      new URLSearchParams(window.location.search).get("startapp") ||
      "";
    if (startParam.startsWith("ref_")) {
      refByParam = startParam.slice(4);
    } else if (startParam.startsWith("duel_")) {
      const parts = startParam.split("_");
      const score = parseInt(parts[1], 10) || 0;
      const mode = parts[2] || "math";
      const challenger = decodeURIComponent(parts.slice(3).join("_") || "Friend");
      duelTarget = { score, mode, challenger };
      const banner = document.getElementById("duel-banner");
      banner.classList.remove("hidden");
      document.getElementById("duel-challenger-text").textContent =
        state.lang === "fa"
          ? `⚔️ ${challenger} برات چالش فرستاده!`
          : `⚔️ ${challenger} challenged you!`;
      document.getElementById("duel-target-text").textContent =
        state.lang === "fa"
          ? `امتیازش ${score} بوده — می‌تونی بزنیش؟`
          : `Target score: ${score} — can you beat it?`;
    }
  }

  // --- GAME ENGINE ---
  async function startGame(mode, keepScore = false) {
    const useBoosterEl = document.getElementById("use-booster-toggle");
    if (!keepScore) {
      if ((state.energy ?? 5) <= 0) {
        document.getElementById("energy-modal").classList.remove("hidden");
        return;
      }
      state.energy = Math.max(0, (state.energy ?? 5) - 1);
      saveState();
      renderStats();
      const p = getPlayerInfo();
      fetch("/api/consume-energy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: p.id })
      }).catch(() => {});

      game.mode = mode;
      game.score = 0;
      game.combo = 1;
      game.lives = 3;
      game.multiplier = 1;
      if (useBoosterEl.checked) {
        if (state.boosters > 0) {
          state.boosters -= 1;
          game.multiplier = 2;
          saveState();
          renderStats();
        } else {
          useBoosterEl.checked = false;
          showToast(t("noBooster"));
        }
      }
    } else {
      game.lives = 2;
    }

    game.timeLeftMs = keepScore ? 15000 : game.totalMs;
    game.locked = false;
    updateHud();
    showView("game");
    startTimer();
    nextQuestion();
  }

  function updateHud() {
    document.getElementById("hud-score").textContent = game.score;
    document.getElementById("hud-combo").textContent =
      game.multiplier > 1 ? `x${game.combo} (2x⚡)` : `x${game.combo}`;
    document.getElementById("hud-lives").textContent = "❤️".repeat(Math.max(0, game.lives));
  }

  function startTimer() {
    clearInterval(game.timerId);
    const bar = document.getElementById("timer-bar");
    const step = 80;
    game.timerId = setInterval(() => {
      game.timeLeftMs -= step;
      const pct = Math.max(0, (game.timeLeftMs / game.totalMs) * 100);
      bar.style.width = `${pct}%`;
      if (game.timeLeftMs <= 0) {
        endGame();
      }
    }, step);
  }

  function handleAnswer(isCorrect, btn) {
    if (game.locked) return;
    game.locked = true;

    if (isCorrect) {
      if (btn) btn.classList.add("correct");
      haptic("success");
      const pts = 50 * game.combo * game.multiplier;
      game.score += pts;
      game.combo = Math.min(8, game.combo + 1);
      updateHud();
      setTimeout(() => {
        game.locked = false;
        nextQuestion();
      }, 220);
    } else {
      if (btn) btn.classList.add("wrong");
      haptic("error");
      game.combo = 1;
      game.lives -= 1;
      updateHud();
      if (game.lives <= 0) {
        setTimeout(endGame, 260);
      } else {
        setTimeout(() => {
          game.locked = false;
          nextQuestion();
        }, 320);
      }
    }
  }

  function nextQuestion() {
    if (game.mode === "math") renderMathQuestion();
    else if (game.mode === "color") renderColorQuestion();
    else renderMemoryQuestion();
  }

  function renderMathQuestion() {
    const stage = document.getElementById("game-stage");
    const level = Math.min(4, 1 + Math.floor(game.score / 250));
    const qType = Math.floor(Math.random() * 4);
    let expr = "";
    let ans = 0;

    if (qType === 0) {
      // Two-step arithmetic: a * b +/- c
      const a = Math.floor(Math.random() * (5 + level * 2)) + 3;
      const b = Math.floor(Math.random() * (5 + level * 2)) + 3;
      const c = Math.floor(Math.random() * (12 * level)) + 4;
      const add = Math.random() > 0.5;
      expr = `${a} × ${b} ${add ? "+" : "-"} ${c} = ?`;
      ans = add ? a * b + c : a * b - c;
    } else if (qType === 1) {
      // Missing operand: ? * b = prod  OR  a + ? = sum
      if (Math.random() > 0.45) {
        const x = Math.floor(Math.random() * (8 + level * 3)) + 4;
        const b = Math.floor(Math.random() * 8) + 4;
        expr = `? × ${b} = ${x * b}`;
        ans = x;
      } else {
        const a = Math.floor(Math.random() * 45) + 18;
        const x = Math.floor(Math.random() * 45) + 14;
        expr = `${a} + ? = ${a + x}`;
        ans = x;
      }
    } else if (qType === 2) {
      // Clean division or percentage
      if (Math.random() > 0.5) {
        const b = Math.floor(Math.random() * 9) + 4;
        const x = Math.floor(Math.random() * (8 + level * 3)) + 4;
        expr = `${b * x} ÷ ${b} = ?`;
        ans = x;
      } else {
        const pcts = [10, 20, 25, 50];
        const pct = pcts[Math.floor(Math.random() * pcts.length)];
        const base = (Math.floor(Math.random() * 9) + 2) * 20;
        expr = `${pct}% of ${base} = ?`;
        ans = (pct * base) / 100;
      }
    } else {
      // Sharp 2-digit +/- 2-digit
      const a = Math.floor(Math.random() * 60) + 25;
      const b = Math.floor(Math.random() * 45) + 15;
      const add = Math.random() > 0.5;
      expr = `${a} ${add ? "+" : "-"} ${b} = ?`;
      ans = add ? a + b : a - b;
    }

    const opts = new Set([ans]);
    const smartOffsets = [-10, 10, -2, 2, -4, 4, -1, 1, -6, 6];
    while (opts.size < 4) {
      const delta = smartOffsets[Math.floor(Math.random() * smartOffsets.length)];
      if (ans + delta !== ans) opts.add(ans + delta);
    }
    const shuffled = Array.from(opts).sort(() => Math.random() - 0.5);

    stage.innerHTML = `
      <div class="question-box" dir="ltr">${expr}</div>
      <div class="options-grid">
        ${shuffled.map((val) => `<button class="opt-btn" dir="ltr" data-val="${val}">${val}</button>`).join("")}
      </div>
    `;
    stage.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleAnswer(Number(btn.dataset.val) === ans, btn);
      });
    });
  }

  function renderColorQuestion() {
    const stage = document.getElementById("game-stage");
    const wordObj = COLOR_BANK[Math.floor(Math.random() * COLOR_BANK.length)];
    const others = COLOR_BANK.filter((c) => c.id !== wordObj.id);
    const inkObj = others[Math.floor(Math.random() * others.length)];

    // Task-switching Stroop: after 150 pts, sometimes ask for WORD MEANING instead of INK COLOR
    const askWord = game.score >= 150 && Math.random() > 0.55;
    const targetId = askWord ? wordObj.id : inkObj.id;

    // Pick 4 options that always include both wordObj and inkObj
    const pool = new Map();
    pool.set(wordObj.id, wordObj);
    pool.set(inkObj.id, inkObj);
    while (pool.size < 4) {
      const c = COLOR_BANK[Math.floor(Math.random() * COLOR_BANK.length)];
      pool.set(c.id, c);
    }
    const opts = Array.from(pool.values()).sort(() => Math.random() - 0.5);

    stage.innerHTML = `
      <div class="rule-badge ${askWord ? "rule-word" : ""}">${askWord ? t("colorWordPrompt") : t("colorPrompt")}</div>
      <div class="question-box" style="color:${inkObj.hex}">${wordObj[state.lang]}</div>
      <div class="options-grid">
        ${opts.map((c) => `<button class="opt-btn" data-cid="${c.id}">${c[state.lang]}</button>`).join("")}
      </div>
    `;
    stage.querySelectorAll(".opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleAnswer(btn.dataset.cid === targetId, btn);
      });
    });
  }

  function renderMemoryQuestion() {
    const stage = document.getElementById("game-stage");
    const len = Math.min(8, 4 + Math.floor(game.score / 250));
    const indices = Array.from({ length: 16 }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, len);
    game.memSeq = indices;
    game.memStep = 0;
    game.locked = true;

    stage.innerHTML = `
      <div id="mem-status" class="question-sub">${t("memoryWatch")} (0/${len})</div>
      <div class="memory-grid">
        ${Array.from({ length: 16 }, (_, i) => `<button class="mem-tile" data-idx="${i}"></button>`).join("")}
      </div>
    `;

    const tiles = stage.querySelectorAll(".mem-tile");
    indices.forEach((tileIdx, stepIdx) => {
      setTimeout(() => {
        tiles[tileIdx].classList.add("lit");
        setTimeout(() => tiles[tileIdx].classList.remove("lit"), 280);
      }, stepIdx * 360 + 200);
    });

    setTimeout(() => {
      const statusEl = document.getElementById("mem-status");
      if (statusEl) statusEl.textContent = `${t("memoryTap")} (0/${len})`;
      game.locked = false;
    }, indices.length * 360 + 240);

    tiles.forEach((tile) => {
      tile.addEventListener("click", () => {
        if (game.locked) return;
        const idx = Number(tile.dataset.idx);
        if (idx === game.memSeq[game.memStep]) {
          tile.classList.add("lit");
          haptic("light");
          game.memStep += 1;
          const statusEl = document.getElementById("mem-status");
          if (statusEl) statusEl.textContent = `${t("memoryTap")} (${game.memStep}/${len})`;
          if (game.memStep >= game.memSeq.length) {
            handleAnswer(true, null);
          }
        } else {
          tile.classList.add("wrong");
          handleAnswer(false, null);
        }
      });
    });
  }

  function endGame() {
    clearInterval(game.timerId);
    game.locked = true;

    const duelWon = Boolean(duelTarget && game.score > duelTarget.score);
    if (game.score > state.bestScore) {
      state.bestScore = game.score;
      state.streak += 1;
    } else if (game.score >= 200) {
      state.streak += 1;
    } else {
      state.streak = 0;
    }
    if (duelWon) {
      state.duelWins = (state.duelWins || 0) + 1;
      state.rewardCredits = (state.rewardCredits || 0) + 1;
    }
    saveState();
    renderStats();
    submitScore(game.score, game.mode, duelWon);

    document.getElementById("result-score").textContent = game.score;

    const badgeEl = document.getElementById("result-badge");
    const titleEl = document.getElementById("result-title");
    if (game.score === 0) {
      badgeEl.textContent = "💀";
      titleEl.textContent = t("resZero");
    } else if (game.score < 200) {
      badgeEl.textContent = "😅";
      titleEl.textContent = t("resLow");
    } else if (game.score < 600) {
      badgeEl.textContent = "🔥";
      titleEl.textContent = t("resMid");
    } else if (game.score < 1200) {
      badgeEl.textContent = "⚡";
      titleEl.textContent = t("resHigh");
    } else {
      badgeEl.textContent = "🏆";
      titleEl.textContent = t("resLegend");
    }

    const verdict = document.getElementById("result-duel-verdict");
    if (duelTarget) {
      verdict.classList.remove("hidden");
      verdict.textContent = game.score > duelTarget.score ? t("duelWon") : t("duelLost");
    } else {
      verdict.classList.add("hidden");
    }

    const reviveBtn = document.getElementById("revive-stars-btn");
    if (game.score === 0) {
      reviveBtn.classList.add("hidden");
    } else {
      reviveBtn.classList.remove("hidden");
      reviveBtn.querySelector("[data-i18n]").textContent =
        state.revives > 0 ? t("useReviveTokenBtn") : t("saveStreakBtn");
    }

    showView("result");
  }

  // --- API & STARS PAYMENTS ---
  async function syncProfile() {
    const p = getPlayerInfo();
    try {
      const refQuery = refByParam ? `&refBy=${encodeURIComponent(refByParam)}` : "";
      const res = await fetch(
        `/api/profile?userId=${encodeURIComponent(p.id)}&name=${encodeURIComponent(p.name)}${refQuery}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          state.bestScore = Math.max(state.bestScore, data.profile.bestScore || 0);
          state.duelWins = data.profile.duelWins || 0;
          state.boosters = data.profile.boosters ?? state.boosters;
          state.revives = data.profile.revives ?? state.revives;
          state.vip = Boolean(data.profile.vip);
          state.rewardCredits = data.profile.rewardCredits || 0;
          state.energy = data.profile.energy ?? state.energy;
        }
        if (typeof data.prizePoolStars === "number") {
          state.prizePoolStars = data.prizePoolStars;
        }
        saveState();
        applyLanguage();
      }
    } catch {
      // ignore
    }
  }

  async function fetchConfig() {
    try {
      const res = await fetch("/api/config");
      if (res.ok) {
        const data = await res.json();
        botUsername = data.botUsername || "";
        if (typeof data.prizePoolStars === "number") {
          state.prizePoolStars = data.prizePoolStars;
          renderStats();
        }
      }
    } catch {
      // ignore
    }
  }

  async function loadLeaderboard() {
    const list = document.getElementById("leaderboard-list");
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      if (typeof data.prizePoolStars === "number") {
        state.prizePoolStars = data.prizePoolStars;
        renderStats();
      }
      if (!data.items || data.items.length === 0) {
        list.innerHTML = `<li class="lb-empty">${t("noLeaderboard")}</li>`;
        return;
      }
      list.innerHTML = data.items
        .map(
          (item, i) => `
          <li class="lb-row">
            <div class="lb-left">
              <span class="lb-rank">#${i + 1}</span>
              <span>${item.vip ? "👑 " : ""}${escapeHtml(item.name)}</span>
            </div>
            <span class="lb-score">${item.score}</span>
          </li>`
        )
        .join("");
    } catch {
      list.innerHTML = `<li class="lb-empty">${t("noLeaderboard")}</li>`;
    }
  }

  async function submitScore(score, mode, duelWon = false) {
    if (score <= 0) return;
    const p = getPlayerInfo();
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: p.id,
          name: p.name,
          score,
          mode,
          duelWon
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          state.rewardCredits = data.profile.rewardCredits || state.rewardCredits;
          state.duelWins = data.profile.duelWins || state.duelWins;
          renderStats();
        }
      }
      loadLeaderboard();
    } catch {
      // ignore
    }
  }

  async function redeemReward(reward) {
    const p = getPlayerInfo();
    try {
      const res = await fetch("/api/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: p.id, reward })
      });
      if (!res.ok) {
        showToast(t("redeemErr"));
        return;
      }
      const data = await res.json();
      if (data.profile) {
        state.rewardCredits = data.profile.rewardCredits;
        state.boosters = data.profile.boosters;
        state.revives = data.profile.revives;
        saveState();
        renderStats();
      }
      showToast(t("redeemOk"));
    } catch {
      showToast(t("redeemErr"));
    }
  }

  async function buyStarsItem(sku, stars, onPaid) {
    const p = getPlayerInfo();
    try {
      const res = await fetch("/api/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku, userId: p.id, lang: state.lang })
      });
      const data = await res.json();

      if (data.invoiceUrl && tg && typeof tg.openInvoice === "function") {
        tg.openInvoice(data.invoiceUrl, (status) => {
          if (status === "paid") {
            applyPurchase(sku, stars);
            syncProfile();
            showToast(t("payOk"));
            if (onPaid) onPaid();
          } else if (status === "cancelled") {
            showToast(t("payCancel"));
          }
        });
      } else {
        // Local browser demo fallback when BOT_TOKEN is not configured or outside Telegram
        if (data.profile) {
          state.revives = data.profile.revives;
          state.boosters = data.profile.boosters;
          state.vip = data.profile.vip;
          state.rewardCredits = data.profile.rewardCredits;
          state.prizePoolStars = data.prizePoolStars || state.prizePoolStars;
          saveState();
          applyLanguage();
        } else {
          applyPurchase(sku, stars);
        }
        showToast(t("demoPayOk"));
        if (onPaid) onPaid();
      }
    } catch {
      applyPurchase(sku, stars);
      showToast(t("demoPayOk"));
      if (onPaid) onPaid();
    }
  }

  function applyPurchase(sku, stars = 10) {
    if (sku === "revive_pack") state.revives += 3;
    else if (sku === "booster_5") state.boosters += 5;
    else if (sku === "vip_crown") {
      state.vip = true;
      state.boosters += 2;
    } else if (sku === "energy_refill") {
      state.energy = Math.max(state.energy || 0, 5);
    }
    const cashback = Math.max(1, Math.round(stars * 0.1));
    state.rewardCredits = (state.rewardCredits || 0) + cashback;
    state.prizePoolStars = (state.prizePoolStars || 120) + cashback;
    saveState();
    applyLanguage();
  }

  function shareDuel() {
    const p = getPlayerInfo();
    const payload = `duel_${game.score}_${game.mode}_${encodeURIComponent(p.name.slice(0, 16))}`;
    const appLink = botUsername
      ? `https://t.me/${botUsername}/play?startapp=${payload}`
      : `${window.location.origin}/?startapp=${payload}`;

    const text =
      state.lang === "fa"
        ? `⚡ من توی دوئل ذهن امتیاز ${game.score} زدم! ببینم می‌تونی رکوردمو بزنی؟`
        : `⚡ I just scored ${game.score} in MindDuel! Think you can beat me?`;

    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(appLink)}&text=${encodeURIComponent(text)}`;
    if (tg && typeof tg.openTelegramLink === "function") {
      tg.openTelegramLink(shareUrl);
    } else {
      window.open(shareUrl, "_blank");
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[m]));
  }

  // --- EVENT BINDINGS ---
  document.getElementById("lang-toggle").addEventListener("click", () => {
    state.lang = state.lang === "fa" ? "en" : "fa";
    saveState();
    applyLanguage();
  });

  document.querySelectorAll(".mode-card").forEach((card) => {
    card.addEventListener("click", () => startGame(card.dataset.mode, false));
  });

  document.getElementById("quit-game-btn").addEventListener("click", () => {
    clearInterval(game.timerId);
    showView("home");
  });

  document.getElementById("play-again-btn").addEventListener("click", () => {
    startGame(game.mode, false);
  });

  document.getElementById("back-home-btn").addEventListener("click", () => {
    showView("home");
  });

  document.getElementById("challenge-friend-btn").addEventListener("click", shareDuel);

  document.getElementById("revive-stars-btn").addEventListener("click", () => {
    if (state.revives > 0) {
      state.revives -= 1;
      saveState();
      startGame(game.mode, true);
    } else {
      buyStarsItem("revive_single", 10, () => startGame(game.mode, true));
    }
  });

  document.getElementById("refresh-lb-btn").addEventListener("click", loadLeaderboard);

  const shopModal = document.getElementById("shop-modal");
  document.getElementById("shop-open-btn").addEventListener("click", () => shopModal.classList.remove("hidden"));
  document.getElementById("shop-close-btn").addEventListener("click", () => shopModal.classList.add("hidden"));
  shopModal.querySelector(".modal-backdrop").addEventListener("click", () => shopModal.classList.add("hidden"));

  document.querySelectorAll(".buy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      buyStarsItem(btn.dataset.sku, Number(btn.dataset.stars), () => shopModal.classList.add("hidden"));
    });
  });

  document.getElementById("redeem-revive-btn").addEventListener("click", () => redeemReward("revive"));
  document.getElementById("redeem-booster-btn").addEventListener("click", () => redeemReward("booster"));

  const energyModal = document.getElementById("energy-modal");
  document.getElementById("energy-close-btn").addEventListener("click", () => energyModal.classList.add("hidden"));
  energyModal.querySelector(".modal-backdrop").addEventListener("click", () => energyModal.classList.add("hidden"));

  document.getElementById("invite-energy-btn").addEventListener("click", () => {
    const p = getPlayerInfo();
    const refLink = botUsername
      ? `https://t.me/${botUsername}/play?startapp=ref_${encodeURIComponent(p.id)}`
      : `${window.location.origin}/?startapp=ref_${encodeURIComponent(p.id)}`;
    const text =
      state.lang === "fa"
        ? "⚡ بیا توی دوئل ذهن با هم رقابت کنیم و جایزه Stars ببریم!"
        : "⚡ Challenge me in MindDuel & win the Weekly Stars Prize Pool!";
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent(text)}`;
    if (tg && typeof tg.openTelegramLink === "function") tg.openTelegramLink(shareUrl);
    else window.open(shareUrl, "_blank");
    energyModal.classList.add("hidden");
  });

  document.getElementById("buy-energy-btn").addEventListener("click", () => {
    buyStarsItem("energy_refill", 10, () => {
      state.energy = 5;
      saveState();
      renderStats();
      energyModal.classList.add("hidden");
    });
  });

  // Init
  if (tg) {
    tg.ready();
    tg.expand();
  }
  applyLanguage();
  parseDuelParam();
  fetchConfig();
  syncProfile();
  loadLeaderboard();
})();
