"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Tv } from "lucide-react"
import { getLiveTVChannels } from "@/lib/firebase-client"

interface LiveTVGridProps {
  limit?: number
  searchQuery?: string
}

export function LiveTVGrid({ limit, searchQuery }: LiveTVGridProps) {
  const router = useRouter()
  const [channels, setChannels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchChannels() {
      try {
        const data = await getLiveTVChannels()

        let filteredChannels = data
        if (searchQuery && searchQuery.trim()) {
          const query = searchQuery.toLowerCase()
          filteredChannels = data.filter(
            (channel) =>
              channel.name.toLowerCase().includes(query) ||
              channel.category?.toLowerCase().includes(query) ||
              channel.description?.toLowerCase().includes(query),
          )
        }

        const displayChannels = limit ? filteredChannels.slice(0, limit) : filteredChannels
        setChannels(displayChannels)
      } catch (error) {
        console.error("Error fetching channels:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchChannels()
  }, [limit, searchQuery])

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: limit || 8 }).map((_, i) => (
          <div key={i} className="aspect-video rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  if (channels.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          {searchQuery ? `No channels found matching "${searchQuery}"` : "No live TV channels available."}
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {channels.map((channel) => (
        <div
          key={channel.id}
          className="group relative aspect-video rounded-xl overflow-hidden bg-secondary hover:bg-secondary/80 transition-all cursor-pointer hover:scale-[1.02] hover:shadow-lg"
          onClick={() => router.push(`/live-tv/${channel.id}`)}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
            {channel.logoUrl ? (
              <img
                src={channel.logoUrl || "/placeholder.svg"}
                alt={channel.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Tv className="w-6 h-6 text-primary" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <h3 className="font-semibold text-white text-sm md:text-base drop-shadow-lg">{channel.name}</h3>
              {channel.category && <p className="text-xs text-white/80 mt-1 drop-shadow">{channel.category}</p>}
            </div>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-500 text-white text-xs font-medium z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </div>
        </div>
      ))}
    </div>
  )
}
