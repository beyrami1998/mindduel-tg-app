const fs = require("fs");
const path = require("path");

const STORE_PATH = "/tmp/mindduel_store.json";

const CATALOG = {
  revive_single: {
    stars: 10,
    title_fa: "ادامه بازی با حفظ امتیاز",
    title_en: "Continue Run (Keep Score)",
    desc_fa: "حفظ امتیاز فعلی و دریافت ۲ جان اضافه + ۱ امتیاز پاداش",
    desc_en: "Keep your score, +2 lives & 10% Stars cashback"
  },
  revive_pack: {
    stars: 10,
    title_fa: "بسته ۳ عددی نجات امتیاز",
    title_en: "3x Run Revive Pack",
    desc_fa: "۳ بار ادامه بازی + ۱۰٪ برگشت پاداش",
    desc_en: "3 run revives + 10% Stars cashback"
  },
  booster_5: {
    stars: 25,
    title_fa: "پکیج ۵ بوستر ۲x امتیاز",
    title_en: "5x Double Score Boosters",
    desc_fa: "دو برابر کردن تمام امتیازها + ۱۰٪ برگشت پاداش",
    desc_en: "Double your points for 5 rounds + 10% Stars cashback"
  },
  vip_crown: {
    stars: 50,
    title_fa: "تاج VIP + ۲ بوستر هدیه",
    title_en: "VIP Crown + 2 Free Boosters",
    desc_fa: "نشان طلایی در جدول + ۱۰٪ برگشت پاداش",
    desc_en: "Golden crown on leaderboard + 10% Stars cashback"
  },
  energy_refill: {
    stars: 10,
    title_fa: "شارژ کامل ۵ انرژی بازی",
    title_en: "Full Energy Refill (5 Rounds)",
    desc_fa: "۵ دست بازی فوری + ۱۰٪ برگشت پاداش",
    desc_en: "5 instant rounds + 10% Stars cashback"
  }
};

function readStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const seed = {
      prizePoolStars: 120,
      scores: {
        seed_1: { userId: "seed_1", name: "Amir ⚡", score: 1450, mode: "math", vip: true, duelWins: 4 },
        seed_2: { userId: "seed_2", name: "Sara ✨", score: 1100, mode: "color", vip: false, duelWins: 2 },
        seed_3: { userId: "seed_3", name: "Alex", score: 850, mode: "memory", vip: false, duelWins: 1 }
      },
      profiles: {},
      payments: []
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed), "utf8");
    return seed;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data), "utf8");
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getOrCreateProfile(store, userId, name = "Player") {
  const id = String(userId || "guest_local");
  const today = todayStr();
  if (!store.profiles[id]) {
    store.profiles[id] = {
      userId: id,
      name,
      bestScore: 0,
      streak: 0,
      duelWins: 0,
      boosters: 1,
      revives: 0,
      vip: false,
      starsSpent: 0,
      rewardCredits: 0,
      energy: 5,
      energyDate: today,
      referrals: []
    };
  }
  const p = store.profiles[id];
  if (p.energyDate !== today) {
    p.energy = Math.max(p.energy || 0, 5);
    p.energyDate = today;
  }
  if (!Array.isArray(p.referrals)) p.referrals = [];
  return p;
}

function applyPurchaseRewards(store, userId, sku, starsAmount) {
  const profile = getOrCreateProfile(store, userId);
  if (sku === "revive_pack") profile.revives += 3;
  else if (sku === "booster_5") profile.boosters += 5;
  else if (sku === "vip_crown") {
    profile.vip = true;
    profile.boosters += 2;
  } else if (sku === "energy_refill") {
    profile.energy = Math.max(profile.energy || 0, 5);
  }
  const cashback = Math.max(1, Math.round(starsAmount * 0.1));
  profile.starsSpent += starsAmount;
  profile.rewardCredits += cashback;
  store.prizePoolStars += cashback;
  return { profile, cashback, prizePoolStars: store.prizePoolStars };
}

async function tgApi(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
}

