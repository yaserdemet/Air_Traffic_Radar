import { Link } from "react-router-dom";
import { FlightStrip } from "@/components/FlightStrip";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { useEmergencyFlights, isDistress } from "@/hooks/useEmergency";
import { useFlight } from "@/hooks/useFlight";

export default function Page() {
  const { data: all } = useFlight();
  const { data: flagged, isLoading, isError, refetch } = useEmergencyFlights();

  const distress = flagged?.filter((f) => isDistress(f.squawk)) ?? [];
  const total = all?.states?.length;
  const airborne = all?.states?.filter((s) => !s[8]).length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-2 sm:p-4">
      <PageHeader
        title="Acil durum panosu"
        description={
          total === undefined
            ? "Trafik verisi bekleniyor."
            : `${total.toLocaleString("tr-TR")} uçak izleniyor, ${airborne?.toLocaleString("tr-TR")} tanesi havada.`
        }
      >
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/flight-map">Haritayı aç</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/live-traffic">Trafik listesini aç</Link>
          </Button>
        </div>
      </PageHeader>

      {isLoading && <p role="status">Uçuşlar yükleniyor…</p>}
      {isError && (
        <div className="border border-l-[10px] border-l-destructive bg-card p-4">
          <p className="mb-2 font-semibold">OpenSky verisi alınamadı. Kota dolmuş olabilir.</p>
          <Button variant="outline" onClick={() => refetch()}>Yeniden dene</Button>
        </div>
      )}
      {!isLoading && !isError && distress.length === 0 && (
        <p className="border bg-card p-4">
          Şu anda 7500, 7600 veya 7700 kodu gönderen uçak yok.
        </p>
      )}
      <ul className="space-y-1.5">
        {distress.map((flight) => (
          <FlightStrip
            key={flight.icao24}
            tone="emergency"
            title={flight.callsign}
            subtitle={flight.country}
            cells={[
              { label: "Squawk", value: flight.squawk },
              { label: "Durum", value: flight.emergencyLabel.label },
              { label: "İrtifa", value: flight.altitude === null ? "—" : `${Math.round(flight.altitude)} m` },
              { label: "Hız", value: flight.velocity === null ? "—" : `${Math.round(flight.velocity * 3.6)} km/h` },
            ]}
          />
        ))}
      </ul>
    </div>
  );
}
