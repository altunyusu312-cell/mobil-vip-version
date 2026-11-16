var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// mobile-api-site/app/api/admin/[...path]/route.ts
var route_exports = {};
__export(route_exports, {
  DELETE: () => DELETE,
  GET: () => GET,
  PATCH: () => PATCH,
  POST: () => POST,
  PUT: () => PUT,
  dynamic: () => dynamic
});

// mobile-api-site/lib/migration-format.ts
var targetOrigin = "https://gokturk-app.vercel.app";

// mobile-api-site/lib/hosting-migration.ts
async function hostingBridge(request, env2) {
  if (env2.VERCEL_RUNTIME === "true" || !env2.DB) return null;
  const row = await env2.DB.prepare("SELECT value FROM settings WHERE id='hosting-migration'").first();
  if (!row) return null;
  const state = JSON.parse(row.value);
  if (state.mode === "forward") {
    const incoming = new URL(request.url), target = new URL(incoming.pathname + incoming.search, targetOrigin);
    const headers = new Headers();
    for (const key of ["accept", "content-type", "authorization", "x-admin-actor", "x-file-name"]) {
      const value = request.headers.get(key);
      if (value) headers.set(key, value);
    }
    const response = await fetch(target.href, { method: request.method, headers, body: ["GET", "HEAD"].includes(request.method) ? void 0 : await request.arrayBuffer(), redirect: "manual", signal: AbortSignal.timeout(5e4) });
    if (response.status >= 300 && response.status < 400) return Response.json({ error: "Servis y\xF6nlendirmesi reddedildi." }, { status: 502 });
    return new Response(response.body, { status: response.status, headers: new Headers(response.headers) });
  }
  if (state.mode === "freeze" && state.until > Date.now()) return Response.json({ error: "Hizmet ta\u015F\u0131mas\u0131 s\xFCr\xFCyor. Birka\xE7 dakika sonra tekrar deneyin." }, { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "60", "Access-Control-Allow-Origin": "*" } });
  return null;
}

// mobile-api-site/lib/control-defaults.ts
var defaults = { appName: "G\xF6kt\xFCrk Dergisi", welcomeTitle: "Bug\xFCne bak\u0131\u015F", tagline: "G\xD6KT\xDCRK\u2019TEN HAYATA", accentColor: "#b3261e", reportEnabled: true, speechEnabled: true, storiesEnabled: true, supportEmail: "info@gokturkdergisi.com", websiteUrl: "https://www.gokturkdergisi.com" };
var kinds = ["news", "magazine", "author", "column", "venue", "event", "category", "story", "notification", "emergency", "digest", "notice", "poll"];
var statuses = ["draft", "review", "scheduled", "published", "archived", "deleted"];
var reportStatuses = ["new", "reviewing", "resolved", "rejected"];
function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// mobile-api-site/lib/pro.ts
async function digest(value) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))), (n) => n.toString(16).padStart(2, "0")).join("");
}
async function bytes(request, max) {
  const reader = request.body?.getReader();
  if (!reader) throw Error("Dosya yok.");
  const chunks = [];
  let total = 0;
  for (; ; ) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > max) {
      await reader.cancel();
      throw Error("Dosya \xE7ok b\xFCy\xFCk.");
    }
    chunks.push(value);
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const part of chunks) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}
var districts = ["", "G\xF6kt\xFCrk", "Kemerburgaz", "Ey\xFCpsultan"];
var pushTopics = ["breaking", "events", "magazine", "pharmacy"];
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const time = (/* @__PURE__ */ new Date(value + "+03:00")).getTime();
  return Number.isFinite(time) && new Date(time + 108e5).toISOString().slice(0, 16) === value;
}

// vercel-mobile/lib/database.mjs
import { createClient } from "@libsql/client/web";
function d1Adapter(client) {
  return { prepare(sql) {
    let args = [];
    const statement = {
      bind(...values) {
        args = values;
        return statement;
      },
      async all() {
        const result = await client.execute({ sql, args });
        return { results: result.rows.map((r) => ({ ...r })), meta: { changes: result.rowsAffected } };
      },
      async first(column) {
        const result = await statement.all();
        const row = result.results[0] || null;
        return column && row ? row[column] : row;
      },
      async run() {
        const result = await client.execute({ sql, args });
        return { results: result.rows.map((r) => ({ ...r })), meta: { changes: result.rowsAffected, last_row_id: Number(result.lastInsertRowid || 0) } };
      }
    };
    return statement;
  } };
}
var singleton;
function database() {
  if (!singleton) {
    if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) throw Error("Database configuration missing");
    singleton = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN, intMode: "number" });
  }
  return singleton;
}

