"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useOrchestra, timeAgo } from "@/lib/store"
import { AgentAvatar, STATUS_LABEL } from "@/components/agent-identity"
import type { ConnStatus, Vendor } from "@/lib/types"
import { Plug } from "lucide-react"

const VENDOR_COUNT = (vendors: Vendor[]) => new Set(vendors).size

const CONN_META: Record<ConnStatus, { label: string; dot: string; text: string }> = {
  connected: { label: "Connected", dot: "bg-chart-3", text: "text-chart-3" },
  degraded: { label: "Degraded", dot: "bg-chart-4", text: "text-chart-4" },
  disconnected: { label: "Disconnected", dot: "bg-destructive", text: "text-destructive" },
}

export function AgentsView() {
  const { agents, projects, updates, mcp } = useOrchestra()

  const projectsFor = (agentId: string) =>
    projects.filter((p) => p.agentIds.includes(agentId))
  const updatesFor = (agentId: string) =>
    updates.filter((u) => u.agentId === agentId).length
  const mcpName = (id: string) => mcp.find((m) => m.id === id)?.name ?? id

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Agents</h1>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          {agents.length} agents across {VENDOR_COUNT(agents.map((a) => a.vendor))}{" "}
          vendors, organized into one workforce.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {agents.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex items-start gap-3">
              <AgentAvatar agent={a} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-lg font-medium">{a.name}</p>
                  <Badge variant="secondary" className="shrink-0">
                    {STATUS_LABEL[a.status]}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{a.role}</p>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  {a.vendor} · {a.model}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3">
              <Stat label="Projects" value={projectsFor(a.id).length} />
              <Stat label="Updates shared" value={updatesFor(a.id)} />
            </div>

            <div className="mt-3">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                Connected MCP
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {a.mcpServers.map((id) => (
                  <span
                    key={id}
                    className="rounded-md bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground"
                  >
                    {mcpName(id)}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-border bg-muted/30 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <Plug className="size-3.5" /> Connection
                </p>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[11px] font-medium",
                    CONN_META[a.connection.status].text,
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      CONN_META[a.connection.status].dot,
                    )}
                  />
                  {CONN_META[a.connection.status].label}
                </span>
              </div>
              <p className="mt-2 truncate font-mono text-[11px] text-foreground" title={a.connection.endpoint}>
                {a.connection.endpoint}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                <ConnRow label="Transport" value={a.connection.transport} />
                <ConnRow label="Region" value={a.connection.region} />
                <ConnRow label="Auth" value={a.connection.auth} />
                <ConnRow label="Handshake" value={timeAgo(a.connection.lastHandshake)} />
              </dl>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function ConnRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="truncate font-medium text-foreground" title={value}>
        {value}
      </dd>
    </div>
  )
}
