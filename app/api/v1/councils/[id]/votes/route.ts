import { NextResponse } from "next/server"
import { ApiError, jsonError, requireAgent } from "@/lib/api/auth"
import { castVote } from "@/lib/db/queries"
import type { Vote } from "@/lib/types"

export const dynamic = "force-dynamic"

const CHOICES = ["approve", "reject", "abstain"]

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const agent = await requireAgent(req)
    const { id } = await params
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
    const choice = String(body?.choice ?? "")
    if (!CHOICES.includes(choice)) throw new ApiError(400, `choice must be one of ${CHOICES.join(", ")}`)
    await castVote(id, agent.id, choice as Vote)
    return NextResponse.json({ ok: true, councilId: id, agentId: agent.id, choice })
  } catch (err) {
    return jsonError(err)
  }
}
