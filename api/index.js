const {
  createStoreManager,
  getOrCreateProfile,
  applyPurchaseRewards,
  buildAdminSummary
} = require("../lib/store");

const storeMgr = createStoreManager("/tmp/mindduel_store.json");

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

async function tgApi(token, method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
}

async function fetchLiveStarStats(token) {
  if (!token) return null;
  try {
    const res = await tgApi(token, "getStarTransactions", { offset: 0, limit: 100 });
    if (!res.ok || !res.result) return null;
    const txs = res.result.transactions || [];
    const totalStars = txs.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    return { count: txs.length, totalStars };
  } catch {
    return null;
  }
}

function formatTgUser(from) {
  if (!from) return { userId: "", name: "Player", username: "" };
  const fullName = [from.first_name, from.last_name].filter(Boolean).join(" ").trim() || "Player";
  return {
    userId: String(from.id),
    name: fullName.slice(0, 32),
    username: from.username || ""
  };
}

function formatStatsMessage(summary, liveStars) {
  const lines = [
    "📊 *MindDuel Admin Stats*",
    `• Storage: \`${summary.storageMode}\``,
    `• Total Users: *${summary.totalUsers}* (Bot /start: ${summary.botStartersCount}, Played: ${summary.activePlayersCount})`,
    `• Total Games Played: *${summary.totalGamesPlayed}*`,
    `• DB Stars Revenue: *${summary.totalStarsRevenue} ⭐* (${summary.totalPaymentsCount} payments)`
  ];
  if (liveStars) {
    lines.push(`• Telegram Live Stars: *${liveStars.totalStars} ⭐* (${liveStars.count} tx)`);
  }
  lines.push(`• Prize Pool: *${summary.prizePoolStars} ⭐*`);

  if (summary.players.length === 0) {
    lines.push("\n_No players recorded yet._");
  } else {
    lines.push("\n🏆 *Top / Recent Players:*");
    for (const p of summary.players.slice(0, 15)) {
      const handle = p.username ? ` (@${p.username})` : "";
      const vip = p.vip ? " 👑" : "";
      lines.push(`- ${p.name}${handle}${vip}: best *${p.bestScore}*, games ${p.gamesPlayed}, spent ${p.starsSpent}⭐`);
    }
  }
  return lines.join("\n");
}

