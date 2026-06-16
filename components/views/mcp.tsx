"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useOrchestra } from "@/lib/store"
import type { McpServer } from "@/lib/types"
import {
  Brain,
  Database,
  FolderTree,
  GitBranch,
  MessageCircle,
  Search,
} from "lucide-react"

const CATEGORY_ICON: Record<McpServer["category"], typeof Brain> = {
  Memory: Brain,
  Filesystem: FolderTree,
  Search: Search,
  Database: Database,
  DevOps: GitBranch,
  Comms: MessageCircle,
}

export function McpView() {
  const { mcp, agents, toggleMcp } = useOrchestra()
  const usedBy = (id: string) => agents.filter((a) => a.mcpServers.includes(id))
  const enabledCount = mcp.filter((m) => m.enabled).length

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">MCP Servers</h1>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          Shared tools every agent can plug into — {enabledCount} of {mcp.length}{" "}
          enabled. Toggle a server to grant or revoke access across the orchestra.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {mcp.map((m) => {
          const Icon = CATEGORY_ICON[m.category]
          const consumers = usedBy(m.id)
          return (
            <Card key={m.id} className="p-5">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    m.enabled
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{m.name}</p>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {m.category}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground text-pretty">
                    {m.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {consumers.length === 0 ? (
                      <span className="text-xs text-muted-foreground">No agents</span>
                    ) : (
                      consumers.map((a) => (
                        <AvatarMini key={a.id} accent={a.accent} initials={a.name.slice(0, 2)} />
                      ))
                    )}
                  </div>
                  {consumers.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {consumers.length} agent{consumers.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>

                <button
                  role="switch"
                  aria-checked={m.enabled}
                  aria-label={`Toggle ${m.name}`}
                  onClick={() => toggleMcp(m.id)}
                  className={cn(
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                    m.enabled ? "bg-primary" : "bg-input",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block size-4 transform rounded-full bg-background shadow transition-transform",
                      m.enabled ? "translate-x-6" : "translate-x-1",
                    )}
                  />
                </button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function AvatarMini({ accent, initials }: { accent: number; initials: string }) {
  const map: Record<number, string> = {
    1: "bg-chart-1/20 text-chart-1 ring-chart-1/40",
    2: "bg-chart-2/20 text-chart-2 ring-chart-2/40",
    3: "bg-chart-3/20 text-chart-3 ring-chart-3/40",
    4: "bg-chart-4/20 text-chart-4 ring-chart-4/40",
    5: "bg-chart-5/20 text-chart-5 ring-chart-5/40",
  }
  return (
    <span
      className={cn(
        "flex size-6 items-center justify-center rounded-full text-[9px] font-semibold uppercase ring-1 ring-inset ring-card",
        map[accent],
      )}
    >
      {initials}
    </span>
  )
}
