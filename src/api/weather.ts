import axios from "axios";

const weatherApi = axios.create({ baseURL: "/proxy/weather", timeout: 20000 });

export interface Metar {
  // Gözlem anı (unix saniye). reportTime bazı istasyonlarda saat başına yuvarlanıyor.
  obsTime?: number;
  temp?: number | null;
  dewp?: number | null;
  wdir?: number | string | null;
  wspd?: number | null;
  wgst?: number | null;
  // Kara mili; "6+" gibi metin de gelebilir.
  visib?: number | string | null;
  altim?: number | null;
  rawOb?: string;
  clouds?: { cover: string; base?: number | null }[];
  fltCat?: string | null;
}

export interface Taf {
  rawTAF?: string;
}

// Servis, raporu olmayan havaalanı için 204 (boş gövde) döner.
async function latest<T>(path: string): Promise<T | null> {
  const { data } = await weatherApi.get<T[] | "">(path);
  return Array.isArray(data) ? (data[0] ?? null) : null;
}

export async function getWeather(icao: string) {
  const [metar, taf] = await Promise.all([
    latest<Metar>(`metar/${icao}`),
    // TAF her havaalanında yayımlanmaz; alınamazsa METAR yine gösterilir.
    latest<Taf>(`taf/${icao}`).catch(() => null),
  ]);
  return { metar, taf };
}
