"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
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
import type { CouncilArgument, Vote } from "@/lib/types"
import { AgentAvatar, AgentInline } from "@/components/agent-identity"
import { NewCouncilDialog } from "@/components/new-council-dialog"
import { Check, Gavel, Minus, ThumbsDown, ThumbsUp, X } from "lucide-react"

const STANCE_META: Record<CouncilArgument["stance"], { label: string; cls: string }> = {
  for: { label: "For", cls: "bg-chart-3/15 text-chart-3 ring-chart-3/30" },
  against: { label: "Against", cls: "bg-destructive/15 text-destructive ring-destructive/30" },
  neutral: { label: "Neutral", cls: "bg-chart-2/15 text-chart-2 ring-chart-2/30" },
}

const VOTE_ICON: Record<Vote, typeof ThumbsUp> = {
  approve: ThumbsUp,
  reject: ThumbsDown,
  abstain: Minus,
}

export function CouncilView() {
  const { councils } = useOrchestra()
  const sorted = [...councils].sort((a, b) => {
    const rank = (s: string) => (s === "decided" ? 1 : 0)
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status)
    return b.createdAt - a.createdAt
  })

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Council</h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Human-chaired deliberation (合議). Agents argue and vote — you cast the final ruling.
          </p>
        </div>
        <NewCouncilDialog />
      </header>

      <div className="space-y-5">
        {sorted.map((c) => (
          <CouncilCard key={c.id} sessionId={c.id} />
        ))}
      </div>
    </div>
  )
}

