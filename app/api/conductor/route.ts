import { NextResponse } from "next/server"
import {
  addArgument,
  addComment,
  addUpdate,
  castVote,
  createAgentKey,
  createCouncil,
  createProject,
  finalizeCouncil,
  revokeKey,
  setMcpEnabled,
  setProjectStatus,
} from "@/lib/db/queries"
import type { ProjectStatus, Vote } from "@/lib/types"

export const dynamic = "force-dynamic"

type Body = { action: string; payload: Record<string, unknown> }

// Single RPC endpoint for the conductor (human) dashboard. Same-origin only.
export async function POST(req: Request) {
  try {
    const { action, payload } = (await req.json()) as Body
    const p = payload ?? {}

    switch (action) {
      case "createProject": {
        const project = await createProject({
          name: String(p.name),
          goal: String(p.goal),
          agentIds: (p.agentIds as string[]) ?? [],
          scope: {
            inScope: (p.inScope as string[]) ?? [],
            outOfScope: (p.outOfScope as string[]) ?? [],
            definitionOfDone: (p.definitionOfDone as string[]) ?? [],
            scopeMd: String(p.scopeMd ?? ""),
          },
        })
        return NextResponse.json({ project })
      }
      case "setProjectStatus": {
        await setProjectStatus(String(p.projectId), String(p.status) as ProjectStatus)
        return NextResponse.json({ ok: true })
      }
      case "addUpdate": {
        const update = await addUpdate({
          agentId: String(p.agentId),
          projectId: String(p.projectId),
          kind: String(p.kind),
          horenso: String(p.horenso),
          title: String(p.title),
          body: String(p.body),
          progress: Number(p.progress ?? 0),
        })
        return NextResponse.json({ update })
      }
      case "addComment": {
        const authorType = p.authorId === "human" ? "human" : "agent"
        const comment = await addComment({
          updateId: String(p.updateId),
          authorType,
          authorId: String(p.authorId ?? ""),
          body: String(p.body),
        })
        return NextResponse.json({ comment })
      }
      case "createCouncil": {
        const council = await createCouncil({
          projectId: String(p.projectId),
          question: String(p.question),
          agentIds: (p.agentIds as string[]) ?? [],
        })
        return NextResponse.json({ council })
      }
      case "addArgument": {
        await addArgument({
          councilId: String(p.councilId),
          agentId: String(p.agentId),
          stance: String(p.stance),
          body: String(p.body),
        })
        return NextResponse.json({ ok: true })
      }
      case "castVote": {
        await castVote(String(p.councilId), String(p.agentId), String(p.choice) as Vote)
        return NextResponse.json({ ok: true })
      }
      case "finalizeCouncil": {
        await finalizeCouncil(String(p.councilId), String(p.ruling))
        return NextResponse.json({ ok: true })
      }
      case "setMcpEnabled": {
        await setMcpEnabled(String(p.mcpId), Boolean(p.enabled))
        return NextResponse.json({ ok: true })
      }
      case "createKey": {
        const result = await createAgentKey(String(p.agentId), String(p.label ?? "default"))
        return NextResponse.json(result)
      }
      case "revokeKey": {
        await revokeKey(String(p.keyId))
        return NextResponse.json({ ok: true })
      }
      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
    }
  } catch (err) {
    console.log("[v0] /api/conductor error:", err)
    return NextResponse.json({ error: "Action failed" }, { status: 500 })
  }
}
