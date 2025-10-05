"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { AppHeader } from "@/components/app-header"
import { LiveTVGrid } from "@/components/live-tv-grid"

export default function LiveTVPage() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="min-h-screen pb-24">
      <AppHeader />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-balance">Live TV Channels</h1>
          <p className="text-muted-foreground text-pretty">Watch your favorite channels streaming live</p>
        </div>

        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search channels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl glass focus:glass-strong outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
          </div>
        </div>

        <LiveTVGrid searchQuery={searchQuery} />
      </main>

      <Navigation />
    </div>
  )
}
