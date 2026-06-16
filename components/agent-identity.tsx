"use client"

import { cn } from "@/lib/utils"
import { ACCENT_CLASS } from "@/lib/store"
import type { Agent } from "@/lib/types"

const STATUS_LABEL: Record<Agent["status"], string> = {
  active: "Active",
  idle: "Idle",
  blocked: "Blocked",
  offline: "Offline",
}

const STATUS_DOT: Record<Agent["status"], string> = {
  active: "bg-chart-3",
  idle: "bg-muted-foreground",
  blocked: "bg-destructive",
  offline: "bg-muted-foreground/40",
}

export function AgentAvatar({
  agent,
  size = "md",
}: {
  agent: Agent
  size?: "sm" | "md" | "lg"
}) {
  const accent = ACCENT_CLASS[agent.accent]
  const dim =
    size === "sm" ? "size-7 text-xs" : size === "lg" ? "size-11 text-base" : "size-9 text-sm"
  const initials = agent.name.slice(0, 2).toUpperCase()
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center rounded-full font-semibold ring-1 ring-inset",
        accent.bg,
        accent.text,
        accent.ring,
        dim,
      )}
      aria-hidden
    >
      {initials}
      <span
        className={cn(
          "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-card",
          STATUS_DOT[agent.status],
        )}
      />
    </span>
  )
}

export function HumanAvatar({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dim =
    size === "sm" ? "size-7 text-xs" : size === "lg" ? "size-11 text-base" : "size-9 text-sm"
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold ring-1 ring-inset ring-primary/40",
        dim,
      )}
      aria-hidden
    >
      YOU
    </span>
  )
}

export function AgentInline({
  agent,
  size = "md",
  showRole = false,
}: {
  agent: Agent
  size?: "sm" | "md" | "lg"
  showRole?: boolean
}) {
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <AgentAvatar agent={agent} size={size} />
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          <span className="truncate font-medium text-foreground">{agent.name}</span>
          <span className="text-[11px] text-muted-foreground">{agent.vendor}</span>
        </span>
        {showRole && (
          <span className="block truncate text-xs text-muted-foreground">
            {agent.role} · {STATUS_LABEL[agent.status]}
          </span>
        )}
      </span>
    </span>
  )
}

export { STATUS_LABEL }
