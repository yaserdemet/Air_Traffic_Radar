// OurAirports (kamu malı) verisinden public/data/frequencies.json üretir.
// Çalıştırma: npm run frekans-guncelle
import { mkdir, writeFile } from "node:fs/promises";

const BASE = "https://davidmegginson.github.io/ourairports-data/";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) rows.push([...row, field]);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

async function load(file) {
  const res = await fetch(BASE + file);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return parseCsv(await res.text());
}

const [airports, frequencies, regions] = await Promise.all([
  load("airports.csv"),
  load("airport-frequencies.csv"),
  load("regions.csv"),
]);

// Şehir alanı çoğu zaman ilçedir (Gaziemir); il adı (İzmir) da aranabilsin.
const regionNames = new Map(
  regions
    .filter((r) => !r.name.startsWith("("))
    .map((r) => [r.code, r.name.replace(/ Province$/, "")]),
);
const place = (a) =>
  [...new Set([a.municipality, regionNames.get(a.iso_region)].filter(Boolean))].join(", ");

const byAirport = new Map();
for (const f of frequencies) {
  const mhz = Number(f.frequency_mhz);
  if (!mhz) continue;
  if (!byAirport.has(f.airport_ident)) byAirport.set(f.airport_ident, []);
  byAirport.get(f.airport_ident).push([f.type, mhz, f.description]);
}

const RANK = { large_airport: 0, medium_airport: 1, small_airport: 2 };

// Satır: [icao, iata, ad, şehir, ülke, enlem, boylam, [[tür, MHz, açıklama]]]
const rows = airports
  .filter((a) => a.type !== "closed_airport" && byAirport.has(a.ident))
  .sort((a, b) => (RANK[a.type] ?? 3) - (RANK[b.type] ?? 3) || a.name.localeCompare(b.name))
  .map((a) => [
    a.icao_code || a.ident,
    a.iata_code,
    a.name,
    place(a),
    a.iso_country,
    Number(Number(a.latitude_deg).toFixed(4)),
    Number(Number(a.longitude_deg).toFixed(4)),
    byAirport.get(a.ident),
  ]);

// Kaynak bozuk ya da boş gelirse eldeki dosyanın üstüne yazma.
if (rows.length < 1000) throw new Error(`Beklenenden az kayıt: ${rows.length}`);

await mkdir("public/data", { recursive: true });
await writeFile("public/data/frequencies.json", JSON.stringify(rows));
console.log(`${rows.length} havaalanı yazıldı.`);
