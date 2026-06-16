"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { useOrchestra } from "@/lib/store"
import { AgentAvatar } from "@/components/agent-identity"
import { Plus, Sparkles } from "lucide-react"

export function NewProjectDialog({
  onCreated,
}: {
  onCreated?: (id: string) => void
}) {
  const { agents, createProject } = useOrchestra()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [goal, setGoal] = useState("")
  const [selected, setSelected] = useState<string[]>([])
  const [inScope, setInScope] = useState("")
  const [outScope, setOutScope] = useState("")
  const [dod, setDod] = useState("")
  const [scopeMd, setScopeMd] = useState("")
  const [busy, setBusy] = useState(false)

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )

  const reset = () => {
    setName("")
    setGoal("")
    setSelected([])
    setInScope("")
    setOutScope("")
    setDod("")
    setScopeMd("")
  }

  const toList = (s: string) =>
    s
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)

  const submit = async () => {
    if (!name.trim() || !goal.trim() || selected.length === 0 || busy) return
    setBusy(true)
    try {
      const id = await createProject({
        name: name.trim(),
        goal: goal.trim(),
        agentIds: selected,
        scope: {
          inScope: toList(inScope),
          outOfScope: toList(outScope),
          definitionOfDone: toList(dod),
          scopeMd: scopeMd.trim(),
        },
      })
      reset()
      setOpen(false)
      if (id) onCreated?.(id)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) reset()
      }}
    >
      <DialogTrigger
        render={
          <Button>
            <Plus className="size-4" /> New project
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" /> Generate a project
          </DialogTitle>
          <DialogDescription>
            Define the goal and assign the agents who will carry it out.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <Label htmlFor="np-name">Project name</Label>
            <Input
              id="np-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Billing Migration"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="np-goal">Goal</Label>
            <Textarea
              id="np-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What should the orchestra achieve?"
              rows={3}
            />
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Scope charter — keeps agents aligned
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="np-in" className="text-chart-3">
                  In scope
                </Label>
                <Textarea
                  id="np-in"
                  value={inScope}
                  onChange={(e) => setInScope(e.target.value)}
                  placeholder={"One item per line"}
                  rows={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="np-out" className="text-destructive">
                  Out of scope
                </Label>
                <Textarea
                  id="np-out"
                  value={outScope}
                  onChange={(e) => setOutScope(e.target.value)}
                  placeholder={"One item per line"}
                  rows={3}
                />
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              <Label htmlFor="np-dod">Definition of done</Label>
              <Textarea
                id="np-dod"
                value={dod}
                onChange={(e) => setDod(e.target.value)}
                placeholder={"Measurable completion criteria, one per line"}
                rows={2}
              />
            </div>
            <div className="mt-3 space-y-1.5">
              <Label htmlFor="np-md">Scope brief (markdown)</Label>
              <Textarea
                id="np-md"
                value={scopeMd}
                onChange={(e) => setScopeMd(e.target.value)}
                placeholder={"Full requirements doc agents read via the API to stay in scope"}
                rows={3}
                className="font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Assign agents</Label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {agents.map((a) => {
                const on = selected.includes(a.id)
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggle(a.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-md border p-2 text-left transition-colors",
                      on
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-accent/50",
                    )}
                  >
                    <AgentAvatar agent={a} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {a.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {a.role}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={submit}
            disabled={!name.trim() || !goal.trim() || selected.length === 0 || busy}
          >
            {busy ? "Creating…" : "Create project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
