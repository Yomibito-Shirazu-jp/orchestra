import type {
  Agent,
  AgentKey,
  CouncilArgument,
  CouncilSession,
  McpServer,
  ProgressUpdate,
  Project,
  Vote,
} from "@/lib/types"
import type {
  agentKeys,
  agents,
  comments,
  councilArguments,
  councils,
  councilVotes,
  mcpServers,
  projects,
  updates,
} from "./schema"

type AgentRow = typeof agents.$inferSelect
type ProjectRow = typeof projects.$inferSelect
type UpdateRow = typeof updates.$inferSelect
type CommentRow = typeof comments.$inferSelect
type CouncilRow = typeof councils.$inferSelect
type ArgumentRow = typeof councilArguments.$inferSelect
type VoteRow = typeof councilVotes.$inferSelect
type McpRow = typeof mcpServers.$inferSelect
type KeyRow = typeof agentKeys.$inferSelect

const ms = (d: Date | null) => (d ? d.getTime() : null)

export function mapAgent(r: AgentRow): Agent {
  return {
    id: r.id,
    name: r.name,
    vendor: r.vendor as Agent["vendor"],
    model: r.model,
    role: r.role,
    status: r.status as Agent["status"],
    accent: r.accent as Agent["accent"],
    mcpServers: r.mcpServers ?? [],
    connection: {
      endpoint: r.connEndpoint,
      transport: r.connTransport as Agent["connection"]["transport"],
      auth: r.connAuth,
      status: r.connStatus as Agent["connection"]["status"],
      region: r.connRegion,
      lastHandshake: ms(r.lastHandshake) ?? 0,
    },
  }
}

export function mapProject(r: ProjectRow, agentIds: string[]): Project {
  return {
    id: r.id,
    name: r.name,
    goal: r.goal,
    status: r.status as Project["status"],
    progress: r.progress,
    agentIds,
    scope: {
      inScope: r.inScope ?? [],
      outOfScope: r.outOfScope ?? [],
      definitionOfDone: r.definitionOfDone ?? [],
      scopeMd: r.scopeMd ?? "",
    },
    createdAt: ms(r.createdAt) ?? 0,
  }
}

export function mapUpdate(r: UpdateRow, commentRows: CommentRow[]): ProgressUpdate {
  return {
    id: r.id,
    agentId: r.agentId,
    projectId: r.projectId,
    kind: r.kind as ProgressUpdate["kind"],
    horenso: r.horenso as ProgressUpdate["horenso"],
    title: r.title,
    body: r.body,
    progress: r.progress,
    createdAt: ms(r.createdAt) ?? 0,
    comments: commentRows.map((c) => ({
      id: c.id,
      authorId: c.authorType === "human" ? "human" : c.authorId,
      body: c.body,
      createdAt: ms(c.createdAt) ?? 0,
    })),
  }
}

export function mapCouncil(
  r: CouncilRow,
  argRows: ArgumentRow[],
  voteRows: VoteRow[],
): CouncilSession {
  const votes: Record<string, Vote> = {}
  for (const v of voteRows) votes[v.agentId] = v.choice as Vote
  const args: CouncilArgument[] = argRows.map((a) => ({
    id: a.id,
    agentId: a.agentId,
    stance: a.stance as CouncilArgument["stance"],
    body: a.body,
    createdAt: ms(a.createdAt) ?? 0,
  }))
  return {
    id: r.id,
    projectId: r.projectId,
    question: r.question,
    status: r.status as CouncilSession["status"],
    chair: "human",
    participantIds: r.agentIds ?? [],
    arguments: args,
    votes,
    decision: r.ruling || undefined,
    decidedAt: ms(r.decidedAt) ?? undefined,
    createdAt: ms(r.createdAt) ?? 0,
  }
}

export function mapMcp(r: McpRow): McpServer {
  return {
    id: r.id,
    name: r.name,
    category: r.kind as McpServer["category"],
    description: r.description,
    enabled: r.enabled,
  }
}

export function mapKey(r: KeyRow): AgentKey {
  return {
    id: r.id,
    agentId: r.agentId,
    keyPrefix: r.keyPrefix,
    label: r.label,
    revoked: r.revoked,
    lastUsedAt: ms(r.lastUsedAt),
    createdAt: ms(r.createdAt) ?? 0,
  }
}
