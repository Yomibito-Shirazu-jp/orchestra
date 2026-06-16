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

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )

  const reset = () => {
    setName("")
    setGoal("")
    setSelected([])
  }

  const submit = () => {
    if (!name.trim() || !goal.trim() || selected.length === 0) return
    const id = createProject({ name: name.trim(), goal: goal.trim(), agentIds: selected })
    reset()
    setOpen(false)
    onCreated?.(id)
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
            disabled={!name.trim() || !goal.trim() || selected.length === 0}
          >
            Create project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
