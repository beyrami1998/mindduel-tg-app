const http = require("http");
const fs = require("fs");
const path = require("path");

loadEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 3080);
const BOT_TOKEN = (process.env.BOT_TOKEN || "").trim();
const BOT_USERNAME = (process.env.BOT_USERNAME || "").trim();
const WEBAPP_URL = (process.env.WEBAPP_URL || `http://localhost:${PORT}`).trim();

const {
  createStoreManager,
  getOrCreateProfile,
  applyPurchaseRewards,
  buildAdminSummary
} = require("./lib/store");

const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const storeMgr = createStoreManager(STORE_PATH);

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

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

async function tgApi(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || "/", `http://localhost:${PORT}`);
  const urlPath = parsedUrl.pathname;

  if (req.method === "GET" && urlPath === "/api/config") {
    const store = await storeMgr.read();
    return sendJson(res, 200, {
      botUsername: BOT_USERNAME,
      starsEnabled: Boolean(BOT_TOKEN),
      prizePoolStars: store.prizePoolStars,
      storageMode: storeMgr.storageMode()
    });
  }

  if (req.method === "GET" && urlPath === "/api/admin/stats") {
    const adminSecret = (process.env.ADMIN_SECRET || "").trim();
    const provided = (req.headers["x-admin-secret"] || parsedUrl.searchParams.get("secret") || "").toString().trim();
    if (!adminSecret || provided !== adminSecret) {
      return sendJson(res, 403, { error: adminSecret ? "Invalid admin secret" : "ADMIN_SECRET env var is not configured" });
    }
    const store = await storeMgr.read();
    return sendJson(res, 200, buildAdminSummary(store, storeMgr.storageMode()));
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
    return sendJson(res, 200, { profile, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/consume-energy") {
    try {
      const body = await readBody(req);
      const userId = String(body.userId || "guest_local");
      const store = await storeMgr.read();
      const profile = getOrCreateProfile(store, userId);
      if ((profile.energy || 0) <= 0) {
        return sendJson(res, 403, { error: "Out of energy", energy: 0 });
      }
      profile.energy -= 1;
      await storeMgr.write(store);
      return sendJson(res, 200, { ok: true, energy: profile.energy });
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON" });
    }
  }

  if (req.method === "GET" && urlPath === "/api/leaderboard") {
    const store = await storeMgr.read();
    const items = Object.values(store.scores)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    return sendJson(res, 200, { items, prizePoolStars: store.prizePoolStars });
  }

  if (req.method === "POST" && urlPath === "/api/score") {
    try {
      const body = await readBody(req);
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
        // Winner bonus: +10% of base duel stake (1 Star credit) for winning a friend duel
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
      return sendJson(res, 200, { ok: true, profile, duelBonus, prizePoolStars: store.prizePoolStars });
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON" });
    }
  }

  if (req.method === "POST" && urlPath === "/api/redeem") {
    try {
      const body = await readBody(req);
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
        return sendJson(res, 400, { error: "Not enough reward credits" });
      }
      await storeMgr.write(store);
      return sendJson(res, 200, { ok: true, profile });
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON" });
    }
  }

  if (req.method === "POST" && urlPath === "/api/create-invoice") {
    try {
      const body = await readBody(req);
      const item = CATALOG[body.sku];
      if (!item) return sendJson(res, 400, { error: "Unknown SKU" });

      if (!BOT_TOKEN) {
        const store = await storeMgr.read();
        const result = applyPurchaseRewards(store, body.userId || "guest_local", body.sku, item.stars);
        await storeMgr.write(store);
        return sendJson(res, 200, {
          demo: true,
          stars: item.stars,
          cashback: result.cashback,
          profile: result.profile,
          prizePoolStars: result.prizePoolStars
        });
      }

      const isFa = body.lang === "fa";
      const tgRes = await tgApi("createInvoiceLink", {
        title: isFa ? item.title_fa : item.title_en,
        description: isFa ? item.desc_fa : item.desc_en,
        payload: JSON.stringify({ sku: body.sku, userId: body.userId || "guest_local", ts: Date.now() }),
        provider_token: "",
        currency: "XTR",
        prices: [{ label: isFa ? item.title_fa : item.title_en, amount: item.stars }]
      });

      if (!tgRes.ok) {
        return sendJson(res, 502, { error: tgRes.description || "Telegram API error" });
      }
      return sendJson(res, 200, { invoiceUrl: tgRes.result });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // Static files
  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const fullPath = path.join(PUBLIC_DIR, path.normalize(safePath));
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not found");
    }
    const ext = path.extname(fullPath);
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

// Telegram Bot Long-Polling (handles /start + Stars checkout)
let updateOffset = 0;
async function pollTelegram() {
  if (!BOT_TOKEN) return;
  try {
    const data = await tgApi("getUpdates", {
      offset: updateOffset,
      timeout: 25,
      allowed_updates: ["message", "pre_checkout_query"]
    });
    if (data.ok && Array.isArray(data.result)) {
      for (const upd of data.result) {
        updateOffset = upd.update_id + 1;

        if (upd.pre_checkout_query) {
          await tgApi("answerPreCheckoutQuery", {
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
            const from = upd.message.from || {};
            const fullName = [from.first_name, from.last_name].filter(Boolean).join(" ").trim() || "Player";
            const store = await storeMgr.read();
            const result = applyPurchaseRewards(
              store,
              parsedPayload.userId || String(from.id || chatId),
              parsedPayload.sku || "",
              p.total_amount,
              {
                name: fullName,
                username: from.username || "",
                chargeId: p.telegram_payment_charge_id || ""
              }
            );
            await storeMgr.write(store);
            await tgApi("sendMessage", {
              chat_id: chatId,
              text: `⭐ Payment received! Your item is active + you earned ${result.cashback} ⭐ Cashback (10%) in your Reward Wallet!`
            });
          } else if (upd.message.text && upd.message.text.startsWith("/start")) {
            await tgApi("sendMessage", {
              chat_id: chatId,
              text: "⚡ Welcome to **MindDuel**!\nBeat friends in 30s, climb the Weekly Prize Pool, and earn **10% Stars Cashback** on every pack!",
              parse_mode: "Markdown",
              reply_markup: {
                inline_keyboard: [[{ text: "🎮 Play MindDuel", web_app: { url: WEBAPP_URL } }]]
              }
            });
          }
        }
      }
    }
  } catch (err) {
    console.error("Polling error:", err.message);
  } finally {
    setTimeout(pollTelegram, 500);
  }
}

server.listen(PORT, () => {
  console.log(`MindDuel server running on http://localhost:${PORT}`);
  if (BOT_TOKEN) {
    console.log("Telegram Bot polling enabled (Stars XTR ready).");
    pollTelegram();
  } else {
    console.log("Running in Demo mode (set BOT_TOKEN in .env to enable real Telegram Stars).");
  }
});
