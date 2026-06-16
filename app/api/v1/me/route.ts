import { NextResponse } from "next/server"
import { jsonError, requireAgent } from "@/lib/api/auth"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  try {
    const agent = await requireAgent(req)
    return NextResponse.json({
      id: agent.id,
      name: agent.name,
      vendor: agent.vendor,
      model: agent.model,
      role: agent.role,
    })
  } catch (err) {
    return jsonError(err)
  }
}
