import { useQuery } from "@tanstack/react-query";
import { getWeather, type Metar } from "@/api/weather";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CATEGORIES: Record<string, string> = {
  VFR: "görerek uçuşa uygun",
  MVFR: "görerek uçuş sınırda",
  IFR: "aletli uçuş koşulları",
  LIFR: "çok düşük görüş ya da bulut tavanı",
};

const CLOUDS: Record<string, string> = {
  FEW: "Az bulutlu",
  SCT: "Parçalı bulutlu",
  BKN: "Çok bulutlu",
  OVC: "Kapalı",
  // Sis ya da kar yüzünden gökyüzü seçilemiyor; taban yerine dikey görüş bildirilir.
  OVX: "Gökyüzü görünmüyor, dikey görüş",
};

function wind({ wdir, wspd, wgst }: Metar) {
  if (wspd == null) return "Veri yok";
  if (wspd === 0) return "Sakin";
  const from = typeof wdir === "number" ? `${wdir}°` : "Değişken";
  return `${from}, ${wspd} kt${wgst ? `, hamle ${wgst} kt` : ""}`;
}

function visibility({ visib }: Metar) {
  if (visib == null || visib === "") return "Veri yok";
  const miles = parseFloat(String(visib));
  if (Number.isNaN(miles)) return "Veri yok";
  if (String(visib).endsWith("+") && miles >= 6) return "10 km ve üzeri";
  return `${(miles * 1.609).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km`;
}

function clouds({ clouds, rawOb }: Metar) {
  const layers = (clouds ?? [])
    .filter((layer) => CLOUDS[layer.cover])
    .map((layer) => `${CLOUDS[layer.cover]}${layer.base != null ? ` ${layer.base} ft` : ""}`);
  if (layers.length) return layers.join(", ");
  // CAVOK raporunda katman listesi boş gelir. Eğilim ve not bölümündeki CAVOK sayılmaz.
  const observation = (rawOb ?? "").split(/\b(?:BECMG|TEMPO|RMK)\b/)[0];
  return /\bCAVOK\b/.test(observation) ? "CAVOK: 5000 ft altında bulut yok" : "Bildirilen katman yok";
}

const observedAt = (seconds?: number) => {
  const date = new Date((seconds ?? NaN) * 1000);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleString("tr-TR", { timeZone: "UTC", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
};

export default function AirportWeather({ icao }: { icao: string }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["weather", icao],
    queryFn: () => getWeather(icao),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
  const metar = data?.metar;
  const taf = data?.taf?.rawTAF;
  const observed = observedAt(metar?.obsTime);

  const facts = metar && [
    ["Rüzgâr", wind(metar)],
    ["Görüş", visibility(metar)],
    ["Sıcaklık / çiy noktası", `${metar.temp ?? "?"}° / ${metar.dewp ?? "?"}°C`],
    ["Basınç", metar.altim != null ? `${Math.round(metar.altim)} hPa` : "Veri yok"],
    ["Bulut", clouds(metar)],
  ];

  return (
    <Card className="border-border">
      <CardHeader className="border-b pb-4">
        <CardTitle className="flex flex-wrap items-center gap-2 font-display text-2xl">
          {icao} hava durumu
          {metar?.fltCat && CATEGORIES[metar.fltCat] && (
            <Badge variant="outline" className="border-border font-sans text-primary">
              {metar.fltCat}: {CATEGORIES[metar.fltCat]}
            </Badge>
          )}
        </CardTitle>
        {observed && <CardDescription>Rapor zamanı: {observed} UTC</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4 p-6">
        {isLoading && <p className="text-muted-foreground">Hava raporu yükleniyor...</p>}
        {isError && <p className="text-muted-foreground">Hava raporu alınamadı. Biraz sonra yeniden deneyin.</p>}
        {data && !metar && !taf && (
          <p className="text-muted-foreground">Bu havaalanı için yayımlanmış hava raporu yok.</p>
        )}

        {facts && (
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-lg border border-border p-3">
                <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
                <dd className="font-medium text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {[["METAR", metar?.rawOb], ["TAF", taf]].map(
          ([label, text]) =>
            text && (
              <div key={label}>
                <h3 className="mb-1 text-sm text-muted-foreground">{label}</h3>
                <p className="break-words text-sm text-foreground">{text}</p>
              </div>
            ),
        )}
      </CardContent>
    </Card>
  );
}
