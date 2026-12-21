import MapFrequency from "@/components/frequencyAirport/MapFrequency";
import { PageHeader } from "@/components/PageHeader";

export default function FrequenciesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 p-2 sm:p-4">
      <PageHeader
        title="Kule frekansları"
        description="Havaalanını arayın, kule ve yaklaşma frekanslarını görün."
      />
      <MapFrequency />
    </div>
  );
}
