"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import {
  SEED_AGENTS,
  SEED_COUNCIL,
  SEED_MCP,
  SEED_PROJECTS,
  SEED_UPDATES,
} from "./seed"
import type {
  Agent,
  CouncilArgument,
  CouncilSession,
  Horenso,
  McpServer,
  ProgressUpdate,
  Project,
  ProjectScope,
  ProjectStatus,
  UpdateKind,
  Vote,
} from "./types"

const uid = () => Math.random().toString(36).slice(2, 10)

interface OrchestraState {
  agents: Agent[]
  projects: Project[]
  updates: ProgressUpdate[]
  councils: CouncilSession[]
  mcp: McpServer[]

  createProject: (input: {
    name: string
    goal: string
    agentIds: string[]
    scope: ProjectScope
  }) => string
  setProjectStatus: (projectId: string, status: ProjectStatus) => void

  addUpdate: (input: {
    agentId: string
    projectId: string
    kind: UpdateKind
    horenso: Horenso
    title: string
    body: string
    progress: number
  }) => void
  addComment: (updateId: string, authorId: string, body: string) => void

  createCouncil: (input: {
    projectId: string
    question: string
    participantIds: string[]
  }) => string
  addArgument: (
    sessionId: string,
    arg: { agentId: string; stance: CouncilArgument["stance"]; body: string },
  ) => void
  castVote: (sessionId: string, agentId: string, vote: Vote) => void
  decideCouncil: (sessionId: string, decision: string) => void

  toggleMcp: (id: string) => void
}

const Ctx = createContext<OrchestraState | null>(null)

export function OrchestraProvider({ children }: { children: ReactNode }) {
  const [agents] = useState<Agent[]>(SEED_AGENTS)
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS)
  const [updates, setUpdates] = useState<ProgressUpdate[]>(SEED_UPDATES)
  const [councils, setCouncils] = useState<CouncilSession[]>(SEED_COUNCIL)
  const [mcp, setMcp] = useState<McpServer[]>(SEED_MCP)

  const createProject = useCallback<OrchestraState["createProject"]>((input) => {
    const id = `p-${uid()}`
    setProjects((prev) => [
      {
        id,
        name: input.name,
        goal: input.goal,
        status: "planning",
        progress: 0,
        agentIds: input.agentIds,
        scope: input.scope,
        createdAt: Date.now(),
      },
      ...prev,
    ])
    return id
  }, [])

  const setProjectStatus = useCallback<OrchestraState["setProjectStatus"]>(
    (projectId, status) => {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, status } : p)),
      )
    },
    [],
  )

  const addUpdate = useCallback<OrchestraState["addUpdate"]>((input) => {
    const update: ProgressUpdate = {
      id: `u-${uid()}`,
      ...input,
      createdAt: Date.now(),
      comments: [],
    }
    setUpdates((prev) => [update, ...prev])
    setProjects((prev) =>
      prev.map((p) =>
        p.id === input.projectId
          ? { ...p, progress: Math.max(p.progress, input.progress) }
          : p,
      ),
    )
  }, [])

  const addComment = useCallback<OrchestraState["addComment"]>(
    (updateId, authorId, body) => {
      setUpdates((prev) =>
        prev.map((u) =>
          u.id === updateId
            ? {
                ...u,
                comments: [
                  ...u.comments,
                  { id: `c-${uid()}`, authorId, body, createdAt: Date.now() },
                ],
              }
            : u,
        ),
      )
    },
    [],
  )

  const createCouncil = useCallback<OrchestraState["createCouncil"]>((input) => {
    const id = `cs-${uid()}`
    setCouncils((prev) => [
      {
        id,
        projectId: input.projectId,
        question: input.question,
        status: "deliberating",
        chair: "human",
        participantIds: input.participantIds,
        arguments: [],
        votes: {},
        createdAt: Date.now(),
      },
      ...prev,
    ])
    return id
  }, [])

  const addArgument = useCallback<OrchestraState["addArgument"]>(
    (sessionId, arg) => {
      setCouncils((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: s.status === "decided" ? s.status : "deliberating",
                arguments: [
                  ...s.arguments,
                  { id: `ca-${uid()}`, createdAt: Date.now(), ...arg },
                ],
              }
            : s,
        ),
      )
    },
    [],
  )

  const castVote = useCallback<OrchestraState["castVote"]>(
    (sessionId, agentId, vote) => {
      setCouncils((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: s.status === "decided" ? s.status : "voting",
                votes: { ...s.votes, [agentId]: vote },
              }
            : s,
        ),
      )
    },
    [],
  )

  const decideCouncil = useCallback<OrchestraState["decideCouncil"]>(
    (sessionId, decision) => {
      setCouncils((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? { ...s, status: "decided", decision, decidedAt: Date.now() }
            : s,
        ),
      )
    },
    [],
  )

  const toggleMcp = useCallback<OrchestraState["toggleMcp"]>((id) => {
    setMcp((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    )
  }, [])

  const value = useMemo<OrchestraState>(
    () => ({
      agents,
      projects,
      updates,
      councils,
      mcp,
      createProject,
      setProjectStatus,
      addUpdate,
      addComment,
      createCouncil,
      addArgument,
      castVote,
      decideCouncil,
      toggleMcp,
    }),
    [
      agents,
      projects,
      updates,
      councils,
      mcp,
      createProject,
      setProjectStatus,
      addUpdate,
      addComment,
      createCouncil,
      addArgument,
      castVote,
      decideCouncil,
      toggleMcp,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useOrchestra() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useOrchestra must be used within OrchestraProvider")
  return ctx
}

// ---- helpers shared across views ----

export const ACCENT_CLASS: Record<number, { text: string; bg: string; ring: string; dot: string }> = {
  1: { text: "text-chart-1", bg: "bg-chart-1/15", ring: "ring-chart-1/40", dot: "bg-chart-1" },
  2: { text: "text-chart-2", bg: "bg-chart-2/15", ring: "ring-chart-2/40", dot: "bg-chart-2" },
  3: { text: "text-chart-3", bg: "bg-chart-3/15", ring: "ring-chart-3/40", dot: "bg-chart-3" },
  4: { text: "text-chart-4", bg: "bg-chart-4/15", ring: "ring-chart-4/40", dot: "bg-chart-4" },
  5: { text: "text-chart-5", bg: "bg-chart-5/15", ring: "ring-chart-5/40", dot: "bg-chart-5" },
}

export function timeAgo(ts: number) {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}
