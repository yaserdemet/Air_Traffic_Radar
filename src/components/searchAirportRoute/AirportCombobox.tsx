import { useState, type Ref } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { loadAirports, searchAirports } from "@/components/frequencyAirport/airports";

const LIMIT = 50;

interface AirportComboboxProps {
  /** "Kalkış", "Varış" gibi; tek alanlı formlarda boş bırakılır. */
  label?: string;
  value: string;
  onChange: (icao: string) => void;
  disabled?: boolean;
  ref?: Ref<HTMLElement>;
}

export function AirportCombobox({ label, value, onChange, disabled, ref }: AirportComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const name = label ? `${label} havaalanı` : "Havaalanı";
  // Frekanslar sayfasıyla aynı sorgu anahtarı: liste bir kez indirilir.
  const { data: airports, isError } = useQuery({
    queryKey: ["frequencyAirports"],
    queryFn: loadAirports,
    staleTime: Infinity,
    // AeroDataBox sorguları ICAO koduyla yapılır; yerel kimlikli meydanları gösterme.
    select: (list) => list.filter((a) => /^[A-Z]{4}$/.test(a.icao)),
  });

  // Liste alınamazsa kod elle yazılabilsin.
  if (isError) {
    return (
      <Input
        ref={ref as Ref<HTMLInputElement>}
        aria-label={`${name} ICAO kodu`}
        placeholder={`${name} ICAO kodu`}
        className="uppercase"
        maxLength={4}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value.trim().toUpperCase())}
      />
    );
  }

  const selected = airports?.find((a) => a.icao === value);
  const matches = open ? searchAirports(airports ?? [], query).slice(0, LIMIT) : [];
  const typed = query.trim().toUpperCase();
  // Listede olmayan bir ICAO kodu da kullanılabilsin.
  const custom = /^[A-Z]{4}$/.test(typed) && !matches.some((a) => a.icao === typed);

  const pick = (icao: string) => {
    onChange(icao);
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label={`${name}: ${value ? `${value} ${selected?.name ?? ""}` : "seçilmedi"}`}
          className="w-full justify-start gap-2 bg-card font-normal shadow-none"
        >
          {value ? (
            <>
              <span className="font-display text-lg font-bold">{value}</span>
              <span className="truncate">{selected?.name}</span>
            </>
          ) : (
            <span className="text-muted-foreground">{name} seçin</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-72 p-0 shadow-none">
        <Command shouldFilter={false} label={`${name} ara`}>
          <CommandInput value={query} onValueChange={setQuery} placeholder="ICAO, IATA, şehir veya ad" />
          <CommandList>
            <CommandEmpty>{airports ? "Sonuç yok. Aramayı değiştirin." : "Havaalanları yükleniyor…"}</CommandEmpty>
            {matches.map((a, i) => (
              <CommandItem key={`${a.icao}-${i}`} value={`${a.icao}-${i}`} onSelect={() => pick(a.icao)} className="gap-3">
                <span className="w-14 shrink-0 font-display text-lg font-bold">{a.icao}</span>
                <span className="min-w-0">
                  <span className="block truncate">{a.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{a.city}</span>
                </span>
              </CommandItem>
            ))}
            {/* En sonda: "Oslo" yazıp Enter'a basınca uydurma kod değil havaalanı seçilsin. */}
            {custom && (
              <CommandItem value={typed} onSelect={() => pick(typed)}>
                {typed} kodunu kullan
              </CommandItem>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
