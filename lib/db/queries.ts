import "server-only"
import { createHash, randomBytes, randomUUID } from "crypto"
import { and, asc, desc, eq } from "drizzle-orm"
import { db } from "./index"
import {
  agentKeys,
  agents,
  comments,
  councilArguments,
  councilVotes,
  councils,
  mcpServers,
  projectAgents,
  projects,
  updates,
} from "./schema"
import {
  mapAgent,
  mapCouncil,
  mapKey,
  mapMcp,
  mapProject,
  mapUpdate,
} from "./mappers"
import type {
  Agent,
  AgentKey,
  CouncilSession,
  McpServer,
  ProgressUpdate,
  Project,
  ProjectScope,
  ProjectStatus,
  Vote,
} from "@/lib/types"

export interface Snapshot {
  agents: Agent[]
  projects: Project[]
  updates: ProgressUpdate[]
  council: CouncilSession[]
  mcp: McpServer[]
}

export async function getSnapshot(): Promise<Snapshot> {
  const [agentRows, projectRows, memberRows, updateRows, commentRows, councilRows, argRows, voteRows, mcpRows] =
    await Promise.all([
      db.select().from(agents).orderBy(asc(agents.createdAt)),
      db.select().from(projects).orderBy(desc(projects.createdAt)),
      db.select().from(projectAgents),
      db.select().from(updates).orderBy(desc(updates.createdAt)),
      db.select().from(comments).orderBy(asc(comments.createdAt)),
      db.select().from(councils).orderBy(desc(councils.createdAt)),
      db.select().from(councilArguments).orderBy(asc(councilArguments.createdAt)),
      db.select().from(councilVotes),
      db.select().from(mcpServers).orderBy(asc(mcpServers.id)),
    ])

  const membersByProject = new Map<string, string[]>()
  for (const m of memberRows) {
    const list = membersByProject.get(m.projectId) ?? []
    list.push(m.agentId)
    membersByProject.set(m.projectId, list)
  }

  const commentsByUpdate = new Map<string, typeof commentRows>()
  for (const c of commentRows) {
    const list = commentsByUpdate.get(c.updateId) ?? []
    list.push(c)
    commentsByUpdate.set(c.updateId, list)
  }

  const argsByCouncil = new Map<string, typeof argRows>()
  for (const a of argRows) {
    const list = argsByCouncil.get(a.councilId) ?? []
    list.push(a)
    argsByCouncil.set(a.councilId, list)
  }

  const votesByCouncil = new Map<string, typeof voteRows>()
  for (const v of voteRows) {
    const list = votesByCouncil.get(v.councilId) ?? []
    list.push(v)
    votesByCouncil.set(v.councilId, list)
  }

  return {
    agents: agentRows.map(mapAgent),
    projects: projectRows.map((p) => mapProject(p, membersByProject.get(p.id) ?? [])),
    updates: updateRows.map((u) => mapUpdate(u, commentsByUpdate.get(u.id) ?? [])),
    council: councilRows.map((c) =>
      mapCouncil(c, argsByCouncil.get(c.id) ?? [], votesByCouncil.get(c.id) ?? []),
    ),
    mcp: mcpRows.map(mapMcp),
  }
}

export async function getProjectById(id: string): Promise<Project | null> {
  const [row] = await db.select().from(projects).where(eq(projects.id, id))
  if (!row) return null
  const members = await db
    .select()
    .from(projectAgents)
    .where(eq(projectAgents.projectId, id))
  return mapProject(row, members.map((m) => m.agentId))
}

export async function listAgents(): Promise<Agent[]> {
  const rows = await db.select().from(agents).orderBy(asc(agents.createdAt))
  return rows.map(mapAgent)
}

export async function createProject(input: {
  name: string
  goal: string
  agentIds: string[]
  scope: ProjectScope
}): Promise<Project> {
  const id = `p-${randomUUID().slice(0, 8)}`
  const [row] = await db
    .insert(projects)
    .values({
      id,
      name: input.name,
      goal: input.goal,
      status: "planning",
      progress: 0,
      inScope: input.scope.inScope,
      outOfScope: input.scope.outOfScope,
      definitionOfDone: input.scope.definitionOfDone,
      scopeMd: input.scope.scopeMd ?? "",
    })
    .returning()
  if (input.agentIds.length > 0) {
    await db
      .insert(projectAgents)
      .values(input.agentIds.map((agentId) => ({ projectId: id, agentId })))
      .onConflictDoNothing()
  }
  return mapProject(row, input.agentIds)
}

export async function setProjectStatus(projectId: string, status: ProjectStatus) {
  await db.update(projects).set({ status }).where(eq(projects.id, projectId))
}