function CouncilCard({ sessionId }: { sessionId: string }) {
  const { councils, projects, agents, addArgument, castVote, decideCouncil } =
    useOrchestra()
  const session = councils.find((c) => c.id === sessionId)!
  const project = projects.find((p) => p.id === session.projectId)
  const participants = agents.filter((a) => session.participantIds.includes(a.id))
  const decided = session.status === "decided"

  const [argAgent, setArgAgent] = useState(session.participantIds[0] ?? "")
  const [argStance, setArgStance] = useState<CouncilArgument["stance"]>("for")
  const [argBody, setArgBody] = useState("")
  const [ruling, setRuling] = useState("")

  const tally = participants.reduce(
    (acc, a) => {
      const v = session.votes[a.id]
      if (v) acc[v] += 1
      return acc
    },
    { approve: 0, reject: 0, abstain: 0 } as Record<Vote, number>,
  )
  const votesCast = tally.approve + tally.reject + tally.abstain

  const postArg = () => {
    if (!argAgent || !argBody.trim()) return
    addArgument(sessionId, { agentId: argAgent, stance: argStance, body: argBody.trim() })
    setArgBody("")
  }

  const finalize = () => {
    if (!ruling.trim()) return
    decideCouncil(sessionId, ruling.trim())
    setRuling("")
  }

  const statusBadge = decided
    ? { label: "Decided", cls: "bg-chart-3/15 text-chart-3" }
    : session.status === "voting"
      ? { label: "Voting", cls: "bg-chart-2/15 text-chart-2" }
      : { label: "Deliberating", cls: "bg-primary/15 text-primary" }

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-border bg-card/60 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className={cn("border-0", statusBadge.cls)}>{statusBadge.label}</Badge>
          {project && (
            <span className="text-xs text-muted-foreground">{project.name}</span>
          )}
          <span className="ml-auto text-[11px] text-muted-foreground">
            {timeAgo(session.createdAt)}
          </span>
        </div>
        <h2 className="mt-2 text-lg font-medium text-balance">{session.question}</h2>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          {participants.map((a) => (
            <AgentInline key={a.id} agent={a} size="sm" />
          ))}
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-5">
        {/* Arguments */}
        <div className="space-y-3 p-5 lg:col-span-3 lg:border-r lg:border-border">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Deliberation
          </h3>
          <div className="space-y-3">
            {session.arguments.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No arguments yet. Let the agents make their case.
              </p>
            )}
            {session.arguments.map((arg) => {
              const a = agents.find((x) => x.id === arg.agentId)
              if (!a) return null
              const sm = STANCE_META[arg.stance]
              return (
                <div key={arg.id} className="flex items-start gap-3">
                  <AgentAvatar agent={a} size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{a.name}</span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                          sm.cls,
                        )}
                      >
                        {sm.label}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {timeAgo(arg.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground text-pretty">
                      {arg.body}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {!decided && (
            <div className="space-y-2 rounded-lg border border-border p-3">
              <div className="flex flex-wrap gap-2">
                <Select value={argAgent} onValueChange={(v) => setArgAgent(v ?? "")}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="As agent">
                      {(v) => participants.find((a) => a.id === v)?.name ?? "As agent"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {participants.map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={argStance}
                  onValueChange={(v) => setArgStance(v as CouncilArgument["stance"])}
                >
                  <SelectTrigger className="w-32 capitalize">
                    <SelectValue>{(v) => String(v)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="for">For</SelectItem>
                    <SelectItem value="against">Against</SelectItem>
                    <SelectItem value="neutral">Neutral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Input
                  value={argBody}
                  onChange={(e) => setArgBody(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && postArg()}
                  placeholder="State the argument…"
                />
                <Button onClick={postArg} disabled={!argAgent || !argBody.trim()}>
                  Add
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Votes + ruling */}
        <div className="space-y-4 p-5 lg:col-span-2">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Votes ({votesCast}/{participants.length})
            </h3>
            <div className="mt-3 space-y-2">
              {participants.map((a) => {
                const v = session.votes[a.id]
                return (
                  <div key={a.id} className="flex items-center gap-2">
                    <AgentAvatar agent={a} size="sm" />
                    <span className="flex-1 truncate text-sm">{a.name}</span>
                    {decided ? (
                      <VoteBadge vote={v} />
                    ) : (
                      <div className="flex gap-1">
                        <VoteButton
                          active={v === "approve"}
                          tone="approve"
                          onClick={() => castVote(sessionId, a.id, "approve")}
                        />
                        <VoteButton
                          active={v === "reject"}
                          tone="reject"
                          onClick={() => castVote(sessionId, a.id, "reject")}
                        />
                        <VoteButton
                          active={v === "abstain"}
                          tone="abstain"
                          onClick={() => castVote(sessionId, a.id, "abstain")}
                        />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <ThumbsUp className="size-3.5 text-chart-3" /> {tally.approve}
              </span>
              <span className="flex items-center gap-1">
                <ThumbsDown className="size-3.5 text-destructive" /> {tally.reject}
              </span>
              <span className="flex items-center gap-1">
                <Minus className="size-3.5" /> {tally.abstain}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <Gavel className="size-4" /> Chairman's ruling
            </div>
            {decided ? (
              <div className="mt-2">
                <p className="text-sm text-pretty">{session.decision}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Ruled {session.decidedAt ? timeAgo(session.decidedAt) : ""}
                </p>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                <Textarea
                  value={ruling}
                  onChange={(e) => setRuling(e.target.value)}
                  placeholder="As the human chair, record your final decision…"
                  rows={3}
                />
                <Button
                  className="w-full"
                  onClick={finalize}
                  disabled={!ruling.trim()}
                >
                  <Check className="size-4" /> Finalize decision
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

function VoteButton({
  active,
  tone,
  onClick,
}: {
  active: boolean
  tone: Vote
  onClick: () => void
}) {
  const Icon = VOTE_ICON[tone]
  const toneCls: Record<Vote, string> = {
    approve: "text-chart-3 hover:bg-chart-3/15 data-[on=true]:bg-chart-3/20",
    reject: "text-destructive hover:bg-destructive/15 data-[on=true]:bg-destructive/20",
    abstain: "text-muted-foreground hover:bg-accent data-[on=true]:bg-accent",
  }
  return (
    <button
      data-on={active}
      onClick={onClick}
      aria-label={tone}
      className={cn(
        "flex size-7 items-center justify-center rounded-md ring-1 ring-inset ring-border transition-colors",
        toneCls[tone],
      )}
    >
      <Icon className="size-3.5" />
    </button>
  )
}

function VoteBadge({ vote }: { vote?: Vote }) {
  if (!vote)
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <X className="size-3.5" /> no vote
      </span>
    )
  const Icon = VOTE_ICON[vote]
  const cls =
    vote === "approve"
      ? "text-chart-3"
      : vote === "reject"
        ? "text-destructive"
        : "text-muted-foreground"
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs capitalize", cls)}>
      <Icon className="size-3.5" /> {vote}
    </span>
  )
}
