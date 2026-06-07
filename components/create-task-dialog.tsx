"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useTasks } from "@/components/task-store"
import { useUsers } from "@/components/user-store"
import { useAuth } from "@/components/auth-context"
import {
  avatarColor,
  initials,
  type Priority,
  type TaskStatus,
} from "@/lib/data"
import { useEffect } from "react"

export function CreateTaskDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { addTask } = useTasks()
  const { users } = useUsers()
  const { user } = useAuth()
  const isMember = user?.role === "Member"
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [responsible, setResponsible] = useState("")
  const [status, setStatus] = useState<TaskStatus>("ToDo")
  const [priority, setPriority] = useState<Priority>("Medium")
  const [titleError, setTitleError] = useState(false)

  // Set default assignee when users load
  useEffect(() => {
    if (isMember && user) {
      setResponsible(user.name)
    } else if (users.length > 0 && !responsible) {
      setResponsible(users[0].name)
    }
  }, [users, responsible, isMember, user])

  const reset = () => {
    setTitle("")
    setDescription("")
    setResponsible(users[0]?.name || "")
    setStatus("ToDo")
    setPriority("Medium")
    setTitleError(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setTitleError(true)
      return
    }
    addTask({ title: title.trim(), description: description.trim(), responsible, status, priority })
    toast.success("Task created", {
      description: `"${title.trim()}" was added to the board.`,
    })
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset()
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create new task</DialogTitle>
          <DialogDescription>
            Add a task to your team&apos;s workflow. You can edit details later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field data-invalid={titleError || undefined}>
              <FieldLabel htmlFor="task-title">Title</FieldLabel>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (titleError) setTitleError(false)
                }}
                placeholder="e.g. Implement user settings page"
                aria-invalid={titleError || undefined}
                autoFocus
              />
              {titleError && (
                <FieldDescription className="text-destructive">
                  A title is required.
                </FieldDescription>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="task-desc">Description</FieldLabel>
              <Textarea
                id="task-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more context for your team..."
                rows={3}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="task-assignee">Assignee</FieldLabel>
              <Select
                value={responsible}
                onValueChange={(v) => setResponsible(v ?? "")}
                disabled={isMember}
              >
                <SelectTrigger id="task-assignee">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {users.map((m) => (
                    <SelectItem key={m.id} value={m.name}>
                      <span className="flex items-center gap-2">
                        <Avatar className="size-5">
                          <AvatarFallback
                            className={`text-[9px] ${avatarColor(m.name)}`}
                          >
                            {initials(m.name)}
                          </AvatarFallback>
                        </Avatar>
                        {m.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="task-status">Status</FieldLabel>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as TaskStatus)}
                >
                  <SelectTrigger id="task-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ToDo">To Do</SelectItem>
                    <SelectItem value="InProgress">In Progress</SelectItem>
                    <SelectItem value="Done">Done</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="task-priority">Priority</FieldLabel>
                <Select
                  value={priority}
                  onValueChange={(v) => setPriority(v as Priority)}
                >
                  <SelectTrigger id="task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Urgent">Urgent</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </FieldGroup>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create task</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
