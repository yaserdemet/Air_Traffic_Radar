// Dış API'lere giden tek kapı. Anahtarlar yalnızca burada okunur, tarayıcıya gitmez.
// Hem Vite geliştirme sunucusu hem Vercel fonksiyonu (api/proxy.ts) bunu kullanır.

export type Env = Record<string, string | undefined>;

export interface ProxyResult {
  status: number;
  body: string;
  contentType: string;
  cacheSeconds: number;
}

const CODE = "[A-Za-z0-9]{3,4}";

// Yalnızca uygulamanın gerçekten kullandığı yollar açık.
const SERVICES = {
  opensky: {
    paths: [/^states\/all$/],
    query: ["icao24"],
    cacheSeconds: 20,
  },
  aerodatabox: {
    paths: [
      new RegExp(`^airports/(iata|icao)/${CODE}$`),
      new RegExp(`^airports/(iata|icao)/${CODE}/runways$`),
      new RegExp(`^airports/(iata|icao)/${CODE}/distance-time/${CODE}$`),
      new RegExp(`^flights/airports/(iata|icao)/${CODE}$`),
    ],
    query: [],
    cacheSeconds: 120,
  },
  // NOAA havacılık hava servisi; anahtar istemez.
  weather: {
    paths: [/^(metar|taf)\/[A-Z]{4}$/],
    query: [],
    cacheSeconds: 300,
  },
} satisfies Record<string, { paths: RegExp[]; query: string[]; cacheSeconds: number }>;

type Service = keyof typeof SERVICES;

// Eski VITE_ adları yalnızca sunucuda yedek olarak okunur; istemci kodu bunlara başvurmaz.
const read = (env: Env, name: string) => env[name] || env[`VITE_${name}`] || "";

const fail = (status: number, message: string): ProxyResult => ({
  status,
  body: JSON.stringify({ message }),
  contentType: "application/json",
  cacheSeconds: 0,
});

let token: { value: string; expiresAt: number } | null = null;

async function openSkyToken(env: Env): Promise<string | null> {
  const clientId = read(env, "OPENSKY_CLIENT_ID");
  const clientSecret = read(env, "OPENSKY_CLIENT_SECRET");
  if (!clientId || !clientSecret) return null;
  if (token && Date.now() < token.expiresAt) return token.value;

  const res = await fetch(
    "https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token",
    {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }),
      signal: AbortSignal.timeout(10000),
    },
  );
  if (!res.ok) return null;
  const json = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: json.access_token, expiresAt: Date.now() + (json.expires_in - 30) * 1000 };
  return token.value;
}

async function buildRequest(service: Service, path: string, query: URLSearchParams, env: Env) {
  const headers: Record<string, string> = { Accept: "application/json" };
  let base: string;

  if (service === "weather") {
    const [report, icao] = path.split("/");
    const url = new URL(report, "https://aviationweather.gov/api/data/");
    url.search = new URLSearchParams({ ids: icao, format: "json" }).toString();
    return { url, headers };
  }

  if (service === "opensky") {
    base = "https://opensky-network.org/api/";
    const bearer = await openSkyToken(env);
    // Kimlik bilgisi yoksa OpenSky anonim kotayla yanıt verir.
    if (bearer) headers.Authorization = `Bearer ${bearer}`;
  } else {
    base = read(env, "AERODATABOX_API_BASE") || "https://aerodatabox.p.rapidapi.com/";
    const key = read(env, "RAPIDAPI_KEY");
    if (!key) return null;
    headers["X-RapidAPI-Key"] = key;
    headers["X-RapidAPI-Host"] = "aerodatabox.p.rapidapi.com";
  }

  const url = new URL(path, base.endsWith("/") ? base : `${base}/`);
  url.search = query.toString();
  return { url, headers };
}

export async function proxyRequest(
  service: string,
  path: string,
  search: URLSearchParams,
  env: Env,
): Promise<ProxyResult> {
  if (!Object.hasOwn(SERVICES, service)) return fail(404, "Bilinmeyen servis");
  const config = SERVICES[service as Service];
  if (!config.paths.some((pattern) => pattern.test(path))) return fail(404, "Bilinmeyen adres");

  const query = new URLSearchParams();
  for (const name of config.query) {
    const value = search.get(name);
    if (value) query.set(name, value.slice(0, 80));
  }

  try {
    const request = await buildRequest(service as Service, path, query, env);
    if (!request) return fail(503, `${service} için API anahtarı tanımlı değil`);

    const res = await fetch(request.url, {
      headers: request.headers,
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 401 && service === "opensky") token = null;

    return {
      status: res.status,
      body: await res.text(),
      contentType: res.headers.get("content-type") ?? "application/json",
      cacheSeconds: res.ok ? config.cacheSeconds : 0,
    };
  } catch (error) {
    // Ayrıntı sunucu günlüğünde kalır; istemciye adres veya anahtar sızmaz.
    console.error(`[proxy:${service}]`, error instanceof Error ? error.message : error);
    return fail(502, "Dış servise ulaşılamadı");
  }
}
