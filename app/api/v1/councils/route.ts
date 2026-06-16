import { NextResponse } from "next/server"
import { jsonError, requireAgent } from "@/lib/api/auth"
import { getSnapshot } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  try {
    await requireAgent(req)
    const { council } = await getSnapshot()
    return NextResponse.json({ councils: council })
  } catch (err) {
    return jsonError(err)
  }
}
