import fs from "node:fs/promises";
import path from "node:path";

const sourcePath = "/Users/sultan/Downloads/Dua v2 (3).csv";
const outputPath = path.join(process.cwd(), "data", "duas.json");

function parseCsv(text) {
  const rows = [];
  let field = "";
  let row = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        field += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i += 1;
      }
      row.push(field);
      field = "";
      if (row.some((value) => value !== "")) {
        rows.push(row);
      }
      row = [];
      continue;
    }

    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const raw = await fs.readFile(sourcePath, "utf8");
const rows = parseCsv(raw);
const [, ...entries] = rows;

let currentTheme = "";
let currentEpisode = "";

const duas = entries
  .map((columns, index) => {
    const [ep = "", theme = "", name = "", meaning = "", dua = ""] = columns;
    if (ep.trim()) {
      currentEpisode = ep.trim();
    }
    if (theme.trim()) {
      currentTheme = theme.trim();
    }

    if (!name.trim() || !dua.trim()) {
      return null;
    }

    const transliteration = meaning.split("(")[0].trim().replace(/,$/, "");

    return {
      id: `${slugify(currentTheme)}-${slugify(name)}-${index + 1}`,
      episode: currentEpisode || null,
      theme: currentTheme,
      nameArabic: name.trim(),
      transliteration,
      meaning: meaning.trim(),
      duaArabic: dua.trim()
    };
  })
  .filter(Boolean);

const themes = Array.from(
  duas.reduce((map, dua) => {
    const existing = map.get(dua.theme) ?? [];
    existing.push(dua.id);
    map.set(dua.theme, existing);
    return map;
  }, new Map())
).map(([title, duaIds], index) => ({
  id: `${slugify(title)}-${index + 1}`,
  title,
  duaIds
}));

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(
  outputPath,
  JSON.stringify(
    {
      themes,
      duas
    },
    null,
    2
  )
);

console.log(`Generated ${duas.length} duas across ${themes.length} themes.`);
