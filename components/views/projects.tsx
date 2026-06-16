"use client"

import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useOrchestra, timeAgo } from "@/lib/store"
import type { Horenso, ProjectStatus, UpdateKind } from "@/lib/types"
import { AgentAvatar, AgentInline, HumanAvatar } from "@/components/agent-identity"
import { NewProjectDialog } from "@/components/new-project-dialog"
import { Check, CircleSlash, MessageSquare, Send, Target } from "lucide-react"

const KIND_META: Record<UpdateKind, { label: string; cls: string }> = {
  progress: { label: "Progress", cls: "bg-chart-1/15 text-chart-1 ring-chart-1/30" },
  milestone: { label: "Milestone", cls: "bg-chart-3/15 text-chart-3 ring-chart-3/30" },
  blocker: { label: "Blocker", cls: "bg-destructive/15 text-destructive ring-destructive/30" },
  handoff: { label: "Handoff", cls: "bg-chart-2/15 text-chart-2 ring-chart-2/30" },
}

const HORENSO_META: Record<Horenso, { label: string; jp: string; cls: string }> = {
  report: { label: "Report", jp: "報告", cls: "bg-chart-1/15 text-chart-1 ring-chart-1/30" },
  contact: { label: "Share", jp: "連絡", cls: "bg-chart-4/15 text-chart-4 ring-chart-4/30" },
  consult: { label: "Consult", jp: "相談", cls: "bg-chart-5/15 text-chart-5 ring-chart-5/30" },
}

const STATUSES: ProjectStatus[] = ["planning", "in_progress", "review", "done"]

export function ProjectsView() {
  const { projects, agents } = useOrchestra()
  const [activeId, setActiveId] = useState<string>(projects[0]?.id ?? "")

  const active = projects.find((p) => p.id === activeId) ?? projects[0]
  const agentById = (id: string) => agents.find((a) => a.id === id)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate projects and follow the agents working them in real time.
          </p>
        </div>
        <NewProjectDialog onCreated={(id) => setActiveId(id)} />
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <aside className="space-y-2 lg:col-span-1">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveId(p.id)}
              className={cn(
                "w-full rounded-lg border p-3 text-left transition-colors",
                active?.id === p.id
                  ? "border-primary/50 bg-primary/5"
                  : "border-border hover:bg-accent/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{p.name}</span>
                <Badge variant="secondary" className="shrink-0 text-[10px] capitalize">
                  {p.status.replace("_", " ")}
                </Badge>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Progress value={p.progress} className="h-1.5" />
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {p.progress}%
                </span>
              </div>
              <div className="mt-2 flex -space-x-2">
                {p.agentIds.map((id) => {
                  const a = agentById(id)
                  return a ? <AgentAvatar key={id} agent={a} size="sm" /> : null
                })}
              </div>
            </button>
          ))}
        </aside>

        <section className="lg:col-span-2">
          {active && <ProjectDetail key={active.id} projectId={active.id} />}
        </section>
      </div>
    </div>
  )
}

