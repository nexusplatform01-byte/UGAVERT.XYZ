"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Tv, Film, User } from "lucide-react"

export function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-strong border-t border-white/20 safe-area-inset-bottom">
      <div className="max-w-[1600px] mx-auto px-4">
        <div className="flex items-center justify-around h-20">
          {/* Home */}
          <Link
            href="/"
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
              pathname === "/"
                ? "text-primary scale-110"
                : "text-muted-foreground hover:text-foreground hover:scale-105"
            }`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs font-medium">Home</span>
          </Link>

          {/* Live TV */}
          <Link
            href="/live-tv"
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
              pathname === "/live-tv"
                ? "text-primary scale-110"
                : "text-muted-foreground hover:text-foreground hover:scale-105"
            }`}
          >
            <Tv className="w-6 h-6" />
            <span className="text-xs font-medium">Live TV</span>
          </Link>

          {/* Movies */}
          <Link
            href="/movies"
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
              pathname === "/movies"
                ? "text-primary scale-110"
                : "text-muted-foreground hover:text-foreground hover:scale-105"
            }`}
          >
            <Film className="w-6 h-6" />
            <span className="text-xs font-medium">Movies</span>
          </Link>

          <Link
            href="/profile"
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all ${
              pathname === "/profile"
                ? "text-primary scale-110"
                : "text-muted-foreground hover:text-foreground hover:scale-105"
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs font-medium">Profile</span>
          </Link>
        </div>
      </div>
    </nav>
  )
}
