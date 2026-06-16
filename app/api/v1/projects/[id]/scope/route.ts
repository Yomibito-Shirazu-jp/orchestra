import { NextResponse } from "next/server"
import { ApiError, jsonError, requireAgent } from "@/lib/api/auth"
import { getProjectById } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

// Agents fetch this before acting so they do not drift outside the charter.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAgent(req)
    const { id } = await params
    const project = await getProjectById(id)
    if (!project) throw new ApiError(404, "Project not found")
    return NextResponse.json({
      projectId: project.id,
      name: project.name,
      goal: project.goal,
      inScope: project.scope.inScope,
      outOfScope: project.scope.outOfScope,
      definitionOfDone: project.scope.definitionOfDone,
      scopeMd: project.scope.scopeMd,
    })
  } catch (err) {
    return jsonError(err)
  }
}
