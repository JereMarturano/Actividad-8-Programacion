"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  type ReactNode,
} from "react"
import { useAuth } from "./auth-context"

export interface UserItem {
  id: string
  name: string
  email: string
  role: string
  createdAt?: string
  updatedAt?: string
}

interface UserStoreType {
  users: UserItem[]
  loading: boolean
  reloadUsers: () => Promise<void>
  createUser: (input: { name: string; email: string; password?: string; role: string }) => Promise<{ success: boolean; error?: string }>
  updateUser: (id: string, input: { name: string; email: string; password?: string; role: string }) => Promise<{ success: boolean; error?: string }>
  deleteUser: (id: string) => Promise<{ success: boolean; error?: string }>
}

const UserContext = createContext<UserStoreType | null>(null)

export function UserProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [users, setUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(false)

  const reloadUsers = async () => {
    if (!user) return
    setLoading(true)
    try {
      const response = await fetch("/api/users", {
        headers: {
          "X-User-Id": user.id,
          "X-User-Role": user.role,
        }
      })
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      } else {
        console.error("Failed to load users:", response.statusText)
      }
    } catch (err) {
      console.error("Error fetching users:", err)
    } finally {
      setLoading(false)
    }
  }

  // Reload users when user logs in
  useEffect(() => {
    if (user) {
      reloadUsers()
    } else {
      setUsers([])
    }
  }, [user])

  const value = useMemo<UserStoreType>(() => {
    return {
      users,
      loading,
      reloadUsers,
      createUser: async (input) => {
        if (!user) return { success: false, error: "Sesión no válida." }
        try {
          const response = await fetch("/api/users", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-User-Id": user.id,
              "X-User-Role": user.role,
            },
            body: JSON.stringify(input),
          })
          if (response.ok) {
            await reloadUsers()
            return { success: true }
          } else {
            const errText = await response.text()
            return { success: false, error: errText || "Error al crear el usuario." }
          }
        } catch (err) {
          console.error("Error creating user:", err)
          return { success: false, error: "Error de red al crear el usuario." }
        }
      },
      updateUser: async (id, input) => {
        if (!user) return { success: false, error: "Sesión no válida." }
        try {
          const response = await fetch(`/api/users/${id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "X-User-Id": user.id,
              "X-User-Role": user.role,
            },
            body: JSON.stringify(input),
          })
          if (response.ok) {
            await reloadUsers()
            return { success: true }
          } else {
            const errText = await response.text()
            return { success: false, error: errText || "Error al actualizar el usuario." }
          }
        } catch (err) {
          console.error("Error updating user:", err)
          return { success: false, error: "Error de red al actualizar el usuario." }
        }
      },
      deleteUser: async (id) => {
        if (!user) return { success: false, error: "Sesión no válida." }
        try {
          const response = await fetch(`/api/users/${id}`, {
            method: "DELETE",
            headers: {
              "X-User-Id": user.id,
              "X-User-Role": user.role,
            },
          })
          if (response.ok) {
            await reloadUsers()
            return { success: true }
          } else {
            const errText = await response.text()
            return { success: false, error: errText || "Error al eliminar el usuario." }
          }
        } catch (err) {
          console.error("Error deleting user:", err)
          return { success: false, error: "Error de red al eliminar el usuario." }
        }
      },
    }
  }, [users, loading, user])

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUsers() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error("useUsers must be used within UserProvider")
  }
  return context
}
