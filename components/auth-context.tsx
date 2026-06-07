"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react"

export interface AuthenticatedUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  updatedAt: string
}

interface AuthContextType {
  user: AuthenticatedUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateSession: (userData: AuthenticatedUser) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load user session from localStorage on mount
    try {
      const stored = localStorage.getItem("taskflow_user")
      if (stored) {
        setUser(JSON.parse(stored))
      }
    } catch (err) {
      console.error("Failed to parse stored user session:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (response.ok) {
        const userData: AuthenticatedUser = await response.json()
        setUser(userData)
        localStorage.setItem("taskflow_user", JSON.stringify(userData))
        return { success: true }
      } else {
        const errorText = await response.text()
        let errorMessage = "Invalid email or password"
        try {
          // If response is JSON and has a message or is direct text
          if (errorText.trim().startsWith("{") || errorText.trim().startsWith("[")) {
            const parsed = JSON.parse(errorText)
            errorMessage = parsed.message || errorMessage
          } else if (errorText) {
            errorMessage = errorText
          }
        } catch {
          if (errorText) errorMessage = errorText
        }
        return { success: false, error: errorMessage }
      }
    } catch (err) {
      console.error("Login API request failed:", err)
      return { success: false, error: "Conexión fallida con el servidor." }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("taskflow_user")
  }

  const updateSession = (userData: AuthenticatedUser) => {
    setUser(userData)
    localStorage.setItem("taskflow_user", JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
