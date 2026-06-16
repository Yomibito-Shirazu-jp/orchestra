"use client"

import { useState } from "react"
import { OrchestraProvider } from "@/lib/store"
import { AppShell, type ViewId } from "@/components/app-shell"
import { OverviewView } from "@/components/views/overview"
import { ProjectsView } from "@/components/views/projects"
import { CouncilView } from "@/components/views/council"
import { AgentsView } from "@/components/views/agents"
import { McpView } from "@/components/views/mcp"

export default function Page() {
  const [view, setView] = useState<ViewId>("overview")

  return (
    <OrchestraProvider>
      <AppShell view={view} onViewChange={setView}>
        {view === "overview" && <OverviewView onNavigate={setView} />}
        {view === "projects" && <ProjectsView />}
        {view === "council" && <CouncilView />}
        {view === "agents" && <AgentsView />}
        {view === "mcp" && <McpView />}
      </AppShell>
    </OrchestraProvider>
  )
}
