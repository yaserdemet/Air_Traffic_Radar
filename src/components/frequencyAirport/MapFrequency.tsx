import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useMap } from "react-leaflet";
import { Map, MapCircle, MapFullscreenControl, MapTileLayer } from "@/components/ui/map";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FlightStrip } from "@/components/FlightStrip";
import { mapUrlForBlackEditon } from "@/api/mapUrl";
import { loadAirports, searchAirports } from "./airports";
import { data as feeds } from "./data";

const LIMIT = 50;
const countryNames = new Intl.DisplayNames(["tr"], { type: "region" });
const countryName = (code: string) => {
  try {
    return countryNames.of(code) ?? code;
  } catch {
    return code;
  }
};

function MapUpdater({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], 12);
  }, [map, lat, lon]);
  return null;
}

/** Canlı dinlenebilen yayınlar (data.tsx). */
const FEEDS = feeds.flatMap((feed) => {
  const match = feed.url.match(/=([\w-]+)&icao=(\w+)/);
  return match
    ? [{ name: feed.name, icao: match[2].toUpperCase(), url: `https://d.liveatc.net/${match[1]}` }]
    : [];
});

export default function MapFrequency() {
  const { data: airports, isLoading, isError, refetch } = useQuery({
    queryKey: ["frequencyAirports"],
    queryFn: loadAirports,
    staleTime: Infinity,
  });
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("TR");
  const [selectedIcao, setSelectedIcao] = useState("LTFM");
  const [feedName, setFeedName] = useState("");

  // Ülke değişince o ülkeden bir havaalanı seçilir; yayını olan varsa o.
  const changeCountry = (code: string) => {
    setCountry(code);
    setQuery("");
    const inCountry = airports?.filter((x) => x.country === code) ?? [];
    const next = inCountry.find((x) => FEEDS.some((f) => f.icao === x.icao)) ?? inCountry[0];
    if (next) setSelectedIcao(next.icao);
  };

  const countries = useMemo(
    () =>
      [...new Set(airports?.map((a) => a.country))]
        .map((code) => ({ code, name: countryName(code) }))
        .sort((a, b) => a.name.localeCompare(b.name, "tr")),
    [airports],
  );

  const matches = useMemo(() => {
    const inCountry = (airports ?? []).filter((a) => !country || a.country === country);
    return searchAirports(inCountry, query);
  }, [airports, country, query]);

  if (isLoading) return <p role="status">Havaalanları yükleniyor…</p>;
  if (isError || !airports)
    return (
      <div className="border border-l-[10px] border-l-destructive bg-card p-4">
        <p className="mb-2 font-semibold">Frekans listesi yüklenemedi.</p>
        <Button variant="outline" onClick={() => refetch()}>Yeniden dene</Button>
      </div>
    );

  const selected = airports.find((a) => a.icao === selectedIcao) ?? airports[0];
  const own = FEEDS.filter((f) => f.icao === selected.icao);
  const feed = own.find((f) => f.name === feedName) ?? own[0];
  // Yayını olan havaalanları (her biri bir kez).
  const listenable = airports.filter((x) => FEEDS.some((f) => f.icao === x.icao));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 border border-l-[10px] border-l-primary bg-card p-3">
        <span className="font-display text-xl font-bold">Canlı dinle: {selected.icao}</span>
        {feed ? (
          <>
            {own.length > 1 && (
              <select
                aria-label="Yayın"
                value={feed.name}
                onChange={(e) => setFeedName(e.target.value)}
                className="h-9 max-w-full rounded-md border border-input bg-card px-2"
              >
                {own.map((f) => (
                  <option key={f.name}>{f.name}</option>
                ))}
              </select>
            )}
            <audio key={feed.url} controls preload="none" src={feed.url} className="max-w-full" />
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span>Bu havaalanı için tanımlı yayın yok. Yayını olanlar:</span>
            {listenable.map((x) => (
              <Button
                key={x.icao}
                variant="outline"
                size="sm"
                onClick={() => {
                  setCountry(x.country);
                  setQuery("");
                  setSelectedIcao(x.icao);
                }}
              >
                {x.icao}
              </Button>
            ))}
          </div>
        )}
      </div>

    <div className="grid items-start gap-4 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-2">
        <Input
          type="search"
          aria-label="Havaalanı ara"
          placeholder="ICAO, IATA, şehir veya ad"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-card"
        />
        <select
          aria-label="Ülke"
          value={country}
          onChange={(e) => changeCountry(e.target.value)}
          className="h-9 w-full rounded-md border border-input bg-card px-2"
        >
          <option value="">Tüm ülkeler</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>
        <p className="text-sm text-muted-foreground" role="status">
          {matches.length === 0
            ? "Sonuç yok. Aramayı ya da ülkeyi değiştirin."
            : matches.length > LIMIT
              ? `${matches.length.toLocaleString("tr-TR")} sonuçtan ilk ${LIMIT} tanesi. Daraltmak için arayın.`
              : `${matches.length} sonuç`}
        </p>
        <ul className="max-h-72 overflow-y-auto border bg-card lg:max-h-[32rem]">
          {matches.slice(0, LIMIT).map((a) => (
            <li key={a.icao} className="border-b last:border-b-0">
              <button
                type="button"
                aria-pressed={a.icao === selected.icao}
                onClick={() => setSelectedIcao(a.icao)}
                className="flex w-full gap-3 px-3 py-2 text-left hover:bg-accent aria-pressed:bg-accent"
              >
                <span className="w-14 shrink-0 font-display text-lg font-bold">{a.icao}</span>
                <span className="min-w-0">
                  <span className="block truncate">{a.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {[a.city, countryName(a.country)].filter(Boolean).join(", ")}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold">{selected.name}</h2>
          <a
            href={`https://www.liveatc.net/search/?icao=${encodeURIComponent(selected.icao)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            LiveATC'de ara
          </a>
        </div>

        <ul className="space-y-1.5">
          {selected.frequencies.map((f, i) => (
            <FlightStrip
              key={`${selected.icao}-${i}`}
              tone="neutral"
              title={f.mhz.toFixed(3)}
              subtitle="MHz"
              cells={[
                { label: "Tür", value: f.type || "—" },
                { label: "Açıklama", value: <span className="whitespace-normal">{f.description || "—"}</span> },
              ]}
            />
          ))}
        </ul>

        <div className="h-80">
          <Map center={selected.position} zoom={12}>
            <MapUpdater lat={selected.position[0]} lon={selected.position[1]} />
            <MapTileLayer
              url={mapUrlForBlackEditon.url}
              attribution={mapUrlForBlackEditon.attribution}
            />
            <MapFullscreenControl />
            <MapCircle
              className="fill-yellow-600 stroke-yellow-600 stroke-1"
              center={selected.position}
              radius={200}
            />
          </Map>
        </div>

        <p className="text-sm text-muted-foreground">
          Kaynak: OurAirports. Doğruluk garantisi yoktur, gerçek uçuşta kullanmayın.
        </p>
      </div>
    </div>
    </div>
  );
}
