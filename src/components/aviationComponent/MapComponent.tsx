import { Map, MapPopup, MapZoomControl, MapMarker, MapTileLayer, MapFullscreenControl } from "@/components/ui/map";
import { Plane } from "lucide-react";
import { useFlight } from "@/hooks/useFlight";
import { isDistress } from "@/hooks/useEmergency";
import LoadingPage from "@/pages/LoadingPage";
import { mapUrlForBlackEditon } from "@/api/mapUrl";
import { useCallback, useEffect, useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import type { LatLngBounds } from "leaflet";

const DEFAULT_CENTER: [number, number] = [39.9255, 32.8663]; // Türkiye merkezli varsayılan konum

const WORLD_BOUNDS: [[number, number], [number, number]] = [
  [-85.0511, -180],
  [85.0511, 180],
];

// Görünen alanı bildirir ve dünyanın yan yana tekrar etmesini engeller.
const ViewportTracker = ({ onChange }: { onChange: (bounds: LatLngBounds) => void }) => {
  const map = useMap();

  const fitWorld = useCallback(() => {
    // getBoundsZoom mevcut minZoom'un altına inmez; küçülen pencere için önce sıfırla.
    map.setMinZoom(0);
    map.setMinZoom(map.getBoundsZoom(WORLD_BOUNDS, true));
    onChange(map.getBounds());
  }, [map, onChange]);

  useMapEvents({ moveend: () => onChange(map.getBounds()), resize: fitWorld });
  useEffect(fitWorld, [fitWorld]);

  return null;
};

const MapComponent = () => {
  const { data, isLoading, isError } = useFlight();
  const [bounds, setBounds] = useState<LatLngBounds | null>(null);

  if (isLoading) return <LoadingPage />;
  if (isError)
    return (
      <div className="flex h-[400px] items-center justify-center text-destructive">
        Veriler yüklenirken bir hata oluştu.
      </div>
    );

  const flights =
    data?.states
      ?.filter((state) => state[5] !== null && state[6] !== null)
      .sort((a, b) => Number(isDistress(b[14])) - Number(isDistress(a[14]))) ||
    [];
  // Sınır, ekranda görünen uçaklara uygulanır.
  const area = bounds?.pad(0.1);
  const visibleFlights = area
    ? flights.filter((state) => area.contains([state[6] as number, state[5] as number])).slice(0, 500)
    : [];
  return (
    <div className="relative w-full h-[75vh] border rounded-sm overflow-hidden">
      <Map center={DEFAULT_CENTER} zoom={5} maxBounds={WORLD_BOUNDS} maxBoundsViscosity={1}>
        <MapTileLayer
          url={mapUrlForBlackEditon.url}
          attribution={mapUrlForBlackEditon.attribution}
          noWrap
        />
        <MapZoomControl />
        <MapFullscreenControl />
        <ViewportTracker onChange={setBounds} />

        {visibleFlights.map((flight) => {
          const [
            icao24,
            callsign,
            originCountry,
            ,
            ,
            lng,
            lat,
            baroAltitude,
            onGround,
            velocity,
            trueTrack,
            ,
            ,
            ,
            squawk,
          ] = flight;

          return (
            <MapMarker
              key={icao24}
              position={[lat as number, lng as number]}
              icon={
                <Plane
                  className={`w-4 h-4  ${isDistress(squawk) ? "text-red-500" : onGround ? "text-green-500" : "text-blue-500"}`}
                  style={{
                    transform: `rotate(${(trueTrack || 0) - 90}deg)`,
                  }}
                />
              }
            >
              <MapPopup className="min-w-[200px]">
                <div className="p-2 space-y-2">
                  <div className="flex items-center justify-between border-b pb-1">
                    <span className="font-bold text-primary">
                      {callsign || "N/A"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {originCountry}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">İrtifa</p>
                      <p className="font-medium">
                        {Math.round(baroAltitude || 0)} m
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Hız</p>
                      <p className="font-medium">
                        {Math.round((velocity || 0) * 3.6)} km/h
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">ICAO24</p>
                      <p className="font-medium">{icao24}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Durum</p>
                      <p
                        className="font-medium transition-colors duration-300"
                        style={{ color: onGround ? "#99E5A2" : "#97A9F6" }}
                      >
                        {onGround ? "Yerde" : "Havada"}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Plane
                      className="w-3 h-3 transition-all duration-500"
                      style={{
                        transform: `rotate(${(trueTrack || 0) - 90}deg)`,
                        color: onGround ? "#99E5A2" : "#97A9F6",
                      }}
                    />
                    <div className="flex justify-between w-full">
                      <div>Rota: {Math.round(trueTrack || 0)}°</div>
                      <div
                        className={`${isDistress(squawk) ? "text-red-500" : "text-blue-500"}`}
                      >
                        Squawk: {squawk}
                      </div>
                    </div>
                  </div>
                </div>
              </MapPopup>
            </MapMarker>
          );
        })}
      </Map>
    </div>
  );
};

export default MapComponent;
