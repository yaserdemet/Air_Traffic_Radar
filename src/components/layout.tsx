import { useEffect, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { NAV } from "@/routes/nav"

/** Havacılık UTC (Zulu) saatiyle çalışır. */
function ZuluClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <time dateTime={now.toISOString()} className="ml-auto font-display text-xl font-bold tabular-nums">
      {now.toISOString().slice(11, 19)} UTC
    </time>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const title = NAV.flatMap((g) => g.items).find((i) => i.url === pathname)?.title ?? "ATC Scan"

  useEffect(() => {
    document.title = `${title} | ATC Scan`
  }, [title])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-card px-4">
          <SidebarTrigger className="-ml-1" />
          <span className="truncate font-semibold">{title}</span>
          <ZuluClock />
        </header>
        <div className="flex flex-1 flex-col gap-4 p-2 sm:p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
