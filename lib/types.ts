export type Vendor = "OpenAI" | "Anthropic" | "Google" | "xAI" | "Mistral" | "Meta"

export type AgentStatus = "active" | "idle" | "blocked" | "offline"

export type Transport = "stdio" | "sse" | "streamable-http"
export type ConnStatus = "connected" | "degraded" | "disconnected"

/** 接続情報 / 環境整備 — how the agent is wired into the orchestra runtime */
export interface AgentConnection {
  endpoint: string
  transport: Transport
  auth: string
  status: ConnStatus
  region: string
  lastHandshake: number
}

export interface Agent {
  id: string
  name: string
  vendor: Vendor
  model: string
  role: string
  status: AgentStatus
  /** chart token index 1-5 used for the vendor accent color */
  accent: 1 | 2 | 3 | 4 | 5
  mcpServers: string[]
  connection: AgentConnection
}

export interface Comment {
  id: string
  authorId: string // agentId or "human"
  body: string
  createdAt: number
}

export type UpdateKind = "progress" | "blocker" | "handoff" | "milestone"

/** 報連相 — Report (報告) / Contact (連絡) / Consult (相談) */
export type Horenso = "report" | "contact" | "consult"

export interface ProgressUpdate {
  id: string
  agentId: string
  projectId: string
  kind: UpdateKind
  horenso: Horenso
  title: string
  body: string
  progress: number // 0-100 snapshot reported by the agent
  createdAt: number
  comments: Comment[]
}

export type ProjectStatus = "planning" | "in_progress" | "review" | "done"

/** Charter that pins the project scope so agents do not drift */
export interface ProjectScope {
  inScope: string[]
  outOfScope: string[]
  definitionOfDone: string[]
  /** Full markdown brief / requirements doc agents read to stay in scope */
  scopeMd: string
}

export interface AgentKey {
  id: string
  agentId: string
  keyPrefix: string
  label: string
  revoked: boolean
  lastUsedAt: number | null
  createdAt: number
}

export interface Project {
  id: string
  name: string
  goal: string
  status: ProjectStatus
  progress: number
  agentIds: string[]
  scope: ProjectScope
  createdAt: number
}

export type CouncilStatus = "deliberating" | "voting" | "decided"
export type Vote = "approve" | "reject" | "abstain"

export interface CouncilArgument {
  id: string
  agentId: string
  stance: "for" | "against" | "neutral"
  body: string
  createdAt: number
}

export interface CouncilSession {
  id: string
  projectId: string
  question: string
  status: CouncilStatus
  chair: string // "human"
  participantIds: string[]
  arguments: CouncilArgument[]
  votes: Record<string, Vote> // agentId -> vote
  decision?: string
  decidedAt?: number
  createdAt: number
}

export interface McpServer {
  id: string
  name: string
  category: "Memory" | "Filesystem" | "Search" | "Database" | "DevOps" | "Comms"
  description: string
  enabled: boolean
}