export async function addUpdate(input: {
  agentId: string
  projectId: string
  kind: string
  horenso: string
  title: string
  body: string
  progress: number
}): Promise<ProgressUpdate> {
  const id = `u-${randomUUID().slice(0, 8)}`
  const progress = Math.max(0, Math.min(100, Math.round(input.progress)))
  const [row] = await db
    .insert(updates)
    .values({
      id,
      agentId: input.agentId,
      projectId: input.projectId,
      kind: input.kind,
      horenso: input.horenso,
      title: input.title,
      body: input.body,
      progress,
    })
    .returning()
  // The latest reported snapshot becomes the project's headline progress.
  await db.update(projects).set({ progress }).where(eq(projects.id, input.projectId))
  return mapUpdate(row, [])
}

export async function addComment(input: {
  updateId: string
  authorType: "agent" | "human"
  authorId: string
  body: string
}) {
  const id = `c-${randomUUID().slice(0, 8)}`
  const [row] = await db
    .insert(comments)
    .values({
      id,
      updateId: input.updateId,
      authorType: input.authorType,
      authorId: input.authorType === "human" ? "" : input.authorId,
      body: input.body,
    })
    .returning()
  return row
}

export async function createCouncil(input: {
  projectId: string
  question: string
  agentIds: string[]
}): Promise<CouncilSession> {
  const id = `cs-${randomUUID().slice(0, 8)}`
  const [row] = await db
    .insert(councils)
    .values({
      id,
      projectId: input.projectId,
      topic: input.question.slice(0, 80),
      question: input.question,
      status: "deliberating",
      agentIds: input.agentIds,
    })
    .returning()
  return mapCouncil(row, [], [])
}

export async function addArgument(input: {
  councilId: string
  agentId: string
  stance: string
  body: string
}) {
  const id = `ca-${randomUUID().slice(0, 8)}`
  const [row] = await db
    .insert(councilArguments)
    .values({
      id,
      councilId: input.councilId,
      agentId: input.agentId,
      stance: input.stance,
      body: input.body,
    })
    .returning()
  // First argument moves a council from deliberating into an active state.
  await db
    .update(councils)
    .set({ status: "voting" })
    .where(and(eq(councils.id, input.councilId), eq(councils.status, "deliberating")))
  return row
}

export async function castVote(councilId: string, agentId: string, choice: Vote) {
  await db
    .insert(councilVotes)
    .values({ councilId, agentId, choice })
    .onConflictDoUpdate({
      target: [councilVotes.councilId, councilVotes.agentId],
      set: { choice, createdAt: new Date() },
    })
}

export async function finalizeCouncil(councilId: string, ruling: string) {
  await db
    .update(councils)
    .set({ status: "decided", ruling, decidedAt: new Date() })
    .where(eq(councils.id, councilId))
}

export async function setMcpEnabled(mcpId: string, enabled: boolean) {
  await db.update(mcpServers).set({ enabled }).where(eq(mcpServers.id, mcpId))
}

/* ---------- API key auth ---------- */

const hashKey = (raw: string) => createHash("sha256").update(raw).digest("hex")

export async function listKeys(): Promise<AgentKey[]> {
  const rows = await db.select().from(agentKeys).orderBy(desc(agentKeys.createdAt))
  return rows.map(mapKey)
}

export async function createAgentKey(
  agentId: string,
  label: string,
): Promise<{ key: AgentKey; plaintext: string }> {
  const raw = `ork_${randomBytes(24).toString("hex")}`
  const id = `k-${randomUUID().slice(0, 8)}`
  const [row] = await db
    .insert(agentKeys)
    .values({
      id,
      agentId,
      keyHash: hashKey(raw),
      keyPrefix: raw.slice(0, 12),
      label: label || "default",
    })
    .returning()
  return { key: mapKey(row), plaintext: raw }
}

export async function revokeKey(keyId: string) {
  await db.update(agentKeys).set({ revoked: true }).where(eq(agentKeys.id, keyId))
}

/** Resolve a bearer token to its agent, updating last_used_at. Returns null if invalid. */
export async function authenticateBearer(token: string): Promise<Agent | null> {
  if (!token.startsWith("ork_")) return null
  const [keyRow] = await db
    .select()
    .from(agentKeys)
    .where(and(eq(agentKeys.keyHash, hashKey(token)), eq(agentKeys.revoked, false)))
  if (!keyRow) return null
  await db
    .update(agentKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(agentKeys.id, keyRow.id))
  const [agentRow] = await db.select().from(agents).where(eq(agents.id, keyRow.agentId))
  if (!agentRow) return null
  await db
    .update(agents)
    .set({ connStatus: "connected", lastHandshake: new Date() })
    .where(eq(agents.id, agentRow.id))
  return mapAgent(agentRow)
}
