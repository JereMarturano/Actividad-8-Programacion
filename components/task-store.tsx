"use client"

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  type ReactNode,
} from "react"
import {
  type Task,
  type TaskStatus,
  type Priority,
} from "@/lib/data"

interface NewTaskInput {
  title: string
  description?: string
  responsible: string
  status: TaskStatus
  priority: Priority
}

interface TaskStore {
  tasks: Task[]
  addTask: (input: NewTaskInput) => void
  updateStatus: (id: string, status: TaskStatus) => void
  getTask: (id: string) => Task | undefined
}

const TaskContext = createContext<TaskStore | null>(null)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([])

  useEffect(() => {
    async function loadTasks() {
      try {
        const response = await fetch("/api/tasks")
        if (response.ok) {
          const data = await response.json()
          setTasks(data)
        } else {
          console.error("Failed to load tasks:", response.statusText)
        }
      } catch (err) {
        console.error("Error fetching tasks:", err)
      }
    }
    loadTasks()
  }, [])

  const value = useMemo<TaskStore>(() => {
    return {
      tasks,
      addTask: async (input) => {
        try {
          const response = await fetch("/api/tasks", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              title: input.title,
              description: input.description,
              responsible: input.responsible,
              priority: input.priority,
              status: input.status,
            }),
          })
          if (response.ok) {
            const newTask = await response.json()
            setTasks((prev) => [newTask, ...prev])
          } else {
            console.error("Failed to create task:", response.statusText)
          }
        } catch (err) {
          console.error("Error adding task:", err)
        }
      },
      updateStatus: async (id, status) => {
        try {
          const response = await fetch(`/api/tasks/${id}/status`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ status }),
          })
          if (response.ok) {
            const updatedTask = await response.json()
            setTasks((prev) =>
              prev.map((t) => (t.id === id ? updatedTask : t))
            )
          } else {
            console.error("Failed to update status:", response.statusText)
          }
        } catch (err) {
          console.error("Error updating status:", err)
        }
      },
      getTask: (id) => tasks.find((t) => t.id === id),
    }
  }, [tasks])

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

export function useTasks() {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error("useTasks must be used within TaskProvider")
  return ctx
}
