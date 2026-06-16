import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import {
  agents,
  comments,
  councilArguments,
  councilVotes,
  councils,
  mcpServers,
  projectAgents,
  projects,
  updates,
} from "@/lib/db/schema"
import {
  SEED_AGENTS,
  SEED_COUNCIL,
  SEED_MCP,
  SEED_PROJECTS,
  SEED_UPDATES,
} from "@/lib/seed"

export const dynamic = "force-dynamic"

async function seed() {
  await db
    .insert(agents)
    .values(
      SEED_AGENTS.map((a) => ({
        id: a.id,
        name: a.name,
        vendor: a.vendor,
        model: a.model,
        role: a.role,
        status: a.status,
        accent: a.accent,
        mcpServers: a.mcpServers,
        connEndpoint: a.connection.endpoint,
        connTransport: a.connection.transport,
        connAuth: a.connection.auth,
        connStatus: a.connection.status,
        connRegion: a.connection.region,
        lastHandshake: new Date(a.connection.lastHandshake),
      })),
    )
    .onConflictDoNothing()

  await db
    .insert(projects)
    .values(
      SEED_PROJECTS.map((p) => ({
        id: p.id,
        name: p.name,
        goal: p.goal,
        status: p.status,
        progress: p.progress,
        inScope: p.scope.inScope,
        outOfScope: p.scope.outOfScope,
        definitionOfDone: p.scope.definitionOfDone,
        scopeMd: p.scope.scopeMd,
        createdAt: new Date(p.createdAt),
      })),
    )
    .onConflictDoNothing()

  const memberships = SEED_PROJECTS.flatMap((p) =>
    p.agentIds.map((agentId) => ({ projectId: p.id, agentId })),
  )
  if (memberships.length > 0) {
    await db.insert(projectAgents).values(memberships).onConflictDoNothing()
  }

  await db
    .insert(updates)
    .values(
      SEED_UPDATES.map((u) => ({
        id: u.id,
        projectId: u.projectId,
        agentId: u.agentId,
        kind: u.kind,
        horenso: u.horenso,
        title: u.title,
        body: u.body,
        progress: u.progress,
        createdAt: new Date(u.createdAt),
      })),
    )
    .onConflictDoNothing()

  const commentRows = SEED_UPDATES.flatMap((u) =>
    u.comments.map((c) => ({
      id: c.id,
      updateId: u.id,
      authorType: c.authorId === "human" ? "human" : "agent",
      authorId: c.authorId === "human" ? "" : c.authorId,
      body: c.body,
      createdAt: new Date(c.createdAt),
    })),
  )
  if (commentRows.length > 0) {
    await db.insert(comments).values(commentRows).onConflictDoNothing()
  }

  await db
    .insert(councils)
    .values(
      SEED_COUNCIL.map((c) => ({
        id: c.id,
        projectId: c.projectId,
        topic: c.question.slice(0, 80),
        question: c.question,
        status: c.status,
        agentIds: c.participantIds,
        ruling: c.decision ?? "",
        decidedAt: c.decidedAt ? new Date(c.decidedAt) : null,
        createdAt: new Date(c.createdAt),
      })),
    )
    .onConflictDoNothing()

  const argRows = SEED_COUNCIL.flatMap((c) =>
    c.arguments.map((a) => ({
      id: a.id,
      councilId: c.id,
      agentId: a.agentId,
      stance: a.stance,
      body: a.body,
      createdAt: new Date(a.createdAt),
    })),
  )
  if (argRows.length > 0) {
    await db.insert(councilArguments).values(argRows).onConflictDoNothing()
  }

  const voteRows = SEED_COUNCIL.flatMap((c) =>
    Object.entries(c.votes).map(([agentId, choice]) => ({
      councilId: c.id,
      agentId,
      choice,
    })),
  )
  if (voteRows.length > 0) {
    await db.insert(councilVotes).values(voteRows).onConflictDoNothing()
  }

  await db
    .insert(mcpServers)
    .values(
      SEED_MCP.map((m) => ({
        id: m.id,
        name: m.name,
        kind: m.category,
        description: m.description,
        enabled: m.enabled,
        tools: [],
      })),
    )
    .onConflictDoNothing()
}

export async function POST() {
  await seed()
  return NextResponse.json({ ok: true, seeded: true })
}

export async function GET() {
  await seed()
  return NextResponse.json({ ok: true, seeded: true })
}
