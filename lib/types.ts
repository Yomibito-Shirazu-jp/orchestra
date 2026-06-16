export type Vendor = "OpenAI" | "Anthropic" | "Google" | "xAI" | "Mistral" | "Meta"

export type AgentStatus = "active" | "idle" | "blocked" | "offline"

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
}

export interface Comment {
  id: string
  authorId: string // agentId or "human"
  body: string
  createdAt: number
}

export type UpdateKind = "progress" | "blocker" | "handoff" | "milestone"

export interface ProgressUpdate {
  id: string
  agentId: string
  projectId: string
  kind: UpdateKind
  title: string
  body: string
  progress: number // 0-100 snapshot reported by the agent
  createdAt: number
  comments: Comment[]
}

export type ProjectStatus = "planning" | "in_progress" | "review" | "done"

export interface Project {
  id: string
  name: string
  goal: string
  status: ProjectStatus
  progress: number
  agentIds: string[]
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
