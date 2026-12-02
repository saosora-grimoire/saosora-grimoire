const fs = require("fs");
const path = require("path");
const https = require("https");

const CONTENT_DIR = path.join(__dirname, "../content/novelas");
const DATA_DIR = path.join(__dirname, "../data");
const DATA_FILE = path.join(DATA_DIR, "ranking.json");

const CLOUDFLARE_API = "api.cloudflare.com";
const API_TOKEN = process.env.CLOUDFLARE_ANALYTICS_TOKEN;
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;

if (!API_TOKEN || !ACCOUNT_ID) {
  console.error(
    "Faltan credenciales de Cloudflare (CLOUDFLARE_ANALYTICS_TOKEN, CLOUDFLARE_ACCOUNT_ID)",
  );
  process.exit(1);
}

function normalizePath(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "";
  const clean = rawPath.split(/[?#]/)[0].trim().replace(/\/+$/, "");
  return clean || "/";
}

function normalizeNovelId(rawId) {
  const trimmed = String(rawId || "").trim();
  if (!trimmed) return "";
  if (/^\d+$/.test(trimmed)) {
    const clean = trimmed.replace(/^0+/, "");
    return clean === "" ? "000" : clean.padStart(3, "0");
  }
  return trimmed;
}

function extractFrontMatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : "";
}

function extractYamlScalar(frontMatter, key) {
  const regex = new RegExp(`^${key}:\\s*(.+)\\s*$`, "m");
  const match = frontMatter.match(regex);
  if (!match) return "";
  let value = match[1].trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  return value.trim();
}

function getValidNovels() {
  const pathMap = new Map();
  const novelsById = new Map();
  const files = fs.readdirSync(CONTENT_DIR);

  for (const file of files) {
    if (!file.endsWith(".md") || file === "_index.md") continue;

    const content = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
    const frontMatter = extractFrontMatter(content);
    if (!frontMatter) continue;

    const novelId = normalizeNovelId(extractYamlScalar(frontMatter, "id"));
    if (!novelId) continue;

    const title =
      extractYamlScalar(frontMatter, "title") || file.replace(/\.md$/i, "");
    const customUrl = extractYamlScalar(frontMatter, "url");
    const customSlug = extractYamlScalar(frontMatter, "slug");
    const fileSlug = file.replace(/\.md$/i, "");

    const expectedPath = customUrl
      ? normalizePath(customUrl)
      : normalizePath(`/novelas/${customSlug || fileSlug}`);

    const novelMeta = { novelId, title };
    novelsById.set(novelId, novelMeta);
    pathMap.set(expectedPath, novelMeta);
  }

  return { pathMap, novelsById };
}

function fetchCloudflareData(query, variables) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ query, variables });

    const options = {
      hostname: CLOUDFLARE_API,
      path: "/client/v4/graphql",
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error(`Respuesta JSON inválida: ${data}`, { cause: error }));
          }
        } else {
          reject(new Error(`Error API ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on("error", reject);
    req.write(postData);
    req.end();
  });
}

function processPeriod(periodName, periodData, pathMap, novelsById) {
  let totalViews = 0;
  const novelViews = new Map();
  const rawRows = Array.isArray(periodData) ? periodData.length : 0;

  if (Array.isArray(periodData)) {
    for (const item of periodData) {
      const rawPath = item?.dimensions?.requestPath;
      const normalized = normalizePath(rawPath);
      const novel = pathMap.get(normalized);
      if (!novel) continue;

      const views = Number(item?.count) || 0;
      if (views <= 0) continue;

      novelViews.set(
        novel.novelId,
        (novelViews.get(novel.novelId) || 0) + views,
      );
      totalViews += views;
    }
  }

  console.log(
    `[${periodName}] Filas devueltas por Cloudflare: ${rawRows} | Novelas con vistas: ${novelViews.size} | Total vistas: ${totalViews}`,
  );

  const result = [];

  for (const [novelId, views] of novelViews.entries()) {
    if (views <= 0) continue;

    const percentage = totalViews > 0 ? (views / totalViews) * 100 : 0;
    const novelMeta = novelsById.get(novelId);
    const title = novelMeta ? novelMeta.title : novelId;

    result.push({
      novelId,
      views,
      percentage: Number(percentage.toFixed(1)),
      _title: title,
    });
  }

  result.sort((a, b) => {
    if (b.views !== a.views) {
      return b.views - a.views;
    }
    if (b.percentage !== a.percentage) {
      return b.percentage - a.percentage;
    }
    return a._title.localeCompare(b._title, "es", { sensitivity: "base" });
  });

  return result.map(({ _title, ...entry }) => entry);
}

function hasPeriodsChanged(nextPeriods) {
  if (!fs.existsSync(DATA_FILE)) return true;

  try {
    const existing = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return JSON.stringify(existing?.periods) !== JSON.stringify(nextPeriods);
  } catch {
    return true;
  }
}

async function main() {
  console.log("Iniciando actualización de ranking...");
  const { pathMap, novelsById } = getValidNovels();
  console.log(`Encontradas ${novelsById.size} novelas válidas en el catálogo.`);

  const end = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const start7 = new Date(end.getTime() - 7 * dayMs);
  const start21 = new Date(end.getTime() - 21 * dayMs);
  const start30 = new Date(end.getTime() - 30 * dayMs);

  const query = `
    query GetRanking($accountTag: string!, $start7: string!, $start21: string!, $start30: string!, $end: string!) {
      viewer {
        accounts(filter: { accountTag: $accountTag }) {
          days7: rumPageloadEventsAdaptiveGroups(
            filter: { datetime_geq: $start7, datetime_leq: $end, requestPath_like: "/novelas/%" },
            limit: 5000,
            orderBy: [count_DESC]
          ) {
            count
            dimensions { requestPath }
          }
          days21: rumPageloadEventsAdaptiveGroups(
            filter: { datetime_geq: $start21, datetime_leq: $end, requestPath_like: "/novelas/%" },
            limit: 5000,
            orderBy: [count_DESC]
          ) {
            count
            dimensions { requestPath }
          }
          days30: rumPageloadEventsAdaptiveGroups(
            filter: { datetime_geq: $start30, datetime_leq: $end, requestPath_like: "/novelas/%" },
            limit: 5000,
            orderBy: [count_DESC]
          ) {
            count
            dimensions { requestPath }
          }
        }
      }
    }
  `;

  const variables = {
    accountTag: ACCOUNT_ID,
    start7: start7.toISOString(),
    start21: start21.toISOString(),
    start30: start30.toISOString(),
    end: end.toISOString(),
  };

  try {
    const data = await fetchCloudflareData(query, variables);

    if (data.errors) {
      console.error(
        "Errores en la respuesta de GraphQL:",
        JSON.stringify(data.errors, null, 2),
      );
      process.exit(1);
    }

    const accountData = data?.data?.viewer?.accounts?.[0];

    if (!accountData) {
      console.error(
        "No se devolvió información para la cuenta. Revisa el Account ID.",
      );
      process.exit(1);
    }

    const periods = {
      days7: processPeriod("days7", accountData.days7, pathMap, novelsById),
      days21: processPeriod("days21", accountData.days21, pathMap, novelsById),
      days30: processPeriod("days30", accountData.days30, pathMap, novelsById),
    };

    if (!hasPeriodsChanged(periods)) {
      console.log("Sin cambios en los datos del ranking; archivo intacto.");
      return;
    }

    const rankingData = {
      updatedAt: new Date().toISOString(),
      periods,
    };

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    fs.writeFileSync(DATA_FILE, `${JSON.stringify(rankingData, null, 2)}\n`);
    console.log(`Ranking generado exitosamente en ${DATA_FILE}`);
  } catch (error) {
    console.error("Error obteniendo datos de Cloudflare:", error);
    process.exit(1);
  }
}

main();
