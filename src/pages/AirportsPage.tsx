import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  MapPin,
  Globe,
  Hash,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { AirportCombobox } from "@/components/searchAirportRoute/AirportCombobox";
import { getAirportByCode, getFlightofAerodome } from "@/api/api";
import { Badge } from "@/components/ui/badge";
import AerodomeMap from "@/components/aviationComponent/aerodomeInfo.tsx/AerodomeMap";
import FlightsOfAerodome from "@/components/aviationComponent/aerodomeInfo.tsx/FlightsOfAerodome";
import AirportWeather from "@/components/aviationComponent/aerodomeInfo.tsx/AirportWeather";

export default function AirportsPage() {
  const [code, setCode] = useState("LTAC");
  const [searchTriggerCode, setSearchTriggerCode] = useState({
    type: "icao" as const,
    val: code,
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["airport", searchTriggerCode],
    queryFn: () =>
      getAirportByCode(searchTriggerCode.type, searchTriggerCode.val),
  });
  const {data : flights, isLoading : isLoadingFlight} = useQuery({
    queryKey: ["flights", searchTriggerCode],
    queryFn: () =>
      getFlightofAerodome(searchTriggerCode.type, searchTriggerCode.val),
  });
  // Elle girişte yarım kod kotadan istek harcamasın.
  const isValidCode = /^[A-Z]{4}$/.test(code);
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCode) return;
    setSearchTriggerCode({ type: "icao", val: code });
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-2 sm:p-4">
      <PageHeader
        title="Havaalanı bilgisi"
        description="Şehir, ad ya da kodla arayın; konum, pist ve sefer bilgileri."
      />

      <Card className="border-border">
        <CardContent className="p-6">
          <form
            onSubmit={handleSearch}
            className="flex flex-col md:flex-row gap-4 items-end"
          >
            <div className="min-w-0 w-full space-y-2 flex-1">
              <span className="text-sm font-medium">Havaalanı</span>
              <AirportCombobox value={code} onChange={setCode} />
            </div>

            <Button
              type="submit"
              className="w-full md:w-auto"
              disabled={isLoading || !isValidCode}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Havaalanı Bul
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Kaynağı ayrı olduğu için AeroDataBox kotası dolsa da görünür. */}
      <AirportWeather key={searchTriggerCode.val} icao={searchTriggerCode.val} />

      {isError && (
        <Card className="border-red-200 mt-6">
          <CardContent className="p-6 flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Hata Oluştu</h3>
              <p className="text-sm text-red-700">
                Kodu kontrol edin veya biraz sonra yeniden deneyin. ({(error as Error).message})
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {data && !isLoading && !isError && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Card className="border-border">
            <CardHeader className="border-b pb-4">
              <div className="flex flex-col gap-2">
                <CardTitle className="text-2xl flex items-center gap-2">
                  {data.name}
                </CardTitle>
                <CardDescription className="flex flex-col sm:flex-row sm:items-center gap-2 mt-1 text-base">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    {data.municipalityName}, {data.countryCode}
                  </span>

                  <span className="hidden sm:inline text-border">•</span>

                  <div className="flex gap-2">
                    {data.icao && (
                      <Badge
                        variant="outline"
                        className="text-primary border-border"
                      >
                        ICAO: {data.icao}
                      </Badge>
                    )}
                    {data.iata && (
                      <Badge
                        variant="outline"
                        className="text-emerald-700 border-border"
                      >
                        IATA: {data.iata}
                      </Badge>
                    )}
                  </div>
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-6 flex flex-col gap-6">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground tracking-wider flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Konum Bilgileri
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg p-3 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Enlem (Lat)</p>
                    <p className="font-medium text-foreground">
                      {data.location?.lat?.toFixed(4) ?? "Veri yok"}
                    </p>
                  </div>
                  <div className="rounded-lg p-3 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Boylam (Lon)</p>
                    <p className="font-medium text-foreground">
                      {data.location?.lon?.toFixed(4) ?? "Veri yok"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-muted-foreground tracking-wider flex items-center gap-2">
                  <Hash className="w-4 h-4" /> Detaylar
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">
                      Rakım (Elevation)
                    </span>
                    <span className="font-medium">
                      {data.elevation?.meter != null
                        ? `${data.elevation.meter} m`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Saat Dilimi</span>
                    <span className="font-medium text-right text-sm">
                      {data.timeZone || "N/A"}{" "}
                      {data.utcOffset ? `(UTC ${data.utcOffset})` : ""}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border">
                    <span className="text-sm text-muted-foreground">Web Sitesi</span>
                    <span className="font-medium text-right text-sm">
                      {/^https?:\/\//i.test(data.urls?.webSite ?? "") ? (
                        <a
                          href={data.urls.webSite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline"
                        >
                          Siteye Git
                        </a>
                      ) : (
                        "Veri Yok"
                      )}
                    </span>
                  </div>
               
                </div>
              </div>
            </CardContent>
          </Card>
          {data?.location?.lat !== undefined &&
            data?.location?.lon !== undefined && (
              <AerodomeMap 
              key={data.icao}
              code={data.icao}
              lat={data.location.lat} 
              lon={data.location.lon} />
            )}
          <div className="col-span-full">
            {flights && !isLoadingFlight && <FlightsOfAerodome {...flights} />}
          </div>
        </div>
      )}
    </div>
  );
}
