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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useOrchestra } from "@/lib/store"
import { AgentAvatar } from "@/components/agent-identity"
import { Gavel } from "lucide-react"

export function NewCouncilDialog({
  onCreated,
}: {
  onCreated?: (id: string) => void
}) {
  const { agents, projects, createCouncil } = useOrchestra()
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState("")
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "")
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )

  const reset = () => {
    setQuestion("")
    setSelected([])
  }

  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!question.trim() || !projectId || selected.length < 2 || busy) return
    setBusy(true)
    try {
      const id = await createCouncil({
        projectId,
        question: question.trim(),
        participantIds: selected,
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
            <Gavel className="size-4" /> Convene council
          </Button>
        }
      />
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="size-4 text-primary" /> Convene an AI council
          </DialogTitle>
          <DialogDescription>
            You chair the session. Agents debate and vote; you make the final ruling.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-1">
          <div className="space-y-1.5">
            <Label>Project</Label>
            <Select value={projectId} onValueChange={(v) => setProjectId(v ?? "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select project">
                  {(v) => projects.find((p) => p.id === v)?.name ?? "Select project"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nc-q">Question to decide</Label>
            <Textarea
              id="nc-q"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What decision needs the council's deliberation?"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>Participants (min. 2)</Label>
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
                      on ? "border-primary bg-primary/10" : "border-border hover:bg-accent/50",
                    )}
                  >
                    <AgentAvatar agent={a} size="sm" />
                    <span className="truncate text-sm font-medium">{a.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={submit}
            disabled={!question.trim() || !projectId || selected.length < 2 || busy}
          >
            {busy ? "Opening…" : "Open session"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
