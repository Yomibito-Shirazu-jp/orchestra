"use client"

import { cn } from "@/lib/utils"
import { useOrchestra } from "@/lib/store"
import {
  Activity,
  Boxes,
  Gavel,
  LayoutDashboard,
  Plug,
  Users,
} from "lucide-react"

export type ViewId = "overview" | "projects" | "council" | "agents" | "mcp"

const NAV: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: Boxes },
  { id: "council", label: "AI Council", icon: Gavel },
  { id: "agents", label: "Agents", icon: Users },
  { id: "mcp", label: "MCP Servers", icon: Plug },
]

export function AppShell({
  view,
  onViewChange,
  children,
}: {
  view: ViewId
  onViewChange: (v: ViewId) => void
  children: React.ReactNode
}) {
  const { agents, councils } = useOrchestra()
  const activeAgents = agents.filter((a) => a.status === "active").length
  const liveCouncils = councils.filter((c) => c.status !== "decided").length

  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Activity className="size-5" />
          </span>
          <div className="leading-tight">
            <p className="font-semibold tracking-tight">Orchestra</p>
            <p className="text-[11px] text-muted-foreground">Human + AI conductor</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 px-3 py-2">
          {NAV.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
                {item.id === "council" && liveCouncils > 0 && (
                  <span className="ml-auto rounded-full bg-primary/20 px-1.5 text-[11px] font-medium text-primary">
                    {liveCouncils}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="mt-auto m-3 rounded-lg border border-sidebar-border bg-card/50 p-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-chart-3 animate-pulse" />
            {activeAgents} agents active
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            You are the conductor. Agents act autonomously; you hold final say.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* mobile nav */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-border bg-sidebar px-2 py-2 md:hidden">
          {NAV.map((item) => {
            const Icon = item.icon
            const active = view === item.id
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs",
                  active
                    ? "bg-sidebar-accent text-foreground font-medium"
                    : "text-muted-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </button>
            )
          })}
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
