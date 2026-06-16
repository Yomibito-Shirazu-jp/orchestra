import { NextResponse } from "next/server"
import { getSnapshot } from "@/lib/db/queries"

export const dynamic = "force-dynamic"

// Full snapshot for the conductor (human) dashboard. Polled by the UI store.
export async function GET() {
  try {
    const snapshot = await getSnapshot()
    return NextResponse.json(snapshot)
  } catch (err) {
    console.log("[v0] /api/state error:", err)
    return NextResponse.json({ error: "Failed to load state" }, { status: 500 })
  }
}
