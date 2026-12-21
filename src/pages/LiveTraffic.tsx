import React, { useState, useMemo } from "react";
import { useFlight, type OpenSkyState } from "@/hooks/useFlight";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/PaginationControls";
import { 
  PlaneTakeoff, 
  PlaneLanding,
  ArrowUpDown,
  AlertCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

function mapState(state: OpenSkyState) {
  return {
    icao24: state[0],
    callsign: state[1]?.trim(),
    originCountry: state[2],
    baroAltitude: state[7],
    onGround: state[8],
    velocity: state[9],
    geoAltitude: state[13],
    squawk: state[14],
  };
}

type TrafficRow = ReturnType<typeof mapState>;

export default function HistoryPage() {
  const { data: flights, isLoading, isError, error } = useFlight({
    select: (data) => data.states?.map(mapState) ?? [],
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState<"baroAltitude" | "velocity" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);

  // Filter and Sort Logic
  const filteredFlights = useMemo(() => {
    if (!flights) return [];
    
    let result = [...flights];

    // Search
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter((flight) => 
        flight.callsign?.toLowerCase().includes(lowerSearch) ||
        flight.originCountry?.toLowerCase().includes(lowerSearch) ||
        flight.icao24?.toLowerCase().includes(lowerSearch)
      );
    }

    // Sort
    if (sortBy && sortOrder) {
      result.sort((a, b) => {
        const valA = a[sortBy] ?? 0;
        const valB = b[sortBy] ?? 0;
        return sortOrder === "asc" ? valA - valB : valB - valA;
      });
    }

    return result;
  }, [flights, searchTerm, sortBy, sortOrder]);

  // Pagination Logic
  const totalItems = filteredFlights.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  // Veri yenilenince kayıt azalırsa boş sayfada kalınmasın.
  const page = Math.min(currentPage, totalPages);
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedFlights = filteredFlights.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  const toggleSort = (key: "baroAltitude" | "velocity") => {
    if (sortBy === key) {
      if (sortOrder === "asc") setSortOrder("desc");
      else if (sortOrder === "desc") {
        setSortOrder(null);
        setSortBy(null);
      }
    } else {
      setSortBy(key);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };
  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-400 mx-auto">
      <PageHeader title="Canlı trafik" description="OpenSky Network anlık verisi, 30 saniyede bir yenilenir.">
        <Input
          aria-label="Çağrı kodu, ülke veya ICAO24 ara"
          placeholder="Çağrı kodu veya ülke ara"
          value={searchTerm}
          onChange={handleSearch}
          className="bg-card md:w-72"
        />
      </PageHeader>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-24 bg-muted/5 rounded-sm border border-dashed border-border">
          <div className="animate-spin h-8 w-8 border-2 border-border border-t-transparent rounded-full mb-4" />
          <p className="text-muted-foreground text-sm font-medium">Küresel uçuş verileri senkronize ediliyor...</p>
        </div>
      )}
      
      {isError && (
        <div className="p-8 bg-red-50/30 text-red-500 rounded-sm border border-red-100/50 flex flex-col items-center gap-3">
          <AlertCircle className="w-10 h-10 opacity-30" />
          <p className="font-semibold text-lg">Veri akışında bir aksaklık oluştu.</p>
          <p className="text-xs opacity-70">{error?.message}</p>
        </div>
      )}
      
      {flights && (
        <div className="border border-border bg-card rounded-sm overflow-hidden transition-all">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/10 border-b border-border">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-35 font-semibold text-xs tracking-wider text-muted-foreground">Çağrı Kodu</TableHead>
                  <TableHead className="min-w-37.5 font-semibold text-xs tracking-wider text-muted-foreground">Ülke</TableHead>
                  <TableHead className="text-right font-semibold text-xs tracking-wider text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => toggleSort("baroAltitude")}
                      className={cn(
                        "flex w-full items-center justify-end gap-1 cursor-pointer select-none transition-colors hover:text-blue-400",
                        sortBy === "baroAltitude" && "text-blue-500/80"
                      )}
                    >
                      İrtifa
                      <ArrowUpDown className={cn(
                        "w-3 h-3 transition-transform",
                        sortBy === "baroAltitude" && sortOrder === "asc" && "rotate-180",
                        sortBy !== "baroAltitude" && "text-muted-foreground/30"
                      )} />
                    </button>
                  </TableHead>
                  <TableHead className="text-right font-semibold text-xs tracking-wider text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => toggleSort("velocity")}
                      className={cn(
                        "flex w-full items-center justify-end gap-1 cursor-pointer select-none transition-colors hover:text-blue-400",
                        sortBy === "velocity" && "text-blue-500/80"
                      )}
                    >
                      Hız
                      <ArrowUpDown className={cn(
                        "w-3 h-3 transition-transform",
                        sortBy === "velocity" && sortOrder === "asc" && "rotate-180",
                        sortBy !== "velocity" && "text-muted-foreground/30"
                      )} />
                    </button>
                  </TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider text-muted-foreground">Durum</TableHead>
                  <TableHead className="font-semibold text-xs tracking-wider text-muted-foreground">Özellikler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedFlights.map((flight: TrafficRow) => (
                  <TableRow key={flight.icao24} className="hover:bg-muted/10 transition-colors border-b border-border">
                    <TableCell className="font-mono">
                      <div className="flex flex-col">
                        <span className="font-semibold text-primary text-lg tracking-tighter">
                          {flight.callsign || "——"}
                        </span>
                        <span className="text-xs text-muted-foreground font-medium">
                           {flight.icao24}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-[13px] text-foreground">
                      {flight.originCountry}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {flight.baroAltitude !== null ? (
                        <div className="flex flex-col items-end">
                          <span className="text-sm text-foreground">{Math.round(flight.baroAltitude).toLocaleString()} m</span>
                          <span className="text-xs text-muted-foreground font-light">baro</span>
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-xs font-normal border-border text-muted-foreground lowercase">veri yok</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-semibold text-foreground">{flight.velocity ? Math.round(flight.velocity) : "0"} <span className="text-xs font-normal opacity-50 lowercase tracking-tighter">m/s</span></span>
                        <span className="text-xs text-muted-foreground font-light">{Math.round((flight.velocity || 0) * 3.6)} km/h</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {flight.onGround ? (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50/50 text-green-600/80 border border-green-100/50 w-fit">
                          <PlaneLanding className="w-3.5 h-3.5 opacity-60" />
                          <span className="text-xs font-semibold tracking-tight">YERDE</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent text-primary border border-border w-fit">
                          <PlaneTakeoff className="w-3.5 h-3.5 opacity-60" />
                          <span className="text-xs font-semibold tracking-tight">HAVADA</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {flight.squawk && (
                          <Badge variant="outline" className="font-mono bg-accent border-border text-primary text-xs font-medium">
                            S: {flight.squawk}
                          </Badge>
                        )}
                        {flight.geoAltitude && (
                          <Badge variant="secondary" className="text-xs font-medium opacity-60 bg-muted">
                            G: {Math.round(flight.geoAltitude)}m
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {filteredFlights.length === 0 && !isLoading && (
              <div className="p-20 text-center text-muted-foreground bg-muted/5">
                <p className="text-lg font-medium">Arama kriterlerine uygun sonuç bulunamadı.</p>
                <p className="text-sm font-light mt-1">Lütfen farklı bir anahtar kelime deneyin.</p>
              </div>
            )}
          </div>
          
          <PaginationControls
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            currentPage={page}
            onPageChange={handlePageChange}
            className="px-6 py-4 bg-muted border-t border-border justify-between"
          />
        </div>
      )}
    </div>
  );
}
