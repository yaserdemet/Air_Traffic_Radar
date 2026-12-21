import { Card } from "@/components/ui/card";
import type { NearAirportResponse } from "./types";

interface FlightDetailsProps {
  data: NearAirportResponse;
  locationFrom?: { lat?: number; lon?: number };
  locationTo?: { lat?: number; lon?: number };
}

export function FlightDetails({ data, locationFrom, locationTo }: FlightDetailsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="p-4 flex flex-col justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Kalkış Havaalanı</p>
          <p className="font-bold">
            {data?.from?.name || "Bilinmiyor"}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mt-2">
            Enlem: {locationFrom?.lat?.toFixed(4)}
          </p>
          <p className="text-xs text-muted-foreground">
            Boylam: {locationFrom?.lon?.toFixed(4)}
          </p>
        </div>
      </Card>

      <Card className="p-4 flex flex-col items-center justify-center bg-accent border-border">
        <p className="text-sm text-muted-foreground mb-1 font-medium">Uçuş Mesafe & Süre</p>
        <div className="flex items-baseline gap-1">
          <p className="text-2xl font-bold text-primary">
            {data?.greatCircleDistance?.km ? Math.round(data.greatCircleDistance.km) : "-"}
          </p>
          <span className="text-sm text-primary font-semibold">km</span>
        </div>
        {data?.greatCircleDistance?.nm && (
          <p className="text-xs text-muted-foreground font-medium">{Math.round(data.greatCircleDistance.nm)} nm</p>
        )}
        {data?.approxFlightTime && (
          <p className="text-sm bg-white border border-border px-2 py-1 rounded-md text-muted-foreground mt-2 font-medium">
            ⏱ {data.approxFlightTime}
          </p>
        )}
      </Card>

      <Card className="p-4 flex flex-col justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Varış Havaalanı</p>
          <p className="font-bold">{data?.to?.name || "Bilinmiyor"}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mt-2">
            Enlem: {locationTo?.lat?.toFixed(4)}
          </p>
          <p className="text-xs text-muted-foreground">
            Boylam: {locationTo?.lon?.toFixed(4)}
          </p>
        </div>
      </Card>
    </div>
  );
}
