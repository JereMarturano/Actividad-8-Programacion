"use client"

import { useState } from "react"
import { Mail, Search, UserPlus, Edit2, Trash2, Loader2, Key, Eye, EyeOff } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useTasks } from "@/components/task-store"
import { useUsers, type UserItem } from "@/components/user-store"
import { useAuth } from "@/components/auth-context"
import { avatarColor, initials } from "@/lib/data"
import { toast } from "sonner"

export function TeamView() {
  const { tasks } = useTasks()
  const { users, loading, createUser, updateUser, deleteUser } = useUsers()
  const { user: currentUser } = useAuth()
  const isAdmin = currentUser?.role === "Administrator"
  const [search, setSearch] = useState("")

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null)
  
  // Form State
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [role, setRole] = useState("Member")
  const [formError, setFormError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  // Search filter
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const openCreateDialog = () => {
    setSelectedUser(null)
    setName("")
    setEmail("")
    setPassword("")
    setConfirmPassword("")
    setRole("Member")
    setFormError(null)
    setDialogOpen(true)
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const openEditDialog = (user: UserItem) => {
    setSelectedUser(user)
    setName(user.name)
    setEmail(user.email)
    setPassword("") // Clear password (optional for edit)
    setConfirmPassword("")
    setRole(user.role)
    setFormError(null)
    setDialogOpen(true)
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    // Validaciones
    if (!name.trim()) {
      setFormError("El nombre es obligatorio.")
      return
    }
    if (!email.trim()) {
      setFormError("El email es obligatorio.")
      return
    }
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
    if (!emailRegex.test(email.trim())) {
      setFormError("El formato del email no es válido.")
      return
    }

    if (!selectedUser && !password.trim()) {
      setFormError("La contraseña es obligatoria para nuevos usuarios.")
      return
    }

    if (password && password.length < 6) {
      setFormError("La contraseña debe tener al menos 6 caracteres.")
      return
    }

    if ((!selectedUser || password.trim()) && password !== confirmPassword) {
      setFormError("Las contraseñas no coinciden.")
      return
    }

    setFormLoading(true)
    try {
      if (selectedUser) {
        // Edit User
        const result = await updateUser(selectedUser.id, {
          name: name.trim(),
          email: email.trim(),
          password: password.trim() || undefined,
          role,
        })
        if (result.success) {
          toast.success("Usuario actualizado", {
            description: `Se han guardado los cambios para ${name.trim()}.`,
          })
          setDialogOpen(false)
        } else {
          setFormError(result.error || "Ocurrió un error al actualizar.")
        }
      } else {
        // Create User
        const result = await createUser({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          role,
        })
        if (result.success) {
          toast.success("Usuario creado", {
            description: `Se ha agregado a ${name.trim()} al equipo.`,
          })
          setDialogOpen(false)
        } else {
          setFormError(result.error || "Ocurrió un error al crear.")
        }
      }
    } catch (err) {
      setFormError("Error al procesar la solicitud.")
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (currentUser?.id === id) {
      toast.error("Error", {
        description: "No puedes eliminar tu propio usuario actual.",
      })
      return
    }

    if (confirm(`¿Estás seguro de que deseas eliminar al usuario ${name}?`)) {
      try {
        const result = await deleteUser(id)
        if (result.success) {
          toast.success("Usuario eliminado", {
            description: `Se ha eliminado a ${name} del equipo.`,
          })
        } else {
          toast.error("Error", {
            description: result.error || "No se pudo eliminar el usuario.",
          })
        }
      } catch (err) {
        toast.error("Error de conexión", {
          description: "No se pudo comunicar con el servidor.",
        })
      }
    }
  }

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      {/* Barra de herramientas */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar usuarios por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        {isAdmin && (
          <Button onClick={openCreateDialog} className="gap-2 sm:self-start">
            <UserPlus className="size-4" />
            Nuevo usuario
          </Button>
        )}
      </div>

      {loading && users.length === 0 ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center border rounded-lg border-dashed p-6">
          <Mail className="size-8 text-muted-foreground mb-2" />
          <p className="font-medium text-foreground">No se encontraron usuarios</p>
          <p className="text-sm text-muted-foreground">Prueba buscando otro término o agrega un usuario.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredUsers.map((member) => {
            const assigned = tasks.filter((t) => t.responsible === member.name)
            const done = assigned.filter((t) => t.status === "Done").length
            const active = assigned.filter(
              (t) => t.status === "InProgress",
            ).length
            const completion = assigned.length
              ? Math.round((done / assigned.length) * 100)
              : 0

            const isSelf = currentUser?.id === member.id

            return (
              <Card key={member.id} className="relative overflow-hidden group border-border/60 hover:border-primary/40 hover:shadow-md transition-all duration-200">
                <CardContent className="flex flex-col gap-4 p-5">
                  {/* Cabecera del usuario */}
                  <div className="flex items-center gap-3">
                    <Avatar className="size-11">
                      <AvatarFallback
                        className={`text-sm font-medium ${avatarColor(member.name)}`}
                      >
                        {initials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-semibold text-foreground text-sm sm:text-base">
                          {member.name}
                        </p>
                        {isSelf && (
                          <Badge variant="secondary" className="px-1.5 py-0 text-[10px] bg-primary/10 text-primary border-none">
                            Tú
                          </Badge>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground font-medium">
                        {member.role}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs bg-muted/30">
                      {assigned.length} tareas
                    </Badge>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="size-4 shrink-0 text-muted-foreground/75" aria-hidden />
                    <span className="truncate">{member.email}</span>
                  </div>

                  {/* Progreso de tareas */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Completado</span>
                      <span className="font-semibold text-foreground">
                        {completion}%
                      </span>
                    </div>
                    <Progress value={completion} className="h-1.5" />
                  </div>

                  {/* Estadísticas rápidas */}
                  <div className="grid grid-cols-3 gap-2 text-center text-xs mt-1">
                    <Stat label="Activas" value={active} />
                    <Stat label="Hechas" value={done} />
                    <Stat label="Total" value={assigned.length} />
                  </div>

                  {/* Botones de acción (Edit / Delete) */}
                  {isAdmin && (
                    <div className="flex items-center justify-end gap-2 border-t pt-3 mt-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(member)}
                        className="h-8 gap-1.5 text-muted-foreground hover:text-foreground"
                      >
                        <Edit2 className="size-3.5" />
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(member.id, member.name)}
                        disabled={isSelf}
                        className="h-8 gap-1.5 text-destructive hover:text-destructive/90 hover:bg-destructive/10 disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" />
                        Eliminar
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Crear / Editar Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? "Editar usuario" : "Crear nuevo usuario"}
            </DialogTitle>
            <DialogDescription>
              {selectedUser
                ? "Modifica los detalles del usuario aquí. Deja la contraseña en blanco si no deseas cambiarla."
                : "Agrega un nuevo usuario para colaborar en el proyecto."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            {formError && (
              <div className="rounded-lg bg-destructive/15 p-3 text-sm text-destructive font-medium border border-destructive/20">
                {formError}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="user-name">Nombre completo</Label>
              <Input
                id="user-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Juan Pérez"
                required
                disabled={formLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-email">Correo electrónico</Label>
              <Input
                id="user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@novatech.io"
                required
                disabled={formLoading}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="user-password">
                  {selectedUser ? "Nueva contraseña (opcional)" : "Contraseña"}
                </Label>
              </div>
              <div className="relative">
                <Key className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="user-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={selectedUser ? "Dejar en blanco para conservar actual" : "Mínimo 6 caracteres"}
                  required={!selectedUser}
                  disabled={formLoading}
                  className="pl-9 pr-9"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={formLoading}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-confirm-password">
                {selectedUser ? "Confirmar nueva contraseña" : "Confirmar contraseña"}
              </Label>
              <div className="relative">
                <Key className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="user-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite la contraseña"
                  required={!selectedUser ? true : !!password}
                  disabled={formLoading}
                  className="pl-9 pr-9"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={formLoading}
                >
                  {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="user-role">Rol</Label>
              <Select value={role} onValueChange={(val) => setRole(val ?? "Member")}>
                <SelectTrigger id="user-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Administrator">Administrator</SelectItem>
                  <SelectItem value="Member">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={formLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={formLoading} className="gap-1.5">
                {formLoading && <Loader2 className="size-4 animate-spin" />}
                {selectedUser ? "Guardar cambios" : "Crear usuario"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-muted/20 py-2">
      <p className="text-base font-bold text-foreground tabular-nums">{value}</p>
      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
    </div>
  )
}
