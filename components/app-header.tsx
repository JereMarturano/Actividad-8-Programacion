"use client"

import { Bell, Search, Check, ChevronDown, User, Settings, CreditCard, LogOut } from "lucide-react"
import { useState } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { useAuth } from "@/components/auth-context"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { avatarColor, initials } from "@/lib/data"

const notifications: { id: string; title: string; time: string; unread: boolean }[] = []

export function AppHeader({ title }: { title: string }) {
  const { user, logout } = useAuth()
  const [query, setQuery] = useState("")
  const unread = notifications.filter((n) => n.unread).length

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 h-6 max-md:hidden" />

      <h1 className="text-base font-semibold tracking-tight max-md:hidden">
        {title}
      </h1>

      <div className="relative ml-auto w-full max-w-md max-sm:max-w-[180px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tasks, people..."
          className="h-9 pl-9 pr-12"
          aria-label="Global search"
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground sm:flex">
          ⌘K
        </kbd>
      </div>

      <ThemeToggle />

      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
            />
          }
        >
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-primary ring-2 ring-background" />
          )}
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-sm font-semibold">Notifications</span>
            <Badge variant="secondary">{unread} new</Badge>
          </div>
          <div className="flex flex-col">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="flex items-start gap-3 border-b border-border px-4 py-3 last:border-0 hover:bg-accent/50"
              >
                <span
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${
                    n.unread ? "bg-primary" : "bg-transparent"
                  }`}
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm leading-snug">{n.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {n.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="p-2">
            <Button variant="ghost" size="sm" className="w-full gap-2">
              <Check className="size-4" />
              Mark all as read
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="h-10 gap-2.5 px-2 rounded-xl border border-border/10 hover:bg-accent/50 transition-all duration-200"
              aria-label="Account menu"
            />
          }
        >
          <Avatar className="size-7 ring-1 ring-border/20">
            <AvatarFallback className={avatarColor(user?.name || "User")}>
              {initials(user?.name || "User")}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-semibold max-sm:hidden tracking-tight text-foreground/90">{user?.name || "User"}</span>
          <ChevronDown className="size-4 text-muted-foreground/85 max-sm:hidden" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 p-1.5 shadow-xl border border-border/50 rounded-xl bg-popover text-popover-foreground">
          <div className="flex items-center gap-3 px-3 py-2.5 border-b border-border/40 mb-1.5">
            <Avatar className="size-9 ring-2 ring-primary/10">
              <AvatarFallback className={`${avatarColor(user?.name || "User")} text-sm font-medium`}>
                {initials(user?.name || "User")}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold truncate leading-tight">
                {user?.name || "User"}
              </span>
              <span className="text-xs text-muted-foreground truncate leading-normal mt-0.5">
                {user?.email || "usuario@ejemplo.com"}
              </span>
            </div>
          </div>
          <DropdownMenuGroup className="space-y-0.5">
            <DropdownMenuItem className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer hover:bg-accent hover:text-accent-foreground">
              <div className="flex items-center gap-2.5">
                <User className="size-4 text-muted-foreground group-hover/dropdown-menu-item:text-foreground" />
                <span>Mi perfil</span>
              </div>
              <kbd className="pointer-events-none hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[9px] text-muted-foreground sm:flex">
                ⇧⌘P
              </kbd>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer hover:bg-accent hover:text-accent-foreground">
              <div className="flex items-center gap-2.5">
                <Settings className="size-4 text-muted-foreground group-hover/dropdown-menu-item:text-foreground" />
                <span>Ajustes</span>
              </div>
              <kbd className="pointer-events-none hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[9px] text-muted-foreground sm:flex">
                ⌘,
              </kbd>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer hover:bg-accent hover:text-accent-foreground">
              <div className="flex items-center gap-2.5">
                <CreditCard className="size-4 text-muted-foreground group-hover/dropdown-menu-item:text-foreground" />
                <span>Facturación</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-1.5 bg-border/40" />
          <DropdownMenuItem
            variant="destructive"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 hover:text-destructive cursor-pointer transition-colors"
            onClick={logout}
          >
            <LogOut className="size-4" />
            <span className="font-medium">Cerrar sesión</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
