const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT_DIR = path.join(__dirname, "..");
const CONTENT_REL = "content/novelas";
const DATA_DIR = path.join(ROOT_DIR, "data");
const DATA_FILE = path.join(DATA_DIR, "latest-releases.json");
const MAX_RELEASES = 2;

function runGit(args, { ignoreStderr = false } = {}) {
  return execFileSync("git", args, {
    cwd: ROOT_DIR,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    stdio: ["ignore", "pipe", ignoreStderr ? "ignore" : "inherit"],
  });
}

function ensureFullHistory() {
  try {
    const isShallow = runGit(["rev-parse", "--is-shallow-repository"]).trim();
    if (isShallow === "true") {
      runGit(["fetch", "--unshallow"]);
    }
  } catch {
    // Continuar con el historial disponible si no hay remoto o falla el fetch.
  }
}

function stripQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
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

function slugifyGroup(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function extractFrontMatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : "";
}

function extractYamlScalar(frontMatter, key) {
  const regex = new RegExp(`^${key}:\\s*(.+)\\s*$`, "m");
  const match = frontMatter.match(regex);
  return match ? stripQuotes(match[1]) : "";
}

function parseDescargas(frontMatter) {
  const lines = frontMatter.split(/\r?\n/);
  const volumes = [];
  let inDescargas = false;
  let inVolumenes = false;
  let inCreditos = false;
  let currentGroup = null;
  let currentVolume = null;
  let groupIndex = -1;

  const flushVolume = () => {
    if (!currentVolume || !currentGroup) return;
    const groupName = String(currentGroup.grupo || "")
      .trim()
      .toLowerCase();
    const groupSlug = (
      currentGroup.slugGrupo || slugifyGroup(currentGroup.grupo)
    ).replace(/^\/+|\/+$/g, "");
    const numero = String(currentVolume.numero ?? "0").trim();
    const variante = String(
      currentVolume.variante || currentVolume.etiqueta || "",
    ).trim();
    const estado = String(currentVolume.estado || "publicado")
      .trim()
      .toLowerCase();
    const fechaActualizacion = String(
      currentVolume.fechaActualizacion || "",
    ).trim();
    const mediafire = String(currentVolume.mediafire || "").trim();
    const patreon = String(currentVolume.patreon || "").trim();
    const ordenRaw =
      currentVolume.orden !== undefined && currentVolume.orden !== ""
        ? currentVolume.orden
        : numero;

    volumes.push({
      key: `${groupSlug}|${numero}|${variante}`,
      nameKey: `${groupName}|${numero}|${variante}`,
      indexKey: `${groupIndex}|${numero}|${variante}`,
      groupSlug,
      groupName,
      numero,
      variante,
      estado,
      fechaActualizacion,
      mediafire,
      patreon,
      sortKey: Number.parseFloat(ordenRaw) || 0,
    });
    currentVolume = null;
  };

  for (const line of lines) {
    if (!inDescargas) {
      if (/^descargas:\s*$/.test(line)) {
        inDescargas = true;
      }
      continue;
    }

    if (/^[A-Za-z0-9_]+:/.test(line)) {
      break;
    }

    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }

    const groupStart = line.match(/^  - ([A-Za-z0-9_]+):\s*(.*)$/);
    if (groupStart) {
      flushVolume();
      inVolumenes = false;
      inCreditos = false;
      groupIndex += 1;
      currentGroup = { grupo: "", slugGrupo: "" };
      currentGroup[groupStart[1]] = stripQuotes(groupStart[2]);
      continue;
    }

    if (!currentGroup) continue;

    const groupProp = line.match(/^    ([A-Za-z0-9_]+):\s*(.*)$/);
    if (groupProp) {
      const [, key, val] = groupProp;
      if (key === "volumenes") {
        inVolumenes = true;
        inCreditos = false;
      } else {
        inVolumenes = false;
        currentGroup[key] = stripQuotes(val);
      }
      continue;
    }

    if (!inVolumenes) continue;

    const volStart = line.match(/^      - ([A-Za-z0-9_]+):\s*(.*)$/);
    if (volStart) {
      flushVolume();
      inCreditos = false;
      currentVolume = {};
      currentVolume[volStart[1]] = stripQuotes(volStart[2]);
      continue;
    }

    if (!currentVolume) continue;

    const volProp = line.match(/^        ([A-Za-z0-9_]+):\s*(.*)$/);
    if (volProp) {
      const [, key, val] = volProp;
      if (key === "creditos") {
        inCreditos = true;
      } else {
        inCreditos = false;
        currentVolume[key] = stripQuotes(val);
      }
      continue;
    }

    if (inCreditos && /^          /.test(line)) {
      continue;
    }
  }

  flushVolume();
  return volumes;
}

