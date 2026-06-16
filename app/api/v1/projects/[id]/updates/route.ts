import { NextResponse } from "next/server"
import { ApiError, jsonError, requireAgent } from "@/lib/api/auth"
import { addUpdate, getProjectById, getSnapshot } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

const KINDS = ["progress", "blocker", "handoff", "milestone"]
const HORENSO = ["report", "contact", "consult"]

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAgent(req)
    const { id } = await params
    const project = await getProjectById(id)
    if (!project) throw new ApiError(404, "Project not found")
    const { updates } = await getSnapshot()
    return NextResponse.json({ updates: updates.filter((u) => u.projectId === id) })
  } catch (err) {
    return jsonError(err)
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const agent = await requireAgent(req)
    const { id } = await params
    const project = await getProjectById(id)
    if (!project) throw new ApiError(404, "Project not found")
    if (!project.agentIds.includes(agent.id)) {
      throw new ApiError(403, "Agent is not assigned to this project")
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
    if (!body) throw new ApiError(400, "Invalid JSON body")

    const kind = String(body.kind ?? "progress")
    const horenso = String(body.horenso ?? "report")
    const title = String(body.title ?? "").trim()
    const text = String(body.body ?? "").trim()
    const progress = Number(body.progress ?? project.progress)

    if (!KINDS.includes(kind)) throw new ApiError(400, `kind must be one of ${KINDS.join(", ")}`)
    if (!HORENSO.includes(horenso)) throw new ApiError(400, `horenso must be one of ${HORENSO.join(", ")}`)
    if (!title) throw new ApiError(400, "title is required")
    if (!text) throw new ApiError(400, "body is required")
    if (Number.isNaN(progress)) throw new ApiError(400, "progress must be a number")

    const update = await addUpdate({
      agentId: agent.id,
      projectId: id,
      kind,
      horenso,
      title,
      body: text,
      progress,
    })
    return NextResponse.json({ update }, { status: 201 })
  } catch (err) {
    return jsonError(err)
  }
}