// vercel-mobile/lib/storage.mjs
import { get, put, del } from "@vercel/blob";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
async function readPrivate(key) {
  return get(key, { access: "private", useCache: false, headers: { "Accept-Encoding": "identity" } });
}
async function writePrivate(key, body2, contentType = "application/octet-stream") {
  return put(key, body2, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType, cacheControlMaxAge: 60 });
}
var bucket = {
  async put(key, body2, options = {}) {
    return writePrivate("files/" + key, body2, options.httpMetadata?.contentType);
  },
  async get(key) {
    const file = await readPrivate("files/" + key);
    return file?.statusCode === 200 ? { body: file.stream, httpMetadata: { contentType: file.blob.contentType } } : null;
  },
  async delete(keys) {
    for (const key of Array.isArray(keys) ? keys : [keys]) await del("files/" + key);
  }
};
function configKey() {
  const key = Buffer.from(process.env.CONFIG_ENCRYPTION_KEY || "", "hex");
  if (key.length !== 32) throw Error("Configuration encryption missing");
  return key;
}
async function readConfig() {
  const file = await readPrivate("system/config.enc");
  if (!file || file.statusCode !== 200) throw Error("Configuration not migrated");
  const data = Buffer.from(await new Response(file.stream).arrayBuffer());
  const decipher = createDecipheriv("aes-256-gcm", configKey(), data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8"));
}

// vercel-mobile/lib/environment.mjs
var env = {};
var pending;
async function initialize() {
  if (!pending) pending = (async () => {
    const config = await readConfig();
    if (config.MIGRATION_READY !== true) throw Error("Migration not verified");
    Object.assign(env, config, { DB: d1Adapter(database()), BUCKET: bucket, GATEWAY_MODE: "true", VERCEL_RUNTIME: "true" });
  })().catch((error) => {
    pending = void 0;
    throw error;
  });
  return pending;
}

// mobile-api-site/lib/baseline-content.json
var baseline_content_default = [
  {
    id: "app:venue:v1",
    kind: "venue",
    external_id: "app:v1",
    title: "Yal\u0131n Brasserie & Lounge",
    body: "Arcadium Life II, \u0130stanbul Cad. No:26, G\xF6kt\xFCrk",
    category: "Restoran & Kafe",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&q=80",
    url: "",
    status: "published",
    placement: "venue",
    metadata: {
      address: "Arcadium Life II, \u0130stanbul Cad. No:26, G\xF6kt\xFCrk",
      phone: "02123224455",
      rating: "4.9"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:venue:v2",
    kind: "venue",
    external_id: "app:v2",
    title: "Minoa Books & Coffee G\xF6kt\xFCrk",
    body: "Cumhuriyet Cad. No:8, G\xF6kt\xFCrk",
    category: "Gurme Kafe",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=300&q=80",
    url: "",
    status: "published",
    placement: "venue",
    metadata: {
      address: "Cumhuriyet Cad. No:8, G\xF6kt\xFCrk",
      phone: "02123221234",
      rating: "4.8"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:venue:v3",
    kind: "venue",
    external_id: "app:v3",
    title: "Kemer Country Orman Evi",
    body: "Atl\u0131spor Cad. Kemer Country Club, Kemerburgaz",
    category: "Do\u011Fa & Izgara",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=300&q=80",
    url: "",
    status: "published",
    placement: "venue",
    metadata: {
      address: "Atl\u0131spor Cad. Kemer Country Club, Kemerburgaz",
      phone: "02122397010",
      rating: "4.9"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:venue:v4",
    kind: "venue",
    external_id: "app:v4",
    title: "Arcadium Estetik & Di\u015F Poliklini\u011Fi",
    body: "Arcadium \xC7ar\u015F\u0131s\u0131 Kat:2, G\xF6kt\xFCrk",
    category: "A\u011F\u0131z & Di\u015F Sa\u011Fl\u0131\u011F\u0131",
    image: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=300&q=80",
    url: "",
    status: "published",
    placement: "venue",
    metadata: {
      address: "Arcadium \xC7ar\u015F\u0131s\u0131 Kat:2, G\xF6kt\xFCrk",
      phone: "02123228899",
      rating: "5.0"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:venue:v5",
    kind: "venue",
    external_id: "app:v5",
    title: "G\xF6kt\xFCrk Hayvan Hastanesi & Poliklinik",
    body: "\u0130stanbul Cad. \xC7aml\u0131k Mevkii, G\xF6kt\xFCrk",
    category: "7/24 Acil & Bak\u0131m",
    image: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=300&q=80",
    url: "",
    status: "published",
    placement: "venue",
    metadata: {
      address: "\u0130stanbul Cad. \xC7aml\u0131k Mevkii, G\xF6kt\xFCrk",
      phone: "02123227700",
      rating: "4.9"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:venue:v6",
    kind: "venue",
    external_id: "app:v6",
    title: "Kemerburgaz Botanik Bah\xE7e & Peyzaj",
    body: "Mithatpa\u015Fa Cad. No:45, Kemerburgaz",
    category: "Botanik & Peyzaj",
    image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=300&q=80",
    url: "",
    status: "published",
    placement: "venue",
    metadata: {
      address: "Mithatpa\u015Fa Cad. No:45, Kemerburgaz",
      phone: "02123601515",
      rating: "4.8"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:story:s1",
    kind: "story",
    external_id: "app:s1",
    title: "\xDCmit \xD6ner: 20 Y\u0131ll\u0131k Bas\u0131n Ser\xFCvenimiz ve Yay\u0131nc\u0131l\u0131k Vizyonumuz",
    body: "G\xF6kt\xFCrk Dergisi olarak \xE7eyrek asra yakla\u015Fan se\xE7kin yay\u0131nc\u0131l\u0131k, cemiyet ve medya yolculu\u011Fumuzda yan\u0131m\u0131zda olan t\xFCm okurlar\u0131m\u0131za te\u015Fekk\xFCr ederiz.",
    category: "\xD6ZEL DOSYA",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1080&q=85",
    url: "",
    status: "published",
    placement: "story",
    metadata: {
      label: "20. Y\u0131l \xD6zel",
      news_id: 2,
      action: "news",
      cta_text: "R\xF6portaj\u0131 Oku"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:story:s2",
    kind: "story",
    external_id: "app:s2",
    title: "34. Say\u0131 \xC7\u0131kt\u0131: \u0130\u015F D\xFCnyas\u0131 ve Ya\u015Fam\u0131n En Se\xE7kin Dosyalar\u0131",
    body: "\xD6zel r\xF6portajlar, i\u015F d\xFCnyas\u0131 liderleri ve sonbahar stil rehberi \u015Fimdi dijital e-dergide yay\u0131nda.",
    category: "YEN\u0130 SAYI",
    image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=1080&q=85",
    url: "",
    status: "published",
    placement: "story",
    metadata: {
      label: "E-Dergi 34",
      news_id: 7,
      action: "magazine",
      cta_text: "E-Dergide Oku"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:story:s3",
    kind: "story",
    external_id: "app:s3",
    title: "A\xE7\u0131k Hava K\xFClt\xFCr, Sanat & Ya\u015Fam Festivalleri Ba\u015Flad\u0131",
    body: "Akustik konserler, gurme sokak lezzetleri ve \xE7a\u011Fda\u015F sanat bulu\u015Fmalar\u0131yla hafta sonu dopdolu ge\xE7ecek.",
    category: "CEM\u0130YET & YA\u015EAM",
    image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1080&q=85",
    url: "",
    status: "published",
    placement: "story",
    metadata: {
      label: "Festival",
      news_id: 4,
      action: "news",
      cta_text: "Etkinli\u011Fi \u0130ncele"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:story:s4",
    kind: "story",
    external_id: "app:s4",
    title: "\u015Eehrin Yeni Bulu\u015Fma Noktalar\u0131 ve Lezzet Duraklar\u0131",
    body: "\u0130talyan trattorialar\u0131ndan artisan kahvecilere bu ay mutlaka denemeniz gereken se\xE7kin adresler.",
    category: "GASTRONOM\u0130",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1080&q=85",
    url: "",
    status: "published",
    placement: "story",
    metadata: {
      label: "Gurme Rota",
      news_id: 5,
      action: "venue",
      cta_text: "Mekan Rehberine Git"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:story:s5",
    kind: "story",
    external_id: "app:s5",
    title: "Sonbaharda Do\u011Fa Ka\xE7amaklar\u0131 ve Y\xFCr\xFCy\xFC\u015F Rotalar\u0131",
    body: "Metropol\xFCn g\xFCr\xFClt\xFCs\xFCnden uzakta, ye\u015Fillikler i\xE7inde temiz hava ve dinginlik dolu rotalar.",
    category: "LIFESTYLE",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1080&q=85",
    url: "",
    status: "published",
    placement: "story",
    metadata: {
      label: "Do\u011Fa & Ya\u015Fam",
      news_id: 8,
      action: "news",
      cta_text: "Rotay\u0131 G\xF6r"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:story:s6",
    kind: "story",
    external_id: "app:s6",
    title: "Ekim Ay\u0131 Se\xE7kin Sergi & Sahne Sanatlar\u0131 Takvimi",
    body: "Tiyatro temsilleri, klasik m\xFCzik resitalleri ve \xE7a\u011Fda\u015F heykel sergileri ajandas\u0131 yay\u0131nda.",
    category: "AJANDA",
    image: "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=1080&q=85",
    url: "",
    status: "published",
    placement: "story",
    metadata: {
      label: "K\xFClt\xFCr Sanat",
      news_id: 9,
      action: "news",
      cta_text: "Ajanday\u0131 \u0130ncele"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:notification:notif-1",
    kind: "notification",
    external_id: "app:notif-1",
    title: "Hasdal - G\xF6kt\xFCrk Yolu Trafik Yo\u011Funlu\u011Fu ve \u015Eerit Bak\u0131m\u0131",
    body: "Hasdal kav\u015Fa\u011F\u0131 ba\u011Flant\u0131 viyad\xFC\u011F\xFCnde y\xFCr\xFCt\xFClen asfalt yenileme \xE7al\u0131\u015Fmas\u0131 sebebiyle trafik ak\u0131\u015F\u0131 kontroll\xFC sa\u011Flanmaktad\u0131r. Kemerburgaz alternatif g\xFCzergah\u0131n\u0131 kullanabilirsiniz.",
    category: "Son Dakika",
    image: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&q=80",
    url: "",
    status: "published",
    placement: "notification",
    metadata: {
      type: "breaking",
      action: "toast"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:notification:notif-2",
    kind: "notification",
    external_id: "app:notif-2",
    title: "Bu Gece G\xF6kt\xFCrk'te N\xF6bet\xE7i: Yeni G\xF6kt\xFCrk Eczanesi",
    body: "\u0130stanbul Caddesi No:32 adresindeki eczane sabaha kadar kesintisiz n\xF6bet\xE7i hizmet vermektedir. Acil re\xE7eteleriniz i\xE7in a\xE7\u0131k.",
    category: "N\xF6bet\xE7i Eczane",
    image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400&q=80",
    url: "",
    status: "published",
    placement: "notification",
    metadata: {
      type: "pharmacy",
      action: "pharmacy"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:notification:notif-3",
    kind: "notification",
    external_id: "app:notif-3",
    title: "Kemerburgaz Kent Orman\u0131 Bahar Etkinlikleri Takvimi A\xE7\u0131kland\u0131",
    body: "Bu hafta sonu \xE7ocuk a\xE7\u0131k hava at\xF6lyeleri, do\u011Fa y\xFCr\xFCy\xFC\u015F\xFC rotalar\u0131 ve g\xF6let \xE7evresi spor aktiviteleri ba\u015Fl\u0131yor.",
    category: "G\xF6kt\xFCrk Ya\u015Fam",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&q=80",
    url: "",
    status: "published",
    placement: "notification",
    metadata: {
      type: "local",
      action: "feed"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:notification:notif-4",
    kind: "notification",
    external_id: "app:notif-4",
    title: "G\xF6kt\xFCrk Dergisi & Gazetesi Yeni Say\u0131s\u0131 Dijitalde Yay\u0131nda!",
    body: "B\xF6lgenin \xF6nde gelen isimleriyle \xF6zel r\xF6portajlar, gurme mekan rehberi ve k\xFClt\xFCr-sanat sayfalar\u0131 okurlarla bulu\u015Ftu.",
    category: "E-Dergi",
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
    url: "",
    status: "published",
    placement: "notification",
    metadata: {
      type: "magazine",
      action: "magazine"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:emergency:0",
    kind: "emergency",
    external_id: "app:0",
    title: "G\xF6kt\xFCrk Jandarma Karakolu",
    body: "Asayi\u015F & G\xFCvenlik Hatt\u0131",
    category: "",
    image: "",
    url: "",
    status: "published",
    placement: "emergency",
    metadata: {
      phone: "02123221100"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:emergency:1",
    kind: "emergency",
    external_id: "app:1",
    title: "Ey\xFCpsultan Zab\u0131ta M\xFCd\xFCrl\xFC\u011F\xFC",
    body: "Zab\u0131ta & \xC7evre \u015Eikayet",
    category: "",
    image: "",
    url: "",
    status: "published",
    placement: "emergency",
    metadata: {
      phone: "02124401500"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:emergency:2",
    kind: "emergency",
    external_id: "app:2",
    title: "G\xF6kt\xFCrk Aile Sa\u011Fl\u0131\u011F\u0131 Merkezi",
    body: "Birinci Basamak Sa\u011Fl\u0131k",
    category: "",
    image: "",
    url: "",
    status: "published",
    placement: "emergency",
    metadata: {
      phone: "02123224050"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:emergency:3",
    kind: "emergency",
    external_id: "app:3",
    title: "\u0130SK\u0130 Ar\u0131za & Su Kesintisi",
    body: "Su ve Kanalizasyon Hatt\u0131",
    category: "",
    image: "",
    url: "",
    status: "published",
    placement: "emergency",
    metadata: {
      phone: "185"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:emergency:4",
    kind: "emergency",
    external_id: "app:4",
    title: "BEDA\u015E Elektrik Ar\u0131za",
    body: "Elektrik Kesintisi \u0130hbar",
    category: "",
    image: "",
    url: "",
    status: "published",
    placement: "emergency",
    metadata: {
      phone: "186"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  },
  {
    id: "app:emergency:5",
    kind: "emergency",
    external_id: "app:5",
    title: "\u0130GDA\u015E Do\u011Falgaz Acil",
    body: "24 Saat Acil M\xFCdahale",
    category: "",
    image: "",
    url: "",
    status: "published",
    placement: "emergency",
    metadata: {
      phone: "187"
    },
    created_at: "2026-10-21T00:00:00.000Z",
    updated_at: "2026-10-21T00:00:00.000Z",
    _source: true
  }
];

// mobile-api-site/lib/catalog.ts
var plain = (value) => String(value || "").replace(/<\/(?:p|div|h[1-6])>/gi, "\n\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'").trim();
function decodeRow(row) {
  const metadata = typeof row.metadata === "string" ? JSON.parse(row.metadata || "{}") : row.metadata || {};
  return { ...row, placement: row.placement === "feed" && row.category === "Man\u015Fet" && !Object.keys(metadata).length ? "headline" : row.placement || "feed", metadata };
}
var baseRows = (kind) => baseline_content_default.filter((r) => !kind || r.kind === kind).map(decodeRow);
async function readSource(endpoint) {
  if (!env.NOVA_API_KEY) throw new Error("Haber API anahtar\u0131 ba\u011Fl\u0131 de\u011Fil.");
  const response = await fetch(`https://www.gokturkdergisi.com/api/v2/${env.NOVA_API_KEY}/${endpoint}`, { signal: AbortSignal.timeout(12e3) });
  if (!response.ok) throw new Error("Haber API ba\u011Flant\u0131s\u0131 yan\u0131t vermedi.");
  return await response.json();
}
function sourceRow(raw, kind) {
  const cats = Array.isArray(raw.categories) ? raw.categories : Object.values(raw.categories || {});
  const first = cats[0];
  return { id: `source:${kind}:${raw.id}`, kind, external_id: String(raw.id), title: plain(raw.name || raw.title), body: plain(raw.content || raw.description || raw.bio), category: typeof first === "string" ? first : first?.name || "", image: typeof raw.image === "string" ? raw.image : raw.image?.original || raw.image?.cropped?.large || raw.image?.cropped?.square || "", url: raw.url || "", status: "published", placement: kind === "news" ? "feed" : kind, created_at: raw.created_at || (/* @__PURE__ */ new Date()).toISOString(), updated_at: raw.updated_at || raw.created_at || (/* @__PURE__ */ new Date()).toISOString(), metadata: { category_id: first?.id || Object.keys(raw.categories || {})[0] || "", author_id: raw.author?.id || "", source: true }, _source: true };
}
async function catalog(kind, page = 1, q = "", author = "") {
  const limit = 25;
  let endpoint = "";
  if (kind === "news") endpoint = q ? `posts/search?q=${encodeURIComponent(q)}&page=${page}&per_page=${limit}` : `posts/latest/page/${page}/limit/${limit}`;
  if (kind === "magazine") endpoint = `posts/category/17/page/${page}/limit/${limit}`;
  if (kind === "author") endpoint = `authors/page/${page}/per-page/${limit}`;
  if (kind === "category") endpoint = `categories/page/${page}/per-page/${limit}`;
  if (kind === "headlines") endpoint = "posts/headlines/limit/30";
  if (kind === "column" && /^\d+$/.test(author)) endpoint = `authors/${author}/articles?page=${page}`;
  if (!endpoint) return { rows: baseRows(kind), meta: { has_more: false }, source: false };
  const result = await readSource(endpoint);
  const raw = Array.isArray(result.data) ? result.data : [];
  const meta = result.meta || {};
  const total = Number(meta.total || meta.total_count) || null;
  const hasMore = typeof meta.has_more === "boolean" ? meta.has_more : meta.last_page ? page < Number(meta.last_page) : total !== null ? page * limit < total : raw.length >= limit;
  return { rows: raw.map((r) => {
    const row = sourceRow(r, kind === "headlines" ? "news" : kind);
    if (kind === "column") row.metadata.author_id = author;
    if (kind === "headlines") row.placement = "headline";
    return row;
  }), meta: { has_more: kind === "headlines" ? false : hasMore, total, page }, source: true };
}
async function sourceDetail(kind, id) {
  if (!/^\d+$/.test(id)) return null;
  const endpoint = kind === "author" ? `authors/${id}` : kind === "column" ? `articles/${id}` : ["news", "magazine"].includes(kind) ? `posts/${id}` : "";
  if (!endpoint) return null;
  return sourceRow((await readSource(endpoint)).data, kind);
}
function combined(rows, overrides, kind) {
  const local = overrides.filter((r) => !kind || r.kind === kind).map(decodeRow);
  const keys = new Set(local.filter((r) => r.external_id).map((r) => `${r.kind}:${r.external_id}`));
  return [...local, ...rows.filter((r) => !keys.has(`${r.kind}:${r.external_id}`))];
}

// mobile-api-site/lib/community.ts
var json = (value, status = 200) => Response.json(value, { status, headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
var fold = (value) => String(value || "").toLocaleLowerCase("tr");
function validateCommunity(kind, m, previous, hasVotes = false) {
  if (kind === "digest") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(m.edition_date) || !validDate(m.edition_date + "T12:00")) return "\xD6zet i\xE7in ge\xE7erli bir yay\u0131n g\xFCn\xFC se\xE7in.";
    if (m.news_ids && !/^\d{1,16}(\s*,\s*\d{1,16}){0,9}$/.test(m.news_ids)) return "En fazla 10 haber numaras\u0131n\u0131 virg\xFClle ay\u0131r\u0131n.";
  }
  if (kind === "notice") {
    if (!m.source_name || !/^https:\/\//.test(m.source_url) || !validDate(m.verified_at) || !validDate(m.end_date)) return "Duyuruda kaynak ad\u0131, HTTPS kaynak adresi, do\u011Frulama ve biti\u015F zaman\u0131 gerekli.";
    if (m.end_date <= m.verified_at) return "Duyuru biti\u015Fi do\u011Frulama zaman\u0131ndan sonra olmal\u0131.";
  }
  if (kind === "poll") {
    let options;
    try {
      options = JSON.parse(m.options);
    } catch {
      return "Anket se\xE7enekleri ge\xE7ersiz.";
    }
    if (!Array.isArray(options) || options.length < 2 || options.length > 6 || options.some((o) => typeof o !== "string" || o.trim().length < 1 || o.length > 120) || new Set(options.map((o) => fold(o.trim()))).size !== options.length) return "Birbirinden farkl\u0131 2\u20136 se\xE7enek yaz\u0131n (en fazla 120 karakter).";
    if (!validDate(m.end_date)) return "Anket kapan\u0131\u015F tarihi gerekli.";
    if (hasVotes && previous?.options !== m.options) return "Oy kullan\u0131lan ankette se\xE7enekler de\u011Fi\u015Ftirilemez. Yeni anket olu\u015Fturun.";
  }
  return "";
}
async function limited(db, env2, request, prefix, max) {
  const hour = Math.floor(Date.now() / 36e5), id = await digest(prefix + ":" + env2.ADMIN_SERVICE_KEY + ":" + hour + ":" + (request.headers.get("cf-connecting-ip") || "unknown"));
  const result = await db.prepare("INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count").bind(id, Date.now() + 72e5).first();
  await db.prepare("DELETE FROM limits WHERE expires<?").bind(Date.now()).run();
  return result.count <= max;
}
async function input(request) {
  return JSON.parse(new TextDecoder().decode(await bytes(request, 12e3)));
}
async function communityMobile(request, path, env2) {
  const db = env2.DB;
  if (path[0] === "discover" && request.method === "GET") {
    const p = new URL(request.url).searchParams, kind = p.get("kind") || "news", q = clean(p.get("q"), 100), page = Math.max(1, Math.min(100, Number(p.get("page")) || 1));
    if (!["news", "magazine", "author", "venue"].includes(kind) || q.length < 2) return json({ error: "En az iki karakter ve ge\xE7erli i\xE7erik t\xFCr\xFC gerekli." }, 400);
    if (!await limited(db, env2, request, "discover", 240)) return json({ error: "Biraz sonra yeniden deneyin." }, 429);
    const from = clean(p.get("from"), 10), to = clean(p.get("to"), 10), district = clean(p.get("district"), 40);
    if (from && !validDate(from + "T00:00") || to && !validDate(to + "T00:00") || from && to && from > to || !["", "G\xF6kt\xFCrk", "Kemerburgaz", "Ey\xFCpsultan"].includes(district)) return json({ error: "Tarih veya b\xF6lge filtresi ge\xE7ersiz." }, 400);
    const stored = await db.prepare("SELECT * FROM records WHERE kind=?").bind(kind).all();
    let upstream = { rows: [], meta: { has_more: false } }, partial = false;
    try {
      upstream = await catalog(kind, page, q);
    } catch {
      partial = true;
    }
    const overrides = combined(baseRows(kind), stored.results, kind), hidden = new Set(overrides.filter((r) => r.status !== "published").map((r) => r.external_id).filter(Boolean));
    const source = (upstream.rows || []).filter((r) => !hidden.has(r.external_id));
    const rows = combined(source, overrides, kind).filter((r) => {
      if (r.status !== "published" || !fold(r.title + " " + r.body).includes(fold(q))) return false;
      const day = String(r.created_at || "").slice(0, 10), region = r.metadata?.district || "";
      if (["news", "magazine"].includes(kind) && (from && day < from || to && day > to)) return false;
      if (district && (region ? region !== district : !fold(r.title + " " + r.body).includes(fold(district)))) return false;
      return true;
    }).map((r) => ({ ...r, body: String(r.body || "").slice(0, 1e3), _source: void 0 }));
    return json({ rows, page, has_more: !!upstream.meta?.has_more, partial });
  }
  if (path[0] === "polls") {
    const id = clean(path[1], 100);
    if (!/^[a-f0-9-]{36}$/.test(id)) return json({ error: "Anket bulunamad\u0131." }, 404);
    const row = await db.prepare("SELECT * FROM records WHERE id=? AND kind='poll' AND status='published'").bind(id).first();
    if (!row) return json({ error: "Anket bulunamad\u0131." }, 404);
    const m = JSON.parse(row.metadata), options = JSON.parse(m.options || "[]"), closed = (/* @__PURE__ */ new Date(m.end_date + "+03:00")).getTime() <= Date.now();
    if (request.method === "POST") {
      try {
        const value = await input(request);
        if (closed) return json({ error: "Bu anket sona erdi." }, 409);
        if (!Number.isInteger(value.option) || value.option < 0 || value.option >= options.length || !/^[a-f0-9-]{36}$/.test(value.ballot_key || "")) return json({ error: "Ge\xE7erli bir se\xE7enek se\xE7in." }, 400);
        if (!await limited(db, env2, request, "poll", 30)) return json({ error: "\xC7ok s\u0131k oy iste\u011Fi. Daha sonra deneyin." }, 429);
        const key = "ballot:" + id + ":" + await digest(env2.ADMIN_SERVICE_KEY + ":" + id + ":" + value.ballot_key);
        const claim = await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING").bind(key, String(value.option), (/* @__PURE__ */ new Date()).toISOString()).run();
        if (!claim.meta.changes) return json({ error: "Bu cihazdan bu ankete oy kullan\u0131lm\u0131\u015F." }, 409);
      } catch {
        return json({ error: "Oy kaydedilemedi." }, 400);
      }
    } else if (request.method !== "GET") return json({ error: "Ge\xE7ersiz i\u015Flem." }, 405);
    const result = await db.prepare("SELECT value,COUNT(*) AS count FROM settings WHERE id LIKE ? GROUP BY value").bind("ballot:" + id + ":%").all();
    const counts = options.map((_, i) => Number(result.results.find((r) => r.value === String(i))?.count || 0));
    return json({ id, options, counts, total: counts.reduce((a, b) => a + b, 0), closed });
  }
  if (path[0] === "metrics" && request.method === "POST") {
    try {
      const value = await input(request), event = clean(value.event, 20), article = String(value.article || "");
      if (value.consent !== true || value.consent_version !== "3.0" || !["view", "save", "share"].includes(event) || !/^\d{1,16}$/.test(article) || !/^[a-f0-9-]{36}$/.test(value.client_key || "")) return json({ error: "\xD6l\xE7\xFCm izni veya olay ge\xE7ersiz." }, 400);
      if (!await limited(db, env2, request, "metrics", 300)) return json({ error: "\u0130stek s\u0131n\u0131r\u0131." }, 429);
      const day = new Date(Date.now() + 108e5).toISOString().slice(0, 10), dedupe = await digest("metric:" + env2.ADMIN_SERVICE_KEY + ":" + day + ":" + event + ":" + article + ":" + value.client_key);
      const claim = await db.prepare("INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count").bind(dedupe, Date.now() + 1728e5).first();
      if (claim.count === 1) {
        const key = "metric:" + day + ":" + event + ":" + article;
        await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,'1',?) ON CONFLICT(id) DO UPDATE SET value=CAST(CAST(value AS INTEGER)+1 AS TEXT),updated_at=excluded.updated_at").bind(key, (/* @__PURE__ */ new Date()).toISOString()).run();
      }
      const before = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
      await db.prepare("DELETE FROM settings WHERE id LIKE 'metric:%' AND substr(id,8,10)<?").bind(before).run();
      return json({ ok: true });
    } catch {
      return json({ error: "\xD6l\xE7\xFCm al\u0131namad\u0131." }, 400);
    }
  }
  return null;
}
async function communityStats(db) {
  const before = new Date(Date.now() - 29 * 864e5 + 108e5).toISOString().slice(0, 10);
  const rows = await db.prepare("SELECT id,value FROM settings WHERE id LIKE 'metric:%' AND substr(id,8,10)>=? ORDER BY id").bind(before).all();
  const totals = { view: 0, save: 0, share: 0 }, articles = /* @__PURE__ */ new Map(), days = /* @__PURE__ */ new Map();
  for (const row of rows.results) {
    const [, day, event, id] = row.id.split(":");
    if (!(event in totals)) continue;
    const count = Number(row.value) || 0;
    totals[event] += count;
    const a = articles.get(id) || { id, view: 0, save: 0, share: 0 };
    a[event] += count;
    articles.set(id, a);
    const d = days.get(day) || { day, view: 0, save: 0, share: 0 };
    d[event] += count;
    days.set(day, d);
  }
  const records = await db.prepare("SELECT id,external_id,title,kind FROM records WHERE kind IN ('news','magazine') AND status='published'").all();
  for (const a of articles.values()) {
    const record = records.results.find((r) => String(r.external_id) === a.id || String(8e12 + parseInt(r.id.slice(0, 8), 16)) === a.id);
    a.title = record?.title || "Haber #" + a.id;
  }
  const polls = await db.prepare("SELECT id,title,metadata,status FROM records WHERE kind='poll' AND status!='deleted'").all();
  const ballots = await db.prepare("SELECT substr(id,8,36) AS poll_id,value,COUNT(*) AS count FROM settings WHERE id LIKE 'ballot:%' GROUP BY substr(id,8,36),value").all();
  return { since: before, totals, articles: [...articles.values()].sort((a, b) => b.view - a.view).slice(0, 50), days: [...days.values()], polls: polls.results.map((r) => {
    const m = JSON.parse(r.metadata || "{}");
    return { id: r.id, title: r.title, status: r.status, options: JSON.parse(m.options || "[]").map((label, i) => ({ label, count: Number(ballots.results.find((b) => b.poll_id === r.id && b.value === String(i))?.count || 0) })) };
  }) };
}

// mobile-api-site/lib/editorial.ts
var json2 = (value, status = 200) => Response.json(value, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
var editorialFields = { summary: 500, slug: 180, seo_title: 180, seo_description: 320, tags: 1e3, image_alt: 300, image_credit: 200, body_html: 9e4, scheduled_at: 40, video_url: 1500, gallery_urls: 3e4, distribution: 30 };
function editorialMetadata(input2, metadata) {
  for (const [key, max] of Object.entries(editorialFields)) {
    if (typeof input2?.[key] === "string" && input2[key].length > max) return `${key} alan\u0131 izin verilen uzunlu\u011Fu a\u015F\u0131yor.`;
    metadata[key] = clean(input2?.[key], max);
  }
  if (metadata.scheduled_at && (!Number.isFinite(Date.parse(metadata.scheduled_at)) || !/(Z|[+-]\d{2}:\d{2})$/.test(metadata.scheduled_at))) return "Yay\u0131n zaman\u0131 saat dilimiyle birlikte ge\xE7erli bir tarih olmal\u0131.";
  if (metadata.distribution && !["mobile", "both"].includes(metadata.distribution)) return "Ge\xE7ersiz yay\u0131n kanal\u0131.";
  for (const key of ["video_url"]) if (metadata[key]) try {
    if (new URL(metadata[key]).protocol !== "https:") return "Video adresi HTTPS olmal\u0131.";
  } catch {
    return "Ge\xE7erli bir video adresi girin.";
  }
  if (metadata.gallery_urls) {
    const urls = metadata.gallery_urls.split("\n").filter(Boolean);
    if (urls.length > 60) return "Bir galeride en fazla 60 g\xF6rsel olabilir.";
    for (const url of urls) try {
      if (new URL(url.trim()).protocol !== "https:") return "Galeri adresleri HTTPS olmal\u0131.";
    } catch {
      return "Galeri adresi ge\xE7ersiz.";
    }
  }
  metadata.body_html = sanitizeRichText(metadata.body_html);
  return "";
}
var escape = (text) => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function sanitizeRichText(input2) {
  const allowed = /* @__PURE__ */ new Set(["p", "br", "strong", "b", "em", "i", "u", "h2", "h3", "blockquote", "ul", "ol", "li", "a"]);
  return String(input2 || "").replace(/<(script|style|iframe|object|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "").replace(/<[^>]*>/g, (token) => {
    const match = token.match(/^<\s*(\/?)\s*([a-z0-9]+)\b[\s\S]*>$/i);
    if (!match || !allowed.has(match[2].toLowerCase())) return "";
    const tag = match[2].toLowerCase();
    if (match[1]) return tag === "br" ? "" : `</${tag}>`;
    if (tag === "a") {
      const href = token.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find((v) => v !== void 0) || "";
      try {
        const u = new URL(href);
        if (["https:", "mailto:", "tel:"].includes(u.protocol)) return `<a href="${escape(u.href)}" rel="noopener noreferrer">`;
      } catch {
      }
      return "<a>";
    }
    return `<${tag}>`;
  });
}
function effectiveRecord(row, now = Date.now()) {
  const r = { ...row, metadata: typeof row.metadata === "string" ? JSON.parse(row.metadata || "{}") : { ...row.metadata } };
  if (r.status === "scheduled") {
    const due = r.metadata.scheduled_at && Date.parse(r.metadata.scheduled_at) <= now;
    if (!due && r.metadata.previous_public) return effectiveRecord(r.metadata.previous_public, now);
    r.status = due ? "published" : "draft";
  }
  delete r.metadata.previous_public;
  if (r.status === "review") r.status = "draft";
  return r;
}
async function saveRevision(db, row, actor) {
  if (!row) return;
  const id = "revision:" + row.id + ":" + Date.now() + ":" + crypto.randomUUID();
  await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)").bind(id, JSON.stringify({ record: row, actor, saved_at: (/* @__PURE__ */ new Date()).toISOString() }), (/* @__PURE__ */ new Date()).toISOString()).run();
  const rows = await db.prepare("SELECT id FROM settings WHERE id LIKE ? ORDER BY updated_at DESC LIMIT 100").bind("revision:" + row.id + ":%").all();
  for (const old of rows.results.slice(20)) await db.prepare("DELETE FROM settings WHERE id=?").bind(old.id).run();
}
async function editorialAdmin(request, path, env2, actor) {
  if (path[0] !== "editorial") return null;
  const db = env2.DB;
  if (!db) return json2({ error: "Veritaban\u0131 ba\u011Fl\u0131 de\u011Fil." }, 503);
  if (path[1] === "accounts") {
    if (request.method === "GET") {
      const row = await db.prepare("SELECT value FROM settings WHERE id='studio-accounts'").first();
      return json2({ users: row ? JSON.parse(row.value) : [] });
    }
    const input2 = await request.json();
    const valid = (u) => u && /^[a-z]{3,20}$/.test(u.username) && typeof u.name === "string" && u.name.length < 60 && ["admin", "editor"].includes(u.role) && /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(u.hash) && Number.isInteger(u.version) && u.version > 0 && typeof u.mustChange === "boolean";
    if (request.method === "POST") {
      if (!Array.isArray(input2.users) || input2.users.length !== 5 || !input2.users.every(valid) || new Set(input2.users.map((u) => u.username)).size !== 5) return json2({ error: "Ge\xE7ersiz hesaplar." }, 400);
      await db.prepare("INSERT OR IGNORE INTO settings (id,value,updated_at) VALUES ('studio-accounts',?,?)").bind(JSON.stringify(input2.users), (/* @__PURE__ */ new Date()).toISOString()).run();
      return json2({ ok: true });
    }
    if (request.method === "PATCH") {
      const stored = await db.prepare("SELECT value FROM settings WHERE id='studio-accounts'").first();
      if (!stored) return json2({ error: "Hesap bulunamad\u0131." }, 404);
      const users = JSON.parse(stored.value), index = users.findIndex((u) => u.username === input2.username && u.version === input2.version);
      if (index < 0) return json2({ error: "Hesap de\u011Fi\u015Fti. Yeniden giri\u015F yap\u0131n." }, 409);
      const next = { ...users[index], hash: input2.hash, version: users[index].version + 1, mustChange: false };
      if (!valid(next)) return json2({ error: "Ge\xE7ersiz hesap." }, 400);
      users[index] = next;
      const result = await db.prepare("UPDATE settings SET value=?,updated_at=? WHERE id='studio-accounts' AND value=?").bind(JSON.stringify(users), (/* @__PURE__ */ new Date()).toISOString(), stored.value).run();
      return result.meta.changes ? json2({ ok: true, version: next.version }) : json2({ error: "Hesap de\u011Fi\u015Fti. Yeniden deneyin." }, 409);
    }
    return json2({ error: "\u0130\u015Flem desteklenmiyor." }, 405);
  }
  if (path[1] === "login-limit" && request.method === "POST") {
    const input2 = await request.json();
    if (!/^[a-f0-9]{64}$/.test(input2.key) || ![12, 60].includes(input2.max)) return json2({ error: "Ge\xE7ersiz istek." }, 400);
    const id = "studio-login:" + input2.key + ":" + Math.floor(Date.now() / 9e5);
    const row = await db.prepare("INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count").bind(id, Date.now() + 18e5).first();
    await db.prepare("DELETE FROM limits WHERE expires<?").bind(Date.now()).run();
    return json2({ allowed: row.count <= input2.max });
  }
  if (path[1] === "status" && request.method === "GET") return json2({ media: !!env2.BUCKET, revisions: true, scheduling: true, siteRead: !!env2.NOVA_API_KEY, siteWrite: false, siteMessage: "Mevcut TE Bili\u015Fim ba\u011Flant\u0131s\u0131 haber okuma i\xE7in kullan\u0131l\u0131yor. Haber yazma u\xE7lar\u0131 ve yetkisi do\u011Frulanmadan siteye yay\u0131n a\xE7\u0131lmaz.", authBridge: !!env2.ADMIN_VERCEL_ORIGIN });
  if (path[1] === "revisions" && path[2] && request.method === "GET") {
    const result = await db.prepare("SELECT id,value FROM settings WHERE id LIKE ? ORDER BY updated_at DESC LIMIT 20").bind("revision:" + path[2] + ":%").all();
    return json2({ rows: result.results.map((r) => ({ id: r.id, ...JSON.parse(r.value) })) });
  }
  if (path[1] === "media" && request.method === "GET") {
    const result = await db.prepare("SELECT value FROM settings WHERE id LIKE 'editorial-media:%' ORDER BY updated_at DESC LIMIT 200").all();
    return json2({ rows: result.results.map((r) => JSON.parse(r.value)) });
  }
  if (path[1] === "media" && request.method === "POST") {
    if (!env2.BUCKET) return json2({ error: "Medya deposu ba\u011Fl\u0131 de\u011Fil." }, 503);
    const max = 35e5, length = Number(request.headers.get("content-length"));
    if (length > max) return json2({ error: "G\xF6rsel en fazla 3,5 MB olabilir." }, 413);
    const reader = request.body?.getReader();
    if (!reader) return json2({ error: "Dosya se\xE7in." }, 400);
    const chunks = [];
    let size = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > max) {
        await reader.cancel();
        return json2({ error: "G\xF6rsel en fazla 3,5 MB olabilir." }, 413);
      }
      chunks.push(part.value);
    }
    const bytes2 = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes2.set(chunk, offset);
      offset += chunk.length;
    }
    const png = bytes2.length > 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => bytes2[i] === n), jpeg = bytes2[0] === 255 && bytes2[1] === 216 && bytes2[2] === 255, webp = new TextDecoder().decode(bytes2.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes2.slice(8, 12)) === "WEBP";
    if (!png && !jpeg && !webp) return json2({ error: "JPEG, PNG veya WebP g\xF6rsel se\xE7in." }, 400);
    const id = crypto.randomUUID(), extension = png ? "png" : jpeg ? "jpg" : "webp", type = "image/" + (png ? "png" : jpeg ? "jpeg" : "webp"), key = "editorial/" + id + "." + extension;
    const name = clean(request.headers.get("x-file-name") ? decodeURIComponent(request.headers.get("x-file-name")) : "", 180) || "G\xF6rsel";
    await env2.BUCKET.put(key, bytes2, { httpMetadata: { contentType: type } });
    const row = { id, name, key, type, size, created_at: (/* @__PURE__ */ new Date()).toISOString(), url: new URL("/api/mobile/editorial-media/" + id + "." + extension, request.url).href };
    await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)").bind("editorial-media:" + id, JSON.stringify(row), row.created_at).run();
    return json2(row, 201);
  }
  if (path[1] === "tickets" && request.method === "POST") {
    const input2 = await request.json();
    if (!env2.ADMIN_VERCEL_ORIGIN) return json2({ error: "Vercel giri\u015F adresi yap\u0131land\u0131r\u0131lmad\u0131." }, 503);
    if (input2.action === "issue") {
      if (!/^[A-Za-z0-9_-]{43}$/.test(input2.challenge || "") || !clean(input2.email, 200).includes("@")) return json2({ error: "Ge\xE7ersiz giri\u015F iste\u011Fi." }, 400);
      const code = crypto.randomUUID() + crypto.randomUUID(), ticket = { email: clean(input2.email, 200), name: clean(input2.name, 150), challenge: input2.challenge, expires: Date.now() + 12e4 };
      await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)").bind("auth-ticket:" + code, JSON.stringify(ticket), (/* @__PURE__ */ new Date()).toISOString()).run();
      await db.prepare("DELETE FROM settings WHERE id LIKE 'auth-ticket:%' AND updated_at<?").bind(new Date(Date.now() - 3e5).toISOString()).run();
      return json2({ code });
    }
    if (input2.action === "consume") {
      if (!/^[a-f0-9-]{72}$/.test(input2.code || "") || !/^[-_A-Za-z0-9]{43,128}$/.test(input2.verifier || "")) return json2({ error: "Ge\xE7ersiz giri\u015F kodu." }, 400);
      const key = "auth-ticket:" + input2.code, stored = await db.prepare("SELECT value FROM settings WHERE id=?").bind(key).first();
      if (!stored) return json2({ error: "Giri\u015F kodu kullan\u0131lm\u0131\u015F veya s\xFCresi dolmu\u015F." }, 401);
      const ticket = JSON.parse(stored.value);
      const bytes2 = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input2.verifier)));
      const challenge = btoa(String.fromCharCode(...bytes2)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
      if (ticket.expires < Date.now() || challenge !== ticket.challenge) return json2({ error: "Giri\u015F do\u011Frulanamad\u0131." }, 401);
      const removed = await db.prepare("DELETE FROM settings WHERE id=? AND value=?").bind(key, stored.value).run();
      if (!removed.meta.changes) return json2({ error: "Giri\u015F kodu kullan\u0131lm\u0131\u015F." }, 401);
      return json2({ email: ticket.email, name: ticket.name });
    }
    return json2({ error: "Ge\xE7ersiz giri\u015F i\u015Flemi." }, 400);
  }
  return json2({ error: "Editoryal i\u015Flem bulunamad\u0131." }, 404);
}

// mobile-api-site/lib/push.ts
var encode = (value) => btoa(typeof value === "string" ? value : Array.from(value, (c) => String.fromCharCode(c)).join("")).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
var cached = null;
async function accessToken(account) {
  if (cached && cached.email === account.client_email && cached.expires > Date.now() + 6e4) return cached.token;
  const now = Math.floor(Date.now() / 1e3);
  const header = encode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = encode(JSON.stringify({ iss: account.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const pem = account.private_key.replace(/-----[^-]+-----/g, "").replace(/\s/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const assertion = header + "." + payload + "." + encode(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(header + "." + payload))));
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }), signal: AbortSignal.timeout(15e3) });
  const data = await res.json();
  if (!res.ok || !data.access_token) throw Error("Firebase authorization failed");
  cached = { token: data.access_token, email: account.client_email, expires: Date.now() + Number(data.expires_in || 3600) * 1e3 };
  return cached.token;
}
async function sendPush(secret, row) {
  const account = JSON.parse(secret);
  if (!account.project_id || !account.client_email || !account.private_key) throw Error("Firebase is not configured");
  const metadata = typeof row.metadata === "string" ? JSON.parse(row.metadata) : row.metadata || {};
  const action = ["news", "magazine", "feed", "pharmacy", "events"].includes(metadata.action) ? metadata.action : "feed";
  const category = ["breaking", "events", "magazine", "pharmacy"].includes(metadata.push_topic) ? metadata.push_topic : action === "magazine" ? "magazine" : action === "pharmacy" ? "pharmacy" : action === "events" ? "events" : "breaking";
  const token = await accessToken(account);
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(account.project_id)}/messages:send`, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ message: { condition: `'gokturk_public' in topics || 'gokturk_${category}' in topics`, notification: { title: String(row.title).slice(0, 120), body: String(row.body || "").slice(0, 500) }, data: { action, news_id: String(metadata.news_id || ""), record_id: String(row.id) }, android: { priority: "HIGH", ttl: "86400s", notification: { channel_id: "gokturk_news", icon: "ic_stat_news" } }, apns: { headers: { "apns-push-type": "alert", "apns-priority": "10" }, payload: { aps: { sound: "default" } } } } }), signal: AbortSignal.timeout(15e3) });
  const result = await res.json();
  if (!res.ok || !result.name) throw Error("Firebase send failed");
  return result.name;
}

// vercel:auth
async function getChatGPTUser() {
  return null;
}

// mobile-api-site/app/api/admin/[...path]/route.ts
var dynamic = "force-dynamic";
var json3 = (value, status = 200) => Response.json(value, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
async function body(request) {
  const text = await request.text();
  if (text.length > 2e5) throw new Error("\u0130stek \xE7ok b\xFCy\xFCk.");
  return JSON.parse(text);
}
async function authenticate(request) {
  if (env.GATEWAY_MODE === "true") {
    const actual = request.headers.get("authorization") || "";
    if (!(env.ADMIN_SERVICE_KEY && actual === `Bearer ${env.ADMIN_SERVICE_KEY}` || env.STUDIO_SERVICE_KEY && actual === `Bearer ${env.STUDIO_SERVICE_KEY}`)) return null;
    return clean(request.headers.get("x-admin-actor"), 200) || "Y\xF6netici";
  }
  const user = await getChatGPTUser();
  return user?.email || null;
}
async function handle(request, context) {
  try {
    const bridge = await hostingBridge(request, env);
    if (bridge) return bridge;
    const actor = await authenticate(request);
    if (!actor) return json3({ error: "Oturum a\xE7man\u0131z gerekiyor." }, 401);
    const { path } = await context.params;
    if (env.GATEWAY_MODE !== "true") {
      if (request.method !== "GET" && request.headers.get("origin") !== new URL(request.url).origin) return json3({ error: "Ge\xE7ersiz istek kayna\u011F\u0131." }, 403);
      if (!env.GATEWAY_URL || !env.ADMIN_SERVICE_KEY) return json3({ error: "Mobil API ba\u011Flant\u0131s\u0131 hen\xFCz yap\u0131land\u0131r\u0131lmad\u0131." }, 503);
      const target = new URL(`/api/admin/${path.map(encodeURIComponent).join("/")}`, env.GATEWAY_URL);
      target.search = new URL(request.url).search;
      const result = await fetch(target, { method: request.method, headers: { "Authorization": `Bearer ${env.ADMIN_SERVICE_KEY}`, "X-Admin-Actor": actor, "Content-Type": request.headers.get("content-type") || "application/json", "X-File-Name": request.headers.get("x-file-name") || "" }, body: request.method === "GET" ? void 0 : path[0] === "magazine-files" ? await bytes(request, 20971520) : path[0] === "editorial" && path[1] === "media" ? await bytes(request, 35e5) : await request.text() });
      return new Response(result.body, { status: result.status, headers: { "Content-Type": result.headers.get("content-type") || "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
    }
    const db = env.DB;
    if (!db) return json3({ error: "Veritaban\u0131 ba\u011Flanmad\u0131." }, 503);
    const editorial = await editorialAdmin(request, path, env, actor);
    if (editorial) return editorial;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const log = async (action, target) => db.prepare("INSERT INTO audit (id,actor,action,target,created_at) VALUES (?,?,?,?,?)").bind(crypto.randomUUID(), actor, action, target, now).run();
    if (path[0] === "statistics" && request.method === "GET") return json3(await communityStats(db));
    if (path[0] === "magazine-files" && request.method === "POST") {
      if (!env.BUCKET) return json3({ error: "Dosya deposu ba\u011Fl\u0131 de\u011Fil." }, 503);
      const data = await bytes(request, 20971520);
      if (new TextDecoder().decode(data.slice(0, 5)) !== "%PDF-") return json3({ error: "Ge\xE7erli bir PDF se\xE7in (en fazla 20 MB)." }, 400);
      const id = crypto.randomUUID();
      await env.BUCKET.put("magazines/" + id + ".pdf", data, { httpMetadata: { contentType: "application/pdf" } });
      await log("Dergi PDF dosyas\u0131 y\xFCklendi", id);
      return json3({ id, url: new URL("/api/mobile/magazines/" + id, request.url).href }, 201);
    }
    if (path[0] === "state" && request.method === "GET") {
      const [records, reports, audit, setting] = await Promise.all([
        db.prepare("SELECT * FROM records ORDER BY updated_at DESC").all(),
        db.prepare("SELECT * FROM reports ORDER BY created_at DESC LIMIT 500").all(),
        db.prepare("SELECT * FROM audit ORDER BY created_at DESC LIMIT 100").all(),
        db.prepare("SELECT value FROM settings WHERE id='app'").first()
      ]);
      const replies = await db.prepare("SELECT id,value FROM settings WHERE id LIKE 'report-public:%'").all();
      const publicReplies = new Map(replies.results.map((r) => [r.id.slice(14), JSON.parse(r.value).reply || ""]));
      return json3({ records: combined(baseRows(), records.results), reports: reports.results.map((r) => ({ ...r, public_reply: publicReplies.get(r.id) || "" })), audit: audit.results, settings: { ...defaults, ...setting ? JSON.parse(setting.value) : {} }, actor, upstreamAvailable: !!env.NOVA_API_KEY });
    }
    if (path[0] === "push" && request.method === "GET") {
      const sent = await db.prepare("SELECT id,value,updated_at FROM settings WHERE id LIKE 'push:%' ORDER BY updated_at DESC LIMIT 500").all();
      return json3({ configured: !!env.FCM_SERVICE_ACCOUNT, deliveries: sent.results.map((r) => ({ id: r.id.slice(5), status: JSON.parse(r.value).status, updated_at: r.updated_at })) });
    }
    if (path[0] === "push" && request.method === "POST") {
      if (!env.FCM_SERVICE_ACCOUNT) return json3({ error: "Firebase ba\u011Flant\u0131s\u0131 hen\xFCz yap\u0131land\u0131r\u0131lmad\u0131." }, 503);
      const input2 = await body(request);
      const row = await db.prepare("SELECT * FROM records WHERE id=? AND kind='notification' AND status='published'").bind(clean(input2.id, 100)).first();
      if (!row) return json3({ error: "\xD6nce bildirimi kaydedip yay\u0131nlay\u0131n." }, 400);
      if (row.updated_at !== input2.updated_at) return json3({ error: "Bildirim de\u011Fi\u015Fti. Listeyi yenileyin." }, 409);
      const key = "push:" + row.id;
      const claim = await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING").bind(key, JSON.stringify({ status: "sending" }), now).run();
      if (!claim.meta.changes) return json3({ error: "Bu bildirim i\xE7in g\xF6nderim zaten ba\u015Flat\u0131ld\u0131. \xC7ift g\xF6nderimi \xF6nlemek i\xE7in yeniden g\xF6nderilmedi." }, 409);
      try {
        const messageId = await sendPush(env.FCM_SERVICE_ACCOUNT, row);
        await db.prepare("UPDATE settings SET value=?,updated_at=? WHERE id=?").bind(JSON.stringify({ status: "accepted", messageId }), now, key).run();
        await log("Telefon bildirimi Firebase taraf\u0131ndan kabul edildi", row.title);
        return json3({ ok: true, messageId });
      } catch {
        await db.prepare("UPDATE settings SET value=?,updated_at=? WHERE id=?").bind(JSON.stringify({ status: "unconfirmed" }), now, key).run();
        return json3({ error: "G\xF6nderim do\u011Frulanamad\u0131. \xC7ift bildirim riskinden dolay\u0131 otomatik tekrar yap\u0131lmad\u0131. Firebase ba\u011Flant\u0131s\u0131n\u0131 kontrol edin." }, 502);
      }
    }
    if (path[0] === "catalog" && request.method === "GET") {
      const query = new URL(request.url).searchParams;
      const kind = query.get("kind") || "news";
      if (!kinds.includes(kind) && kind !== "headlines") return json3({ error: "Ge\xE7ersiz i\xE7erik t\xFCr\xFC." }, 400);
      if (path[1] === "detail") return json3({ row: await sourceDetail(kind, query.get("id") || "") });
      try {
        return json3(await catalog(kind, Math.max(1, Math.min(1e4, Number(query.get("page")) || 1)), clean(query.get("q"), 160), clean(query.get("author"), 40)));
      } catch {
        return json3({ error: "Haber API\u2019sinden bu sayfa al\u0131namad\u0131. Yerel kay\u0131tlar\u0131n\u0131z korunuyor; yeniden deneyin." }, 502);
      }
    }
    if (path[0] === "services" && request.method === "GET") {
      const names = ["weather", "currencies", "pharmacies"];
      const endpoints = ["services/weather/city/istanbul/district/eyupsultan", "services/currency/type/formatted", "services/pharmacy/city/istanbul/district/eyupsultan"];
      const result = await Promise.allSettled(endpoints.map(readSource));
      return json3(Object.fromEntries(result.map((r, i) => [names[i], r.status === "fulfilled" ? { data: r.value.data, status: "connected" } : { data: null, status: "unavailable" }])));
    }
    if (path[0] === "records" && path[1] && request.method === "DELETE") {
      const input2 = await body(request);
      const result = await db.prepare("UPDATE records SET status='deleted',updated_at=? WHERE id=? AND updated_at=?").bind(now, path[1], clean(input2.updated_at, 40)).run();
      if (!result.meta.changes) return json3({ error: "Kay\u0131t de\u011Fi\u015Fmi\u015F olabilir. Listeyi yenileyin." }, 409);
      await log("\u0130\xE7erik \xE7\xF6p kutusuna ta\u015F\u0131nd\u0131", path[1]);
      return json3({ ok: true });
    }
    if (path[0] === "upstream" && request.method === "GET") {
      if (!env.NOVA_API_KEY) return json3({ error: "Haber kayna\u011F\u0131 anahtar\u0131 hen\xFCz ba\u011Flanmad\u0131." }, 503);
      if (path[1] && !/^\d+$/.test(path[1])) return json3({ error: "Ge\xE7ersiz haber." }, 400);
      const endpoint = path[1] ? `posts/${path[1]}` : "posts/latest/page/1/limit/30";
      const response = await fetch(`https://www.gokturkdergisi.com/api/v2/${env.NOVA_API_KEY}/${endpoint}`, { signal: AbortSignal.timeout(15e3) });
      if (!response.ok) return json3({ error: "Haber kayna\u011F\u0131na ula\u015F\u0131lamad\u0131." }, 502);
      const value = await response.json();
      return json3(path[1] ? { post: value.data } : { posts: value.data || [] });
    }
    if (path[0] === "records" && (request.method === "POST" || request.method === "PATCH")) {
      const input2 = await body(request);
      let id = path[1] || crypto.randomUUID();
      const kind = clean(input2.kind, 20), title = clean(input2.title, 180), status = clean(input2.status, 20);
      if (typeof input2.body === "string" && input2.body.length > 6e4) return json3({ error: "\u0130\xE7erik metni en fazla 60.000 karakter olabilir." }, 400);
      if (!kinds.includes(kind) || !statuses.includes(status) || title.length < 3) return json3({ error: "T\xFCr, ba\u015Fl\u0131k veya yay\u0131n durumu ge\xE7ersiz." }, 400);
      for (const key of ["image", "url"]) if (input2[key] && new URL(input2[key]).protocol !== "https:") return json3({ error: "G\xF6rsel ve ba\u011Flant\u0131larda HTTPS kullan\u0131n." }, 400);
      const values = [kind, title, clean(input2.body, 6e4), clean(input2.category, 120), clean(input2.image, 1500), clean(input2.url, 1500), clean(input2.external_id, 40) || null, status];
      const placement = kind === "news" ? input2.placement || (input2.category === "Man\u015Fet" ? "headline" : "feed") : kind;
      if (!["feed", "headline", "breaking", ...kinds].includes(placement)) return json3({ error: "Ge\xE7ersiz yay\u0131n yeri." }, 400);
      const metadata = {};
      for (const key of ["category_id", "author_id", "address", "phone", "rating", "date", "end_date", "label", "news_id", "action", "cta_text", "type", "district", "push_topic", "pdf_url", "pdf_id", "page_urls", "edition_date", "news_ids", "source_name", "source_url", "verified_at", "options"]) metadata[key] = clean(String(input2.metadata?.[key] ?? ""), key === "options" ? 2e3 : key === "source_url" ? 1500 : key === "page_urls" ? 3e4 : key === "pdf_url" ? 1500 : key === "address" ? 400 : 160);
      const editorialError = editorialMetadata(input2.metadata, metadata);
      if (editorialError) return json3({ error: editorialError }, 400);
      if (status === "scheduled" && (!metadata.scheduled_at || Date.parse(metadata.scheduled_at) <= Date.now())) return json3({ error: "Planlanan yay\u0131n i\xE7in gelecekte bir tarih se\xE7in." }, 400);
      if (["published", "scheduled"].includes(status) && metadata.distribution === "both") return json3({ error: "TE Bili\u015Fim yazma ba\u011Flant\u0131s\u0131 do\u011Frulanmadan iki kanala yay\u0131n yap\u0131lamaz." }, 409);
      if (!districts.includes(metadata.district) || metadata.push_topic && !pushTopics.includes(metadata.push_topic)) return json3({ error: "B\xF6lge veya bildirim kategorisi ge\xE7ersiz." }, 400);
      if (metadata.pdf_url && new URL(metadata.pdf_url).protocol !== "https:") return json3({ error: "PDF ba\u011Flant\u0131s\u0131 HTTPS olmal\u0131." }, 400);
      if (metadata.page_urls && metadata.page_urls.split(/\n/).filter(Boolean).some((url) => new URL(url.trim()).protocol !== "https:")) return json3({ error: "Sayfa g\xF6rselleri HTTPS olmal\u0131." }, 400);
      if (kind === "event" && metadata.date && !validDate(metadata.date)) return json3({ error: "Etkinlik tarihi ge\xE7ersiz." }, 400);
      if (kind === "event" && metadata.end_date && (!metadata.date || !validDate(metadata.end_date) || metadata.end_date <= metadata.date)) return json3({ error: "Biti\u015F ba\u015Flang\u0131\xE7tan sonra olmal\u0131." }, 400);
      if (String(input2.metadata?.page_urls || "").length > 3e4 || metadata.page_urls.split(/\n/).filter(Boolean).length > 300) return json3({ error: "En fazla 300 sayfa ve 30.000 karakterlik adres listesi girilebilir." }, 400);
      let previous = null, hasVotes = false;
      if (kind === "poll" && request.method === "PATCH") {
        const old = await db.prepare("SELECT metadata FROM records WHERE id=?").bind(id).first();
        previous = old ? JSON.parse(old.metadata || "{}") : null;
        hasVotes = !!await db.prepare("SELECT id FROM settings WHERE id LIKE ? LIMIT 1").bind("ballot:" + id + ":%").first();
      }
      const invalid = validateCommunity(kind, metadata, previous, hasVotes);
      if (invalid) return json3({ error: invalid }, 400);
      let metadataJson = JSON.stringify(metadata);
      if (kind === "column" && !metadata.author_id) return json3({ error: "K\xF6\u015Fe yaz\u0131s\u0131 i\xE7in bir yazar numaras\u0131 se\xE7in." }, 400);
      if (request.method === "POST" && values[6]) {
        const existing = await db.prepare("SELECT id FROM records WHERE kind=? AND external_id=?").bind(kind, values[6]).first();
        if (existing) return json3({ error: "Bu kaynak zaten panelde d\xFCzenlenmi\u015F. Mevcut kayd\u0131 a\xE7\u0131p g\xFCncelleyin." }, 409);
      }
      if (request.method === "POST") await db.prepare("INSERT INTO records (id,kind,title,body,category,image,url,external_id,status,placement,metadata,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id, ...values, placement, metadataJson, now, now).run();
      else {
        const old = await db.prepare("SELECT * FROM records WHERE id=?").bind(id).first();
        if (!old || old.updated_at !== input2.updated_at) return json3({ error: "Bu kay\u0131t ba\u015Fka bir i\u015Flemde de\u011Fi\u015Fti. Listeyi yenileyin." }, 409);
        if (status === "scheduled") {
          const publicVersion = effectiveRecord(old);
          if (publicVersion.status === "published") {
            metadata.previous_public = publicVersion;
            metadataJson = JSON.stringify(metadata);
          }
        }
        await saveRevision(db, old, actor);
        const result = await db.prepare("UPDATE records SET kind=?,title=?,body=?,category=?,image=?,url=?,external_id=?,status=?,placement=?,metadata=?,updated_at=? WHERE id=? AND updated_at=?").bind(...values, placement, metadataJson, now, id, clean(input2.updated_at, 40)).run();
        if (!result.meta.changes) return json3({ error: "Bu kay\u0131t ba\u015Fka bir i\u015Flemde de\u011Fi\u015Fti. Listeyi yenileyip tekrar deneyin." }, 409);
      }
      await log(request.method === "POST" ? "\u0130\xE7erik olu\u015Fturuldu" : "\u0130\xE7erik g\xFCncellendi", title);
      return json3({ id });
    }
    if (path[0] === "reports" && path[1] && request.method === "PATCH") {
      const input2 = await body(request);
      if (!reportStatuses.includes(input2.status)) return json3({ error: "Ge\xE7ersiz durum." }, 400);
      const result = await db.prepare("UPDATE reports SET status=?,note=?,updated_at=? WHERE id=? AND updated_at=?").bind(input2.status, clean(input2.note, 5e3), now, path[1], clean(input2.updated_at, 40)).run();
      if (!result.meta.changes) return json3({ error: "Ba\u015Fvuru de\u011Fi\u015Fmi\u015F olabilir. Listeyi yenileyin." }, 409);
      if (typeof input2.public_reply === "string") await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind("report-public:" + path[1], JSON.stringify({ reply: clean(input2.public_reply, 3e3) }), now).run();
      await log("\u0130hbar durumu g\xFCncellendi", path[1]);
      return json3({ ok: true });
    }
    if (path[0] === "settings" && request.method === "PUT") {
      const input2 = await body(request);
      const output = {};
      for (const [key, value] of Object.entries(defaults)) output[key] = typeof value === "boolean" ? input2[key] === true : clean(input2[key], key === "tagline" ? 120 : 250);
      if (!/^#[0-9a-f]{6}$/i.test(output.accentColor) || !output.appName || !output.welcomeTitle) return json3({ error: "Marka rengi ve uygulama ba\u015Fl\u0131\u011F\u0131 gerekli." }, 400);
      if (output.websiteUrl && new URL(output.websiteUrl).protocol !== "https:") return json3({ error: "Web adresi HTTPS olmal\u0131." }, 400);
      await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES ('app',?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(JSON.stringify(output), now).run();
      await log("Uygulama ayarlar\u0131 g\xFCncellendi", "Uygulama");
      return json3({ ok: true });
    }
    if (path[0] === "media" && request.method === "GET") {
      const key = new URL(request.url).searchParams.get("key") || "";
      if (!/^reports\/[a-f0-9-]+\/[0-2]\.(jpg|png|webp)$/.test(key)) return json3({ error: "G\xF6rsel bulunamad\u0131." }, 404);
      const file = await env.BUCKET?.get(key);
      if (!file) return json3({ error: "G\xF6rsel bulunamad\u0131." }, 404);
      return new Response(file.body, { headers: { "Content-Type": file.httpMetadata?.contentType || "image/jpeg", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
    }
    return json3({ error: "\u0130\u015Flem bulunamad\u0131." }, 404);
  } catch (error) {
    console.error("admin request failed", error instanceof Error ? error.name : "error");
    return json3({ error: "\u0130\u015Flem tamamlanamad\u0131. Alanlar\u0131 kontrol edip tekrar deneyin." }, 400);
  }
}
var GET = handle;
var POST = handle;
var PATCH = handle;
var PUT = handle;
var DELETE = handle;

// mobile-api-site/app/api/mobile/[...path]/route.ts
var route_exports2 = {};
__export(route_exports2, {
  GET: () => GET2,
  OPTIONS: () => OPTIONS,
  POST: () => POST2,
  dynamic: () => dynamic2
});
var dynamic2 = "force-dynamic";
var cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "X-Content-Type-Options": "nosniff" };
var json4 = (value, status = 200) => Response.json(value, { status, headers: { ...cors, "Cache-Control": "no-store" } });
async function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
async function limitedJson(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty");
  const parts = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 23e5) {
      await reader.cancel();
      throw new Error("large");
    }
    parts.push(value);
  }
  const bytes2 = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    bytes2.set(part, offset);
    offset += part.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes2));
}
async function handle2(request, context) {
  const bridge = await hostingBridge(request, env);
  if (bridge) return bridge;
  if (env.GATEWAY_MODE !== "true" || !env.DB) return json4({ error: "Endpoint bulunamad\u0131." }, 404);
  const db = env.DB;
  const { path } = await context.params;
  if (path[0] === "editorial-media" && request.method === "GET" && /^[a-f0-9-]{36}\.(?:jpg|png|webp)$/.test(path[1] || "")) {
    const file = await env.BUCKET?.get("editorial/" + path[1]);
    if (!file) return json4({ error: "G\xF6rsel bulunamad\u0131." }, 404);
    return new Response(file.body, { headers: { ...cors, "Content-Type": file.httpMetadata?.contentType || "image/jpeg", "Cache-Control": "public, max-age=86400" } });
  }
  const community = await communityMobile(request, path, env);
  if (community) return community;
  const settings = await db.prepare("SELECT value FROM settings WHERE id='app'").first();
  const config = { ...defaults, ...settings ? JSON.parse(settings.value) : {} };
  if (path[0] === "magazines" && request.method === "GET" && /^[a-f0-9-]{36}$/.test(path[1] || "")) {
    const rows = await db.prepare("SELECT metadata FROM records WHERE kind='magazine' AND status='published'").all();
    if (!rows.results.some((r) => {
      try {
        return JSON.parse(r.metadata || "{}").pdf_id === path[1];
      } catch {
        return false;
      }
    })) return json4({ error: "Yay\u0131n bulunamad\u0131." }, 404);
    const file = await env.BUCKET?.get("magazines/" + path[1] + ".pdf");
    if (!file) return json4({ error: "Dosya bulunamad\u0131." }, 404);
    return new Response(file.body, { headers: { ...cors, "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="gokturk.pdf"', "Cache-Control": "no-store" } });
  }
  if (path[0] === "report-status" && request.method === "POST") {
    try {
      const input2 = await limitedJson(request), batch = Array.isArray(input2.items), items = batch ? input2.items : [input2];
      if (!items.length || items.length > 50) return json4({ error: "En fazla 50 ba\u015Fvuru sorgulanabilir." }, 400);
      const hour = Math.floor(Date.now() / 36e5), hash = await digest("tracking:" + env.ADMIN_SERVICE_KEY + ":" + hour + ":" + (request.headers.get("cf-connecting-ip") || "unknown"));
      const limit = await db.prepare("INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count").bind(hash, Date.now() + 72e5).first();
      if ((limit?.count || 0) > 240) return json4({ error: "L\xFCtfen bir s\xFCre sonra tekrar deneyin." }, 429);
      await db.prepare("DELETE FROM limits WHERE expires<?").bind(Date.now()).run();
      const reports = [];
      for (const item of items) {
        const id = clean(item.id, 100), token = clean(item.token, 100);
        if (!/^(feedback-)?[a-f0-9-]{36}$/.test(id) || !/^[a-f0-9-]{72}$/.test(token)) continue;
        const tracking = await db.prepare("SELECT value FROM settings WHERE id=?").bind("report-token:" + id).first();
        if (!tracking || tracking.value !== await digest(token)) continue;
        const row = await db.prepare("SELECT id,title,status,created_at,updated_at FROM reports WHERE id=?").bind(id).first();
        if (!row) continue;
        const reply = await db.prepare("SELECT value FROM settings WHERE id=?").bind("report-public:" + id).first();
        reports.push({ ...row, reply: reply ? JSON.parse(reply.value).reply || "" : "" });
      }
      if (batch) return json4({ reports });
      return reports.length ? json4(reports[0]) : json4({ error: "Ba\u015Fvuru veya takip anahtar\u0131 bulunamad\u0131." }, 404);
    } catch {
      return json4({ error: "Ba\u015Fvuru durumu al\u0131namad\u0131." }, 400);
    }
  }
  if (path[0] === "bootstrap" && request.method === "GET") {
    const records = await db.prepare("SELECT * FROM records ORDER BY updated_at DESC").all();
    const modern = new URL(request.url).searchParams.get("v") === "2";
    const rows = combined(modern ? baseRows() : [], records.results).map((r) => effectiveRecord(r));
    return json4({ settings: config, records: rows.filter((r) => r.status !== "draft" || r.external_id).map((r) => r.status !== "published" ? { id: r.id, kind: r.kind, status: modern ? r.status : "archived", external_id: r.external_id } : r), revision: rows.map((r) => r.updated_at).sort().at(-1) || "" });
  }
  const feedback = path[0] === "feedback";
  if (path[0] !== "reports" && !feedback || request.method !== "POST") return json4({ error: "Endpoint bulunamad\u0131." }, 404);
  if (!feedback && !config.reportEnabled) return json4({ error: "\u0130hbar al\u0131m\u0131 ge\xE7ici olarak kapal\u0131." }, 403);
  try {
    const input2 = await limitedJson(request);
    if (feedback) {
      if (!["\xD6neri", "\u015Eik\xE2yet", "Hata bildirimi", "Haber d\xFCzeltme"].includes(input2.category)) return json4({ error: "Ba\u015Fvuru t\xFCr\xFCn\xFC se\xE7in." }, 400);
      input2.location = "";
      input2.photos = [];
      if (input2.category === "Haber d\xFCzeltme") {
        if (clean(input2.description, 5e3).length < 20) return json4({ error: "En az 20 karakterlik a\xE7\u0131klama gerekli." }, 400);
        if (!/^\d{1,16}$/.test(String(input2.news_id || ""))) return json4({ error: "\u0130lgili haber numaras\u0131 gerekli." }, 400);
        input2.description = "\u0130lgili haber #" + input2.news_id + "\n\n" + String(input2.description || "");
      }
    }
    const title = clean(input2.title, 180), description = clean(input2.description, 1e4), category = clean(input2.category, 100) || "Genel", location = clean(input2.location, 400);
    if (title.length < 3 || description.length < 20) return json4({ error: "Ba\u015Fl\u0131k ve en az 20 karakterlik bir a\xE7\u0131klama yaz\u0131n." }, 400);
    const window = Math.floor(Date.now() / 36e5);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const digest2 = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${env.ADMIN_SERVICE_KEY}:${window}:${ip}`));
    const hash = Array.from(new Uint8Array(digest2), (x) => x.toString(16).padStart(2, "0")).join("");
    const limit = await db.prepare("INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count").bind(hash, Date.now() + 72e5).first();
    if ((limit?.count || 0) > 10) return json4({ error: "\xC7ok s\u0131k ba\u015Fvuru g\xF6nderildi. L\xFCtfen daha sonra deneyin." }, 429);
    await db.prepare("DELETE FROM limits WHERE expires<?").bind(Date.now()).run();
    const photos = Array.isArray(input2.photos) ? input2.photos : [];
    if (photos.length > 3) return json4({ error: "En fazla \xFC\xE7 g\xF6rsel eklenebilir." }, 400);
    const validated = photos.map((photo) => {
      if (typeof photo !== "string" || photo.length > 7e5) throw new Error("invalid photo");
      const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(photo);
      if (!match) throw new Error("invalid photo");
      const bytes2 = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
      const type = match[1];
      if (type === "jpeg" && !(bytes2[0] === 255 && bytes2[1] === 216 && bytes2[2] === 255)) throw new Error("invalid photo");
      if (type === "png" && !(bytes2[0] === 137 && bytes2[1] === 80 && bytes2[2] === 78 && bytes2[3] === 71)) throw new Error("invalid photo");
      if (type === "webp" && !(new TextDecoder().decode(bytes2.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes2.slice(8, 12)) === "WEBP")) throw new Error("invalid photo");
      return { bytes: bytes2, type };
    });
    const id = (feedback ? "feedback-" : "") + crypto.randomUUID(), tracking_token = crypto.randomUUID() + crypto.randomUUID(), now = (/* @__PURE__ */ new Date()).toISOString(), keys = [];
    try {
      for (let i = 0; i < validated.length; i++) {
        if (!env.BUCKET) throw new Error("storage missing");
        const { bytes: bytes2, type } = validated[i];
        const key = `reports/${id}/${i}.${type === "jpeg" ? "jpg" : type}`;
        await env.BUCKET.put(key, bytes2, { httpMetadata: { contentType: `image/${type}` } });
        keys.push(key);
      }
      await db.prepare("INSERT INTO reports (id,title,category,location,description,photos,status,note,created_at,updated_at) VALUES (?,?,?,?,?,?,'new','',?,?)").bind(id, title, category, location, description, JSON.stringify(keys), now, now).run();
      await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)").bind("report-token:" + id, await digest(tracking_token), now).run();
    } catch (error) {
      await db.prepare("DELETE FROM reports WHERE id=?").bind(id).run();
      await db.prepare("DELETE FROM settings WHERE id=?").bind("report-token:" + id).run();
      if (keys.length) await env.BUCKET?.delete(keys);
      throw error;
    }
    return json4({ id, status: "received", tracking_token }, 201);
  } catch {
    return json4({ error: "Ba\u015Fvuru kaydedilemedi. Metni ve g\xF6rselleri kontrol edip yeniden deneyin." }, 400);
  }
}
var GET2 = handle2;
var POST2 = handle2;

// vercel-mobile/lib/handler.mjs
async function handle3(request) {
  const url = new URL(request.url);
  const routed = url.pathname === "/api/service" ? "/api/" + (url.searchParams.get("__route") || "") : url.pathname;
  const parts = routed.split("/").filter(Boolean);
  if (parts[0] !== "api" || !["admin", "mobile"].includes(parts[1]) || parts.length < 3) return Response.json({ error: "Endpoint bulunamad\u0131." }, { status: 404 });
  const route = parts[1] === "admin" ? route_exports : route_exports2;
  const method = request.method.toUpperCase();
  if (!route[method]) return Response.json({ error: "Ge\xE7ersiz i\u015Flem." }, { status: 405 });
  if (method === "OPTIONS") return route.OPTIONS();
  try {
    await initialize();
    const headers = new Headers(request.headers);
    headers.set("cf-connecting-ip", request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "unknown");
    const normalized = new Request(request, { headers });
    return await route[method](normalized, { params: Promise.resolve({ path: parts.slice(2) }) });
  } catch {
    console.error("mobile_service_request_failed", { method, path: url.pathname });
    return Response.json({ error: "Hizmete \u015Fu anda ula\u015F\u0131lam\u0131yor. L\xFCtfen yeniden deneyin." }, { status: 503, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
  }
}
var handler_default = { fetch: handle3 };
export {
  handler_default as default,
  handle3 as handle
};