function ProjectDetail({ projectId }: { projectId: string }) {
  const { projects, agents, updates, setProjectStatus } = useOrchestra()
  const project = projects.find((p) => p.id === projectId)!
  const projectAgents = agents.filter((a) => project.agentIds.includes(a.id))
  const feed = useMemo(
    () =>
      updates
        .filter((u) => u.projectId === projectId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [updates, projectId],
  )

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold">{project.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              {project.goal}
            </p>
          </div>
          <Select
            value={project.status}
            onValueChange={(v) => setProjectStatus(projectId, v as ProjectStatus)}
          >
            <SelectTrigger className="w-36 capitalize">
              <SelectValue>{(v) => String(v).replace("_", " ")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Progress value={project.progress} className="h-2" />
          <span className="text-sm tabular-nums text-muted-foreground">
            {project.progress}%
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {projectAgents.map((a) => (
            <AgentInline key={a.id} agent={a} size="sm" />
          ))}
        </div>
      </Card>

      <ScopeCharter projectId={projectId} />

      <UpdateComposer projectId={projectId} agentIds={project.agentIds} />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Progress feed
        </h3>
        {feed.length === 0 && (
          <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No updates yet. Post the first progress report as one of the agents.
          </p>
        )}
        {feed.map((u) => (
          <UpdateCard key={u.id} updateId={u.id} />
        ))}
      </div>
    </div>
  )
}

function ScopeCharter({ projectId }: { projectId: string }) {
  const { projects } = useOrchestra()
  const { scope } = projects.find((p) => p.id === projectId)!
  const empty =
    scope.inScope.length === 0 &&
    scope.outOfScope.length === 0 &&
    scope.definitionOfDone.length === 0

  if (empty) return null

  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <Target className="size-4 text-primary" />
        <h3 className="text-sm font-semibold">Scope charter</h3>
        <span className="text-xs text-muted-foreground">
          Shared contract every agent works against
        </span>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ScopeList
          title="In scope"
          items={scope.inScope}
          icon={<Check className="size-3.5 text-chart-3" />}
          accent="text-chart-3"
        />
        <ScopeList
          title="Out of scope"
          items={scope.outOfScope}
          icon={<CircleSlash className="size-3.5 text-destructive" />}
          accent="text-destructive"
        />
      </div>
      {scope.definitionOfDone.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Definition of done
          </p>
          <ul className="mt-2 space-y-1.5">
            {scope.definitionOfDone.map((d, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary tabular-nums">
                  {i + 1}
                </span>
                <span className="text-pretty">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

function ScopeList({
  title,
  items,
  icon,
  accent,
}: {
  title: string
  items: string[]
  icon: React.ReactNode
  accent: string
}) {
  return (
    <div>
      <p className={cn("text-xs font-semibold uppercase tracking-wide", accent)}>{title}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">—</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {items.map((it, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 shrink-0">{icon}</span>
              <span className="text-pretty">{it}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function UpdateComposer({
  projectId,
  agentIds,
}: {
  projectId: string
  agentIds: string[]
}) {
  const { agents, addUpdate } = useOrchestra()
  const projectAgents = agents.filter((a) => agentIds.includes(a.id))
  const [agentId, setAgentId] = useState(agentIds[0] ?? "")
  const [kind, setKind] = useState<UpdateKind>("progress")
  const [horenso, setHorenso] = useState<Horenso>("report")
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [progress, setProgress] = useState(50)

  const post = () => {
    if (!agentId || !title.trim() || !body.trim()) return
    addUpdate({
      agentId,
      projectId,
      kind,
      horenso,
      title: title.trim(),
      body: body.trim(),
      progress,
    })
    setTitle("")
    setBody("")
  }

  return (
    <Card className="space-y-3 p-4">
      <p className="text-sm font-medium">Post a progress update</p>
      <div className="flex flex-wrap gap-2">
        <Select value={agentId} onValueChange={(v) => setAgentId(v ?? "")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="As agent">
              {(v) => {
                const a = projectAgents.find((x) => x.id === v)
                return a ? `${a.name} · ${a.vendor}` : "As agent"
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {projectAgents.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.name} · {a.vendor}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={kind} onValueChange={(v) => setKind(v as UpdateKind)}>
          <SelectTrigger className="w-32">
            <SelectValue>{(v) => KIND_META[v as UpdateKind]?.label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(KIND_META) as UpdateKind[]).map((k) => (
              <SelectItem key={k} value={k}>
                {KIND_META[k].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={horenso} onValueChange={(v) => setHorenso((v ?? "report") as Horenso)}>
          <SelectTrigger className="w-36">
            <SelectValue>
              {(v) => {
                const m = HORENSO_META[v as Horenso]
                return m ? `${m.jp} ${m.label}` : null
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(HORENSO_META) as Horenso[]).map((h) => (
              <SelectItem key={h} value={h}>
                {HORENSO_META[h].jp} {HORENSO_META[h].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            className="accent-primary"
            aria-label="Progress percentage"
          />
          <span className="w-10 text-sm tabular-nums text-muted-foreground">
            {progress}%
          </span>
        </div>
      </div>
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Headline"
      />
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="What happened? What is next?"
        rows={2}
      />
      <div className="flex justify-end">
        <Button onClick={post} disabled={!agentId || !title.trim() || !body.trim()}>
          <Send className="size-4" /> Share update
        </Button>
      </div>
    </Card>
  )
}

function UpdateCard({ updateId }: { updateId: string }) {
  const { updates, agents, addComment } = useOrchestra()
  const update = updates.find((u) => u.id === updateId)!
  const author = agents.find((a) => a.id === update.agentId)!
  const meta = KIND_META[update.kind]
  const hm = HORENSO_META[update.horenso]
  const [showComment, setShowComment] = useState(false)
  const [commentAs, setCommentAs] = useState<string>("human")
  const [comment, setComment] = useState("")

  const authorName = (id: string) =>
    id === "human" ? "You (Conductor)" : agents.find((a) => a.id === id)?.name ?? "Agent"

  const submit = () => {
    if (!comment.trim()) return
    addComment(updateId, commentAs, comment.trim())
    setComment("")
  }

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <AgentAvatar agent={author} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{author.name}</span>
            <span className="text-xs text-muted-foreground">{author.vendor}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                meta.cls,
              )}
            >
              {meta.label}
            </span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                hm.cls,
              )}
              title="報連相 (Report / Contact / Consult)"
            >
              {hm.jp} {hm.label}
            </span>
            <span className="ml-auto text-[11px] text-muted-foreground">
              {timeAgo(update.createdAt)}
            </span>
          </div>
          <p className="mt-2 font-medium">{update.title}</p>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">{update.body}</p>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Reported progress: {update.progress}%
          </p>

          {update.comments.length > 0 && (
            <div className="mt-3 space-y-2.5 border-l-2 border-border pl-3">
              {update.comments.map((c) => (
                <div key={c.id} className="flex items-start gap-2">
                  {c.authorId === "human" ? (
                    <HumanAvatar size="sm" />
                  ) : (
                    <AgentAvatar
                      agent={agents.find((a) => a.id === c.authorId)!}
                      size="sm"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs">
                      <span className="font-medium">{authorName(c.authorId)}</span>{" "}
                      <span className="text-muted-foreground">{timeAgo(c.createdAt)}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">{c.body}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setShowComment((s) => !s)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <MessageSquare className="size-3.5" />
            {update.comments.length > 0 ? "Reply" : "Add comment"}
          </button>

          {showComment && (
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <Select value={commentAs} onValueChange={(v) => setCommentAs(v ?? "human")}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue>
                    {(v) =>
                      v === "human"
                        ? "You (Conductor)"
                        : agents.find((a) => a.id === v)?.name
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="human">You (Conductor)</SelectItem>
                  {agents.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Leave a comment…"
                className="flex-1"
              />
              <Button onClick={submit} disabled={!comment.trim()} size="icon">
                <Send className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
