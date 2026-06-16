"use client"

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react"
import useSWR from "swr"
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

interface Snapshot {
  agents: Agent[]
  projects: Project[]
  updates: ProgressUpdate[]
  councils: CouncilSession[]
  mcp: McpServer[]
}

const EMPTY: Snapshot = { agents: [], projects: [], updates: [], councils: [], mcp: [] }

const fetcher = (url: string) => fetch(url).then((r) => r.json())

async function rpc(action: string, payload: Record<string, unknown>) {
  const res = await fetch("/api/conductor", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, payload }),
  })
  if (!res.ok) throw new Error(`Action ${action} failed`)
  return res.json()
}

interface OrchestraState extends Snapshot {
  loading: boolean
  refresh: () => void

  createProject: (input: {
    name: string
    goal: string
    agentIds: string[]
    scope: ProjectScope
  }) => Promise<string>
  setProjectStatus: (projectId: string, status: ProjectStatus) => Promise<void>

  addUpdate: (input: {
    agentId: string
    projectId: string
    kind: UpdateKind
    horenso: Horenso
    title: string
    body: string
    progress: number
  }) => Promise<void>
  addComment: (updateId: string, authorId: string, body: string) => Promise<void>

  createCouncil: (input: {
    projectId: string
    question: string
    participantIds: string[]
  }) => Promise<string>
  addArgument: (
    sessionId: string,
    arg: { agentId: string; stance: CouncilArgument["stance"]; body: string },
  ) => Promise<void>
  castVote: (sessionId: string, agentId: string, vote: Vote) => Promise<void>
  decideCouncil: (sessionId: string, decision: string) => Promise<void>

  toggleMcp: (id: string) => Promise<void>
}

const Ctx = createContext<OrchestraState | null>(null)

export function OrchestraProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, mutate } = useSWR<Snapshot>("/api/state", fetcher, {
    refreshInterval: 5000,
    fallbackData: EMPTY,
    revalidateOnFocus: true,
  })

  const snap = data ?? EMPTY

  const refresh = useCallback(() => {
    void mutate()
  }, [mutate])

  const createProject = useCallback<OrchestraState["createProject"]>(
    async (input) => {
      const { project } = await rpc("createProject", {
        name: input.name,
        goal: input.goal,
        agentIds: input.agentIds,
        inScope: input.scope.inScope,
        outOfScope: input.scope.outOfScope,
        definitionOfDone: input.scope.definitionOfDone,
        scopeMd: input.scope.scopeMd,
      })
      await mutate()
      return project?.id ?? ""
    },
    [mutate],
  )

  const setProjectStatus = useCallback<OrchestraState["setProjectStatus"]>(
    async (projectId, status) => {
      await rpc("setProjectStatus", { projectId, status })
      await mutate()
    },
    [mutate],
  )

  const addUpdate = useCallback<OrchestraState["addUpdate"]>(
    async (input) => {
      await rpc("addUpdate", { ...input })
      await mutate()
    },
    [mutate],
  )

  const addComment = useCallback<OrchestraState["addComment"]>(
    async (updateId, authorId, body) => {
      await rpc("addComment", { updateId, authorId, body })
      await mutate()
    },
    [mutate],
  )

  const createCouncil = useCallback<OrchestraState["createCouncil"]>(
    async (input) => {
      const { council } = await rpc("createCouncil", {
        projectId: input.projectId,
        question: input.question,
        agentIds: input.participantIds,
      })
      await mutate()
      return council?.id ?? ""
    },
    [mutate],
  )

  const addArgument = useCallback<OrchestraState["addArgument"]>(
    async (sessionId, arg) => {
      await rpc("addArgument", { councilId: sessionId, ...arg })
      await mutate()
    },
    [mutate],
  )

  const castVote = useCallback<OrchestraState["castVote"]>(
    async (sessionId, agentId, vote) => {
      await rpc("castVote", { councilId: sessionId, agentId, choice: vote })
      await mutate()
    },
    [mutate],
  )

  const decideCouncil = useCallback<OrchestraState["decideCouncil"]>(
    async (sessionId, decision) => {
      await rpc("finalizeCouncil", { councilId: sessionId, ruling: decision })
      await mutate()
    },
    [mutate],
  )

  const toggleMcp = useCallback<OrchestraState["toggleMcp"]>(
    async (id) => {
      const current = snap.mcp.find((m) => m.id === id)
      await rpc("setMcpEnabled", { mcpId: id, enabled: !current?.enabled })
      await mutate()
    },
    [mutate, snap.mcp],
  )

  const value = useMemo<OrchestraState>(
    () => ({
      agents: snap.agents,
      projects: snap.projects,
      updates: snap.updates,
      councils: snap.councils,
      mcp: snap.mcp,
      loading: isLoading,
      refresh,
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
      snap,
      isLoading,
      refresh,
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
  if (!ts) return "—"
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}
