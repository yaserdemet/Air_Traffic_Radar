import { Button } from "@/components/ui/button";

export function ErrorView({ error, reset }: { error: unknown; reset?: () => void }) {
  // Teknik ayrıntı yalnızca geliştirmede gösterilir.
  const detail = import.meta.env.DEV && error instanceof Error ? error.message : "";

  return (
    <main className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4 border border-l-[10px] border-l-destructive bg-card p-6">
        <h1 className="text-2xl font-bold">Sayfa açılamadı</h1>
        <p>Sayfayı yeniden yükleyin. Sorun sürerse panoya dönün.</p>
        {detail && <p className="break-all text-sm text-muted-foreground">{detail}</p>}
        <div className="flex gap-2">
          <Button onClick={reset ?? (() => window.location.reload())}>Yeniden dene</Button>
          <Button variant="outline" onClick={() => window.location.assign("/")}>Panoya dön</Button>
        </div>
      </div>
    </main>
  );
}
