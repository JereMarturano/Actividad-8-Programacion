"use client"

import { useState } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar, type View } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { TaskProvider } from "@/components/task-store"
import { CreateTaskDialog } from "@/components/create-task-dialog"
import { TaskDetailDrawer } from "@/components/task-detail-drawer"
import { DashboardView } from "@/components/views/dashboard-view"
import { TasksView } from "@/components/views/tasks-view"
import { KanbanView } from "@/components/views/kanban-view"
import { TeamView } from "@/components/views/team-view"
import { ReportsView } from "@/components/views/reports-view"
import { SettingsView } from "@/components/views/settings-view"
import { AuthProvider, useAuth } from "@/components/auth-context"
import { UserProvider } from "@/components/user-store"
import { LoginView } from "@/components/views/login-view"
import { Loader2, Mail, Lock } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TaskFlowLogo } from "@/components/taskflow-logo"

const titles: Record<View, string> = {
  dashboard: "Dashboard",
  tasks: "Tasks",
  kanban: "Kanban Board",
  team: "Team",
  reports: "Reports",
  settings: "Settings",
}

function AppContent() {
  const { user, loading, login } = useAuth()
  const [view, setView] = useState<View>("dashboard")
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  // Login form state
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState<string | null>(null)
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError(null)
    if (!email || !password) {
      setLoginError("Por favor, introduce tu email y contraseña.")
      return
    }

    setIsLoggingIn(true)
    const result = await login(email, password)
    setIsLoggingIn(false)

    if (!result.success) {
      setLoginError(result.error || "Email o contraseña incorrectos.")
    }
  };

  const openTask = (id: string) => setSelectedTaskId(id)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0e14]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-10 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Cargando sesión...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#0c0e14] via-[#121620] to-[#1e1b29] px-4">
        {/* Background glow effects */}
        <div className="absolute -left-[10%] -top-[10%] h-[50%] w-[50%] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute -right-[10%] -bottom-[10%] h-[50%] w-[50%] rounded-full bg-violet-500/10 blur-[120px]" />

        <Card className="relative z-10 w-full max-w-md border-white/5 bg-black/40 backdrop-blur-xl shadow-2xl">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
              <TaskFlowLogo className="size-9 text-primary" />
            </div>
            <div className="space-y-1.5">
              <CardTitle className="text-2xl font-bold tracking-tight text-white">
                TaskFlow Workspace
              </CardTitle>
              <CardDescription className="text-zinc-400">
                Inicia sesión en NovaTech para gestionar tus tareas
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email-input" className="text-zinc-300">Correo Electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="email-input"
                    type="email"
                    placeholder="nombre@novatech.io"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="border-white/10 bg-white/5 pl-10 text-white placeholder:text-zinc-500 focus:border-primary/40 focus:ring-primary/40"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password-input" className="text-zinc-300">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="password-input"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="border-white/10 bg-white/5 pl-10 text-white placeholder:text-zinc-500 focus:border-primary/40 focus:ring-primary/40"
                    required
                  />
                </div>
              </div>

              {loginError && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-red-400">
                  {loginError}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/95 transition-all duration-200 mt-2"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Iniciando sesión...
                  </>
                ) : (
                  "Iniciar Sesión"
                )}
              </Button>
            </form>

            <div className="mt-6 border-t border-white/5 pt-4 text-center">
              <span className="text-xs text-zinc-500">
                Demo admin credentials: <br />
                <code className="text-zinc-400 select-all">jeremias.marturano@novatech.io</code> / <code className="text-zinc-400 select-all">password123</code>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <TaskProvider>
      <SidebarProvider>
        <AppSidebar
          view={view}
          onChange={setView}
          onCreate={() => setCreateOpen(true)}
        />
        <SidebarInset className="min-w-0">
          <AppHeader title={titles[view]} />
          <main className="flex-1 overflow-x-hidden">
            {view === "dashboard" && (
              <DashboardView
                onViewChange={setView}
                onOpenTask={openTask}
                onCreate={() => setCreateOpen(true)}
              />
            )}
            {view === "tasks" && (
              <TasksView
                onOpenTask={openTask}
                onCreate={() => setCreateOpen(true)}
              />
            )}
            {view === "kanban" && (
              <KanbanView
                onOpenTask={openTask}
                onCreate={() => setCreateOpen(true)}
              />
            )}
            {view === "team" && <TeamView />}
            {view === "reports" && <ReportsView />}
            {view === "settings" && <SettingsView />}
          </main>
        </SidebarInset>
      </SidebarProvider>

      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
      <TaskDetailDrawer
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    </TaskProvider>
  )
}

export default function Page() {
  return (
    <AuthProvider>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </AuthProvider>
  )
}