module.exports = async (req, res) => {
  const BOT_TOKEN = (process.env.BOT_TOKEN || "").trim();
  const BOT_USERNAME = (process.env.BOT_USERNAME || "").trim();
  const WEBAPP_URL = (process.env.WEBAPP_URL || `https://${req.headers.host}`).trim();

  const parsedUrl = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const urlPath = parsedUrl.pathname;

  if (req.method === "GET" && urlPath === "/api/config") {
    const store = readStore();
    return res.status(200).json({
      botUsername: BOT_USERNAME,
      starsEnabled: Boolean(BOT_TOKEN),
      prizePoolStars: store.prizePoolStars
    });
  }

  if (req.method === "GET" && urlPath === "/api/profile") {
    const userId = parsedUrl.searchParams.get("userId") || "guest_local";
    const name = parsedUrl.searchParams.get("name") || "Player";
    const refBy = parsedUrl.searchParams.get("refBy") || "";
    const store = readStore();
    const profile = getOrCreateProfile(store, userId, name);
    if (refBy && refBy !== userId) {
      const refProfile = getOrCreateProfile(store, refBy);
      if (!refProfile.referrals.includes(userId)) {
        refProfile.referrals.push(userId);
        refProfile.energy = (refProfile.energy || 0) + 3;
      }
    }
    writeStore(store);
    return res.status(200).json({ profile, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/consume-energy") {
    const body = req.body || {};
    const userId = String(body.userId || "guest_local");
    const store = readStore();
    const profile = getOrCreateProfile(store, userId);
    if ((profile.energy || 0) <= 0) {
      return res.status(403).json({ error: "Out of energy", energy: 0 });
    }
    profile.energy -= 1;
    writeStore(store);
    return res.status(200).json({ ok: true, energy: profile.energy });
  }

  if (req.method === "GET" && urlPath === "/api/leaderboard") {
    const store = readStore();
    const items = Object.values(store.scores)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    return res.status(200).json({ items, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/score") {
    const body = req.body || {};
    const userId = String(body.userId || "guest_local");
    const score = Number(body.score || 0);
    const name = String(body.name || "Player").slice(0, 32);
    const mode = String(body.mode || "math");
    const duelWon = Boolean(body.duelWon);
    const useBooster = Boolean(body.useBooster);
    const useRevive = Boolean(body.useRevive);

    const store = readStore();
    const profile = getOrCreateProfile(store, userId, name);
    profile.name = name;
    if (useBooster && profile.boosters > 0) profile.boosters -= 1;
    if (useRevive && profile.revives > 0) profile.revives -= 1;

    if (score > profile.bestScore) {
      profile.bestScore = score;
      profile.streak += 1;
    } else if (score >= 200) {
      profile.streak += 1;
    } else {
      profile.streak = 0;
    }

    let duelBonus = 0;
    if (duelWon) {
      profile.duelWins += 1;
      duelBonus = 1;
      profile.rewardCredits += duelBonus;
    }

    const prev = store.scores[userId];
    if (!prev || score > prev.score) {
      store.scores[userId] = {
        userId,
        name,
        score,
        mode,
        vip: profile.vip,
        duelWins: profile.duelWins,
        updatedAt: new Date().toISOString()
      };
    }
    writeStore(store);
    return res.status(200).json({ ok: true, profile, duelBonus, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/redeem") {
    const body = req.body || {};
    const userId = String(body.userId || "guest_local");
    const reward = String(body.reward || "");
    const store = readStore();
    const profile = getOrCreateProfile(store, userId);

    if (reward === "booster" && profile.rewardCredits >= 3) {
      profile.rewardCredits -= 3;
      profile.boosters += 1;
    } else if (reward === "revive" && profile.rewardCredits >= 2) {
      profile.rewardCredits -= 2;
      profile.revives += 1;
    } else {
      return res.status(400).json({ error: "Not enough reward credits" });
    }
    writeStore(store);
    return res.status(200).json({ ok: true, profile });
  }

  if (req.method === "POST" && urlPath === "/api/create-invoice") {
    const body = req.body || {};
    const item = CATALOG[body.sku];
    if (!item) return res.status(400).json({ error: "Unknown SKU" });

    if (!BOT_TOKEN) {
      const store = readStore();
      const result = applyPurchaseRewards(store, body.userId || "guest_local", body.sku, item.stars);
      writeStore(store);
      return res.status(200).json({
        demo: true,
        stars: item.stars,
        cashback: result.cashback,
        profile: result.profile,
        prizePoolStars: result.prizePoolStars
      });
    }

    const isFa = body.lang === "fa";
    const tgRes = await tgApi(BOT_TOKEN, "createInvoiceLink", {
      title: isFa ? item.title_fa : item.title_en,
      description: isFa ? item.desc_fa : item.desc_en,
      payload: JSON.stringify({ sku: body.sku, userId: body.userId || "guest_local", ts: Date.now() }),
      provider_token: "",
      currency: "XTR",
      prices: [{ label: isFa ? item.title_fa : item.title_en, amount: item.stars }]
    });

    if (!tgRes.ok) {
      return res.status(502).json({ error: tgRes.description || "Telegram API error" });
    }
    return res.status(200).json({ invoiceUrl: tgRes.result });
  }

  // Telegram Webhook endpoint for Vercel
  if (req.method === "POST" && urlPath === "/api/webhook") {
    if (!BOT_TOKEN) return res.status(200).json({ ok: true });
    const upd = req.body || {};

    if (upd.pre_checkout_query) {
      await tgApi(BOT_TOKEN, "answerPreCheckoutQuery", {
        pre_checkout_query_id: upd.pre_checkout_query.id,
        ok: true
      });
    }

    if (upd.message) {
      const chatId = upd.message.chat.id;
      if (upd.message.successful_payment) {
        const p = upd.message.successful_payment;
        let parsedPayload = {};
        try {
          parsedPayload = JSON.parse(p.invoice_payload || "{}");
        } catch {
          // ignore
        }
        const store = readStore();
        const result = applyPurchaseRewards(
          store,
          parsedPayload.userId || String(chatId),
          parsedPayload.sku || "",
          p.total_amount
        );
        writeStore(store);
        await tgApi(BOT_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `⭐ Payment received! Your item is active + you earned ${result.cashback} ⭐ Cashback (10%) in your Reward Wallet!`
        });
      } else if (upd.message.text && upd.message.text.startsWith("/start")) {
        await tgApi(BOT_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: "⚡ Welcome to **MindDuel**!\nBeat friends in 30s, climb the Weekly Prize Pool, and earn **10% Stars Cashback** on every pack!",
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [[{ text: "🎮 Play MindDuel", web_app: { url: WEBAPP_URL } }]]
          }
        });
      }
    }
    return res.status(200).json({ ok: true });
  }

  return res.status(404).json({ error: "Not found" });
};
