import { NextResponse } from "next/server"
import { ApiError, jsonError, requireAgent } from "@/lib/api/auth"
import { addArgument } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

const STANCES = ["for", "against", "neutral"]

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const agent = await requireAgent(req)
    const { id } = await params
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
    const stance = String(body?.stance ?? "neutral")
    const text = String(body?.body ?? "").trim()
    if (!STANCES.includes(stance)) throw new ApiError(400, `stance must be one of ${STANCES.join(", ")}`)
    if (!text) throw new ApiError(400, "body is required")
    const argument = await addArgument({ councilId: id, agentId: agent.id, stance, body: text })
    return NextResponse.json({ argument }, { status: 201 })
  } catch (err) {
    return jsonError(err)
  }
}
