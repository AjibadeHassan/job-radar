'use client'

import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { useSession, signOut } from 'next-auth/react'
import { Moon, Sun, Menu, X, LogOut, User, Settings } from 'lucide-react'
import { Logo } from './logo'

interface NavbarProps {
  onGetStarted: () => void
  onScrollTo: (id: string) => void
}

export function Navbar({ onGetStarted, onScrollTo }: NavbarProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const { data: session, status } = useSession()
  const [mounted, setMounted] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    // Mark mounted after hydration to avoid theme mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'sources', label: 'Sources' },
  ]

  const user = session?.user
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?'

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl h-14 flex items-center justify-between">
        <button
          onClick={() => onScrollTo('top')}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Logo size={28} animated />
          <span className="font-semibold tracking-tight">GigForMe</span>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => onScrollTo(item.id)}
              className="text-sm"
            >
              {item.label}
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="h-8 w-8"
              aria-label="Toggle theme"
            >
              {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </Button>
          )}

          {/* Auth state: loading */}
          {mounted && status === 'loading' && (
            <div className="h-8 w-8 rounded-full bg-muted animate-pulse" aria-label="Loading session" />
          )}

          {/* Auth state: signed in → show avatar with dropdown */}
          {mounted && status === 'authenticated' && user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="ml-1 rounded-full ring-offset-background ring-offset-2 ring-2 ring-transparent hover:ring-primary/40 focus:outline-none focus:ring-primary/60 transition-all"
                  aria-label={`Account: ${user.email}`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.image ?? undefined} alt={user.name ?? 'Profile'} />
                    <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-1">
                  <span className="text-sm font-medium truncate">{user.name ?? 'Account'}</span>
                  <span className="text-xs text-muted-foreground font-normal truncate">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onScrollTo('dashboard')}
                  className="cursor-pointer"
                >
                  <User className="h-3.5 w-3.5 mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onScrollTo('sources')}
                  className="cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 mr-2" />
                  Sources
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="cursor-pointer text-rose-600 dark:text-rose-400 focus:text-rose-600 dark:focus:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Auth state: signed out → show Get started */}
          {mounted && status === 'unauthenticated' && (
            <Button size="sm" onClick={onGetStarted} className="hidden sm:inline-flex h-8">
              Get started
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-8 w-8"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="container mx-auto px-4 py-3 max-w-6xl space-y-1">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                onClick={() => {
                  onScrollTo(item.id)
                  setMobileOpen(false)
                }}
                className="w-full justify-start"
              >
                {item.label}
              </Button>
            ))}
            {mounted && status === 'unauthenticated' && (
              <Button
                size="sm"
                onClick={() => {
                  onGetStarted()
                  setMobileOpen(false)
                }}
                className="w-full"
              >
                Get started
              </Button>
            )}
            {mounted && status === 'authenticated' && (
              <>
                <div className="px-3 py-2 flex items-center gap-2 text-xs text-muted-foreground border-y border-border my-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? 'Profile'} />
                    <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate">{user?.email}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    signOut({ callbackUrl: '/' })
                    setMobileOpen(false)
                  }}
                  className="w-full justify-start text-rose-600 dark:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5 mr-2" />
                  Sign out
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
