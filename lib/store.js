const fs = require("fs");
const path = require("path");

const STORE_KEY = "mindduel:store:v1";

function getRedisConfig() {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "").trim().replace(/\/+$/, "");
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "").trim();
  if (!url || !token) return null;
  return { url, token };
}

function emptyStore() {
  return {
    prizePoolStars: 0,
    scores: {},
    profiles: {},
    payments: []
  };
}

function normalizeStore(raw) {
  const data = raw && typeof raw === "object" ? raw : emptyStore();
  if (typeof data.prizePoolStars !== "number") data.prizePoolStars = 0;
  if (!data.scores || typeof data.scores !== "object") data.scores = {};
  if (!data.profiles || typeof data.profiles !== "object") data.profiles = {};
  if (!Array.isArray(data.payments)) data.payments = [];
  return data;
}

async function redisGet(cfg) {
  const res = await fetch(`${cfg.url}/get/${encodeURIComponent(STORE_KEY)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` }
  });
  if (!res.ok) throw new Error(`Redis GET failed: ${res.status}`);
  const json = await res.json();
  if (!json.result) return null;
  return typeof json.result === "string" ? JSON.parse(json.result) : json.result;
}

async function redisSet(cfg, data) {
  const res = await fetch(`${cfg.url}/set/${encodeURIComponent(STORE_KEY)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(`Redis SET failed: ${res.status}`);
}

function createStoreManager(localFilePath) {
  return {
    storageMode() {
      return getRedisConfig() ? "upstash_redis" : "local_file";
    },

    async read() {
      const cfg = getRedisConfig();
      if (cfg) {
        try {
          const remote = await redisGet(cfg);
          if (remote) return normalizeStore(remote);
          const fresh = emptyStore();
          await redisSet(cfg, fresh);
          return fresh;
        } catch (err) {
          console.error("Redis read error, falling back to local file:", err.message);
        }
      }

      const dir = path.dirname(localFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      if (!fs.existsSync(localFilePath)) {
        const fresh = emptyStore();
        fs.writeFileSync(localFilePath, JSON.stringify(fresh, null, 2), "utf8");
        return fresh;
      }
      try {
        return normalizeStore(JSON.parse(fs.readFileSync(localFilePath, "utf8")));
      } catch {
        return emptyStore();
      }
    },

    async write(data) {
      const normalized = normalizeStore(data);
      const cfg = getRedisConfig();
      if (cfg) {
        try {
          await redisSet(cfg, normalized);
          return;
        } catch (err) {
          console.error("Redis write error, falling back to local file:", err.message);
        }
      }
      const dir = path.dirname(localFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(localFilePath, JSON.stringify(normalized, null, 2), "utf8");
    }
  };
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getOrCreateProfile(store, userId, name = "Player", username = "") {
  const id = String(userId || "guest_local");
  const today = todayStr();
  const now = new Date().toISOString();
  if (!store.profiles[id]) {
    store.profiles[id] = {
      userId: id,
      name,
      username: username || "",
      bestScore: 0,
      gamesPlayed: 0,
      streak: 0,
      duelWins: 0,
      boosters: 1,
      revives: 0,
      vip: false,
      starsSpent: 0,
      rewardCredits: 0,
      energy: 5,
      energyDate: today,
      referrals: [],
      startedBot: false,
      firstSeenAt: now,
      lastSeenAt: now
    };
  }
  const p = store.profiles[id];
  if (name && name !== "Player") p.name = name;
  if (username) p.username = username;
  if (typeof p.gamesPlayed !== "number") p.gamesPlayed = 0;
  if (!p.firstSeenAt) p.firstSeenAt = now;
  p.lastSeenAt = now;
  if (p.energyDate !== today) {
    p.energy = Math.max(p.energy || 0, 5);
    p.energyDate = today;
  }
  if (!Array.isArray(p.referrals)) p.referrals = [];
  return p;
}

function applyPurchaseRewards(store, userId, sku, starsAmount, meta = {}) {
  const profile = getOrCreateProfile(store, userId, meta.name || "Player", meta.username || "");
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
  store.payments.push({
    userId: String(userId || "guest_local"),
    name: profile.name,
    username: profile.username || "",
    sku: sku || "unknown",
    stars: Number(starsAmount || 0),
    cashback,
    chargeId: meta.chargeId || "",
    paidAt: new Date().toISOString()
  });
  return { profile, cashback, prizePoolStars: store.prizePoolStars };
}

function buildAdminSummary(store, storageMode) {
  const profiles = Object.values(store.profiles || {});
  const realPlayers = profiles.filter((p) => p.userId !== "guest_local");
  const botStarters = realPlayers.filter((p) => p.startedBot);
  const activePlayers = realPlayers.filter((p) => (p.gamesPlayed || 0) > 0 || (p.bestScore || 0) > 0);
  const totalStars = (store.payments || []).reduce((sum, p) => sum + Number(p.stars || 0), 0);

  const sortedPlayers = [...realPlayers].sort((a, b) => {
    const scoreDiff = (b.bestScore || 0) - (a.bestScore || 0);
    if (scoreDiff !== 0) return scoreDiff;
    return String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || ""));
  });

  return {
    storageMode,
    totalUsers: realPlayers.length,
    botStartersCount: botStarters.length,
    activePlayersCount: activePlayers.length,
    totalGamesPlayed: realPlayers.reduce((sum, p) => sum + (p.gamesPlayed || 0), 0),
    totalStarsRevenue: totalStars,
    totalPaymentsCount: (store.payments || []).length,
    prizePoolStars: store.prizePoolStars || 0,
    players: sortedPlayers.slice(0, 50).map((p) => ({
      userId: p.userId,
      name: p.name,
      username: p.username || "",
      bestScore: p.bestScore || 0,
      gamesPlayed: p.gamesPlayed || 0,
      duelWins: p.duelWins || 0,
      starsSpent: p.starsSpent || 0,
      vip: Boolean(p.vip),
      startedBot: Boolean(p.startedBot),
      firstSeenAt: p.firstSeenAt || null,
      lastSeenAt: p.lastSeenAt || null
    })),
    recentPayments: [...(store.payments || [])].slice(-20).reverse()
  };
}

module.exports = {
  createStoreManager,
  getOrCreateProfile,
  applyPurchaseRewards,
  buildAdminSummary
};