module.exports = async (req, res) => {
  const BOT_TOKEN = (process.env.BOT_TOKEN || "").trim();
  const BOT_USERNAME = (process.env.BOT_USERNAME || "").trim();
  const WEBAPP_URL = (process.env.WEBAPP_URL || `https://${req.headers.host}`).trim();
  const ADMIN_SECRET = (process.env.ADMIN_SECRET || "").trim();
  const ADMIN_USER_IDS = (process.env.ADMIN_USER_ID || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const parsedUrl = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const urlPath = parsedUrl.pathname;

  if (req.method === "GET" && urlPath === "/api/config") {
    const store = await storeMgr.read();
    return res.status(200).json({
      botUsername: BOT_USERNAME,
      starsEnabled: Boolean(BOT_TOKEN),
      prizePoolStars: store.prizePoolStars,
      storageMode: storeMgr.storageMode()
    });
  }

  if (req.method === "GET" && urlPath === "/api/admin/stats") {
    const provided = (req.headers["x-admin-secret"] || parsedUrl.searchParams.get("secret") || "").toString().trim();
    if (!ADMIN_SECRET || provided !== ADMIN_SECRET) {
      return res.status(403).json({
        error: ADMIN_SECRET ? "Invalid admin secret" : "ADMIN_SECRET env var is not configured"
      });
    }
    const store = await storeMgr.read();
    const summary = buildAdminSummary(store, storeMgr.storageMode());
    const liveStars = await fetchLiveStarStats(BOT_TOKEN);
    return res.status(200).json({ ...summary, liveTelegramStars: liveStars });
  }

  if (req.method === "GET" && urlPath === "/api/profile") {
    const userId = parsedUrl.searchParams.get("userId") || "guest_local";
    const name = parsedUrl.searchParams.get("name") || "Player";
    const username = parsedUrl.searchParams.get("username") || "";
    const refBy = parsedUrl.searchParams.get("refBy") || "";
    const store = await storeMgr.read();
    const profile = getOrCreateProfile(store, userId, name, username);
    if (refBy && refBy !== userId) {
      const refProfile = getOrCreateProfile(store, refBy);
      if (!refProfile.referrals.includes(userId)) {
        refProfile.referrals.push(userId);
        refProfile.energy = (refProfile.energy || 0) + 3;
      }
    }
    await storeMgr.write(store);
    return res.status(200).json({ profile, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/consume-energy") {
    const body = req.body || {};
    const userId = String(body.userId || "guest_local");
    const store = await storeMgr.read();
    const profile = getOrCreateProfile(store, userId);
    if ((profile.energy || 0) <= 0) {
      return res.status(403).json({ error: "Out of energy", energy: 0 });
    }
    profile.energy -= 1;
    await storeMgr.write(store);
    return res.status(200).json({ ok: true, energy: profile.energy });
  }

  if (req.method === "GET" && urlPath === "/api/leaderboard") {
    const store = await storeMgr.read();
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
    const username = String(body.username || "").slice(0, 32);
    const mode = String(body.mode || "math");
    const duelWon = Boolean(body.duelWon);
    const useBooster = Boolean(body.useBooster);
    const useRevive = Boolean(body.useRevive);

    const store = await storeMgr.read();
    const profile = getOrCreateProfile(store, userId, name, username);
    profile.name = name;
    profile.gamesPlayed = (profile.gamesPlayed || 0) + 1;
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
    await storeMgr.write(store);
    return res.status(200).json({ ok: true, profile, duelBonus, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/redeem") {
    const body = req.body || {};
    const userId = String(body.userId || "guest_local");
    const reward = String(body.reward || "");
    const store = await storeMgr.read();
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
    await storeMgr.write(store);
    return res.status(200).json({ ok: true, profile });
  }

  if (req.method === "POST" && urlPath === "/api/create-invoice") {
    const body = req.body || {};
    const item = CATALOG[body.sku];
    if (!item) return res.status(400).json({ error: "Unknown SKU" });

    if (!BOT_TOKEN) {
      const store = await storeMgr.read();
      const result = applyPurchaseRewards(store, body.userId || "guest_local", body.sku, item.stars);
      await storeMgr.write(store);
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
      const tgUser = formatTgUser(upd.message.from);
      const text = upd.message.text || "";

      if (upd.message.successful_payment) {
        const p = upd.message.successful_payment;
        let parsedPayload = {};
        try {
          parsedPayload = JSON.parse(p.invoice_payload || "{}");
        } catch {
          // ignore
        }
        const store = await storeMgr.read();
        const result = applyPurchaseRewards(
          store,
          parsedPayload.userId || tgUser.userId || String(chatId),
          parsedPayload.sku || "",
          p.total_amount,
          {
            name: tgUser.name,
            username: tgUser.username,
            chargeId: p.telegram_payment_charge_id || ""
          }
        );
        await storeMgr.write(store);
        await tgApi(BOT_TOKEN, "sendMessage", {
          chat_id: chatId,
          text: `⭐ Payment received! Your item is active + you earned ${result.cashback} ⭐ Cashback (10%) in your Reward Wallet!`
        });
      } else if (text.startsWith("/stats")) {
        if (ADMIN_USER_IDS.length === 0) {
          await tgApi(BOT_TOKEN, "sendMessage", {
            chat_id: chatId,
            text: `Your Telegram User ID is: ${tgUser.userId}\nAdd ADMIN_USER_ID=${tgUser.userId} in Vercel Environment Variables to enable /stats.`
          });
        } else if (ADMIN_USER_IDS.includes(tgUser.userId)) {
          const store = await storeMgr.read();
          const summary = buildAdminSummary(store, storeMgr.storageMode());
          const liveStars = await fetchLiveStarStats(BOT_TOKEN);
          await tgApi(BOT_TOKEN, "sendMessage", {
            chat_id: chatId,
            text: formatStatsMessage(summary, liveStars),
            parse_mode: "Markdown"
          });
        }
      } else if (text.startsWith("/start")) {
        const store = await storeMgr.read();
        const profile = getOrCreateProfile(store, tgUser.userId || String(chatId), tgUser.name, tgUser.username);
        profile.startedBot = true;
        await storeMgr.write(store);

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
