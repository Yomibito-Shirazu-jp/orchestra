"use client"

import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useOrchestra, timeAgo } from "@/lib/store"
import { AgentAvatar, AgentInline } from "@/components/agent-identity"
import type { ViewId } from "@/components/app-shell"
import { Boxes, Gavel, MessageSquare, Users } from "lucide-react"

const KIND_COLOR: Record<string, string> = {
  progress: "text-chart-1",
  milestone: "text-chart-3",
  blocker: "text-destructive",
  handoff: "text-chart-2",
}

export function OverviewView({ onNavigate }: { onNavigate: (v: ViewId) => void }) {
  const { agents, projects, updates, councils } = useOrchestra()
  const agentById = (id: string) => agents.find((a) => a.id === id)
  const liveCouncils = councils.filter((c) => c.status !== "decided")
  const recent = [...updates].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6)

  const stats = [
    { label: "Active projects", value: projects.filter((p) => p.status !== "done").length, icon: Boxes },
    { label: "AI agents", value: agents.length, icon: Users },
    { label: "Open councils", value: liveCouncils.length, icon: Gavel },
    { label: "Shared updates", value: updates.length, icon: MessageSquare },
  ]

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Mission Control
        </h1>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          One conductor, many minds. Track every agent, project, and decision across your AI orchestra.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{s.label}</span>
                <Icon className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-2 text-3xl font-semibold tabular-nums">{s.value}</p>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Active projects
            </h2>
            <button
              onClick={() => onNavigate("projects")}
              className="text-xs text-primary hover:underline"
            >
              View all
            </button>
          </div>
          <div className="space-y-3">
            {projects
              .filter((p) => p.status !== "done")
              .map((p) => (
                <Card
                  key={p.id}
                  className="cursor-pointer p-4 transition-colors hover:border-primary/40"
                  onClick={() => onNavigate("projects")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{p.name}</p>
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                        {p.goal}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0 capitalize">
                      {p.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={p.progress} className="h-1.5" />
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {p.progress}%
                    </span>
                  </div>
                  <div className="mt-3 flex -space-x-2">
                    {p.agentIds.map((id) => {
                      const a = agentById(id)
                      return a ? <AgentAvatar key={id} agent={a} size="sm" /> : null
                    })}
                  </div>
                </Card>
              ))}
          </div>
        </section>

        <section className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Latest activity
          </h2>
          <Card className="divide-y divide-border p-0">
            {recent.map((u) => {
              const a = agentById(u.agentId)
              if (!a) return null
              return (
                <div key={u.id} className="flex gap-3 p-3.5">
                  <AgentAvatar agent={a} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm">
                      <span className="font-medium">{a.name}</span>{" "}
                      <span className={KIND_COLOR[u.kind]}>{u.kind}</span>
                    </p>
                    <p className="line-clamp-1 text-sm text-muted-foreground">
                      {u.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {timeAgo(u.createdAt)}
                    </p>
                  </div>
                </div>
              )
            })}
          </Card>

          {liveCouncils.length > 0 && (
            <Card
              className="cursor-pointer border-primary/30 bg-primary/5 p-4 transition-colors hover:border-primary/50"
              onClick={() => onNavigate("council")}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Gavel className="size-4" /> Council awaiting your ruling
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {liveCouncils[0].question}
              </p>
              <div className="mt-2 flex -space-x-2">
                {liveCouncils[0].participantIds.map((id) => {
                  const a = agentById(id)
                  return a ? <AgentAvatar key={id} agent={a} size="sm" /> : null
                })}
              </div>
            </Card>
          )}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          The ensemble
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <Card key={a.id} className="p-4">
              <AgentInline agent={a} size="lg" showRole />
              <p className="mt-3 font-mono text-[11px] text-muted-foreground">
                {a.model}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
