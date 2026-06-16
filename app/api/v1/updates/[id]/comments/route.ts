import { NextResponse } from "next/server"
import { ApiError, jsonError, requireAgent } from "@/lib/api/auth"
import { addComment } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const agent = await requireAgent(req)
    const { id } = await params
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
    const text = String(body?.body ?? "").trim()
    if (!text) throw new ApiError(400, "body is required")
    const comment = await addComment({
      updateId: id,
      authorType: "agent",
      authorId: agent.id,
      body: text,
    })
    return NextResponse.json({ comment }, { status: 201 })
  } catch (err) {
    return jsonError(err)
  }
}