function getFileAtRevision(rev, filePath) {
  try {
    return runGit(["show", `${rev}:${filePath}`], { ignoreStderr: true });
  } catch {
    return null;
  }
}

function isPublicRelease(vol) {
  return vol.estado === "publicado" && vol.fechaActualizacion !== "";
}

function wasVolumeAffected(prevVol, currVol) {
  if (!isPublicRelease(currVol)) return false;
  if (!prevVol) return true;
  if (prevVol.estado !== "publicado") return true;
  if (prevVol.mediafire !== currVol.mediafire && currVol.mediafire && currVol.mediafire !== "#") {
    return true;
  }
  if (prevVol.patreon !== currVol.patreon && currVol.patreon) {
    return true;
  }
  if (prevVol.fechaActualizacion !== currVol.fechaActualizacion) {
    return true;
  }
  return false;
}

function getCommitsForNovels() {
  const raw = runGit([
    "log",
    "--format=__COMMIT__%H|%cs",
    "--name-only",
    "--",
    `${CONTENT_REL}/*.md`,
  ]);

  const commits = [];
  let current = null;

  for (const line of raw.split(/\r?\n/)) {
    if (line.startsWith("__COMMIT__")) {
      const [hash, date] = line.slice("__COMMIT__".length).split("|");
      current = { hash, date, files: [] };
      commits.push(current);
    } else if (current && line.trim()) {
      const file = line.trim();
      if (file !== `${CONTENT_REL}/_index.md` && file.endsWith(".md")) {
        current.files.push(file);
      }
    }
  }

  return commits;
}

function findLatestReleases() {
  ensureFullHistory();

  const commits = getCommitsForNovels();
  const seenKeys = new Set();
  const results = [];

  for (const commit of commits) {
    const commitMatches = [];

    for (const file of commit.files) {
      const currRaw = getFileAtRevision(commit.hash, file);
      if (!currRaw) continue;

      const currFm = extractFrontMatter(currRaw);
      const novelId = normalizeNovelId(extractYamlScalar(currFm, "id"));
      if (!novelId) continue;

      const prevRaw = getFileAtRevision(`${commit.hash}^`, file);
      const prevVolumes = prevRaw
        ? parseDescargas(extractFrontMatter(prevRaw))
        : [];
      const prevByKey = new Map(prevVolumes.map((v) => [v.key, v]));
      const prevByNameKey = new Map(prevVolumes.map((v) => [v.nameKey, v]));
      const prevByIndexKey = new Map(prevVolumes.map((v) => [v.indexKey, v]));

      const currVolumes = parseDescargas(currFm);
      for (const vol of currVolumes) {
        const fullKey = `${novelId}|${vol.key}`;
        const nameSeenKey = `${novelId}|${vol.nameKey}`;
        if (seenKeys.has(fullKey) || seenKeys.has(nameSeenKey)) continue;

        const prevVol =
          prevByKey.get(vol.key) ||
          prevByNameKey.get(vol.nameKey) ||
          prevByIndexKey.get(vol.indexKey);
        if (wasVolumeAffected(prevVol, vol)) {
          commitMatches.push({
            fullKey,
            nameSeenKey,
            novelId,
            groupSlug: vol.groupSlug,
            numero: vol.numero,
            variante: vol.variante,
            sortKey: vol.sortKey,
            fechaActualizacion: vol.fechaActualizacion,
            commitDate: commit.date,
          });
        }
      }
    }

    commitMatches.sort((a, b) => {
      if (b.fechaActualizacion !== a.fechaActualizacion) {
        return b.fechaActualizacion.localeCompare(a.fechaActualizacion);
      }
      return b.sortKey - a.sortKey;
    });

    for (const match of commitMatches) {
      if (seenKeys.has(match.fullKey) || seenKeys.has(match.nameSeenKey)) continue;
      seenKeys.add(match.fullKey);
      seenKeys.add(match.nameSeenKey);
      results.push({
        novelId: match.novelId,
        groupSlug: match.groupSlug,
        numero: match.numero,
        variante: match.variante,
        commitDate: match.commitDate,
      });
      if (results.length >= MAX_RELEASES) {
        return results;
      }
    }
  }

  return results;
}

function main() {
  const items = findLatestReleases();
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(
    DATA_FILE,
    `${JSON.stringify({ items }, null, 2)}\n`,
    "utf8",
  );
  console.log(
    `Generado ${path.relative(ROOT_DIR, DATA_FILE)} con ${items.length} lanzamientos.`,
  );
}

main();
