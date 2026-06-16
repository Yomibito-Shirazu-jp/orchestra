"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useOrchestra } from "@/lib/store"
import { AgentAvatar, STATUS_LABEL } from "@/components/agent-identity"
import type { Vendor } from "@/lib/types"

const VENDOR_COUNT = (vendors: Vendor[]) => new Set(vendors).size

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
