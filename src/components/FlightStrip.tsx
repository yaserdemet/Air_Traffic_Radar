import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StripTone = "departure" | "arrival" | "emergency" | "neutral";

const TONE: Record<StripTone, string> = {
  departure: "border-l-primary",
  arrival: "border-l-arrival",
  emergency: "border-l-destructive",
  neutral: "border-l-input",
};

export interface StripCell {
  label: string;
  value: ReactNode;
}

/** Kuledeki kâğıt uçuş şeridi: renkli tutucu, büyük çağrı kodu, çizgiyle ayrılmış kutular. */
export function FlightStrip({
  tone,
  title,
  subtitle,
  cells,
  action,
}: {
  tone: StripTone;
  title: ReactNode;
  subtitle?: ReactNode;
  cells: StripCell[];
  action?: ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex flex-wrap items-stretch border border-l-[10px] bg-card md:flex-nowrap",
        TONE[tone],
      )}
    >
      <div className="flex w-full flex-col justify-center border-b px-3 py-2 md:w-52 md:shrink-0 md:border-r md:border-b-0">
        <span className="truncate font-display text-2xl font-bold leading-none">{title}</span>
        {subtitle && <span className="truncate text-sm text-muted-foreground">{subtitle}</span>}
      </div>
      <dl className="grid min-w-0 flex-1 basis-full grid-cols-2 md:basis-0 sm:grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))]">
        {cells.map((cell) => (
          <div key={cell.label} className="min-w-0 border-r px-3 py-1.5 last:border-r-0">
            <dt className="text-xs text-muted-foreground">{cell.label}</dt>
            <dd className="truncate font-semibold tabular-nums">{cell.value}</dd>
          </div>
        ))}
      </dl>
      {action && <div className="flex items-center border-t px-2 py-1 max-md:w-full md:border-t-0">{action}</div>}
    </li>
  );
}
