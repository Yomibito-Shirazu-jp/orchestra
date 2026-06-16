import "server-only"
import { NextResponse } from "next/server"
import { authenticateBearer } from "@/lib/db/queries"
import type { Agent } from "@/lib/types"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

/** Resolve the calling agent from the Authorization: Bearer <key> header. */
export async function requireAgent(req: Request): Promise<Agent> {
  const header = req.headers.get("authorization") ?? ""
  const token = header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim()
    : ""
  if (!token) throw new ApiError(401, "Missing bearer token")
  const agent = await authenticateBearer(token)
  if (!agent) throw new ApiError(401, "Invalid or revoked API key")
  return agent
}

export function jsonError(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message }, { status: err.status })
  }
  console.log("[v0] API error:", err)
  return NextResponse.json({ error: "Internal error" }, { status: 500 })
}
