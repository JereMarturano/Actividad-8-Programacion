export type TaskStatus = "ToDo" | "InProgress" | "Done"

export type Priority = "Low" | "Medium" | "High" | "Urgent"

export interface Member {
  id: string
  name: string
  email: string
  role: string
  avatar?: string
}

export interface ActivityEntry {
  id: string
  type: "created" | "status" | "assigned" | "comment" | "updated"
  actor: string
  message: string
  timestamp: string
}

export interface Task {
  id: string
  key: string
  title: string
  description?: string
  responsible: string
  status: TaskStatus
  priority: Priority
  tags: string[]
  createdAt: string
  updatedAt: string
  activity: ActivityEntry[]
}

export const members: Member[] = [
  { id: "u1", name: "Jeremias Marturano", email: "jeremias.marturano@novatech.io", role: "Administrator" },
]

export const statusMeta: Record<
  TaskStatus,
  { label: string; dot: string; badge: string }
> = {
  ToDo: {
    label: "To Do",
    dot: "bg-muted-foreground",
    badge: "bg-muted text-muted-foreground",
  },
  InProgress: {
    label: "In Progress",
    dot: "bg-primary",
    badge: "bg-primary/10 text-primary",
  },
  Done: {
    label: "Done",
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
}

export const priorityMeta: Record<Priority, { label: string; className: string }> = {
  Low: { label: "Low", className: "text-muted-foreground" },
  Medium: { label: "Medium", className: "text-sky-600 dark:text-sky-400" },
  High: { label: "High", className: "text-amber-600 dark:text-amber-400" },
  Urgent: { label: "Urgent", className: "text-red-600 dark:text-red-400" },
}

export const tasks: Task[] = []

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatRelative(iso: string) {
  const date = new Date(iso)
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  const day = 86400
  if (diff < 3600) return `${Math.max(1, Math.floor(diff / 60))}m ago`
  if (diff < day) return `${Math.floor(diff / 3600)}h ago`
  if (diff < day * 30) return `${Math.floor(diff / day)}d ago`
  return formatDate(iso)
}

// Deterministic accent color per member for avatars
export function avatarColor(name: string) {
  const palette = [
    "bg-blue-500/15 text-blue-600 dark:text-blue-300",
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    "bg-amber-500/15 text-amber-600 dark:text-amber-300",
    "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    "bg-cyan-500/15 text-cyan-600 dark:text-cyan-300",
    "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return palette[Math.abs(hash) % palette.length]
}
