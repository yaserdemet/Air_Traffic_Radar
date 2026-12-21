export interface Airport {
  icao: string;
  iata: string;
  name: string;
  city: string;
  country: string;
  position: [number, number];
  frequencies: { type: string; mhz: number; description: string }[];
  search: string;
}

type Row = [string, string, string, string, string, number, number, [string, number, string][]];

/** "İzmir", "izmir" ve "IZMIR" aynı sonucu versin. */
export const normalize = (text: string) =>
  text
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export async function loadAirports(): Promise<Airport[]> {
  const res = await fetch("/data/frequencies.json");
  if (!res.ok) throw new Error(`Frekans listesi alınamadı (${res.status})`);
  const rows = (await res.json()) as Row[];
  return rows.map(([icao, iata, name, city, country, lat, lon, frequencies]) => ({
    icao,
    iata,
    name,
    city,
    country,
    position: [lat, lon],
    frequencies: frequencies.map(([type, mhz, description]) => ({ type, mhz, description })),
    search: normalize(`${icao} ${iata} ${name} ${city}`),
  }));
}

/** Şehir, ad ya da kodla arar; önce tam kod, sonra kelime başı eşleşmeleri. */
export function searchAirports(list: Airport[], query: string): Airport[] {
  const term = normalize(query.trim());
  const found = list.filter((a) => a.search.includes(term));
  if (!term) return found;
  const wordStart = ` ${term}`;
  const rank = (a: Airport) => {
    if (a.icao.toLowerCase() === term || a.iata.toLowerCase() === term) return 2;
    return Number(a.search.startsWith(term) || a.search.includes(wordStart));
  };
  // Sıra puanı havaalanı başına bir kez hesaplanır.
  return found
    .map((airport) => ({ airport, score: rank(airport) }))
    .sort((a, b) => b.score - a.score)
    .map((item) => item.airport);
}
