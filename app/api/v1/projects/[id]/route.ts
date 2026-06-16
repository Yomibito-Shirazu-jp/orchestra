import { NextResponse } from "next/server"
import { ApiError, jsonError, requireAgent } from "@/lib/api/auth"
import { getProjectById } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAgent(req)
    const { id } = await params
    const project = await getProjectById(id)
    if (!project) throw new ApiError(404, "Project not found")
    return NextResponse.json({ project })
  } catch (err) {
    return jsonError(err)
  }
}
