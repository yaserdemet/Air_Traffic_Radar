import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { useQuery } from "@tanstack/react-query";
import { getNearAirport } from "@/api/api";
import { useForm } from "react-hook-form";
import type { LatLngExpression } from "leaflet";
import { SearchForm, FlightMap, FlightDetails } from "@/components/searchAirportRoute";
import type { FormInputs, NearAirportResponse, CityMarker } from "@/components/searchAirportRoute/types";

const DEFAULT_ROUTE: FormInputs = { from: "LTAC", to: "LTBJ" };

export default function SearchAirportPage() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInputs>({ defaultValues: DEFAULT_ROUTE });
  const [route, setRoute] = useState<FormInputs>(DEFAULT_ROUTE);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["nearAirports", route.from, route.to],
    queryFn: async () =>
      (await getNearAirport("icao", route.from, route.to)) as NearAirportResponse,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const locationFrom = data?.from?.location;
  const locationTo = data?.to?.location;

  const isValidCoordinate = (lat: unknown, lon: unknown): boolean => {
    return (
      typeof lat === "number" &&
      typeof lon === "number" &&
      !isNaN(lat) &&
      !isNaN(lon) &&
      isFinite(lat) &&
      isFinite(lon) &&
      lat >= -90 &&
      lat <= 90 &&
      lon >= -180 &&
      lon <= 180
    );
  };

  const hasValidLocations =
    locationFrom &&
    locationTo &&
    isValidCoordinate(locationFrom.lat, locationFrom.lon) &&
    isValidCoordinate(locationTo.lat, locationTo.lon);

  const CITIES: CityMarker[] =
    hasValidLocations && locationFrom && locationTo
      ? [
          {
            name: data?.from?.name || "Kalkış Noktası",
            coordinates: [locationFrom.lat as number, locationFrom.lon as number],
            airportData: data?.from,
          },
          {
            name: data?.to?.name || "Varış Noktası",
            coordinates: [locationTo.lat as number, locationTo.lon as number],
            airportData: data?.to,
          },
        ]
      : [];

  const mapCenter: LatLngExpression = CITIES.length === 2 ? CITIES[1].coordinates : [39.9, 32.8];

  return (
    <div className="mx-auto w-full max-w-6xl p-2 sm:p-4">
      <PageHeader
        title="İki havaalanı arası"
        description="Mesafe ve tahmini süre için iki havaalanı seçin."
      />
      <Card className="mt-4">
        <CardContent>
          <div className="space-y-6">
            <SearchForm
              isLoading={isLoading}
              control={control}
              errors={errors}
              onSubmit={handleSubmit(setRoute)}
            />

            {isError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="font-semibold mb-1">Mesafe alınamadı</p>
                <p className="text-sm">{(error as Error).message}</p>
              </div>
            )}

            {isLoading && (
              <div className="bg-accent border border-border rounded-lg p-4 text-primary">
                <p className="flex items-center gap-2">
                  Havaalanları yükleniyor...
                </p>
              </div>
            )}

            {hasValidLocations && data && CITIES.length === 2 && (
              <>
                <FlightMap key={`${route.from}-${route.to}`} mapCenter={mapCenter} cities={CITIES} />
                <FlightDetails data={data} locationFrom={locationFrom} locationTo={locationTo} />
              </>
            )}

            {!isLoading && !isError && data && !hasValidLocations && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700">
                <p className="font-semibold">Koordinat bilgisi alınamadı</p>
                <p className="text-sm">
                  Girdiğiniz havaalanlarının konum bilgileri bulunamadı. Lütfen ICAO kodlarını kontrol edin.
                </p>
              </div>
            )}

            {!isLoading && !data && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Kalkış ve varış havaalanını seçip Ara'ya basın</p>
                <p className="text-sm text-muted-foreground mt-2">Örnek: LTAC (Ankara) ile LTBJ (İzmir)</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
