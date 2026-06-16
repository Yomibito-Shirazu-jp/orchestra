import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

export const agents = pgTable("agents", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  vendor: text("vendor").notNull(),
  model: text("model").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("idle"),
  accent: integer("accent").notNull().default(1),
  mcpServers: jsonb("mcp_servers").$type<string[]>().notNull().default([]),
  connEndpoint: text("conn_endpoint").notNull().default(""),
  connTransport: text("conn_transport").notNull().default("streamable-http"),
  connAuth: text("conn_auth").notNull().default(""),
  connStatus: text("conn_status").notNull().default("disconnected"),
  connRegion: text("conn_region").notNull().default(""),
  lastHandshake: timestamp("last_handshake", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const agentKeys = pgTable("agent_keys", {
  id: text("id").primaryKey(),
  agentId: text("agent_id").notNull(),
  keyHash: text("key_hash").notNull().unique(),
  keyPrefix: text("key_prefix").notNull(),
  label: text("label").notNull().default("default"),
  revoked: boolean("revoked").notNull().default(false),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  goal: text("goal").notNull(),
  status: text("status").notNull().default("planning"),
  progress: integer("progress").notNull().default(0),
  inScope: jsonb("in_scope").$type<string[]>().notNull().default([]),
  outOfScope: jsonb("out_of_scope").$type<string[]>().notNull().default([]),
  definitionOfDone: jsonb("definition_of_done").$type<string[]>().notNull().default([]),
  scopeMd: text("scope_md").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const projectAgents = pgTable(
  "project_agents",
  {
    projectId: text("project_id").notNull(),
    agentId: text("agent_id").notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.projectId, t.agentId] }) }),
)

export const updates = pgTable("updates", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  agentId: text("agent_id").notNull(),
  kind: text("kind").notNull().default("progress"),
  horenso: text("horenso").notNull().default("report"),
  title: text("title").notNull(),
  body: text("body").notNull(),
  progress: integer("progress").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const comments = pgTable("comments", {
  id: text("id").primaryKey(),
  updateId: text("update_id").notNull(),
  authorType: text("author_type").notNull().default("agent"),
  authorId: text("author_id").notNull().default(""),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const councils = pgTable("councils", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  topic: text("topic").notNull(),
  question: text("question").notNull(),
  status: text("status").notNull().default("open"),
  agentIds: jsonb("agent_ids").$type<string[]>().notNull().default([]),
  ruling: text("ruling").notNull().default(""),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const councilArguments = pgTable("council_arguments", {
  id: text("id").primaryKey(),
  councilId: text("council_id").notNull(),
  agentId: text("agent_id").notNull(),
  stance: text("stance").notNull().default("neutral"),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const councilVotes = pgTable(
  "council_votes",
  {
    councilId: text("council_id").notNull(),
    agentId: text("agent_id").notNull(),
    choice: text("choice").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.councilId, t.agentId] }) }),
)

export const mcpServers = pgTable("mcp_servers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  kind: text("kind").notNull(),
  description: text("description").notNull().default(""),
  enabled: boolean("enabled").notNull().default(true),
  tools: jsonb("tools").$type<string[]>().notNull().default([]),
})
