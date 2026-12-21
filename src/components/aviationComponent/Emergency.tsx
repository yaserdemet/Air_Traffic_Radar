import { useState, useMemo } from "react";
import { FlightStrip } from "@/components/FlightStrip";
import { PageHeader } from "@/components/PageHeader";
import { useEmergencyFlights, isDistress, type EmergencyFlight } from "@/hooks/useEmergency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaginationControls } from "@/components/ui/PaginationControls";

const Emergency = () => {
  const { data: flights, isLoading, isError, refetch } = useEmergencyFlights();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLocaleLowerCase("tr");
    if (!flights) return [];
    if (!term) return flights;
    return flights.filter((f) =>
      [f.callsign, f.country, f.icao24, f.squawk, f.emergencyLabel.label].some((v) =>
        v?.toLocaleLowerCase("tr").includes(term),
      ),
    );
  }, [flights, searchTerm]);

  // Veri yenilenince kayıt azalırsa boş sayfada kalınmasın.
  const page = Math.min(currentPage, Math.ceil(filtered.length / itemsPerPage) || 1);
  const visible = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      <PageHeader
        title="Özel squawk kodları"
        description="Kırmızı şeritler acil durum (7500, 7600, 7700) bildiriyor. Diğerleri bilgi kodu."
      >
        <Input
          aria-label="Uçuş veya sebep ara"
          placeholder="Uçuş veya sebep ara"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-card md:w-72"
        />
      </PageHeader>

      {isLoading && <p role="status">Uçuşlar yükleniyor…</p>}
      {isError && (
        <div className="border border-l-[10px] border-l-destructive bg-card p-4">
          <p className="mb-2 font-semibold">OpenSky verisi alınamadı. Kota dolmuş olabilir.</p>
          <Button variant="outline" onClick={() => refetch()}>Yeniden dene</Button>
        </div>
      )}
      {!isLoading && !isError && filtered.length === 0 && (
        <p className="border bg-card p-4">Aramaya uyan kayıt yok.</p>
      )}

      <ul className="space-y-1.5">
        {visible.map((flight: EmergencyFlight) => (
          <FlightStrip
            key={flight.icao24}
            tone={isDistress(flight.squawk) ? "emergency" : "neutral"}
            title={flight.callsign}
            subtitle={`${flight.country}, ${flight.icao24}`}
            cells={[
              { label: "Squawk", value: flight.squawk },
              { label: "Sebep", value: flight.emergencyLabel.label },
              { label: "İrtifa", value: flight.altitude === null ? "—" : `${Math.round(flight.altitude)} m` },
              { label: "Hız", value: flight.velocity === null ? "—" : `${Math.round(flight.velocity * 3.6)} km/h` },
              { label: "Konum", value: flight.onGround ? "Yerde" : "Havada" },
            ]}
          />
        ))}
      </ul>

      {filtered.length > 0 && (
        <PaginationControls
          totalItems={filtered.length}
          itemsPerPage={itemsPerPage}
          currentPage={page}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(value) => {
            setItemsPerPage(value);
            setCurrentPage(1);
          }}
          className="justify-between border bg-card px-3 py-2"
        />
      )}
    </div>
  );
};

export default Emergency;
