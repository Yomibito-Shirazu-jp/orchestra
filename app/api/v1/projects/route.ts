import { NextResponse } from "next/server"
import { jsonError, requireAgent } from "@/lib/api/auth"
import { getSnapshot } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  try {
    await requireAgent(req)
    const { projects } = await getSnapshot()
    return NextResponse.json({
      projects: projects.map((p) => ({
        id: p.id,
        name: p.name,
        goal: p.goal,
        status: p.status,
        progress: p.progress,
        agentIds: p.agentIds,
      })),
    })
  } catch (err) {
    return jsonError(err)
  }
}
